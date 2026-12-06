import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyTeamAssignments,
  KarkunDocumentAcknowledgements,
  KarkunDocumentAssignments,
  KarkunDocuments,
  KarkunInductions,
  KarkunTrainingSessions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { createKarkunCompetency } from './karkun-competencies';
import { recordKarkunCompetence } from './karkun-competences';
import { getKarkunServiceRecord } from './karkun-service-record';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const attendanceRow = (date: string, shiftId: string, attendance: string | null) =>
  DutyDayAttendances.insertAsync({
    dutyId: 'medical',
    locationId: 'clinic',
    shiftId,
    shiftName: shiftId,
    date,
    karkuns: [
      { karkunId: 'ali', name: 'ali', addedForDay: false, ...(attendance ? { attendance } : {}) },
      { karkunId: 'bilal', name: 'bilal', addedForDay: false, attendance: 'present' },
    ],
  } as any);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await People.insertAsync({ _id: 'ali', isKarkun: true, sharedData: { name: 'ali' } } as any);
  await People.insertAsync({ _id: 'bilal', isKarkun: true, sharedData: { name: 'bilal' } } as any);
  await People.insertAsync({ _id: 'visitor', isKarkun: false, sharedData: { name: 'v' } } as any);
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await Teams.insertAsync({
    _id: 'medics',
    name: 'Medics',
    dutyId: 'medical',
    members: [{ karkunId: 'ali', isCoordinator: true }, { karkunId: 'bilal' }],
  } as any);
  await Teams.insertAsync({
    _id: 'guards',
    name: 'Guards',
    dutyId: 'security',
    members: [{ karkunId: 'ali' }],
  } as any);
  await DutyTeamAssignments.insertAsync({
    dutyId: 'medical',
    locationId: 'clinic',
    shiftId: 'morning',
    teamId: 'medics',
    startDate: '2024-01-01',
  } as any);
  // Two shifts on 2024-06-10; one day last year (outside 12 months).
  await attendanceRow('2023-03-01', 'morning', 'present');
  await attendanceRow('2024-06-10', 'morning', 'late');
  await attendanceRow('2024-06-10', 'evening', 'absent');
  await attendanceRow('2024-06-12', 'morning', null);
  await attendanceRow('2024-06-14', 'morning', 'present');

  const firstAid = (await createKarkunCompetency(
    { name: 'First Aid', category: 'certification', isActive: true },
    user
  ))!._id;
  const hygiene = (await createKarkunCompetency(
    { name: 'Hygiene', category: 'skill', isActive: true },
    user
  ))!._id;
  await recordKarkunCompetence(
    { personId: 'ali', competencyId: firstAid, level: 2, achievedOn: day('2024-01-01') },
    user
  );
  await recordKarkunCompetence(
    {
      personId: 'ali',
      competencyId: hygiene,
      level: 1,
      achievedOn: day('2022-01-01'),
      expiresOn: day('2023-01-01'),
    },
    user
  );
  await KarkunTrainingSessions.insertAsync({
    courseId: 'c1',
    title: 'First Aid Basics',
    scheduledOn: day('2024-05-01'),
    status: 'completed',
    completedAt: day('2024-05-01'),
    attendees: [{ personId: 'ali', attendance: 'present', result: 'pass' }],
    version: 1,
  } as any);
  await KarkunTrainingSessions.insertAsync({
    courseId: 'c2',
    title: 'Crowd Control',
    scheduledOn: day('2024-03-01'),
    status: 'completed',
    completedAt: day('2024-03-01'),
    attendees: [{ personId: 'ali', attendance: 'absent' }],
    version: 1,
  } as any);
  await KarkunTrainingSessions.insertAsync({
    courseId: 'c2',
    title: 'Crowd Control (planned)',
    scheduledOn: day('2024-07-01'),
    status: 'planned',
    attendees: [{ personId: 'ali' }],
    version: 1,
  } as any);
  await KarkunInductions.insertAsync({
    personId: 'ali',
    templateId: 't',
    templateName: 'Medical',
    startedOn: day('2024-01-01'),
    items: [],
    status: 'completed',
    version: 1,
  } as any);
  for (const [id, revisionId] of [
    ['sop', 'r1'],
    ['code', 'r2'],
  ]) {
    await KarkunDocuments.insertAsync({
      _id: id,
      documentNo: id,
      title: id,
      category: 'sop',
      reviewIntervalMonths: 12,
      currentRevisionId: revisionId,
      status: 'active',
      version: 1,
    } as any);
    await KarkunDocumentAssignments.insertAsync({
      documentId: id,
      targetType: 'duty',
      targetId: 'medical',
    } as any);
  }
  await KarkunDocumentAcknowledgements.insertAsync({
    documentId: 'sop',
    revisionId: 'r1',
    personId: 'ali',
    acknowledgedAt: day('2024-02-01'),
    method: 'hr-recorded',
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the service record', () => {
  it('is only for karkuns', async () => {
    await expect(getKarkunServiceRecord('visitor')).rejects.toThrow(/karkun was not found/);
  });

  it('works out teams, attendance, training, competences, inductions and documents', async () => {
    const record = await getKarkunServiceRecord('ali');
    expect(record.teams).toEqual([
      {
        teamId: 'guards',
        teamName: 'Guards',
        dutyId: 'security',
        locationId: null,
        shiftId: null,
        isCoordinator: false,
      },
      {
        teamId: 'medics',
        teamName: 'Medics',
        dutyId: 'medical',
        locationId: 'clinic',
        shiftId: 'morning',
        isCoordinator: true,
      },
    ]);
    expect(record.attendance).toEqual({
      firstDutyDate: '2023-03-01',
      lastDutyDate: '2024-06-14',
      allTime: {
        daysOnDuty: 4,
        shifts: 5,
        present: 2,
        late: 1,
        absent: 1,
        unmarked: 1,
        reliabilityPercent: 75,
      },
      lastTwelveMonths: {
        daysOnDuty: 3,
        shifts: 4,
        present: 1,
        late: 1,
        absent: 1,
        unmarked: 1,
        reliabilityPercent: 66.7,
      },
    });
    expect(record.training).toMatchObject({ sessionsAttended: 1, sessionsPassed: 1 });
    expect(record.training.sessions.map(item => item.title)).toEqual([
      'First Aid Basics',
      'Crowd Control',
    ]);
    expect(record.currentCompetences).toBe(1);
    expect(record.inductionsCompleted).toBe(1);
    expect(record.documents).toEqual({ applicable: 2, acknowledged: 1 });
  });
});
