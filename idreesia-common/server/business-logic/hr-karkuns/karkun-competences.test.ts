import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunCompetences,
  KarkunFiles,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';
import { deleteFiles } from 'meteor/idreesia-common/server/file-storage';

import {
  countKarkunCompetencyUses,
  createKarkunCompetency,
  removeKarkunCompetency,
  setDutyRequirements,
} from './karkun-competencies';
import {
  getDutyCompetenceWarnings,
  getKarkunCompetenceGaps,
  getKarkunRecordStatus,
  getKarkunSkillsMatrix,
  mergeDutyRequirements,
  recordKarkunCompetence,
  removeKarkunCompetence,
  searchKarkunExpiringCompetences,
  updateKarkunCompetence,
  verifyKarkunCompetence,
} from './karkun-competences';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

let firstAid: string;
let crowd: string;
let hygiene: string;

const karkun = (id: string, isKarkun = true) =>
  People.insertAsync({ _id: id, isKarkun, sharedData: { name: id } } as any);

const competency = async (name: string, validityMonths: number | null = null) =>
  (await createKarkunCompetency(
    { name, category: 'skill', validityMonths, isActive: true },
    user
  ))!._id;

const record = (
  personId: string,
  competencyId: string,
  level: number,
  achievedOn: string,
  extra = {}
) =>
  recordKarkunCompetence(
    { personId, competencyId, level, achievedOn: day(achievedOn), ...extra },
    user
  );

const team = (_id: string, dutyId: string, karkunIds: string[]) =>
  Teams.insertAsync({
    _id,
    name: _id,
    dutyId,
    members: karkunIds.map(karkunId => ({ karkunId })),
  } as any);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  firstAid = await competency('First Aid', 12);
  crowd = await competency('Crowd Control');
  hygiene = await competency('Food Hygiene', 24);
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'langar', name: 'Langar', isMehfilDuty: false } as any);
  await setDutyRequirements(
    'medical',
    [{ competencyId: firstAid, requiredLevel: 2, isMandatory: true }],
    user
  );
  await setDutyRequirements(
    'security',
    [
      { competencyId: crowd, requiredLevel: 1, isMandatory: true },
      { competencyId: firstAid, requiredLevel: 1, isMandatory: false },
    ],
    user
  );
  await karkun('ali');
  await karkun('bilal');
  await karkun('omar');
  await karkun('visitor', false);
  await team('medics', 'medical', ['ali']);
  await team('guards', 'security', ['ali', 'bilal']);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('catalogue and duty requirements', () => {
  it('rejects a duplicate name, whatever its case', async () => {
    await expect(competency('first aid')).rejects.toThrow(/already a competency/);
  });

  it('counts duty requirements as uses and blocks removal', async () => {
    expect(await countKarkunCompetencyUses(crowd)).toBe(1);
    await expect(removeKarkunCompetency(crowd, user)).rejects.toThrow(/Mark it inactive/);
    const unused = await competency('Unused');
    expect(await removeKarkunCompetency(unused, user)).toBe(1);
  });

  it('rejects a competency listed twice and a mehfil duty', async () => {
    await expect(
      setDutyRequirements(
        'langar',
        [
          { competencyId: hygiene, requiredLevel: 1 },
          { competencyId: hygiene, requiredLevel: 2 },
        ],
        user
      )
    ).rejects.toThrow(/only be listed once/);
    await Duties.insertAsync({ _id: 'mehfil', name: 'Mehfil', isMehfilDuty: true } as any);
    await expect(setDutyRequirements('mehfil', [], user)).rejects.toThrow(/not found/);
  });

  it('merges what several duties require: highest level, mandatory if any', () => {
    const merged = mergeDutyRequirements([
      { _id: 'a', requirements: [{ competencyId: 'x', requiredLevel: 1, isMandatory: false }] },
      { _id: 'b', requirements: [{ competencyId: 'x', requiredLevel: 3, isMandatory: true }] },
    ]);
    expect(merged.get('x')).toEqual({
      competencyId: 'x',
      requiredLevel: 3,
      isMandatory: true,
      dutyIds: ['a', 'b'],
    });
  });
});

describe('records', () => {
  it('only records competences for karkuns', async () => {
    await expect(record('visitor', firstAid, 1, '2024-01-01')).rejects.toThrow(/only be recorded for karkuns/);
  });

  it('works out the expiry and keeps the latest record current', async () => {
    const first = await record('ali', firstAid, 1, '2023-01-01');
    expect(first!.expiresOn).toEqual(day('2024-01-01'));
    const renewed = await record('ali', firstAid, 2, '2024-03-01');
    const records = await KarkunCompetences.find({ personId: 'ali' }).fetchAsync();
    expect(records.find(r => r._id === renewed!._id)!.isCurrent).toBe(true);
    expect(records.find(r => r._id === first!._id)!.isCurrent).toBe(false);
  });

  it('clears the verification when a record is corrected', async () => {
    const created = await record('ali', crowd, 1, '2024-01-01');
    await verifyKarkunCompetence(created!._id, user);
    const updated = await updateKarkunCompetence(
      created!._id,
      { level: 2, achievedOn: day('2024-01-01') },
      user
    );
    expect(updated!.level).toBe(2);
    expect(updated!.verifiedAt).toBeUndefined();
  });

  it('removes a record with its files and makes the older one current', async () => {
    const older = await record('ali', firstAid, 1, '2023-01-01');
    const newer = await record('ali', firstAid, 2, '2024-03-01');
    await KarkunFiles.insertAsync({
      ownerType: 'competence',
      ownerId: newer!._id,
      name: 'cert',
      fileName: 'cert.pdf',
      mimeType: 'application/pdf',
      size: 10,
      fileKey: 'hr-karkun-files/competence/x/f.pdf',
      status: 'ready',
    } as any);
    await removeKarkunCompetence(newer!._id, user);
    expect((await KarkunCompetences.findOneAsync(older!._id))!.isCurrent).toBe(true);
    expect(await KarkunFiles.find({ ownerId: newer!._id }).countAsync()).toBe(0);
    expect(deleteFiles).toHaveBeenCalled();
  });
});

describe('gaps, matrix and roster warnings', () => {
  it("works out gaps from the duties of the karkun's teams", async () => {
    await record('ali', firstAid, 1, '2024-01-01');
    const gaps = await getKarkunCompetenceGaps('ali');
    const aid = gaps.find(cell => cell.competencyId === firstAid)!;
    // Medical asks level 2 (mandatory), security level 1: merged to 2, mandatory.
    expect(aid).toMatchObject({ requiredLevel: 2, isMandatory: true, status: 'below-level' });
    expect(aid.dutyIds.sort()).toEqual(['medical', 'security']);
    expect(gaps.find(cell => cell.competencyId === crowd)!.status).toBe('missing');
    expect(await getKarkunCompetenceGaps('omar')).toEqual([]);
  });

  it('shows expired and expiring records', async () => {
    await record('bilal', crowd, 1, '2024-01-01');
    await record('bilal', firstAid, 1, '2023-07-01'); // expires 2024-07-01
    const gaps = await getKarkunCompetenceGaps('bilal');
    expect(gaps.find(cell => cell.competencyId === firstAid)!.status).toBe('expiring');
    vi.setSystemTime(new Date('2024-07-10T10:00:00Z'));
    const later = await getKarkunCompetenceGaps('bilal');
    expect(later.find(cell => cell.competencyId === firstAid)!.status).toBe('expired');
  });

  it('builds the skills matrix for the chosen duties', async () => {
    await record('bilal', crowd, 1, '2024-01-01');
    const matrix = await getKarkunSkillsMatrix({ dutyIds: ['security'] });
    expect(matrix.competencies.map(c => c._id)).toEqual([crowd, firstAid]);
    expect(matrix.rows.map(row => row.personId)).toEqual(['ali', 'bilal']);
    const bilal = matrix.rows.find(row => row.personId === 'bilal')!;
    expect(bilal.cells.map(cell => cell.status)).toEqual(['met', 'missing']);
  });

  it('covers every duty that requires something when none is chosen', async () => {
    const matrix = await getKarkunSkillsMatrix();
    expect(matrix.rows.map(row => row.personId)).toEqual(['ali', 'bilal']);
    const bilal = matrix.rows.find(row => row.personId === 'bilal')!;
    // Medical's level 2 first aid is not bilal's duty: security's level 1 counts.
    expect(bilal.cells.find(cell => cell.competencyId === firstAid)!.requiredLevel).toBe(1);
  });

  it("warns about a duty's unmet mandatory requirements only", async () => {
    await record('bilal', crowd, 1, '2024-01-01');
    const warnings = await getDutyCompetenceWarnings('security', ['ali', 'bilal', 'omar']);
    // First aid is optional on security: only crowd control warns.
    expect(warnings.map(w => w.karkunId)).toEqual(['ali', 'omar']);
    expect(warnings[0].issues).toMatchObject([{ competencyId: crowd, status: 'missing' }]);
    expect(await getDutyCompetenceWarnings('langar', ['ali'])).toEqual([]);
  });

  it('gives a current record a status against the duties, and none to history', async () => {
    const old = await record('ali', crowd, 1, '2023-01-01');
    const current = await record('ali', crowd, 1, '2024-01-01');
    expect(await getKarkunRecordStatus((await KarkunCompetences.findOneAsync(current!._id))!)).toBe('met');
    expect(await getKarkunRecordStatus((await KarkunCompetences.findOneAsync(old!._id))!)).toBeNull();
  });

  it('lists expiring records, optionally for one duty', async () => {
    await record('ali', firstAid, 2, '2023-07-01');
    await record('omar', firstAid, 1, '2023-06-20');
    const all = await searchKarkunExpiringCompetences({ withinDays: 30 });
    expect(all.totalResults).toBe(2);
    const medical = await searchKarkunExpiringCompetences({ withinDays: 30, dutyId: 'medical' });
    expect(medical.data.map(r => r.personId)).toEqual(['ali']);
  });
});
