import {
  Duties,
  KarkunAuditChecklists,
  KarkunAudits,
  KarkunCounters,
  KarkunNcrs,
  KarkunCompetences,
  KarkunCompetencies,
  KarkunDocumentAcknowledgements,
  KarkunDocumentAssignments,
  KarkunDocumentRevisions,
  KarkunDocuments,
  KarkunFiles,
  KarkunInductions,
  KarkunTrainingCourses,
  KarkunTrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

/** Indexes of the karkun quality (QMS) collections: competence, training and files. */
export async function ensureKarkunQmsIndexes() {
  await KarkunCompetencies.rawCollection().createIndex({ name: 1 });
  const records = KarkunCompetences.rawCollection();
  await records.createIndex({ personId: 1, competencyId: 1, isCurrent: 1 });
  await records.createIndex({ isCurrent: 1, expiresOn: 1 });
  await records.createIndex({ competencyId: 1 });
  await records.createIndex({ trainingSessionId: 1 }, { sparse: true });
  await Duties.rawCollection().createIndex({ 'requirements.competencyId': 1 }, { sparse: true });
  await KarkunTrainingCourses.rawCollection().createIndex({ 'competencies.competencyId': 1 });
  const sessions = KarkunTrainingSessions.rawCollection();
  await sessions.createIndex({ status: 1, scheduledOn: -1 });
  await sessions.createIndex({ courseId: 1 });
  await sessions.createIndex({ 'attendees.personId': 1 });
  await KarkunFiles.rawCollection().createIndex({ ownerType: 1, ownerId: 1 });
}

/** Indexes of karkun controlled documents and inductions (karkun QMS phase 2). */
export async function ensureKarkunDocumentIndexes() {
  const documents = KarkunDocuments.rawCollection();
  await documents.createIndex({ documentNo: 1 }, { unique: true });
  await documents.createIndex({ status: 1, reviewDueDate: 1 });
  await KarkunDocumentRevisions.rawCollection().createIndex({ documentId: 1, status: 1 });
  const assignments = KarkunDocumentAssignments.rawCollection();
  await assignments.createIndex({ documentId: 1 });
  await assignments.createIndex({ targetType: 1, targetId: 1 });
  const acknowledgements = KarkunDocumentAcknowledgements.rawCollection();
  await acknowledgements.createIndex({ revisionId: 1, personId: 1 }, { unique: true });
  await acknowledgements.createIndex({ personId: 1 });
  const inductions = KarkunInductions.rawCollection();
  await inductions.createIndex({ personId: 1, status: 1 });
  await inductions.createIndex({ templateId: 1 });
}

/** Indexes of karkun NCRs and duty readiness audits (karkun QMS phase 3). */
export async function ensureKarkunCapaIndexes() {
  await KarkunCounters.rawCollection().createIndex({ type: 1, year: 1 }, { unique: true });
  const ncrs = KarkunNcrs.rawCollection();
  await ncrs.createIndex({ ncrNo: 1 }, { unique: true });
  await ncrs.createIndex({ status: 1, raisedOn: -1 });
  await ncrs.createIndex({ 'actions.dueDate': 1 });
  await ncrs.createIndex({ personId: 1 }, { sparse: true });
  await ncrs.createIndex({ dutyId: 1 }, { sparse: true });
  await KarkunAuditChecklists.rawCollection().createIndex({ name: 1 });
  const audits = KarkunAudits.rawCollection();
  await audits.createIndex({ auditNo: 1 }, { unique: true });
  await audits.createIndex({ status: 1, auditDate: -1 });
  await audits.createIndex({ checklistId: 1 });
}
