import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  BenefitTypes,
  EmploymentEvents,
  Loans,
  LoanTransactions,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { createMonthlySalaries } from './create-monthly-salaries';
import { getLoanOutstanding } from './loan-ledger';
import { approveLoan, disburseLoan, requestLoan } from './loans';
import { deleteAllSalaries, deleteSalaries, updateSalary } from './salaries';
import { computeNetPayment } from './salary-rows';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-03-02T10:00:00Z'));
  await People.insertAsync({
    _id: 'e1',
    isEmployee: true,
    sharedData: { name: 'e1' },
    employeeData: { jobId: 'j1', salary: 20000 },
  } as any);
  await Salaries.insertAsync({ karkunId: 'e1', jobId: 'j1', month: '02-2024', salary: 20000 } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

async function loanAndMarchSalary(amount = 3000, installmentAmount = 2000) {
  const loan = await requestLoan(
    { personId: 'e1', loanType: 'loan', amount, installmentAmount, startMonth: '03-2024' },
    user
  );
  await approveLoan(loan!._id, user);
  await disburseLoan(loan!._id, { disbursedOn: new Date('2024-02-10T10:00:00Z') }, user);
  await createMonthlySalaries('03-2024', user);
  const row = (await Salaries.findOneAsync({ month: '03-2024' }))!;
  return { loanId: loan!._id, row };
}

const values = (extra: Record<string, unknown> = {}) =>
  ({ salary: 20000, arrears: 0, otherDeduction: 0, ...extra }) as any;

describe('computeNetPayment', () => {
  it('adds arrears and bonuses and takes off deductions', () => {
    expect(
      computeNetPayment({
        salary: 20000,
        arrears: 1000,
        otherDeduction: 500,
        loanDeduction: 2000,
        bonuses: [{ amount: 20000 }],
      })
    ).toBe(38500);
    expect(computeNetPayment({})).toBe(0);
  });
});

describe('updateSalary', () => {
  it('changes amounts, recomputes net pay and clears the approval', async () => {
    const { row } = await loanAndMarchSalary();
    await Salaries.updateAsync(row._id, { $set: { approvedOn: new Date(), approvedBy: 'x' } });
    const updated = await updateSalary(row._id, values({ arrears: 1000, otherDeduction: 300 }), user);
    expect(updated).toMatchObject({ arrears: 1000, otherDeduction: 300, netPayment: 18700 });
    expect(updated?.approvedOn).toBeUndefined();
  });

  it('rewrites the ledger when a deduction is skipped, and restores it', async () => {
    const { loanId, row } = await loanAndMarchSalary();
    expect(await getLoanOutstanding(loanId)).toBe(1000);

    const skipped = await updateSalary(
      row._id,
      values({ loanDeductions: [{ loanId, amount: 0 }] }),
      user
    );
    expect(skipped).toMatchObject({ loanDeduction: 0, loanDeductions: [], closingLoan: 3000 });
    expect(await LoanTransactions.find({ salaryId: row._id }).countAsync()).toBe(0);
    expect(await getLoanOutstanding(loanId)).toBe(3000);

    // Deduct everything: the loan settles.
    await updateSalary(row._id, values({ loanDeductions: [{ loanId, amount: 3000 }] }), user);
    expect(await getLoanOutstanding(loanId)).toBe(0);
    expect((await Loans.findOneAsync(loanId))?.status).toBe('settled');

    // And back: it reopens.
    await updateSalary(row._id, values({ loanDeductions: [{ loanId, amount: 1000 }] }), user);
    expect((await Loans.findOneAsync(loanId))?.status).toBe('active');
  });

  it('refuses deducting more than is owed or for another person\'s loan', async () => {
    const { loanId, row } = await loanAndMarchSalary();
    await expect(
      updateSalary(row._id, values({ loanDeductions: [{ loanId, amount: 3001 }] }), user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });

    await People.insertAsync({ _id: 'e2', isEmployee: true, sharedData: { name: 'e2' } } as any);
    const other = await requestLoan(
      { personId: 'e2', loanType: 'loan', amount: 100, installmentAmount: 100 },
      user
    );
    await expect(
      updateSalary(row._id, values({ loanDeductions: [{ loanId: other!._id, amount: 1 }] }), user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });
});

describe('updateSalary: the quick edit of pay', () => {
  const payEvents = () =>
    EmploymentEvents.find({ personId: 'e1', eventType: 'pay-changed' }).fetchAsync() as Promise<any[]>;

  it("changes the employee's pay from the row's month and records it", async () => {
    const rashan = await BenefitTypes.insertAsync({ name: 'Rashan Madad', payment: 'separate', isActive: true });
    await createMonthlySalaries('03-2024', user);
    const row = (await Salaries.findOneAsync({ month: '03-2024' }))!;

    const updated = await updateSalary(
      row._id,
      values({ salary: 25000, benefits: [{ benefitTypeId: rashan, amount: 3000 }] }),
      user
    );
    expect(updated).toMatchObject({ salary: 25000, netPayment: 25000 });
    expect(updated?.benefits).toEqual([{ benefitTypeId: rashan, amount: 3000 }]);

    const [event] = await payEvents();
    expect(event.details).toMatchObject({
      effectiveMonth: '03-2024',
      fromSalary: 20000,
      toSalary: 25000,
      fromBenefits: [],
      toBenefits: [{ benefitTypeId: rashan, amount: 3000 }],
    });
    expect(event.remarks).toBe('Changed on the salary sheet.');
    expect((await People.findOneAsync('e1'))?.employeeData).toMatchObject({ salary: 25000 });

    // April's sheet takes the new pay.
    await createMonthlySalaries('04-2024', user);
    expect((await Salaries.findOneAsync({ month: '04-2024' }))?.salary).toBe(25000);
  });

  it('records nothing when only arrears or deductions change', async () => {
    await createMonthlySalaries('03-2024', user);
    const row = (await Salaries.findOneAsync({ month: '03-2024' }))!;
    await updateSalary(row._id, values({ arrears: 500 }), user);
    expect(await payEvents()).toHaveLength(0);
  });

  it('keeps the pay when salary and benefits are left out', async () => {
    await createMonthlySalaries('03-2024', user);
    const row = (await Salaries.findOneAsync({ month: '03-2024' }))!;
    const updated = await updateSalary(row._id, { arrears: 100, otherDeduction: 0 } as any, user);
    expect(updated).toMatchObject({ salary: 20000, netPayment: 20100 });
    expect(await payEvents()).toHaveLength(0);
  });
});

describe('deleting salaries', () => {
  it('gives the deductions back and reopens a settled loan', async () => {
    const { loanId, row } = await loanAndMarchSalary(2000, 2000);
    expect((await Loans.findOneAsync(loanId))?.status).toBe('settled');

    // Only rows of the given month are deleted.
    expect(await deleteSalaries('04-2024', [row._id], user)).toBe(0);
    expect(await deleteSalaries('03-2024', [row._id], user)).toBe(1);
    expect(await getLoanOutstanding(loanId)).toBe(2000);
    expect((await Loans.findOneAsync(loanId))?.status).toBe('active');
  });

  it('deletes a whole month', async () => {
    await loanAndMarchSalary();
    expect(await deleteAllSalaries('03-2024', user)).toBe(1);
    expect(await Salaries.find({ month: '03-2024' }).countAsync()).toBe(0);
    expect(await LoanTransactions.find({ type: 'repayment' }).countAsync()).toBe(0);
  });
});
