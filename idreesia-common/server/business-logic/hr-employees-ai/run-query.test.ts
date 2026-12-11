import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MongoInternals } from 'meteor/mongo';

import { Permissions } from 'meteor/idreesia-common/constants';
import { setAiDbForTests } from 'meteor/idreesia-common/server/ai/ai-db';

import { resolveAiAccess } from './access-policy';
import { runAiQuery } from './run-query';

const limits = { timeoutMs: 5000, rowLimit: 100, maxConcurrent: 2 };
const qmsUser = resolveAiAccess({ permissions: [Permissions.HR_VIEW_EMPLOYEES, Permissions.HR_VIEW_QMS] });

const testDb = () => (MongoInternals as any).defaultRemoteCollectionDriver().mongo.client.db();

beforeEach(async () => {
  const db = testDb();
  setAiDbForTests(db);
  await db.collection('common-people').insertMany([
    {
      _id: 'p1',
      isEmployee: true,
      sharedData: { name: 'Employee One', cnicNumber: '35202-1' },
      employeeData: { jobId: 'j1', salary: 30000 },
    },
    { _id: 'p2', isEmployee: false, isVisitor: true, sharedData: { name: 'A Visitor' } },
  ]);
  await db.collection('hr-ncrs').insertMany([
    { _id: 'n1', ncrNo: 'NCR-1', personId: 'p1', isRestricted: false, raisedOn: new Date('2026-11-01') },
    { _id: 'n2', ncrNo: 'NCR-2', personId: 'p1', isRestricted: true, raisedOn: new Date('2026-11-15') },
  ]);
});

afterEach(() => setAiDbForTests(null));

const rowsOf = (text: string) => JSON.parse(text);

describe('runAiQuery', () => {
  it('returns employees only, without identifiers or pay', async () => {
    const result = await runAiQuery(qmsUser, { collection: 'common-people', pipeline: [] }, limits);
    expect(rowsOf(result.text)).toEqual([
      { _id: 'p1', isEmployee: true, sharedData: { name: 'Employee One' }, employeeData: { jobId: 'j1' } },
    ]);
  });

  it('never returns a restricted NCR, even through a $lookup', async () => {
    const direct = await runAiQuery(qmsUser, { collection: 'hr-ncrs', pipeline: [] }, limits);
    expect(rowsOf(direct.text).map((n: { ncrNo: string }) => n.ncrNo)).toEqual(['NCR-1']);

    const joined = await runAiQuery(
      qmsUser,
      {
        collection: 'common-people',
        pipeline: [
          { $lookup: { from: 'hr-ncrs', localField: '_id', foreignField: 'personId', as: 'ncrs' } },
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
        collection: 'hr-ncrs',
        pipeline: [{ $match: { raisedOn: { $gte: { $date: '2026-10-01T00:00:00Z' } } } }, { $count: 'n' }],
      },
      limits
    );
    expect(rowsOf(result.text)).toEqual([{ n: 1 }]);
  });

  it('applies the row limit', async () => {
    const result = await runAiQuery(
      resolveAiAccess({ isSuperAdmin: true }),
      { collection: 'hr-ncrs', pipeline: [] },
      { ...limits, rowLimit: 1 }
    );
    expect(result.rowCount).toBe(1);
  });

  it('turns a database error into a message the model can act on', async () => {
    await expect(
      runAiQuery(qmsUser, { collection: 'hr-ncrs', pipeline: [{ $notAStage: {} }] }, limits)
    ).rejects.toThrow(/The query failed/);
  });
});
