import { endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  SECURITY_RESTRICTION_OVERRIDE_OPERATION,
  SECURITY_RESTRICTION_SCOPES,
  SECURITY_RESTRICTION_TYPES,
  SecurityRestrictionMatch,
  SecurityRestrictionState as State,
  SecurityRestrictionStatus as Status,
  type SecurityRestrictionCardKindValue,
  type SecurityRestrictionMatchValue,
  type SecurityRestrictionStateValue,
} from 'meteor/idreesia-common/constants/security';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityIncidents,
  SecurityRestrictions as Restrictions,
  type SecurityRestrictionDocument as RestrictionDocument,
} from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { visibleSecurityIncidentSelector, type SecurityIncidentAccess } from './incidents';
import {
  cleanText,
  parseSecurityDate,
  setAndUnset,
  type ActingUser,
  type DateInput,
} from './internal';

/*
 * The ban / watch list. An entry names a person on record (visitor, karkun
 * or employee) or anyone else by name with their CNIC or phone number. It
 * is matched by the person, their CNIC (all 13 digits) or a phone number
 * (its last 10 digits, so 0300-… and +92 300… agree).
 *
 * Booths and visitor registration call checkSecurityRestrictions and warn;
 * nothing is blocked. When a card is issued to someone on the list anyway,
 * recordSecurityRestrictionOverrides writes it to the entry's audit log.
 *
 * Entries are never sent to the security server.
 */

const conflict = () =>
  securityError('CONFLICT', 'This entry was changed by someone else. Reload and try again.');

/** A CNIC's 13 digits, or null when it isn't one (blank, all zeros). */
export function normalizeCnic(value?: string | null): string | null {
  const digits = (value ?? '').replace(/\D/g, '');
  if (digits.length !== 13 || /^0+$/.test(digits)) return null;
  return digits;
}

/** A phone number's last 10 digits, or null when it has fewer. */
export function normalizePhone(value?: string | null): string | null {
  const digits = (value ?? '').replace(/\D/g, '');
  if (digits.length < 10 || /^0+$/.test(digits)) return null;
  return digits.slice(-10);
}

/** Where a restriction stands at the time given. */
export function securityRestrictionState(
  restriction: Pick<RestrictionDocument, 'status' | 'effectiveFrom' | 'effectiveTo'>,
  now = new Date()
): SecurityRestrictionStateValue {
  if (restriction.status === Status.LIFTED) return State.LIFTED;
  if (restriction.effectiveFrom > now) return State.UPCOMING;
  if (restriction.effectiveTo && restriction.effectiveTo < now) return State.EXPIRED;
  return State.ACTIVE;
}

/** Mongo selector for the restrictions in a state at the time given. */
function stateSelector(state: string, now: Date): Record<string, unknown> {
  switch (state) {
    case State.LIFTED:
      return { status: Status.LIFTED };
    case State.UPCOMING:
      return { status: Status.ACTIVE, effectiveFrom: { $gt: now } };
    case State.EXPIRED:
      return { status: Status.ACTIVE, effectiveTo: { $lt: now } };
    case State.ACTIVE:
      return {
        status: Status.ACTIVE,
        effectiveFrom: { $lte: now },
        $or: [{ effectiveTo: null }, { effectiveTo: { $gte: now } }],
      };
    default:
      throw securityError('BAD_USER_INPUT', 'That is not a known state of a restriction.');
  }
}

interface PersonIdentifiers {
  cnicDigits: string | null;
  phoneDigits: string[];
}

/** The CNIC and phone numbers on a person's record, normalised. */
async function identifiersOfPerson(personId: string): Promise<PersonIdentifiers | null> {
  const person = (await People.findOneAsync(
    { _id: { $eq: personId }, deletedAt: { $exists: false } },
    {
      fields: {
        'sharedData.cnicNumber': 1,
        'sharedData.contactNumber1': 1,
        'sharedData.contactNumber2': 1,
      },
    }
  )) as
    | {
        sharedData?: {
          cnicNumber?: string | null;
          contactNumber1?: string | null;
          contactNumber2?: string | null;
        };
      }
    | undefined;
  if (!person) return null;
  const shared = person.sharedData ?? {};
  return {
    cnicDigits: normalizeCnic(shared.cnicNumber),
    phoneDigits: [normalizePhone(shared.contactNumber1), normalizePhone(shared.contactNumber2)]
      .filter((phone): phone is string => !!phone)
      .filter((phone, index, all) => all.indexOf(phone) === index),
  };
}

// ---------------------------------------------------------------------------
// Adding and changing entries
// ---------------------------------------------------------------------------

export interface SecurityRestrictionValues {
  personId?: string | null;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  type: string;
  reason: string;
  scope: string;
  incidentIds?: string[] | null;
  effectiveFrom?: DateInput;
  effectiveTo?: DateInput;
}

async function cleanRestriction(
  values: SecurityRestrictionValues,
  incidentAccess: SecurityIncidentAccess,
  existing?: RestrictionDocument
) {
  if (!(SECURITY_RESTRICTION_TYPES as string[]).includes(values.type)) {
    throw securityError('BAD_USER_INPUT', 'Please choose whether they are banned or watched.');
  }
  if (!(SECURITY_RESTRICTION_SCOPES as string[]).includes(values.scope)) {
    throw securityError('BAD_USER_INPUT', 'Please choose where the restriction applies.');
  }
  const reason = cleanText(values.reason);
  if (!reason) throw securityError('BAD_USER_INPUT', 'Please give the reason.');

  const personId = cleanText(values.personId) ?? null;
  let person: Record<string, unknown>;
  if (personId) {
    const identifiers = await identifiersOfPerson(personId);
    if (!identifiers) throw securityError('NOT_FOUND', 'That person was not found.');
    // A person on record is matched by their record's CNIC and phones.
    person = {
      personId,
      name: null,
      cnicNumber: null,
      phoneNumber: null,
      cnicDigits: identifiers.cnicDigits,
      phoneDigits: identifiers.phoneDigits.length ? identifiers.phoneDigits : null,
    };
  } else {
    const name = cleanText(values.name);
    if (!name) throw securityError('BAD_USER_INPUT', 'Pick the person, or enter their name.');
    const cnicNumber = cleanText(values.cnicNumber) ?? null;
    const phoneNumber = cleanText(values.phoneNumber) ?? null;
    const cnicDigits = normalizeCnic(cnicNumber);
    const phoneDigits = normalizePhone(phoneNumber);
    if (cnicNumber && !cnicDigits) {
      throw securityError('BAD_USER_INPUT', 'That CNIC number is not valid.');
    }
    if (phoneNumber && !phoneDigits) {
      throw securityError('BAD_USER_INPUT', 'That phone number is not valid.');
    }
    if (!cnicDigits && !phoneDigits) {
      throw securityError(
        'BAD_USER_INPUT',
        'Enter their CNIC or phone number, so that they can be recognised.'
      );
    }
    person = {
      personId: null,
      name,
      cnicNumber,
      phoneNumber,
      cnicDigits,
      phoneDigits: phoneDigits ? [phoneDigits] : null,
    };
  }

  const effectiveFrom = startOfDay(
    parseSecurityDate(values.effectiveFrom) ?? existing?.effectiveFrom ?? new Date()
  );
  const to = parseSecurityDate(values.effectiveTo);
  const effectiveTo = to ? endOfDay(to) : null;
  if (effectiveTo && effectiveTo < effectiveFrom) {
    throw securityError('BAD_USER_INPUT', 'The end date can not be before the start date.');
  }

  const incidentIds = [...new Set((values.incidentIds ?? []).map(id => id?.trim()).filter(Boolean))];
  // Incidents already linked stay, even ones the user can't see; new ones must be visible.
  const added = incidentIds.filter(id => !existing?.incidentIds.includes(id));
  if (added.length) {
    const found = await SecurityIncidents.find(
      { _id: { $in: added }, ...visibleSecurityIncidentSelector(incidentAccess) },
      { fields: { _id: 1 } }
    ).countAsync();
    if (found !== added.length) throw securityError('NOT_FOUND', 'That incident was not found.');
  }

  return {
    ...person,
    type: values.type,
    reason,
    scope: values.scope,
    incidentIds,
    effectiveFrom,
    effectiveTo,
  };
}

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType: EntityType.SECURITY_RESTRICTION,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

async function requireRestriction(_id: string) {
  const restriction = await Restrictions.findOneAsync({ _id: { $eq: _id } });
  if (!restriction) throw securityError('NOT_FOUND', 'That entry was not found.');
  return restriction;
}

/** Bans or watches someone. */
export async function createSecurityRestriction(
  values: SecurityRestrictionValues,
  incidentAccess: SecurityIncidentAccess,
  user: ActingUser
) {
  const clean = await cleanRestriction(values, incidentAccess);
  return runInTransaction(async () => {
    const date = new Date();
    const { $set } = setAndUnset(clean);
    const _id = await Restrictions.insertAsync({
      ...($set as unknown as RestrictionDocument),
      incidentIds: clean.incidentIds,
      status: Status.ACTIVE,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(_id, OperationType.CREATE, user, $set);
    return Restrictions.findOneAsync(_id);
  });
}

/** Changes an entry that hasn't been lifted. */
export async function updateSecurityRestriction(
  _id: string,
  version: number,
  values: SecurityRestrictionValues,
  incidentAccess: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const existing = await requireRestriction(_id);
    if (existing.status === Status.LIFTED) {
      throw securityError('CONFLICT', 'This entry has been lifted and can no longer be changed.');
    }
    if (existing.version !== version) throw conflict();
    const clean = await cleanRestriction(values, incidentAccess, existing);
    const { $set, $unset } = setAndUnset(clean);
    const changed = await Restrictions.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version } },
      {
        $set: { ...$set, incidentIds: clean.incidentIds, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys($unset).length ? { $unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) throw conflict();
    await audit(_id, OperationType.UPDATE, user, { ...$set, removed: Object.keys($unset) });
    return Restrictions.findOneAsync(_id);
  });
}

/** Ends a restriction early. The reason is kept. */
export async function liftSecurityRestriction(
  _id: string,
  reason: string | null | undefined,
  user: ActingUser
) {
  const liftedReason = cleanText(reason);
  if (!liftedReason) throw securityError('BAD_USER_INPUT', 'Say why the restriction is lifted.');
  return runInTransaction(async () => {
    const existing = await requireRestriction(_id);
    const date = new Date();
    const changed = await Restrictions.updateAsync(
      { _id: { $eq: _id }, status: Status.ACTIVE },
      {
        $set: {
          status: Status.LIFTED,
          liftedAt: date,
          liftedBy: user._id,
          liftedReason,
          updatedAt: date,
          updatedBy: user._id,
        },
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw securityError('CONFLICT', `This entry has already been lifted.`, {
        status: existing.status,
      });
    }
    await audit(_id, OperationType.UPDATE, user, { status: Status.LIFTED, liftedReason });
    return Restrictions.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Checking someone against the list
// ---------------------------------------------------------------------------

export interface SecurityRestrictionCheck {
  /** The person on record being registered or issued a card. */
  personId?: string | null;
  cnicNumber?: string | null;
  phoneNumbers?: Array<string | null | undefined> | null;
}

export type SecurityRestrictionMatchResult = RestrictionDocument & {
  matchedBy: SecurityRestrictionMatchValue;
};

/**
 * The restrictions in force now that match the person: by their record, by
 * their CNIC, or by one of their phone numbers. A person on record also
 * matches through the CNIC and phones on their record, and anyone with the
 * CNIC or phone given matches through their record. Banned entries come first.
 */
export async function checkSecurityRestrictions(
  check: SecurityRestrictionCheck,
  now = new Date()
): Promise<SecurityRestrictionMatchResult[]> {
  const personIds = new Set<string>();
  const cnics = new Set<string>();
  const phones = new Set<string>();

  const personId = cleanText(check.personId);
  if (personId) {
    personIds.add(personId);
    const identifiers = await identifiersOfPerson(personId);
    if (identifiers?.cnicDigits) cnics.add(identifiers.cnicDigits);
    identifiers?.phoneDigits.forEach(phone => phones.add(phone));
  }
  const cnic = normalizeCnic(check.cnicNumber);
  if (cnic) cnics.add(cnic);
  (check.phoneNumbers ?? []).forEach(value => {
    const phone = normalizePhone(value);
    if (phone) phones.add(phone);
  });
  if (!personIds.size && !cnics.size && !phones.size) return [];

  const or: Record<string, unknown>[] = [];
  if (personIds.size) or.push({ personId: { $in: [...personIds] } });
  if (cnics.size) or.push({ cnicDigits: { $in: [...cnics] } });
  if (phones.size) or.push({ phoneDigits: { $in: [...phones] } });
  const restrictions = await Restrictions.find({
    $and: [stateSelector(State.ACTIVE, now), { $or: or }],
  }).fetchAsync();

  return restrictions
    .map(restriction => {
      let matchedBy: SecurityRestrictionMatchValue = SecurityRestrictionMatch.PHONE;
      if (restriction.personId && personIds.has(restriction.personId)) {
        matchedBy = SecurityRestrictionMatch.PERSON;
      } else if (restriction.cnicDigits && cnics.has(restriction.cnicDigits)) {
        matchedBy = SecurityRestrictionMatch.CNIC;
      }
      return { ...restriction, matchedBy };
    })
    .sort((a, b) => Number(b.type === 'banned') - Number(a.type === 'banned'));
}

export interface SecurityRestrictionCardIssue {
  personId: string;
  cardKind: SecurityRestrictionCardKindValue;
  cardId: string;
  cardNumber?: string | null;
  boothId?: string | null;
}

/**
 * Records a card issued to someone on the ban / watch list, against each
 * restriction they match. The booth was warned; issuing it anyway is the
 * guard's decision, and this is its trail. A failure here never stops the
 * card: it is logged instead.
 */
export async function recordSecurityRestrictionOverrides(
  issue: SecurityRestrictionCardIssue,
  user: ActingUser
) {
  try {
    const matches = await checkSecurityRestrictions({ personId: issue.personId });
    for (const restriction of matches) {
      await audit(restriction._id, SECURITY_RESTRICTION_OVERRIDE_OPERATION, user, {
        personId: issue.personId,
        cardKind: issue.cardKind,
        cardId: issue.cardId,
        cardNumber: issue.cardNumber ?? null,
        boothId: issue.boothId ?? null,
        restrictionType: restriction.type,
        matchedBy: restriction.matchedBy,
      });
    }
    return matches.length;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Could not record a card issued despite a restriction', error);
    return 0;
  }
}

export interface SecurityRestrictionOverride {
  _id: string;
  at: Date;
  by: string;
  personId?: string | null;
  cardKind?: string | null;
  cardId?: string | null;
  cardNumber?: string | null;
  boothId?: string | null;
}

/** The cards issued to the person despite this restriction, latest first. */
export async function getSecurityRestrictionOverrides(
  restrictionId: string
): Promise<SecurityRestrictionOverride[]> {
  const entries = (await AuditLogs.find(
    {
      entityType: EntityType.SECURITY_RESTRICTION,
      entityId: { $eq: restrictionId },
      operationType: SECURITY_RESTRICTION_OVERRIDE_OPERATION,
    },
    { sort: { operationTime: -1 }, limit: 200 }
  ).fetchAsync()) as Array<{
    _id: string;
    operationTime: Date;
    operationBy: string;
    auditValues?: Record<string, unknown>;
  }>;
  return entries.map(entry => {
    const values = entry.auditValues ?? {};
    const text = (key: string) => (typeof values[key] === 'string' ? (values[key] as string) : null);
    return {
      _id: entry._id,
      at: entry.operationTime,
      by: entry.operationBy,
      personId: text('personId'),
      cardKind: text('cardKind'),
      cardId: text('cardId'),
      cardNumber: text('cardNumber'),
      boothId: text('boothId'),
    };
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getSecurityRestriction(_id: string) {
  return Restrictions.findOneAsync({ _id: { $eq: _id } });
}

export interface SecurityRestrictionFilter {
  /** Name, CNIC or phone number contains this. */
  text?: string | null;
  type?: string | null;
  /** upcoming, active, expired or lifted. */
  state?: string | null;
  personId?: string | null;
  incidentId?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchSecurityRestrictions(
  filter: SecurityRestrictionFilter,
  now = new Date()
) {
  const and: Record<string, unknown>[] = [];
  if (filter.state) and.push(stateSelector(filter.state, now));
  if (filter.type) and.push({ type: { $eq: filter.type } });
  if (filter.personId) and.push({ personId: { $eq: filter.personId } });
  if (filter.incidentId) and.push({ incidentIds: { $eq: filter.incidentId } });
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    const or: Record<string, unknown>[] = [
      { name: pattern },
      { cnicNumber: pattern },
      { phoneNumber: pattern },
    ];
    const cnic = normalizeCnic(text);
    if (cnic) or.push({ cnicDigits: cnic });
    const phone = normalizePhone(text);
    if (phone) or.push({ phoneDigits: phone });
    // People on record are found by the name on their record.
    const people = (await People.find(
      { 'sharedData.name': pattern },
      { fields: { _id: 1 }, limit: 500 }
    ).fetchAsync()) as Array<{ _id: string }>;
    if (people.length) or.push({ personId: { $in: people.map(person => person._id) } });
    and.push({ $or: or });
  }
  const selector = and.length ? { $and: and } : {};
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Restrictions.find(selector, {
      sort: { effectiveFrom: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Restrictions.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** The restrictions on a person, any state, latest first (their visitor page). */
export async function getSecurityRestrictionsOfPerson(personId: string) {
  return Restrictions.find(
    { personId: { $eq: personId } },
    { sort: { effectiveFrom: -1 } }
  ).fetchAsync();
}

/** The indexes the list, its filters and the booth check rely on. */
export async function ensureSecurityRestrictionIndexes() {
  const raw = Restrictions.rawCollection();
  await raw.createIndex({ personId: 1 });
  await raw.createIndex({ cnicDigits: 1 });
  await raw.createIndex({ phoneDigits: 1 });
  await raw.createIndex({ incidentIds: 1 });
  await raw.createIndex({ status: 1, effectiveFrom: -1 });
}
