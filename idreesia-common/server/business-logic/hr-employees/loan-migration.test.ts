import { describe, expect, it, vi } from 'vitest';

import {
  BonusTypes,
  Loans,
  LoanTransactions,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { getLoanOutstanding } from './loan-ledger';
import { migrateLegacyLoans, seedDefaultBonusTypes } from './loan-migration';
import { type LegacySalaryRow, planPersonLoans } from './loan-migration-plan';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'system' };

let rowId = 0;
const row = (
  month: string,
  openingLoan: number,
  newLoan: number,
  loanDeduction: number,
  extra: Partial<LegacySalaryRow> = {}
): LegacySalaryRow => ({
  _id: `r${++rowId}`,
  month,
  salary: 10000,
  openingLoan,
  newLoan,
  loanDeduction,
  closingLoan: openingLoan + newLoan - loanDeduction,
  ...extra,
});

describe('planPersonLoans', () => {
  it('turns new loans and deductions into loans and repayments', () => {
    const plan = planPersonLoans([
      row('01-2024', 0, 6000, 0),
      row('02-2024', 6000, 0, 2000),
      row('03-2024', 4000, 3000, 2000),
      row('04-2024', 5000, 0, 2000),
    ]);
    expect(plan.fallback).toBe(false);
    expect(plan.outstanding).toBe(3000);
    expect(plan.loans).toMatchObject([
      { kind: 'new-loan', amount: 6000, month: '01-2024', status: 'settled', settledMonth: '04-2024' },
      { kind: 'new-loan', amount: 3000, month: '03-2024', status: 'active', installmentAmount: 2000, startMonth: '05-2024' },
    ]);
    // April's 2000 finished the first loan; the oldest loan is repaid first.
    expect(Object.values(plan.rowDeductions).at(-1)).toEqual([{ loanKey: 0, amount: 2000 }]);
  });

  it('starts from a balance carried in from before the ERP', () => {
    const plan = planPersonLoans([row('01-2024', 5000, 0, 1000), row('02-2024', 4000, 0, 1000)]);
    expect(plan.loans).toMatchObject([
      { kind: 'opening-balance', amount: 5000, status: 'active', installmentAmount: 1000 },
    ]);
    expect(plan.outstanding).toBe(3000);
  });

  it('records a balance that jumps up as an unrecorded loan', () => {
    const plan = planPersonLoans([row('01-2024', 0, 0, 0), row('02-2024', 10000, 0, 0)]);
    expect(plan.breaks).toBe(1);
    expect(plan.loans).toMatchObject([{ kind: 'unrecorded', amount: 10000, month: '02-2024' }]);
  });

  it('records a balance that drops as an adjustment of the oldest loans', () => {
    const plan = planPersonLoans([
      row('01-2024', 0, 4000, 0),
      row('02-2024', 4000, 2000, 0),
      row('03-2024', 1000, 0, 0),
    ]);
    expect(plan.breaks).toBe(1);
    expect(plan.entries.filter(entry => entry.type === 'adjustment')).toMatchObject([
      { loanKey: 0, amount: -4000 },
      { loanKey: 1, amount: -1000 },
    ]);
    expect(plan.outstanding).toBe(1000);
  });

  it('drops an all-zero duplicate of a month', () => {
    const plan = planPersonLoans([
      row('01-2024', 0, 8000, 2000),
      row('01-2024', 0, 0, 0, { salary: 0, netPayment: 0 }),
      row('02-2024', 6000, 0, 2000),
    ]);
    expect(plan.emptyDuplicateIds).toHaveLength(1);
    expect(plan.fallback).toBe(false);
    expect(plan.outstanding).toBe(4000);
  });

  it('schedules later loans after the earlier ones are expected to be repaid', () => {
    const plan = planPersonLoans([
      row('01-2024', 0, 3000, 0),
      row('02-2024', 3000, 5000, 1000),
    ]);
    expect(plan.loans).toMatchObject([
      { amount: 3000, installmentAmount: 1000, startMonth: '03-2024' },
      // 2000 left on the first loan at 1000 a month: two months.
      { amount: 5000, installmentAmount: 1000, startMonth: '05-2024' },
    ]);
  });

  it('falls back to the balance alone when the history does not add up', () => {
    const plan = planPersonLoans([
      row('01-2024', 0, 1000, 0),
      // Closing says 9999 but the row's own figures give 1000.
      row('02-2024', 1000, 0, 0, { closingLoan: 9999 }),
    ]);
    expect(plan.fallback).toBe(true);
    expect(plan.loans).toMatchObject([{ kind: 'carried-over', amount: 9999, status: 'active' }]);
    expect(plan.outstanding).toBe(9999);
  });
});

describe('migrateLegacyLoans', () => {
  it('creates the loans and ledger and gives the rows their deductions, once', async () => {
    await Salaries.insertAsync({ _id: 's1', karkunId: 'p1', month: '01-2024', salary: 1, openingLoan: 0, newLoan: 6000, loanDeduction: 0, closingLoan: 6000 } as any);
    await Salaries.insertAsync({ _id: 's2', karkunId: 'p1', month: '02-2024', salary: 1, openingLoan: 6000, newLoan: 0, loanDeduction: 2000, closingLoan: 4000 } as any);
    await Salaries.insertAsync({ _id: 's3', karkunId: 'p2', month: '02-2024', salary: 1, openingLoan: 0, newLoan: 0, loanDeduction: 0, closingLoan: 0 } as any);

    const result = await migrateLegacyLoans(user);
    expect(result).toMatchObject({
      people: 2,
      loans: 1,
      activeLoans: 1,
      outstanding: 4000,
      fallbackPersonIds: [],
    });

    const loan = (await Loans.findOneAsync({ personId: 'p1' }))!;
    expect(loan).toMatchObject({
      loanType: 'loan',
      status: 'active',
      isLegacy: true,
      amount: 6000,
      installmentAmount: 2000,
      startMonth: '03-2024',
    });
    expect(await getLoanOutstanding(loan._id)).toBe(4000);
    expect((await Salaries.findOneAsync('s2'))?.loanDeductions).toEqual([
      { loanId: loan._id, amount: 2000 },
    ]);
    // The rows' own figures are left alone.
    expect(await Salaries.findOneAsync('s2')).toMatchObject({ openingLoan: 6000, closingLoan: 4000 });
    expect(await LoanTransactions.find({ salaryId: 's2' }).countAsync()).toBe(1);

    expect(await migrateLegacyLoans(user)).toMatchObject({ people: 0 });
    expect(await Loans.find({}).countAsync()).toBe(1);
  });

  it('seeds the Eid bonus types once', async () => {
    await seedDefaultBonusTypes(user);
    await seedDefaultBonusTypes(user);
    expect(await BonusTypes.find({}, { sort: { name: 1 } }).fetchAsync()).toMatchObject([
      { name: 'Eid ul Adha', defaultBasis: 'salary-multiple', defaultValue: 1 },
      { name: 'Eid ul Fitr', defaultBasis: 'salary-multiple', defaultValue: 1 },
    ]);
  });
});
