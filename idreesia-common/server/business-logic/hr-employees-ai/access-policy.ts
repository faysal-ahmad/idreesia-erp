import { Permissions } from 'meteor/idreesia-common/constants';
import { isSuperAdmin } from 'meteor/idreesia-common/server/business-logic/admin/users/super-admin';

import { aiError } from './errors';

/**
 * What the AI assistant may read for the user asking. The model writes its
 * own MongoDB pipelines on a connection that can read everything, so this is
 * the boundary, enforced on every query whatever the prompt or the model says:
 *
 * - only the collections below, each needing one of its permissions;
 * - forced filters (people records only for employees, restricted NCRs only
 *   with View Restricted NCRs, pay-change events only with View Payroll),
 *   added in front of the pipeline and of every $lookup, $graphLookup and
 *   $unionWith inside it;
 * - hidden fields (personal identifiers always, pay without View Payroll): a
 *   pipeline that names one is refused, and they are removed from results;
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
}

/** HR - Employees permissions that change what the assistant can read. */
const DATA_PERMISSIONS = [
  Permissions.HR_VIEW_EMPLOYEES,
  Permissions.HR_VIEW_EMPLOYEES_SETUP_DATA,
  Permissions.HR_VIEW_TIME_ATTENDANCE,
  Permissions.HR_VIEW_PAYROLL,
  Permissions.HR_VIEW_QMS,
  Permissions.HR_VIEW_RESTRICTED_CAPA,
  Permissions.HR_MANAGE_DISCIPLINARY,
];

/** A Manage permission includes its View permission. */
const VIEW_INCLUDED_IN_MANAGE: Record<string, string> = {
  [Permissions.HR_MANAGE_EMPLOYEES]: Permissions.HR_VIEW_EMPLOYEES,
  [Permissions.HR_MANAGE_EMPLOYEES_SETUP_DATA]: Permissions.HR_VIEW_EMPLOYEES_SETUP_DATA,
  [Permissions.HR_MANAGE_PAYROLL]: Permissions.HR_VIEW_PAYROLL,
  [Permissions.HR_MANAGE_QMS]: Permissions.HR_VIEW_QMS,
};

export function resolveAiAccess(user: AiUser): AiAccess {
  if (user.locked === true) return { permissions: new Set() };
  if (isSuperAdmin(user)) return { permissions: new Set(DATA_PERMISSIONS) };
  const held = new Set(user.permissions ?? []);
  for (const permission of user.permissions ?? []) {
    const view = VIEW_INCLUDED_IN_MANAGE[permission];
    if (view) held.add(view);
  }
  return { permissions: new Set(DATA_PERMISSIONS.filter(p => held.has(p))) };
}

/**
 * What SOP compliance rules may read when they are checked each night. Their
 * findings are shown to every QMS user, so they get what such a user would be
 * shown: no pay, no restricted NCRs, no disciplinary records.
 */
export const SOP_RULE_ACCESS: AiAccess = {
  permissions: new Set([
    Permissions.HR_VIEW_EMPLOYEES,
    Permissions.HR_VIEW_EMPLOYEES_SETUP_DATA,
    Permissions.HR_VIEW_TIME_ATTENDANCE,
    Permissions.HR_VIEW_QMS,
  ]),
};

const has = (access: AiAccess, permission: string) => access.permissions.has(permission);

type Filter = Record<string, unknown>;

interface CollectionPolicy {
  /** The user needs one of these. */
  anyOf: string[];
  /** Rows the user may see; null for all. */
  filter?: (access: AiAccess) => Filter | null;
}

const EMPLOYEES = [Permissions.HR_VIEW_EMPLOYEES];
const SETUP = [Permissions.HR_VIEW_EMPLOYEES, Permissions.HR_VIEW_EMPLOYEES_SETUP_DATA];
const ATTENDANCE = [Permissions.HR_VIEW_TIME_ATTENDANCE];
const PAYROLL = [Permissions.HR_VIEW_PAYROLL];
const QMS = [Permissions.HR_VIEW_QMS];

/**
 * common-people also holds visitors and volunteers: the assistant sees current
 * and former employees only.
 */
export const EMPLOYEE_PEOPLE_FILTER: Filter = {
  $or: [
    { isEmployee: true },
    { 'employeeData.jobId': { $nin: [null] } },
    { 'employeeData.employmentStatus': { $exists: true } },
  ],
};

export const COLLECTION_POLICIES: Record<string, CollectionPolicy> = {
  'common-people': { anyOf: EMPLOYEES, filter: () => EMPLOYEE_PEOPLE_FILTER },
  'hr-employment-events': {
    anyOf: EMPLOYEES,
    filter: access =>
      has(access, Permissions.HR_VIEW_PAYROLL) ? null : { eventType: { $ne: 'pay-changed' } },
  },
  'hr-jobs': { anyOf: SETUP },
  'hr-leave-types': { anyOf: SETUP },
  'hr-benefit-types': { anyOf: SETUP },
  'hr-bonus-types': { anyOf: SETUP },
  'hr-competencies': { anyOf: [...SETUP, ...QMS] },
  'hr-training-courses': { anyOf: [...SETUP, ...QMS] },
  'hr-induction-templates': { anyOf: [...SETUP, ...QMS] },
  'hr-appraisal-templates': { anyOf: [...SETUP, ...QMS] },
  'hr-audit-checklists': { anyOf: [...SETUP, ...QMS] },

  'hr-employee-day-attendances': { anyOf: ATTENDANCE },
  'hr-leave-requests': { anyOf: ATTENDANCE },
  'hr-leave-adjustments': { anyOf: ATTENDANCE },

  'hr-salaries': { anyOf: PAYROLL },
  'hr-loans': { anyOf: PAYROLL },
  'hr-loan-transactions': { anyOf: PAYROLL },
  'hr-loan-write-offs': { anyOf: PAYROLL },
  'hr-bonus-runs': { anyOf: PAYROLL },
  'hr-bonuses': { anyOf: PAYROLL },

  'hr-employee-competences': { anyOf: QMS },
  'hr-training-sessions': { anyOf: QMS },
  'hr-documents': { anyOf: QMS },
  'hr-document-revisions': { anyOf: QMS },
  'hr-document-assignments': { anyOf: QMS },
  'hr-document-acknowledgements': { anyOf: QMS },
  'hr-inductions': { anyOf: QMS },
  'hr-appraisals': { anyOf: QMS },
  'hr-audits': { anyOf: QMS },
  'hr-ncrs': {
    anyOf: QMS,
    filter: access =>
      has(access, Permissions.HR_VIEW_RESTRICTED_CAPA) ? null : { isRestricted: { $ne: true } },
  },
  'hr-disciplinary-actions': { anyOf: [Permissions.HR_MANAGE_DISCIPLINARY] },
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
 * Personal identifiers, face data and document file keys: never sent to the
 * model. A photo's storage key (sharedData.imageKey) is allowed: it only
 * tells whether a person has a photo, and the photo itself never reaches the
 * model.
 */
const IDENTIFIER_FIELDS = [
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
];

/** Pay on employee and employment-event records. */
const PAY_FIELDS = [
  'salary',
  'benefits',
  'fromSalary',
  'toSalary',
  'fromBenefits',
  'toBenefits',
  'basisSalary',
];

export function hiddenFields(access: AiAccess): ReadonlySet<string> {
  return new Set(
    has(access, Permissions.HR_VIEW_PAYROLL) ? IDENTIFIER_FIELDS : [...IDENTIFIER_FIELDS, ...PAY_FIELDS]
  );
}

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
  scan(pipeline, hiddenFields(access));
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
    `- Employees and their employment history: ${yesNo(Permissions.HR_VIEW_EMPLOYEES)}`,
    `- Attendance and leave: ${yesNo(Permissions.HR_VIEW_TIME_ATTENDANCE)}`,
    `- Payroll (salaries, pay changes, loans, bonuses): ${yesNo(Permissions.HR_VIEW_PAYROLL)}`,
    `- Quality records (competence, training, documents, appraisals, audits, NCRs): ${yesNo(Permissions.HR_VIEW_QMS)}`,
    `- Restricted NCRs (such as grievances): ${yesNo(Permissions.HR_VIEW_RESTRICTED_CAPA)}`,
    `- Disciplinary records: ${yesNo(Permissions.HR_MANAGE_DISCIPLINARY)}`,
    '- Personal identifiers (CNIC, phone numbers, addresses, bank details): never available',
  ].join('\n');
}
