import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityEvents,
  SecurityIncidentCategories,
  SecurityRisks,
} from 'meteor/idreesia-common/server/collections/security';

import { createSecurityIncident, updateSecurityIncident } from './incidents';
import {
  closeSecurityRisk as close,
  copySecurityEventRisks as copy,
  createSecurityRisk as create,
  getSecurityEventRiskAssessment as assessment,
  reopenSecurityRisk as reopen,
  reviewSecurityRisk as review,
  searchSecurityRisks as search,
  securityRiskOptions,
  updateSecurityRisk as update,
} from './risks';

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const some = { canSeeRestricted: false };

const values = (extra: Record<string, unknown> = {}) => ({
  title: 'Crowd crush at the main gate',
  likelihood: 3,
  impact: 4,
  controls: ['Stewards at the gate', ' ', 'Barriers'],
  ...extra,
});

const incident = (extra: Record<string, unknown> = {}) => ({
  title: 'Pushing at the gate',
  occurredAt: new Date('2024-06-15T08:00:00Z'),
  categoryId: 'crowd',
  severity: 'medium',
  description: 'People pushed at the gate.',
  eventId: 'urs',
  ...extra,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await SecurityAreas.insertAsync({ _id: 'gate', name: 'Main Gate', isActive: true } as any);
  await SecurityEvents.insertAsync({ _id: 'urs', name: 'Urs', eventDate: new Date() } as any);
  await SecurityEvents.insertAsync({ _id: 'milad', name: 'Milad', eventDate: new Date() } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'crowd',
    name: 'Crowd disorder',
    defaultSeverity: 'medium',
    isActive: true,
  } as any);
  await People.insertAsync({ _id: 'ali', sharedData: { name: 'ali' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createSecurityRisk', () => {
  it('numbers risks and checks the ratings and links', async () => {
    const risk = await create(values({ eventId: 'urs', areaId: 'gate', ownerPersonId: 'ali' }), user);
    expect(risk).toMatchObject({
      riskNo: 'SEC-RSK-2024-0001',
      status: 'active',
      controls: ['Stewards at the gate', 'Barriers'],
      reviews: [],
      version: 1,
    });
    expect(await AuditLogs.find({ entityId: risk!._id }).countAsync()).toBe(1);

    await expect(create(values({ likelihood: 6 }), user)).rejects.toThrow('likelihood');
    await expect(create(values({ impact: 0 }), user)).rejects.toThrow('impact');
    await expect(create(values({ residualLikelihood: 2 }), user)).rejects.toThrow('neither');
    await expect(create(values({ eventId: 'nope' }), user)).rejects.toThrow('event');
    await expect(create(values({ ownerPersonId: 'nope' }), user)).rejects.toThrow('owner');
  });
});

describe('the life of a risk', () => {
  it('reviews, closes and reopens, refusing stale versions', async () => {
    const risk = await create(values(), user);
    await expect(update(risk!._id, 2, values(), user)).rejects.toThrow('changed by someone else');
    const updated = await update(risk!._id, 1, values({ likelihood: 2 }), user);
    expect(updated).toMatchObject({ likelihood: 2, version: 2 });

    await expect(
      review(risk!._id, 2, 'Fine', new Date('2024-06-01T00:00:00Z'), user)
    ).rejects.toThrow('past');
    const reviewed = await review(risk!._id, 2, 'Still valid', new Date('2024-07-01T00:00:00Z'), user);
    expect(reviewed!.reviews).toEqual([expect.objectContaining({ by: 'u1', notes: 'Still valid' })]);
    expect(reviewed!.reviewDate).toBeInstanceOf(Date);

    await expect(close(risk!._id, 3, ' ', user)).rejects.toThrow('why');
    const closed = await close(risk!._id, 3, 'Gate rebuilt', user);
    expect(closed).toMatchObject({ status: 'closed', closureReason: 'Gate rebuilt' });
    await expect(update(risk!._id, 4, values(), user)).rejects.toThrow('closed');

    const reopened = await reopen(risk!._id, 4, user);
    expect(reopened!.status).toBe('active');
    expect(reopened!.closureReason).toBeUndefined();
  });
});

describe('searchSecurityRisks', () => {
  it('filters by level and overdue review', async () => {
    await create(values({ likelihood: 1, impact: 2 }), user);
    const high = await create(values({ likelihood: 3, impact: 4, reviewDate: new Date('2024-06-01') }), user);
    await create(values({ likelihood: 5, impact: 5 }), user);

    expect((await search({ level: 'low' })).totalResults).toBe(1);
    expect((await search({ level: 'high' })).data.map(item => item._id)).toEqual([high!._id]);
    expect((await search({ level: 'critical' })).totalResults).toBe(1);
    expect((await search({ reviewOverdue: true })).data.map(item => item._id)).toEqual([high!._id]);
    await expect(search({ level: 'huge' })).rejects.toThrow('level');
  });
});

describe('pre-event assessment', () => {
  it('copies risks to another event and sets them against the incidents', async () => {
    const crush = await create(values({ eventId: 'urs' }), user);
    const fire = await create(values({ eventId: 'urs', title: 'Fire in the kitchen' }), user);
    const general = await create(values({ title: 'Theft' }), user);
    await close(fire!._id, 1, 'Kitchen moved', user);

    expect((await securityRiskOptions('urs')).map(item => item._id).sort()).toEqual(
      [crush!._id, general!._id].sort()
    );
    expect((await securityRiskOptions(null)).map(item => item._id)).toEqual([general!._id]);

    await createSecurityIncident(incident({ riskId: crush!._id }), all, user);
    await createSecurityIncident(incident({ riskId: crush!._id, isRestricted: true }), all, user);
    await createSecurityIncident(incident({ riskId: general!._id }), all, user);
    const unforeseen = await createSecurityIncident(incident(), all, user);
    await expect(
      createSecurityIncident(incident({ riskId: fire!._id }), all, user)
    ).rejects.toThrow('closed');

    expect(await assessment('urs', all)).toMatchObject({
      totalIncidents: 4,
      linkedToEventRisks: 2,
      linkedToOtherRisks: 1,
      unforeseenIncidents: 1,
    });
    const limited = await assessment('urs', some);
    expect(limited.totalIncidents).toBe(3);
    expect(limited.risks.find(item => item.risk._id === crush!._id)!.incidentCount).toBe(1);

    // A risk closed after it was linked stays on the incident.
    await createSecurityIncident(incident({ riskId: general!._id }), all, user);
    await close(general!._id, 1, 'Done', user);
    const kept = await updateSecurityIncident(
      unforeseen!._id,
      1,
      incident({ riskId: null }),
      all,
      user
    );
    expect(kept!.riskId).toBeUndefined();

    await expect(copy('urs', 'urs', user)).rejects.toThrow('different event');
    expect(await copy('urs', 'milad', user)).toBe(1);
    const copied = await SecurityRisks.find({ eventId: 'milad' }).fetchAsync();
    expect(copied).toEqual([
      expect.objectContaining({ title: crush!.title, status: 'active', reviews: [] }),
    ]);
    expect(copied[0].riskNo).not.toBe(crush!.riskNo);
  });
});
