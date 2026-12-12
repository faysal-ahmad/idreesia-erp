import { HrKarkunAiFeature } from 'meteor/idreesia-common/constants/hr/karkun-ai';
import {
  KarkunSopRuleKind as SopRuleKind,
  MAX_KARKUN_SOP_RULE_PROPOSALS as MAX_SOP_RULE_PROPOSALS,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import { isAiDbConfigured } from 'meteor/idreesia-common/server/ai/ai-db';
import {
  Duties,
  KarkunDocumentRevisions,
  KarkunDocuments,
  KarkunTrainingCourses,
  type KarkunSopRuleParams as SopRuleParams,
} from 'meteor/idreesia-common/server/collections/hr';

import { SOP_RULE_PERMISSIONS } from './access-policy';
import { dataDictionaryFor } from './data-dictionary';
import { RULES_FOR_STORED_TEXT, parseJson, runDraft } from './drafting';
import { aiError } from './errors';
import { describeSopChecks } from './sop-checks';
import { cleanRuleValues, findViolations, type RuleUser, type SopRuleValues } from './sop-rules';

/*
 * Karkuns (copied from HR - Employees, never shared). The AI reads an
 * approved karkun SOP and proposes rules the ERP can check. Nothing
 * is saved: the proposals are shown with whether each is valid and, when it
 * can be tried, how many it finds today; a person picks which to add as
 * drafts, and an approver approves them. Metered as the SOP rules feature.
 */

/** Most SOP text sent to the model. */
const CONTENT_LIMIT = 60_000;
const EXTRACTION_MAX_TOKENS = 16_000;

export interface SopRuleProposal extends SopRuleValues {
  /** Why it can't be added as it is. */
  error: string | null;
  /** How many it finds today, when it could be tried. */
  testCount: number | null;
}

export interface SopRuleExtraction {
  proposals: SopRuleProposal[];
  /** Budget nearly used up. */
  warning: string | null;
}

interface RawProposal {
  title?: unknown;
  clause?: unknown;
  description?: unknown;
  kind?: unknown;
  checkType?: unknown;
  params?: unknown;
  collection?: unknown;
  pipeline?: unknown;
}

const asText = (value: unknown) => (typeof value === 'string' ? value : null);

function asParams(value: unknown): SopRuleParams | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const integer = (item: unknown) => (typeof item === 'number' && Number.isInteger(item) ? item : null);
  return {
    dutyIds: Array.isArray(input.dutyIds) ? input.dutyIds.filter((id): id is string => typeof id === 'string') : null,
    documentId: asText(input.documentId),
    courseId: asText(input.courseId),
    months: integer(input.months),
    days: integer(input.days),
    severity: asText(input.severity),
  };
}

function asPipeline(value: unknown) {
  if (typeof value === 'string') return value;
  return value ? JSON.stringify(value, null, 2) : null;
}

function asValues(raw: RawProposal): SopRuleValues {
  return {
    title: asText(raw.title) ?? '',
    clause: asText(raw.clause)?.slice(0, 2000) ?? null,
    description: asText(raw.description)?.slice(0, 2000) ?? null,
    kind: asText(raw.kind) ?? '',
    checkType: asText(raw.checkType),
    params: asParams(raw.params),
    collection: asText(raw.collection),
    pipeline: asPipeline(raw.pipeline),
  };
}

async function systemPrompt() {
  const [duties, courses] = await Promise.all([
    Duties.find({ isMehfilDuty: { $ne: true } }, { fields: { name: 1 }, sort: { name: 1 } }).fetchAsync() as Promise<
      Array<{ _id: string; name?: string }>
    >,
    KarkunTrainingCourses.find({}, { fields: { title: 1 }, sort: { title: 1 } }).fetchAsync(),
  ]);
  const list = (items: Array<{ _id: string; label?: string }>) =>
    items.length ? items.map(item => `- ${item._id}: ${item.label ?? ''}`).join('\n') : '(none)';
  return [
    'You turn a karkun document (an SOP, policy or duty briefing for the volunteers, called karkuns, who serve on duties in teams and shifts) into rules the ERP can check automatically every night.',
    `Propose only rules that can be checked from the recorded data, at most ${MAX_SOP_RULE_PROPOSALS}. Skip anything that depends on judgement or on things not recorded. Fewer rules, or none, is fine.`,
    '',
    'Each rule is one of:',
    '1. kind "check": a standard check from this catalogue (use one whenever it fits):',
    describeSopChecks(),
    '',
    '2. kind "query": only when no standard check fits. A MongoDB aggregation pipeline on one collection whose result rows are the violations, one row per violation. Each row must have _id (stable, such as the record or person id), label (who or what, readable, such as the person\'s name), details (what is wrong, in a short sentence) and personId when the row is about one person. "$$NOW" is the current time; dates are written as {"$date": "<ISO>"}. Use only the collections and fields described below.',
    '',
    'Duties (id: name):',
    list(duties.map(duty => ({ _id: duty._id, label: duty.name }))),
    '',
    'Training courses (id: name):',
    list(courses.map(course => ({ _id: course._id, label: course.title }))),
    '',
    'Reply with JSON only, in this shape:',
    '{"rules": [{"title": "short name of the rule", "clause": "the SOP text it comes from, quoted, at most 300 characters", "description": "what it checks, in plain words", "kind": "check" or "query", "checkType": "<for a check>", "params": {<for a check>}, "collection": "<for a query>", "pipeline": [<for a query>]}]}',
    RULES_FOR_STORED_TEXT,
    '',
    'Collections a query may read:',
    dataDictionaryFor({ permissions: SOP_RULE_PERMISSIONS, cityLocationId: null }),
  ].join('\n');
}

/** Proposes rules from the current approved revision of a document. */
export async function extractSopRules(documentId: string, user: RuleUser): Promise<SopRuleExtraction> {
  const document = await KarkunDocuments.findOneAsync(documentId);
  if (!document) throw aiError('That document was not found.', 'NOT_FOUND');
  if (!document.currentRevisionId) {
    throw aiError('This document has no approved revision yet.', 'BAD_USER_INPUT');
  }
  const revision = await KarkunDocumentRevisions.findOneAsync(document.currentRevisionId, {
    fields: { englishContent: 1, revisionNo: 1 },
  });
  // Rules come from the English text, the reference version.
  const content = revision?.englishContent?.trim();
  if (!content) {
    throw aiError(
      'The approved revision has no English text. Write it in a new revision first.',
      'BAD_USER_INPUT'
    );
  }

  const reply = await runDraft({
    user,
    feature: HrKarkunAiFeature.SOP_RULES,
    json: true,
    maxTokens: EXTRACTION_MAX_TOKENS,
    messages: [
      { role: 'system', content: await systemPrompt() },
      {
        role: 'user',
        content: `<document title="${document.documentNo}: ${document.title.replace(/"/g, "'")}">\n${content.slice(0, CONTENT_LIMIT)}\n</document>`,
      },
    ],
  });
  const parsed = parseJson<{ rules?: unknown }>(reply.text);
  const raw = Array.isArray(parsed.rules) ? (parsed.rules as RawProposal[]) : [];

  const canQuery = isAiDbConfigured();
  const proposals: SopRuleProposal[] = [];
  for (const item of raw.slice(0, MAX_SOP_RULE_PROPOSALS)) {
    const values = asValues(item && typeof item === 'object' ? item : {});
    let error: string | null = null;
    let testCount: number | null = null;
    try {
      const clean = await cleanRuleValues(values, documentId);
      // Normalised values, so what is shown is what will be saved.
      Object.assign(values, clean);
      if (clean.kind === SopRuleKind.CHECK || canQuery) {
        testCount = (await findViolations(clean, user)).length;
      }
    } catch (caught) {
      error = (caught as Error).message;
    }
    proposals.push({ ...values, error, testCount });
  }
  return { proposals, warning: reply.warning };
}
