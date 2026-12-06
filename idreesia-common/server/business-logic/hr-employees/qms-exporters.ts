import dayjs from 'dayjs';

import {
  CompetenceStatus,
  CompetenceStatusNames,
} from 'meteor/idreesia-common/constants/hr/qms';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { Jobs } from 'meteor/idreesia-common/server/collections/hr';
import { createWorkbookBuffer } from 'meteor/idreesia-common/server/business-logic/common/excel-exporter';

import { getSkillsMatrix } from './employee-competences';
import { getQmsDashboard } from './qms-dashboard';

/*
 * Excel exports of the quality records. Kept out of the barrel index.ts
 * because they need exceljs.
 */

/**
 * The skills matrix, one row per employee and one column per competency.
 * The argument is a comma-separated list of job ids; empty means every job
 * that requires something.
 */
export async function exportHrSkillsMatrix(reportArgs: string) {
  const jobIds = (reportArgs ?? '')
    .split(',')
    .map(id => id.trim())
    .filter(Boolean);
  const matrix = await getSkillsMatrix({ jobIds });
  const [people, jobs] = await Promise.all([
    People.find(
      { _id: { $in: matrix.rows.map(row => row.personId) } },
      { fields: { 'sharedData.name': 1 } }
    ).fetchAsync() as Promise<Array<{ _id: string; sharedData?: { name?: string } }>>,
    Jobs.find({ _id: { $in: [...new Set(matrix.rows.map(row => row.jobId))] } }).fetchAsync() as Promise<
      Array<{ _id: string; name: string }>
    >,
  ]);
  const names = new Map(people.map(person => [person._id, person.sharedData?.name ?? '']));
  const jobNames = new Map(jobs.map(job => [job._id, job.name]));

  return createWorkbookBuffer(
    matrix.rows.map(row => {
      const line: Record<string, unknown> = {
        Employee: names.get(row.personId) ?? '',
        Job: jobNames.get(row.jobId) ?? '',
      };
      row.cells.forEach((cell, index) => {
        const parts: string[] = [];
        if (cell.level != null) parts.push(`L${cell.level}`);
        if (cell.isRequired) {
          parts.push(`(needs L${cell.requiredLevel}${cell.isMandatory ? ', mandatory' : ''})`);
        }
        if (cell.status !== CompetenceStatus.NOT_REQUIRED) {
          parts.push(CompetenceStatusNames[cell.status]);
        }
        if (cell.expiresOn) parts.push(`expires ${dayjs(cell.expiresOn).format('DD MMM YYYY')}`);
        line[matrix.competencies[index].name] = parts.join(' ');
      });
      return line;
    }),
    'Skills Matrix'
  );
}

/**
 * The quality dashboard's figures, one row per figure, then competence per
 * job. The argument is a job id; empty means every job.
 */
export async function exportHrQmsDashboard(reportArgs: string) {
  const jobId = (reportArgs ?? '').trim() || null;
  const dashboard = await getQmsDashboard({ jobId });
  const jobs = (await Jobs.find({
    _id: { $in: dashboard.perJob.map(row => row.jobId) },
  }).fetchAsync()) as Array<{ _id: string; name: string }>;
  const jobNames = new Map(jobs.map(job => [job._id, job.name]));
  const { competence, training, appraisals, documents, capa, people } = dashboard;

  const rows: Array<{ Area: string; Figure: string; Value: number | string }> = [];
  const add = (area: string, figure: string, value: number | null | undefined) =>
    rows.push({ Area: area, Figure: figure, Value: value ?? '' });

  add('Competence', 'Employees', dashboard.headcount);
  add('Competence', 'Requirements', competence.required);
  add('Competence', 'Requirements met', competence.met);
  add('Competence', 'Requirements met %', competence.coveragePercent);
  add('Competence', 'Requirements missing', competence.missing);
  add('Competence', 'Expiring soon', competence.expiring);
  add('Competence', 'Expired', competence.expired);
  add('Training', 'Sessions completed this year', training.sessionsCompleted);
  add('Training', 'People trained this year', training.peopleTrained);
  add('Training', 'Effectiveness checks due', training.effectivenessDue);
  add('Appraisals', 'Appraised in the last 12 months', appraisals.appraised);
  add('Appraisals', 'Appraised in the last 12 months %', appraisals.coveragePercent);
  add('Appraisals', 'Probation ending, no appraisal', appraisals.probationWithoutAppraisal);
  add('Documents', 'Active documents', documents.active);
  add('Documents', 'Acknowledgements needed', documents.audience);
  add('Documents', 'Acknowledged', documents.acknowledged);
  add('Documents', 'Acknowledged %', documents.acknowledgementPercent);
  add('Documents', 'Due for review', documents.reviewDue);
  add('Corrective actions', 'Open NCRs', capa.openNcrs);
  add('Corrective actions', 'NCRs awaiting closure', capa.awaitingClosure);
  add('Corrective actions', 'Overdue actions', capa.overdueActions);
  add('People, last 12 months', 'Exits', people.exits);
  add('People, last 12 months', 'Turnover %', people.turnoverPercent);
  add('People, last 12 months', 'Confirmed after probation', people.probationConfirmed);
  add('People, last 12 months', 'Left during probation', people.probationExited);
  add('People, last 12 months', 'Probation pass rate %', people.probationPassPercent);
  dashboard.perJob.forEach(row => {
    const area = `Competence by job: ${jobNames.get(row.jobId) ?? row.jobId}`;
    add(area, 'Employees', row.employees);
    add(area, 'Requirements', row.required);
    add(area, 'Requirements met', row.met);
    add(area, 'Requirements met %', row.coveragePercent);
    add(area, 'Requirements missing', row.missing);
    add(area, 'Expired', row.expired);
  });
  dashboard.alerts.forEach(alert => rows.push({ Area: 'Needs attention', Figure: alert.message, Value: alert.count }));

  return createWorkbookBuffer(rows, 'Quality Dashboard');
}
