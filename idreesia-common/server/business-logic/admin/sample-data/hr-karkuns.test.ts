import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunAuditChecklists,
  KarkunAudits,
  KarkunCompetences,
  KarkunCompetencies,
  KarkunDocumentAcknowledgements,
  KarkunDocumentRevisions,
  KarkunDocuments,
  KarkunInductions,
  KarkunInductionTemplates,
  KarkunNcrs,
  KarkunSopRules,
  KarkunTrainingCourses,
  KarkunTrainingSessions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { addHrKarkunsBaseData, HR_KARKUNS_BASE_OPTIONS } from './hr-karkuns-base';
import {
  addHrKarkunsTransactionalData,
  HR_KARKUNS_TRANSACTIONAL_OPTIONS,
} from './hr-karkuns-transactional';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

// Face recognition needs native OpenCV, which the people code pulls in.
vi.mock('meteor/idreesia-common/server/business-logic/common/compute-image-vector-data', () => ({
  computeVectorFromImageBuffer: vi.fn(),
}));

// Photos: sharp is only installed for the web app, and the stock photos are
// Meteor assets; both are faked, so a photo just passes through.
vi.mock('sharp', () => {
  const sharp = () => {
    const pipeline = {
      rotate: () => pipeline,
      resize: () => pipeline,
      jpeg: () => pipeline,
      toBuffer: async () => Buffer.from('jpeg'),
    };
    return pipeline;
  };
  return { default: sharp };
});
vi.mock('./sample-image-assets', () => ({
  loadSampleImageAssets: async () => ({
    faces: ['ZmFjZS0x', 'ZmFjZS0y'],
    items: { 'basmati rice': 'cmljZQ==', 'a4 paper': 'cGFwZXI=' },
  }),
}));

const user = { _id: 'sa1' };
const TODAY = '2026-06-15';
const FROM = '2026-06-01';
const TO = '2026-06-14';

type Doc = Record<string, unknown>;
const raw = (collection: { rawCollection(): { insertOne(d: unknown): Promise<unknown> } }, doc: Doc) =>
  collection.rawCollection().insertOne(doc);

const seedLocations = async () => {
  await raw(OrgLocations, { _id: 'pakistan', name: 'Pakistan', type: 'country' });
  await raw(OrgLocations, {
    _id: 'multan',
    name: 'Multan',
    type: 'city',
    parentId: 'pakistan',
    allParentIds: ['pakistan'],
  });
  await raw(OrgLocations, { _id: 'm1', name: 'Mehfil 1', type: 'mehfil', parentId: 'multan' });
};

const count = (collection: { find(selector?: unknown): { countAsync(): Promise<number> } }, selector = {}) =>
  collection.find(selector).countAsync();

const countOf = (result: { summary: Array<{ label: string; count: number }> }, label: string) =>
  result.summary.find(row => row.label === label)?.count ?? 0;

const runBase = () =>
  addHrKarkunsBaseData({ include: [...HR_KARKUNS_BASE_OPTIONS], karkunCount: 60 }, user, { seed: 7 });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  // Noon in Karachi.
  vi.setSystemTime(new Date(`${TODAY}T07:00:00Z`));
  await seedLocations();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('production guard', () => {
  it('refuses both generators in production', async () => {
    vi.stubEnv('ENVIRONMENT', 'production');
    await expect(runBase()).rejects.toThrow(/production/);
    await expect(
      addHrKarkunsTransactionalData(
        { fromDate: FROM, toDate: TO, include: [...HR_KARKUNS_TRANSACTIONAL_OPTIONS] },
        user,
        { seed: 1, today: TODAY }
      )
    ).rejects.toThrow(/production/);
    expect(await count(People)).toBe(0);
  });
});

describe('addHrKarkunsBaseData', () => {
  it('creates karkuns of Multan, duties, teams with members and the quality setup', async () => {
    const result = await runBase();

    const karkuns = (await People.find({ isKarkun: true }).fetchAsync()) as unknown as Array<{
      karkunData: { cityLocationId: string; mehfilLocationId?: string };
      sharedData: { cnicNumber: string; contactNumber1: string };
    }>;
    expect(karkuns).toHaveLength(60);
    expect(karkuns.every(k => k.karkunData.cityLocationId === 'multan')).toBe(true);
    expect(karkuns.some(k => k.karkunData.mehfilLocationId === 'm1')).toBe(true);
    expect(new Set(karkuns.map(k => k.sharedData.cnicNumber)).size).toBe(60);
    expect(countOf(result, 'Karkuns')).toBe(60);
    expect(countOf(result, 'Karkun photos')).toBe(60);
    expect(
      (await People.find({ 'sharedData.imageKey': { $exists: true } }).countAsync())
    ).toBe(60);

    expect(await count(Duties)).toBe(6);
    expect(await count(DutyShifts)).toBe(13);
    expect(await count(DutyLocations)).toBe(10);

    const teams = (await Teams.find({}).fetchAsync()) as unknown as Array<{
      members: Array<{ karkunId: string; daysOfWeek: string[]; isCoordinator?: boolean }>;
    }>;
    expect(teams).toHaveLength(22);
    expect(teams.every(team => team.members.length >= 4)).toBe(true);
    expect(teams.every(team => team.members.some(member => member.isCoordinator))).toBe(true);
    const dayPatterns = new Set(teams.flatMap(team => team.members.map(m => m.daysOfWeek.join(','))));
    expect(dayPatterns.size).toBeGreaterThan(2);
    // Assignments started about six months back, so history can be locked.
    const assignments = (await DutyTeamAssignments.find({}).fetchAsync()) as unknown as Array<{ startDate: string }>;
    expect(assignments).toHaveLength(22);
    expect(assignments.every(row => row.startDate < '2026-01-01')).toBe(true);
    // No duty days were locked by the base run.
    expect(await count(DutyDayAttendances)).toBe(0);

    expect(await count(KarkunCompetencies)).toBe(8);
    expect(await count(Duties, { 'requirements.0': { $exists: true } })).toBe(6);
    expect(await count(KarkunTrainingCourses)).toBe(7);
    expect(await count(KarkunInductionTemplates)).toBe(3);
    expect(await count(KarkunAuditChecklists)).toBe(2);

    expect(await count(KarkunDocuments)).toBe(8);
    expect(await count(KarkunDocuments, { status: 'obsolete' })).toBe(1);
    const statuses = new Set(
      ((await KarkunDocumentRevisions.find({}).fetchAsync()) as unknown as Array<{ status: string }>).map(r => r.status)
    );
    expect([...statuses].sort()).toEqual(['approved', 'draft', 'submitted', 'superseded', 'withdrawn']);
    expect(await count(KarkunDocumentRevisions, { returnReason: { $exists: true } })).toBe(1);
    // Backdated, not stamped with the run's time.
    const firstDoc = (await KarkunDocuments.findOneAsync({ documentNo: 'KD-SOP-001' })) as unknown as {
      createdAt: Date;
    };
    expect(firstDoc.createdAt.getTime()).toBeLessThan(new Date('2026-02-01').getTime());

    expect(await count(KarkunSopRules)).toBe(7);
    expect(await count(KarkunSopRules, { status: 'approved' })).toBe(5);
    expect(result.messages).toEqual([]);
  });

  it('creates nothing for options that were not selected', async () => {
    const result = await addHrKarkunsBaseData({ include: ['DUTIES'] }, user, { seed: 3 });
    expect(countOf(result, 'Duties')).toBe(6);
    expect(await count(People)).toBe(0);
    expect(await count(Teams)).toBe(0);
    expect(await count(KarkunCompetencies)).toBe(0);
    expect(await count(KarkunDocuments)).toBe(0);
    expect(await count(KarkunSopRules)).toBe(0);
  });

  it('skips parts whose prerequisites are missing, with messages', async () => {
    const result = await addHrKarkunsBaseData({ include: ['TEAMS', 'SOP_RULES'] }, user, { seed: 3 });
    expect(await count(Teams)).toBe(0);
    expect(result.messages.join(' ')).toMatch(/generate Duties/);
    expect(result.messages.join(' ')).toMatch(/generate Documents/);
  });
});

describe('addHrKarkunsTransactionalData', () => {
  it('reports missing base data instead of throwing', async () => {
    const result = await addHrKarkunsTransactionalData(
      { fromDate: FROM, toDate: TO, include: [...HR_KARKUNS_TRANSACTIONAL_OPTIONS] },
      user,
      { seed: 1, today: TODAY }
    );
    expect(result.messages.length).toBeGreaterThanOrEqual(HR_KARKUNS_TRANSACTIONAL_OPTIONS.length);
    expect(await count(DutyDayAttendances)).toBe(0);
    expect(await count(KarkunNcrs)).toBe(0);
  });

  it('rejects a range that ends after today', async () => {
    await expect(
      addHrKarkunsTransactionalData({ fromDate: FROM, toDate: '2026-06-20', include: ['NCRS'] }, user, {
        today: TODAY,
      })
    ).rejects.toThrow(/today or earlier/);
  });

  it('creates attendance and quality records over a range, and re-running attendance adds no days', async () => {
    await runBase();
    const result = await addHrKarkunsTransactionalData(
      { fromDate: FROM, toDate: TO, include: [...HR_KARKUNS_TRANSACTIONAL_OPTIONS] },
      user,
      { seed: 11, today: TODAY }
    );

    // Duty days: one per covered shift per day, marked.
    const days = (await DutyDayAttendances.find({}).fetchAsync()) as unknown as Array<{
      date: string;
      karkuns: Array<{ attendance?: string; checkInAt?: Date }>;
    }>;
    expect(days).toHaveLength(22 * 14);
    expect(days.every(day => day.date >= FROM && day.date <= TO)).toBe(true);
    const marks = days.flatMap(day => day.karkuns.map(k => k.attendance));
    expect(marks.length).toBeGreaterThan(0);
    expect(marks.every(Boolean)).toBe(true);
    expect(new Set(marks)).toEqual(new Set(['present', 'late', 'absent']));
    expect(marks.filter(m => m === 'present').length).toBeGreaterThan(marks.length / 2);
    expect(countOf(result, 'Attendance marks')).toBe(marks.length);

    // Training
    const sessions = (await KarkunTrainingSessions.find({}).fetchAsync()) as unknown as Array<{
      status: string;
      scheduledOn: Date;
    }>;
    expect(new Set(sessions.map(s => s.status))).toEqual(new Set(['completed', 'cancelled', 'planned']));
    expect(
      sessions.filter(s => s.status === 'planned').every(s => s.scheduledOn > new Date(`${TO}T23:59:59+05:00`))
    ).toBe(true);

    // Competences, some verified.
    expect(await count(KarkunCompetences)).toBeGreaterThan(8);
    expect(await count(KarkunCompetences, { verifiedAt: { $exists: true } })).toBeGreaterThan(0);

    // NCRs in every status.
    const ncrStatuses = new Set(
      ((await KarkunNcrs.find({}).fetchAsync()) as unknown as Array<{ status: string }>).map(n => n.status)
    );
    for (const status of ['open', 'investigating', 'action-planned', 'implemented', 'verified', 'closed', 'cancelled']) {
      expect(ncrStatuses).toContain(status);
    }
    expect(await count(KarkunNcrs, { source: 'audit' })).toBe(1);
    const closed = (await KarkunNcrs.findOneAsync({ status: 'closed' })) as unknown as { createdAt: Date; closedAt: Date };
    expect(closed.createdAt.getTime()).toBeLessThan(new Date(`${TODAY}T00:00:00+05:00`).getTime());

    // Audits
    const auditStatuses = new Set(
      ((await KarkunAudits.find({}).fetchAsync()) as unknown as Array<{ status: string }>).map(a => a.status)
    );
    expect(auditStatuses).toEqual(new Set(['completed', 'in-progress', 'planned']));

    // Inductions and acknowledgements
    const inductionStatuses = new Set(
      ((await KarkunInductions.find({}).fetchAsync()) as unknown as Array<{ status: string }>).map(i => i.status)
    );
    expect(inductionStatuses).toContain('cancelled');
    expect(inductionStatuses).toContain('completed');
    expect(await count(KarkunDocumentAcknowledgements)).toBeGreaterThan(0);

    expect(countOf(result, 'SOP rules checked')).toBe(5);

    // Again over the same range: no new days and no new marks.
    const again = await addHrKarkunsTransactionalData(
      { fromDate: FROM, toDate: TO, include: ['DUTY_ATTENDANCE'] },
      user,
      { seed: 12, today: TODAY }
    );
    expect(await count(DutyDayAttendances)).toBe(22 * 14);
    expect(countOf(again, 'Duty days locked')).toBe(0);
    expect(countOf(again, 'Attendance marks')).toBe(0);
    expect(await count(KarkunNcrs)).toBeGreaterThan(0);
  });
});
