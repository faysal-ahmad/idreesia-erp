import { Random } from 'meteor/random';
import { BSON, type AnyBulkWriteOperation } from 'mongodb';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { KarkunDocumentStatus, KarkunNcrSource } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KarkunSopFindingRefType as SopFindingRefType,
  KarkunSopFindingStatus as SopFindingStatus,
  KarkunSopRuleKind as SopRuleKind,
  KarkunSopRuleStatus as SopRuleStatus,
  MAX_KARKUN_SOP_FINDINGS_PER_RULE as MAX_SOP_FINDINGS_PER_RULE,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import { getHrKarkunAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import { isAiDbConfigured } from 'meteor/idreesia-common/server/ai/ai-db';
import { emptyLlmUsage } from 'meteor/idreesia-common/server/ai/llm-client';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  KarkunDocuments,
  KarkunSopFindings as SopFindings,
  KarkunSopRules as SopRules,
  type KarkunSopFindingDocument as SopFindingDocument,
  type KarkunSopRuleDocument as SopRuleDocument,
  type KarkunSopRuleParams as SopRuleParams,
} from 'meteor/idreesia-common/server/collections/hr';
import { HrKarkunAiFeature } from 'meteor/idreesia-common/constants/hr/karkun-ai';

import { createAuditLog } from '../common/audit-logs';
import { createKarkunNcr, type KarkunNcrAccess } from '../hr-karkuns/karkun-ncrs';
import { SOP_RULE_PERMISSIONS, canReadCollection, securePipeline, sopRuleAccess, type AiAccess } from './access-policy';
import { aiError } from './errors';
import { runAiQuery } from './run-query';
import { cleanCheckParams, runSopCheck, type SopViolation } from './sop-checks';
import { logAiUsage } from './usage';

/*
 * Karkun SOP compliance rules (copied from the HR - Employees rules, never
 * shared). A rule comes from an approved karkun SOP (proposed by the AI or
 * written by hand), is approved by a person, and is then checked every night
 * with no AI involved: a standard check from the catalogue, or a query whose
 * rows are the findings. Queries run with sopRuleAccess() (what any karkun QMS
 * user may see), because every karkun QMS user sees the findings.
 *
 * draft → approved → retired (and back to draft). Changing an approved rule
 * sends it back to draft. A rule whose SOP has a newer approved revision
 * needs review (it keeps running until someone marks it reviewed).
 */

export interface RuleUser {
  _id: string;
}

export interface SopRuleValues {
  title: string;
  clause?: string | null;
  description?: string | null;
  kind: string;
  checkType?: string | null;
  params?: SopRuleParams | null;
  collection?: string | null;
  pipeline?: string | null;
}

const MAX_RULES_PER_CALL = 20;
const MAX_PIPELINE_LENGTH = 20_000;

const audit = (
  entityType: string,
  _id: string,
  operationType: string,
  user: RuleUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

function optionalText(value: string | null | undefined, label: string, max: number) {
  const text = (value ?? '').trim();
  if (text.length > max) {
    throw aiError(`${label} can be at most ${max.toLocaleString('en')} characters.`, 'BAD_USER_INPUT');
  }
  return text || null;
}

/** For checking a pipeline only: the people filter's city doesn't matter there. */
const SOP_RULE_CHECK_ACCESS: AiAccess = { permissions: SOP_RULE_PERMISSIONS, cityLocationId: null };

/** A query rule's pipeline: valid JSON, readable by SOP rules, and safe to run. */
export function cleanQueryRule(collection: string | null | undefined, pipeline: string | null | undefined) {
  const name = (collection ?? '').trim();
  if (!name) throw aiError('Choose the collection the query reads.', 'BAD_USER_INPUT');
  if (!canReadCollection(SOP_RULE_CHECK_ACCESS, name)) {
    throw aiError(
      `SOP rules can't read ${name}. They see what every karkun QMS user may see: no restricted NCRs.`,
      'BAD_USER_INPUT'
    );
  }
  const text = (pipeline ?? '').trim();
  if (text.length > MAX_PIPELINE_LENGTH) throw aiError('The pipeline is too long.', 'BAD_USER_INPUT');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw aiError('The pipeline is not valid JSON.', 'BAD_USER_INPUT');
  }
  if (!Array.isArray(parsed)) throw aiError('The pipeline must be a JSON array of stages.', 'BAD_USER_INPUT');
  let stages: unknown;
  try {
    stages = BSON.EJSON.deserialize(parsed as unknown as BSON.Document, { relaxed: true });
  } catch (error) {
    throw aiError(`The pipeline is not valid Extended JSON: ${(error as Error).message}`, 'BAD_USER_INPUT');
  }
  // Throws with a message that says what is not allowed.
  securePipeline(SOP_RULE_CHECK_ACCESS, name, stages, 1);
  return { collection: name, pipeline: JSON.stringify(parsed, null, 2) };
}

/** A rule's values, checked, with only the fields its kind uses. */
export async function cleanRuleValues(values: SopRuleValues, documentId: string) {
  const title = (values.title ?? '').trim().replace(/\s+/g, ' ');
  if (!title) throw aiError('Give the rule a title.', 'BAD_USER_INPUT');
  if (title.length > 200) throw aiError('The title can be at most 200 characters.', 'BAD_USER_INPUT');
  const common = {
    title,
    clause: optionalText(values.clause, 'The SOP text', 2000),
    description: optionalText(values.description, 'The description', 2000),
  };
  if (values.kind === SopRuleKind.CHECK) {
    const { checkType, params } = await cleanCheckParams(values.checkType, values.params, documentId);
    return { ...common, kind: SopRuleKind.CHECK, checkType, params, collection: null, pipeline: null };
  }
  if (values.kind === SopRuleKind.QUERY) {
    const query = cleanQueryRule(values.collection, values.pipeline);
    return { ...common, kind: SopRuleKind.QUERY, checkType: null, params: null, ...query };
  }
  throw aiError('Choose how the rule is checked.', 'BAD_USER_INPUT');
}

// Splits values into $set and $unset, so empty optional fields are removed.
function setAndUnset(values: Record<string, unknown>) {
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, ''> = {};
  Object.entries(values).forEach(([key, value]) => {
    if (value === null || value === undefined) $unset[key] = '';
    else $set[key] = value;
  });
  return { $set, $unset };
}

async function requireApprovedDocument(documentId: string) {
  const document = await KarkunDocuments.findOneAsync(documentId);
  if (!document) throw aiError('That document was not found.', 'NOT_FOUND');
  if (document.status !== KarkunDocumentStatus.ACTIVE || !document.currentRevisionId) {
    throw aiError('Rules can only come from an active document with an approved revision.', 'BAD_USER_INPUT');
  }
  return document as typeof document & { currentRevisionId: string };
}

async function requireRule(_id: string, version?: number) {
  const rule = await SopRules.findOneAsync(_id);
  if (!rule) throw aiError('That rule was not found.', 'NOT_FOUND');
  if (version !== undefined && rule.version !== version) {
    throw aiError('This rule was changed by someone else. Reload and try again.', 'BAD_USER_INPUT');
  }
  return rule;
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

/** Each rule with how many open findings it has. */
async function withOpenFindingCounts(rules: SopRuleDocument[]) {
  if (!rules.length) return [];
  const counts = (await SopFindings.rawCollection()
    .aggregate([
      { $match: { ruleId: { $in: rules.map(rule => rule._id) }, status: SopFindingStatus.OPEN } },
      { $group: { _id: '$ruleId', count: { $sum: 1 } } },
    ])
    .toArray()) as unknown as Array<{ _id: string; count: number }>;
  const byRule = new Map(counts.map(item => [item._id, item.count]));
  return rules.map(rule => ({ ...rule, openFindingCount: byRule.get(rule._id) ?? 0 }));
}

/** Rules of one document, or of every document; retired ones only when asked for. */
export async function listSopRules(filter: { documentId?: string | null; status?: string | null }) {
  const rules = await SopRules.find(
    {
      ...(filter.documentId ? { documentId: filter.documentId } : {}),
      status: filter.status ? filter.status : { $ne: SopRuleStatus.RETIRED },
    },
    { sort: { documentId: 1, createdAt: 1 } }
  ).fetchAsync();
  return withOpenFindingCounts(rules);
}

export async function getSopRule(_id: string) {
  const rule = await SopRules.findOneAsync(_id);
  return rule ? (await withOpenFindingCounts([rule]))[0] : null;
}

/** Adds rules to an SOP as drafts. */
export async function createSopRules(
  documentId: string,
  rules: SopRuleValues[],
  fromAi: boolean,
  user: RuleUser
) {
  if (!rules.length) throw aiError('Add at least one rule.', 'BAD_USER_INPUT');
  if (rules.length > MAX_RULES_PER_CALL) {
    throw aiError(`Add at most ${MAX_RULES_PER_CALL} rules at a time.`, 'BAD_USER_INPUT');
  }
  const document = await requireApprovedDocument(documentId);
  const clean = await Promise.all(rules.map(values => cleanRuleValues(values, documentId)));
  return runInTransaction(async () => {
    const date = new Date();
    const ids: string[] = [];
    for (const values of clean) {
      const { $set } = setAndUnset(values);
      const _id = await SopRules.insertAsync({
        ...($set as Omit<SopRuleDocument, '_id'>),
        documentId,
        revisionId: document.currentRevisionId,
        status: SopRuleStatus.DRAFT,
        fromAi: !!fromAi,
        version: 1,
        createdAt: date,
        createdBy: user._id,
        updatedAt: date,
        updatedBy: user._id,
      });
      await audit(EntityType.HR_KARKUN_SOP_RULE, _id, OperationType.CREATE, user, {
        documentNo: document.documentNo,
        fromAi: !!fromAi,
        ...$set,
      });
      ids.push(_id);
    }
    return withOpenFindingCounts(await SopRules.find({ _id: { $in: ids } }).fetchAsync());
  });
}

/** Changes a rule. An approved rule goes back to draft, to be approved again. */
export async function updateSopRule(_id: string, version: number, values: SopRuleValues, user: RuleUser) {
  const current = await requireRule(_id, version);
  if (current.status === SopRuleStatus.RETIRED) {
    throw aiError('Restore the rule before changing it.', 'BAD_USER_INPUT');
  }
  const clean = await cleanRuleValues(values, current.documentId);
  return runInTransaction(async () => {
    await requireRule(_id, version);
    const { $set, $unset } = setAndUnset(clean);
    const backToDraft = current.status === SopRuleStatus.APPROVED;
    const unset = { ...$unset, ...(backToDraft ? { approvedAt: '', approvedBy: '' } : {}) };
    await SopRules.updateAsync(_id, {
      $set: {
        ...$set,
        status: SopRuleStatus.DRAFT,
        version: version + 1,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
    });
    if (backToDraft) await SopFindings.removeAsync({ ruleId: _id });
    await audit(EntityType.HR_KARKUN_SOP_RULE, _id, OperationType.UPDATE, user, { ...$set, backToDraft });
    return getSopRule(_id);
  });
}

async function moveRule(
  _id: string,
  version: number,
  from: string[],
  to: string,
  user: RuleUser,
  extra: { $set?: Record<string, unknown>; $unset?: Record<string, ''> },
  wrongStatus: string
) {
  return runInTransaction(async () => {
    const rule = await requireRule(_id, version);
    if (!from.includes(rule.status)) throw aiError(wrongStatus, 'BAD_USER_INPUT');
    await SopRules.updateAsync(_id, {
      $set: { status: to, version: version + 1, updatedAt: new Date(), updatedBy: user._id, ...extra.$set },
      ...(extra.$unset ? { $unset: extra.$unset } : {}),
    });
    // Findings belong to approved rules only.
    if (to !== SopRuleStatus.APPROVED) await SopFindings.removeAsync({ ruleId: _id });
    await audit(EntityType.HR_KARKUN_SOP_RULE, _id, OperationType.UPDATE, user, { status: to });
    return getSopRule(_id);
  });
}

/** Approves a draft rule: it is checked from the next run on. */
export const approveSopRule = (_id: string, version: number, user: RuleUser) =>
  moveRule(
    _id,
    version,
    [SopRuleStatus.DRAFT],
    SopRuleStatus.APPROVED,
    user,
    { $set: { approvedAt: new Date(), approvedBy: user._id } },
    'Only a draft rule can be approved.'
  );

/** Stops checking a rule and removes its findings. */
export const retireSopRule = (_id: string, version: number, user: RuleUser) =>
  moveRule(
    _id,
    version,
    [SopRuleStatus.DRAFT, SopRuleStatus.APPROVED],
    SopRuleStatus.RETIRED,
    user,
    { $set: { retiredAt: new Date(), retiredBy: user._id }, $unset: { approvedAt: '', approvedBy: '' } },
    'This rule is already retired.'
  );

/** Brings a retired rule back as a draft. */
export const restoreSopRule = (_id: string, version: number, user: RuleUser) =>
  moveRule(
    _id,
    version,
    [SopRuleStatus.RETIRED],
    SopRuleStatus.DRAFT,
    user,
    { $unset: { retiredAt: '', retiredBy: '' } },
    'Only a retired rule can be restored.'
  );

/** Deletes a draft or retired rule. */
export async function deleteSopRule(_id: string, user: RuleUser) {
  return runInTransaction(async () => {
    const rule = await requireRule(_id);
    if (rule.status === SopRuleStatus.APPROVED) {
      throw aiError('Retire an approved rule instead of deleting it.', 'BAD_USER_INPUT');
    }
    await SopFindings.removeAsync({ ruleId: _id });
    await SopRules.removeAsync(_id);
    await audit(EntityType.HR_KARKUN_SOP_RULE, _id, OperationType.DELETE, user, { title: rule.title });
    return true;
  });
}

/** Records that a rule still holds for its SOP's current revision. */
export async function markSopRuleReviewed(_id: string, version: number, user: RuleUser) {
  return runInTransaction(async () => {
    const rule = await requireRule(_id, version);
    const document = await requireApprovedDocument(rule.documentId);
    if (rule.revisionId === document.currentRevisionId) {
      throw aiError('This rule is already reviewed against the current revision.', 'BAD_USER_INPUT');
    }
    await SopRules.updateAsync(_id, {
      $set: {
        revisionId: document.currentRevisionId,
        version: version + 1,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
    });
    await audit(EntityType.HR_KARKUN_SOP_RULE, _id, OperationType.UPDATE, user, {
      revisionId: document.currentRevisionId,
      reviewed: true,
    });
    return getSopRule(_id);
  });
}

// ---------------------------------------------------------------------------
// Checking
// ---------------------------------------------------------------------------

const cellText = (value: unknown) => {
  if (typeof value === 'string') return value.trim().slice(0, 300) || null;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return null;
};

/** A query row as a violation: _id identifies it; label (or name), details and personId are used when present. */
export function rowToViolation(row: unknown, index: number): SopViolation {
  const record = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
  const id = typeof record._id === 'string' ? record._id : JSON.stringify(record._id ?? index);
  const personId = typeof record.personId === 'string' ? record.personId : null;
  return {
    key: `row:${id}`,
    refType: personId ? SopFindingRefType.PERSON : SopFindingRefType.OTHER,
    refId: personId,
    label: cellText(record.label) ?? cellText(record.name) ?? id,
    details: cellText(record.details),
  };
}

/** Runs a query rule on the read-only connection; the query is logged like the assistant's. */
async function runQueryRule(
  rule: Pick<SopRuleDocument, 'collection' | 'pipeline'>,
  user: RuleUser
): Promise<SopViolation[]> {
  if (!isAiDbConfigured()) {
    throw aiError('Data queries are not configured on this server (AI_MONGO_URL).', 'NOT_CONFIGURED');
  }
  const settings = await getHrKarkunAiSettings();
  const collection = rule.collection as string;
  const started = Date.now();
  let error: string | undefined;
  let rowCount: number | undefined;
  try {
    const result = await runAiQuery(
      await sopRuleAccess(),
      { collection, pipeline: JSON.parse(rule.pipeline as string) },
      {
        timeoutMs: settings.queryTimeoutMs,
        rowLimit: MAX_SOP_FINDINGS_PER_RULE,
        maxConcurrent: settings.maxConcurrentQueries,
      }
    );
    rowCount = result.rowCount;
    return result.rows.map(rowToViolation);
  } catch (caught) {
    error = (caught as Error).message;
    throw caught;
  } finally {
    await logAiUsage({
      userId: user._id,
      feature: HrKarkunAiFeature.SOP_RULES,
      model: 'none',
      usage: emptyLlmUsage(),
      costUsd: 0,
      latencyMs: Date.now() - started,
      succeeded: !error,
      error: error?.slice(0, 500),
      queries: [{ collection, pipeline: rule.pipeline as string, rowCount, ms: Date.now() - started, error }],
    });
  }
}

/** What a rule finds now. */
export async function findViolations(
  rule: Pick<SopRuleDocument, 'kind' | 'checkType' | 'params' | 'collection' | 'pipeline'>,
  user: RuleUser
) {
  const violations =
    rule.kind === SopRuleKind.QUERY
      ? await runQueryRule(rule, user)
      : await runSopCheck(rule.checkType as string, rule.params ?? {});
  // Keys must be unique within a rule.
  const seen = new Set<string>();
  return violations
    .filter(item => (seen.has(item.key) ? false : (seen.add(item.key), true)))
    .slice(0, MAX_SOP_FINDINGS_PER_RULE);
}

/** Tries a rule without saving it: how many it finds now, and the first few. */
export async function testSopRule(documentId: string, values: SopRuleValues, user: RuleUser) {
  const clean = await cleanRuleValues(values, documentId);
  const violations = await findViolations(clean, user);
  return {
    count: violations.length,
    sample: violations.slice(0, 10).map(item => (item.details ? `${item.label}: ${item.details}` : item.label)),
  };
}

/**
 * Brings a rule's findings up to date: new ones are added, ones no longer
 * found are removed, and the rest keep their status, dismissal and NCR.
 */
export async function syncFindings(rule: SopRuleDocument, violations: SopViolation[], now = new Date()) {
  const findings = SopFindings.rawCollection();
  const existing = (await findings
    .find({ ruleId: rule._id }, { projection: { key: 1 } })
    .toArray()) as unknown as Array<{ _id: string; key: string }>;
  const byKey = new Map(existing.map(item => [item.key, item._id]));
  const operations: AnyBulkWriteOperation<SopFindingDocument>[] = violations.map(
    (item): AnyBulkWriteOperation<SopFindingDocument> => {
    const values = {
      refType: item.refType,
      refId: item.refId ?? null,
      label: item.label,
      details: item.details ?? null,
      documentId: rule.documentId,
      lastFoundAt: now,
      updatedAt: now,
    };
    const _id = byKey.get(item.key);
    if (_id) return { updateOne: { filter: { _id }, update: { $set: values } } };
    const doc: SopFindingDocument = {
      _id: Random.id(),
      ruleId: rule._id,
      key: item.key,
      ...values,
      status: SopFindingStatus.OPEN,
      firstFoundAt: now,
      createdAt: now,
    };
    return { insertOne: { document: doc } };
    }
  );
  const found = new Set(violations.map(item => item.key));
  const gone = existing.filter(item => !found.has(item.key)).map(item => item._id);
  if (gone.length) operations.push({ deleteMany: { filter: { _id: { $in: gone } } } });
  if (operations.length) await findings.bulkWrite(operations, { ordered: false });
}

let checking = false;

/** Checks the approved rules (or one of them) and updates their findings. */
export async function checkSopRules(user: RuleUser, ruleId?: string | null) {
  if (checking) {
    throw aiError('The rules are being checked already. Try again in a minute.', 'TOO_MANY_REQUESTS');
  }
  checking = true;
  try {
    const rules = await SopRules.find({
      status: SopRuleStatus.APPROVED,
      ...(ruleId ? { _id: ruleId } : {}),
    }).fetchAsync();
    if (ruleId && !rules.length) throw aiError('Only approved rules are checked.', 'BAD_USER_INPUT');
    let findings = 0;
    let failed = 0;
    for (const rule of rules) {
      const now = new Date();
      try {
        const violations = await findViolations(rule, user);
        await syncFindings(rule, violations, now);
        await SopRules.updateAsync(rule._id, {
          $set: { lastRunAt: now, lastFindingCount: violations.length },
          $unset: { lastError: '' },
        });
        findings += violations.length;
      } catch (error) {
        failed += 1;
        await SopRules.updateAsync(rule._id, {
          $set: { lastRunAt: now, lastError: ((error as Error).message ?? 'Failed').slice(0, 500) },
        });
      }
    }
    return { rules: rules.length, findings, failed };
  } finally {
    checking = false;
  }
}

/** The nightly job: checks the approved rules. */
export async function runNightlySopRuleCheck(user: RuleUser) {
  return checkSopRules(user);
}

// ---------------------------------------------------------------------------
// Findings
// ---------------------------------------------------------------------------

export interface SopFindingFilter {
  documentId?: string | null;
  ruleId?: string | null;
  status?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchSopFindings(filter: SopFindingFilter) {
  const selector: Record<string, unknown> = {
    status: filter.status || SopFindingStatus.OPEN,
  };
  if (filter.documentId) selector.documentId = filter.documentId;
  if (filter.ruleId) selector.ruleId = filter.ruleId;
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    SopFindings.find(selector, {
      sort: { documentId: 1, ruleId: 1, label: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    SopFindings.find(selector).countAsync(),
  ]);
  const rules = await SopRules.find(
    { _id: { $in: [...new Set(data.map(item => item.ruleId))] } },
    { fields: { title: 1 } }
  ).fetchAsync();
  const titles = new Map(rules.map(rule => [rule._id, rule.title]));
  return { data: data.map(item => ({ ...item, ruleTitle: titles.get(item.ruleId) ?? null })), totalResults };
}

async function requireFinding(_id: string) {
  const finding = await SopFindings.findOneAsync(_id);
  if (!finding) throw aiError('That finding was not found. The rule may have been checked again.', 'NOT_FOUND');
  return finding;
}

/** Sets a finding aside (e.g. an accepted exception); it stays dismissed while it is still found. */
export async function dismissSopFinding(_id: string, reason: string | null | undefined, user: RuleUser) {
  const dismissReason = optionalText(reason, 'The reason', 1000);
  return runInTransaction(async () => {
    const finding = await requireFinding(_id);
    if (finding.status !== SopFindingStatus.OPEN) throw aiError('This finding is already dismissed.', 'BAD_USER_INPUT');
    const date = new Date();
    await SopFindings.updateAsync(_id, {
      $set: {
        status: SopFindingStatus.DISMISSED,
        dismissedAt: date,
        dismissedBy: user._id,
        updatedAt: date,
        ...(dismissReason ? { dismissReason } : {}),
      },
    });
    await audit(EntityType.HR_KARKUN_SOP_FINDING, _id, OperationType.UPDATE, user, {
      label: finding.label,
      status: SopFindingStatus.DISMISSED,
      dismissReason,
    });
    return SopFindings.findOneAsync(_id);
  });
}

export async function reopenSopFinding(_id: string, user: RuleUser) {
  return runInTransaction(async () => {
    const finding = await requireFinding(_id);
    if (finding.status !== SopFindingStatus.DISMISSED) throw aiError('This finding is already open.', 'BAD_USER_INPUT');
    await SopFindings.updateAsync(_id, {
      $set: { status: SopFindingStatus.OPEN, updatedAt: new Date() },
      $unset: { dismissedAt: '', dismissedBy: '', dismissReason: '' },
    });
    await audit(EntityType.HR_KARKUN_SOP_FINDING, _id, OperationType.UPDATE, user, {
      label: finding.label,
      status: SopFindingStatus.OPEN,
    });
    return SopFindings.findOneAsync(_id);
  });
}

/** Raises an NCR from an open finding and links it to the finding. */
export async function raiseNcrFromSopFinding(
  _id: string,
  values: { severity: string; description?: string | null },
  access: KarkunNcrAccess,
  user: RuleUser
) {
  return runInTransaction(async () => {
    const finding = await requireFinding(_id);
    if (finding.ncrId) throw aiError('An NCR was already raised for this finding.', 'BAD_USER_INPUT');
    if (finding.status !== SopFindingStatus.OPEN) {
      throw aiError('Reopen the finding before raising an NCR.', 'BAD_USER_INPUT');
    }
    const rule = await requireRule(finding.ruleId);
    const document = await KarkunDocuments.findOneAsync(rule.documentId, { fields: { documentNo: 1 } });
    const title = `${rule.title}: ${finding.label}`;
    const ncr = await createKarkunNcr(
      {
        title: title.length > 250 ? `${title.slice(0, 249)}…` : title,
        source: KarkunNcrSource.SOP_CHECK,
        sourceRefId: rule._id,
        severity: values.severity,
        description:
          (values.description ?? '').trim() ||
          [finding.details, `Found by the SOP rule "${rule.title}" of ${document?.documentNo ?? 'its SOP'}.`]
            .filter(Boolean)
            .join('\n\n'),
        personId: finding.refType === SopFindingRefType.PERSON ? finding.refId : null,
      },
      access,
      user
    );
    await SopFindings.updateAsync(_id, { $set: { ncrId: ncr!._id, updatedAt: new Date() } });
    await audit(EntityType.HR_KARKUN_SOP_FINDING, _id, OperationType.UPDATE, user, {
      label: finding.label,
      ncrId: ncr!._id,
    });
    return ncr;
  });
}

/** Open findings of approved rules, for the karkun quality dashboard. */
export const countOpenSopFindings = () => SopFindings.find({ status: SopFindingStatus.OPEN }).countAsync();

/** Indexes of the rules and findings (migration 23). */
export async function ensureSopRuleIndexes() {
  await SopRules.rawCollection().createIndex({ documentId: 1, status: 1 });
  const findings = SopFindings.rawCollection();
  await findings.createIndex({ ruleId: 1, key: 1 }, { unique: true });
  await findings.createIndex({ status: 1, documentId: 1, ruleId: 1, label: 1 });
}
