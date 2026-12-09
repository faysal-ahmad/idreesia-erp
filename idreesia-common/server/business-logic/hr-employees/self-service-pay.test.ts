import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  BenefitTypes,
  Jobs,
  Loans,
  LoanTransactions,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { getMyPay, getMySalary } from './self-service-pay';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const me = { _id: 'u-e1', personId: 'e1' };

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-03-10T10:00:00Z'));
  await Jobs.insertAsync({ _id: 'j1', name: 'Cook' } as any);
  await BenefitTypes.insertAsync({ _id: 'b1', name: 'Transport', payment: 'with-salary', isActive: true } as any);
  await BenefitTypes.insertAsync({ _id: 'b2', name: 'Medical', payment: 'separate', isActive: true } as any);
  for (const [_id, isEmployee] of [['e1', true], ['e2', true], ['x1', false]] as const) {
    await People.insertAsync({
      _id,
      isEmployee,
      sharedData: { name: _id },
      employeeData: {
        jobId: 'j1',
        salary: 50000,
        benefits: [{ benefitTypeId: 'b1', amount: 2000 }],
        bankAccountDetails: 'secret-bank',
      },
    } as any);
  }
  const salary = (_id: string, karkunId: string, month: string) =>
    Salaries.insertAsync({
      _id,
      karkunId,
      jobId: 'j1',
      month,
      salary: 50000,
      benefits: [
        { benefitTypeId: 'b1', amount: 2000 },
        { benefitTypeId: 'b2', amount: 1000 },
      ],
      loanDeduction: 5000,
      netPayment: 47000,
    } as any);
  await salary('s1', 'e1', '01-2024');
  await salary('s2', 'e1', '03-2024');
  await salary('s3', 'e1', '12-2023');
  await salary('s4', 'e2', '02-2024');

  await Loans.insertAsync({
    _id: 'l1',
    personId: 'e1',
    loanType: 'loan',
    amount: 20000,
    installmentAmount: 5000,
    startMonth: '01-2024',
    status: 'active',
    createdAt: new Date('2023-12-20T00:00:00Z'),
  } as any);
  await Loans.insertAsync({ _id: 'l2', personId: 'e2', loanType: 'loan', amount: 9000, installmentAmount: 1000, status: 'active' } as any);
  await LoanTransactions.insertAsync({ loanId: 'l1', personId: 'e1', type: 'disbursement', amount: 20000, month: '12-2023' } as any);
  await LoanTransactions.insertAsync({ loanId: 'l1', personId: 'e1', type: 'repayment', amount: 5000, month: '01-2024' } as any);
  await LoanTransactions.insertAsync({ loanId: 'l2', personId: 'e2', type: 'disbursement', amount: 9000, month: '12-2023' } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('getMyPay', () => {
  it("returns my current pay, the year's salary rows and my loans only", async () => {
    const pay = await getMyPay(me, 2024);
    expect(pay).toMatchObject({
      year: 2024,
      currentSalary: 50000,
      currentBenefits: [{ name: 'Transport', amount: 2000, paidSeparately: false }],
      loanOutstanding: 15000,
    });
    expect(pay?.salaries.map(row => [row._id, row.isCurrentMonth])).toEqual([
      ['s2', true],
      ['s1', false],
    ]);
    expect(pay?.salaries[0]).toMatchObject({
      month: '03-2024',
      jobName: 'Cook',
      netPayment: 47000,
      benefits: [
        { name: 'Transport', amount: 2000, paidSeparately: false },
        { name: 'Medical', amount: 1000, paidSeparately: true },
      ],
    });
    expect(pay?.loans).toEqual([
      expect.objectContaining({ _id: 'l1', amount: 20000, outstanding: 15000, status: 'active' }),
    ]);
    expect(JSON.stringify(pay)).not.toContain('secret-bank');
  });

  it('gives anyone who is not a current employee nothing', async () => {
    expect(await getMyPay({ personId: 'x1' }, 2024)).toBeNull();
    expect(await getMyPay(null, 2024)).toBeNull();
  });

  it('opens only my own salary row', async () => {
    expect((await getMySalary(me, 's1'))?.month).toBe('01-2024');
    expect(await getMySalary(me, 's4')).toBeNull();
  });
});
