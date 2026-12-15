import { describe, expect, it } from 'vitest';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityEvents,
  SecurityIncidentCategories,
  SecurityIncidents,
} from 'meteor/idreesia-common/server/collections/security';

import {
  getSecurityEventIncidentReport as getReport,
  localHourOf,
  updateSecurityEventLessonsLearned as saveLessons,
} from './event-incident-report';

const user = { _id: 'u1' };

// Only the fields the report reads.
const insertIncident = (values: Record<string, unknown>) =>
  (SecurityIncidents.rawCollection() as any).insertOne(
    {
      eventId: 'urs',
      categoryId: 'theft',
      severity: 'medium',
      status: 'reported',
      isRestricted: false,
      occurredAt: new Date('2024-06-15T05:00:00Z'),
      reportedAt: new Date('2024-06-15T05:00:00Z'),
      ...values,
    }
  );

const setup = async () => {
  await SecurityEvents.insertAsync({ _id: 'urs', name: 'Urs', eventDate: new Date() } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'theft',
    name: 'Theft',
    defaultSeverity: 'medium',
    isActive: true,
  } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'medical',
    name: 'Medical',
    defaultSeverity: 'high',
    isActive: true,
  } as any);
  await SecurityAreas.insertAsync({ _id: 'gate', name: 'Main Gate', isActive: true } as any);
  await insertIncident({ _id: 'a', areaId: 'gate' });
  await insertIncident({
    _id: 'b',
    categoryId: 'medical',
    severity: 'high',
    status: 'closed',
    // 10:00 in Karachi.
    occurredAt: new Date('2024-06-15T05:00:00Z'),
    reportedAt: new Date('2024-06-15T06:00:00Z'),
    closedAt: new Date('2024-06-15T09:00:00Z'),
  });
  await insertIncident({ _id: 'c', status: 'cancelled', occurredAt: new Date('2024-06-15T15:30:00Z') });
  await insertIncident({ _id: 'secret', isRestricted: true });
  await insertIncident({ _id: 'elsewhere', eventId: 'other' });
};

describe('getSecurityEventIncidentReport', () => {
  it('counts the event incidents the user may see', async () => {
    await setup();
    const report = await getReport('urs', { canSeeRestricted: false });
    expect(report).toMatchObject({
      total: 3,
      open: 1,
      closed: 1,
      cancelled: 1,
      averageHoursToClose: 3,
    });
    expect(report.byCategory).toEqual([
      { key: 'theft', label: 'Theft', count: 2 },
      { key: 'medical', label: 'Medical', count: 1 },
    ]);
    expect(report.bySeverity.find(row => row.key === 'high')?.count).toBe(1);
    expect(report.byArea).toEqual([
      { key: '', label: 'No area given', count: 2 },
      { key: 'gate', label: 'Main Gate', count: 1 },
    ]);
    expect(report.byHour[10].count).toBe(2);
    expect(report.byHour[20].count).toBe(1);
    expect(report.incidents.map(incident => incident._id)).not.toContain('secret');

    expect((await getReport('urs', { canSeeRestricted: true })).total).toBe(4);
    await expect(getReport('nope', { canSeeRestricted: true })).rejects.toThrow('not found');
  });

  it('reads hours in Karachi time', () => {
    expect(localHourOf(new Date('2024-06-15T19:00:00Z'))).toBe(0);
    expect(localHourOf(new Date('2024-06-15T00:30:00Z'))).toBe(5);
  });
});

describe('updateSecurityEventLessonsLearned', () => {
  it('saves and clears the lessons learned', async () => {
    await setup();
    await saveLessons('urs', 'Put a second guard at the shoe stand.', user);
    expect((await getReport('urs', { canSeeRestricted: false })).lessonsLearned).toBe(
      'Put a second guard at the shoe stand.'
    );
    await saveLessons('urs', '  ', user);
    expect((await getReport('urs', { canSeeRestricted: false })).lessonsLearned).toBeNull();
    expect(await AuditLogs.find({ entityId: 'urs' }).countAsync()).toBe(2);
    await expect(saveLessons('nope', 'x', user)).rejects.toThrow('not found');
  });
});
