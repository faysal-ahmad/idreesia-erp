import { COLLECTION_POLICIES, type AiAccess, readableCollections } from './access-policy';

/**
 * What the assistant knows about the HR - Employees data, one entry per
 * collection in the access policy. The system prompt includes only the
 * entries the user may read, so the model neither wastes tokens on nor
 * learns the shape of data it can't query.
 *
 * Keep in step with the schemas in server/schemas/hr and the enums in
 * constants/hr: data-dictionary.test.ts checks every policy collection has an
 * entry.
 */

export const DATA_DICTIONARY_INTRO = `All ids are strings (e.g. "SC8XRzAD6KMfLaA6z"), not ObjectIds. Fields stored as BSON dates are written in queries as {"$date": "2026-01-01T00:00:00Z"}; "$$NOW" is the current time. Other dates are plain strings, in the format each field gives. Every record has createdAt and updatedAt (dates).`;

export const DATA_DICTIONARY: Record<string, string> = {
  'common-people': `## common-people
Employees, current and former (other people in this collection are not visible).
- Current employee: isEmployee: true and deletedAt does not exist. Former employees have isEmployee: false and employeeData.employmentStatus: "exited".
- sharedData.name: name. sharedData.parentName: father's or husband's name. sharedData.ehadDate (date).
- employeeData.jobId → hr-jobs._id. employeeData.employmentStartDate, employeeData.employmentEndDate (dates, may be null).
- employeeData.employmentStatus: probation | confirmed | exited. Older records may not have it: a current employee without it counts as confirmed.
- employeeData.probationEndDate, employeeData.confirmationDate (dates). employeeData.reportsToPersonId → common-people._id. employeeData.workingDays: ["Sat", ...].
- employeeData.salary (number) and employeeData.benefits [{ benefitTypeId → hr-benefit-types._id, amount }]: current pay.
- sharedData.imageKey: set when the person has a photo (a storage key; the photo itself can't be shown here, it is on the employee's page in the ERP). sharedData.imageThumbnailKey: a smaller copy.
- userId: the ERP user account. Only a non-null value means the person has an account.
- Two employees can share a name: group and join by _id, not by name.`,

  'hr-employment-events': `## hr-employment-events
Employment history, one record per event.
- personId → common-people._id. eventType: joined | confirmed | job-changed | exited | rejoined | pay-changed. effectiveDate (date).
- details: { jobId } for joined/rejoined/exited, { fromJobId, toJobId } for job-changed, { effectiveMonth, fromSalary, toSalary, fromBenefits, toBenefits } for pay-changed.
- exitReason (exited): resigned | terminated | retired | deceased | other. Often missing on older records.
- remarks. Many joined/exited events were backfilled ("Backfilled from the employment start date.").`,

  'hr-jobs': `## hr-jobs
- name, urduName, description, startTime and endTime ("HH:mm"), responsibilities.
- requirements: [{ competencyId → hr-competencies._id, requiredLevel (1-4), isMandatory }].`,

  'hr-leave-types': `## hr-leave-types
- name, isPaid, annualEntitlementDays, allowCarryForward, maxCarryForwardDays, isActive.`,

  'hr-benefit-types': `## hr-benefit-types
- name, payment: with-salary | separate, isActive.`,

  'hr-bonus-types': `## hr-bonus-types
- name, defaultBasis: salary-multiple | fixed, defaultValue, isActive.`,

  'hr-competencies': `## hr-competencies
- name, category: skill | qualification | certification | training | behaviour, description, validityMonths (null = never expires), isActive.`,

  'hr-training-courses': `## hr-training-courses
- title, description, durationHours, deliveryType: internal | external, isActive.
- competencies: [{ competencyId → hr-competencies._id, level }] the course gives.`,

  'hr-induction-templates': `## hr-induction-templates
- name, jobIds (→ hr-jobs._id), items: [{ title, documentId, courseId }], isActive.`,

  'hr-appraisal-templates': `## hr-appraisal-templates
- name, type: probation | annual | other, ratingLabels, criteria: [{ title, description, weight }], isActive.`,

  'hr-audit-checklists': `## hr-audit-checklists
- name, items: [{ title, guidance, autoCheck }], isActive.`,

  'hr-employee-day-attendances': `## hr-employee-day-attendances
One record per job per day: that job's roster for the date.
- jobId → hr-jobs._id. date: string "YYYY-MM-DD"; compare as strings, e.g. { "date": { "$gte": "2026-12-01" } }.
- employees: [{ employeeId → common-people._id, name, attendance: present | late | absent (missing = not marked), checkInAt, checkOutAt (dates) }]. Use $unwind: "$employees" to count per employee, and group by employees.employeeId.`,

  'hr-leave-requests': `## hr-leave-requests
- personId → common-people._id, leaveTypeId → hr-leave-types._id.
- fromDate, toDate: strings "YYYY-MM-DD", both included. halfDay, days (working days covered).
- status: submitted | approved | rejected | cancelled. reason, approvedAt, rejectedAt, rejectionReason.`,

  'hr-leave-adjustments': `## hr-leave-adjustments
Manual changes to a leave balance.
- personId, leaveTypeId, year (number), days (+/-), reason.`,

  'hr-salaries': `## hr-salaries
One salary sheet row per employee per month.
- karkunId → common-people._id (the employee), jobId → hr-jobs._id.
- month: string "MM-YYYY" (e.g. "03-2026"). It does not sort as a date: compare with $dateFromString { dateString: { $concat: ["01-", "$month"] }, format: "%d-%m-%Y" }.
- salary, arrears, otherDeduction, openingLoan, loanDeduction, newLoan, closingLoan, netPayment (numbers, PKR).
- benefits: [{ benefitTypeId, amount }], loanDeductions: [{ loanId, amount }], bonuses: [{ bonusId, amount }].`,

  'hr-loans': `## hr-loans
- personId → common-people._id. loanType: loan | salary-advance. amount, installmentAmount, startMonth ("MM-YYYY"), reason.
- status: requested | approved | active | settled | rejected | cancelled | written-off. approvedAt, disbursedOn, settledOn (dates). isLegacy: opening balances from before the ERP.`,

  'hr-loan-transactions': `## hr-loan-transactions
- loanId → hr-loans._id, personId. type: disbursement | repayment | adjustment | write-off. amount, month ("MM-YYYY"), date, source: salary | manual | migration.`,

  'hr-loan-write-offs': `## hr-loan-write-offs
- loanId, personId, amount, reason, status: requested | approved | rejected | cancelled.`,

  'hr-bonus-runs': `## hr-bonus-runs
- name, bonusTypeId → hr-bonus-types._id, month ("MM-YYYY"), basis: salary-multiple | fixed, value, paymentMode: separate | with-salary, status: draft | submitted | approved | paid | cancelled, approvedAt, paidOn.`,

  'hr-bonuses': `## hr-bonuses
One employee's bonus in a run.
- runId → hr-bonus-runs._id, personId, jobId, amount, basisSalary, paidOn.`,

  'hr-employee-competences': `## hr-employee-competences
- personId → common-people._id, competencyId → hr-competencies._id, level (1-4), achievedOn, expiresOn (dates).
- source: manual | training, trainingSessionId. isCurrent: the latest record for that person and competency. verifiedAt.`,

  'hr-training-sessions': `## hr-training-sessions
- courseId → hr-training-courses._id, title, scheduledOn, endsOn (dates), trainerPersonId, trainerName, venue.
- status: planned | completed | cancelled. completedAt.
- attendees: [{ personId, attendance: present | absent, result: pass | fail | n/a, score, effectiveness: { rating, evaluatedOn } }].`,

  'hr-documents': `## hr-documents
Controlled documents (policies, SOPs, job descriptions, forms).
- documentNo, title, category: policy | sop | code-of-conduct | job-description | form | other, description.
- ownerPersonId, reviewIntervalMonths, currentRevisionId → hr-document-revisions._id, effectiveDate, reviewDueDate, lastReviewedAt (dates).
- status: active | obsolete.`,

  'hr-document-revisions': `## hr-document-revisions
- documentId → hr-documents._id, revisionNo, changeSummary.
- englishContent, urduContent: the document text in Markdown, in English (the reference version) and Urdu (optional translation). Long: don't return them from run_query; use search_sops and get_sop to read documents.
- status: draft | submitted | approved | superseded | withdrawn. submittedAt, approvedAt, effectiveDate, supersededAt (dates).`,

  'hr-document-assignments': `## hr-document-assignments
Who must read a document.
- documentId, targetType: job | person, targetId (hr-jobs._id or common-people._id).`,

  'hr-document-acknowledgements': `## hr-document-acknowledgements
- documentId, revisionId, personId, acknowledgedAt (date), method: hr-recorded | self.`,

  'hr-inductions': `## hr-inductions
- personId, templateId, templateName, startedOn (date), status: open | completed | cancelled, completedAt.
- items: [{ title, documentId, courseId, completedOn }].`,

  'hr-appraisals': `## hr-appraisals
- personId, templateName, type: probation | annual | other, periodFrom, periodTo (dates), reviewerPersonId.
- ratings: [{ title, weight, rating, comments }], overallRating, strengths, improvements.
- status: draft | submitted | reviewed | acknowledged | closed | cancelled.`,

  'hr-audits': `## hr-audits
Internal HR audits.
- auditNo, title, checklistName, auditDate (date), auditorPersonId, jobIds.
- status: planned | in-progress | completed | cancelled.
- findings: [{ title, result: conform | nonconform | observation | not-applicable, notes, affectedPersonIds, ncrId }].`,

  'hr-ncrs': `## hr-ncrs
Non-conformance reports and their corrective actions.
- ncrNo, title, description, raisedOn (date), personId, jobId, rootCause.
- source: audit | appraisal | complaint | incident | grievance | other. severity: minor | major | critical.
- status: open | investigating | action-planned | implemented | verified (all still open) | closed | cancelled. closedAt.
- actions: [{ description, ownerPersonId, dueDate, completedOn }]. An action is overdue when dueDate is past and completedOn is missing.
- verifications: [{ effective, remarks, verifiedOn }].`,

  'hr-disciplinary-actions': `## hr-disciplinary-actions
- personId, type: verbal-warning | written-warning | show-cause | final-warning | suspension | other.
- issuedOn (date), reason, outcome, ncrId, status: open | closed, closedOn.`,
};

/** The dictionary for one user's prompt. */
export function dataDictionaryFor(access: AiAccess) {
  const readable = readableCollections(access);
  if (readable.length === 0) return '';
  return [DATA_DICTIONARY_INTRO, ...readable.map(c => DATA_DICTIONARY[c])].join('\n\n');
}

export const POLICY_COLLECTIONS = Object.keys(COLLECTION_POLICIES);
