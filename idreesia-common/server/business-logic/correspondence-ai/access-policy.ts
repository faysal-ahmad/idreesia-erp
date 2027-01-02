import { CorrespondencePermissionCatalog } from 'meteor/idreesia-common/constants/correspondence';
import { Permissions } from 'meteor/idreesia-common/constants';
import { isSuperAdmin } from 'meteor/idreesia-common/server/business-logic/admin/users/super-admin';

import { aiError } from './errors';

/**
 * What the Correspondence AI assistant may read for the user asking. Copied from the
 * HR - Karkuns policy (hr-karkuns-ai/access-policy.ts), never shared. The model writes
 * its own MongoDB pipelines on a connection that can read everything, so this is the
 * boundary, enforced on every query whatever the prompt or the model says:
 *
 * - only the collections below, each needing one of its permissions, as on the
 *   module's pages. No other module's collection is among them;
 * - forced filters (library responses only active ones for those who respond but don't
 *   see the setup), added in front of the pipeline and of every $lookup, $graphLookup and $unionWith inside it;
 * - hidden fields (phone numbers and CNICs): a pipeline that names one is
 *   refused, and they are removed from results. What people said is not hidden, so a
 *   number written in a message can be read;
 * - no stage or operator that writes, runs JavaScript, reads server state or reads a
 *   document's field names as data ($objectToArray, $getField), so a hidden field can't
 *   be reached indirectly.
 */

export interface AiUser {
  permissions?: string[] | null;
  isSuperAdmin?: boolean;
  locked?: boolean;
}

export interface AiAccess {
  permissions: ReadonlySet<string>;
}

const VIEW = Permissions.CORRESPONDENCE_VIEW_CONVERSATIONS;
const RESPOND = Permissions.CORRESPONDENCE_RESPOND_TO_CONVERSATIONS;
const SETUP = Permissions.CORRESPONDENCE_VIEW_SETUP_DATA;
const TOKENS = Permissions.CORRESPONDENCE_VIEW_PEGHAM_TOKENS;

/** The permissions that change what the assistant can read. */
const DATA_PERMISSIONS = [VIEW, RESPOND, SETUP, TOKENS];

/** Permissions that include a View permission: each one for conversations, and the Manage ones. */
const VIEW_INCLUDED_IN: Record<string, string> = {
  ...Object.fromEntries(
    CorrespondencePermissionCatalog.filter(group => group.featureKey === 'conversations')
      .flatMap(group => group.permissions)
      .map(permission => [permission.key, VIEW])
  ),
  [Permissions.CORRESPONDENCE_MANAGE_SETUP_DATA]: SETUP,
  [Permissions.CORRESPONDENCE_MANAGE_PEGHAM_TOKENS]: TOKENS,
};

/** What the user may read, from the permissions they hold. */
export function resolveAiAccess(user: AiUser): AiAccess {
  if (user.locked === true) return { permissions: new Set() };
  if (isSuperAdmin(user)) return { permissions: new Set(DATA_PERMISSIONS) };
  const held = new Set(user.permissions ?? []);
  for (const permission of user.permissions ?? []) {
    const view = VIEW_INCLUDED_IN[permission];
    if (view) held.add(view);
  }
  return { permissions: new Set(DATA_PERMISSIONS.filter(permission => held.has(permission))) };
}

const has = (access: AiAccess, permission: string) => access.permissions.has(permission);

type Filter = Record<string, unknown>;

interface CollectionPolicy {
  /** The user needs one of these. */
  anyOf: string[];
  /** Rows the user may see; null for all. */
  filter?: (access: AiAccess) => Filter | null;
}

export const COLLECTION_POLICIES: Record<string, CollectionPolicy> = {
  'correspondence-conversations': { anyOf: [VIEW] },
  'correspondence-entries': { anyOf: [VIEW] },
  'correspondence-pegham-tokens': { anyOf: [TOKENS] },
  'correspondence-people': { anyOf: [VIEW] },
  'correspondence-relationships': { anyOf: [VIEW] },
  'correspondence-filled-questionnaires': { anyOf: [VIEW] },
  'correspondence-issue-categories': { anyOf: [VIEW, SETUP] },
  // Has the drafts, which only those who see the setup can read.
  'correspondence-questionnaires': { anyOf: [SETUP] },
  // Those who respond are offered the active ones.
  'correspondence-library-responses': {
    anyOf: [SETUP, RESPOND],
    filter: access => (has(access, SETUP) ? null : { isActive: true }),
  },
};

export function canReadCollection(access: AiAccess, collection: string) {
  const policy = Object.prototype.hasOwnProperty.call(COLLECTION_POLICIES, collection)
    ? COLLECTION_POLICIES[collection]
    : null;
  return !!policy && policy.anyOf.some(p => has(access, p));
}

export const readableCollections = (access: AiAccess) =>
  Object.keys(COLLECTION_POLICIES).filter(c => canReadCollection(access, c));

/** Never sent to the model: people's numbers. */
const HIDDEN_FIELDS: ReadonlySet<string> = new Set([
  'mobileNumber',
  'landlineNumber',
  'landlineDigits',
  'cnicNumber',
]);

/** The same for every user. */
export const hiddenFields = (): ReadonlySet<string> => HIDDEN_FIELDS;

/**
 * Stages and operators the assistant may not use: writes, server-side
 * JavaScript, server and cluster state, stages that must come first (the
 * forced filter goes first), and operators that turn field names into data.
 */
const BANNED_OPERATORS = new Set([
  '$out',
  '$merge',
  '$function',
  '$accumulator',
  '$where',
  // Its patternProperties could test a hidden field without naming it.
  '$jsonSchema',
  '$objectToArray',
  '$getField',
  '$setField',
  '$unsetField',
  // Since MongoDB 8.3 these turn a whole object into text, hidden fields included, which
  // stripHiddenFields can't remove. ($dateToString still works for dates.)
  '$toString',
  '$convert',
  '$serializeEJSON',
  '$toHashedIndexKey',
  '$documents',
  '$changeStream',
  '$changeStreamSplitLargeEvent',
  '$currentOp',
  '$collStats',
  '$indexStats',
  '$planCacheStats',
  '$listSessions',
  '$listLocalSessions',
  '$listSampledQueries',
  '$listSearchIndexes',
  '$querySettings',
  '$shardedDataDistribution',
  '$search',
  '$searchMeta',
  '$vectorSearch',
  '$geoNear',
]);

export const MAX_PIPELINE_STAGES = 50;

type Stage = Record<string, unknown>;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date);

/** Field path segments of a string such as "$person.mobileNumber" or "details.source". */
const pathSegments = (value: string) => value.split(/[.$]+/).filter(Boolean);

/** Refuses banned operators and any mention of a hidden field, anywhere in the value. */
function scan(value: unknown, hidden: ReadonlySet<string>) {
  if (Array.isArray(value)) {
    value.forEach(item => scan(item, hidden));
    return;
  }
  if (typeof value === 'string') {
    const field = pathSegments(value).find(segment => hidden.has(segment));
    if (field) throw aiError(`The field "${field}" is not available to this user.`, 'FORBIDDEN');
    return;
  }
  if (!isPlainObject(value)) return;
  Object.entries(value).forEach(([key, item]) => {
    if (BANNED_OPERATORS.has(key)) throw aiError(`${key} is not allowed in AI queries.`, 'BAD_USER_INPUT');
    const field = pathSegments(key).find(segment => hidden.has(segment));
    if (field) throw aiError(`The field "${field}" is not available to this user.`, 'FORBIDDEN');
    scan(item, hidden);
  });
}

function requireCollection(access: AiAccess, collection: unknown): string {
  if (typeof collection !== 'string' || !collection) {
    throw aiError('A collection name is required.', 'BAD_USER_INPUT');
  }
  if (!canReadCollection(access, collection)) {
    throw aiError(`This user is not permitted to read "${collection}".`, 'FORBIDDEN');
  }
  return collection;
}

function filterStages(access: AiAccess, collection: string): Stage[] {
  const filter = COLLECTION_POLICIES[collection].filter?.(access) ?? null;
  return filter ? [{ $match: filter }] : [];
}

/**
 * Rewrites one pipeline: checks every collection it reads and puts that
 * collection's forced filter in front of whatever reads it. `prefix` is false
 * for $facet branches, whose input has already been filtered.
 */
function rewrite(
  access: AiAccess,
  collection: string,
  pipeline: unknown,
  prefix: boolean
): Stage[] {
  if (!Array.isArray(pipeline)) throw aiError('pipeline must be an array of stages.', 'BAD_USER_INPUT');
  if (pipeline.length > MAX_PIPELINE_STAGES) {
    throw aiError(`A pipeline may have at most ${MAX_PIPELINE_STAGES} stages.`, 'BAD_USER_INPUT');
  }
  const stages = pipeline.map(stage => {
    if (!isPlainObject(stage) || Object.keys(stage).length !== 1) {
      throw aiError('Each pipeline stage must be an object with exactly one operator.', 'BAD_USER_INPUT');
    }
    const [name] = Object.keys(stage);
    const body = stage[name];
    switch (name) {
      case '$lookup': {
        if (!isPlainObject(body)) throw aiError('$lookup needs an object.', 'BAD_USER_INPUT');
        const from = requireCollection(access, body.from);
        const inner = rewrite(access, from, body.pipeline ?? [], true);
        return { $lookup: { ...body, pipeline: inner } };
      }
      case '$graphLookup': {
        if (!isPlainObject(body)) throw aiError('$graphLookup needs an object.', 'BAD_USER_INPUT');
        const from = requireCollection(access, body.from);
        const filter = COLLECTION_POLICIES[from].filter?.(access) ?? null;
        if (!filter) return stage;
        const restrict = body.restrictSearchWithMatch;
        return {
          $graphLookup: {
            ...body,
            restrictSearchWithMatch: isPlainObject(restrict) ? { $and: [restrict, filter] } : filter,
          },
        };
      }
      case '$unionWith': {
        const spec = typeof body === 'string' ? { coll: body } : body;
        if (!isPlainObject(spec)) throw aiError('$unionWith needs a collection.', 'BAD_USER_INPUT');
        const coll = requireCollection(access, spec.coll);
        return { $unionWith: { coll, pipeline: rewrite(access, coll, spec.pipeline ?? [], true) } };
      }
      case '$facet': {
        if (!isPlainObject(body)) throw aiError('$facet needs an object.', 'BAD_USER_INPUT');
        const branches = Object.fromEntries(
          Object.entries(body).map(([key, branch]) => [key, rewrite(access, collection, branch, false)])
        );
        return { $facet: branches };
      }
      default:
        return stage;
    }
  });
  return prefix ? [...filterStages(access, collection), ...stages] : stages;
}

/**
 * The pipeline to run for the user: checked, with the forced filters added and
 * a row limit at the end. Throws FORBIDDEN or BAD_USER_INPUT with a message
 * the model can act on.
 */
export function securePipeline(
  access: AiAccess,
  collection: string,
  pipeline: unknown,
  rowLimit: number
): Stage[] {
  requireCollection(access, collection);
  scan(pipeline, hiddenFields());
  return [...rewrite(access, collection, pipeline, true), { $limit: rowLimit }];
}

/** Removes hidden fields from query results, at any depth. */
export function stripHiddenFields<T>(value: T, hidden: ReadonlySet<string>): T {
  if (Array.isArray(value)) return value.map(item => stripHiddenFields(item, hidden)) as T;
  if (!isPlainObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !hidden.has(key))
      .map(([key, item]) => [key, stripHiddenFields(item, hidden)])
  ) as T;
}

/** The user's access in words, for the system prompt. */
export function describeAiAccess(access: AiAccess) {
  const yesNo = (...permissions: string[]) =>
    permissions.some(permission => has(access, permission)) ? 'yes' : 'no';
  let responseLibrary = 'no';
  if (has(access, SETUP)) responseLibrary = 'yes';
  else if (has(access, RESPOND)) responseLibrary = 'only the active responses';
  return [
    `- Conversations with everything in them, and the people: ${yesNo(VIEW)}`,
    `- The list of Pegham tokens: ${yesNo(TOKENS)}`,
    `- Issue categories: ${yesNo(VIEW, SETUP)}`,
    `- Questionnaires with their questions and drafts: ${yesNo(SETUP)}`,
    `- Response library: ${responseLibrary}`,
    "- People's phone numbers and CNICs: never available here (they are on the person's page)",
    '- What is in attached files, and which staff member did something: never available here',
    '- Records of other modules (karkuns, employees, visitors): never available here',
  ].join('\n');
}
