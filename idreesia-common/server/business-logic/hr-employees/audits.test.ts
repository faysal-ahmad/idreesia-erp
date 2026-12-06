import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import { Inductions, Jobs, Ncrs } from 'meteor/idreesia-common/server/collections/hr';

import {
  cancelHrAudit,
  completeHrAudit,
  createAuditChecklist,
  createHrAudit,
  raiseNcrFromAuditFinding,
  recordAuditFinding,
  removeAuditChecklist,
  runAuditAutoChecks,
  startHrAudit,
  updateHrAudit,
} from './audits';
import { createCompetency, setJobRequirements } from './competencies';
import { recordCompetence } from './employee-competences';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const access = { canSeeRestricted: false };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const person = (id: string, employeeData: Record<string, unknown>) =>
  People.insertAsync({ _id: id, isEmployee: true, sharedData: { name: id }, employeeData } as any);

let checklistId: string;
let hygiene: string;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  hygiene = (await createCompetency(
    { name: 'Food Hygiene', category: 'certification', isActive: true },
    user
  ))!._id;
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'guard', name: 'Guard' } as any);
  await setJobRequirements(
    'cook',
    [{ competencyId: hygiene, requiredLevel: 1, isMandatory: true }],
    null,
    user
  );
  await person('ali', { jobId: 'cook' });
  await person('bilal', { jobId: 'cook' });
  await person('omar', {
    jobId: 'guard',
    employmentStatus: 'probation',
    employmentStartDate: day('2024-01-01'),
    probationEndDate: day('2024-04-01'),
  });
  await recordCompetence(
    { personId: 'ali', competencyId: hygiene, level: 1, achievedOn: day('2024-01-01') },
    user
  );
  checklistId = (await createAuditChecklist(
    {
      name: 'Quarterly HR audit',
      items: [
        { title: 'Mandatory competences', autoCheck: 'mandatory-competence-missing' },
        { title: 'Probation appraisals', autoCheck: 'appraisal-overdue' },
        { title: 'Inductions', autoCheck: 'induction-open' },
        { title: 'Personnel files are complete', guidance: 'Sample five files' },
      ],
      isActive: true,
    },
    user
  ))!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

const plan = (jobIds: string[] = []) =>
  createHrAudit(checklistId, { title: 'Q2 audit', auditDate: day('2024-06-20'), jobIds }, user);

describe('checklists', () => {
  it('need items, refuse unknown checks, and can only be removed while unused', async () => {
    await expect(
      createAuditChecklist({ name: 'Empty', items: [], isActive: true }, user)
    ).rejects.toThrow(/at least one item/);
    await expect(
      createAuditChecklist(
        { name: 'Bad', items: [{ title: 'X', autoCheck: 'nope' }], isActive: true },
        user
      )
    ).rejects.toThrow(/not known/);
    await plan();
    await expect(removeAuditChecklist(checklistId, user)).rejects.toThrow(/Mark it inactive/);
  });
});

describe('audits', () => {
  it('copy the checklist and get a number', async () => {
    const audit = await plan();
    expect(audit).toMatchObject({ auditNo: 'AUD-2024-0001', status: 'planned', version: 1 });
    expect(audit!.findings.map(finding => finding.title)).toEqual([
      'Mandatory competences',
      'Probation appraisals',
      'Inductions',
      'Personnel files are complete',
    ]);
    await expect(
      recordAuditFinding(audit!._id, audit!.findings[0]._id, 'conform', null, user)
    ).rejects.toThrow(/in progress/);
    await updateHrAudit(audit!._id, 1, { title: 'Renamed', auditDate: day('2024-06-21') }, user);
    await expect(
      updateHrAudit(audit!._id, 1, { title: 'Again', auditDate: day('2024-06-21') }, user)
    ).rejects.toThrow(/changed by someone/);
  });

  it('fill the automatic findings from the records, for the jobs in scope', async () => {
    await Inductions.insertAsync({
      personId: 'bilal',
      templateId: 't',
      templateName: 'Kitchen',
      startedOn: day('2024-04-01'),
      items: [{ _id: 'i1', title: 'Safety' }],
      status: 'open',
      version: 1,
    } as any);
    const audit = await plan();
    await startHrAudit(audit!._id, user);
    const checked = await runAuditAutoChecks(audit!._id, user);
    const [competence, probation, induction, manual] = checked!.findings;
    expect(competence).toMatchObject({ result: 'nonconform', affectedPersonIds: ['bilal'] });
    expect(probation).toMatchObject({ result: 'nonconform', affectedPersonIds: ['omar'] });
    expect(induction).toMatchObject({ result: 'nonconform', affectedPersonIds: ['bilal'] });
    expect(manual.result).toBeUndefined();

    const guards = await plan(['guard']);
    await startHrAudit(guards!._id, user);
    const scoped = await runAuditAutoChecks(guards!._id, user);
    expect(scoped!.findings[0]).toMatchObject({ result: 'conform', affectedPersonIds: [] });
    expect(scoped!.findings[1].affectedPersonIds).toEqual(['omar']);
  });

  it('raise an NCR from a nonconformity once, and complete when every finding has a result', async () => {
    const audit = await plan(['cook']);
    await startHrAudit(audit!._id, user);
    const checked = await runAuditAutoChecks(audit!._id, user);
    const [competence, , , manual] = checked!.findings;
    await expect(
      raiseNcrFromAuditFinding(audit!._id, manual._id, { severity: 'minor' }, access, user)
    ).rejects.toThrow(/nonconformity or an observation/);
    const ncr = await raiseNcrFromAuditFinding(
      audit!._id,
      competence._id,
      { severity: 'major' },
      access,
      user
    );
    expect(ncr).toMatchObject({
      title: 'AUD-2024-0001: Mandatory competences',
      source: 'audit',
      sourceRefId: audit!._id,
      jobId: 'cook',
    });
    await expect(
      raiseNcrFromAuditFinding(audit!._id, competence._id, { severity: 'major' }, access, user)
    ).rejects.toThrow(/already raised/);
    expect(await Ncrs.find({}).countAsync()).toBe(1);

    await expect(completeHrAudit(audit!._id, user)).rejects.toThrow(/1 left/);
    await recordAuditFinding(audit!._id, manual._id, 'observation', 'Two files lack a CNIC copy', user);
    const completed = await completeHrAudit(audit!._id, user);
    expect(completed!.status).toBe('completed');
    expect(completed!.findings[0].ncrId).toBe(ncr!._id);
    await expect(cancelHrAudit(audit!._id, null, user)).rejects.toThrow(/no longer/);
  });
});
