import { COLLECTION_POLICIES, type AiAccess, readableCollections } from './access-policy';

/**
 * What the assistant knows about the HR - Karkuns data, one entry per
 * collection in the access policy. The system prompt includes only the
 * entries the user may read, so the model neither wastes tokens on nor
 * learns the shape of data it can't query.
 *
 * Keep in step with the schemas in server/schemas/hr and server/schemas/people
 * and the enums in constants/hr/karkun-qms.ts: data-dictionary.test.ts checks
 * every policy collection has an entry.
 */

export const DATA_DICTIONARY_INTRO = `All ids are strings (e.g. "SC8XRzAD6KMfLaA6z"), not ObjectIds. Fields stored as BSON dates are written in queries as {"$date": "2026-01-01T00:00:00Z"}; "$$NOW" is the current time. Other dates are plain strings, in the format each field gives. Every record has createdAt and updatedAt (dates).`;

export const DATA_DICTIONARY: Record<string, string> = {
  'common-people': `## common-people
Current karkuns of Multan (other people in this collection are not visible).
- sharedData.name: name. sharedData.parentName: father's or husband's name. sharedData.ehadDate, sharedData.birthDate (dates). sharedData.bloodGroup, sharedData.educationalQualification, sharedData.meansOfEarning.
- karkunData.cityId, karkunData.cityMehfilId. karkunData.lastTarteebDate, karkunData.msLastVisitDate, karkunData.ehadPermissionDate (dates). karkunData.ehadKarkun (bool). karkunData.mehfilRaabta, karkunData.msRaabta.
- sharedData.imageKey: set when the person has a photo (a storage key; the photo itself can't be shown here, it is on the karkun's page in the ERP).
- userId: the ERP user account. Only a non-null value means the person has an account.
- Two karkuns can share a name: group and join by _id, not by name.`,

  'hr-duties': `## hr-duties
Duties karkuns are planned for (mehfil duties are not visible).
- name, urduName, description.
- requirements: [{ competencyId → hr-karkun-competencies._id, requiredLevel (1-4), isMandatory }].`,

  'hr-duty-shifts': `## hr-duty-shifts
- dutyId → hr-duties._id, name, urduName, startTime and endTime ("HH:mm").`,

  'hr-duty-locations': `## hr-duty-locations
- dutyId → hr-duties._id, name.`,

  'hr-teams': `## hr-teams
- dutyId → hr-duties._id, name, description.
- members: [{ karkunId → common-people._id, isCoordinator, daysOfWeek: ["Sat", ...] (missing = available every day) }]. Use $unwind: "$members" to count or list members.`,

  'hr-duty-team-assignments': `## hr-duty-team-assignments
The team covering a shift at a location.
- dutyId, locationId → hr-duty-locations._id, shiftId → hr-duty-shifts._id, teamId → hr-teams._id.
- startDate: string "YYYY-MM-DD", the first day the team covers the shift.`,

  'hr-duty-day-overrides': `## hr-duty-day-overrides
Changes to the plan for one future day.
- dutyId, locationId, shiftId, date: string "YYYY-MM-DD".
- addedKarkunIds: karkuns added for the day. absentKarkunIds: team members marked absent in advance (→ common-people._id).`,

  'hr-duty-day-attendances': `## hr-duty-day-attendances
Who was on duty for a shift at a location on one day (today or earlier), with each karkun's attendance. Days after today are still plans (teams plus overrides) and have no record.
- dutyId, locationId, shiftId, shiftName, date: string "YYYY-MM-DD"; compare as strings, e.g. { "date": { "$gte": "2026-12-01" } }.
- karkuns: [{ karkunId → common-people._id, name, teamId, teamName, addedForDay, attendance: present | late | absent (missing = not marked), checkInAt, checkOutAt (dates, from the attendance kiosk) }]. Use $unwind: "$karkuns" to count per karkun, and group by karkuns.karkunId.`,

  'hr-karkun-competencies': `## hr-karkun-competencies
- name, category: skill | qualification | certification | training | behaviour, description, validityMonths (null = never expires), isActive.`,

  'hr-karkun-training-courses': `## hr-karkun-training-courses
- title, description, durationHours, deliveryType: internal | external, isActive.
- competencies: [{ competencyId → hr-karkun-competencies._id, level }] the course gives.`,

  'hr-karkun-induction-templates': `## hr-karkun-induction-templates
- name, dutyIds (→ hr-duties._id), items: [{ title, documentId, courseId }], isActive.`,

  'hr-karkun-audit-checklists': `## hr-karkun-audit-checklists
- name, items: [{ title, guidance, autoCheck }], isActive.`,

  'hr-karkun-competences': `## hr-karkun-competences
- personId → common-people._id, competencyId → hr-karkun-competencies._id, level (1-4), achievedOn, expiresOn (dates).
- source: manual | training, trainingSessionId. isCurrent: the latest record for that person and competency. verifiedAt.`,

  'hr-karkun-training-sessions': `## hr-karkun-training-sessions
- courseId → hr-karkun-training-courses._id, title, scheduledOn, endsOn (dates), trainerPersonId, trainerName, venue.
- status: planned | completed | cancelled. completedAt.
- attendees: [{ personId, attendance: present | absent, result: pass | fail | n/a, score }].`,

  'hr-karkun-documents': `## hr-karkun-documents
Controlled documents (policies, SOPs, codes of conduct, duty briefings, forms).
- documentNo, title, category: policy | sop | code-of-conduct | duty-briefing | form | other, description.
- ownerPersonId, reviewIntervalMonths, currentRevisionId → hr-karkun-document-revisions._id, effectiveDate, reviewDueDate, lastReviewedAt (dates).
- status: active | obsolete.`,

  'hr-karkun-document-revisions': `## hr-karkun-document-revisions
- documentId → hr-karkun-documents._id, revisionNo, changeSummary.
- englishContent: the document text in Markdown. Long: don't return it from run_query; use search_sops and get_sop to read documents.
- status: draft | submitted | approved | superseded | withdrawn. submittedAt, approvedAt, effectiveDate, supersededAt (dates).`,

  'hr-karkun-document-assignments': `## hr-karkun-document-assignments
Who must read a document.
- documentId, targetType: duty | team | person, targetId (hr-duties._id, hr-teams._id or common-people._id).`,

  'hr-karkun-document-acknowledgements': `## hr-karkun-document-acknowledgements
- documentId, revisionId, personId, acknowledgedAt (date), method: hr-recorded | self.`,

  'hr-karkun-inductions': `## hr-karkun-inductions
- personId, templateId, templateName, startedOn (date), status: open | completed | cancelled, completedAt.
- items: [{ title, documentId, courseId, completedOn }].`,

  'hr-karkun-audits': `## hr-karkun-audits
Duty readiness audits.
- auditNo, title, checklistName, auditDate (date), auditorPersonId, dutyIds (empty = every duty).
- status: planned | in-progress | completed | cancelled.
- findings: [{ title, result: conform | nonconform | observation | not-applicable, notes, affectedPersonIds, ncrId }].`,

  'hr-karkun-ncrs': `## hr-karkun-ncrs
Non-conformance reports and their corrective actions.
- ncrNo, title, description, raisedOn (date), personId, dutyId, locationId, rootCause.
- source: audit | incident | complaint | grievance | sop-check | other. severity: minor | major | critical.
- status: open | investigating | action-planned | implemented | verified (all still open) | closed | cancelled. closedAt.
- actions: [{ description, ownerPersonId, dueDate, completedOn }]. An action is overdue when dueDate is past and completedOn is missing.
- verifications: [{ effective, remarks, verifiedOn }].`,
};

/** The dictionary for one user's prompt. */
export function dataDictionaryFor(access: AiAccess) {
  const readable = readableCollections(access);
  if (readable.length === 0) return '';
  return [DATA_DICTIONARY_INTRO, ...readable.map(c => DATA_DICTIONARY[c])].join('\n\n');
}

export const POLICY_COLLECTIONS = Object.keys(COLLECTION_POLICIES);
