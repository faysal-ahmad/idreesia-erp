import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityEvents,
  SecurityIncidentCategories,
  SecurityIncidents,
} from 'meteor/idreesia-common/server/collections/security';

import {
  addSecurityIncidentAction as addAction,
  addSecurityIncidentPerson as addPerson,
  addSecurityIncidentTimelineEntry as addTimelineEntry,
  cancelSecurityIncident as cancelIncident,
  closeSecurityIncident as closeIncident,
  closeSecurityIncidentWithoutAction as closeWithoutAction,
  completeSecurityIncidentAction as completeAction,
  countSecurityIncidentOverdueActions as countOverdueActions,
  createSecurityIncident as createIncident,
  getSecurityIncident as getIncident,
  markSecurityIncidentImplemented as markImplemented,
  planSecurityIncidentActions as planActions,
  removeSecurityIncidentPerson as removePerson,
  reopenSecurityIncident as reopenIncident,
  searchSecurityIncidents as searchIncidents,
  startSecurityIncidentInvestigation as startInvestigation,
  updateSecurityIncident as updateIncident,
  updateSecurityIncidentInvestigation as updateInvestigation,
  verifySecurityIncident as verifyIncident,
} from './incidents';
import {
  completeSecurityFileUpload,
  createSecurityFileUpload,
  deleteSecurityFile,
} from './security-files';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const limited = { canSeeRestricted: false };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const values = (extra: Record<string, unknown> = {}) => ({
  title: 'Bag left at the main gate',
  occurredAt: new Date('2024-06-15T08:30:00Z'),
  categoryId: 'suspicious',
  severity: 'high',
  description: 'An unattended bag was found next to the main gate.',
  ...extra,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await SecurityIncidentCategories.insertAsync({
    _id: 'suspicious',
    name: 'Suspicious item',
    defaultSeverity: 'high',
    isActive: true,
  } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'old',
    name: 'Old',
    defaultSeverity: 'low',
    isActive: false,
  } as any);
  await SecurityAreas.insertAsync({ _id: 'gate', name: 'Main Gate', isActive: true } as any);
  await SecurityEvents.insertAsync({ _id: 'urs', name: 'Urs', eventDate: day('2024-06-15') } as any);
  await SecurityBooths.insertAsync({
    _id: 'booth',
    name: 'Night Stay Counter',
    code: 'NS',
    boothType: 'night-stay-card',
  } as any);
  await People.insertAsync({ _id: 'ali', isKarkun: true, sharedData: { name: 'ali' } } as any);
  await People.insertAsync({
    _id: 'gone',
    sharedData: { name: 'gone' },
    deletedAt: day('2024-01-01'),
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

/** An incident taken through investigation to planned actions. */
async function plannedIncident() {
  const incident = await createIncident(values(), all, user);
  await startInvestigation(incident!._id, all, user);
  const investigated = await updateInvestigation(
    incident!._id,
    2,
    { rootCause: 'Bags are not checked at the gate.', rootCauseCategory: 'process' },
    all,
    user
  );
  await addAction(
    incident!._id,
    { type: 'corrective', description: 'Check every bag', dueDate: day('2024-06-30') },
    all,
    user
  );
  expect(investigated!.version).toBe(3);
  return planActions(incident!._id, all, user);
}

describe('reporting', () => {
  it('numbers incidents per year of occurrence and starts them reported', async () => {
    const first = await createIncident(values(), all, user);
    const second = await createIncident(values(), all, user);
    expect(first).toMatchObject({
      incidentNo: 'SEC-INC-2024-0001',
      status: 'reported',
      source: 'direct',
      reportedBy: 'u1',
      version: 1,
      people: [],
      timeline: [],
      actions: [],
    });
    expect(second!.incidentNo).toBe('SEC-INC-2024-0002');
  });

  it('takes the number in the same transaction, so a failed report leaves no gap', async () => {
    vi.spyOn(AuditLogs, 'insertAsync').mockRejectedValueOnce(new Error('audit log down'));
    await expect(createIncident(values(), all, user)).rejects.toThrow(/audit log down/);
    expect(await SecurityIncidents.find({}).countAsync()).toBe(0);
    expect((await createIncident(values(), all, user))!.incidentNo).toBe('SEC-INC-2024-0001');
  });

  it('checks what it is given', async () => {
    await expect(createIncident(values({ severity: 'huge' }), all, user)).rejects.toThrow(/severity/);
    await expect(createIncident(values({ description: ' ' }), all, user)).rejects.toThrow(/describe/);
    await expect(createIncident(values({ categoryId: 'nope' }), all, user)).rejects.toThrow(/category/);
    await expect(createIncident(values({ categoryId: 'old' }), all, user)).rejects.toThrow(/category/);
    await expect(createIncident(values({ eventId: 'nope' }), all, user)).rejects.toThrow(/event/);
    await expect(createIncident(values({ boothId: 'nope' }), all, user)).rejects.toThrow(/booth/);
    await expect(createIncident(values({ areaId: 'nope' }), all, user)).rejects.toThrow(/area/);
    await expect(
      createIncident(values({ occurredAt: new Date('2024-06-15T11:00:00Z') }), all, user)
    ).rejects.toThrow(/future/);
  });

  it('records where it happened and the people involved', async () => {
    const incident = await createIncident(
      values({
        eventId: 'urs',
        boothId: 'booth',
        areaId: 'gate',
        people: [
          { role: 'suspect', personId: 'ali', name: 'ignored', notes: 'Left the bag' },
          { role: 'witness', name: 'Bilal', phoneNumber: '0300' },
        ],
      }),
      all,
      user
    );
    expect(incident).toMatchObject({ eventId: 'urs', boothId: 'booth', areaId: 'gate' });
    expect(incident!.people).toHaveLength(2);
    // A person on record keeps their own name; only notes are added.
    expect(incident!.people[0]).toMatchObject({ role: 'suspect', personId: 'ali', notes: 'Left the bag' });
    expect(incident!.people[0].name).toBeUndefined();
    expect(incident!.people[1]).toMatchObject({ role: 'witness', name: 'Bilal', phoneNumber: '0300' });
    await expect(
      createIncident(values({ people: [{ role: 'victim' }] }), all, user)
    ).rejects.toThrow(/name/);
    await expect(
      createIncident(values({ people: [{ role: 'victim', personId: 'gone' }] }), all, user)
    ).rejects.toThrow(/not found/);
    await expect(
      createIncident(values({ people: [{ role: 'boss', name: 'X' }] }), all, user)
    ).rejects.toThrow(/part/);
  });
});

describe('restricted incidents', () => {
  it('only lets users who can see restricted incidents restrict one', async () => {
    await expect(createIncident(values({ isRestricted: true }), limited, user)).rejects.toThrow(
      /restrict/
    );
  });

  it('are hidden from users without the permission, and logged without details', async () => {
    const restricted = await createIncident(values({ isRestricted: true }), all, user);
    await createIncident(values({ title: 'Open one' }), all, user);
    expect(await getIncident(restricted!._id, limited)).toBeUndefined();
    await expect(startInvestigation(restricted!._id, limited, user)).rejects.toThrow(/not found/);
    expect((await searchIncidents({}, limited)).totalResults).toBe(1);
    expect((await searchIncidents({}, all)).totalResults).toBe(2);
    expect((await searchIncidents({ onlyRestricted: true }, all)).totalResults).toBe(1);
    const logs = await AuditLogs.find({ entityId: restricted!._id }).fetchAsync();
    expect(logs[0].auditValues).toEqual({ restricted: true });
  });
});

describe('editing', () => {
  it('needs the current version', async () => {
    const incident = await createIncident(values(), all, user);
    const updated = await updateIncident(incident!._id, 1, values({ title: 'New title' }), all, user);
    expect(updated).toMatchObject({ title: 'New title', version: 2 });
    await expect(updateIncident(incident!._id, 1, values(), all, user)).rejects.toThrow(
      /changed by someone else/
    );
  });

  it('keeps an inactive category the incident already has', async () => {
    await SecurityIncidentCategories.updateAsync('suspicious', { $set: { isActive: false } });
    await SecurityIncidentCategories.updateAsync('old', { $set: { isActive: true } });
    const incident = await createIncident(values({ categoryId: 'old' }), all, user);
    await SecurityIncidentCategories.updateAsync('old', { $set: { isActive: false } });
    const updated = await updateIncident(incident!._id, 1, values({ categoryId: 'old' }), all, user);
    expect(updated!.categoryId).toBe('old');
  });

  it('adds and removes people', async () => {
    const incident = await createIncident(values(), all, user);
    const withPerson = await addPerson(incident!._id, { role: 'victim', name: 'Child' }, all, user);
    expect(withPerson!.people).toHaveLength(1);
    const without = await removePerson(incident!._id, withPerson!.people[0]._id, all, user);
    expect(without!.people).toHaveLength(0);
  });

  it('appends to the timeline without changing the version', async () => {
    const incident = await createIncident(values(), all, user);
    const first = await addTimelineEntry(incident!._id, 'Guard sent', null, all, user);
    const second = await addTimelineEntry(
      incident!._id,
      'Police called',
      new Date('2024-06-15T09:00:00Z'),
      all,
      user
    );
    expect(second!.timeline.map(entry => entry.text)).toEqual(['Guard sent', 'Police called']);
    expect(first!.version).toBe(1);
    expect(second!.version).toBe(1);
    await expect(addTimelineEntry(incident!._id, ' ', null, all, user)).rejects.toThrow(/enter/);
  });
});

describe('the workflow', () => {
  it('plans actions only once the root cause and an action are recorded', async () => {
    const incident = await createIncident(values(), all, user);
    await expect(planActions(incident!._id, all, user)).rejects.toThrow(/root cause/);
    await updateInvestigation(incident!._id, 1, { rootCause: 'No bag checks' }, all, user);
    await expect(planActions(incident!._id, all, user)).rejects.toThrow(/at least one action/);
  });

  it('goes from reported to closed, and back for more action when it did not work', async () => {
    const planned = await plannedIncident();
    expect(planned!.status).toBe('action-planned');
    await expect(markImplemented(planned!._id, all, user)).rejects.toThrow(/Complete every action/);
    await completeAction(planned!._id, planned!.actions[0]._id, null, 'Done', all, user);
    const implemented = await markImplemented(planned!._id, all, user);
    expect(implemented).toMatchObject({ status: 'implemented' });
    expect(implemented!.implementedAt).toBeInstanceOf(Date);

    await expect(verifyIncident(planned!._id, false, null, null, all, user)).rejects.toThrow(
      /did not work/
    );
    const sentBack = await verifyIncident(planned!._id, false, null, 'Bags still unchecked', all, user);
    expect(sentBack!.status).toBe('action-planned');
    expect(sentBack!.implementedAt).toBeUndefined();

    await addAction(
      planned!._id,
      { type: 'preventive', description: 'Second guard', dueDate: day('2024-06-30') },
      all,
      user
    );
    const again = await getIncident(planned!._id, all);
    await completeAction(planned!._id, again!.actions[1]._id, null, null, all, user);
    await markImplemented(planned!._id, all, user);
    await verifyIncident(planned!._id, true, null, null, all, user);
    const closed = await closeIncident(planned!._id, all, user);
    expect(closed).toMatchObject({ status: 'closed', closedBy: 'u1' });
    expect(closed!.verifications.map(item => item.effective)).toEqual([false, true]);
  });

  it('closes an incident that needs no action, with the reason', async () => {
    const incident = await createIncident(values(), all, user);
    await expect(closeWithoutAction(incident!._id, ' ', all, user)).rejects.toThrow(/why/);
    const closed = await closeWithoutAction(incident!._id, 'False alarm', all, user);
    expect(closed).toMatchObject({ status: 'closed', noActionReason: 'False alarm' });

    const planned = await plannedIncident();
    await expect(closeWithoutAction(planned!._id, 'No', all, user)).rejects.toThrow(/has actions/);
  });

  it('keeps a closed incident read-only until it is reopened', async () => {
    const incident = await createIncident(values(), all, user);
    await closeWithoutAction(incident!._id, 'False alarm', all, user);
    await expect(addTimelineEntry(incident!._id, 'More', null, all, user)).rejects.toThrow(
      /can no longer be changed/
    );
    await expect(updateIncident(incident!._id, 2, values(), all, user)).rejects.toThrow(
      /can no longer be changed/
    );
    await expect(reopenIncident(incident!._id, '', all, user)).rejects.toThrow(/why/);
    const reopened = await reopenIncident(incident!._id, 'The bag owner came forward', all, user);
    expect(reopened).toMatchObject({ status: 'investigating' });
    expect(reopened!.closedAt).toBeUndefined();
    expect(reopened!.noActionReason).toBeUndefined();
    expect(reopened!.reopenings).toHaveLength(1);
    expect((await addTimelineEntry(incident!._id, 'More', null, all, user))!.timeline).toHaveLength(1);
  });

  it('cancels anything before closed', async () => {
    const incident = await createIncident(values(), all, user);
    const cancelled = await cancelIncident(incident!._id, 'Duplicate', all, user);
    expect(cancelled).toMatchObject({ status: 'cancelled', cancellationReason: 'Duplicate' });
    await expect(reopenIncident(incident!._id, 'Why not', all, user)).rejects.toThrow(
      /no longer in a state/
    );
  });
});

describe('searching', () => {
  it('filters by person, place, text and overdue actions', async () => {
    const first = await createIncident(
      values({ areaId: 'gate', people: [{ role: 'suspect', personId: 'ali' }] }),
      all,
      user
    );
    await createIncident(values({ title: 'Fight in the hall', eventId: 'urs' }), all, user);
    expect((await searchIncidents({ personId: 'ali' }, all)).data.map(item => item._id)).toEqual([
      first!._id,
    ]);
    expect((await searchIncidents({ areaId: 'gate' }, all)).totalResults).toBe(1);
    expect((await searchIncidents({ eventId: 'urs' }, all)).totalResults).toBe(1);
    expect((await searchIncidents({ text: 'fight' }, all)).totalResults).toBe(1);
    expect((await searchIncidents({ text: 'SEC-INC-2024-0001' }, all)).totalResults).toBe(1);
    expect((await searchIncidents({ occurredFrom: day('2024-06-16') }, all)).totalResults).toBe(0);

    await addAction(
      first!._id,
      { type: 'corrective', description: 'Late', dueDate: day('2024-06-01') },
      all,
      user
    );
    const overdue = await searchIncidents({ overdueActions: true }, all);
    expect(overdue.data.map(item => item._id)).toEqual([first!._id]);
    expect(countOverdueActions(overdue.data[0])).toBe(1);
  });
});

describe('evidence', () => {
  async function addFile(incidentId: string) {
    const ticket = await createSecurityFileUpload(
      {
        ownerType: 'incident',
        ownerId: incidentId,
        fileName: 'bag.jpg',
        mimeType: 'image/jpeg',
        // The storage mock reports 5 bytes stored.
        size: 5,
      },
      user
    );
    return completeSecurityFileUpload(ticket.uploadId, user);
  }

  it('is kept under the security files folder and frozen once the incident closes', async () => {
    const incident = await createIncident(values(), all, user);
    const file = await addFile(incident!._id);
    expect(file.fileKey).toMatch(new RegExp(`^security-files/incident/${incident!._id}/`));
    await closeWithoutAction(incident!._id, 'False alarm', all, user);
    await expect(deleteSecurityFile(file._id, user)).rejects.toThrow(/closed or cancelled/);
    await expect(addFile(incident!._id)).rejects.toThrow(/closed or cancelled/);
  });
});
