import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  BenefitTypes,
  EmploymentEvents,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { changeEmployeePay, getPayForMonth, normalizeBenefits } from './employee-pay';
import { computeNetPayment, withSalaryBenefitTotal } from './salary-rows';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
let rashan: string;
let conveyance: string;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-03-10T10:00:00Z'));
  rashan = await BenefitTypes.insertAsync({ name: 'Rashan Madad', payment: 'separate', isActive: true });
  conveyance = await BenefitTypes.insertAsync({ name: 'Conveyance', payment: 'with-salary', isActive: true });
  await People.insertAsync({
    _id: 'e1',
    isEmployee: true,
    sharedData: { name: 'e1' },
    employeeData: { jobId: 'j1', employmentStatus: 'confirmed', salary: 20000, benefits: [] },
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

const change = (values: Record<string, unknown>) =>
  changeEmployeePay({ personId: 'e1', salary: 20000, effectiveMonth: '03-2024', ...values } as any, user);

const row = (month: string, extra: Record<string, unknown> = {}) =>
  Salaries.insertAsync({ karkunId: 'e1', jobId: 'j1', month, salary: 20000, benefits: [], ...extra } as any);

describe('changeEmployeePay', () => {
  it('updates the current pay and records the change', async () => {
    const { employee, skippedApprovedMonths } = await change({
      salary: 25000,
      benefits: [{ benefitTypeId: rashan, amount: 3000 }],
      remarks: 'Yearly raise',
    });
    expect(employee?.employeeData).toMatchObject({
      salary: 25000,
      benefits: [{ benefitTypeId: rashan, amount: 3000 }],
    });
    expect(skippedApprovedMonths).toEqual([]);
    const events = await EmploymentEvents.find({ personId: 'e1' }).fetchAsync();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      eventType: 'pay-changed',
      remarks: 'Yearly raise',
      details: { effectiveMonth: '03-2024', fromSalary: 20000, toSalary: 25000 },
    });
    expect(events[0].effectiveDate).toEqual(new Date('2024-02-29T19:00:00Z'));
  });

  it('puts the new pay on rows from the effective month, but not approved ones', async () => {
    const feb = await row('02-2024');
    const mar = await row('03-2024');
    const apr = await row('04-2024', { approvedOn: new Date(), approvedBy: 'x' });

    const { skippedApprovedMonths } = await change({
      salary: 22000,
      benefits: [{ benefitTypeId: conveyance, amount: 1000 }],
    });
    expect(skippedApprovedMonths).toEqual(['04-2024']);
    expect((await Salaries.findOneAsync(feb))?.salary).toBe(20000);
    const march = await Salaries.findOneAsync(mar);
    expect(march).toMatchObject({ salary: 22000, netPayment: 23000 });
    expect((await Salaries.findOneAsync(apr))?.salary).toBe(20000);
  });

  it('works out the pay for any month from the history', async () => {
    await change({ salary: 22000, effectiveMonth: '03-2024' });
    await change({ salary: 24000, effectiveMonth: '06-2024' });
    expect((await getPayForMonth('e1', '02-2024')).salary).toBe(0);
    expect((await getPayForMonth('e1', '03-2024')).salary).toBe(22000);
    expect((await getPayForMonth('e1', '05-2024')).salary).toBe(22000);
    expect((await getPayForMonth('e1', '07-2024')).salary).toBe(24000);
    // The current pay is the latest change, even one effective later.
    expect((await People.findOneAsync('e1'))?.employeeData?.salary).toBe(24000);
  });

  it('falls back to the employee record when there is no history', async () => {
    expect(await getPayForMonth('e1', '03-2024')).toEqual({ salary: 20000, benefits: [] });
  });

  it('refuses a change to nothing, a duplicate or inactive benefit, and a non-employee', async () => {
    await expect(change({ salary: 20000 })).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
    await expect(
      change({
        benefits: [
          { benefitTypeId: rashan, amount: 1 },
          { benefitTypeId: rashan, amount: 2 },
        ],
      })
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });

    await BenefitTypes.updateAsync(conveyance, { $set: { isActive: false } });
    await expect(
      change({ benefits: [{ benefitTypeId: conveyance, amount: 1 }] })
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });

    await People.insertAsync({ _id: 'k1', isKarkun: true, sharedData: { name: 'k1' } } as any);
    await expect(
      changeEmployeePay({ personId: 'k1', salary: 1, effectiveMonth: '03-2024' }, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
  });

  it('keeps an inactive benefit the employee already has', async () => {
    await change({ salary: 21000, benefits: [{ benefitTypeId: conveyance, amount: 500 }] });
    await BenefitTypes.updateAsync(conveyance, { $set: { isActive: false } });
    await change({
      salary: 22000,
      effectiveMonth: '04-2024',
      benefits: [{ benefitTypeId: conveyance, amount: 500 }],
    });
    expect((await getPayForMonth('e1', '04-2024')).benefits).toEqual([
      { benefitTypeId: conveyance, amount: 500 },
    ]);
  });
});

describe('benefits in the net payment', () => {
  it('adds benefits paid with salary, not those paid separately', async () => {
    const withSalary = await withSalaryBenefitTotal([
      { benefitTypeId: rashan, amount: 3000 },
      { benefitTypeId: conveyance, amount: 1000 },
    ]);
    expect(withSalary).toBe(1000);
    expect(computeNetPayment({ salary: 20000, withSalaryBenefits: withSalary })).toBe(21000);
  });

  it('drops zero amounts and orders lines', () => {
    expect(
      normalizeBenefits([
        { benefitTypeId: 'b', amount: 1 },
        { benefitTypeId: 'a', amount: 0 },
        { benefitTypeId: 'a2', amount: 2 },
      ])
    ).toEqual([
      { benefitTypeId: 'a2', amount: 2 },
      { benefitTypeId: 'b', amount: 1 },
    ]);
  });
});
