import { BenefitPayment } from 'meteor/idreesia-common/constants/hr/payments';
import { BenefitTypes, Salaries } from 'meteor/idreesia-common/server/collections/hr';

import { getPersonLoanSnapshot, roundAmount } from './loan-ledger';
import { comparePayrollMonths } from './payroll-months';

/*
 * The figures on a salary row that are worked out rather than entered: the
 * total loan deduction, the loan balance snapshots and the net payment.
 */

export interface NetPaymentInput {
  salary?: number | null;
  arrears?: number | null;
  otherDeduction?: number | null;
  loanDeduction?: number | null;
  bonuses?: { amount: number }[] | null;
  // The total of the row's benefits paid with salary (see withSalaryBenefitTotal).
  withSalaryBenefits?: number | null;
}

/** The one net-payment formula. Benefits paid separately are not in it. */
export function computeNetPayment(row: NetPaymentInput) {
  const bonusTotal = (row.bonuses ?? []).reduce(
    (total, bonus) => total + bonus.amount,
    0
  );
  return roundAmount(
    (row.salary ?? 0) +
      (row.arrears ?? 0) +
      (row.withSalaryBenefits ?? 0) +
      bonusTotal -
      (row.loanDeduction ?? 0) -
      (row.otherDeduction ?? 0)
  );
}

/** The total of the benefits on a row that are paid with salary. */
export async function withSalaryBenefitTotal(
  benefits?: { benefitTypeId: string; amount: number }[] | null
) {
  if (!benefits?.length) return 0;
  const types = await BenefitTypes.find(
    {
      _id: { $in: benefits.map(line => line.benefitTypeId) },
      payment: BenefitPayment.WITH_SALARY,
    },
    { fields: { _id: 1 } }
  ).fetchAsync();
  const withSalary = new Set(types.map(type => type._id));
  return roundAmount(
    benefits
      .filter(line => withSalary.has(line.benefitTypeId))
      .reduce((total, line) => total + line.amount, 0)
  );
}

/**
 * Recomputes a salary row's worked-out figures. Rows from before the loan
 * register (no loanDeductions) keep their hand-entered loan figures.
 */
export async function refreshSalaryRow(salaryId: string) {
  const row = await Salaries.findOneAsync(salaryId);
  if (!row) return;
  const fields: Record<string, number> = {};
  if (row.loanDeductions) {
    fields.loanDeduction = roundAmount(
      row.loanDeductions.reduce((total, line) => total + line.amount, 0)
    );
    Object.assign(
      fields,
      await getPersonLoanSnapshot(String(row.karkunId), String(row.month))
    );
  }
  fields.netPayment = computeNetPayment({
    ...row,
    ...fields,
    withSalaryBenefits: await withSalaryBenefitTotal(row.benefits),
  });
  await Salaries.updateAsync(salaryId, { $set: fields });
}

/**
 * Refreshes a person's salary rows from a month on, after their loan ledger
 * changed in that month (later months' opening balances move too).
 */
export async function refreshPersonSalaryRows(personId: string, fromMonth: string) {
  const rows = await Salaries.find(
    { karkunId: personId },
    { fields: { _id: 1, month: 1 } }
  ).fetchAsync();
  for (const row of rows) {
    if (row.month && comparePayrollMonths(row.month, fromMonth) >= 0) {
      await refreshSalaryRow(row._id);
    }
  }
}
