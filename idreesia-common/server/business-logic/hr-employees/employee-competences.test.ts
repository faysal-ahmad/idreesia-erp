import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeCompetences,
  HrFiles,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';
import { deleteFiles } from 'meteor/idreesia-common/server/file-storage';

import {
  countCompetencyUses,
  createCompetency,
  removeCompetency,
  setJobRequirements,
  updateCompetency,
} from './competencies';
import {
  competenceStatusOf,
  computeExpiry,
  getCompetenceGaps,
  getSkillsMatrix,
  recordCompetence,
  removeCompetence,
  searchExpiringCompetences,
  updateCompetence,
  verifyCompetence,
} from './employee-competences';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

let firstAid: string;
let cooking: string;
let hygiene: string;

const person = (id: string, employeeData: Record<string, unknown>, isEmployee = true) =>
  People.insertAsync({ _id: id, isEmployee, sharedData: { name: id }, employeeData } as any);

const competency = async (name: string, validityMonths: number | null = null) =>
  (await createCompetency(
    { name, category: 'skill', validityMonths, isActive: true },
    user
  ))!._id;

const record = (personId: string, competencyId: string, level: number, achievedOn: string, extra = {}) =>
  recordCompetence({ personId, competencyId, level, achievedOn: day(achievedOn), ...extra }, user);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  firstAid = await competency('First Aid', 12);
  cooking = await competency('Cooking');
  hygiene = await competency('Food Hygiene', 24);
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'guard', name: 'Guard' } as any);
  await setJobRequirements(
    'cook',
    [
      { competencyId: cooking, requiredLevel: 3, isMandatory: true },
      { competencyId: hygiene, requiredLevel: 1, isMandatory: true },
    ],
    'Cooks the langar.',
    user
  );
  await setJobRequirements(
    'guard',
    [{ competencyId: firstAid, requiredLevel: 1, isMandatory: false }],
    null,
    user
  );
  await person('ali', { jobId: 'cook' });
  await person('bilal', { jobId: 'cook' });
  await person('omar', { jobId: 'guard' });
  await person('gone', { jobId: 'cook' }, false);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('competency catalogue', () => {
  it('rejects a duplicate name, whatever its case', async () => {
    await expect(competency('first aid')).rejects.toThrow(/already a competency/);
  });

  it('counts jobs, courses and records as uses, and blocks removing a used one', async () => {
    expect(await countCompetencyUses(cooking)).toBe(1);
    await expect(removeCompetency(cooking, user)).rejects.toThrow(/Mark it inactive/);
    const unused = await competency('Driving');
    expect(await removeCompetency(unused, user)).toBe(1);
  });

  it('clears an emptied validity', async () => {
    const updated = await updateCompetency(
      firstAid,
      { name: 'First Aid', category: 'certification', isActive: true },
      user
    );
    expect(updated!.validityMonths).toBeUndefined();
    expect(updated!.category).toBe('certification');
  });

  it('refuses a job requirement on an inactive competency, but keeps one already there', async () => {
    await updateCompetency(cooking, { name: 'Cooking', category: 'skill', isActive: false }, user);
    // Already on the cook job: can stay.
    await setJobRequirements('cook', [{ competencyId: cooking, requiredLevel: 2 }], null, user);
    await expect(
      setJobRequirements('guard', [{ competencyId: cooking, requiredLevel: 2 }], null, user)
    ).rejects.toThrow(/inactive/);
  });

  it('rejects listing a competency twice or a level out of range', async () => {
    await expect(
      setJobRequirements(
        'guard',
        [
          { competencyId: firstAid, requiredLevel: 1 },
          { competencyId: firstAid, requiredLevel: 2 },
        ],
        null,
        user
      )
    ).rejects.toThrow(/only be listed once/);
    await expect(
      setJobRequirements('guard', [{ competencyId: firstAid, requiredLevel: 5 }], null, user)
    ).rejects.toThrow(/from 1 to 4/);
  });
});

describe('recording competences', () => {
  it('works out the expiry from the validity, or takes the one given', async () => {
    const worked = await record('omar', firstAid, 1, '2024-01-10');
    expect(worked!.expiresOn).toEqual(computeExpiry(day('2024-01-10'), 12));
    const given = await record('ali', firstAid, 1, '2024-01-10', { expiresOn: day('2024-09-01') });
    expect(given!.expiresOn).toEqual(day('2024-09-01'));
    const never = await record('ali', cooking, 3, '2024-01-10');
    expect(never!.expiresOn).toBeUndefined();
  });

  it('only records for current employees, active competencies and past dates', async () => {
    await expect(record('gone', cooking, 3, '2024-01-10')).rejects.toThrow(/current employees/);
    await expect(record('ali', cooking, 3, '2024-07-01')).rejects.toThrow(/future/);
    await updateCompetency(cooking, { name: 'Cooking', category: 'skill', isActive: false }, user);
    await expect(record('ali', cooking, 3, '2024-01-10')).rejects.toThrow(/inactive/);
  });

  it('makes the latest record current; an older one is history', async () => {
    const first = await record('ali', cooking, 2, '2024-01-10');
    const renewed = await record('ali', cooking, 3, '2024-05-01');
    const backdated = await record('ali', cooking, 1, '2023-01-01');
    const current = await EmployeeCompetences.find({ personId: 'ali', isCurrent: true }).fetchAsync();
    expect(current.map(r => r._id)).toEqual([renewed!._id]);

    // Deleting the current record brings the next latest back.
    await removeCompetence(renewed!._id, user);
    const next = await EmployeeCompetences.findOneAsync({ personId: 'ali', isCurrent: true });
    expect(next!._id).toBe(first!._id);
    expect(backdated!.isCurrent).toBe(false);
  });

  it('clears the verification when a record is corrected', async () => {
    const saved = await record('ali', cooking, 2, '2024-01-10');
    const verified = await verifyCompetence(saved!._id, user);
    expect(verified!.verifiedBy).toBe('u1');
    await expect(verifyCompetence(saved!._id, user)).rejects.toThrow(/already verified/);
    const corrected = await updateCompetence(saved!._id, { level: 3, achievedOn: day('2024-01-10') }, user);
    expect(corrected!.level).toBe(3);
    expect(corrected!.verifiedAt).toBeUndefined();
  });

  it("deletes a record's files with it", async () => {
    const saved = await record('ali', cooking, 2, '2024-01-10');
    await HrFiles.insertAsync({
      ownerType: 'competence',
      ownerId: saved!._id,
      name: 'cert.pdf',
      fileName: 'cert.pdf',
      mimeType: 'application/pdf',
      size: 5,
      fileKey: 'hr-files/competence/x/f.pdf',
      status: 'ready',
    } as any);
    await removeCompetence(saved!._id, user);
    expect(await HrFiles.find({}).countAsync()).toBe(0);
    expect(deleteFiles).toHaveBeenCalledWith(['hr-files/competence/x/f.pdf']);
  });
});

describe('statuses', () => {
  const today = new Date('2024-06-15T10:00:00Z');

  it('puts missing, expired and below level before expiring', () => {
    const required = { requiredLevel: 2 };
    expect(competenceStatusOf(null, { level: 1 }, today, 30)).toBe('not-required');
    expect(competenceStatusOf(required, null, today, 30)).toBe('missing');
    expect(competenceStatusOf(required, { level: 3, expiresOn: day('2024-06-14') }, today, 30)).toBe('expired');
    expect(competenceStatusOf(required, { level: 1, expiresOn: day('2024-06-20') }, today, 30)).toBe('below-level');
    expect(competenceStatusOf(required, { level: 2, expiresOn: day('2024-07-10') }, today, 30)).toBe('expiring');
    expect(competenceStatusOf(required, { level: 2, expiresOn: day('2024-08-10') }, today, 30)).toBe('met');
    // Expiring today is still valid today.
    expect(competenceStatusOf(required, { level: 2, expiresOn: day('2024-06-15') }, today, 30)).toBe('expiring');
    expect(competenceStatusOf(required, { level: 4 }, today, 30)).toBe('met');
  });

  it("gives a person's gaps against their job's requirements, in the job's order", async () => {
    await record('ali', cooking, 2, '2024-01-10');
    const gaps = await getCompetenceGaps('ali');
    expect(gaps.map(gap => [gap.competencyId, gap.status, gap.isMandatory])).toEqual([
      [cooking, 'below-level', true],
      [hygiene, 'missing', true],
    ]);
    // No job: nothing required.
    await person('nojob', {});
    expect(await getCompetenceGaps('nojob')).toEqual([]);
  });

  it('builds the skills matrix for every job that requires something', async () => {
    await record('ali', cooking, 3, '2024-01-10');
    await record('ali', hygiene, 1, '2022-07-01'); // expires 2024-07-01: expiring
    await record('omar', firstAid, 1, '2023-01-01'); // expired 2024-01-01
    await record('omar', cooking, 4, '2024-01-01'); // not required for a guard
    const matrix = await getSkillsMatrix();
    expect(matrix.competencies.map(c => c.name)).toEqual(['Cooking', 'Food Hygiene', 'First Aid']);
    const byPerson = Object.fromEntries(
      matrix.rows.map(row => [row.personId, row.cells.map(cell => cell.status)])
    );
    expect(Object.keys(byPerson).sort()).toEqual(['ali', 'bilal', 'omar']);
    expect(byPerson.ali).toEqual(['met', 'expiring', 'not-required']);
    expect(byPerson.bilal).toEqual(['missing', 'missing', 'not-required']);
    expect(byPerson.omar).toEqual(['not-required', 'not-required', 'expired']);
    // What a person holds shows even where their job doesn't require it.
    expect(matrix.rows.find(row => row.personId === 'omar')!.cells[0].level).toBe(4);

    const guards = await getSkillsMatrix({ jobIds: ['guard'] });
    expect(guards.competencies.map(c => c.name)).toEqual(['First Aid']);
    expect(guards.rows.map(row => row.personId)).toEqual(['omar']);
  });

  it('lists current records of current employees that expire soon or have expired', async () => {
    await record('ali', hygiene, 1, '2022-07-01'); // 2024-07-01
    await record('omar', firstAid, 1, '2023-01-01'); // 2024-01-01
    await record('bilal', hygiene, 1, '2023-12-01'); // 2025-12-01
    const soon = await searchExpiringCompetences({ withinDays: 30 });
    expect(soon.totalResults).toBe(2);
    expect(soon.data.map(r => r.personId)).toEqual(['omar', 'ali']);
    const cooks = await searchExpiringCompetences({ withinDays: 30, jobId: 'cook' });
    expect(cooks.data.map(r => r.personId)).toEqual(['ali']);
  });
});
