import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  OPEN_SECURITY_INCIDENT_STATUSES as OPEN_STATUSES,
  SECURITY_INCIDENT_SEVERITIES,
  SecurityIncidentSeverityNames,
  SecurityIncidentStatus as Status,
  type SecurityIncidentSeverityValue,
} from 'meteor/idreesia-common/constants/security';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityEventReviews,
  SecurityEvents,
  SecurityIncidentCategories,
  SecurityIncidents,
  type SecurityIncidentDocument,
} from 'meteor/idreesia-common/server/collections/security';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { visibleSecurityIncidentSelector, type SecurityIncidentAccess } from './incidents';
import { cleanText, type ActingUser } from './internal';

/*
 * An event's incident report: how many incidents it had and of what kind,
 * where and when in the day they happened, how quickly they were closed,
 * and the lessons learned. Restricted incidents count only for users who
 * may see them.
 */

// Hours of the day are counted in local time, wherever the server runs.
const REPORT_TIME_ZONE = 'Asia/Karachi';
const hourFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  hourCycle: 'h23',
  timeZone: REPORT_TIME_ZONE,
});

export const localHourOf = (date: Date) => Number(hourFormat.format(date)) % 24;

export interface SecurityEventReportCount {
  key: string;
  label: string;
  count: number;
}

const MS_PER_HOUR = 60 * 60 * 1000;

export function countSecurityIncidentsBy(
  incidents: SecurityIncidentDocument[],
  keyOf: (incident: SecurityIncidentDocument) => string | null | undefined,
  labelOf: (key: string) => string
): SecurityEventReportCount[] {
  const counts = new Map<string, number>();
  incidents.forEach(incident => {
    const key = keyOf(incident) ?? '';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return [...counts.entries()]
    .map(([key, count]) => ({ key, label: labelOf(key), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export async function securityNamesOf(
  collection: { find(selector: object, options: object): { fetchAsync(): Promise<unknown[]> } },
  ids: Array<string | null | undefined>
) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (!unique.length) return new Map<string, string>();
  const docs = (await collection
    .find({ _id: { $in: unique } }, { fields: { name: 1 } })
    .fetchAsync()) as Array<{ _id: string; name: string }>;
  return new Map(docs.map(doc => [doc._id, doc.name]));
}

/** The event's incident report, as far as the access given allows. */
export async function getSecurityEventIncidentReport(
  eventId: string,
  access: SecurityIncidentAccess
) {
  const event = await SecurityEvents.findOneAsync({ _id: { $eq: eventId } });
  if (!event) throw securityError('NOT_FOUND', 'That event was not found.');

  const [incidents, review] = await Promise.all([
    SecurityIncidents.find(
      { eventId: { $eq: eventId }, ...visibleSecurityIncidentSelector(access) },
      { sort: { occurredAt: 1 } }
    ).fetchAsync(),
    SecurityEventReviews.findOneAsync({ _id: { $eq: eventId } }),
  ]);

  const [categories, areas, booths] = await Promise.all([
    securityNamesOf(SecurityIncidentCategories, incidents.map(incident => incident.categoryId)),
    securityNamesOf(SecurityAreas, incidents.map(incident => incident.areaId)),
    securityNamesOf(SecurityBooths, incidents.map(incident => incident.boothId)),
  ]);

  const closed = incidents.filter(incident => incident.status === Status.CLOSED);
  const closeHours = closed
    .filter(incident => incident.closedAt)
    .map(incident => (incident.closedAt!.getTime() - incident.reportedAt.getTime()) / MS_PER_HOUR);
  const averageHoursToClose = closeHours.length
    ? Math.round((closeHours.reduce((sum, hours) => sum + hours, 0) / closeHours.length) * 10) / 10
    : null;

  const hours = new Array<number>(24).fill(0);
  incidents.forEach(incident => {
    hours[localHourOf(incident.occurredAt)] += 1;
  });

  const severityCounts = new Map<string, number>();
  incidents.forEach(incident =>
    severityCounts.set(incident.severity, (severityCounts.get(incident.severity) ?? 0) + 1)
  );

  return {
    eventId,
    total: incidents.length,
    open: incidents.filter(incident => (OPEN_STATUSES as string[]).includes(incident.status))
      .length,
    closed: closed.length,
    cancelled: incidents.filter(incident => incident.status === Status.CANCELLED).length,
    averageHoursToClose,
    byCategory: countSecurityIncidentsBy(
      incidents,
      incident => incident.categoryId,
      key => categories.get(key) ?? 'Unknown'
    ),
    bySeverity: SECURITY_INCIDENT_SEVERITIES.map(severity => ({
      key: severity,
      label: SecurityIncidentSeverityNames[severity],
      count: severityCounts.get(severity) ?? 0,
    })),
    byArea: countSecurityIncidentsBy(
      incidents,
      incident => incident.areaId,
      key => (key ? areas.get(key) ?? 'Unknown' : 'No area given')
    ),
    byBooth: countSecurityIncidentsBy(
      incidents,
      incident => incident.boothId,
      key => (key ? booths.get(key) ?? 'Unknown' : 'Not at a booth')
    ),
    byHour: hours.map((count, hour) => ({ hour, count })),
    incidents,
    lessonsLearned: review?.lessonsLearned ?? null,
    lessonsUpdatedAt: review?.updatedAt ?? null,
    lessonsUpdatedBy: review?.updatedBy ?? null,
  };
}

export type SecurityEventIncidentReport = Awaited<ReturnType<typeof getSecurityEventIncidentReport>>;

/** Saves what the event's incidents taught. Empty clears it. */
export async function updateSecurityEventLessonsLearned(
  eventId: string,
  lessonsLearned: string | null | undefined,
  user: ActingUser
) {
  const event = await SecurityEvents.findOneAsync({ _id: { $eq: eventId } });
  if (!event) throw securityError('NOT_FOUND', 'That event was not found.');
  const text = cleanText(lessonsLearned) ?? null;
  const date = new Date();
  const existing = await SecurityEventReviews.findOneAsync({ _id: { $eq: eventId } });
  if (existing) {
    await SecurityEventReviews.updateAsync(
      { _id: eventId },
      text
        ? { $set: { lessonsLearned: text, updatedAt: date, updatedBy: user._id } }
        : { $set: { updatedAt: date, updatedBy: user._id }, $unset: { lessonsLearned: '' } }
    );
  } else {
    await SecurityEventReviews.insertAsync({
      _id: eventId,
      ...(text ? { lessonsLearned: text } : {}),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
  }
  await createAuditLog({
    entityId: eventId,
    entityType: EntityType.SECURITY_EVENT_REVIEW,
    operationType: existing ? OperationType.UPDATE : OperationType.CREATE,
    operationBy: user._id,
    operationTime: date,
    auditValues: { lessonsLearned: text },
  });
  return SecurityEventReviews.findOneAsync(eventId);
}

export const severityName = (value: string) =>
  SecurityIncidentSeverityNames[value as SecurityIncidentSeverityValue] ?? value;
