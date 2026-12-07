import dayjs from 'dayjs';

import {
  KarkunCompetenceStatus,
  KarkunCompetenceStatusNames,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { Duties } from 'meteor/idreesia-common/server/collections/hr';
import { createWorkbookBuffer } from 'meteor/idreesia-common/server/business-logic/common/excel-exporter';

import { getKarkunSkillsMatrix } from './karkun-competences';
import { getKarkunQmsDashboard } from './karkun-qms-dashboard';
import type { KarkunNcrAccess } from './karkun-ncrs';

/*
 * Excel exports of the karkun quality records. Kept out of the barrel
 * index.ts because they need exceljs.
 */

/**
 * The karkun skills matrix, one row per karkun and one column per
 * competency. The argument is a comma-separated list of duty ids (empty
 * means every duty that requires something), optionally followed by `;`
 * and a team id to narrow to that team's karkuns.
 */
export async function exportHrKarkunSkillsMatrix(reportArgs: string) {
  const [dutyPart = '', teamPart = ''] = (reportArgs ?? '').split(';');
  const dutyIds = dutyPart
    .split(',')
    .map(id => id.trim())
    .filter(Boolean);
  const teamId = teamPart.trim() || null;
  const matrix = await getKarkunSkillsMatrix({ dutyIds, teamId });
  const [people, duties] = await Promise.all([
    People.find(
      { _id: { $in: matrix.rows.map(row => row.personId) } },
      { fields: { 'sharedData.name': 1 } }
    ).fetchAsync() as Promise<Array<{ _id: string; sharedData?: { name?: string } }>>,
    Duties.find(
      { _id: { $in: [...new Set(matrix.rows.flatMap(row => row.dutyIds))] } },
      { fields: { name: 1 } }
    ).fetchAsync() as Promise<Array<{ _id: string; name: string }>>,
  ]);
  const names = new Map(people.map(person => [person._id, person.sharedData?.name ?? '']));
  const dutyNames = new Map(duties.map(duty => [duty._id, duty.name]));

  return createWorkbookBuffer(
    matrix.rows.map(row => {
      const line: Record<string, unknown> = {
        Karkun: names.get(row.personId) ?? '',
        Duties: row.dutyIds.map(id => dutyNames.get(id) ?? '').filter(Boolean).join(', '),
      };
      row.cells.forEach((cell, index) => {
        const parts: string[] = [];
        if (cell.level != null) parts.push(`L${cell.level}`);
        if (cell.isRequired) {
          parts.push(`(needs L${cell.requiredLevel}${cell.isMandatory ? ', mandatory' : ''})`);
        }
        if (cell.status !== KarkunCompetenceStatus.NOT_REQUIRED) {
          parts.push(KarkunCompetenceStatusNames[cell.status]);
        }
        if (cell.expiresOn) parts.push(`expires ${dayjs(cell.expiresOn).format('DD MMM YYYY')}`);
        line[matrix.competencies[index].name] = parts.join(' ');
      });
      return line;
    }),
    'Karkun Skills Matrix'
  );
}

/**
 * The karkun quality dashboard's figures, one row per figure, then
 * competence and attendance per duty. The argument is a duty id; empty
 * means every duty. Restricted NCRs count only when the access given (the
 * user downloading it) allows them.
 */
export async function exportHrKarkunQmsDashboard(
  reportArgs: string,
  access: KarkunNcrAccess = { canSeeRestricted: false }
) {
  const dutyId = (reportArgs ?? '').trim() || null;
  const dashboard = await getKarkunQmsDashboard({ dutyId }, access);
  const duties = (await Duties.find({
    _id: { $in: dashboard.perDuty.map(row => row.dutyId) },
  }).fetchAsync()) as Array<{ _id: string; name: string }>;
  const dutyNames = new Map(duties.map(duty => [duty._id, duty.name]));
  const { competence, training, documents, inductions, capa, attendance } = dashboard;

  const rows: Array<{ Area: string; Figure: string; Value: number | string }> = [];
  const add = (area: string, figure: string, value: number | null | undefined) =>
    rows.push({ Area: area, Figure: figure, Value: value ?? '' });

  add('Competence', 'Active karkuns', dashboard.activeKarkuns);
  add('Competence', 'Requirements', competence.required);
  add('Competence', 'Requirements met', competence.met);
  add('Competence', 'Requirements met %', competence.coveragePercent);
  add('Competence', 'Requirements missing', competence.missing);
  add('Competence', 'Expiring soon', competence.expiring);
  add('Competence', 'Expired', competence.expired);
  add('Training', 'Sessions completed this year', training.sessionsCompleted);
  add('Training', 'Karkuns trained this year', training.karkunsTrained);
  add('Documents', 'Active documents', documents.active);
  add('Documents', 'Acknowledgements needed', documents.audience);
  add('Documents', 'Acknowledged', documents.acknowledged);
  add('Documents', 'Acknowledged %', documents.acknowledgementPercent);
  add('Documents', 'Due for review', documents.reviewDue);
  add('Inductions', 'Open', inductions.open);
  add('Inductions', 'Open after 30 days', inductions.overdue);
  add('Corrective actions', 'Open NCRs', capa.openNcrs);
  add('Corrective actions', 'NCRs awaiting closure', capa.awaitingClosure);
  add('Corrective actions', 'Overdue actions', capa.overdueActions);
  const window = `Attendance ${attendance.fromDate} to ${attendance.toDate}`;
  add(window, 'Marked', attendance.marked);
  add(window, 'Present %', attendance.presentPercent);
  add(window, 'Late %', attendance.latePercent);
  add(window, 'Absent %', attendance.absentPercent);
  add(window, 'Karkuns with no duty', attendance.karkunsWithoutDuty);
  dashboard.perDuty.forEach(row => {
    const area = `By duty: ${dutyNames.get(row.dutyId) ?? row.dutyId}`;
    add(area, 'Karkuns', row.karkuns);
    add(area, 'Requirements', row.required);
    add(area, 'Requirements met', row.met);
    add(area, 'Requirements met %', row.coveragePercent);
    add(area, 'Requirements missing', row.missing);
    add(area, 'Expiring soon', row.expiring);
    add(area, 'Expired', row.expired);
    add(area, 'Attendance marked', row.attendance.marked);
    add(area, 'Present %', row.attendance.presentPercent);
    add(area, 'Late %', row.attendance.latePercent);
    add(area, 'Absent %', row.attendance.absentPercent);
  });
  dashboard.alerts.forEach(alert =>
    rows.push({ Area: 'Needs attention', Figure: alert.message, Value: alert.count })
  );

  return createWorkbookBuffer(rows, 'Karkun Quality Dashboard');
}
