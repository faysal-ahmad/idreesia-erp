import { LoanStatus } from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Loans,
  LoanTransactions,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { detachBonusesFromSalaries } from './bonuses';
import { postSalaryLoanDeductions } from './create-monthly-salaries';
import {
  type BenefitLine,
  changeEmployeePay,
  cleanPay,
  getPayForMonth,
  isSamePay,
} from './employee-pay';
import { getLoanOutstandings, roundAmount, syncLoanSettlement } from './loan-ledger';
import { hrError } from '../hr-common/errors';
import { refreshPersonSalaryRows, refreshSalaryRow } from './salary-rows';

/*
 * Edits and deletes of salary rows. A row's loan deductions are repayments in
 * the loan ledger, so they change together with it. Its salary and benefits
 * are the employee's pay: changing them on a row changes the employee's pay
 * from that month on (a pay-changed event in their history).
 */

interface UserRef {
  _id: string;
}

export interface SalaryValues {
  // Leaving salary or benefits out keeps the row's.
  salary?: number | null;
  benefits?: BenefitLine[] | null;
  arrears: number;
  otherDeduction: number;
  // What to deduct for each of the person's loans this month. Leaving it out
  // keeps the row's deductions as they are.
  loanDeductions?: { loanId: string; amount: number }[] | null;
}

const amountOf = (value: unknown, what: string) => {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount < 0) {
    throw hrError('BAD_USER_INPUT', `${what} must be zero or more.`);
  }
  return roundAmount(amount);
};

/** Edits a salary row. Any edit clears its approval. */
export async function updateSalary(_id: string, values: SalaryValues, user: UserRef) {
  return runInTransaction(async () => {
    const row = await Salaries.findOneAsync(_id);
    if (!row) throw hrError('NOT_FOUND', 'That salary was not found.');
    const personId = String(row.karkunId);
    const month = String(row.month);
    const fields: Record<string, unknown> = {
      arrears: amountOf(values.arrears, 'Arrears'),
      otherDeduction: amountOf(values.otherDeduction, 'Other deductions'),
    };

    const rowPay = { salary: row.salary ?? 0, benefits: row.benefits ?? [] };
    const newPay = await cleanPay(
      {
        salary: values.salary ?? rowPay.salary,
        benefits: values.benefits ?? rowPay.benefits,
      },
      rowPay
    );
    if (!isSamePay(newPay, rowPay)) {
      if (isSamePay(newPay, await getPayForMonth(personId, month))) {
        // The row was behind the employee's pay: just bring it in line.
        Object.assign(fields, newPay);
      } else {
        // Approval is cleared below anyway; clear it first so the pay change
        // updates this row too.
        await Salaries.updateAsync(_id, { $unset: { approvedOn: '', approvedBy: '' } });
        await changeEmployeePay(
          {
            personId,
            salary: newPay.salary,
            benefits: newPay.benefits,
            effectiveMonth: month,
            remarks: 'Changed on the salary sheet.',
          },
          user
        );
      }
    }

    if (values.loanDeductions) {
      const previous = new Map(
        (row.loanDeductions ?? []).map(line => [line.loanId, line.amount])
      );
      const requested = values.loanDeductions.map(line => ({
        loanId: line.loanId,
        amount: amountOf(line.amount, 'A loan deduction'),
      }));
      const loanIds = requested.map(line => line.loanId);
      if (new Set(loanIds).size !== loanIds.length) {
        throw hrError('BAD_USER_INPUT', 'Each loan can only be deducted once.');
      }
      const loans = await Loans.find({ _id: { $in: loanIds } }).fetchAsync();
      const outstanding = await getLoanOutstandings(loanIds);
      for (const line of requested) {
        const loan = loans.find(item => item._id === line.loanId);
        if (!loan || loan.personId !== personId) {
          throw hrError('BAD_USER_INPUT', 'A deduction is for a loan of someone else.');
        }
        const canDeduct = roundAmount(
          (outstanding.get(line.loanId) ?? 0) + (previous.get(line.loanId) ?? 0)
        );
        if (line.amount > 0 && loan.status !== LoanStatus.ACTIVE && !previous.has(line.loanId)) {
          throw hrError('BAD_USER_INPUT', 'Deductions can only be made for active loans.');
        }
        if (line.amount > canDeduct) {
          throw hrError(
            'BAD_USER_INPUT',
            `No more than ${canDeduct} can be deducted for one of the loans.`
          );
        }
      }
      const kept = requested.filter(line => line.amount > 0);
      // Replace this row's repayments with the new ones.
      await LoanTransactions.removeAsync({ salaryId: _id });
      fields.loanDeductions = kept;
      await Salaries.updateAsync(_id, { $set: { loanDeductions: kept } });
      await postSalaryLoanDeductions(_id, personId, month, kept, user);
      for (const loanId of new Set([...previous.keys(), ...loanIds])) {
        await syncLoanSettlement(loanId, user);
      }
    }

    await Salaries.updateAsync(_id, {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      $unset: { approvedOn: '', approvedBy: '' },
    });
    if (values.loanDeductions) {
      await refreshPersonSalaryRows(personId, month);
    } else {
      await refreshSalaryRow(_id);
    }
    return Salaries.findOneAsync(_id);
  });
}

async function removeSalaryRows(rows: { _id: string; karkunId?: string; month?: string }[], user: UserRef) {
  if (!rows.length) return 0;
  const ids = rows.map(row => row._id);
  const repayments = await LoanTransactions.find({ salaryId: { $in: ids } }).fetchAsync();
  await LoanTransactions.removeAsync({ salaryId: { $in: ids } });
  await detachBonusesFromSalaries(ids, user);
  const removed = await Salaries.removeAsync({ _id: { $in: ids } });
  for (const loanId of new Set(repayments.map(entry => entry.loanId))) {
    await syncLoanSettlement(loanId, user);
  }
  const months = new Map<string, string>();
  for (const row of rows) {
    if (row.karkunId && row.month) months.set(row.karkunId, row.month);
  }
  for (const [personId, month] of months) {
    await refreshPersonSalaryRows(personId, month);
  }
  return removed;
}

/**
 * Deletes salary rows of a month. Their loan deductions are given back and
 * their with-salary bonuses become unpaid again.
 */
export async function deleteSalaries(month: string, ids: string[], user: UserRef) {
  return runInTransaction(async () => {
    const rows = await Salaries.find({ _id: { $in: ids }, month }).fetchAsync();
    return removeSalaryRows(rows as never, user);
  });
}

export async function deleteAllSalaries(month: string, user: UserRef) {
  return runInTransaction(async () => {
    const rows = await Salaries.find({ month }).fetchAsync();
    return removeSalaryRows(rows as never, user);
  });
}
