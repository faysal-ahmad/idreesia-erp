import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Bonuses,
  BonusRuns,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  addBonusLine,
  approveBonusRun,
  cancelBonusRun,
  createBonusRun,
  createBonusType,
  getBonusRunTotals,
  markBonusRunPaid,
  payBonusLineSeparately,
  regenerateBonusRun,
  removeBonusLine,
  removeBonusType,
  returnBonusRun,
  searchBonusRuns,
  submitBonusRun,
  updateBonusLine,
  updateBonusType,
  withdrawBonusRun,
} from './bonuses';
import { createMonthlySalaries } from './create-monthly-salaries';
import { deleteSalaries } from './salaries';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
let eidTypeId: string;

const person = (id: string, employeeData: Record<string, unknown>, isEmployee = true) =>
  People.insertAsync({
    _id: id,
    isEmployee,
    sharedData: { name: id },
    employeeData,
  } as any);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-03-20T10:00:00Z'));
  // The bonus basis is each employee's monthly salary (their pay).
  await person('a', { jobId: 'j1', salary: 30000 });
  await person('b', { jobId: 'j2', salary: 10000 });
  // Left in February: not in a March run.
  await person('gone', { jobId: 'j1', employmentEndDate: new Date('2024-02-20T00:00:00Z') }, false);
  // Joins in April.
  await person('later', { jobId: 'j1', employmentStartDate: new Date('2024-04-05T00:00:00Z') });
  await Salaries.insertAsync({ karkunId: 'a', jobId: 'j1', month: '03-2024', salary: 30000 } as any);
  // b has no March row yet.
  await Salaries.insertAsync({ karkunId: 'b', jobId: 'j2', month: '02-2024', salary: 10000 } as any);
  const eid = await createBonusType(
    { name: 'Eid ul Fitr', defaultBasis: 'salary-multiple', defaultValue: 1, isActive: true },
    user
  );
  eidTypeId = eid!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

const newRun = (values: Record<string, unknown> = {}) =>
  createBonusRun(
    {
      name: 'Eid ul Fitr 2024',
      bonusTypeId: eidTypeId,
      month: '03-2024',
      paymentMode: 'separate',
      ...values,
    } as any,
    user
  );

/** Approval needs a submitted run. */
const submitAndApprove = async (runId: string) => {
  await submitBonusRun(runId, user);
  return approveBonusRun(runId, user);
};

const linesOf = async (runId: string) =>
  (await Bonuses.find({ runId }, { sort: { personId: 1 } }).fetchAsync()).map(line => ({
    personId: line.personId,
    amount: line.amount,
  }));

describe('bonus types', () => {
  it('cannot remove a type in use, only deactivate it', async () => {
    await newRun();
    await expect(removeBonusType(eidTypeId, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    await updateBonusType(
      eidTypeId,
      { name: 'Eid ul Fitr', defaultBasis: 'salary-multiple', defaultValue: 1, isActive: false },
      user
    );
    await expect(newRun()).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });
});

describe('creating a run', () => {
  it('gives everyone employed in the month a line from their salary', async () => {
    const run = await newRun();
    expect(run).toMatchObject({ status: 'draft', version: 1 });
    expect(await linesOf(run!._id)).toEqual([
      { personId: 'a', amount: 30000 },
      { personId: 'b', amount: 10000 },
    ]);
  });

  it("takes how it's worked out from its type", async () => {
    const fixed = await createBonusType(
      { name: 'Wedding', defaultBasis: 'fixed', defaultValue: 5000, isActive: true },
      user
    );
    // Values sent for the run itself are ignored.
    const run = await newRun({ bonusTypeId: fixed!._id, basis: 'salary-multiple', value: 9 });
    expect(run).toMatchObject({ basis: 'fixed', value: 5000 });
    expect(await linesOf(run!._id)).toEqual([
      { personId: 'a', amount: 5000 },
      { personId: 'b', amount: 5000 },
    ]);
  });

  it('defaults a with-salary run to the next salary month', async () => {
    const run = await newRun({ paymentMode: 'with-salary' });
    expect(run?.salaryMonth).toBe('04-2024');
  });
});

describe('adjusting a draft', () => {
  it('edits, removes and adds lines, and regenerates', async () => {
    const run = await newRun();
    const [lineA, lineB] = await Bonuses.find({ runId: run!._id }, { sort: { personId: 1 } }).fetchAsync();
    await updateBonusLine(lineA._id, { amount: 25000, remarks: 'Half month' }, user);
    await removeBonusLine(lineB._id, user);
    expect(await linesOf(run!._id)).toEqual([{ personId: 'a', amount: 25000 }]);

    await expect(addBonusLine(run!._id, 'gone', {}, user)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
    await addBonusLine(run!._id, 'b', { amount: 7000 }, user);
    await expect(addBonusLine(run!._id, 'b', {}, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });

    await regenerateBonusRun(run!._id, 1, user);
    expect(await linesOf(run!._id)).toEqual([
      { personId: 'a', amount: 30000 },
      { personId: 'b', amount: 10000 },
    ]);
  });

  it('locks the lines once approved', async () => {
    const run = await newRun();
    const line = await Bonuses.findOneAsync({ runId: run!._id });
    await submitAndApprove(run!._id);
    await expect(updateBonusLine(line!._id, { amount: 1 }, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    await expect(approveBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
  });

  it('refuses submitting or approving an empty run', async () => {
    const run = await newRun();
    await Bonuses.removeAsync({ runId: run!._id });
    await expect(submitBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
    await expect(approveBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
  });
});

describe('submitting for approval', () => {
  it('approves only a submitted run', async () => {
    const run = await newRun();
    await expect(approveBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    expect(await submitBonusRun(run!._id, user)).toMatchObject({
      status: 'submitted',
      submittedBy: 'u1',
    });
    expect(await approveBonusRun(run!._id, user)).toMatchObject({ status: 'approved' });
  });

  it('locks a submitted run until it comes back to draft', async () => {
    const run = await newRun();
    const line = await Bonuses.findOneAsync({ runId: run!._id });
    await submitBonusRun(run!._id, user);
    await expect(updateBonusLine(line!._id, { amount: 1 }, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    await expect(submitBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });

    expect(await withdrawBonusRun(run!._id, user)).toMatchObject({ status: 'draft' });
    await updateBonusLine(line!._id, { amount: 1 }, user);
    await expect(withdrawBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
  });

  it('is returned to draft with a reason, then resubmitted', async () => {
    const run = await newRun();
    await submitBonusRun(run!._id, user);
    await expect(returnBonusRun(run!._id, ' ', user)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });
    expect(await returnBonusRun(run!._id, 'Check the amounts', user)).toMatchObject({
      status: 'draft',
      returnedBy: 'u1',
      returnReason: 'Check the amounts',
    });
    await expect(returnBonusRun(run!._id, 'Again', user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    expect(await submitAndApprove(run!._id)).toMatchObject({ status: 'approved' });
  });

  it('can be cancelled while submitted', async () => {
    const run = await newRun();
    await submitBonusRun(run!._id, user);
    expect(await cancelBonusRun(run!._id, user)).toMatchObject({ status: 'cancelled' });
  });
});

describe('paid separately', () => {
  it('is marked paid with all its lines', async () => {
    const run = await newRun();
    await expect(markBonusRunPaid(run!._id, null, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    await submitAndApprove(run!._id);
    const paid = await markBonusRunPaid(run!._id, new Date('2024-04-08T10:00:00Z'), user);
    expect(paid).toMatchObject({ status: 'paid' });
    expect(await Bonuses.find({ runId: run!._id, paidOn: { $exists: false } }).countAsync()).toBe(0);
    expect((await getBonusRunTotals([run!._id])).get(run!._id)).toEqual({
      employees: 2,
      total: 40000,
    });
  });
});

describe('paid with salary', () => {
  it('goes onto existing rows at approval and new rows when they are created', async () => {
    const run = await newRun({ paymentMode: 'with-salary', salaryMonth: '03-2024' });
    await submitAndApprove(run!._id);

    // a already has a March row: the bonus is on it now.
    const rowA = (await Salaries.findOneAsync({ karkunId: 'a', month: '03-2024' }))!;
    expect(rowA.bonuses).toMatchObject([{ name: 'Eid ul Fitr 2024', amount: 30000 }]);
    expect(rowA.netPayment).toBe(60000);
    expect((await BonusRuns.findOneAsync(run!._id))?.status).toBe('approved');

    // b's March row is created later and picks the bonus up; the run is then paid.
    await createMonthlySalaries('03-2024', user);
    const rowB = (await Salaries.findOneAsync({ karkunId: 'b', month: '03-2024' }))!;
    expect(rowB.bonuses).toMatchObject([{ amount: 10000 }]);
    expect(rowB.netPayment).toBe(20000);
    expect((await BonusRuns.findOneAsync(run!._id))?.status).toBe('paid');

    // Deleting a row takes its bonus off and the run is unpaid again.
    await deleteSalaries('03-2024', [rowB._id], user);
    expect((await BonusRuns.findOneAsync(run!._id))?.status).toBe('approved');
    expect(await Bonuses.findOneAsync({ runId: run!._id, personId: 'b' })).toMatchObject({});
    expect((await Bonuses.findOneAsync({ runId: run!._id, personId: 'b' }))?.salaryId).toBeUndefined();
  });

  it('pays someone with no salary row separately', async () => {
    const run = await newRun({ paymentMode: 'with-salary', salaryMonth: '03-2024' });
    await submitAndApprove(run!._id);
    const lineB = (await Bonuses.findOneAsync({ runId: run!._id, personId: 'b' }))!;
    await payBonusLineSeparately(lineB._id, null, user);
    expect((await BonusRuns.findOneAsync(run!._id))?.status).toBe('paid');
    await expect(payBonusLineSeparately(lineB._id, null, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
  });

  it('cancelling takes the bonuses off the salary rows', async () => {
    const run = await newRun({ paymentMode: 'with-salary', salaryMonth: '03-2024' });
    await submitAndApprove(run!._id);
    await cancelBonusRun(run!._id, user);
    const rowA = (await Salaries.findOneAsync({ karkunId: 'a', month: '03-2024' }))!;
    expect(rowA.bonuses).toEqual([]);
    expect(rowA.netPayment).toBe(30000);
    expect((await BonusRuns.findOneAsync(run!._id))?.status).toBe('cancelled');
  });

  it('cannot be cancelled once its salary rows can no longer be edited', async () => {
    const run = await newRun({ paymentMode: 'with-salary', salaryMonth: '03-2024' });
    await submitAndApprove(run!._id);
    vi.setSystemTime(new Date('2024-05-02T10:00:00Z'));
    await expect(cancelBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
  });

  it('cannot be cancelled once a bonus was paid separately', async () => {
    const run = await newRun({ paymentMode: 'with-salary', salaryMonth: '04-2024' });
    await submitAndApprove(run!._id);
    const lineB = (await Bonuses.findOneAsync({ runId: run!._id, personId: 'b' }))!;
    await payBonusLineSeparately(lineB._id, null, user);
    await expect(cancelBonusRun(run!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
  });
});

describe('searchBonusRuns', () => {
  it('filters by year and status, newest month first', async () => {
    await newRun();
    await newRun({ name: 'Eid ul Adha 2024', month: '06-2024' });
    const { data, totalResults } = await searchBonusRuns({ year: 2024 });
    expect(totalResults).toBe(2);
    expect(data.map(run => run.month)).toEqual(['06-2024', '03-2024']);
    expect((await searchBonusRuns({ year: 2023 })).totalResults).toBe(0);
    expect((await searchBonusRuns({ statuses: ['paid'] })).totalResults).toBe(0);
  });
});
