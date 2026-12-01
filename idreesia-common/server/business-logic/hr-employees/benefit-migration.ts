import { EmploymentEventType } from 'meteor/idreesia-common/constants/hr/employment';
import {
  BenefitPayment,
  RASHAN_MADAD_BENEFIT_NAME,
} from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  BenefitTypes,
  EmploymentEvents,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { ensureBenefitType } from './benefit-types';
import { isSamePay, normalizeBenefits, type Pay } from './employee-pay';
import { roundAmount } from './loan-ledger';
import { comparePayrollMonths, payrollMonthDates, payrollMonthOf } from './payroll-months';

/*
 * Migration 12: benefit types, the salary rows' rashan madad moved into their
 * benefits, and the pay of current employees (and its history) worked out
 * from their salary rows.
 */

interface UserRef {
  _id: string;
}

export async function ensureBenefitIndexes() {
  await BenefitTypes.rawCollection().createIndex({ name: 1 }, { unique: true });
  await Salaries.rawCollection().createIndex({ 'benefits.benefitTypeId': 1 });
  await People.rawCollection().createIndex({ 'employeeData.benefits.benefitTypeId': 1 });
}

/** Seeds the Rashan Madad benefit type (paid separately); returns its id. */
export async function seedRashanMadadBenefitType(user: UserRef) {
  return ensureBenefitType(RASHAN_MADAD_BENEFIT_NAME, BenefitPayment.SEPARATE, user);
}

async function sumOf(pipeline: object[]) {
  const [result] = await Salaries.rawCollection()
    .aggregate([...pipeline, { $group: { _id: null, total: { $sum: '$amount' } } }])
    .toArray();
  return roundAmount(Number(result?.total ?? 0));
}

const rashanOnBenefits = (rashanTypeId: string) =>
  sumOf([
    { $unwind: '$benefits' },
    { $match: { 'benefits.benefitTypeId': rashanTypeId } },
    { $project: { amount: '$benefits.amount' } },
  ]);

export interface RashanMigrationResult {
  rows: number;
  total: number;
}

/**
 * Moves each salary row's rashanMadad into its benefits (as a Rashan Madad
 * line, or none for 0) and removes the field. Rows that already have
 * benefits are skipped, so it can run again. Throws if the rashan total
 * doesn't carry over exactly.
 */
export async function migrateRashanMadadToBenefits(
  rashanTypeId: string
): Promise<RashanMigrationResult> {
  const raw = Salaries.rawCollection();
  const pending = { benefits: { $exists: false } };
  const alreadyMoved = await rashanOnBenefits(rashanTypeId);
  const toMove = await sumOf([
    { $match: pending },
    { $project: { amount: { $ifNull: ['$rashanMadad', 0] } } },
  ]);

  let rows = 0;
  const months = (await raw.distinct('month', pending)) as (string | null)[];
  // One batch per month, so no batch is large.
  for (const month of months) {
    const filter = month ? { ...pending, month } : { ...pending, month: { $in: [null, ''] } };
    const docs = await raw
      .find(filter, { projection: { _id: 1, rashanMadad: 1 } })
      .toArray();
    if (!docs.length) continue;
    await raw.bulkWrite(
      docs.map(doc => {
        const amount = roundAmount(Number(doc.rashanMadad ?? 0) || 0);
        return {
          updateOne: {
            filter: { _id: doc._id },
            update: {
              $set: { benefits: amount > 0 ? [{ benefitTypeId: rashanTypeId, amount }] : [] },
              $unset: { rashanMadad: '' },
            },
          },
        };
      }),
      { ordered: false }
    );
    rows += docs.length;
  }
  // Rows converted by an earlier, interrupted run may still have the field.
  await raw.updateMany({ rashanMadad: { $exists: true } }, { $unset: { rashanMadad: '' } });

  const total = await rashanOnBenefits(rashanTypeId);
  if (total !== roundAmount(alreadyMoved + toMove)) {
    throw new Error(
      `Benefit migration: rashan madad adds up to ${total} on benefits, but the salary rows had ${roundAmount(alreadyMoved + toMove)}.`
    );
  }
  return { rows, total };
}

const monthStart = (month: string) =>
  new Date(`${payrollMonthDates(month).firstDate}T00:00:00+05:00`);

/**
 * Gives current employees their pay: a pay-changed event for each month
 * their salary or benefits changed on their salary rows (in the current
 * employment period), and their current pay from their latest row. People
 * who already have a pay history are skipped, so it can run again.
 */
export async function backfillEmployeePay(user: UserRef) {
  const people = await People.find(
    { isEmployee: true, deletedAt: { $exists: false } },
    { fields: { employeeData: 1 } }
  ).fetchAsync();

  let updated = 0;
  for (const person of people) {
    const done = await runInTransaction(async () => {
      const hasPay = await EmploymentEvents.findOneAsync({
        personId: person._id,
        $or: [
          { eventType: EmploymentEventType.PAY_CHANGED },
          { 'details.salary': { $exists: true, $ne: null } },
        ],
      });
      if (hasPay) return false;

      const start = person.employeeData?.employmentStartDate;
      const startMonth = start ? payrollMonthOf(new Date(start)) : null;
      const rows = (
        await Salaries.find(
          { karkunId: person._id },
          { fields: { month: 1, salary: 1, benefits: 1 } }
        ).fetchAsync()
      )
        .filter(row => !!row.month && (!startMonth || comparePayrollMonths(row.month, startMonth) >= 0))
        .sort((a, b) => comparePayrollMonths(a.month!, b.month!));
      if (!rows.length) return false;

      const date = new Date();
      let previous: Pay = { salary: 0, benefits: [] };
      for (const row of rows) {
        const pay: Pay = { salary: row.salary ?? 0, benefits: normalizeBenefits(row.benefits) };
        if (row !== rows[0] && isSamePay(previous, pay)) continue;
        await EmploymentEvents.insertAsync({
          personId: person._id,
          eventType: EmploymentEventType.PAY_CHANGED,
          effectiveDate: monthStart(row.month!),
          details: {
            effectiveMonth: row.month,
            fromSalary: previous.salary,
            toSalary: pay.salary,
            fromBenefits: previous.benefits,
            toBenefits: pay.benefits,
          },
          remarks: 'Backfilled from salary sheets.',
          createdAt: date,
          createdBy: user._id,
          updatedAt: date,
          updatedBy: user._id,
        });
        previous = pay;
      }

      await People.updateAsync(person._id, {
        $set: {
          'employeeData.salary': previous.salary,
          'employeeData.benefits': previous.benefits,
        },
      });
      return true;
    });
    if (done) updated += 1;
  }
  return updated;
}
