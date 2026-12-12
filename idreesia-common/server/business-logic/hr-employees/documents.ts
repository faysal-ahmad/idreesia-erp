import { addMonths, endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  AcknowledgementMethod,
  type AcknowledgementMethodValue,
  HR_DOCUMENT_CATEGORIES,
  HrDocumentRevisionStatus,
  HrDocumentStatus,
  HrDocumentTargetType,
  MAX_DOCUMENT_REVIEW_MONTHS,
  MAX_HR_DOCUMENT_CONTENT_LENGTH,
  OPEN_HR_DOCUMENT_REVISION_STATUSES,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  HrDocumentAcknowledgements,
  HrDocumentAssignments,
  HrDocumentRevisions,
  HrDocuments,
  Jobs,
  type HrDocumentDocument,
  type HrDocumentRevisionDocument,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import {
  cleanText,
  parseHrDate,
  requireText,
  type ActingUser,
} from '../hr-common/internal';
import { CURRENT_EMPLOYEE_SELECTOR } from './employee-competences';

/*
 * Controlled documents: HR's policies, SOPs, codes of conduct...
 *
 * A document's content is in its revisions. A revision is drafted (its
 * Markdown text, in English and optionally in Urdu), submitted, then
 * approved, which makes it the document's current revision and supersedes
 * the previous one. A submitted revision can be
 * returned to draft with a reason; an open one can be withdrawn. Only one
 * revision is open (draft or submitted) at a time.
 *
 * A document applies to everyone in its assigned jobs and to each assigned
 * person. HR records that they have acknowledged the current revision; a new
 * revision needs acknowledging again.
 */

type DateInput = string | number | Date | null | undefined;

const audit = (
  entityType: string,
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

const withoutNulls = (doc: Record<string, unknown>) => {
  const set: Record<string, unknown> = {};
  const unset: Record<string, ''> = {};
  Object.entries(doc).forEach(([key, value]) => {
    if (value === null || value === undefined) unset[key] = '';
    else set[key] = value;
  });
  return { set, unset };
};

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function notInFuture(date: Date, label: string) {
  if (date > endOfDay(new Date())) {
    throw hrError('BAD_USER_INPUT', `The ${label} can not be in the future.`);
  }
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export interface HrDocumentValues {
  documentNo: string;
  title: string;
  category: string;
  description?: string | null;
  ownerPersonId?: string | null;
  reviewIntervalMonths: number;
}

async function cleanDocument(values: HrDocumentValues, exceptId?: string) {
  const documentNo = requireText(values.documentNo, 'Document number', 50);
  if (!(HR_DOCUMENT_CATEGORIES as string[]).includes(values.category)) {
    throw hrError('BAD_USER_INPUT', 'Please choose a category.');
  }
  const reviewIntervalMonths = Number(values.reviewIntervalMonths);
  if (
    !Number.isInteger(reviewIntervalMonths) ||
    reviewIntervalMonths < 1 ||
    reviewIntervalMonths > MAX_DOCUMENT_REVIEW_MONTHS
  ) {
    throw hrError(
      'BAD_USER_INPUT',
      `The review interval must be 1 to ${MAX_DOCUMENT_REVIEW_MONTHS} months.`
    );
  }
  const ownerPersonId = cleanText(values.ownerPersonId) ?? null;
  if (ownerPersonId && !(await People.findOneAsync(ownerPersonId, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'The document owner was not found.');
  }
  const duplicate = await HrDocuments.findOneAsync({
    documentNo: { $regex: `^${escapeRegExp(documentNo)}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (duplicate) {
    throw hrError('CONFLICT', `There is already a document numbered ${duplicate.documentNo}.`);
  }
  return {
    documentNo,
    title: requireText(values.title, 'Title'),
    category: values.category,
    description: cleanText(values.description) ?? null,
    ownerPersonId,
    reviewIntervalMonths,
  };
}

async function requireDocument(_id: string) {
  const document = await HrDocuments.findOneAsync(_id);
  if (!document) throw hrError('NOT_FOUND', 'That document was not found.');
  return document;
}

function assertActive(document: HrDocumentDocument) {
  if (document.status !== HrDocumentStatus.ACTIVE) {
    throw hrError('CONFLICT', `${document.documentNo} is obsolete.`);
  }
}

export async function createHrDocument(values: HrDocumentValues, user: ActingUser) {
  return runInTransaction(async () => {
    const doc = await cleanDocument(values);
    const date = new Date();
    const _id = await HrDocuments.insertAsync({
      ...(withoutNulls(doc).set as typeof doc),
      status: HrDocumentStatus.ACTIVE,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_DOCUMENT, _id, OperationType.CREATE, user, doc);
    // A new document starts with an empty draft, ready for its text.
    await insertDraftRevision(_id, 1, null, null, user);
    return HrDocuments.findOneAsync(_id);
  });
}

/** The text a new revision starts from: the current revision's, in both languages. */
type RevisionText = Pick<
  HrDocumentRevisionDocument,
  'englishContent' | 'urduContent' | 'englishUpdatedAt' | 'urduUpdatedAt'
>;

async function insertDraftRevision(
  documentId: string,
  revisionNo: number,
  summary: string | null,
  from: RevisionText | null | undefined,
  user: ActingUser
) {
  const date = new Date();
  const _id = await HrDocumentRevisions.insertAsync({
    documentId,
    revisionNo,
    ...(summary ? { changeSummary: summary } : {}),
    ...(from?.englishContent
      ? { englishContent: from.englishContent, englishUpdatedAt: from.englishUpdatedAt ?? date }
      : {}),
    ...(from?.urduContent
      ? { urduContent: from.urduContent, urduUpdatedAt: from.urduUpdatedAt ?? date }
      : {}),
    status: HrDocumentRevisionStatus.DRAFT,
    version: 1,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
  await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.CREATE, user, {
    documentId,
    changeSummary: summary,
  });
  return _id;
}

/**
 * Changes a document's details. A new review interval moves the review due
 * date of the current revision.
 */
export async function updateHrDocument(
  _id: string,
  version: number,
  values: HrDocumentValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const document = await requireDocument(_id);
    const doc = await cleanDocument(values, _id);
    const reviewFrom = document.lastReviewedAt ?? document.effectiveDate;
    const reviewDueDate =
      reviewFrom && doc.reviewIntervalMonths !== document.reviewIntervalMonths
        ? addMonths(reviewFrom, doc.reviewIntervalMonths)
        : undefined;
    const { set, unset } = withoutNulls(doc);
    const changed = await HrDocuments.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version } },
      {
        $set: {
          ...set,
          ...(reviewDueDate ? { reviewDueDate } : {}),
          updatedAt: new Date(),
          updatedBy: user._id,
        },
        ...(Object.keys(unset).length ? { $unset: unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', 'This document was changed by someone else. Reload and try again.');
    }
    await audit(EntityType.HR_DOCUMENT, _id, OperationType.UPDATE, user, doc);
    return HrDocuments.findOneAsync(_id);
  });
}

/** Retires a document. Its open revision has to be withdrawn first. */
export async function markHrDocumentObsolete(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const document = await requireDocument(_id);
    if (await findOpenRevision(_id)) {
      throw hrError('CONFLICT', 'Withdraw the open revision first.');
    }
    await moveStatus(
      HrDocuments as never,
      document._id,
      [HrDocumentStatus.ACTIVE],
      { status: HrDocumentStatus.OBSOLETE },
      user,
      'This document'
    );
    await audit(EntityType.HR_DOCUMENT, _id, OperationType.UPDATE, user, {
      status: HrDocumentStatus.OBSOLETE,
    });
    return HrDocuments.findOneAsync(_id);
  });
}

/** Brings an obsolete document back into use. */
export async function reactivateHrDocument(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    await requireDocument(_id);
    await moveStatus(
      HrDocuments as never,
      _id,
      [HrDocumentStatus.OBSOLETE],
      { status: HrDocumentStatus.ACTIVE },
      user,
      'This document'
    );
    await audit(EntityType.HR_DOCUMENT, _id, OperationType.UPDATE, user, {
      status: HrDocumentStatus.ACTIVE,
    });
    return HrDocuments.findOneAsync(_id);
  });
}

/**
 * Records that the current revision was reviewed and is still right: the
 * next review is due one interval after this one.
 */
export async function recordHrDocumentReview(
  _id: string,
  reviewedOn: DateInput,
  remarks: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const document = await requireDocument(_id);
    assertActive(document);
    if (!document.currentRevisionId) {
      throw hrError('CONFLICT', 'The document has no approved revision to review.');
    }
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseHrDate(reviewedOn) ?? startOfDay(new Date());
    notInFuture(date, 'review date');
    const reviewDueDate = addMonths(date, document.reviewIntervalMonths);
    await HrDocuments.updateAsync(_id, {
      $set: {
        lastReviewedAt: date,
        lastReviewedBy: user._id,
        reviewDueDate,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
      $inc: { version: 1 },
    });
    await audit(EntityType.HR_DOCUMENT, _id, OperationType.UPDATE, user, {
      reviewedOn: date,
      reviewDueDate,
      remarks: cleanText(remarks) ?? null,
    });
    return HrDocuments.findOneAsync(_id);
  });
}

export interface HrDocumentFilter {
  text?: string | null;
  category?: string | null;
  status?: string | null;
  // Only documents whose review is due on or before today.
  reviewDue?: boolean | null;
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}

export async function searchHrDocuments(filter: HrDocumentFilter = {}) {
  const selector: Record<string, unknown> = {};
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    selector.$or = [{ documentNo: pattern }, { title: pattern }];
  }
  if (filter.category) selector.category = filter.category;
  if (filter.status) selector.status = filter.status;
  if (filter.reviewDue) selector.reviewDueDate = { $lte: endOfDay(new Date()) };
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [totalResults, data] = await Promise.all([
    HrDocuments.find(selector).countAsync(),
    HrDocuments.find(selector, {
      sort: { documentNo: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
  ]);
  return { totalResults, data };
}

// ---------------------------------------------------------------------------
// Revisions waiting for approval
// ---------------------------------------------------------------------------

/** Submitted revisions with their documents, oldest submission first. */
async function submittedRevisions() {
  const revisions = (await HrDocumentRevisions.find(
    { status: HrDocumentRevisionStatus.SUBMITTED },
    { sort: { submittedAt: 1, _id: 1 } }
  ).fetchAsync()) as HrDocumentRevisionDocument[];
  const documentIds = [...new Set(revisions.map(revision => revision.documentId))];
  const documents = documentIds.length
    ? ((await HrDocuments.find({ _id: { $in: documentIds } }).fetchAsync()) as HrDocumentDocument[])
    : [];
  const byId = new Map(documents.map(document => [document._id, document]));
  return revisions
    .map(revision => ({ revision, document: byId.get(revision.documentId) }))
    .filter((row): row is { revision: HrDocumentRevisionDocument; document: HrDocumentDocument } =>
      Boolean(row.document)
    );
}

export interface PendingHrDocumentRevisionFilter {
  category?: string | null;
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}

/** Revisions waiting for approval, optionally of one document category, with paging. */
export async function searchPendingHrDocumentRevisions(filter: PendingHrDocumentRevisionFilter = {}) {
  const rows = (await submittedRevisions()).filter(
    row => !filter.category || row.document.category === filter.category
  );
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  return {
    totalResults: rows.length,
    data: rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize).map(row => row.revision),
  };
}

/** How many revisions wait for approval in each document category that has any. */
export async function countPendingHrDocumentRevisions() {
  const counts = new Map<string, number>();
  for (const { document } of await submittedRevisions()) {
    counts.set(document.category, (counts.get(document.category) ?? 0) + 1);
  }
  return HR_DOCUMENT_CATEGORIES.filter(category => counts.has(category)).map(category => ({
    category,
    count: counts.get(category)!,
  }));
}

// ---------------------------------------------------------------------------
// Revisions
// ---------------------------------------------------------------------------

const findOpenRevision = (documentId: string) =>
  HrDocumentRevisions.findOneAsync({
    documentId,
    status: { $in: OPEN_HR_DOCUMENT_REVISION_STATUSES },
  });

async function requireRevision(_id: string) {
  const revision = await HrDocumentRevisions.findOneAsync(_id);
  if (!revision) throw hrError('NOT_FOUND', 'That revision was not found.');
  return revision;
}

const revisionLabel = (revision: HrDocumentRevisionDocument) =>
  `Revision ${revision.revisionNo}`;

/** Starts the next revision of a document, as a draft, from the current revision's text (both languages). */
export async function createHrDocumentRevision(
  documentId: string,
  changeSummary: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const document = await requireDocument(documentId);
    assertActive(document);
    const open = await findOpenRevision(documentId);
    if (open) {
      throw hrError(
        'CONFLICT',
        `${revisionLabel(open)} is still open. Finish or withdraw it first.`
      );
    }
    const last = await HrDocumentRevisions.findOneAsync(
      { documentId },
      { sort: { revisionNo: -1 } }
    );
    const current = document.currentRevisionId
      ? await HrDocumentRevisions.findOneAsync(document.currentRevisionId, {
          fields: { englishContent: 1, urduContent: 1, englishUpdatedAt: 1, urduUpdatedAt: 1 },
        })
      : null;
    const summary = cleanText(changeSummary) ?? null;
    const _id = await insertDraftRevision(
      documentId,
      (last?.revisionNo ?? 0) + 1,
      summary,
      current,
      user
    );
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

/** Changes a draft revision's summary of changes. */
export async function updateHrDocumentRevision(
  _id: string,
  changeSummary: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireRevision(_id);
    const summary = cleanText(changeSummary) ?? null;
    const changed = await HrDocumentRevisions.updateAsync(
      { _id: { $eq: _id }, status: HrDocumentRevisionStatus.DRAFT },
      {
        ...(summary
          ? { $set: { changeSummary: summary, updatedAt: new Date(), updatedBy: user._id } }
          : {
              $set: { updatedAt: new Date(), updatedBy: user._id },
              $unset: { changeSummary: '' },
            }),
        $inc: { version: 1 },
      }
    );
    if (!changed) throw hrError('CONFLICT', 'Only a draft revision can be changed.');
    await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      changeSummary: summary,
    });
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

/** Normalises Markdown content: Unix line ends, no trailing blank space; null when empty. */
export function cleanDocumentContent(content: string | null | undefined): string | null {
  const text = (content ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  if (!text) return null;
  if (text.length > MAX_HR_DOCUMENT_CONTENT_LENGTH) {
    throw hrError(
      'BAD_USER_INPUT',
      `The content can be at most ${MAX_HR_DOCUMENT_CONTENT_LENGTH.toLocaleString('en')} characters.`
    );
  }
  return text;
}

/**
 * Saves a draft revision's Markdown text in both languages. A language whose
 * text changed gets a new updated time, which tells when the Urdu text is
 * behind the English. With `inSync` (one language was just made to match the
 * other), both languages get the same updated time, so neither is shown as
 * behind. The version guards against two people editing the same draft at once.
 */
export async function saveHrDocumentRevisionContent(
  _id: string,
  version: number,
  englishContent: string | null | undefined,
  urduContent: string | null | undefined,
  user: ActingUser,
  inSync = false
) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    if (revision.status !== HrDocumentRevisionStatus.DRAFT) {
      throw hrError('CONFLICT', 'Only a draft revision can be changed.');
    }
    const english = cleanDocumentContent(englishContent);
    const urdu = cleanDocumentContent(urduContent);
    const now = new Date();
    const set: Record<string, unknown> = { updatedAt: now, updatedBy: user._id };
    const unset: Record<string, ''> = {};
    const apply = (field: 'englishContent' | 'urduContent', stamp: string, text: string | null) => {
      if (text === (revision[field] ?? null)) return;
      if (text) {
        set[field] = text;
        set[stamp] = now;
      } else {
        unset[field] = '';
        unset[stamp] = '';
      }
    };
    apply('englishContent', 'englishUpdatedAt', english);
    apply('urduContent', 'urduUpdatedAt', urdu);
    if (inSync && english && urdu) {
      set.englishUpdatedAt = now;
      set.urduUpdatedAt = now;
    }
    const changed = await HrDocumentRevisions.updateAsync(
      {
        _id: { $eq: _id },
        status: HrDocumentRevisionStatus.DRAFT,
        version: { $eq: version },
      },
      {
        $set: set,
        ...(Object.keys(unset).length ? { $unset: unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', 'This revision was changed by someone else. Reload and try again.');
    }
    // The text itself is kept by the revision; the audit log records its size.
    await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      englishContentLength: english?.length ?? 0,
      urduContentLength: urdu?.length ?? 0,
    });
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

/** Sends a draft for approval. It needs its English text; the Urdu text is optional. */
/**
 * Submits a draft revision for approval, with what changed in it (kept as the
 * revision's summary of changes when given).
 */
export async function submitHrDocumentRevision(
  _id: string,
  user: ActingUser,
  changeSummary?: string | null
) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    const summary = cleanText(changeSummary) ?? null;
    if (!revision.englishContent) {
      throw hrError('BAD_USER_INPUT', 'Write the English text before submitting.');
    }
    await moveStatus(
      HrDocumentRevisions as never,
      _id,
      [HrDocumentRevisionStatus.DRAFT],
      {
        status: HrDocumentRevisionStatus.SUBMITTED,
        submittedAt: new Date(),
        submittedBy: user._id,
        ...(summary ? { changeSummary: summary } : {}),
      },
      user,
      revisionLabel(revision)
    );
    await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: HrDocumentRevisionStatus.SUBMITTED,
    });
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

/** Sends a submitted revision back to draft, saying what needs changing. */
export async function returnHrDocumentRevision(
  _id: string,
  returnReason: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    const reason = requireText(returnReason, 'The reason');
    await moveStatus(
      HrDocumentRevisions as never,
      _id,
      [HrDocumentRevisionStatus.SUBMITTED],
      {
        status: HrDocumentRevisionStatus.DRAFT,
        returnedAt: new Date(),
        returnedBy: user._id,
        returnReason: reason,
      },
      user,
      revisionLabel(revision)
    );
    await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: HrDocumentRevisionStatus.DRAFT,
      returnReason: reason,
    });
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

/** Abandons an open revision. Its text stays with it, as history. */
export async function withdrawHrDocumentRevision(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    await moveStatus(
      HrDocumentRevisions as never,
      _id,
      OPEN_HR_DOCUMENT_REVISION_STATUSES,
      { status: HrDocumentRevisionStatus.WITHDRAWN, withdrawnAt: new Date(), withdrawnBy: user._id },
      user,
      revisionLabel(revision)
    );
    await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: HrDocumentRevisionStatus.WITHDRAWN,
    });
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

/**
 * Approves a submitted revision: it becomes the document's current revision
 * from its effective date (today by default), the previous one is
 * superseded, and the next review is due one interval later.
 */
export async function approveHrDocumentRevision(
  _id: string,
  effectiveDate: DateInput,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    const document = await requireDocument(revision.documentId);
    assertActive(document);
    const effective = parseHrDate(effectiveDate) ?? startOfDay(new Date());
    const now = new Date();
    await moveStatus(
      HrDocumentRevisions as never,
      _id,
      [HrDocumentRevisionStatus.SUBMITTED],
      {
        status: HrDocumentRevisionStatus.APPROVED,
        approvedAt: now,
        approvedBy: user._id,
        effectiveDate: effective,
      },
      user,
      revisionLabel(revision)
    );
    if (document.currentRevisionId) {
      await HrDocumentRevisions.updateAsync(
        { _id: document.currentRevisionId, status: HrDocumentRevisionStatus.APPROVED },
        {
          $set: {
            status: HrDocumentRevisionStatus.SUPERSEDED,
            supersededAt: now,
            updatedAt: now,
            updatedBy: user._id,
          },
          $inc: { version: 1 },
        }
      );
    }
    const reviewDueDate = addMonths(effective, document.reviewIntervalMonths);
    await HrDocuments.updateAsync(document._id, {
      $set: {
        currentRevisionId: _id,
        effectiveDate: effective,
        reviewDueDate,
        updatedAt: now,
        updatedBy: user._id,
      },
      $unset: { lastReviewedAt: '', lastReviewedBy: '' },
      $inc: { version: 1 },
    });
    await audit(EntityType.HR_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: HrDocumentRevisionStatus.APPROVED,
      effectiveDate: effective,
    });
    await audit(EntityType.HR_DOCUMENT, document._id, OperationType.UPDATE, user, {
      currentRevisionId: _id,
      revisionNo: revision.revisionNo,
      effectiveDate: effective,
      reviewDueDate,
    });
    return HrDocumentRevisions.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Who a document applies to
// ---------------------------------------------------------------------------

/** Replaces who a document applies to: these jobs and these people. */
export async function setHrDocumentAssignments(
  documentId: string,
  jobIds: string[],
  personIds: string[],
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireDocument(documentId);
    const jobs = [...new Set(jobIds.filter(Boolean))];
    const people = [...new Set(personIds.filter(Boolean))];
    if ((await Jobs.find({ _id: { $in: jobs } }).countAsync()) !== jobs.length) {
      throw hrError('NOT_FOUND', 'One of the jobs was not found.');
    }
    if ((await People.find({ _id: { $in: people } }).countAsync()) !== people.length) {
      throw hrError('NOT_FOUND', 'One of the people was not found.');
    }
    await HrDocumentAssignments.removeAsync({ documentId });
    const date = new Date();
    const targets = [
      ...jobs.map(targetId => ({ targetType: HrDocumentTargetType.JOB, targetId })),
      ...people.map(targetId => ({ targetType: HrDocumentTargetType.PERSON, targetId })),
    ];
    for (const target of targets) {
      await HrDocumentAssignments.insertAsync({
        documentId,
        ...target,
        createdAt: date,
        createdBy: user._id,
        updatedAt: date,
        updatedBy: user._id,
      });
    }
    await audit(EntityType.HR_DOCUMENT, documentId, OperationType.UPDATE, user, {
      assignedJobIds: jobs,
      assignedPersonIds: people,
    });
    return getHrDocumentAssignments(documentId);
  });
}

export async function getHrDocumentAssignments(documentId: string) {
  const assignments = await HrDocumentAssignments.find({ documentId }).fetchAsync();
  return {
    jobIds: assignments
      .filter(assignment => assignment.targetType === HrDocumentTargetType.JOB)
      .map(assignment => assignment.targetId),
    personIds: assignments
      .filter(assignment => assignment.targetType === HrDocumentTargetType.PERSON)
      .map(assignment => assignment.targetId),
  };
}

/** The current employees a document applies to, by name. */
export async function getHrDocumentAudience(documentId: string): Promise<string[]> {
  const { jobIds, personIds } = await getHrDocumentAssignments(documentId);
  if (!jobIds.length && !personIds.length) return [];
  const people = await People.find(
    {
      ...CURRENT_EMPLOYEE_SELECTOR,
      $or: [{ 'employeeData.jobId': { $in: jobIds } }, { _id: { $in: personIds } }],
    },
    { fields: { _id: 1 }, sort: { 'sharedData.name': 1 } }
  ).fetchAsync();
  return people.map(person => person._id as string);
}

// ---------------------------------------------------------------------------
// Acknowledgements
// ---------------------------------------------------------------------------

/**
 * Records that these people have acknowledged the document's current
 * revision: by HR, or by an employee themselves ('self', from the mobile
 * app). People who already have are skipped. Returns how many were recorded.
 */
export async function recordHrDocumentAcknowledgements(
  documentId: string,
  personIds: string[],
  acknowledgedOn: DateInput,
  user: ActingUser,
  method: AcknowledgementMethodValue = AcknowledgementMethod.HR_RECORDED
) {
  return runInTransaction(async () => {
    const document = await requireDocument(documentId);
    assertActive(document);
    if (!document.currentRevisionId) {
      throw hrError('CONFLICT', 'The document has no approved revision to acknowledge.');
    }
    const date = parseHrDate(acknowledgedOn) ?? startOfDay(new Date());
    notInFuture(date, 'acknowledgement date');
    if (document.effectiveDate && endOfDay(date) < document.effectiveDate) {
      throw hrError(
        'BAD_USER_INPUT',
        'The acknowledgement can not be before the revision took effect.'
      );
    }
    const unique = [...new Set(personIds)];
    if (!unique.length) throw hrError('BAD_USER_INPUT', 'Please choose who acknowledged it.');
    const audience = new Set(await getHrDocumentAudience(documentId));
    if (unique.some(personId => !audience.has(personId))) {
      throw hrError(
        'BAD_USER_INPUT',
        'Only employees the document applies to can acknowledge it.'
      );
    }
    const revisionId = document.currentRevisionId;
    const already = new Set(
      (
        await HrDocumentAcknowledgements.find(
          { revisionId, personId: { $in: unique } },
          { fields: { personId: 1 } }
        ).fetchAsync()
      ).map(acknowledgement => acknowledgement.personId)
    );
    const added = unique.filter(personId => !already.has(personId));
    const now = new Date();
    for (const personId of added) {
      await HrDocumentAcknowledgements.insertAsync({
        documentId,
        revisionId,
        personId,
        acknowledgedAt: date,
        method,
        recordedBy: user._id,
        createdAt: now,
        createdBy: user._id,
        updatedAt: now,
        updatedBy: user._id,
      });
    }
    if (added.length) {
      await audit(EntityType.HR_DOCUMENT_ACKNOWLEDGEMENT, documentId, OperationType.CREATE, user, {
        revisionId,
        personIds: added,
        acknowledgedAt: date,
        method,
      });
    }
    return added.length;
  });
}

/** Removes an acknowledgement recorded by mistake. */
export async function removeHrDocumentAcknowledgement(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const acknowledgement = await HrDocumentAcknowledgements.findOneAsync(_id);
    if (!acknowledgement) throw hrError('NOT_FOUND', 'That acknowledgement was not found.');
    const removed = await HrDocumentAcknowledgements.removeAsync(_id);
    await audit(
      EntityType.HR_DOCUMENT_ACKNOWLEDGEMENT,
      acknowledgement.documentId,
      OperationType.DELETE,
      user,
      { revisionId: acknowledgement.revisionId, personId: acknowledgement.personId }
    );
    return removed;
  });
}

/**
 * Everyone the document applies to, with their acknowledgement of the
 * current revision (null while pending).
 */
export async function getHrDocumentAcknowledgementStatus(documentId: string) {
  const document = await requireDocument(documentId);
  const audience = await getHrDocumentAudience(documentId);
  const acknowledgements = document.currentRevisionId
    ? await HrDocumentAcknowledgements.find({
        revisionId: document.currentRevisionId,
        personId: { $in: audience },
      }).fetchAsync()
    : [];
  const byPerson = new Map(acknowledgements.map(item => [item.personId, item]));
  return audience.map(personId => ({
    personId,
    acknowledgement: byPerson.get(personId) ?? null,
  }));
}

/** How many people a document applies to, and how many acknowledged it. */
export async function getHrDocumentAcknowledgementSummary(document: HrDocumentDocument) {
  const audience = await getHrDocumentAudience(document._id);
  const acknowledged = document.currentRevisionId
    ? await HrDocumentAcknowledgements.find({
        revisionId: document.currentRevisionId,
        personId: { $in: audience },
      }).countAsync()
    : 0;
  return { audienceCount: audience.length, acknowledgedCount: acknowledged };
}

/**
 * The active documents with an approved revision that apply to a person
 * (through their job or by name), with their acknowledgement of each.
 */
export async function getPersonHrDocuments(personId: string) {
  const person = await People.findOneAsync(personId, { fields: { employeeData: 1 } });
  const jobId = person?.employeeData?.jobId;
  const assignments = await HrDocumentAssignments.find({
    $or: [
      { targetType: HrDocumentTargetType.PERSON, targetId: personId },
      ...(jobId ? [{ targetType: HrDocumentTargetType.JOB, targetId: jobId }] : []),
    ],
  }).fetchAsync();
  const documentIds = [...new Set(assignments.map(assignment => assignment.documentId))];
  const documents = await HrDocuments.find(
    {
      _id: { $in: documentIds },
      status: HrDocumentStatus.ACTIVE,
      currentRevisionId: { $exists: true },
    },
    { sort: { documentNo: 1 } }
  ).fetchAsync();
  const acknowledgements = await HrDocumentAcknowledgements.find({
    personId,
    revisionId: { $in: documents.map(document => document.currentRevisionId as string) },
  }).fetchAsync();
  const byRevision = new Map(acknowledgements.map(item => [item.revisionId, item]));
  return documents.map(document => ({
    documentId: document._id,
    document,
    acknowledgement: byRevision.get(document.currentRevisionId as string) ?? null,
  }));
}
