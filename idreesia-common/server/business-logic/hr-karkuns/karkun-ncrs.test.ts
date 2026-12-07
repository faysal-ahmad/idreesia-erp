import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyLocations,
  KarkunNcrs,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  addKarkunNcrAction as addNcrAction,
  cancelKarkunNcr as cancelNcr,
  closeKarkunNcr as closeNcr,
  completeKarkunNcrAction as completeNcrAction,
  countKarkunOverdueActions as countOverdueActions,
  createKarkunNcr as createNcr,
  getKarkunNcr as getNcr,
  markKarkunNcrImplemented as markNcrImplemented,
  planKarkunNcrActions as planNcrActions,
  removeKarkunNcrAction as removeNcrAction,
  searchKarkunNcrs as searchNcrs,
  startKarkunNcrInvestigation as startNcrInvestigation,
  updateKarkunNcr as updateNcr,
  verifyKarkunNcr as verifyNcr,
} from './karkun-ncrs';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const limited = { canSeeRestricted: false };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const values = (extra: Record<string, unknown> = {}) => ({
  title: 'Gate left unattended',
  source: 'incident',
  severity: 'major',
  description: 'The main gate was left without a karkun for an hour.',
  ...extra,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'langar', name: 'Langar', isMehfilDuty: false } as any);
  await DutyLocations.insertAsync({ _id: 'gate', name: 'Main Gate', dutyId: 'security' } as any);
  await People.insertAsync({ _id: 'ali', isKarkun: true, sharedData: { name: 'ali' } } as any);
  await People.insertAsync({ _id: 'visitor', isKarkun: false, sharedData: { name: 'v' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('creating', () => {
  it('numbers NCRs in sequence per year and starts them open', async () => {
    const first = await createNcr(values(), all, user);
    const second = await createNcr(values(), all, user);
    expect(first).toMatchObject({ ncrNo: 'KNCR-2024-0001', status: 'open', version: 1, actions: [] });
    expect(second!.ncrNo).toBe('KNCR-2024-0002');
    await expect(createNcr(values({ severity: 'huge' }), all, user)).rejects.toThrow(/severity/);
    await expect(createNcr(values({ description: ' ' }), all, user)).rejects.toThrow(/describe/);
  });

  it('takes the number in the same transaction, so a failed create leaves no gap', async () => {
    vi.spyOn(AuditLogs, 'insertAsync').mockRejectedValueOnce(new Error('audit log down'));
    await expect(createNcr(values(), all, user)).rejects.toThrow(/audit log down/);
    expect(await KarkunNcrs.find({}).countAsync()).toBe(0);
    expect((await createNcr(values(), all, user))!.ncrNo).toBe('KNCR-2024-0001');
  });

  it('only lets users who can see restricted NCRs restrict one', async () => {
    await expect(createNcr(values({ isRestricted: true }), limited, user)).rejects.toThrow(
      /restrict/
    );
  });
});

describe('what an NCR is about', () => {
  it('names a duty, one of its locations and a karkun', async () => {
    const ncr = await createNcr(
      values({ dutyId: 'security', locationId: 'gate', personId: 'ali' }),
      all,
      user
    );
    expect(ncr).toMatchObject({ dutyId: 'security', locationId: 'gate', personId: 'ali' });
    await expect(createNcr(values({ locationId: 'gate' }), all, user)).rejects.toThrow(/duty of the location/);
    await expect(
      createNcr(values({ dutyId: 'langar', locationId: 'gate' }), all, user)
    ).rejects.toThrow(/location of the duty/);
    await expect(createNcr(values({ dutyId: 'nope' }), all, user)).rejects.toThrow(/duty was not found/);
    await expect(createNcr(values({ personId: 'visitor' }), all, user)).rejects.toThrow(/karkun was not found/);
    await expect(createNcr(values({ source: 'appraisal' }), all, user)).rejects.toThrow(/came from/);
  });

  it('only lets karkuns own actions', async () => {
    const ncr = await createNcr(values(), all, user);
    await expect(
      addNcrAction(ncr!._id, { description: 'X', ownerPersonId: 'visitor', dueDate: day('2024-06-30') }, all, user)
    ).rejects.toThrow(/responsible/);
    const withOwner = await addNcrAction(
      ncr!._id,
      { description: 'X', ownerPersonId: 'ali', dueDate: day('2024-06-30') },
      all,
      user
    );
    expect(withOwner!.actions[0].ownerPersonId).toBe('ali');
  });
});

describe('restricted NCRs', () => {
  it('are hidden from users without the permission, and logged without details', async () => {
    const restricted = await createNcr(
      values({ source: 'grievance', personId: 'ali', isRestricted: true }),
      all,
      user
    );
    await createNcr(values(), all, user);
    expect((await searchNcrs({}, limited)).totalResults).toBe(1);
    expect((await searchNcrs({}, all)).totalResults).toBe(2);
    expect((await searchNcrs({ personId: 'ali' }, limited)).totalResults).toBe(0);
    await expect(
      updateNcr(restricted!._id, 1, values({ isRestricted: true }), limited, user)
    ).rejects.toThrow(/restrict/);
    await expect(updateNcr(restricted!._id, 1, values(), limited, user)).rejects.toThrow(/not found/);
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
      values({ rootCause: 'No relief rota for the gate.' }),
      all,
      user
    );
    await expect(planNcrActions(id, all, user)).rejects.toThrow(/at least one/);
    await addNcrAction(id, { description: 'Write the relief rota', dueDate: day('2024-06-30') }, all, user);
    const twoActions = await addNcrAction(
      id,
      { description: 'Brief the gate team', dueDate: day('2024-06-10') },
      all,
      user
    );
    expect(withCause!.version).toBe(3);
    await removeNcrAction(id, twoActions!.actions[0]._id, all, user);
    const planned = await planNcrActions(id, all, user);
    expect(planned!.status).toBe('action-planned');
    expect(countOverdueActions(planned!)).toBe(1);

    await expect(markNcrImplemented(id, all, user)).rejects.toThrow(/every action/);
    const done = await completeNcrAction(id, planned!.actions[0]._id, day('2024-06-14'), 'All briefed', all, user);
    expect(done!.actions[0]).toMatchObject({ completedOn: day('2024-06-14'), completedBy: 'u1', remarks: 'All briefed' });
    await markNcrImplemented(id, all, user);

    await expect(verifyNcr(id, false, null, null, all, user)).rejects.toThrow(/did not work/);
    const reopened = await verifyNcr(id, false, null, 'Gate still left alone', all, user);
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
  it('filters by duty, person, severity and source', async () => {
    await createNcr(values({ dutyId: 'security', personId: 'ali' }), all, user);
    await createNcr(values({ dutyId: 'langar', severity: 'minor', source: 'complaint' }), all, user);
    expect((await searchNcrs({ dutyId: 'security' }, all)).totalResults).toBe(1);
    expect((await searchNcrs({ personId: 'ali' }, all)).totalResults).toBe(1);
    expect((await searchNcrs({ severity: 'minor' }, all)).totalResults).toBe(1);
    expect((await searchNcrs({ source: 'complaint' }, all)).totalResults).toBe(1);
    expect((await searchNcrs({ statuses: ['closed'] }, all)).totalResults).toBe(0);
  });

  it('finds NCRs with overdue actions', async () => {
    const late = await createNcr(values(), all, user);
    await addNcrAction(late!._id, { description: 'Late', dueDate: day('2024-06-01') }, all, user);
    const onTime = await createNcr(values(), all, user);
    await addNcrAction(onTime!._id, { description: 'Soon', dueDate: day('2024-07-01') }, all, user);
    const result = await searchNcrs({ overdueActions: true }, all);
    expect(result.data.map(ncr => ncr._id)).toEqual([late!._id]);
    expect(await KarkunNcrs.find({}).countAsync()).toBe(2);
  });
});
