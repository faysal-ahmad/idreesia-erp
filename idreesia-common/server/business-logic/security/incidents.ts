import { endOfDay, startOfDay } from 'date-fns';
import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  OPEN_SECURITY_INCIDENT_STATUSES as OPEN_STATUSES,
  SECURITY_INCIDENT_ACTION_TYPES,
  SECURITY_INCIDENT_PERSON_ROLES,
  SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES,
  SECURITY_INCIDENT_SEVERITIES,
  SECURITY_INCIDENT_SOURCES,
  SecurityIncidentSource,
  SecurityIncidentStatus as Status,
} from 'meteor/idreesia-common/constants/security/incidents';
import { SecurityRiskStatus } from 'meteor/idreesia-common/constants/security/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityCounters,
  SecurityEvents,
  SecurityFiles,
  SecurityIncidentCategories,
  SecurityIncidents as Incidents,
  SecurityRisks,
  type SecurityIncidentDocument as IncidentDocument,
  type SecurityIncidentPerson,
} from 'meteor/idreesia-common/server/collections/security';
import {
  searchPickerPeople,
  type PickerPeopleParams,
} from 'meteor/idreesia-common/server/business-logic/common/people/picker-people';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import {
  cleanText,
  parseSecurityDate,
  requireSecurityDate,
  requireText,
  setAndUnset,
  type ActingUser,
  type DateInput,
} from './internal';
import { nextSecurityNumber } from './security-numbering';

/*
 * Security incidents: what happened and where, who was involved, a running
 * timeline, the investigation and the corrective actions.
 *
 * reported → investigating → action-planned (needs the root cause and at
 * least one action) → implemented (every action done) → verified (the
 * actions worked) → closed. A verification that finds the actions did not
 * work sends it back to action-planned. One that needs no action is closed
 * from reported or investigating with the reason. Anything before closed can
 * be cancelled. A closed incident is read-only until it is reopened, which
 * takes it back to investigating.
 *
 * A restricted incident is hidden from everyone without the restricted
 * permission: callers pass `canSeeRestricted`, and a hidden one behaves as if
 * it did not exist.
 */

export interface SecurityIncidentAccess {
  canSeeRestricted: boolean;
}

const LABEL = 'This incident';

// A time a little ahead of now still counts as now (clocks differ).
const CLOCK_SLACK_MS = 5 * 60 * 1000;

/** Mongo selector for the incidents the caller may see. */
export const visibleSecurityIncidentSelector = ({ canSeeRestricted }: SecurityIncidentAccess) =>
  canSeeRestricted ? {} : { isRestricted: { $ne: true } };

// A restricted incident's audit entries carry no details, since the audit log
// is read more widely than the incident itself.
const audit = (
  incident: Pick<IncidentDocument, '_id' | 'isRestricted'>,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: incident._id,
    entityType: EntityType.SECURITY_INCIDENT,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues: incident.isRestricted
      ? { restricted: true, ...(auditValues.status ? { status: auditValues.status } : {}) }
      : auditValues,
  });

async function requireIncident(_id: string, access: SecurityIncidentAccess) {
  const incident = await Incidents.findOneAsync({
    _id: { $eq: _id },
    ...visibleSecurityIncidentSelector(access),
  });
  if (!incident) throw securityError('NOT_FOUND', 'That incident was not found.');
  return incident;
}

function assertOpen(incident: IncidentDocument) {
  if (!(OPEN_STATUSES as string[]).includes(incident.status)) {
    throw securityError(
      'CONFLICT',
      `${LABEL} is ${incident.status} and can no longer be changed.`
    );
  }
}

const conflict = () =>
  securityError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);

function assertVersion(incident: IncidentDocument, version: number) {
  if (incident.version !== version) throw conflict();
}

function assertNotFuture(date: Date, what: string) {
  if (date.getTime() > Date.now() + CLOCK_SLACK_MS) {
    throw securityError('BAD_USER_INPUT', `The ${what} can not be in the future.`);
  }
}

/** Writes fields of an incident only if nobody changed it since it was read. */
async function saveIncident(
  incident: IncidentDocument,
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown>,
  unset: Record<string, ''> = {}
) {
  const changed = await Incidents.updateAsync(
    { _id: { $eq: incident._id }, version: { $eq: incident.version } },
    {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) throw conflict();
  await audit(
    { _id: incident._id, isRestricted: incident.isRestricted || !!fields.isRestricted },
    OperationType.UPDATE,
    user,
    auditValues
  );
  return Incidents.findOneAsync(incident._id);
}

async function assertPersonExists(personId: string, what: string) {
  const person = await People.findOneAsync(
    { _id: { $eq: personId }, deletedAt: { $exists: false } },
    { fields: { _id: 1 } }
  );
  if (!person) throw securityError('NOT_FOUND', `${what} was not found.`);
}

// ---------------------------------------------------------------------------
// The incident's details
// ---------------------------------------------------------------------------

export interface SecurityIncidentPersonValues {
  role: string;
  personId?: string | null;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  notes?: string | null;
}

async function cleanPerson(values: SecurityIncidentPersonValues) {
  if (!(SECURITY_INCIDENT_PERSON_ROLES as string[]).includes(values.role)) {
    throw securityError('BAD_USER_INPUT', 'Please choose the part the person played.');
  }
  const personId = cleanText(values.personId) ?? null;
  if (personId) await assertPersonExists(personId, 'That person');
  const name = cleanText(values.name) ?? null;
  if (!personId && !name) {
    throw securityError('BAD_USER_INPUT', 'Pick the person, or enter their name.');
  }
  // A person on record keeps their own name and details; only notes are added.
  return {
    role: values.role,
    personId,
    name: personId ? null : name,
    cnicNumber: personId ? null : cleanText(values.cnicNumber) ?? null,
    phoneNumber: personId ? null : cleanText(values.phoneNumber) ?? null,
    notes: cleanText(values.notes) ?? null,
  };
}

const withoutNulls = <T extends Record<string, unknown>>(values: T) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value != null)) as T;

export interface SecurityIncidentValues {
  title: string;
  occurredAt: DateInput;
  categoryId: string;
  severity: string;
  eventId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  locationText?: string | null;
  description: string;
  immediateActionTaken?: string | null;
  isRestricted?: boolean | null;
  /** The risk on the register this incident is an occurrence of. */
  riskId?: string | null;
}

async function cleanIncident(
  values: SecurityIncidentValues,
  access: SecurityIncidentAccess,
  existing?: IncidentDocument
) {
  if (!(SECURITY_INCIDENT_SEVERITIES as string[]).includes(values.severity)) {
    throw securityError('BAD_USER_INPUT', 'Please choose the severity.');
  }
  const isRestricted = !!values.isRestricted;
  if (isRestricted !== !!existing?.isRestricted && !access.canSeeRestricted) {
    throw securityError(
      'FORBIDDEN',
      'Only users who can see restricted incidents can restrict one.'
    );
  }
  const categoryId = requireText(values.categoryId, 'The category');
  const category = await SecurityIncidentCategories.findOneAsync({ _id: { $eq: categoryId } });
  // An inactive category can stay on the incidents that already have it.
  if (!category || (!category.isActive && existing?.categoryId !== categoryId)) {
    throw securityError('NOT_FOUND', 'That category was not found.');
  }
  const eventId = cleanText(values.eventId) ?? null;
  if (eventId && !(await SecurityEvents.findOneAsync({ _id: { $eq: eventId } }))) {
    throw securityError('NOT_FOUND', 'That event was not found.');
  }
  const boothId = cleanText(values.boothId) ?? null;
  if (boothId && !(await SecurityBooths.findOneAsync({ _id: { $eq: boothId } }))) {
    throw securityError('NOT_FOUND', 'That booth was not found.');
  }
  const areaId = cleanText(values.areaId) ?? null;
  if (areaId) {
    const area = await SecurityAreas.findOneAsync({ _id: { $eq: areaId } });
    if (!area || (!area.isActive && existing?.areaId !== areaId)) {
      throw securityError('NOT_FOUND', 'That area was not found.');
    }
  }
  const riskId = cleanText(values.riskId) ?? null;
  if (riskId && riskId !== existing?.riskId) {
    // A closed risk can stay on the incidents that already have it.
    const risk = await SecurityRisks.findOneAsync({ _id: { $eq: riskId } });
    if (!risk || risk.status !== SecurityRiskStatus.ACTIVE) {
      throw securityError('NOT_FOUND', 'That risk was not found, or it is closed.');
    }
  }
  const occurredAt = requireSecurityDate(values.occurredAt, 'time it happened');
  assertNotFuture(occurredAt, 'time it happened');
  const description = cleanText(values.description);
  if (!description) throw securityError('BAD_USER_INPUT', 'Please describe what happened.');
  return {
    title: requireText(values.title, 'Title'),
    occurredAt,
    categoryId,
    severity: values.severity,
    eventId,
    boothId,
    areaId,
    locationText: cleanText(values.locationText) ?? null,
    riskId,
    description,
    immediateActionTaken: cleanText(values.immediateActionTaken) ?? null,
    isRestricted,
  };
}

export interface NewSecurityIncidentValues extends SecurityIncidentValues {
  people?: SecurityIncidentPersonValues[] | null;
  source?: string | null;
  sourceRefId?: string | null;
}

/** Reports an incident. The reporter can name the people involved straight away. */
export async function createSecurityIncident(
  values: NewSecurityIncidentValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const clean = await cleanIncident(values, access);
  const source = values.source ?? SecurityIncidentSource.DIRECT;
  if (!(SECURITY_INCIDENT_SOURCES as string[]).includes(source)) {
    throw securityError('BAD_USER_INPUT', 'That is not a known source of incidents.');
  }
  const people: SecurityIncidentPerson[] = [];
  for (const person of values.people ?? []) {
    people.push({ _id: Random.id(), ...withoutNulls(await cleanPerson(person)) });
  }
  return runInTransaction(async () => {
    const date = new Date();
    const { $set } = setAndUnset({
      ...clean,
      source,
      sourceRefId: cleanText(values.sourceRefId) ?? null,
    });
    const incidentNo = await nextSecurityNumber('SEC-INC', clean.occurredAt);
    const _id = await Incidents.insertAsync({
      ...($set as typeof clean & { source: string }),
      incidentNo,
      reportedAt: date,
      reportedBy: user._id,
      status: Status.REPORTED,
      people,
      timeline: [],
      actions: [],
      verifications: [],
      reopenings: [],
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit({ _id, isRestricted: clean.isRestricted }, OperationType.CREATE, user, {
      incidentNo,
      ...$set,
      people,
    });
    return Incidents.findOneAsync(_id);
  });
}

/** Changes an unfinished incident's details. */
export async function updateSecurityIncident(
  _id: string,
  version: number,
  values: SecurityIncidentValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    assertOpen(incident);
    assertVersion(incident, version);
    const clean = await cleanIncident(values, access, incident);
    const { $set, $unset } = setAndUnset(clean);
    return saveIncident(incident, $set, user, $set, $unset);
  });
}

// ---------------------------------------------------------------------------
// People involved
// ---------------------------------------------------------------------------

export async function addSecurityIncidentPerson(
  incidentId: string,
  values: SecurityIncidentPersonValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const person = { _id: Random.id(), ...withoutNulls(await cleanPerson(values)) };
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertOpen(incident);
    return saveIncident(incident, { people: [...incident.people, person] }, user, {
      addedPerson: person,
    });
  });
}

export async function updateSecurityIncidentPerson(
  incidentId: string,
  entryId: string,
  values: SecurityIncidentPersonValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const person = { _id: entryId, ...withoutNulls(await cleanPerson(values)) };
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertOpen(incident);
    if (!incident.people.some(item => item._id === entryId)) {
      throw securityError('NOT_FOUND', 'That person was not found on the incident.');
    }
    const people = incident.people.map(item => (item._id === entryId ? person : item));
    return saveIncident(incident, { people }, user, { updatedPerson: person });
  });
}

export async function removeSecurityIncidentPerson(
  incidentId: string,
  entryId: string,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertOpen(incident);
    const existing = incident.people.find(item => item._id === entryId);
    if (!existing) throw securityError('NOT_FOUND', 'That person was not found on the incident.');
    const people = incident.people.filter(item => item._id !== entryId);
    return saveIncident(incident, { people }, user, { removedPerson: existing });
  });
}

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

/**
 * Adds an entry to the timeline. Entries are never changed or removed, and
 * adding one doesn't change the version, so it never clashes with an edit.
 */
export async function addSecurityIncidentTimelineEntry(
  incidentId: string,
  text: string,
  at: DateInput,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const entryText = cleanText(text);
  if (!entryText) throw securityError('BAD_USER_INPUT', 'Please enter what happened.');
  const date = parseSecurityDate(at) ?? new Date();
  assertNotFuture(date, 'time');
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertOpen(incident);
    const entry = { _id: Random.id(), at: date, text: entryText, by: user._id };
    await Incidents.updateAsync(
      { _id: { $eq: incident._id } },
      {
        $push: { timeline: entry },
        $set: { updatedAt: new Date(), updatedBy: user._id },
      }
    );
    await audit(incident, OperationType.UPDATE, user, { addedTimelineEntry: entry });
    return Incidents.findOneAsync(incident._id);
  });
}

// ---------------------------------------------------------------------------
// Investigation
// ---------------------------------------------------------------------------

const INVESTIGATION_STATUSES: string[] = [
  Status.REPORTED,
  Status.INVESTIGATING,
  Status.ACTION_PLANNED,
];

export interface SecurityIncidentInvestigationValues {
  investigatorPersonId?: string | null;
  findings?: string | null;
  rootCause?: string | null;
  rootCauseCategory?: string | null;
  contributingFactors?: string[] | null;
}

/** Records the investigation: who, what was found, and the root cause. */
export async function updateSecurityIncidentInvestigation(
  _id: string,
  version: number,
  values: SecurityIncidentInvestigationValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const investigatorPersonId = cleanText(values.investigatorPersonId) ?? null;
  if (investigatorPersonId) await assertPersonExists(investigatorPersonId, 'The investigator');
  const rootCauseCategory = cleanText(values.rootCauseCategory) ?? null;
  if (
    rootCauseCategory &&
    !(SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES as string[]).includes(rootCauseCategory)
  ) {
    throw securityError('BAD_USER_INPUT', 'Please choose the kind of root cause.');
  }
  const factors = Array.from(
    new Set((values.contributingFactors ?? []).map(item => cleanText(item)).filter(Boolean))
  ) as string[];
  const clean = {
    investigatorPersonId,
    findings: cleanText(values.findings) ?? null,
    rootCause: cleanText(values.rootCause) ?? null,
    rootCauseCategory,
    contributingFactors: factors.length ? factors : null,
  };
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    if (!INVESTIGATION_STATUSES.includes(incident.status)) {
      throw securityError(
        'CONFLICT',
        'The investigation can only be changed until the actions are implemented.'
      );
    }
    assertVersion(incident, version);
    const { $set, $unset } = setAndUnset(clean);
    return saveIncident(incident, $set, user, { investigation: $set }, $unset);
  });
}

// ---------------------------------------------------------------------------
// Corrective actions
// ---------------------------------------------------------------------------

const EDITABLE_ACTION_STATUSES: string[] = [
  Status.REPORTED,
  Status.INVESTIGATING,
  Status.ACTION_PLANNED,
];

export interface SecurityIncidentActionValues {
  type: string;
  description: string;
  ownerPersonId?: string | null;
  dueDate: DateInput;
}

async function cleanAction(values: SecurityIncidentActionValues) {
  if (!(SECURITY_INCIDENT_ACTION_TYPES as string[]).includes(values.type)) {
    throw securityError('BAD_USER_INPUT', 'Please choose the kind of action.');
  }
  const ownerPersonId = cleanText(values.ownerPersonId) ?? null;
  if (ownerPersonId) await assertPersonExists(ownerPersonId, 'The person responsible');
  const description = cleanText(values.description);
  if (!description) throw securityError('BAD_USER_INPUT', 'Please describe the action.');
  return {
    type: values.type,
    description,
    ...(ownerPersonId ? { ownerPersonId } : {}),
    dueDate: requireSecurityDate(values.dueDate, 'due date'),
  };
}

function assertActionsEditable(incident: IncidentDocument) {
  if (!EDITABLE_ACTION_STATUSES.includes(incident.status)) {
    throw securityError('CONFLICT', 'Actions can only be changed until they are implemented.');
  }
}

export async function addSecurityIncidentAction(
  incidentId: string,
  values: SecurityIncidentActionValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const action = await cleanAction(values);
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertActionsEditable(incident);
    const added = { _id: Random.id(), ...action };
    return saveIncident(incident, { actions: [...incident.actions, added] }, user, {
      addedAction: added,
    });
  });
}

export async function updateSecurityIncidentAction(
  incidentId: string,
  actionId: string,
  values: SecurityIncidentActionValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const action = await cleanAction(values);
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertActionsEditable(incident);
    const existing = incident.actions.find(item => item._id === actionId);
    if (!existing) throw securityError('NOT_FOUND', 'That action was not found.');
    if (existing.completedOn) {
      throw securityError('CONFLICT', 'A completed action can not be changed.');
    }
    const actions = incident.actions.map(item =>
      item._id === actionId ? { _id: actionId, ...action } : item
    );
    return saveIncident(incident, { actions }, user, {
      updatedAction: { _id: actionId, ...action },
    });
  });
}

export async function removeSecurityIncidentAction(
  incidentId: string,
  actionId: string,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    assertActionsEditable(incident);
    const existing = incident.actions.find(item => item._id === actionId);
    if (!existing) throw securityError('NOT_FOUND', 'That action was not found.');
    if (existing.completedOn) {
      throw securityError('CONFLICT', 'A completed action can not be removed.');
    }
    const actions = incident.actions.filter(item => item._id !== actionId);
    return saveIncident(incident, { actions }, user, { removedAction: existing });
  });
}

/** Marks a planned action done. */
export async function completeSecurityIncidentAction(
  incidentId: string,
  actionId: string,
  completedOn: DateInput,
  remarks: string | null | undefined,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(incidentId, access);
    if (incident.status !== Status.ACTION_PLANNED) {
      throw securityError('CONFLICT', 'Actions are completed once they are planned.');
    }
    const existing = incident.actions.find(item => item._id === actionId);
    if (!existing) throw securityError('NOT_FOUND', 'That action was not found.');
    if (existing.completedOn) throw securityError('CONFLICT', 'That action is already done.');
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseSecurityDate(completedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw securityError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    const note = cleanText(remarks);
    const done = {
      ...existing,
      completedOn: date,
      completedBy: user._id,
      ...(note ? { remarks: note } : {}),
    };
    const actions = incident.actions.map(item => (item._id === actionId ? done : item));
    return saveIncident(incident, { actions }, user, { completedAction: done });
  });
}

// ---------------------------------------------------------------------------
// Workflow
// ---------------------------------------------------------------------------

/** Moves the incident on, if it is still in one of the expected statuses. */
async function move(
  incident: IncidentDocument,
  from: string[],
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown>,
  unset: Record<string, ''> = {}
) {
  const changed = await Incidents.updateAsync(
    { _id: { $eq: incident._id }, status: { $in: from } },
    {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) {
    throw securityError(
      'CONFLICT',
      `${LABEL} is no longer in a state where this can be done. Reload and try again.`
    );
  }
  await audit(incident, OperationType.UPDATE, user, auditValues);
  return Incidents.findOneAsync(incident._id);
}

/** Stamps when an incident was first taken up, as it moves on from reported. */
const acknowledged = (incident: IncidentDocument) =>
  incident.status === Status.REPORTED && !incident.acknowledgedAt ? { acknowledgedAt: new Date() } : {};

export async function startSecurityIncidentInvestigation(
  _id: string,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    return move(
      incident,
      [Status.REPORTED],
      { status: Status.INVESTIGATING, ...acknowledged(incident) },
      user,
      { status: Status.INVESTIGATING }
    );
  });
}

/** The investigation is done: the root cause is known and actions are planned. */
export async function planSecurityIncidentActions(
  _id: string,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    if (!incident.rootCause) throw securityError('BAD_USER_INPUT', 'Record the root cause first.');
    if (!incident.actions.length) {
      throw securityError('BAD_USER_INPUT', 'Add at least one action.');
    }
    return move(
      incident,
      [Status.REPORTED, Status.INVESTIGATING],
      { status: Status.ACTION_PLANNED, ...acknowledged(incident) },
      user,
      { status: Status.ACTION_PLANNED }
    );
  });
}

export async function markSecurityIncidentImplemented(
  _id: string,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    if (!incident.actions.length || incident.actions.some(item => !item.completedOn)) {
      throw securityError('BAD_USER_INPUT', 'Complete every action first.');
    }
    return move(
      incident,
      [Status.ACTION_PLANNED],
      { status: Status.IMPLEMENTED, implementedAt: new Date() },
      user,
      { status: Status.IMPLEMENTED }
    );
  });
}

/**
 * Records whether the actions worked. Effective: verified. Not effective:
 * back to action-planned, to add or redo actions.
 */
export async function verifySecurityIncident(
  _id: string,
  effective: boolean,
  verifiedOn: DateInput,
  remarks: string | null | undefined,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseSecurityDate(verifiedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw securityError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    const note = cleanText(remarks);
    if (!effective && !note) {
      throw securityError('BAD_USER_INPUT', 'Say why the actions did not work.');
    }
    const verification = {
      effective,
      ...(note ? { remarks: note } : {}),
      verifiedOn: date,
      verifiedBy: user._id,
    };
    const status = effective ? Status.VERIFIED : Status.ACTION_PLANNED;
    return move(
      incident,
      [Status.IMPLEMENTED],
      { status, verifications: [...incident.verifications, verification] },
      user,
      { status, verification },
      effective ? {} : { implementedAt: '' }
    );
  });
}

export async function closeSecurityIncident(
  _id: string,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    return move(
      incident,
      [Status.VERIFIED],
      { status: Status.CLOSED, closedAt: new Date(), closedBy: user._id },
      user,
      { status: Status.CLOSED }
    );
  });
}

/** Closes an incident that needs no corrective action, saying why. */
export async function closeSecurityIncidentWithoutAction(
  _id: string,
  reason: string | null | undefined,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const noActionReason = cleanText(reason);
  if (!noActionReason) {
    throw securityError('BAD_USER_INPUT', 'Say why no action is needed.');
  }
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    if (incident.actions.length) {
      throw securityError(
        'CONFLICT',
        'This incident has actions. Plan and complete them, or remove them first.'
      );
    }
    return move(
      incident,
      [Status.REPORTED, Status.INVESTIGATING],
      { status: Status.CLOSED, noActionReason, closedAt: new Date(), closedBy: user._id },
      user,
      { status: Status.CLOSED, noActionReason }
    );
  });
}

export async function cancelSecurityIncident(
  _id: string,
  cancellationReason: string | null | undefined,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    const reason = cleanText(cancellationReason);
    return move(
      incident,
      OPEN_STATUSES,
      {
        status: Status.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: user._id,
        ...(reason ? { cancellationReason: reason } : {}),
      },
      user,
      { status: Status.CANCELLED, cancellationReason: reason ?? null }
    );
  });
}

/** Opens a closed incident again, back to investigating. The reason is kept. */
export async function reopenSecurityIncident(
  _id: string,
  reason: string | null | undefined,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  const why = cleanText(reason);
  if (!why) throw securityError('BAD_USER_INPUT', 'Say why the incident is being reopened.');
  return runInTransaction(async () => {
    const incident = await requireIncident(_id, access);
    const reopening = { reason: why, at: new Date(), by: user._id };
    return move(
      incident,
      [Status.CLOSED],
      {
        status: Status.INVESTIGATING,
        reopenings: [...(incident.reopenings ?? []), reopening],
      },
      user,
      { status: Status.INVESTIGATING, reopening },
      { closedAt: '', closedBy: '', noActionReason: '', implementedAt: '' }
    );
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getSecurityIncident(_id: string, access: SecurityIncidentAccess) {
  return Incidents.findOneAsync({ _id: { $eq: _id }, ...visibleSecurityIncidentSelector(access) });
}

export interface SecurityIncidentFilter {
  statuses?: string[] | null;
  categoryId?: string | null;
  severity?: string | null;
  eventId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  riskId?: string | null;
  /** Where it came from: direct, inspection, drill... */
  source?: string | null;
  /** Incidents that name this person. */
  personId?: string | null;
  /** The incident number or title contains this. */
  text?: string | null;
  occurredFrom?: DateInput;
  occurredTo?: DateInput;
  /** Only incidents with an action past its due date and not done. */
  overdueActions?: boolean | null;
  /** Only restricted incidents (for users who can see them). */
  onlyRestricted?: boolean | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchSecurityIncidents(
  filter: SecurityIncidentFilter,
  access: SecurityIncidentAccess
) {
  const selector: Record<string, unknown> = { ...visibleSecurityIncidentSelector(access) };
  if (filter.onlyRestricted && access.canSeeRestricted) selector.isRestricted = true;
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.categoryId) selector.categoryId = { $eq: filter.categoryId };
  if (filter.severity) selector.severity = { $eq: filter.severity };
  if (filter.eventId) selector.eventId = { $eq: filter.eventId };
  if (filter.boothId) selector.boothId = { $eq: filter.boothId };
  if (filter.areaId) selector.areaId = { $eq: filter.areaId };
  if (filter.riskId) selector.riskId = { $eq: filter.riskId };
  if (filter.source) selector.source = { $eq: filter.source };
  if (filter.personId) selector['people.personId'] = { $eq: filter.personId };
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    selector.$or = [{ incidentNo: pattern }, { title: pattern }];
  }
  const from = parseSecurityDate(filter.occurredFrom);
  const to = parseSecurityDate(filter.occurredTo);
  if (from || to) {
    selector.occurredAt = {
      ...(from ? { $gte: startOfDay(from) } : {}),
      ...(to ? { $lte: endOfDay(to) } : {}),
    };
  }
  if (filter.overdueActions) {
    selector.status = {
      $in: (filter.statuses?.length ? filter.statuses : OPEN_STATUSES).filter(status =>
        (OPEN_STATUSES as string[]).includes(status)
      ),
    };
    selector.actions = {
      $elemMatch: { completedOn: null, dueDate: { $lt: startOfDay(new Date()) } },
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Incidents.find(selector, {
      sort: { occurredAt: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Incidents.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** Actions of unfinished incidents past their due date and not done. */
export function countSecurityIncidentOverdueActions(
  incident: Pick<IncidentDocument, 'status' | 'actions'>,
  today = new Date()
) {
  if (!(OPEN_STATUSES as string[]).includes(incident.status)) return 0;
  const start = startOfDay(today);
  return incident.actions.filter(item => !item.completedOn && item.dueDate < start).length;
}

/**
 * Anyone on record - visitors, karkuns and employees - to name in an
 * incident, as its investigator or as the owner of an action.
 */
export async function searchSecurityIncidentPeople(params: PickerPeopleParams) {
  return searchPickerPeople(params, {
    flags: { includeKarkuns: true, includeEmployees: true, includeVisitors: true },
  });
}

/** The indexes the incident lists, filters, numbers and files rely on. */
export async function ensureSecurityIncidentIndexes() {
  await SecurityCounters.rawCollection().createIndex({ type: 1, year: 1 }, { unique: true });
  await SecurityFiles.rawCollection().createIndex({ ownerType: 1, ownerId: 1 });
  await SecurityIncidentCategories.rawCollection().createIndex({ name: 1 });
  await SecurityAreas.rawCollection().createIndex({ name: 1 });
  const raw = Incidents.rawCollection();
  await raw.createIndex({ incidentNo: 1 }, { unique: true });
  await raw.createIndex({ occurredAt: -1, createdAt: -1 });
  await raw.createIndex({ status: 1, occurredAt: -1 });
  await raw.createIndex({ categoryId: 1, occurredAt: -1 });
  await raw.createIndex({ eventId: 1, occurredAt: -1 });
  await raw.createIndex({ boothId: 1, occurredAt: -1 });
  await raw.createIndex({ areaId: 1, occurredAt: -1 });
  await raw.createIndex({ 'people.personId': 1 });
}

/** The index linking incidents to the risk register. */
export async function ensureSecurityIncidentRiskIndexes() {
  await Incidents.rawCollection().createIndex({ riskId: 1, occurredAt: -1 });
}
