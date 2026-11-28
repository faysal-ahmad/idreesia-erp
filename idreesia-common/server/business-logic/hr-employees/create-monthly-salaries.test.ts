import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Loans,
  LoanTransactions,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { createMonthlySalaries } from './create-monthly-salaries';
import {
  approveLoan,
  disburseLoan,
  recordManualRepayment,
  requestLoan,
} from './loans';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-03-15T10:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

const employee = (id: string, employeeData: Record<string, unknown>, extra = {}) =>
  People.insertAsync({
    _id: id,
    isEmployee: true,
    isKarkun: true,
    sharedData: { name: id },
    employeeData,
    ...extra,
  } as any);

const run = (month = '03-2024', previous = '02-2024') =>
  createMonthlySalaries(month, previous, user);

/** A loan given in February, deducted from March on. */
async function giveLoan(personId: string, amount: number, installmentAmount: number) {
  const loan = await requestLoan(
    { personId, loanType: 'loan', amount, installmentAmount, startMonth: '03-2024' },
    user
  );
  await approveLoan(loan!._id, user);
  await disburseLoan(loan!._id, { disbursedOn: new Date('2024-02-10T10:00:00Z') }, user);
  return loan!._id;
}

describe('createMonthlySalaries', () => {
  it('carries the salary and rashan madad over from the previous month', async () => {
    await employee('p1', { jobId: 'j1' });
    await Salaries.insertAsync({
      karkunId: 'p1',
      jobId: 'j1',
      month: '02-2024',
      salary: 20000,
      rashanMadad: 100,
    } as any);

    expect(await run()).toBe(1);

    const created = await Salaries.findOneAsync({ karkunId: 'p1', month: '03-2024' });
    expect(created).toMatchObject({
      jobId: 'j1',
      createdBy: 'u1',
      salary: 20000,
      rashanMadad: 100,
      loanDeduction: 0,
      loanDeductions: [],
      netPayment: 20000,
    });
    expect(created?.createdAt).toEqual(new Date('2024-03-15T10:00:00Z'));
  });

  it('creates a zeroed salary when there is no previous month', async () => {
    await employee('p1', { jobId: 'j1' });
    expect(await run()).toBe(1);
    const created = await Salaries.findOneAsync({ karkunId: 'p1' });
    expect(created).toMatchObject({ salary: 0, netPayment: 0, month: '03-2024' });
  });

  it('is idempotent and never overwrites an existing salary', async () => {
    await employee('p1', { jobId: 'j1' });
    await Salaries.insertAsync({
      karkunId: 'p1',
      jobId: 'j1',
      month: '03-2024',
      salary: 777,
    } as any);
    expect(await run()).toBe(0);
    expect(await Salaries.find({}).countAsync()).toBe(1);
    expect((await Salaries.findOneAsync({}))?.salary).toBe(777);

    await employee('p2', { jobId: 'j2' });
    expect(await run()).toBe(1);
    expect(await run()).toBe(0);
  });

  it('keeps one row per person even when their job changed', async () => {
    await employee('p1', { jobId: 'j2' });
    await Salaries.insertAsync({
      karkunId: 'p1',
      jobId: 'j1',
      month: '03-2024',
      salary: 500,
    } as any);
    expect(await run()).toBe(0);
  });

  it('skips people without a job, non-employees and deleted people', async () => {
    await employee('nojob', {});
    await employee('nulljob', { jobId: null });
    await employee('deleted', { jobId: 'j1' }, { deletedAt: new Date() });
    await People.insertAsync({
      _id: 'notemp',
      isEmployee: false,
      sharedData: { name: 'x' },
      employeeData: { jobId: 'j1' },
    } as any);
    await employee('ok', { jobId: 'j1' });

    expect(await run()).toBe(1);
    const all = await Salaries.find({}).fetchAsync();
    expect(all.map(s => s.karkunId)).toEqual(['ok']);
  });

  it.each([
    ['ended before this month', '2024-02-29T00:00:00Z', 0],
    ['ended on the first of this month', '2024-03-01T00:00:00Z', 1],
    ['ends later this month', '2024-03-20T00:00:00Z', 1],
  ])('employment %s', async (_label, endDate, expected) => {
    await employee('p1', { jobId: 'j1', employmentEndDate: new Date(endDate) });
    expect(await run()).toBe(expected);
  });

  it('includes someone who left during the target month, not today', async () => {
    // Today is in March; the April sheet must not include someone who left in March.
    await People.insertAsync({
      _id: 'left',
      isEmployee: false,
      sharedData: { name: 'left' },
      employeeData: { jobId: 'j1', employmentEndDate: new Date('2024-03-10T00:00:00Z') },
    } as any);
    expect(await run('04-2024', '03-2024')).toBe(0);
    expect(await run('03-2024', '02-2024')).toBe(1);
  });

  it('leaves out someone who joins after the month', async () => {
    await employee('new', {
      jobId: 'j1',
      employmentStartDate: new Date('2024-04-02T00:00:00Z'),
    });
    expect(await run()).toBe(0);
    expect(await run('04-2024', '03-2024')).toBe(1);
  });

  it('reports progress per person', async () => {
    await employee('p1', { jobId: 'j1' });
    await employee('p2', { jobId: 'j1' });
    const progress = vi.fn(async (_fraction: number) => undefined);
    await createMonthlySalaries('03-2024', '02-2024', user, progress);
    expect(progress.mock.calls.map(c => c[0])).toEqual([0.5, 1]);
  });
});

describe('loan deductions', () => {
  it('deducts each running loan, capped at what is owed', async () => {
    await employee('p1', { jobId: 'j1' });
    await Salaries.insertAsync({ karkunId: 'p1', jobId: 'j1', month: '02-2024', salary: 20000 } as any);
    const big = await giveLoan('p1', 10000, 3000);
    const small = await giveLoan('p1', 1000, 1000);
    // 500 of the small loan was paid back in cash, so only 500 is left.
    await recordManualRepayment(small, { amount: 500, date: new Date('2024-02-20T10:00:00Z') }, user);

    await run();

    const row = (await Salaries.findOneAsync({ karkunId: 'p1', month: '03-2024' }))!;
    expect(row.loanDeductions).toEqual([
      { loanId: big, amount: 3000 },
      { loanId: small, amount: 500 },
    ]);
    expect(row).toMatchObject({
      loanDeduction: 3500,
      openingLoan: 10500,
      newLoan: 0,
      closingLoan: 7000,
      netPayment: 16500,
    });
    expect((await Loans.findOneAsync(small))?.status).toBe('settled');
    expect(
      await LoanTransactions.find({ salaryId: row._id, type: 'repayment' }).countAsync()
    ).toBe(2);
  });

  it('does not deduct before the start month', async () => {
    await employee('p1', { jobId: 'j1' });
    const loan = await requestLoan(
      { personId: 'p1', loanType: 'loan', amount: 5000, installmentAmount: 1000, startMonth: '04-2024' },
      user
    );
    await approveLoan(loan!._id, user);
    await disburseLoan(loan!._id, { disbursedOn: new Date('2024-02-10T10:00:00Z') }, user);
    await run();
    expect((await Salaries.findOneAsync({ month: '03-2024' }))?.loanDeduction).toBe(0);
  });

  it('keeps deducting after a job change', async () => {
    await employee('p1', { jobId: 'j1' });
    await Salaries.insertAsync({ karkunId: 'p1', jobId: 'j1', month: '02-2024', salary: 20000 } as any);
    const loan = await giveLoan('p1', 10000, 2000);
    await run();

    // The employee moves to another job.
    await People.updateAsync('p1', { $set: { 'employeeData.jobId': 'j2' } });

    vi.setSystemTime(new Date('2024-04-02T10:00:00Z'));
    await run('04-2024', '03-2024');
    const april = (await Salaries.findOneAsync({ karkunId: 'p1', month: '04-2024' }))!;
    expect(april).toMatchObject({
      jobId: 'j2',
      salary: 20000,
      loanDeduction: 2000,
      openingLoan: 8000,
      closingLoan: 6000,
    });
    expect(april.loanDeductions).toEqual([{ loanId: loan, amount: 2000 }]);
  });
});
