import { Permissions } from 'meteor/idreesia-common/constants';
import { isSuperAdmin } from 'meteor/idreesia-common/server/business-logic/admin/users/super-admin';

import { findMultanCityLocation } from '../common/people/picker-people';
import { aiError } from './errors';

/**
 * What the HR - Karkuns AI assistant may read for the user asking. Copied
 * from the HR - Employees policy (hr-employees-ai/access-policy.ts), never
 * shared. The model writes its own MongoDB pipelines on a connection that can
 * read everything, so this is the boundary, enforced on every query whatever
 * the prompt or the model says:
 *
 * - only the collections below, each needing one of its permissions. No
 *   HR - Employees collection is among them;
 * - forced filters (people records only for current karkuns of Multan, the
 *   module's city; duties only when they are not mehfil duties; restricted
 *   NCRs only with View Restricted NCRs), added in front of the pipeline and
 *   of every $lookup, $graphLookup and $unionWith inside it;
 * - hidden fields (personal identifiers, the karkun card and every employee
 *   field, since employees are karkuns too): a pipeline that names one is
 *   refused, and they are removed from results;
 * - no stage or operator that writes, runs JavaScript, reads server state or
 *   reads a document's field names as data ($objectToArray, $getField), so a
 *   hidden field can't be reached indirectly.
 */

export interface AiUser {
  permissions?: string[] | null;
  isSuperAdmin?: boolean;
  locked?: boolean;
}

export interface AiAccess {
  permissions: ReadonlySet<string>;
  /** The Multan city org location: karkuns are read only there. null matches no one. */
  cityLocationId: string | null;
}

/** HR - Karkuns permissions that change what the assistant can read. */
const DATA_PERMISSIONS = [
  Permissions.HR_VIEW_KARKUNS,
  Permissions.HR_KARKUNS_VIEW_TIME_ATTENDANCE,
  Permissions.HR_VIEW_KARKUNS_SETUP_DATA,
  Permissions.HR_KARKUNS_VIEW_QMS,
  Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA,
];

/** A Manage permission includes its View permission. */
const VIEW_INCLUDED_IN_MANAGE: Record<string, string> = {
  [Permissions.HR_MANAGE_KARKUNS]: Permissions.HR_VIEW_KARKUNS,
  [Permissions.HR_MANAGE_KARKUNS_SETUP_DATA]: Permissions.HR_VIEW_KARKUNS_SETUP_DATA,
  [Permissions.HR_KARKUNS_MANAGE_QMS]: Permissions.HR_KARKUNS_VIEW_QMS,
};

/** The data permissions a user holds, without the city. */
export function resolveAiPermissions(user: AiUser): ReadonlySet<string> {
  if (user.locked === true) return new Set();
  if (isSuperAdmin(user)) return new Set(DATA_PERMISSIONS);
  const held = new Set(user.permissions ?? []);
  for (const permission of user.permissions ?? []) {
    const view = VIEW_INCLUDED_IN_MANAGE[permission];
    if (view) held.add(view);
  }
  return new Set(DATA_PERMISSIONS.filter(p => held.has(p)));
}

/** The Multan city org location's id, or null when there is none. */
export async function karkunCityLocationId() {
  return (await findMultanCityLocation())?._id ?? null;
}

export async function resolveAiAccess(user: AiUser): Promise<AiAccess> {
  return { permissions: resolveAiPermissions(user), cityLocationId: await karkunCityLocationId() };
}

/**
 * What SOP compliance rules may read when they are checked each night. Their
 * findings are shown to every karkun QMS user, so they get what such a user
 * would be shown: no restricted NCRs.
 */
export const SOP_RULE_PERMISSIONS: ReadonlySet<string> = new Set([
  Permissions.HR_VIEW_KARKUNS,
  Permissions.HR_KARKUNS_VIEW_TIME_ATTENDANCE,
  Permissions.HR_VIEW_KARKUNS_SETUP_DATA,
  Permissions.HR_KARKUNS_VIEW_QMS,
]);

export async function sopRuleAccess(): Promise<AiAccess> {
  return { permissions: SOP_RULE_PERMISSIONS, cityLocationId: await karkunCityLocationId() };
}

const has = (access: AiAccess, permission: string) => access.permissions.has(permission);

type Filter = Record<string, unknown>;

interface CollectionPolicy {
  /** The user needs one of these. */
  anyOf: string[];
  /** Rows the user may see; null for all. */
  filter?: (access: AiAccess) => Filter | null;
}

const KARKUNS = [Permissions.HR_VIEW_KARKUNS];
const ATTENDANCE = [Permissions.HR_KARKUNS_VIEW_TIME_ATTENDANCE];
const SETUP = [Permissions.HR_VIEW_KARKUNS_SETUP_DATA];
const QMS = [Permissions.HR_KARKUNS_VIEW_QMS];

/**
 * common-people also holds employees who are not karkuns, visitors and
 * karkuns of other cities: the assistant sees current karkuns of Multan only,
 * as the Karkuns list does.
 */
export const karkunPeopleFilter = (access: Pick<AiAccess, 'cityLocationId'>): Filter =>
  access.cityLocationId
    ? {
        isKarkun: true,
        deletedAt: { $exists: false },
        'karkunData.cityLocationId': access.cityLocationId,
      }
    : { _id: { $in: [] } };

/** Mehfil duties share hr-duties but are not part of this module. */
const NOT_MEHFIL_DUTY: Filter = { isMehfilDuty: { $ne: true } };

export const COLLECTION_POLICIES: Record<string, CollectionPolicy> = {
  'common-people': { anyOf: KARKUNS, filter: karkunPeopleFilter },
  'hr-teams': { anyOf: [...KARKUNS, ...ATTENDANCE, ...SETUP] },
  'hr-duties': { anyOf: [...KARKUNS, ...ATTENDANCE, ...SETUP, ...QMS], filter: () => NOT_MEHFIL_DUTY },
  'hr-duty-shifts': { anyOf: [...KARKUNS, ...ATTENDANCE, ...SETUP] },
  'hr-duty-locations': { anyOf: [...KARKUNS, ...ATTENDANCE, ...SETUP] },

  'hr-duty-team-assignments': { anyOf: ATTENDANCE },
  'hr-duty-day-overrides': { anyOf: ATTENDANCE },
  'hr-duty-day-attendances': { anyOf: ATTENDANCE },

  'hr-karkun-competencies': { anyOf: [...SETUP, ...QMS] },
  'hr-karkun-training-courses': { anyOf: [...SETUP, ...QMS] },
  'hr-karkun-induction-templates': { anyOf: [...SETUP, ...QMS] },
  'hr-karkun-audit-checklists': { anyOf: [...SETUP, ...QMS] },

  'hr-karkun-competences': { anyOf: QMS },
  'hr-karkun-training-sessions': { anyOf: QMS },
  'hr-karkun-documents': { anyOf: QMS },
  'hr-karkun-document-revisions': { anyOf: QMS },
  'hr-karkun-document-assignments': { anyOf: QMS },
  'hr-karkun-document-acknowledgements': { anyOf: QMS },
  'hr-karkun-inductions': { anyOf: QMS },
  'hr-karkun-audits': { anyOf: QMS },
  'hr-karkun-ncrs': {
    anyOf: QMS,
    filter: access =>
      has(access, Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA) ? null : { isRestricted: { $ne: true } },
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

/**
 * Never sent to the model: personal identifiers, face data, file keys, the
 * karkun's card, every employee field (pay, job, employment: employees are
 * karkuns too, but that is HR - Employees' data), and a revision's Urdu text
 * (the AI reads the English text, the reference version). A photo's storage
 * key (sharedData.imageKey) is allowed: it only tells whether a person has a
 * photo, and the photo itself never reaches the model.
 */
const HIDDEN_FIELDS: ReadonlySet<string> = new Set([
  'cnicNumber',
  'contactNumber1',
  'contactNumber2',
  'contactNumber1Subscribed',
  'contactNumber2Subscribed',
  'currentAddress',
  'permanentAddress',
  'emailAddress',
  'bankAccountDetails',
  'imageVectorData',
  'fileKey',
  'cardBarcodeId',
  'employeeData',
  'urduContent',
]);

/** The same for every user: no karkun permission shows any of them. */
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

/** Field path segments of a string such as "$employeeData.salary" or "sharedData.name". */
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
  const yesNo = (permission: string) => (has(access, permission) ? 'yes' : 'no');
  return [
    `- Karkuns and their teams: ${yesNo(Permissions.HR_VIEW_KARKUNS)}`,
    `- Duty roster and attendance: ${yesNo(Permissions.HR_KARKUNS_VIEW_TIME_ATTENDANCE)}`,
    `- Setup data (duties, shifts, locations, competencies, courses, templates, checklists): ${yesNo(Permissions.HR_VIEW_KARKUNS_SETUP_DATA)}`,
    `- Quality records (competence, training, documents, inductions, audits, NCRs): ${yesNo(Permissions.HR_KARKUNS_VIEW_QMS)}`,
    `- Restricted NCRs (such as conduct concerns): ${yesNo(Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA)}`,
    '- Employee records, pay and employment (HR - Employees): never available here',
    '- Personal identifiers (CNIC, phone numbers, addresses, bank details, card numbers): never available',
  ].join('\n');
}
