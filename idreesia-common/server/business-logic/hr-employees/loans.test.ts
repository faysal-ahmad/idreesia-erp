import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Loans,
  LoanTransactions,
  LoanWriteOffs,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { createMonthlySalaries } from './create-monthly-salaries';
import { getLoanOutstanding } from './loan-ledger';
import {
  approveLoan,
  approveLoanWriteOff,
  cancelLoan,
  cancelLoanWriteOff,
  disburseLoan,
  getPersonLoanSummary,
  recordManualRepayment,
  rejectLoan,
  rejectLoanWriteOff,
  requestLoan,
  requestLoanWriteOff,
  rescheduleLoan,
  searchLoans,
  searchLoanWriteOffs,
  updateLoanRequest,
  updateLoanWriteOff,
} from './loans';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const FEB_10 = new Date('2024-02-10T10:00:00Z');

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-02-15T10:00:00Z'));
  await People.insertAsync({
    _id: 'e1',
    isEmployee: true,
    isKarkun: true,
    sharedData: { name: 'e1' },
    employeeData: { jobId: 'j1' },
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

const request = (values: Record<string, unknown> = {}) =>
  requestLoan(
    {
      personId: 'e1',
      loanType: 'loan',
      amount: 10000,
      installmentAmount: 2000,
      reason: 'Wedding',
      ...values,
    } as any,
    user
  );

async function activeLoan(values: Record<string, unknown> = {}) {
  const loan = await request(values);
  await approveLoan(loan!._id, user);
  await disburseLoan(loan!._id, { disbursedOn: FEB_10 }, user);
  return loan!._id;
}

describe('requesting', () => {
  it('records a request', async () => {
    const loan = await request();
    expect(loan).toMatchObject({
      personId: 'e1',
      loanType: 'loan',
      amount: 10000,
      installmentAmount: 2000,
      status: 'requested',
      version: 1,
    });
  });

  it('makes a salary advance repayable in one deduction', async () => {
    const loan = await request({ loanType: 'salary-advance', amount: 5000, installmentAmount: 100 });
    expect(loan).toMatchObject({ amount: 5000, installmentAmount: 5000 });
  });

  it.each([
    ['no amount', { amount: 0 }],
    ['installment over the amount', { installmentAmount: 20000 }],
    ['an unknown type', { loanType: 'gift' }],
    ['a bad start month', { startMonth: '2024-03' }],
  ])('refuses %s', async (_label, values) => {
    await expect(request(values)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
  });

  it('only lends to current employees', async () => {
    await People.updateAsync('e1', { $set: { isEmployee: false } });
    await expect(request()).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });

  it('allows several loans and reports the total owed', async () => {
    await activeLoan();
    await activeLoan({ amount: 3000, installmentAmount: 1000 });
    expect(await getPersonLoanSummary('e1')).toEqual({
      personId: 'e1',
      outstanding: 13000,
      activeLoans: 2,
    });
  });

  it('edits a request, but not a stale one', async () => {
    const loan = await request();
    const updated = await updateLoanRequest(
      loan!._id,
      1,
      { loanType: 'loan', amount: 8000, installmentAmount: 1000 },
      user
    );
    expect(updated).toMatchObject({ amount: 8000, installmentAmount: 1000, version: 2 });
    await expect(
      updateLoanRequest(loan!._id, 1, { loanType: 'loan', amount: 1, installmentAmount: 1 }, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
  });
});

describe('approval and disbursement', () => {
  it('approves, then pays out with a disbursement entry', async () => {
    const loan = await request();
    expect(await approveLoan(loan!._id, user)).toMatchObject({
      status: 'approved',
      approvedBy: 'u1',
    });
    const active = await disburseLoan(loan!._id, { disbursedOn: FEB_10 }, user);
    expect(active).toMatchObject({ status: 'active', startMonth: '03-2024', disbursedBy: 'u1' });
    expect(await LoanTransactions.find({ loanId: loan!._id }).fetchAsync()).toMatchObject([
      { type: 'disbursement', amount: 10000, month: '02-2024' },
    ]);
    expect(await getLoanOutstanding(loan!._id)).toBe(10000);
  });

  it('keeps the requested start month, and refuses one before the payout', async () => {
    const loan = await request({ startMonth: '05-2024' });
    await approveLoan(loan!._id, user);
    expect(
      await disburseLoan(loan!._id, { disbursedOn: FEB_10 }, user)
    ).toMatchObject({ startMonth: '05-2024' });

    const early = await request({ startMonth: '01-2024' });
    await approveLoan(early!._id, user);
    await expect(
      disburseLoan(early!._id, { disbursedOn: FEB_10 }, user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });

  it('cannot disburse a loan that is not approved', async () => {
    const loan = await request();
    await expect(
      disburseLoan(loan!._id, { disbursedOn: FEB_10 }, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
  });

  it('rejects and cancels', async () => {
    const one = await request();
    expect(await rejectLoan(one!._id, 'No', user)).toMatchObject({
      status: 'rejected',
      rejectionReason: 'No',
    });
    await expect(approveLoan(one!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });

    const two = await request();
    await approveLoan(two!._id, user);
    expect(await cancelLoan(two!._id, user)).toMatchObject({ status: 'cancelled' });
  });
});

describe('repayment', () => {
  it('settles a loan paid back in full, and refuses overpaying', async () => {
    const loan = await activeLoan();
    await expect(
      recordManualRepayment(loan, { amount: 10001, date: FEB_10 }, user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });

    await recordManualRepayment(loan, { amount: 4000, date: FEB_10 }, user);
    expect((await Loans.findOneAsync(loan))?.status).toBe('active');
    await recordManualRepayment(loan, { amount: 6000, date: FEB_10 }, user);
    expect(await Loans.findOneAsync(loan)).toMatchObject({ status: 'settled' });
  });

  it('reschedules, which can pause deductions', async () => {
    const loan = await activeLoan();
    // Requested (1), approved (2), paid out (3).
    const rescheduled = await rescheduleLoan(
      loan,
      3,
      { installmentAmount: 500, startMonth: '06-2024' },
      user
    );
    expect(rescheduled).toMatchObject({ installmentAmount: 500, startMonth: '06-2024' });

    await createMonthlySalaries('03-2024', '02-2024', user);
    expect((await Salaries.findOneAsync({ month: '03-2024' }))?.loanDeduction).toBe(0);
  });

  it('recovers a salary advance in one deduction, then settles it', async () => {
    const advance = await activeLoan({ loanType: 'salary-advance', amount: 3000 });
    await createMonthlySalaries('03-2024', '02-2024', user);
    const row = (await Salaries.findOneAsync({ month: '03-2024' }))!;
    expect(row.loanDeductions).toEqual([{ loanId: advance, amount: 3000 }]);
    expect((await Loans.findOneAsync(advance))?.status).toBe('settled');
  });
});

describe('write-offs', () => {
  it('only writes off active loans, one request at a time', async () => {
    const requested = await request();
    await expect(
      requestLoanWriteOff(requested!._id, { amount: 100, reason: 'x' }, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });

    const loan = await activeLoan();
    await requestLoanWriteOff(loan, { amount: 1000, reason: 'Hardship' }, user);
    await expect(
      requestLoanWriteOff(loan, { amount: 1000, reason: 'Again' }, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
  });

  it('refuses writing off more than is owed, or without a reason', async () => {
    const loan = await activeLoan();
    await expect(
      requestLoanWriteOff(loan, { amount: 10001, reason: 'x' }, user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
    await expect(
      requestLoanWriteOff(loan, { amount: 10, reason: ' ' }, user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });

  it('a full write-off closes the loan', async () => {
    const loan = await activeLoan();
    const writeOff = await requestLoanWriteOff(loan, { amount: 10000, reason: 'Passed away' }, user);
    expect(await approveLoanWriteOff(writeOff!._id, user)).toMatchObject({
      status: 'approved',
      approvedBy: 'u1',
    });
    expect(await Loans.findOneAsync(loan)).toMatchObject({
      status: 'written-off',
      writtenOffBy: 'u1',
    });
    expect(await getLoanOutstanding(loan)).toBe(0);
  });

  it('a partial write-off leaves the loan running on the rest', async () => {
    const loan = await activeLoan();
    const writeOff = await requestLoanWriteOff(loan, { amount: 4000, reason: 'Hardship' }, user);
    await approveLoanWriteOff(writeOff!._id, user);
    expect((await Loans.findOneAsync(loan))?.status).toBe('active');
    expect(await getLoanOutstanding(loan)).toBe(6000);
  });

  it('cannot approve more than is now owed until the request is changed', async () => {
    const loan = await activeLoan();
    const writeOff = await requestLoanWriteOff(loan, { amount: 9000, reason: 'Hardship' }, user);
    // A deduction lowers the balance to 8000 while the request waits.
    await recordManualRepayment(loan, { amount: 2000, date: FEB_10 }, user);
    await expect(approveLoanWriteOff(writeOff!._id, user)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
    await updateLoanWriteOff(writeOff!._id, 1, { amount: 8000, reason: 'Hardship' }, user);
    await approveLoanWriteOff(writeOff!._id, user);
    expect((await Loans.findOneAsync(loan))?.status).toBe('written-off');
  });

  it('rejects, cancels, and refuses stale changes', async () => {
    const loan = await activeLoan();
    const one = await requestLoanWriteOff(loan, { amount: 100, reason: 'x' }, user);
    expect(await rejectLoanWriteOff(one!._id, 'No', user)).toMatchObject({ status: 'rejected' });
    await expect(approveLoanWriteOff(one!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });

    const two = await requestLoanWriteOff(loan, { amount: 100, reason: 'y' }, user);
    await updateLoanWriteOff(two!._id, 1, { amount: 200, reason: 'y' }, user);
    await expect(
      updateLoanWriteOff(two!._id, 1, { amount: 300, reason: 'y' }, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
    expect(await cancelLoanWriteOff(two!._id, user)).toMatchObject({ status: 'cancelled' });
    expect(await getLoanOutstanding(loan)).toBe(10000);
  });

  it('lists write-offs by status', async () => {
    const loan = await activeLoan();
    await requestLoanWriteOff(loan, { amount: 100, reason: 'x' }, user);
    expect(await searchLoanWriteOffs({ statuses: ['requested'] })).toMatchObject({
      totalResults: 1,
    });
    expect(await LoanWriteOffs.find({}).countAsync()).toBe(1);
  });
});

describe('searchLoans', () => {
  it('filters by person, type and status', async () => {
    await activeLoan();
    await request({ loanType: 'salary-advance', amount: 1000 });
    expect((await searchLoans({ personId: 'e1' })).totalResults).toBe(2);
    expect((await searchLoans({ loanType: 'salary-advance' })).totalResults).toBe(1);
    expect((await searchLoans({ statuses: ['active'] })).totalResults).toBe(1);
  });
});
