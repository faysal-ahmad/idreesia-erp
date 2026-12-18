import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityDrills,
  SecurityIncidentCategories,
  SecurityInspections,
  SecurityRestrictions,
  SecurityRisks,
} from 'meteor/idreesia-common/server/collections/security';

import { updateSecurityQmsSettings } from '../admin/system-settings';
import {
  addSecurityIncidentAction,
  createSecurityIncident,
  startSecurityIncidentInvestigation,
} from './incidents';
import {
  getSecurityQmsAlerts,
  getSecurityQmsDashboard,
  securityLocalParts,
} from './security-qms-dashboard';

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const everything = { incidents: all, restrictions: true, risks: true, inspections: true };

const incident = (extra: Record<string, unknown> = {}) => ({
  title: 'Pushing at the gate',
  // 13:30 in Karachi on a Saturday.
  occurredAt: new Date('2024-06-15T08:30:00Z'),
  categoryId: 'crowd',
  severity: 'medium',
  areaId: 'gate',
  description: 'People pushed at the gate.',
  ...extra,
});

const raw = (collection: { rawCollection(): unknown }) =>
  collection.rawCollection() as { insertOne(doc: object): Promise<unknown> };

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-20T10:00:00Z'));
  await SecurityAreas.insertAsync({ _id: 'gate', name: 'Main Gate', isActive: true } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'crowd',
    name: 'Crowd disorder',
    defaultSeverity: 'medium',
    isActive: true,
  } as any);
  await People.insertAsync({ _id: 'ali', sharedData: { name: 'Ali' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('securityLocalParts', () => {
  it('works in Karachi time', () => {
    expect(securityLocalParts(new Date('2024-06-15T20:30:00Z'))).toEqual({
      day: 6,
      hour: 1,
      month: '2024-06',
    });
  });
});

describe('getSecurityQmsDashboard', () => {
  it('counts the period, the people and the actions', async () => {
    const people = [{ role: 'suspect', personId: 'ali' }];
    const first = await createSecurityIncident(incident({ people }), all, user);
    await createSecurityIncident(incident({ people, severity: 'high' }), all, user);
    await createSecurityIncident(incident({ isRestricted: true }), all, user);
    await createSecurityIncident(incident({ occurredAt: new Date('2023-01-10T08:00:00Z') }), all, user);

    vi.setSystemTime(new Date('2024-06-20T12:00:00Z'));
    await startSecurityIncidentInvestigation(first!._id, all, user);
    await addSecurityIncidentAction(
      first!._id,
      { type: 'corrective', description: 'More stewards', ownerPersonId: 'ali', dueDate: new Date('2024-06-18') },
      all,
      user
    );

    const dashboard = await getSecurityQmsDashboard({}, everything);
    expect(dashboard.incidents).toMatchObject({ total: 3, open: 3, closed: 0 });
    expect(dashboard.incidents!.meanHoursToAcknowledge).toBe(2);
    expect(dashboard.incidents!.byCategory).toEqual([{ key: 'crowd', label: 'Crowd disorder', count: 3 }]);
    expect(dashboard.incidents!.bySeverity.map(row => [row.key, row.count])).toEqual([
      ['medium', 2],
      ['high', 1],
    ]);
    expect(dashboard.incidents!.heatmap).toEqual([{ day: 5, hour: 13, count: 3 }]);
    expect(dashboard.incidents!.monthly).toHaveLength(12);
    expect(dashboard.incidents!.monthly.at(-1)).toEqual({ month: '2024-06', reported: 3, closed: 0 });
    expect(dashboard.repeatPeople).toEqual([{ personId: 'ali', name: 'Ali', count: 2 }]);
    expect(dashboard.actionsByOwner).toEqual([{ personId: 'ali', name: 'Ali', open: 1, overdue: 1 }]);
    expect(dashboard.alerts.map(alert => alert.key)).toEqual(['actions-overdue', 'drills-due']);

    const limited = await getSecurityQmsDashboard(
      { dateFrom: new Date('2023-01-01'), dateTo: new Date('2024-06-30') },
      { incidents: { canSeeRestricted: false }, restrictions: false, risks: false, inspections: false }
    );
    expect(limited.incidents!.total).toBe(3);
    expect(limited.risks).toBeNull();
    expect(limited.inspections).toBeNull();

    const none = await getSecurityQmsDashboard({}, { ...everything, incidents: null });
    expect(none.incidents).toBeNull();
    expect(none.actionsByOwner).toBeNull();
  });
});

describe('getSecurityQmsAlerts', () => {
  it('reports what needs attention, each only to its own audience', async () => {
    const now = new Date();
    await raw(SecurityRestrictions).insertOne({
      _id: 'r1',
      type: 'banned',
      status: 'active',
      effectiveFrom: new Date('2024-01-01'),
      effectiveTo: new Date('2024-06-25'),
    });
    await raw(SecurityRestrictions).insertOne({
      _id: 'r2',
      type: 'banned',
      status: 'active',
      effectiveFrom: new Date('2024-01-01'),
      effectiveTo: new Date('2024-12-25'),
    });
    await raw(SecurityRisks).insertOne({
      _id: 'k1',
      status: 'active',
      likelihood: 3,
      impact: 3,
      reviewDate: new Date('2024-06-01'),
    });
    await raw(SecurityInspections).insertOne({
      _id: 'i1',
      status: 'completed',
      findings: [{ _id: 'f1', title: 'Scanner', result: 'fail' }],
    });
    await raw(SecurityInspections).insertOne({
      _id: 'i2',
      status: 'completed',
      findings: [{ _id: 'f2', title: 'Scanner', result: 'fail', incidentId: 'x' }],
    });
    await raw(SecurityDrills).insertOne({ _id: 'd1', conductedAt: new Date(now.getTime() - 100 * 86400000) });

    const alerts = await getSecurityQmsAlerts({ ...everything, incidents: null });
    expect(Object.fromEntries(alerts.map(alert => [alert.key, alert.count]))).toEqual({
      'restrictions-ending': 1,
      'risks-review-overdue': 1,
      'inspections-failed': 1,
      'drills-due': 100,
    });

    await updateSecurityQmsSettings({ restrictionExpiryWarningDays: 200, drillIntervalDays: 120 }, user);
    const later = await getSecurityQmsAlerts({ ...everything, incidents: null });
    expect(later.find(alert => alert.key === 'restrictions-ending')!.count).toBe(2);
    expect(later.find(alert => alert.key === 'drills-due')).toBeUndefined();

    expect(
      await getSecurityQmsAlerts({ incidents: null, restrictions: false, risks: false, inspections: false })
    ).toEqual([]);
  });
});
