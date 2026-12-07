import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunDocumentAcknowledgements,
  KarkunDocumentAssignments,
  KarkunDocuments,
  KarkunInductions,
  KarkunNcrs,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  cancelKarkunAudit,
  completeKarkunAudit,
  createKarkunAudit,
  createKarkunAuditChecklist,
  raiseKarkunNcrFromAuditFinding,
  recordKarkunAuditFinding,
  removeKarkunAuditChecklist,
  runKarkunAuditAutoChecks,
  searchKarkunAudits,
  startKarkunAudit,
  updateKarkunAudit,
} from './karkun-audits';
import { createKarkunCompetency, setDutyRequirements } from './karkun-competencies';
import { recordKarkunCompetence } from './karkun-competences';
import { getKarkunNcr } from './karkun-ncrs';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const access = { canSeeRestricted: false };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const karkun = (id: string, isKarkun = true) =>
  People.insertAsync({ _id: id, isKarkun, sharedData: { name: id } } as any);

let checklistId: string;
let firstAid: string;

/*
 * Medical (requires First Aid L2, mandatory): the Medics team (ali, bilal,
 * dawood; no coordinator) covers Clinic / Morning; Clinic / Evening has no
 * team. ali holds First Aid, bilal doesn't, dawood's has expired. bilal's
 * induction is overdue. The Medical SOP applies to Medical and only ali has
 * acknowledged it.
 *
 * Security (requires nothing): the Guards team (chand, the coordinator)
 * covers Gate / Day.
 */
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  firstAid = (await createKarkunCompetency(
    { name: 'First Aid', category: 'certification', isActive: true },
    user
  ))!._id;
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'mehfil', name: 'Mehfil', isMehfilDuty: true } as any);
  await setDutyRequirements(
    'medical',
    [{ competencyId: firstAid, requiredLevel: 2, isMandatory: true }],
    user
  );
  for (const id of ['ali', 'bilal', 'chand', 'dawood']) await karkun(id);
  await karkun('visitor', false);
  await Teams.insertAsync({
    _id: 'medics',
    name: 'Medics',
    dutyId: 'medical',
    members: [{ karkunId: 'ali' }, { karkunId: 'bilal' }, { karkunId: 'dawood' }],
  } as any);
  await Teams.insertAsync({
    _id: 'guards',
    name: 'Guards',
    dutyId: 'security',
    members: [{ karkunId: 'chand', isCoordinator: true }],
  } as any);
  await DutyLocations.insertAsync({ _id: 'clinic', name: 'Clinic', dutyId: 'medical' } as any);
  await DutyLocations.insertAsync({ _id: 'gate', name: 'Gate', dutyId: 'security' } as any);
  await DutyShifts.insertAsync({ _id: 'morning', name: 'Morning', dutyId: 'medical' } as any);
  await DutyShifts.insertAsync({ _id: 'evening', name: 'Evening', dutyId: 'medical' } as any);
  await DutyShifts.insertAsync({ _id: 'day', name: 'Day', dutyId: 'security' } as any);
  await DutyTeamAssignments.insertAsync({
    dutyId: 'medical',
    locationId: 'clinic',
    shiftId: 'morning',
    teamId: 'medics',
    startDate: '2024-01-01',
  } as any);
  await DutyTeamAssignments.insertAsync({
    dutyId: 'security',
    locationId: 'gate',
    shiftId: 'day',
    teamId: 'guards',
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
  checklistId = (await createKarkunAuditChecklist(
    {
      name: 'Duty readiness',
      items: [
        { title: 'Mandatory competences', autoCheck: 'missing-mandatory-competence' },
        { title: 'Expired competences', autoCheck: 'expired-competence' },
        { title: 'Documents acknowledged', autoCheck: 'document-not-acknowledged' },
        { title: 'Inductions', autoCheck: 'induction-overdue' },
        { title: 'Coordinators', autoCheck: 'shift-without-coordinator' },
        { title: 'Shift coverage', autoCheck: 'shift-not-covered' },
        { title: 'First aid kits are stocked', guidance: 'Check every kit' },
      ],
      isActive: true,
    },
    user
  ))!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

const plan = (dutyIds: string[] = [], extra: Record<string, unknown> = {}) =>
  createKarkunAudit(
    checklistId,
    { title: 'June audit', auditDate: day('2024-06-20'), dutyIds, ...extra },
    user
  );

describe('checklists', () => {
  it('need items, refuse unknown checks, and can only be removed while unused', async () => {
    await expect(
      createKarkunAuditChecklist({ name: 'Empty', items: [], isActive: true }, user)
    ).rejects.toThrow(/at least one item/);
    await expect(
      createKarkunAuditChecklist(
        { name: 'Bad', items: [{ title: 'X', autoCheck: 'appraisal-overdue' }], isActive: true },
        user
      )
    ).rejects.toThrow(/not known/);
    await plan();
    await expect(removeKarkunAuditChecklist(checklistId, user)).rejects.toThrow(
      /Mark it inactive/
    );
  });
});

describe('audits', () => {
  it('copy the checklist, get a number, and check the auditor and duties', async () => {
    const audit = await plan();
    expect(audit).toMatchObject({ auditNo: 'KAUD-2024-0001', status: 'planned', version: 1 });
    expect(audit!.findings).toHaveLength(7);
    await expect(plan([], { auditorPersonId: 'visitor' })).rejects.toThrow(/auditor/);
    await expect(plan(['nope'])).rejects.toThrow(/duties was not found/);
    await expect(plan(['mehfil'])).rejects.toThrow(/duties was not found/);
    await expect(
      updateKarkunAudit(
        audit!._id,
        1,
        { title: 'June audit', auditDate: day('2024-06-20'), dutyIds: ['medical', 'mehfil'] },
        user
      )
    ).rejects.toThrow(/duties was not found/);
    await expect(
      recordKarkunAuditFinding(audit!._id, audit!.findings[0]._id, 'conform', null, user)
    ).rejects.toThrow(/in progress/);
    await updateKarkunAudit(
      audit!._id,
      1,
      { title: 'Renamed', auditDate: day('2024-06-21'), auditorPersonId: 'chand' },
      user
    );
    await expect(
      updateKarkunAudit(audit!._id, 1, { title: 'Again', auditDate: day('2024-06-21') }, user)
    ).rejects.toThrow(/changed by someone/);
    expect((await searchKarkunAudits({ dutyId: 'security' })).totalResults).toBe(1);
  });

  it('fill every automatic finding from the records, for the duties in scope', async () => {
    const audit = await plan();
    await startKarkunAudit(audit!._id, user);
    const checked = await runKarkunAuditAutoChecks(audit!._id, user);
    const [competence, expired, documents, induction, coordinator, coverage, manual] =
      checked!.findings;
    expect(competence).toMatchObject({ result: 'nonconform', affectedPersonIds: ['bilal'] });
    expect(expired).toMatchObject({ result: 'nonconform', affectedPersonIds: ['dawood'] });
    expect(documents).toMatchObject({
      result: 'nonconform',
      affectedPersonIds: ['bilal', 'dawood'],
    });
    expect(documents.notes).toContain('KSOP-001 (2)');
    expect(induction).toMatchObject({ result: 'nonconform', affectedPersonIds: ['bilal'] });
    expect(coordinator).toMatchObject({ result: 'nonconform', affectedPersonIds: [] });
    expect(coordinator.notes).toContain('Medical / Clinic / Morning (Medics)');
    expect(coordinator.notes).not.toContain('Gate');
    expect(coverage).toMatchObject({ result: 'nonconform', affectedPersonIds: [] });
    expect(coverage.notes).toContain('Medical / Clinic / Evening');
    expect(coverage.notes).not.toContain('Morning');
    expect(manual.result).toBeUndefined();

    const security = await plan(['security']);
    await startKarkunAudit(security!._id, user);
    const scoped = await runKarkunAuditAutoChecks(security!._id, user);
    expect(scoped!.findings.slice(0, 6).map(finding => finding.result)).toEqual([
      'conform',
      'conform',
      'conform',
      'conform',
      'conform',
      'conform',
    ]);
  });

  it('keep a result or notes recorded by hand when the automatic checks run again', async () => {
    const audit = await plan(['medical']);
    await startKarkunAudit(audit!._id, user);
    const checked = await runKarkunAuditAutoChecks(audit!._id, user);
    const [competence, expired, documents] = checked!.findings;
    expect(competence).toMatchObject({ result: 'nonconform', isAutoResult: true });
    await recordKarkunAuditFinding(
      audit!._id,
      competence._id,
      'observation',
      'Bilal is booked on the next course',
      user
    );
    await recordKarkunAuditFinding(audit!._id, expired._id, null, 'Checked by hand', user);

    // bilal gets First Aid: the check would now find nobody.
    await recordKarkunCompetence(
      { personId: 'bilal', competencyId: firstAid, level: 2, achievedOn: day('2024-06-01') },
      user
    );
    const rerun = await runKarkunAuditAutoChecks(audit!._id, user);
    const [competence2, expired2, documents2] = rerun!.findings;
    expect(competence2).toMatchObject({
      result: 'observation',
      notes: 'Bilal is booked on the next course',
      affectedPersonIds: [],
    });
    expect(competence2.isAutoResult).toBeUndefined();
    expect(expired2.notes).toBe('Checked by hand');
    expect(expired2.result).toBeUndefined();
    // Results the check set itself are refreshed.
    expect(documents2).toMatchObject({ result: documents.result, isAutoResult: true });
  });

  it('raise an NCR from a nonconformity once, and complete when every finding has a result', async () => {
    const audit = await plan(['medical']);
    await startKarkunAudit(audit!._id, user);
    const checked = await runKarkunAuditAutoChecks(audit!._id, user);
    const competence = checked!.findings[0];
    const manual = checked!.findings[6];
    await expect(
      raiseKarkunNcrFromAuditFinding(audit!._id, manual._id, { severity: 'minor' }, access, user)
    ).rejects.toThrow(/nonconformity or an observation/);
    const ncr = await raiseKarkunNcrFromAuditFinding(
      audit!._id,
      competence._id,
      { severity: 'major' },
      access,
      user
    );
    expect(ncr).toMatchObject({
      ncrNo: 'KNCR-2024-0001',
      title: 'KAUD-2024-0001: Mandatory competences',
      source: 'audit',
      sourceRefId: audit!._id,
      dutyId: 'medical',
    });
    await expect(
      raiseKarkunNcrFromAuditFinding(audit!._id, competence._id, { severity: 'major' }, access, user)
    ).rejects.toThrow(/already raised/);
    expect(await KarkunNcrs.find({}).countAsync()).toBe(1);
    expect(await getKarkunNcr(ncr!._id, access)).toBeTruthy();

    // Re-running keeps the finding with an NCR as it is.
    const rerun = await runKarkunAuditAutoChecks(audit!._id, user);
    expect(rerun!.findings[0].ncrId).toBe(ncr!._id);

    await expect(completeKarkunAudit(audit!._id, user)).rejects.toThrow(/1 left/);
    await recordKarkunAuditFinding(audit!._id, manual._id, 'observation', 'One kit short', user);
    const completed = await completeKarkunAudit(audit!._id, user);
    expect(completed!.status).toBe('completed');
    await expect(cancelKarkunAudit(audit!._id, null, user)).rejects.toThrow(/no longer/);
  });

  it('leave the duty off an NCR raised from an audit of several duties, and can be cancelled', async () => {
    const audit = await plan();
    await startKarkunAudit(audit!._id, user);
    const checked = await runKarkunAuditAutoChecks(audit!._id, user);
    const ncr = await raiseKarkunNcrFromAuditFinding(
      audit!._id,
      checked!.findings[5]._id,
      { severity: 'critical', description: 'Evening shift uncovered' },
      access,
      user
    );
    expect(ncr!.dutyId).toBeUndefined();
    expect(ncr!.description).toBe('Evening shift uncovered');
    const cancelled = await cancelKarkunAudit(audit!._id, 'Postponed', user);
    expect(cancelled).toMatchObject({ status: 'cancelled', cancellationReason: 'Postponed' });
  });
});
