import {
  Appraisals,
  AppraisalTemplates,
  AuditChecklists,
  DisciplinaryActions,
  HrAudits,
  Ncrs,
  Competencies,
  EmployeeCompetences,
  HrDocumentAcknowledgements,
  HrDocumentAssignments,
  HrDocumentRevisions,
  HrDocuments,
  HrFiles,
  Inductions,
  Jobs,
  TrainingCourses,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

/** Indexes of the quality (QMS) collections: competence, training and files. */
export async function ensureQmsIndexes() {
  await Competencies.rawCollection().createIndex({ name: 1 });
  const records = EmployeeCompetences.rawCollection();
  await records.createIndex({ personId: 1, competencyId: 1, isCurrent: 1 });
  await records.createIndex({ isCurrent: 1, expiresOn: 1 });
  await records.createIndex({ competencyId: 1 });
  await records.createIndex({ trainingSessionId: 1 }, { sparse: true });
  await Jobs.rawCollection().createIndex({ 'requirements.competencyId': 1 });
  await TrainingCourses.rawCollection().createIndex({ 'competencies.competencyId': 1 });
  const sessions = TrainingSessions.rawCollection();
  await sessions.createIndex({ status: 1, scheduledOn: -1 });
  await sessions.createIndex({ courseId: 1 });
  await sessions.createIndex({ 'attendees.personId': 1 });
  await HrFiles.rawCollection().createIndex({ ownerType: 1, ownerId: 1 });
}

/** Indexes of controlled documents and inductions (QMS phase B). */
export async function ensureDocumentIndexes() {
  await HrDocuments.rawCollection().createIndex({ documentNo: 1 }, { unique: true });
  await HrDocuments.rawCollection().createIndex({ status: 1, reviewDueDate: 1 });
  await HrDocumentRevisions.rawCollection().createIndex({ documentId: 1, status: 1 });
  await HrDocumentAssignments.rawCollection().createIndex({ documentId: 1 });
  await HrDocumentAssignments.rawCollection().createIndex({ targetType: 1, targetId: 1 });
  const acknowledgements = HrDocumentAcknowledgements.rawCollection();
  await acknowledgements.createIndex({ revisionId: 1, personId: 1 }, { unique: true });
  await acknowledgements.createIndex({ personId: 1 });
  await Inductions.rawCollection().createIndex({ personId: 1, status: 1 });
  await Inductions.rawCollection().createIndex({ templateId: 1 });
}

/** Indexes of appraisals (QMS phase C). */
export async function ensureAppraisalIndexes() {
  const appraisals = Appraisals.rawCollection();
  await appraisals.createIndex({ personId: 1, status: 1 });
  await appraisals.createIndex({ status: 1, periodTo: -1 });
  await appraisals.createIndex({ templateId: 1 });
  await AppraisalTemplates.rawCollection().createIndex({ name: 1 });
}

/** Indexes of NCRs, disciplinary records and internal audits (QMS phase D). */
export async function ensureCapaIndexes() {
  const ncrs = Ncrs.rawCollection();
  await ncrs.createIndex({ ncrNo: 1 }, { unique: true });
  await ncrs.createIndex({ status: 1, raisedOn: -1 });
  await ncrs.createIndex({ 'actions.dueDate': 1 });
  await ncrs.createIndex({ personId: 1 }, { sparse: true });
  await DisciplinaryActions.rawCollection().createIndex({ personId: 1, issuedOn: -1 });
  await AuditChecklists.rawCollection().createIndex({ name: 1 });
  const audits = HrAudits.rawCollection();
  await audits.createIndex({ auditNo: 1 }, { unique: true });
  await audits.createIndex({ status: 1, auditDate: -1 });
  await audits.createIndex({ checklistId: 1 });
}
