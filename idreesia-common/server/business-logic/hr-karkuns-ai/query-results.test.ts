import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MongoInternals } from 'meteor/mongo';

import { Permissions } from 'meteor/idreesia-common/constants';
import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import { setAiDbForTests } from 'meteor/idreesia-common/server/ai/ai-db';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import {
  AiUsageLogs,
  KarkunAiConversations,
  KarkunAiQueryResults,
} from 'meteor/idreesia-common/server/collections/hr';

import { getOwnQueryResult, rerunQueryResult } from './query-results';
import { parseKarkunView, parseView } from './views';

const ai = vi.hoisted(() => ({ settings: {} }));

vi.mock('meteor/idreesia-common/server/business-logic/admin/system-settings', async importOriginal => {
  const actual = await importOriginal<typeof import('meteor/idreesia-common/server/business-logic/admin/system-settings')>();
  return { ...actual, getHrKarkunAiSettings: async () => ({ ...actual.HR_AI_DEFAULTS, ...ai.settings }) };
});

const testDb = () => (MongoInternals as any).defaultRemoteCollectionDriver().mongo.client.db();

const qmsUser = { _id: 'u1', permissions: [Permissions.HR_VIEW_KARKUNS, Permissions.HR_KARKUNS_VIEW_QMS] };
const otherUser = { _id: 'u2', permissions: qmsUser.permissions };
const pipeline = JSON.stringify([{ $project: { ncrNo: 1, isRestricted: 1 } }]);

beforeEach(async () => {
  ai.settings = {};
  const db = testDb();
  setAiDbForTests(db);
  await OrgLocations.insertAsync({ _id: 'pk', name: 'Pakistan', type: OrgLocationTypes.COUNTRY, allParentIds: [] } as any);
  await OrgLocations.insertAsync({ _id: 'mul', name: 'Multan', type: OrgLocationTypes.CITY, allParentIds: ['pk'] } as any);
  await db.collection('hr-karkun-ncrs').insertMany([
    { _id: 'n1', ncrNo: 'KNCR-1', isRestricted: false },
    { _id: 'n2', ncrNo: 'KNCR-2', isRestricted: true },
  ]);
  // A conversation in which the assistant ran the query, result r1 (since expired).
  await KarkunAiConversations.insertAsync({
    _id: 'c1',
    userId: 'u1',
    title: 'NCRs',
    messages: [
      {
        role: 'assistant',
        content: 'Here they are.',
        createdAt: new Date(),
        queries: [{ collection: 'hr-karkun-ncrs', pipeline, rowCount: 1, resultId: 'r1' }],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
});

afterEach(() => setAiDbForTests(null));

describe('stored results', () => {
  it('runs an expired result again under the same id, through the access policy', async () => {
    expect(await getOwnQueryResult('r1', qmsUser)).toBeNull();
    const result = await rerunQueryResult('r1', qmsUser);
    expect(result).toMatchObject({ _id: 'r1', userId: 'u1', collection: 'hr-karkun-ncrs', rowCount: 1, truncated: false });
    // The restricted NCR is not in the stored rows.
    expect(JSON.parse(result.rows)).toEqual([{ _id: 'n1', ncrNo: 'KNCR-1', isRestricted: false }]);
    expect((await getOwnQueryResult('r1', qmsUser))!.rowCount).toBe(1);
    // Logged as a karkun data query, at no cost.
    expect(await AiUsageLogs.findOneAsync({ feature: 'karkun-queries' })).toMatchObject({ costUsd: 0, succeeded: true });
  });

  it('keeps results to their owner, and expires them after 24 hours', async () => {
    await rerunQueryResult('r1', qmsUser);
    expect(await getOwnQueryResult('r1', otherUser)).toBeNull();
    await expect(rerunQueryResult('r1', otherUser)).rejects.toThrow(/not found/);
    await KarkunAiQueryResults.updateAsync('r1', { $set: { createdAt: new Date(Date.now() - 25 * 3600 * 1000) } });
    expect(await getOwnQueryResult('r1', qmsUser)).toBeNull();
  });
});

describe('parseView', () => {
  const results = new Set(['r1']);

  it('accepts a table of known fields of a result from this answer', () => {
    expect(
      parseView('show_table', { resultId: 'r1', title: 'NCRs', columns: [{ field: 'ncrNo', label: 'NCR' }, { field: 'x y' }] }, results)
    ).toEqual({ type: 'table', resultId: 'r1', title: 'NCRs', columns: [{ field: 'ncrNo', label: 'NCR' }] });
    expect(parseView('show_stats', { resultId: 'r1', stats: [{ field: 'total' }] }, results)).toEqual({
      type: 'stats',
      resultId: 'r1',
      stats: [{ field: 'total', label: 'total' }],
    });
  });

  it('refuses unknown results and empty columns', () => {
    expect(parseView('show_table', { resultId: 'other', columns: [{ field: 'a', label: 'A' }] }, results)).toMatch(/^Error/);
    expect(parseView('show_table', { resultId: 'r1', columns: [] }, results)).toMatch(/^Error/);
  });
});

describe('parseKarkunView', () => {
  const access = { cityLocationId: 'mul' };

  beforeEach(async () => {
    await testDb().collection('common-people').insertMany([
      { _id: 'k1', isKarkun: true, sharedData: { name: 'A' }, karkunData: { cityLocationId: 'mul' } },
      { _id: 'k2', isKarkun: true, sharedData: { name: 'B' }, karkunData: { cityLocationId: 'lhr' } },
      { _id: 'e1', isEmployee: true, sharedData: { name: 'C' } },
    ]);
  });

  it('shows current Multan karkuns only', async () => {
    expect(await parseKarkunView({ personIds: ['k1', 'k1'], title: ' Team ' }, access)).toEqual({
      type: 'karkun',
      personIds: ['k1'],
      title: 'Team',
    });
    expect(await parseKarkunView({ personIds: ['k1', 'k2', 'e1'] }, access)).toMatch(/^Error: not karkuns: k2, e1/);
    expect(await parseKarkunView({ personIds: ['k1'] }, { cityLocationId: null })).toMatch(/^Error: not karkuns: k1/);
    expect(await parseKarkunView({ personIds: [] }, access)).toMatch(/^Error/);
    expect(await parseKarkunView({ personIds: ['1', '2', '3', '4', '5', '6', '7'] }, access)).toMatch(/at most 6/);
  });
});
