import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import { Ncrs } from 'meteor/idreesia-common/server/collections/hr';

import {
  addNcrAction,
  cancelNcr,
  closeNcr,
  completeNcrAction,
  countOverdueActions,
  createNcr,
  getNcr,
  markNcrImplemented,
  planNcrActions,
  removeNcrAction,
  searchNcrs,
  startNcrInvestigation,
  updateNcr,
  verifyNcr,
} from './ncrs';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const limited = { canSeeRestricted: false };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const values = (extra: Record<string, unknown> = {}) => ({
  title: 'Cash counted by one person',
  source: 'incident',
  severity: 'major',
  description: 'The day\'s cash was counted without a second person.',
  ...extra,
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('creating', () => {
  it('numbers NCRs in sequence per year and starts them open', async () => {
    const first = await createNcr(values(), all, user);
    const second = await createNcr(values(), all, user);
    expect(first).toMatchObject({ ncrNo: 'NCR-2024-0001', status: 'open', version: 1, actions: [] });
    expect(second!.ncrNo).toBe('NCR-2024-0002');
    await expect(createNcr(values({ severity: 'huge' }), all, user)).rejects.toThrow(/severity/);
    await expect(createNcr(values({ description: ' ' }), all, user)).rejects.toThrow(/describe/);
  });

  it('only lets users who can see restricted NCRs restrict one', async () => {
    await expect(createNcr(values({ isRestricted: true }), limited, user)).rejects.toThrow(
      /restrict/
    );
  });
});

describe('restricted NCRs', () => {
  it('are hidden from users without the permission, and logged without details', async () => {
    const restricted = await createNcr(
      values({ source: 'grievance', isRestricted: true }),
      all,
      user
    );
    await createNcr(values(), all, user);
    expect((await searchNcrs({}, limited)).totalResults).toBe(1);
    expect((await searchNcrs({}, all)).totalResults).toBe(2);
    expect(await getNcr(restricted!._id, limited)).toBeUndefined();
    await expect(startNcrInvestigation(restricted!._id, limited, user)).rejects.toThrow(/not found/);
    const log = await AuditLogs.findOneAsync({ entityId: restricted!._id });
    expect(log!.auditValues).toEqual({ restricted: true });
  });
});

describe('the workflow', () => {
  it('goes from open to closed, with the guards at each step', async () => {
    const ncr = await createNcr(values(), all, user);
    const id = ncr!._id;
    await startNcrInvestigation(id, all, user);
    await expect(planNcrActions(id, all, user)).rejects.toThrow(/root cause/);
    const withCause = await updateNcr(
      id,
      2,
      values({ rootCause: 'No rule that two people count cash.' }),
      all,
      user
    );
    await expect(planNcrActions(id, all, user)).rejects.toThrow(/at least one/);
    await addNcrAction(id, { description: 'Write the cash rule', dueDate: day('2024-06-30') }, all, user);
    const twoActions = await addNcrAction(
      id,
      { description: 'Train the cashiers', dueDate: day('2024-06-10') },
      all,
      user
    );
    expect(withCause!.version).toBe(3);
    await removeNcrAction(id, twoActions!.actions[0]._id, all, user);
    const planned = await planNcrActions(id, all, user);
    expect(planned!.status).toBe('action-planned');
    expect(countOverdueActions(planned!)).toBe(1);

    await expect(markNcrImplemented(id, all, user)).rejects.toThrow(/every action/);
    const done = await completeNcrAction(id, planned!.actions[0]._id, day('2024-06-14'), 'All trained', all, user);
    expect(done!.actions[0]).toMatchObject({ completedOn: day('2024-06-14'), completedBy: 'u1', remarks: 'All trained' });
    await markNcrImplemented(id, all, user);

    await expect(verifyNcr(id, false, null, null, all, user)).rejects.toThrow(/did not work/);
    const reopened = await verifyNcr(id, false, null, 'Still counted alone', all, user);
    expect(reopened!.status).toBe('action-planned');
    const extra = await addNcrAction(id, { description: 'Spot checks', dueDate: day('2024-07-15') }, all, user);
    await completeNcrAction(id, extra!.actions[1]._id, null, null, all, user);
    await markNcrImplemented(id, all, user);
    const verified = await verifyNcr(id, true, day('2024-06-15'), null, all, user);
    expect(verified!.status).toBe('verified');
    expect(verified!.verifications.map(item => item.effective)).toEqual([false, true]);

    const closed = await closeNcr(id, all, user);
    expect(closed!.status).toBe('closed');
    await expect(cancelNcr(id, null, all, user)).rejects.toThrow(/no longer/);
    await expect(updateNcr(id, closed!.version, values(), all, user)).rejects.toThrow(/can no longer/);
  });

  it('refuses a stale edit and can be cancelled before it is closed', async () => {
    const ncr = await createNcr(values(), all, user);
    await updateNcr(ncr!._id, 1, values({ title: 'Changed' }), all, user);
    await expect(updateNcr(ncr!._id, 1, values(), all, user)).rejects.toThrow(/changed by someone/);
    const cancelled = await cancelNcr(ncr!._id, 'Raised twice', all, user);
    expect(cancelled).toMatchObject({ status: 'cancelled', cancellationReason: 'Raised twice' });
  });
});

describe('searching', () => {
  it('finds NCRs with overdue actions', async () => {
    const late = await createNcr(values(), all, user);
    await addNcrAction(late!._id, { description: 'Late', dueDate: day('2024-06-01') }, all, user);
    const onTime = await createNcr(values(), all, user);
    await addNcrAction(onTime!._id, { description: 'Soon', dueDate: day('2024-07-01') }, all, user);
    const result = await searchNcrs({ overdueActions: true }, all);
    expect(result.data.map(ncr => ncr._id)).toEqual([late!._id]);
    expect(await Ncrs.find({}).countAsync()).toBe(2);
  });
});
