import { addDays, startOfDay, subDays } from 'date-fns';

import {
  CompetenceStatus,
  HrDocumentStatus,
  INDUCTION_OVERDUE_DAYS,
  InductionStatus,
} from 'meteor/idreesia-common/constants/hr/qms';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  HrDocumentAcknowledgements,
  HrDocuments,
  Inductions,
} from 'meteor/idreesia-common/server/collections/hr';

import { filterWithoutProbationAppraisal } from './appraisals';
import { getHrDocumentAudience } from './documents';
import { CURRENT_EMPLOYEE_SELECTOR, getSkillsMatrix } from './employee-competences';

/*
 * Checks against the quality records, shared by internal audits (automatic
 * checklist items), the quality dashboard and the daily alerts. Each returns
 * the current employees it found, optionally only those in some jobs.
 */

/** Current employees of the jobs (every current employee when none are given). */
export async function getScopePersonIds(jobIds?: string[] | null) {
  const people = (await People.find(
    {
      ...CURRENT_EMPLOYEE_SELECTOR,
      ...(jobIds?.length ? { 'employeeData.jobId': { $in: jobIds } } : {}),
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  return people.map(person => person._id);
}

/** People missing a mandatory competence of their job, or holding it below the level. */
export async function findMissingMandatoryCompetences(jobIds?: string[] | null) {
  const matrix = await getSkillsMatrix({ jobIds: jobIds?.length ? jobIds : null });
  return matrix.rows
    .filter(row =>
      row.cells.some(
        cell =>
          cell.isRequired &&
          cell.isMandatory &&
          (cell.status === CompetenceStatus.MISSING || cell.status === CompetenceStatus.BELOW_LEVEL)
      )
    )
    .map(row => row.personId);
}

/** People holding an expired competence their job requires. */
export async function findExpiredCompetences(jobIds?: string[] | null) {
  const matrix = await getSkillsMatrix({ jobIds: jobIds?.length ? jobIds : null });
  return matrix.rows
    .filter(row =>
      row.cells.some(cell => cell.isRequired && cell.status === CompetenceStatus.EXPIRED)
    )
    .map(row => row.personId);
}

/**
 * For each active document with an approved revision, the people it applies
 * to who haven't acknowledged that revision.
 */
export async function findUnacknowledgedDocuments(scope?: string[] | null) {
  const documents = await HrDocuments.find(
    { status: HrDocumentStatus.ACTIVE, currentRevisionId: { $exists: true, $ne: null } },
    { fields: { _id: 1, documentNo: 1, title: 1, currentRevisionId: 1 } }
  ).fetchAsync();
  const inScope = scope ? new Set(scope) : null;
  const rows = await Promise.all(
    documents.map(async document => {
      const audience = (await getHrDocumentAudience(document._id)).filter(
        personId => !inScope || inScope.has(personId)
      );
      if (!audience.length) return null;
      const acknowledged = await HrDocumentAcknowledgements.find(
        { revisionId: document.currentRevisionId, personId: { $in: audience } },
        { fields: { personId: 1 } }
      ).fetchAsync();
      const done = new Set(acknowledged.map(item => item.personId));
      const pending = audience.filter(personId => !done.has(personId));
      return pending.length
        ? { documentId: document._id, documentNo: document.documentNo, personIds: pending }
        : null;
    })
  );
  const result = rows.filter(
    (row): row is { documentId: string; documentNo: string; personIds: string[] } => !!row
  );
  return result;
}

/** People whose induction is still open more than INDUCTION_OVERDUE_DAYS after it started. */
export async function findOverdueInductions(scope?: string[] | null) {
  const inductions = await Inductions.find(
    {
      status: InductionStatus.OPEN,
      startedOn: { $lt: subDays(startOfDay(new Date()), INDUCTION_OVERDUE_DAYS) },
      ...(scope ? { personId: { $in: scope } } : {}),
    },
    { fields: { personId: 1 } }
  ).fetchAsync();
  const employed = new Set(await getScopePersonIds());
  return [...new Set(inductions.map(item => item.personId))].filter(id => employed.has(id));
}

/**
 * People on probation without a probation appraisal of this employment whose
 * probation ends within `withinDays` (0: has already ended).
 */
export async function findProbationWithoutAppraisal(
  withinDays: number,
  scope?: string[] | null
) {
  const people = (await People.find(
    {
      ...CURRENT_EMPLOYEE_SELECTOR,
      'employeeData.employmentStatus': 'probation',
      'employeeData.probationEndDate': { $lt: addDays(startOfDay(new Date()), withinDays) },
      ...(scope ? { _id: { $in: scope } } : {}),
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  return filterWithoutProbationAppraisal(people.map(person => person._id));
}
