import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createWorkbookBuffer } from 'meteor/idreesia-common/server/business-logic/common/excel-exporter';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunDocumentAcknowledgements,
  KarkunDocumentAssignments,
  KarkunDocuments,
  KarkunInductions,
  KarkunNcrs,
  KarkunTrainingSessions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { createKarkunCompetency, setDutyRequirements } from './karkun-competencies';
import { recordKarkunCompetence } from './karkun-competences';
import { addKarkunNcrAction, createKarkunNcr } from './karkun-ncrs';
import { getKarkunQmsAlerts, getKarkunQmsDashboard } from './karkun-qms-dashboard';
import { exportHrKarkunQmsDashboard, exportHrKarkunSkillsMatrix } from './karkun-qms-exporters';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);
// exceljs is installed for the Meteor app only: record the rows instead.
vi.mock('meteor/idreesia-common/server/business-logic/common/excel-exporter', () => ({
  createWorkbookBuffer: vi.fn(async () => Buffer.from('xlsx')),
}));

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const karkun = (id: string) =>
  People.insertAsync({ _id: id, isKarkun: true, sharedData: { name: id } } as any);

const attendanceRow = (
  dutyId: string,
  date: string,
  karkuns: Array<[string, string | null]>
) =>
  DutyDayAttendances.insertAsync({
    dutyId,
    locationId: 'loc',
    shiftId: 'shift',
    shiftName: 'Shift',
    date,
    karkuns: karkuns.map(([karkunId, attendance]) => ({
      karkunId,
      name: karkunId,
      addedForDay: false,
      ...(attendance ? { attendance } : {}),
    })),
  } as any);

/*
 * Medical (First Aid L2 mandatory): Medics = ali (holds it), bilal (missing),
 * dawood (expired), erum (missing, never on duty). No coordinator; Clinic /
 * Morning is covered, Clinic / Evening isn't. Security (nothing required):
 * Guards = chand, the coordinator.
 */
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  const firstAid = (await createKarkunCompetency(
    { name: 'First Aid', category: 'certification', isActive: true },
    user
  ))!._id;
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await setDutyRequirements(
    'medical',
    [{ competencyId: firstAid, requiredLevel: 2, isMandatory: true }],
    user
  );
  for (const id of ['ali', 'bilal', 'chand', 'dawood', 'erum']) await karkun(id);
  await Teams.insertAsync({
    _id: 'medics',
    name: 'Medics',
    dutyId: 'medical',
    members: ['ali', 'bilal', 'dawood', 'erum'].map(karkunId => ({ karkunId })),
  } as any);
  await Teams.insertAsync({
    _id: 'guards',
    name: 'Guards',
    dutyId: 'security',
    members: [{ karkunId: 'chand', isCoordinator: true }],
  } as any);
  await DutyLocations.insertAsync({ _id: 'clinic', name: 'Clinic', dutyId: 'medical' } as any);
  await DutyShifts.insertAsync({ _id: 'morning', name: 'Morning', dutyId: 'medical' } as any);
  await DutyShifts.insertAsync({ _id: 'evening', name: 'Evening', dutyId: 'medical' } as any);
  await DutyTeamAssignments.insertAsync({
    dutyId: 'medical',
    locationId: 'clinic',
    shiftId: 'morning',
    teamId: 'medics',
    startDate: '2024-01-01',
  } as any);
  await recordKarkunCompetence(
    { personId: 'ali', competencyId: firstAid, level: 2, achievedOn: day('2024-01-01') },
    user
  );
  await recordKarkunCompetence(
    {
      personId: 'dawood',
      competencyId: firstAid,
      level: 2,
      achievedOn: day('2022-01-01'),
      expiresOn: day('2024-01-01'),
    },
    user
  );
  await KarkunTrainingSessions.insertAsync({
    courseId: 'c1',
    title: 'First Aid Basics',
    scheduledOn: day('2024-05-01'),
    status: 'completed',
    completedAt: day('2024-05-01'),
    attendees: [
      { personId: 'ali', attendance: 'present', result: 'pass' },
      { personId: 'bilal', attendance: 'present', result: 'fail' },
    ],
    version: 1,
  } as any);
  await KarkunInductions.insertAsync({
    personId: 'bilal',
    templateId: 't',
    templateName: 'Medical',
    startedOn: day('2024-04-01'),
    items: [{ _id: 'i1', title: 'Safety' }],
    status: 'open',
    version: 1,
  } as any);
  await KarkunDocuments.insertAsync({
    _id: 'sop',
    documentNo: 'KSOP-001',
    title: 'Medical SOP',
    category: 'sop',
    reviewIntervalMonths: 12,
    currentRevisionId: 'r1',
    reviewDueDate: day('2024-06-01'),
    status: 'active',
    version: 1,
  } as any);
  await KarkunDocumentAssignments.insertAsync({
    documentId: 'sop',
    targetType: 'duty',
    targetId: 'medical',
  } as any);
  await KarkunDocumentAcknowledgements.insertAsync({
    documentId: 'sop',
    revisionId: 'r1',
    personId: 'ali',
    acknowledgedAt: day('2024-02-01'),
    method: 'hr-recorded',
  } as any);
  // In the window: present 2, late 1, absent 1 (dawood unmarked). bilal's
  // January day is outside it.
  await attendanceRow('medical', '2024-06-10', [
    ['ali', 'present'],
    ['bilal', 'late'],
    ['dawood', null],
  ]);
  await attendanceRow('medical', '2024-06-11', [['ali', 'absent']]);
  await attendanceRow('medical', '2024-01-05', [['bilal', 'present']]);
  await attendanceRow('security', '2024-06-12', [['chand', 'present']]);
  const ncr = await createKarkunNcr(
    { title: 'Late', dutyId: 'medical', source: 'other', severity: 'minor', description: 'Late' },
    all,
    user
  );
  await addKarkunNcrAction(ncr!._id, { description: 'Fix', dueDate: day('2024-06-01') }, all, user);
  await createKarkunNcr(
    {
      title: 'Conduct',
      dutyId: 'medical',
      personId: 'bilal',
      source: 'grievance',
      severity: 'major',
      description: 'Conduct concern',
      isRestricted: true,
    },
    all,
    user
  );
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the dashboard', () => {
  it('works out the key figures across every duty', async () => {
    const dashboard = await getKarkunQmsDashboard();
    expect(dashboard.activeKarkuns).toBe(5);
    expect(dashboard.competence).toEqual({
      required: 4,
      met: 1,
      coveragePercent: 25,
      expiring: 0,
      expired: 1,
      missing: 2,
    });
    expect(dashboard.training).toEqual({ sessionsCompleted: 1, karkunsTrained: 1 });
    expect(dashboard.documents).toEqual({
      active: 1,
      audience: 4,
      acknowledged: 1,
      acknowledgementPercent: 25,
      reviewDue: 1,
    });
    expect(dashboard.inductions).toEqual({ open: 1, overdue: 1 });
    // The restricted NCR only counts for those who can see it.
    expect(dashboard.capa).toEqual({ openNcrs: 1, awaitingClosure: 0, overdueActions: 1 });
    expect((await getKarkunQmsDashboard({}, all)).capa.openNcrs).toBe(2);
  });

  it('counts verified NCRs as open, as the "Not closed" filter shows them, and as awaiting closure', async () => {
    await KarkunNcrs.updateAsync({ title: 'Late' }, { $set: { status: 'verified' } });
    expect((await getKarkunQmsDashboard()).capa).toEqual({
      openNcrs: 1,
      awaitingClosure: 1,
      overdueActions: 1,
    });
  });

  it('works out attendance reliability over the last 90 days, and who had no duty', async () => {
    const { attendance, perDuty } = await getKarkunQmsDashboard();
    expect(attendance).toEqual({
      fromDate: '2024-03-18',
      toDate: '2024-06-15',
      marked: 4,
      present: 2,
      late: 1,
      absent: 1,
      presentPercent: 50,
      latePercent: 25,
      absentPercent: 25,
      // dawood's only day is unmarked.
      karkunsWithoutDuty: 2,
      karkunsWithoutDutyIds: ['dawood', 'erum'],
    });
    const medical = perDuty.find(row => row.dutyId === 'medical')!;
    expect(medical).toMatchObject({
      karkuns: 4,
      required: 4,
      met: 1,
      coveragePercent: 25,
      missing: 2,
      expired: 1,
    });
    expect(medical.attendance).toMatchObject({
      marked: 3,
      presentPercent: 33.3,
      latePercent: 33.3,
      absentPercent: 33.3,
    });
    const security = perDuty.find(row => row.dutyId === 'security')!;
    expect(security).toMatchObject({ karkuns: 1, required: 0, coveragePercent: null });
    expect(security.attendance).toMatchObject({ marked: 1, presentPercent: 100 });
  });

  it('counts only present or late days as on duty, not absent ones', async () => {
    await attendanceRow('medical', '2024-06-13', [['erum', 'absent']]);
    await attendanceRow('medical', '2024-06-14', [['dawood', 'late']]);
    expect((await getKarkunQmsDashboard()).attendance.karkunsWithoutDutyIds).toEqual(['erum']);
  });

  it('narrows to one duty', async () => {
    const dashboard = await getKarkunQmsDashboard({ dutyId: 'security' });
    expect(dashboard.activeKarkuns).toBe(1);
    expect(dashboard.competence.required).toBe(0);
    expect(dashboard.training.sessionsCompleted).toBe(0);
    expect(dashboard.documents).toMatchObject({ active: 0, audience: 0, reviewDue: 0 });
    expect(dashboard.inductions).toEqual({ open: 0, overdue: 0 });
    expect(dashboard.capa.openNcrs).toBe(0);
    expect(dashboard.attendance).toMatchObject({ marked: 1, karkunsWithoutDuty: 0 });
    expect(dashboard.perDuty.map(row => row.dutyId)).toEqual(['security']);
    // Nothing about Medical needs attention when looking at Security.
    expect(dashboard.alerts).toEqual([]);

    const medical = await getKarkunQmsDashboard({ dutyId: 'medical' });
    expect(medical.documents).toMatchObject({ active: 1, audience: 4, reviewDue: 1 });
    expect(medical.alerts.map(alert => alert.key)).toContain('documents-review-due');
  });

  it('counts the documents of a duty: assigned to it, to its teams, or to its karkuns', async () => {
    const document = (id: string) =>
      KarkunDocuments.insertAsync({
        _id: id,
        documentNo: id,
        title: id,
        category: 'sop',
        reviewIntervalMonths: 12,
        reviewDueDate: day('2024-06-01'),
        status: 'active',
        version: 1,
      } as any);
    await document('team-doc');
    await document('person-doc');
    await document('other-doc');
    await KarkunDocumentAssignments.insertAsync({
      documentId: 'team-doc',
      targetType: 'team',
      targetId: 'guards',
    } as any);
    await KarkunDocumentAssignments.insertAsync({
      documentId: 'person-doc',
      targetType: 'person',
      targetId: 'chand',
    } as any);
    await KarkunDocumentAssignments.insertAsync({
      documentId: 'other-doc',
      targetType: 'person',
      targetId: 'ali',
    } as any);
    const security = await getKarkunQmsDashboard({ dutyId: 'security' });
    expect(security.documents).toMatchObject({ active: 2, reviewDue: 2 });
    expect(security.alerts).toEqual([
      expect.objectContaining({ key: 'documents-review-due', count: 2 }),
    ]);
    expect((await getKarkunQmsDashboard()).documents).toMatchObject({ active: 4, reviewDue: 4 });
  });
});

describe('alerts', () => {
  it('list only what needs attention', async () => {
    expect((await getKarkunQmsAlerts()).map(alert => alert.key)).toEqual([
      'competences-expired',
      'documents-review-due',
      'ncr-actions-overdue',
      'inductions-overdue',
      'shifts-without-coordinator',
      'shifts-not-covered',
    ]);
  });

  it('narrow to one duty', async () => {
    expect((await getKarkunQmsAlerts(all, 'security')).map(alert => alert.key)).toEqual([]);
    const medical = await getKarkunQmsAlerts(all, 'medical');
    expect(medical.find(alert => alert.key === 'shifts-not-covered')?.count).toBe(1);
  });

  it('count a shift as covered only by a team assignment in effect today', async () => {
    await Teams.insertAsync({ _id: 'night', name: 'Night', dutyId: 'medical', members: [] } as any);
    await DutyTeamAssignments.insertAsync({
      dutyId: 'medical',
      locationId: 'clinic',
      shiftId: 'evening',
      teamId: 'night',
      startDate: '2024-06-16',
    } as any);
    const alerts = await getKarkunQmsAlerts();
    expect(alerts.find(alert => alert.key === 'shifts-not-covered')?.count).toBe(1);
    // The later team isn't counted as covering without a coordinator either.
    expect(alerts.find(alert => alert.key === 'shifts-without-coordinator')?.count).toBe(1);
  });
});

describe('the export', () => {
  it('has a row per figure, per duty, and per alert', async () => {
    await exportHrKarkunQmsDashboard('');
    const [rows, sheetName] = vi.mocked(createWorkbookBuffer).mock.calls.at(-1)!;
    expect(sheetName).toBe('Karkun Quality Dashboard');
    expect(rows).toContainEqual({ Area: 'Competence', Figure: 'Requirements met %', Value: 25 });
    expect(rows).toContainEqual({
      Area: 'Attendance 2024-03-18 to 2024-06-15',
      Figure: 'Karkuns with no duty',
      Value: 2,
    });
    expect(rows).toContainEqual({ Area: 'By duty: Medical', Figure: 'Expired', Value: 1 });
    expect(rows).toContainEqual({
      Area: 'Needs attention',
      Figure: '1 shift has no team.',
      Value: 1,
    });
  });

  it('counts restricted NCRs only when the access given allows them', async () => {
    const openNcrs = () =>
      (vi.mocked(createWorkbookBuffer).mock.calls.at(-1)![0] as Array<Record<string, unknown>>).find(
        row => row.Figure === 'Open NCRs'
      )!.Value;
    await exportHrKarkunQmsDashboard('');
    expect(openNcrs()).toBe(1);
    await exportHrKarkunQmsDashboard('', all);
    expect(openNcrs()).toBe(2);
  });

  it('exports the skills matrix for the duties, narrowed to a team', async () => {
    await exportHrKarkunSkillsMatrix('');
    const [rows, sheetName] = vi.mocked(createWorkbookBuffer).mock.calls.at(-1)!;
    expect(sheetName).toBe('Karkun Skills Matrix');
    expect(rows).toHaveLength(4);
    expect(rows).toContainEqual({
      Karkun: 'ali',
      Duties: 'Medical',
      'First Aid': 'L2 (needs L2, mandatory) Met',
    });
    expect(rows).toContainEqual({
      Karkun: 'bilal',
      Duties: 'Medical',
      'First Aid': '(needs L2, mandatory) Missing',
    });
    await exportHrKarkunSkillsMatrix('medical;guards');
    expect(vi.mocked(createWorkbookBuffer).mock.calls.at(-1)![0]).toEqual([]);
    await exportHrKarkunSkillsMatrix('medical;medics');
    expect(vi.mocked(createWorkbookBuffer).mock.calls.at(-1)![0]).toHaveLength(4);
  });
});
