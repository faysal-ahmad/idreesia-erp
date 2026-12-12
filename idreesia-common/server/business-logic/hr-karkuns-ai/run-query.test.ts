import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MongoInternals } from 'meteor/mongo';

import { Permissions } from 'meteor/idreesia-common/constants';
import { setAiDbForTests } from 'meteor/idreesia-common/server/ai/ai-db';

import { type AiAccess, resolveAiPermissions } from './access-policy';
import { runAiQuery } from './run-query';

const limits = { timeoutMs: 5000, rowLimit: 100, maxConcurrent: 2 };
const accessOf = (user: Parameters<typeof resolveAiPermissions>[0]): AiAccess => ({
  permissions: resolveAiPermissions(user),
  cityLocationId: 'mul',
});
const qmsUser = accessOf({ permissions: [Permissions.HR_VIEW_KARKUNS, Permissions.HR_KARKUNS_VIEW_QMS] });

const testDb = () => (MongoInternals as any).defaultRemoteCollectionDriver().mongo.client.db();

beforeEach(async () => {
  const db = testDb();
  setAiDbForTests(db);
  await db.collection('common-people').insertMany([
    {
      _id: 'p1',
      isKarkun: true,
      isEmployee: true,
      sharedData: { name: 'Karkun One', cnicNumber: '35202-1' },
      karkunData: { cityLocationId: 'mul', cityId: 'c1', cardBarcodeId: 'B1' },
      employeeData: { jobId: 'j1', salary: 30000 },
    },
    { _id: 'p2', isKarkun: true, sharedData: { name: 'Other City' }, karkunData: { cityLocationId: 'lhr' } },
    { _id: 'p3', isKarkun: true, deletedAt: new Date(), sharedData: { name: 'Deleted' }, karkunData: { cityLocationId: 'mul' } },
    { _id: 'p4', isEmployee: true, sharedData: { name: 'Employee Only' } },
  ]);
  await db.collection('hr-karkun-ncrs').insertMany([
    { _id: 'n1', ncrNo: 'KNCR-1', personId: 'p1', isRestricted: false, raisedOn: new Date('2026-11-01') },
    { _id: 'n2', ncrNo: 'KNCR-2', personId: 'p1', isRestricted: true, raisedOn: new Date('2026-11-15') },
  ]);
});

afterEach(() => setAiDbForTests(null));

const rowsOf = (text: string) => JSON.parse(text);

describe('runAiQuery', () => {
  it('returns current Multan karkuns only, without identifiers or employment data', async () => {
    const result = await runAiQuery(qmsUser, { collection: 'common-people', pipeline: [] }, limits);
    expect(rowsOf(result.text)).toEqual([
      {
        _id: 'p1',
        isKarkun: true,
        isEmployee: true,
        sharedData: { name: 'Karkun One' },
        karkunData: { cityLocationId: 'mul', cityId: 'c1' },
      },
    ]);
  });

  it('never returns a restricted NCR, even through a $lookup', async () => {
    const direct = await runAiQuery(qmsUser, { collection: 'hr-karkun-ncrs', pipeline: [] }, limits);
    expect(rowsOf(direct.text).map((n: { ncrNo: string }) => n.ncrNo)).toEqual(['KNCR-1']);

    const joined = await runAiQuery(
      qmsUser,
      {
        collection: 'common-people',
        pipeline: [
          { $lookup: { from: 'hr-karkun-ncrs', localField: '_id', foreignField: 'personId', as: 'ncrs' } },
          { $project: { n: { $size: '$ncrs' } } },
        ],
      },
      limits
    );
    expect(rowsOf(joined.text)).toEqual([{ _id: 'p1', n: 1 }]);
  });

  it('reads Extended JSON dates the model writes', async () => {
    const result = await runAiQuery(
      qmsUser,
      {
        collection: 'hr-karkun-ncrs',
        pipeline: [{ $match: { raisedOn: { $gte: { $date: '2026-10-01T00:00:00Z' } } } }, { $count: 'n' }],
      },
      limits
    );
    expect(rowsOf(result.text)).toEqual([{ n: 1 }]);
  });

  it('applies the row limit', async () => {
    const result = await runAiQuery(
      accessOf({ isSuperAdmin: true }),
      { collection: 'hr-karkun-ncrs', pipeline: [] },
      { ...limits, rowLimit: 1 }
    );
    expect(result.rowCount).toBe(1);
  });

  it('turns a database error into a message the model can act on', async () => {
    await expect(
      runAiQuery(qmsUser, { collection: 'hr-karkun-ncrs', pipeline: [{ $notAStage: {} }] }, limits)
    ).rejects.toThrow(/The query failed/);
  });
});
