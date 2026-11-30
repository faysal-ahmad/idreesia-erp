import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  BenefitTypes,
  EmploymentEvents,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  backfillEmployeePay,
  migrateRashanMadadToBenefits,
  seedRashanMadadBenefitType,
} from './benefit-migration';
import { getPayForMonth } from './employee-pay';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-05-10T10:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

// Old rows, written straight to the collection as the old schema allowed.
const oldRow = (karkunId: string, month: string, salary: number, rashanMadad?: number) =>
  (Salaries.rawCollection() as any).insertOne({
    _id: `${karkunId}-${month}`,
    karkunId,
    jobId: 'j1',
    month,
    salary,
    netPayment: salary,
    ...(rashanMadad === undefined ? {} : { rashanMadad }),
  } as any);

describe('migrateRashanMadadToBenefits', () => {
  it('moves rashan madad into benefits and removes the field', async () => {
    const rashan = await seedRashanMadadBenefitType(user);
    expect(await seedRashanMadadBenefitType(user)).toBe(rashan);
    expect(await BenefitTypes.findOneAsync(rashan)).toMatchObject({
      name: 'Rashan Madad',
      payment: 'separate',
      isActive: true,
    });

    await oldRow('p1', '01-2024', 20000, 3000);
    await oldRow('p1', '02-2024', 20000, 0);
    await oldRow('p2', '02-2024', 15000);

    expect(await migrateRashanMadadToBenefits(rashan)).toEqual({ rows: 3, total: 3000 });

    const rows: any[] = await (Salaries.rawCollection() as any).find({}).sort({ _id: 1 }).toArray();
    expect(rows.map((row: any) => [row._id, row.benefits, row.rashanMadad])).toEqual([
      ['p1-01-2024', [{ benefitTypeId: rashan, amount: 3000 }], undefined],
      ['p1-02-2024', [], undefined],
      ['p2-02-2024', [], undefined],
    ]);
    // Net payment is untouched: rashan madad is paid separately.
    expect(rows[0].netPayment).toBe(20000);

    // Running again changes nothing.
    expect(await migrateRashanMadadToBenefits(rashan)).toEqual({ rows: 0, total: 3000 });
  });
});

describe('backfillEmployeePay', () => {
  it('records the pay changes on the salary rows of the current employment', async () => {
    const rashan = await seedRashanMadadBenefitType(user);
    await People.insertAsync({
      _id: 'p1',
      isEmployee: true,
      sharedData: { name: 'p1' },
      employeeData: { jobId: 'j1', employmentStartDate: new Date('2024-01-05T00:00:00Z') },
    } as any);
    await oldRow('p1', '12-2023', 9000, 0); // an earlier employment
    await oldRow('p1', '01-2024', 20000, 3000);
    await oldRow('p1', '02-2024', 20000, 3000);
    await oldRow('p1', '03-2024', 22000, 3000);
    await oldRow('p1', '04-2024', 22000, 0);
    await migrateRashanMadadToBenefits(rashan);

    expect(await backfillEmployeePay(user)).toBe(1);

    const events = (await EmploymentEvents.find({ personId: 'p1' }).fetchAsync()).map(
      event => event.details as any
    );
    expect(events.map(details => [details.effectiveMonth, details.toSalary])).toEqual([
      ['01-2024', 20000],
      ['03-2024', 22000],
      ['04-2024', 22000],
    ]);
    expect((await People.findOneAsync('p1'))?.employeeData).toMatchObject({
      salary: 22000,
      benefits: [],
    });
    expect((await getPayForMonth('p1', '02-2024')).benefits).toEqual([
      { benefitTypeId: rashan, amount: 3000 },
    ]);

    // People with a pay history are skipped.
    expect(await backfillEmployeePay(user)).toBe(0);
  });
});
