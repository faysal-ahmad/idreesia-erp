import { addDays, differenceInCalendarDays, endOfDay, startOfDay, startOfMonth, subMonths } from 'date-fns';

import {
  OPEN_SECURITY_INCIDENT_STATUSES as OPEN_STATUSES,
  SECURITY_INCIDENT_SEVERITIES,
  SecurityIncidentStatus as Status,
  SecurityRestrictionStatus,
} from 'meteor/idreesia-common/constants/security';
import {
  SecurityInspectionResult,
  SecurityInspectionStatus,
  SecurityRiskLevelNames,
  SecurityRiskStatus,
  securityRiskLevelOf,
  type SecurityRiskLevelValue,
} from 'meteor/idreesia-common/constants/security/qms';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityDrills,
  SecurityIncidentCategories,
  SecurityIncidents,
  SecurityInspections,
  SecurityRestrictions,
  SecurityRisks,
  type SecurityIncidentDocument,
} from 'meteor/idreesia-common/server/collections/security';

import { getSecurityQmsSettings } from '../admin/system-settings';
import {
  countSecurityIncidentsBy,
  securityNamesOf,
  severityName,
} from './event-incident-report';
import { countSecurityIncidentOverdueActions, visibleSecurityIncidentSelector, type SecurityIncidentAccess } from './incidents';
import { parseSecurityDate, type DateInput } from './internal';

/*
 * The Incidents & Quality dashboard: incident figures for a period (and
 * optionally one event) - by category, severity, area and booth, by day of
 * the week and hour, month by month, how quickly incidents are taken up and
 * closed, corrective actions by owner, people named in more than one
 * incident - and what needs attention now across the register.
 *
 * Read-only and worked out when asked for. Each part is there only for
 * users who may see what it is made of: incident figures for incident
 * users (restricted incidents only for those who may see them), the ban /
 * watch list, risk, inspection and drill parts for their own permissions.
 */

export interface SecurityQmsDashboardAccess {
  /** Null when the user can not see incidents. */
  incidents: SecurityIncidentAccess | null;
  restrictions: boolean;
  risks: boolean;
  /** Inspections and drills. */
  inspections: boolean;
}

export interface SecurityQmsDashboardFilter {
  dateFrom?: DateInput;
  dateTo?: DateInput;
  eventId?: string | null;
}

export interface SecurityQmsAlert {
  key: string;
  count: number;
  message: string;
}

const TIME_ZONE = 'Asia/Karachi';
const MS_PER_HOUR = 60 * 60 * 1000;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const timeParts = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  hour: '2-digit',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  timeZone: TIME_ZONE,
});

/** The Karachi day of the week (0 = Monday), hour and month (YYYY-MM) of a time. */
export function securityLocalParts(date: Date) {
  const parts = Object.fromEntries(timeParts.formatToParts(date).map(part => [part.type, part.value]));
  return {
    day: WEEKDAYS.indexOf(parts.weekday),
    hour: Number(parts.hour) % 24,
    month: `${parts.year}-${parts.month}`,
  };
}

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

const meanHours = (spans: number[]) =>
  spans.length
    ? Math.round((spans.reduce((total, span) => total + span, 0) / spans.length / MS_PER_HOUR) * 10) / 10
    : null;

/** The months from the start of `from` to `to`, as YYYY-MM in Karachi time. */
function monthsBetween(from: Date, to: Date) {
  const [firstYear, firstMonth] = securityLocalParts(from).month.split('-').map(Number);
  const last = securityLocalParts(to).month;
  const months: string[] = [];
  for (let index = 0; months.length < 240; index += 1) {
    const month = (firstMonth - 1 + index) % 12;
    const year = firstYear + Math.floor((firstMonth - 1 + index) / 12);
    months.push(`${year}-${String(month + 1).padStart(2, '0')}`);
    if (months[months.length - 1] >= last) break;
  }
  return months;
}

async function personNames(ids: string[]) {
  if (!ids.length) return new Map<string, string>();
  const people = (await People.find(
    { _id: { $in: ids } },
    { fields: { 'sharedData.name': 1 } }
  ).fetchAsync()) as Array<{ _id: string; sharedData?: { name?: string } }>;
  return new Map(people.map(person => [person._id, person.sharedData?.name ?? '']));
}

/** The period asked for; the last 12 months (this one included) by default. */
function periodOf(filter: SecurityQmsDashboardFilter) {
  const today = new Date();
  const to = endOfDay(parseSecurityDate(filter.dateTo) ?? today);
  const from = startOfDay(parseSecurityDate(filter.dateFrom) ?? startOfMonth(subMonths(today, 11)));
  return { from, to: to < from ? endOfDay(from) : to };
}

// ---------------------------------------------------------------------------
// Incident figures
// ---------------------------------------------------------------------------

async function incidentFigures(
  incidents: SecurityIncidentDocument[],
  from: Date,
  to: Date
) {
  const [categories, areas, booths] = await Promise.all([
    securityNamesOf(SecurityIncidentCategories, incidents.map(incident => incident.categoryId)),
    securityNamesOf(SecurityAreas, incidents.map(incident => incident.areaId)),
    securityNamesOf(SecurityBooths, incidents.map(incident => incident.boothId)),
  ]);
  const labelFrom = (names: Map<string, string>, none: string) => (key: string) =>
    key ? names.get(key) ?? 'Unknown' : none;

  const heat = new Map<string, number>();
  const months = new Map(monthsBetween(from, to).map(month => [month, { reported: 0, closed: 0 }]));
  incidents.forEach(incident => {
    const { day, hour, month } = securityLocalParts(incident.occurredAt);
    const key = `${day}-${hour}`;
    heat.set(key, (heat.get(key) ?? 0) + 1);
    const row = months.get(month);
    if (row) row.reported += 1;
    if (incident.closedAt && incident.closedAt >= from && incident.closedAt <= to) {
      const closed = months.get(securityLocalParts(incident.closedAt).month);
      if (closed) closed.closed += 1;
    }
  });

  const bySeverity = SECURITY_INCIDENT_SEVERITIES.map(severity => ({
    key: severity,
    label: severityName(severity),
    count: incidents.filter(incident => incident.severity === severity).length,
  })).filter(row => row.count);

  return {
    total: incidents.length,
    open: incidents.filter(incident => (OPEN_STATUSES as string[]).includes(incident.status)).length,
    closed: incidents.filter(incident => incident.status === Status.CLOSED).length,
    cancelled: incidents.filter(incident => incident.status === Status.CANCELLED).length,
    meanHoursToAcknowledge: meanHours(
      incidents
        .filter(incident => incident.acknowledgedAt)
        .map(incident => incident.acknowledgedAt!.getTime() - incident.reportedAt.getTime())
    ),
    meanHoursToClose: meanHours(
      incidents
        .filter(incident => incident.status === Status.CLOSED && incident.closedAt)
        .map(incident => incident.closedAt!.getTime() - incident.reportedAt.getTime())
    ),
    byCategory: countSecurityIncidentsBy(incidents, incident => incident.categoryId, labelFrom(categories, 'No category')),
    bySeverity,
    byArea: countSecurityIncidentsBy(incidents, incident => incident.areaId, labelFrom(areas, 'No area')),
    byBooth: countSecurityIncidentsBy(incidents, incident => incident.boothId, labelFrom(booths, 'No booth')),
    heatmap: [...heat.entries()].map(([key, count]) => {
      const [day, hour] = key.split('-').map(Number);
      return { day, hour, count };
    }),
    monthly: [...months.entries()].map(([month, counts]) => ({ month, ...counts })),
  };
}

/** Corrective actions not yet done on unfinished incidents, by owner. */
async function actionsByOwner(openIncidents: SecurityIncidentDocument[]) {
  const today = startOfDay(new Date());
  const owners = new Map<string, { open: number; overdue: number }>();
  openIncidents.forEach(incident =>
    incident.actions
      .filter(action => !action.completedOn)
      .forEach(action => {
        const key = action.ownerPersonId ?? '';
        const row = owners.get(key) ?? { open: 0, overdue: 0 };
        row.open += 1;
        if (action.dueDate < today) row.overdue += 1;
        owners.set(key, row);
      })
  );
  const names = await personNames([...owners.keys()].filter(Boolean));
  return [...owners.entries()]
    .map(([personId, counts]) => ({
      personId: personId || null,
      name: personId ? names.get(personId) || 'Unknown' : 'No owner',
      ...counts,
    }))
    .sort((a, b) => b.overdue - a.overdue || b.open - a.open || a.name.localeCompare(b.name));
}

/** People on record named in two or more of the incidents, most first. */
async function repeatPeople(incidents: SecurityIncidentDocument[], limit = 20) {
  const counts = new Map<string, number>();
  incidents.forEach(incident =>
    new Set(incident.people.map(person => person.personId).filter(Boolean) as string[]).forEach(id =>
      counts.set(id, (counts.get(id) ?? 0) + 1)
    )
  );
  const repeated = [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const names = await personNames(repeated.map(([id]) => id));
  return repeated.map(([personId, count]) => ({
    personId,
    name: names.get(personId) || 'Unknown',
    count,
  }));
}

// ---------------------------------------------------------------------------
// What needs attention
// ---------------------------------------------------------------------------

/**
 * What needs attention now, across the whole register (not narrowed by the
 * period or event): overdue corrective actions, ban / watch list entries
 * about to end, risks overdue for review, failed inspection findings with
 * no incident raised, and drills not held for too long.
 */
export async function getSecurityQmsAlerts(
  access: SecurityQmsDashboardAccess,
  openIncidents?: SecurityIncidentDocument[]
): Promise<SecurityQmsAlert[]> {
  const settings = await getSecurityQmsSettings();
  const now = new Date();
  const today = startOfDay(now);
  const alerts: SecurityQmsAlert[] = [];

  if (access.incidents) {
    const incidents =
      openIncidents ??
      (await SecurityIncidents.find(
        { status: { $in: OPEN_STATUSES }, ...visibleSecurityIncidentSelector(access.incidents) },
        { fields: { status: 1, actions: 1 } }
      ).fetchAsync());
    const overdue = incidents.reduce(
      (total, incident) => total + countSecurityIncidentOverdueActions(incident, now),
      0
    );
    alerts.push({
      key: 'actions-overdue',
      count: overdue,
      message: `${overdue} corrective ${plural(overdue, 'action is', 'actions are')} past the due date.`,
    });
  }

  if (access.restrictions) {
    const days = settings.restrictionExpiryWarningDays;
    const ending = await SecurityRestrictions.find({
      status: SecurityRestrictionStatus.ACTIVE,
      effectiveFrom: { $lte: now },
      effectiveTo: { $gte: now, $lte: endOfDay(addDays(today, days)) },
    }).countAsync();
    alerts.push({
      key: 'restrictions-ending',
      count: ending,
      message: `${ending} ban / watch list ${plural(ending, 'entry ends', 'entries end')} within ${days} days.`,
    });
  }

  if (access.risks) {
    const due = await SecurityRisks.find({
      status: SecurityRiskStatus.ACTIVE,
      reviewDate: { $lt: today },
    }).countAsync();
    alerts.push({
      key: 'risks-review-overdue',
      count: due,
      message: `${due} ${plural(due, 'risk is', 'risks are')} overdue for review.`,
    });
  }

  if (access.inspections) {
    const failed = await SecurityInspections.find({
      status: { $in: [SecurityInspectionStatus.IN_PROGRESS, SecurityInspectionStatus.COMPLETED] },
      findings: {
        $elemMatch: { result: SecurityInspectionResult.FAIL, incidentId: { $in: [null] } },
      },
    }).countAsync();
    alerts.push({
      key: 'inspections-failed',
      count: failed,
      message: `${failed} ${plural(failed, 'inspection has', 'inspections have')} a failed finding with no incident raised.`,
    });

    const days = settings.drillIntervalDays;
    const last = await SecurityDrills.findOneAsync({}, { sort: { conductedAt: -1 }, fields: { conductedAt: 1 } });
    if (!last) {
      alerts.push({ key: 'drills-due', count: 1, message: 'No drill has been recorded yet.' });
    } else {
      const since = differenceInCalendarDays(today, last.conductedAt);
      alerts.push({
        key: 'drills-due',
        count: since > days ? since : 0,
        message: `No drill has been held for ${since} days (one is due every ${days} days).`,
      });
    }
  }

  return alerts.filter(alert => alert.count > 0);
}

// ---------------------------------------------------------------------------
// The dashboard
// ---------------------------------------------------------------------------

export async function getSecurityQmsDashboard(
  filter: SecurityQmsDashboardFilter,
  access: SecurityQmsDashboardAccess
) {
  const { from, to } = periodOf(filter);
  const eventId = filter.eventId || null;
  const event = eventId ? { eventId: { $eq: eventId } } : {};

  let incidents = null;
  let capa = null;
  let repeat = null;
  let openIncidents: SecurityIncidentDocument[] | undefined;
  if (access.incidents) {
    const visible = visibleSecurityIncidentSelector(access.incidents);
    const [inPeriod, open] = await Promise.all([
      SecurityIncidents.find({ ...visible, ...event, occurredAt: { $gte: from, $lte: to } }).fetchAsync(),
      SecurityIncidents.find(
        { ...visible, status: { $in: OPEN_STATUSES } },
        { fields: { status: 1, actions: 1, eventId: 1 } }
      ).fetchAsync(),
    ]);
    openIncidents = open;
    incidents = await incidentFigures(inPeriod, from, to);
    // Corrective actions are where things stand now, for the event when one is given.
    capa = await actionsByOwner(eventId ? open.filter(item => item.eventId === eventId) : open);
    repeat = await repeatPeople(inPeriod);
  }

  let risks = null;
  if (access.risks) {
    const active = await SecurityRisks.find(
      { status: SecurityRiskStatus.ACTIVE, ...event },
      { fields: { likelihood: 1, impact: 1, reviewDate: 1 } }
    ).fetchAsync();
    const today = startOfDay(new Date());
    const levels = new Map<string, number>();
    active.forEach(risk => {
      const level = securityRiskLevelOf(risk.likelihood * risk.impact);
      levels.set(level, (levels.get(level) ?? 0) + 1);
    });
    risks = {
      active: active.length,
      reviewOverdue: active.filter(risk => risk.reviewDate && risk.reviewDate < today).length,
      byLevel: [...levels.entries()].map(([level, count]) => ({
        key: level,
        label: SecurityRiskLevelNames[level as SecurityRiskLevelValue] ?? level,
        count,
      })),
    };
  }

  let inspections = null;
  if (access.inspections) {
    const [done, drills] = await Promise.all([
      SecurityInspections.find(
        { ...event, status: SecurityInspectionStatus.COMPLETED, inspectionDate: { $gte: from, $lte: to } },
        { fields: { findings: 1 } }
      ).fetchAsync(),
      SecurityDrills.find({ ...event, conductedAt: { $gte: from, $lte: to } }).countAsync(),
    ]);
    inspections = {
      completed: done.length,
      withFailures: done.filter(item =>
        item.findings.some(finding => finding.result === SecurityInspectionResult.FAIL)
      ).length,
      drills,
    };
  }

  return {
    dateFrom: from,
    dateTo: to,
    eventId,
    incidents,
    actionsByOwner: capa,
    repeatPeople: repeat,
    risks,
    inspections,
    alerts: await getSecurityQmsAlerts(access, openIncidents),
  };
}
