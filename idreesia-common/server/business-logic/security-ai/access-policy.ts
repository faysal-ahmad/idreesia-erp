import { VisitorCardStatus, VisitorCardTypes } from 'meteor/idreesia-common/constants/security';
import { Permissions as P } from 'meteor/idreesia-common/constants';
import { isSuperAdmin } from 'meteor/idreesia-common/server/business-logic/admin/users/super-admin';

import { aiError } from './errors';

/**
 * What the Security AI assistant may read for the user asking. Copied from the
 * Correspondence policy (correspondence-ai/access-policy.ts), never shared. The model
 * writes its own MongoDB pipelines on a connection that can read everything, so this is
 * the boundary, enforced on every query whatever the prompt or the model says:
 *
 * - only the collections below, each needing one of its permissions, as on the module's
 *   pages;
 * - forced filters (restricted incidents only with View Restricted Incidents; only
 *   outstanding cards for those who just have a card report), added in front of the
 *   pipeline and of every $lookup, $graphLookup and $unionWith inside it;
 * - people: those who may see visitors can query visitors. Everyone else, and for
 *   anyone who isn't a visitor, only the names of the people their records refer to,
 *   through a $lookup on _id, as the pages show them. Nobody can list other people;
 * - hidden fields (CNICs, contact details, criminal records, face data, photos and storage
 *   keys, card barcodes, camera connections and every HR field): a pipeline that names
 *   one is refused, and they are removed from results. Free text is not hidden, so a
 *   number written in a description can be read;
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

const VISITORS = [P.SECURITY_VIEW_VISITORS, P.SECURITY_CREATE_VISITORS, P.SECURITY_EDIT_VISITORS];
const INCIDENTS = [P.SECURITY_REPORT_INCIDENTS, P.SECURITY_VIEW_INCIDENTS, P.SECURITY_MANAGE_INCIDENTS];
const RESTRICTIONS = [P.SECURITY_VIEW_RESTRICTIONS, P.SECURITY_MANAGE_RESTRICTIONS];
const LOST_FOUND = [P.SECURITY_MANAGE_LOST_FOUND];
const RISKS = [P.SECURITY_VIEW_QMS, P.SECURITY_MANAGE_RISKS];
const INSPECTIONS = [P.SECURITY_VIEW_QMS, P.SECURITY_MANAGE_INSPECTIONS];
const EVENTS = [P.SECURITY_VIEW_EVENTS, P.SECURITY_MANAGE_EVENTS];
const SETUP = [P.SECURITY_MANAGE_SETUP_DATA];
const SECURITY_SERVER = [
  P.SECURITY_VIEW_SECURITY_SERVER_DATA,
  P.SECURITY_MANAGE_SECURITY_SERVER_DATA,
];
const VISITOR_REPORT = [P.SECURITY_VIEW_VISITOR_REPORT];
const CARD_REPORTS = [P.SECURITY_VIEW_BAGGAGE_REPORT, P.SECURITY_VIEW_PARKING_REPORT];
const CARD_ISSUERS = [
  P.SECURITY_ADD_NIGHT_STAY,
  P.SECURITY_ISSUE_BAGGAGE_CARD,
  P.SECURITY_ISSUE_PARKING_CARD,
];

type Filter = Record<string, unknown>;

interface CollectionPolicy {
  /** The user needs one of these. A Manage permission includes its View. */
  anyOf: string[];
  /** Rows the user may see; null for all. */
  filter?: (access: AiAccess) => Filter | null;
}

const hasAny = (access: AiAccess, permissions: string[]) =>
  permissions.some(permission => access.permissions.has(permission));

/** The Baggage and Parking Reports list the cards of their type that are still out. */
function cardFilter(access: AiAccess): Filter | null {
  if (hasAny(access, [...VISITORS, ...VISITOR_REPORT])) return null;
  const types = [
    ...(hasAny(access, [P.SECURITY_VIEW_BAGGAGE_REPORT]) ? [VisitorCardTypes.BAGGAGE] : []),
    ...(hasAny(access, [P.SECURITY_VIEW_PARKING_REPORT]) ? [VisitorCardTypes.PARKING] : []),
  ];
  return { cardType: { $in: types }, status: VisitorCardStatus.ISSUED };
}

const PEOPLE = 'common-people';

export const COLLECTION_POLICIES: Record<string, CollectionPolicy> = {
  // Queried directly, only visitors; see peopleJoinStages for the names of others.
  [PEOPLE]: {
    anyOf: [
      ...VISITORS,
      ...VISITOR_REPORT,
      ...CARD_REPORTS,
      ...INCIDENTS,
      ...RESTRICTIONS,
      ...RISKS,
      ...INSPECTIONS,
      ...EVENTS,
    ],
    filter: () => ({ isVisitor: true, deletedAt: { $exists: false } }),
  },
  'security-visitor-stays': { anyOf: [...VISITORS, ...VISITOR_REPORT] },
  'security-visitor-cards': {
    anyOf: [...VISITORS, ...VISITOR_REPORT, ...CARD_REPORTS],
    filter: cardFilter,
  },
  'security-booths': {
    anyOf: [
      ...SETUP,
      ...VISITORS,
      ...VISITOR_REPORT,
      ...CARD_REPORTS,
      ...CARD_ISSUERS,
      ...INCIDENTS,
      ...RISKS,
      ...INSPECTIONS,
    ],
  },

  'security-incidents': {
    anyOf: INCIDENTS,
    filter: access =>
      hasAny(access, [P.SECURITY_VIEW_RESTRICTED_INCIDENTS]) ? null : { isRestricted: { $ne: true } },
  },
  'security-incident-categories': { anyOf: [...SETUP, ...INCIDENTS] },
  'security-areas': {
    anyOf: [...SETUP, ...INCIDENTS, ...LOST_FOUND, ...RISKS, ...INSPECTIONS],
  },
  'security-event-reviews': { anyOf: INCIDENTS },
  'security-restrictions': { anyOf: RESTRICTIONS },
  'security-lost-found-items': { anyOf: LOST_FOUND },
  'security-risks': { anyOf: RISKS },
  'security-inspections': { anyOf: INSPECTIONS },
  'security-inspection-checklists': { anyOf: INSPECTIONS },
  'security-drills': { anyOf: INSPECTIONS },

  'security-events': {
    anyOf: [...EVENTS, ...INCIDENTS, ...LOST_FOUND, ...RISKS, ...INSPECTIONS],
  },
  'security-event-duties': { anyOf: [...EVENTS, ...SETUP] },
  'security-event-karkuns': { anyOf: EVENTS },

  'security-server-alerts': { anyOf: SECURITY_SERVER },
  'security-server-profiles': { anyOf: SECURITY_SERVER },
  'security-server-channels': { anyOf: SECURITY_SERVER },
  'security-server-usage-server-stats': { anyOf: SECURITY_SERVER },
  'security-server-usage-channel-stats': { anyOf: SECURITY_SERVER },
};

/** The permissions that change what the assistant can read. */
const DATA_PERMISSIONS = new Set<string>([
  ...Object.values(COLLECTION_POLICIES).flatMap(policy => policy.anyOf),
  P.SECURITY_VIEW_RESTRICTED_INCIDENTS,
]);

/** What the user may read, from the permissions they hold. */
export function resolveAiAccess(user: AiUser): AiAccess {
  if (user.locked === true) return { permissions: new Set() };
  if (isSuperAdmin(user)) return { permissions: DATA_PERMISSIONS };
  return {
    permissions: new Set((user.permissions ?? []).filter(p => DATA_PERMISSIONS.has(p))),
  };
}

export const canSeeVisitors = (access: AiAccess) => hasAny(access, VISITORS);

export function canReadCollection(access: AiAccess, collection: string) {
  const policy = Object.prototype.hasOwnProperty.call(COLLECTION_POLICIES, collection)
    ? COLLECTION_POLICIES[collection]
    : null;
  return !!policy && hasAny(access, policy.anyOf);
}

export const readableCollections = (access: AiAccess) =>
  Object.keys(COLLECTION_POLICIES).filter(c => canReadCollection(access, c));

/** The rows of a collection the user may see; null for all. */
export const forcedFilter = (access: AiAccess, collection: string): Filter | null =>
  COLLECTION_POLICIES[collection].filter?.(access) ?? null;

/** Never sent to the model. */
const HIDDEN_FIELDS: ReadonlySet<string> = new Set([
  // CNICs
  'cnicNumber',
  'cnicDigits',
  'contactCnic',
  'returnedToCnic',
  'returnedToCnicNumber',
  // Contact details
  'phoneNumber',
  'phoneDigits',
  'contactPhone',
  'returnedToPhone',
  'contactNumber1',
  'contactNumber2',
  'contactNumber1Subscribed',
  'contactNumber2Subscribed',
  'currentAddress',
  'permanentAddress',
  'emailAddress',
  'criminalRecord',
  // Faces, photos and files
  'imageVectorData',
  'imageKey',
  'imageThumbnailKey',
  'thumbnailKey',
  'returnedToImageKey',
  'fileKey',
  // Barcodes that work as a card
  'cardBarcodeId',
  'dutyCardBarcodeId',
  // How to open a camera's feed, with its password
  'connection',
  // HR's data about a person who is also a visitor
  'employeeData',
  'karkunData',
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

/** Field path segments of a string such as "$sharedData.name" or "people.role". */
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
  const filter = forcedFilter(access, collection);
  return filter ? [{ $match: filter }] : [];
}

/** People can only be listed by those who may see visitors. */
function requirePeopleListing(access: AiAccess, collection: string) {
  if (collection === PEOPLE && !canSeeVisitors(access)) {
    throw aiError(
      `This user can only read the names in "${PEOPLE}", through a $lookup with a localField and foreignField "_id".`,
      'FORBIDDEN'
    );
  }
}

/**
 * Put in front of a $lookup of people by _id: the name of whoever the record refers to, and
 * for those who may see visitors, the rest of a visitor.
 */
function peopleJoinStages(access: AiAccess): Stage[] {
  const existing = { $match: { deletedAt: { $exists: false } } };
  if (!canSeeVisitors(access)) return [existing, { $project: { 'sharedData.name': 1 } }];
  const nameOnly = { _id: '$_id', sharedData: { name: '$sharedData.name' } };
  return [
    existing,
    { $replaceWith: { $cond: [{ $eq: ['$isVisitor', true] }, '$$ROOT', nameOnly] } },
  ];
}

const isJoinById = (body: Record<string, unknown>) =>
  typeof body.localField === 'string' && body.foreignField === '_id';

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
        if (from === PEOPLE && isJoinById(body)) {
          const inner = rewrite(access, from, body.pipeline ?? [], false);
          return { $lookup: { ...body, pipeline: [...peopleJoinStages(access), ...inner] } };
        }
        requirePeopleListing(access, from);
        const inner = rewrite(access, from, body.pipeline ?? [], true);
        return { $lookup: { ...body, pipeline: inner } };
      }
      case '$graphLookup': {
        if (!isPlainObject(body)) throw aiError('$graphLookup needs an object.', 'BAD_USER_INPUT');
        const from = requireCollection(access, body.from);
        requirePeopleListing(access, from);
        const filter = forcedFilter(access, from);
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
        requirePeopleListing(access, coll);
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
  requirePeopleListing(access, collection);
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
  const yesNo = (permissions: string[]) => (hasAny(access, permissions) ? 'yes' : 'no');
  let cards = yesNo([...VISITORS, ...VISITOR_REPORT]);
  if (cards === 'no' && hasAny(access, CARD_REPORTS)) {
    cards = `only outstanding ones (${[
      ...(hasAny(access, [P.SECURITY_VIEW_BAGGAGE_REPORT]) ? ['baggage'] : []),
      ...(hasAny(access, [P.SECURITY_VIEW_PARKING_REPORT]) ? ['parking'] : []),
    ].join(', ')})`;
  }
  let incidents = yesNo(INCIDENTS);
  if (incidents === 'yes' && !hasAny(access, [P.SECURITY_VIEW_RESTRICTED_INCIDENTS])) {
    incidents = 'yes, except restricted ones';
  }
  return [
    `- Visitors: ${yesNo(VISITORS)}`,
    `- Night stays: ${yesNo([...VISITORS, ...VISITOR_REPORT])}`,
    `- Baggage and parking cards: ${cards}`,
    `- Incidents: ${incidents}`,
    `- Ban / watch list: ${yesNo(RESTRICTIONS)}`,
    `- Lost and found: ${yesNo(LOST_FOUND)}`,
    `- Risk register: ${yesNo(RISKS)}`,
    `- Inspections and drills: ${yesNo(INSPECTIONS)}`,
    `- Events' karkuns and duties: ${yesNo(EVENTS)}`,
    `- Security server alerts, profiles, channels and usage: ${yesNo(SECURITY_SERVER)}`,
    '- CNICs, phone numbers, addresses, photos, criminal records and camera connections: never available here',
    '- What is in attached files, and which staff member did something: never available here',
    '- Anything else about karkuns and employees than the name of one a Security record refers to: never available here',
  ].join('\n');
}
