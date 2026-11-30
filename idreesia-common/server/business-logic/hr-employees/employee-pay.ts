import { EmploymentEventType } from 'meteor/idreesia-common/constants/hr/employment';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  BenefitTypes,
  EmploymentEvents,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { updatePerson } from '../common/people/people-mutations';
import { hrError } from '../hr-common/errors';
import { cleanText } from '../hr-common/internal';
import { roundAmount } from './loan-ledger';
import {
  comparePayrollMonths,
  payrollMonthDates,
  payrollMonthOf,
  requirePayrollMonth,
} from './payroll-months';
import { refreshSalaryRow } from './salary-rows';

/*
 * An employee's pay: their monthly salary and benefits (Rashan Madad, ...).
 * The current pay is on employeeData; each change is a pay-changed event in
 * hr-employment-events, effective from a salary month, so the pay for any
 * month can be worked out. Salary rows take their salary and benefits from
 * it; the salary sheet's quick edit goes through changeEmployeePay too.
 */

interface UserRef {
  _id: string;
}

export interface BenefitLine {
  benefitTypeId: string;
  amount: number;
}

export interface Pay {
  salary: number;
  benefits: BenefitLine[];
}

const NO_PAY: Pay = { salary: 0, benefits: [] };

const requireAmount = (value: unknown, what: string) => {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount < 0) {
    throw hrError('BAD_USER_INPUT', `${what} must be zero or more.`);
  }
  return roundAmount(amount);
};

/** Benefit lines in a stable order, without zero amounts. */
export function normalizeBenefits(lines?: BenefitLine[] | null): BenefitLine[] {
  return (lines ?? [])
    .map(line => ({ benefitTypeId: line.benefitTypeId, amount: roundAmount(line.amount) }))
    .filter(line => line.amount > 0)
    .sort((a, b) => a.benefitTypeId.localeCompare(b.benefitTypeId));
}

export function isSamePay(a: Pay, b: Pay) {
  const benefitsA = normalizeBenefits(a.benefits);
  const benefitsB = normalizeBenefits(b.benefits);
  return (
    roundAmount(a.salary ?? 0) === roundAmount(b.salary ?? 0) &&
    benefitsA.length === benefitsB.length &&
    benefitsA.every(
      (line, index) =>
        line.benefitTypeId === benefitsB[index].benefitTypeId &&
        line.amount === benefitsB[index].amount
    )
  );
}

/**
 * Checks a salary and benefits entered by HR. A benefit can be given once,
 * and a new one must be of an active type (an inactive one already given is
 * kept, so editing someone's pay doesn't force it off).
 */
export async function cleanPay(
  values: { salary?: number | null; benefits?: BenefitLine[] | null },
  current: Pay = NO_PAY
): Promise<Pay> {
  const salary = requireAmount(values.salary, 'The salary');
  const benefits = normalizeBenefits(
    (values.benefits ?? []).map(line => ({
      benefitTypeId: line.benefitTypeId,
      amount: requireAmount(line.amount, 'A benefit amount'),
    }))
  );
  const typeIds = benefits.map(line => line.benefitTypeId);
  if (new Set(typeIds).size !== typeIds.length) {
    throw hrError('BAD_USER_INPUT', 'Each benefit can only be given once.');
  }
  if (typeIds.length) {
    const types = await BenefitTypes.find({ _id: { $in: typeIds } }).fetchAsync();
    const kept = new Set(current.benefits.map(line => line.benefitTypeId));
    for (const typeId of typeIds) {
      const type = types.find(item => item._id === typeId);
      if (!type) throw hrError('BAD_USER_INPUT', 'Please choose a valid benefit.');
      if (!type.isActive && !kept.has(typeId)) {
        throw hrError('BAD_USER_INPUT', `${type.name} is no longer given.`);
      }
    }
  }
  return { salary, benefits };
}

type EventDoc = NonNullable<Awaited<ReturnType<typeof EmploymentEvents.findOneAsync>>>;

/** The month an event's pay applies from, and that pay; null if it has none. */
function payOfEvent(event: EventDoc): { month: string; pay: Pay } | null {
  const details = (event.details ?? {}) as Record<string, any>;
  if (event.eventType === EmploymentEventType.PAY_CHANGED) {
    return {
      month: details.effectiveMonth,
      pay: { salary: details.toSalary ?? 0, benefits: details.toBenefits ?? [] },
    };
  }
  if (
    (event.eventType === EmploymentEventType.JOINED ||
      event.eventType === EmploymentEventType.REJOINED) &&
    details.salary !== undefined &&
    details.salary !== null
  ) {
    return {
      month: payrollMonthOf(new Date(event.effectiveDate as Date)),
      pay: { salary: details.salary, benefits: details.benefits ?? [] },
    };
  }
  return null;
}

async function getPayHistory(personId: string) {
  const events = await EmploymentEvents.find(
    {
      personId,
      eventType: {
        $in: [
          EmploymentEventType.JOINED,
          EmploymentEventType.REJOINED,
          EmploymentEventType.PAY_CHANGED,
        ],
      },
    },
    { sort: { createdAt: 1 } }
  ).fetchAsync();
  return events
    .map(event => ({ event, entry: payOfEvent(event) }))
    .filter((item): item is { event: EventDoc; entry: { month: string; pay: Pay } } => !!item.entry)
    .sort(
      (a, b) =>
        comparePayrollMonths(a.entry.month, b.entry.month) ||
        new Date((a.event.createdAt as Date) ?? 0).getTime() -
        new Date((b.event.createdAt as Date) ?? 0).getTime()
    );
}

/**
 * A person's pay for a salary month: the latest pay effective on or before
 * it. Someone with no pay history yet gets their employeeData pay.
 */
export async function getPayForMonth(personId: string, month: string): Promise<Pay> {
  const history = await getPayHistory(personId);
  const effective = history.filter(item => comparePayrollMonths(item.entry.month, month) <= 0);
  if (effective.length) {
    const { pay } = effective[effective.length - 1].entry;
    return { salary: pay.salary ?? 0, benefits: normalizeBenefits(pay.benefits) };
  }
  if (history.length) return NO_PAY;
  const person = await People.findOneAsync(personId, { fields: { employeeData: 1 } });
  return {
    salary: person?.employeeData?.salary ?? 0,
    benefits: normalizeBenefits(person?.employeeData?.benefits),
  };
}

/** The pay from the latest change (which may be effective later). */
async function getLatestPay(personId: string): Promise<Pay> {
  const history = await getPayHistory(personId);
  const last = history[history.length - 1];
  return last
    ? { salary: last.entry.pay.salary ?? 0, benefits: normalizeBenefits(last.entry.pay.benefits) }
    : NO_PAY;
}

/**
 * Puts a person's pay on their salary rows from a month on. Approved rows
 * are left as they are; their months are returned.
 */
export async function syncSalaryRowsToPay(personId: string, fromMonth: string) {
  const rows = await Salaries.find(
    { karkunId: personId },
    { fields: { _id: 1, month: 1, approvedOn: 1, salary: 1, benefits: 1 } }
  ).fetchAsync();
  const skippedApprovedMonths: string[] = [];
  for (const row of rows) {
    if (!row.month || comparePayrollMonths(row.month, fromMonth) < 0) continue;
    const pay = await getPayForMonth(personId, row.month);
    if (isSamePay(pay, { salary: row.salary ?? 0, benefits: row.benefits ?? [] })) continue;
    if (row.approvedOn) {
      skippedApprovedMonths.push(row.month);
      continue;
    }
    await Salaries.updateAsync(row._id, {
      $set: { salary: pay.salary, benefits: pay.benefits },
    });
    await refreshSalaryRow(row._id);
  }
  return skippedApprovedMonths.sort(comparePayrollMonths);
}

export interface ChangeEmployeePayValues {
  personId: string;
  salary: number;
  benefits?: BenefitLine[] | null;
  /** The salary month (MM-yyyy) the new pay applies from. */
  effectiveMonth: string;
  remarks?: string | null;
}

/**
 * Changes an employee's pay from a salary month on: records a pay-changed
 * event, updates their current pay and their salary rows from that month.
 */
export async function changeEmployeePay(values: ChangeEmployeePayValues, user: UserRef) {
  return runInTransaction(async () => {
    const person = await People.findOneAsync(values.personId);
    if (!person || person.deletedAt) throw hrError('NOT_FOUND', 'Person not found.');
    // Anyone with an employment (current or past); see getEmploymentStatus.
    const employed =
      person.employeeData?.employmentStatus ||
      person.isEmployee ||
      person.employeeData?.employmentStartDate;
    if (!employed) {
      throw hrError('CONFLICT', 'Cannot change the pay: this person is not employed.');
    }
    const effectiveMonth = requirePayrollMonth(values.effectiveMonth, 'effective month');
    const from = await getPayForMonth(values.personId, effectiveMonth);
    const to = await cleanPay(values, from);
    if (isSamePay(from, to)) {
      throw hrError('BAD_USER_INPUT', 'The pay is the same as before.');
    }

    const date = new Date();
    await EmploymentEvents.insertAsync({
      personId: values.personId,
      eventType: EmploymentEventType.PAY_CHANGED,
      effectiveDate: new Date(`${payrollMonthDates(effectiveMonth).firstDate}T00:00:00+05:00`),
      details: {
        effectiveMonth,
        fromSalary: from.salary,
        toSalary: to.salary,
        fromBenefits: from.benefits,
        toBenefits: to.benefits,
      },
      remarks: cleanText(values.remarks),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });

    const latest = await getLatestPay(values.personId);
    await updatePerson(
      {
        _id: values.personId,
        employeeData: { salary: latest.salary, benefits: latest.benefits },
      },
      user
    );
    const skippedApprovedMonths = await syncSalaryRowsToPay(values.personId, effectiveMonth);
    return {
      employee: await People.findOneAsync(values.personId),
      skippedApprovedMonths,
    };
  });
}
