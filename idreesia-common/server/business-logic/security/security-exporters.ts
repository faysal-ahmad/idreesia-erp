import dayjs from 'dayjs';
import ExcelJS from 'exceljs';

import {
  SecurityIncidentStatusNames,
  type SecurityIncidentStatusValue,
} from 'meteor/idreesia-common/constants/security';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityEvents,
  SecurityIncidentCategories,
} from 'meteor/idreesia-common/server/collections/security';

import {
  getSecurityEventIncidentReport,
  severityName,
} from './event-incident-report';
import type { SecurityIncidentAccess } from './incidents';
import { getSecurityQmsDashboard, type SecurityQmsDashboardAccess } from './security-qms-dashboard';

/*
 * Excel exports of the security records. Kept apart from the rest of the
 * security logic because they need exceljs.
 */

const formatTime = (date?: Date | null) =>
  date ? dayjs(date).format('DD MMM YYYY, hh:mm A') : '';

const nameMap = async (
  collection: { find(selector: object, options: object): { fetchAsync(): Promise<unknown[]> } },
  ids: Array<string | null | undefined>
) => {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  const docs = unique.length
    ? ((await collection
        .find({ _id: { $in: unique } }, { fields: { name: 1 } })
        .fetchAsync()) as Array<{ _id: string; name: string }>)
    : [];
  return new Map(docs.map(doc => [doc._id, doc.name]));
};

function addSheet(
  workbook: InstanceType<typeof ExcelJS.Workbook>,
  name: string,
  rows: Array<Record<string, unknown>>,
  headers: string[]
) {
  const sheet = workbook.addWorksheet(name);
  sheet.columns = headers.map(header => ({ header, key: header, width: 22 }));
  rows.forEach(row => sheet.addRow(row));
}

/**
 * An event's incident report: its figures on one sheet, its incidents on
 * another. The argument is the event's id. Restricted incidents count only
 * when the access given (the user downloading it) allows them.
 */
export async function exportSecurityEventIncidentReport(
  reportArgs: string,
  access: SecurityIncidentAccess = { canSeeRestricted: false }
) {
  const eventId = (reportArgs ?? '').trim();
  const report = await getSecurityEventIncidentReport(eventId, access);
  const event = await SecurityEvents.findOneAsync(eventId);
  const [categories, areas, booths] = await Promise.all([
    nameMap(SecurityIncidentCategories, report.incidents.map(incident => incident.categoryId)),
    nameMap(SecurityAreas, report.incidents.map(incident => incident.areaId)),
    nameMap(SecurityBooths, report.incidents.map(incident => incident.boothId)),
  ]);

  const figures: Array<Record<string, unknown>> = [];
  const add = (group: string, figure: string, value: number | string | null) =>
    figures.push({ Group: group, Figure: figure, Value: value ?? '' });
  add('Event', 'Name', String(event?.name ?? ''));
  add('Incidents', 'Total', report.total);
  add('Incidents', 'Open', report.open);
  add('Incidents', 'Closed', report.closed);
  add('Incidents', 'Cancelled', report.cancelled);
  add('Incidents', 'Average hours to close', report.averageHoursToClose);
  report.byCategory.forEach(row => add('By category', row.label, row.count));
  report.bySeverity.forEach(row => add('By severity', row.label, row.count));
  report.byArea.forEach(row => add('By area', row.label, row.count));
  report.byBooth.forEach(row => add('By booth', row.label, row.count));
  report.byHour
    .filter(row => row.count)
    .forEach(row => add('By hour', `${String(row.hour).padStart(2, '0')}:00`, row.count));
  if (report.lessonsLearned) add('Lessons learned', '', report.lessonsLearned);

  const incidents = report.incidents.map(incident => ({
    Incident: incident.incidentNo,
    Title: incident.title,
    Happened: formatTime(incident.occurredAt),
    Category: categories.get(incident.categoryId) ?? '',
    Severity: severityName(incident.severity),
    Booth: incident.boothId ? booths.get(incident.boothId) ?? '' : '',
    Area: incident.areaId ? areas.get(incident.areaId) ?? '' : '',
    Location: incident.locationText ?? '',
    Status:
      SecurityIncidentStatusNames[incident.status as SecurityIncidentStatusValue] ??
      incident.status,
    Closed: formatTime(incident.closedAt),
    Restricted: incident.isRestricted ? 'Yes' : '',
  }));

  const workbook = new ExcelJS.Workbook();
  addSheet(workbook, 'Summary', figures, ['Group', 'Figure', 'Value']);
  addSheet(workbook, 'Incidents', incidents, [
    'Incident',
    'Title',
    'Happened',
    'Category',
    'Severity',
    'Booth',
    'Area',
    'Location',
    'Status',
    'Closed',
    'Restricted',
  ]);
  const data = await workbook.xlsx.writeBuffer();
  return Buffer.from(data as Uint8Array);
}

const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/**
 * The Incidents & Quality dashboard, for management review. The argument
 * is "from,to,eventId" (dates in milliseconds; any may be empty). Each part
 * is included only as far as the access given (the user downloading it)
 * allows.
 */
export async function exportSecurityQmsDashboard(
  reportArgs: string,
  access: SecurityQmsDashboardAccess
) {
  const [from, to, eventId] = (reportArgs ?? '').split(',').map(part => part.trim());
  const dashboard = await getSecurityQmsDashboard(
    { dateFrom: from || null, dateTo: to || null, eventId: eventId || null },
    access
  );
  const event = dashboard.eventId ? await SecurityEvents.findOneAsync(dashboard.eventId) : null;
  const workbook = new ExcelJS.Workbook();

  const summary: Array<{ Group: string; Figure: string; Value: unknown }> = [
    { Group: 'Period', Figure: 'From', Value: dayjs(dashboard.dateFrom).format('DD MMM YYYY') },
    { Group: 'Period', Figure: 'To', Value: dayjs(dashboard.dateTo).format('DD MMM YYYY') },
    { Group: 'Period', Figure: 'Event', Value: event ? String(event.name) : 'All' },
  ];
  const { incidents, risks, inspections } = dashboard;
  if (incidents) {
    summary.push(
      { Group: 'Incidents', Figure: 'Total', Value: incidents.total },
      { Group: 'Incidents', Figure: 'Open', Value: incidents.open },
      { Group: 'Incidents', Figure: 'Closed', Value: incidents.closed },
      { Group: 'Incidents', Figure: 'Cancelled', Value: incidents.cancelled },
      { Group: 'Incidents', Figure: 'Mean hours to take up', Value: incidents.meanHoursToAcknowledge ?? '' },
      { Group: 'Incidents', Figure: 'Mean hours to close', Value: incidents.meanHoursToClose ?? '' }
    );
  }
  if (risks) {
    summary.push(
      { Group: 'Risks', Figure: 'Active', Value: risks.active },
      { Group: 'Risks', Figure: 'Overdue for review', Value: risks.reviewOverdue },
      ...risks.byLevel.map(row => ({ Group: 'Risks', Figure: row.label, Value: row.count }))
    );
  }
  if (inspections) {
    summary.push(
      { Group: 'Inspections', Figure: 'Completed', Value: inspections.completed },
      { Group: 'Inspections', Figure: 'With failed findings', Value: inspections.withFailures },
      { Group: 'Drills', Figure: 'Held', Value: inspections.drills }
    );
  }
  addSheet(workbook, 'Summary', summary, ['Group', 'Figure', 'Value']);

  if (incidents) {
    const breakdown = [
      ...incidents.byCategory.map(row => ({ By: 'Category', Name: row.label, Incidents: row.count })),
      ...incidents.bySeverity.map(row => ({ By: 'Severity', Name: row.label, Incidents: row.count })),
      ...incidents.byArea.map(row => ({ By: 'Area', Name: row.label, Incidents: row.count })),
      ...incidents.byBooth.map(row => ({ By: 'Booth', Name: row.label, Incidents: row.count })),
    ];
    addSheet(workbook, 'Breakdown', breakdown, ['By', 'Name', 'Incidents']);
    addSheet(
      workbook,
      'Monthly',
      incidents.monthly.map(row => ({ Month: row.month, Reported: row.reported, Closed: row.closed })),
      ['Month', 'Reported', 'Closed']
    );
    addSheet(
      workbook,
      'Day and Hour',
      incidents.heatmap
        .slice()
        .sort((a, b) => a.day - b.day || a.hour - b.hour)
        .map(cell => ({
          Day: WEEKDAY_NAMES[cell.day] ?? '',
          Hour: `${String(cell.hour).padStart(2, '0')}:00`,
          Incidents: cell.count,
        })),
      ['Day', 'Hour', 'Incidents']
    );
    addSheet(
      workbook,
      'Actions by Owner',
      (dashboard.actionsByOwner ?? []).map(row => ({ Owner: row.name, Open: row.open, Overdue: row.overdue })),
      ['Owner', 'Open', 'Overdue']
    );
    addSheet(
      workbook,
      'Repeat People',
      (dashboard.repeatPeople ?? []).map(row => ({ Person: row.name, Incidents: row.count })),
      ['Person', 'Incidents']
    );
  }
  addSheet(
    workbook,
    'Needs Attention',
    dashboard.alerts.map(alert => ({ Item: alert.message, Count: alert.count })),
    ['Item', 'Count']
  );

  const data = await workbook.xlsx.writeBuffer();
  return Buffer.from(data as Uint8Array);
}
