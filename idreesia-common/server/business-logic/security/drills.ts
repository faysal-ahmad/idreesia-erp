import { endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { SecurityIncidentSource } from 'meteor/idreesia-common/constants/security/incidents';
import {
  SECURITY_DRILL_OUTCOMES,
  SECURITY_DRILL_TYPES,
} from 'meteor/idreesia-common/constants/security/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityDrills as Drills,
  SecurityEvents,
  type SecurityDrillDocument as DrillDocument,
} from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { createSecurityIncident, type SecurityIncidentAccess } from './incidents';
import { requireProcedureBreachCategory } from './inspections';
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
 * Drills: an evacuation, fire, lockdown or medical exercise, when and where
 * it was held, how it went and what was seen. A problem a drill shows up is
 * raised as an incident of the procedure breach category, linked to the
 * drill, and fixed through that incident's actions.
 */

// A time a little ahead of now still counts as now (clocks differ).
const CLOCK_SLACK_MS = 5 * 60 * 1000;

const conflict = () =>
  securityError('CONFLICT', 'This drill was changed by someone else. Reload and try again.');

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType: EntityType.SECURITY_DRILL,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

async function requireDrill(_id: string) {
  const drill = await Drills.findOneAsync({ _id: { $eq: _id } });
  if (!drill) throw securityError('NOT_FOUND', 'That drill was not found.');
  return drill;
}

function optionalCount(value: number | null | undefined, what: string, max: number) {
  if (value === null || value === undefined) return null;
  const count = Number(value);
  if (!Number.isInteger(count) || count < 0 || count > max) {
    throw securityError('BAD_USER_INPUT', `The ${what} is not valid.`);
  }
  return count;
}

export interface SecurityDrillValues {
  drillType: string;
  title: string;
  eventId?: string | null;
  areaId?: string | null;
  conductedAt: DateInput;
  coordinatorPersonId?: string | null;
  participants?: number | null;
  durationMinutes?: number | null;
  observations?: string | null;
  outcome: string;
}

async function cleanDrill(values: SecurityDrillValues, existing?: DrillDocument) {
  if (!(SECURITY_DRILL_TYPES as string[]).includes(values.drillType)) {
    throw securityError('BAD_USER_INPUT', 'Please choose the kind of drill.');
  }
  if (!(SECURITY_DRILL_OUTCOMES as string[]).includes(values.outcome)) {
    throw securityError('BAD_USER_INPUT', 'Please choose how the drill went.');
  }
  const conductedAt = requireSecurityDate(values.conductedAt, 'time of the drill');
  if (conductedAt.getTime() > Date.now() + CLOCK_SLACK_MS) {
    throw securityError('BAD_USER_INPUT', 'Record a drill once it has been held.');
  }
  const eventId = cleanText(values.eventId) ?? null;
  if (eventId && !(await SecurityEvents.findOneAsync({ _id: { $eq: eventId } }))) {
    throw securityError('NOT_FOUND', 'That event was not found.');
  }
  const areaId = cleanText(values.areaId) ?? null;
  if (areaId) {
    const area = await SecurityAreas.findOneAsync({ _id: { $eq: areaId } });
    if (!area || (!area.isActive && existing?.areaId !== areaId)) {
      throw securityError('NOT_FOUND', 'That area was not found.');
    }
  }
  const coordinatorPersonId = cleanText(values.coordinatorPersonId) ?? null;
  if (coordinatorPersonId && coordinatorPersonId !== existing?.coordinatorPersonId) {
    const person = await People.findOneAsync(
      { _id: { $eq: coordinatorPersonId }, deletedAt: { $exists: false } },
      { fields: { _id: 1 } }
    );
    if (!person) throw securityError('NOT_FOUND', 'The coordinator was not found.');
  }
  return {
    drillType: values.drillType,
    title: requireText(values.title, 'Title'),
    eventId,
    areaId,
    conductedAt,
    coordinatorPersonId,
    participants: optionalCount(values.participants, 'number of participants', 100000),
    durationMinutes: optionalCount(values.durationMinutes, 'duration', 24 * 60),
    observations: cleanText(values.observations) ?? null,
    outcome: values.outcome,
  };
}

export async function createSecurityDrill(values: SecurityDrillValues, user: ActingUser) {
  const clean = await cleanDrill(values);
  return runInTransaction(async () => {
    const date = new Date();
    const { $set } = setAndUnset(clean);
    const drillNo = await nextSecurityNumber('SEC-DRL', clean.conductedAt);
    const _id = await Drills.insertAsync({
      ...($set as unknown as DrillDocument),
      drillNo,
      incidentIds: [],
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(_id, OperationType.CREATE, user, { drillNo, ...$set });
    return Drills.findOneAsync(_id);
  });
}

export async function updateSecurityDrill(
  _id: string,
  version: number,
  values: SecurityDrillValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const drill = await requireDrill(_id);
    if (drill.version !== version) throw conflict();
    const clean = await cleanDrill(values, drill);
    const { $set, $unset } = setAndUnset(clean);
    const changed = await Drills.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version } },
      {
        $set: { ...$set, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys($unset).length ? { $unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) throw conflict();
    await audit(_id, OperationType.UPDATE, user, $set);
    return Drills.findOneAsync(_id);
  });
}

export interface RaiseSecurityIncidentFromDrillValues {
  title: string;
  severity: string;
  description?: string | null;
}

/** Raises a problem the drill showed up as a procedure breach incident, linked to the drill. */
export async function raiseSecurityIncidentFromDrill(
  drillId: string,
  values: RaiseSecurityIncidentFromDrillValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const drill = await requireDrill(drillId);
    const category = await requireProcedureBreachCategory();
    const title = requireText(values.title, 'Title');
    const incident = await createSecurityIncident(
      {
        title: `${drill.drillNo}: ${title}`,
        occurredAt: drill.conductedAt,
        categoryId: category._id,
        severity: values.severity,
        eventId: drill.eventId ?? null,
        areaId: drill.areaId ?? null,
        description:
          cleanText(values.description) ??
          drill.observations ??
          `Found in drill ${drill.drillNo} (${drill.title}).`,
        source: SecurityIncidentSource.DRILL,
        sourceRefId: drill._id,
      },
      access,
      user
    );
    const changed = await Drills.updateAsync(
      { _id: { $eq: drillId } },
      {
        $push: { incidentIds: incident!._id },
        $set: { updatedAt: new Date(), updatedBy: user._id },
        $inc: { version: 1 },
      }
    );
    if (!changed) throw conflict();
    await audit(drillId, OperationType.UPDATE, user, { incidentId: incident!._id });
    return incident;
  });
}

export async function getSecurityDrill(_id: string) {
  return Drills.findOneAsync({ _id: { $eq: _id } });
}

export interface SecurityDrillFilter {
  drillType?: string | null;
  outcome?: string | null;
  eventId?: string | null;
  areaId?: string | null;
  /** The drill number or title contains this. */
  text?: string | null;
  dateFrom?: DateInput;
  dateTo?: DateInput;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchSecurityDrills(filter: SecurityDrillFilter) {
  const selector: Record<string, unknown> = {};
  if (filter.drillType) selector.drillType = { $eq: filter.drillType };
  if (filter.outcome) selector.outcome = { $eq: filter.outcome };
  if (filter.eventId) selector.eventId = { $eq: filter.eventId };
  if (filter.areaId) selector.areaId = { $eq: filter.areaId };
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    selector.$or = [{ drillNo: pattern }, { title: pattern }];
  }
  const from = parseSecurityDate(filter.dateFrom);
  const to = parseSecurityDate(filter.dateTo);
  if (from || to) {
    selector.conductedAt = {
      ...(from ? { $gte: startOfDay(from) } : {}),
      ...(to ? { $lte: endOfDay(to) } : {}),
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Drills.find(selector, {
      sort: { conductedAt: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Drills.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** The indexes the drills list and its filters rely on. */
export async function ensureSecurityDrillIndexes() {
  const raw = Drills.rawCollection();
  await raw.createIndex({ drillNo: 1 }, { unique: true });
  await raw.createIndex({ conductedAt: -1, createdAt: -1 });
  await raw.createIndex({ drillType: 1, conductedAt: -1 });
  await raw.createIndex({ eventId: 1, conductedAt: -1 });
}
