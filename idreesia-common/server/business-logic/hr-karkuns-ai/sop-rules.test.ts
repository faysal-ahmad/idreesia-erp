import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MongoInternals } from 'meteor/mongo';
import { subDays, subMonths } from 'date-fns';

import { setAiDbForTests } from 'meteor/idreesia-common/server/ai/ai-db';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  AiUsageLogs,
  Duties,
  KarkunDocumentRevisions as HrDocumentRevisions,
  KarkunDocuments as HrDocuments,
  KarkunNcrs as Ncrs,
  KarkunSopFindings as SopFindings,
  KarkunSopRules as SopRules,
  KarkunTrainingCourses as TrainingCourses,
  KarkunTrainingSessions as TrainingSessions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { extractSopRules } from './sop-rule-extraction';
import {
  approveSopRule,
  checkSopRules,
  cleanQueryRule,
  createSopRules,
  deleteSopRule,
  dismissSopFinding,
  markSopRuleReviewed,
  raiseNcrFromSopFinding,
  reopenSopFinding,
  restoreSopRule,
  retireSopRule,
  runNightlySopRuleCheck,
  searchSopFindings,
  testSopRule,
  updateSopRule,
} from './sop-rules';

const ai = vi.hoisted(() => ({
  completeChat: vi.fn(),
  settings: {} as Record<string, unknown>,
}));

vi.mock('meteor/idreesia-common/server/ai/llm-client', async importOriginal => ({
  ...(await importOriginal<object>()),
  isLlmConfigured: () => true,
  completeChat: ai.completeChat,
}));

vi.mock('meteor/idreesia-common/server/business-logic/admin/system-settings', async importOriginal => {
  const actual = await importOriginal<typeof import('meteor/idreesia-common/server/business-logic/admin/system-settings')>();
  return { ...actual, getHrKarkunAiSettings: async () => ({ ...actual.HR_AI_DEFAULTS, ...ai.settings }) };
});

const testDb = () => (MongoInternals as any).defaultRemoteCollectionDriver().mongo.client.db();
const raw = (collection: { rawCollection(): any }) => collection.rawCollection();

const user = { _id: 'u1' };
const ncrAccess = { canSeeRestricted: false };
const now = new Date();

const ncrCheck = (days = 30) => ({
  title: 'NCRs closed within 30 days',
  kind: 'check',
  checkType: 'ncr-closure-time',
  params: { days },
});

const karkun = (_id: string, name: string, parentName: string) => ({
  _id,
  isKarkun: true,
  sharedData: { name, parentName },
  karkunData: { cityLocationId: 'mul' },
});

beforeEach(async () => {
  ai.settings = {};
  ai.completeChat.mockReset();
  await raw(HrDocuments).insertOne({
    _id: 'd1',
    documentNo: 'KR-SOP-001',
    title: 'Corrective actions',
    category: 'sop',
    reviewIntervalMonths: 12,
    status: 'active',
    currentRevisionId: 'r1',
    version: 1,
  });
  await raw(HrDocumentRevisions).insertOne({
    _id: 'r1',
    documentId: 'd1',
    revisionNo: 1,
    status: 'approved',
    englishContent: '## Procedure\nEvery NCR is closed within 30 days.\nLangar karkuns attend food safety training every 12 months.',
  });
  await raw(Duties).insertMany([
    { _id: 'j1', name: 'Langar' },
    { _id: 'm1', name: 'Mehfil', isMehfilDuty: true },
  ]);
  await raw(Ncrs).insertMany([
    { _id: 'n1', ncrNo: 'KNCR-1', title: 'Old one', raisedOn: subDays(now, 45), severity: 'major', status: 'open', isRestricted: false },
    { _id: 'n2', ncrNo: 'KNCR-2', title: 'New one', raisedOn: subDays(now, 5), severity: 'minor', status: 'open', isRestricted: false },
    { _id: 'n3', ncrNo: 'KNCR-3', title: 'Grievance', raisedOn: subDays(now, 60), severity: 'major', status: 'open', isRestricted: true },
    { _id: 'n4', ncrNo: 'KNCR-4', title: 'Closed', raisedOn: subDays(now, 90), severity: 'major', status: 'closed', isRestricted: false },
  ]);
});

afterEach(() => setAiDbForTests(null));

async function approvedRule(values: Record<string, unknown> = ncrCheck()) {
  const [rule] = await createSopRules('d1', [values as any], false, user);
  return approveSopRule(rule._id, rule.version, user);
}

describe('rule values', () => {
  it('accepts a pipeline on a collection SOP rules can read', () => {
    const query = cleanQueryRule('hr-karkun-ncrs', JSON.stringify([{ $match: { status: 'open' } }]));
    expect(query.collection).toBe('hr-karkun-ncrs');
    expect(JSON.parse(query.pipeline)).toEqual([{ $match: { status: 'open' } }]);
  });

  it('refuses HR - Employees data, employment data, banned stages and bad JSON', () => {
    expect(() => cleanQueryRule('hr-salaries', '[]')).toThrow(/can't read hr-salaries/);
    expect(() => cleanQueryRule('hr-ncrs', '[]')).toThrow(/can't read/);
    expect(() => cleanQueryRule('hr-karkun-ncrs', JSON.stringify([{ $out: 'x' }]))).toThrow();
    expect(() => cleanQueryRule('common-people', JSON.stringify([{ $project: { employeeData: 1 } }]))).toThrow();
    expect(() => cleanQueryRule('hr-karkun-ncrs', '{')).toThrow(/not valid JSON/);
    expect(() => cleanQueryRule('hr-karkun-ncrs', '{}')).toThrow(/JSON array/);
  });

  it('checks the parameters of a standard check', async () => {
    await expect(
      createSopRules('d1', [{ title: 'x', kind: 'check', checkType: 'training-refresher', params: { months: 12 } }], false, user)
    ).rejects.toThrow(/training course/);
    await expect(createSopRules('d1', [ncrCheck(0)], false, user)).rejects.toThrow(/from 1 to 3650/);
    await expect(createSopRules('d1', [{ title: 'x', kind: 'check', checkType: 'nope' }], false, user)).rejects.toThrow(
      /standard checks/
    );
    // Employees only: karkuns have no appraisals.
    await expect(
      createSopRules('d1', [{ title: 'x', kind: 'check', checkType: 'probation-without-appraisal', params: { withinDays: 0 } } as any], false, user)
    ).rejects.toThrow(/standard checks/);
    // Mehfil duties are not part of this module.
    await expect(
      createSopRules('d1', [{ title: 'x', kind: 'check', checkType: 'missing-competences', params: { dutyIds: ['m1'] } }], false, user)
    ).rejects.toThrow(/duties was not found/);
  });

  it('only takes rules from an active document with an approved revision', async () => {
    await raw(HrDocuments).updateOne({ _id: 'd1' }, { $set: { currentRevisionId: null } });
    await expect(createSopRules('d1', [ncrCheck()], false, user)).rejects.toThrow(/approved revision/);
  });
});

describe('rule workflow', () => {
  it('adds drafts against the current revision, with only the parameters the check uses', async () => {
    const [rule] = await createSopRules(
      'd1',
      [{ ...ncrCheck(), params: { days: 30, dutyIds: ['j1'], months: 3 } } as any],
      true,
      user
    );
    expect(rule).toMatchObject({
      documentId: 'd1',
      revisionId: 'r1',
      status: 'draft',
      fromAi: true,
      params: { days: 30 },
      openFindingCount: 0,
    });
  });

  it('approves, retires, restores and deletes', async () => {
    const approved = await approvedRule();
    expect(approved).toMatchObject({ status: 'approved', approvedBy: 'u1' });
    await expect(approveSopRule(approved!._id, approved!.version, user)).rejects.toThrow(/Only a draft/);
    await expect(deleteSopRule(approved!._id, user)).rejects.toThrow(/Retire/);
    const retired = await retireSopRule(approved!._id, approved!.version, user);
    expect(retired).toMatchObject({ status: 'retired' });
    expect(retired!.approvedAt).toBeUndefined();
    const restored = await restoreSopRule(retired!._id, retired!.version, user);
    expect(restored).toMatchObject({ status: 'draft' });
    await deleteSopRule(restored!._id, user);
    expect(await SopRules.findOneAsync(restored!._id)).toBeUndefined();
  });

  it('refuses a stale version', async () => {
    const [rule] = await createSopRules('d1', [ncrCheck()], false, user);
    await approveSopRule(rule._id, rule.version, user);
    await expect(retireSopRule(rule._id, rule.version, user)).rejects.toThrow(/changed by someone else/);
  });

  it('sends a changed approved rule back to draft and drops its findings', async () => {
    const rule = await approvedRule();
    await checkSopRules(user);
    expect(await SopFindings.find({ ruleId: rule!._id }).countAsync()).toBe(1);
    const changed = await updateSopRule(rule!._id, (await SopRules.findOneAsync(rule!._id))!.version, ncrCheck(10), user);
    expect(changed).toMatchObject({ status: 'draft', params: { days: 10 } });
    expect(changed!.approvedAt).toBeUndefined();
    expect(await SopFindings.find({ ruleId: rule!._id }).countAsync()).toBe(0);
  });

  it('is reviewed against a newer revision of its SOP', async () => {
    const rule = await approvedRule();
    await expect(markSopRuleReviewed(rule!._id, rule!.version, user)).rejects.toThrow(/already reviewed/);
    await raw(HrDocuments).updateOne({ _id: 'd1' }, { $set: { currentRevisionId: 'r2' } });
    const reviewed = await markSopRuleReviewed(rule!._id, rule!.version, user);
    expect(reviewed).toMatchObject({ revisionId: 'r2', status: 'approved' });
  });
});

describe('checking rules', () => {
  it('the nightly job checks the approved rules', async () => {
    await approvedRule();
    expect(await runNightlySopRuleCheck(user)).toEqual({ rules: 1, findings: 1, failed: 0 });
    expect(await SopFindings.find({}).countAsync()).toBe(1);
  });

  it('finds open NCRs past the limit, leaving out restricted ones, and only checks approved rules', async () => {
    const rule = await approvedRule();
    await createSopRules('d1', [ncrCheck(1)], false, user); // a draft: not checked
    expect(await checkSopRules(user)).toEqual({ rules: 1, findings: 1, failed: 0 });
    const { data, totalResults } = await searchSopFindings({});
    expect(totalResults).toBe(1);
    expect(data[0]).toMatchObject({
      ruleId: rule!._id,
      ruleTitle: 'NCRs closed within 30 days',
      key: 'ncr:n1',
      refType: 'ncr',
      refId: 'n1',
      label: 'KNCR-1: Old one',
      status: 'open',
    });
    expect(data[0].details).toMatch(/Major, open 45 days/);
    expect(await SopRules.findOneAsync(rule!._id)).toMatchObject({ lastFindingCount: 1 });
  });

  it('keeps a finding dismissed and its NCR across runs, and removes what is no longer found', async () => {
    const rule = await approvedRule();
    await checkSopRules(user);
    const [finding] = (await searchSopFindings({})).data;
    await dismissSopFinding(finding._id, 'Agreed exception', user);
    await checkSopRules(user);
    expect(await SopFindings.findOneAsync(finding._id)).toMatchObject({
      status: 'dismissed',
      dismissReason: 'Agreed exception',
    });
    expect((await searchSopFindings({ status: 'dismissed', ruleId: rule!._id })).totalResults).toBe(1);
    await raw(Ncrs).updateOne({ _id: 'n1' }, { $set: { status: 'closed' } });
    await checkSopRules(user);
    expect(await SopFindings.find({}).countAsync()).toBe(0);
  });

  it("finds karkuns on the duty's teams who have not attended a refresher in time", async () => {
    await raw(People).insertMany([karkun('p1', 'Asad', 'Ali'), karkun('p2', 'Bilal', 'Akram'), karkun('p3', 'Chef', 'Saeed')]);
    await raw(Teams).insertMany([
      { _id: 't1', name: 'Langar A', dutyId: 'j1', members: [{ karkunId: 'p1' }, { karkunId: 'p2' }] },
      { _id: 't2', name: 'Mehfil A', dutyId: 'm1', members: [{ karkunId: 'p3' }] },
    ]);
    await raw(TrainingCourses).insertOne({ _id: 'c1', title: 'Food safety' });
    await raw(TrainingSessions).insertOne({
      _id: 's1',
      courseId: 'c1',
      status: 'completed',
      completedAt: subMonths(now, 2),
      attendees: [{ personId: 'p1', attendance: 'present', result: 'pass' }],
    });
    const result = await testSopRule(
      'd1',
      { title: 'Refresher', kind: 'check', checkType: 'training-refresher', params: { courseId: 'c1', months: 12, dutyIds: ['j1'] } },
      user
    );
    expect(result).toEqual({ count: 1, sample: ['Bilal (Akram): No Food safety session in the last 12 months.'] });
    // No duties: every non-mehfil duty, so the mehfil team's karkun is still left out.
    const all = await testSopRule(
      'd1',
      { title: 'Refresher', kind: 'check', checkType: 'training-refresher', params: { courseId: 'c1', months: 12 } },
      user
    );
    expect(all.count).toBe(1);
  });

  it('runs a query rule on the read-only connection and records a failure on the rule', async () => {
    setAiDbForTests(testDb());
    const pipeline = JSON.stringify([
      { $match: { status: 'open', severity: 'major' } },
      { $project: { label: '$ncrNo', details: '$title' } },
    ]);
    const rule = await approvedRule({ title: 'Major NCRs', kind: 'query', collection: 'hr-karkun-ncrs', pipeline });
    expect(await checkSopRules(user)).toMatchObject({ findings: 1, failed: 0 });
    // The restricted NCR is filtered out by the access policy.
    expect((await searchSopFindings({})).data.map(item => item.label)).toEqual(['KNCR-1']);
    expect(await AiUsageLogs.findOneAsync({ feature: 'karkun-sop-rules' })).toMatchObject({ model: 'none', costUsd: 0 });

    setAiDbForTests(null);
    const saved = process.env.AI_MONGO_URL;
    delete process.env.AI_MONGO_URL;
    try {
      expect(await checkSopRules(user)).toMatchObject({ failed: 1 });
      expect((await SopRules.findOneAsync(rule!._id))!.lastError).toMatch(/not configured/);
      // A failed check leaves the findings as they were.
      expect(await SopFindings.find({}).countAsync()).toBe(1);
    } finally {
      if (saved !== undefined) process.env.AI_MONGO_URL = saved;
    }
  });
});

describe('findings', () => {
  it('raises one NCR from an open finding and links it', async () => {
    await approvedRule();
    await checkSopRules(user);
    const [finding] = (await searchSopFindings({})).data;
    const ncr = await raiseNcrFromSopFinding(finding._id, { severity: 'minor' }, ncrAccess, user);
    expect(ncr).toMatchObject({ source: 'sop-check', severity: 'minor', status: 'open' });
    expect(ncr!.title).toBe('NCRs closed within 30 days: KNCR-1: Old one');
    expect(ncr!.ncrNo).toMatch(/^KNCR-/);
    expect(ncr!.description).toMatch(/KR-SOP-001/);
    expect(await SopFindings.findOneAsync(finding._id)).toMatchObject({ ncrId: ncr!._id });
    await expect(raiseNcrFromSopFinding(finding._id, { severity: 'minor' }, ncrAccess, user)).rejects.toThrow(
      /already raised/
    );
  });

  it('dismisses and reopens', async () => {
    await approvedRule();
    await checkSopRules(user);
    const [finding] = (await searchSopFindings({})).data;
    await dismissSopFinding(finding._id, null, user);
    await expect(dismissSopFinding(finding._id, null, user)).rejects.toThrow(/already dismissed/);
    await expect(raiseNcrFromSopFinding(finding._id, { severity: 'minor' }, ncrAccess, user)).rejects.toThrow(
      /Reopen/
    );
    await reopenSopFinding(finding._id, user);
    expect(await SopFindings.findOneAsync(finding._id)).toMatchObject({ status: 'open' });
  });
});

describe('extractSopRules', () => {
  const reply = (rules: unknown[]) => ({
    text: JSON.stringify({ rules }),
    finishReason: 'stop',
    usage: { inputTokens: 1000, outputTokens: 500, reasoningTokens: 0 },
  });

  it('proposes rules from the approved text, checks each and tries the valid ones', async () => {
    ai.completeChat.mockResolvedValue(
      reply([
        { title: 'NCRs closed in 30 days', clause: 'Every NCR is closed within 30 days.', kind: 'check', checkType: 'ncr-closure-time', params: { days: 30 } },
        { title: 'Salaries', kind: 'query', collection: 'hr-salaries', pipeline: [{ $match: {} }] },
      ])
    );
    const { proposals, warning } = await extractSopRules('d1', user);
    expect(warning).toBeNull();
    expect(proposals[0]).toMatchObject({ title: 'NCRs closed in 30 days', error: null, testCount: 1 });
    expect(proposals[1].error).toMatch(/can't read hr-salaries/);
    expect(proposals[1].testCount).toBeNull();
    // Nothing is saved, and the call is metered as the SOP rules feature.
    expect(await SopRules.find({}).countAsync()).toBe(0);
    const [{ messages, model }] = ai.completeChat.mock.calls[0];
    expect(model).toBeTruthy();
    expect(messages[0].content).toContain('ncr-closure-time');
    expect(messages[0].content).toContain('j1: Langar');
    expect(messages[0].content).not.toContain('m1: Mehfil');
    expect(messages[1].content).toContain('Every NCR is closed within 30 days.');
    expect(await AiUsageLogs.findOneAsync({ feature: 'karkun-sop-rules', model: { $ne: 'none' } })).toMatchObject({
      succeeded: true,
    });
  });

  it('needs approved text', async () => {
    await raw(HrDocumentRevisions).updateOne({ _id: 'r1' }, { $unset: { englishContent: '' } });
    await expect(extractSopRules('d1', user)).rejects.toThrow(/no English text/);
    expect(ai.completeChat).not.toHaveBeenCalled();
  });
});
