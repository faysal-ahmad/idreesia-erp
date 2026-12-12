import { addMonths, endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  KARKUN_DOCUMENT_CATEGORIES,
  KarkunAcknowledgementMethod,
  KarkunDocumentRevisionStatus,
  KarkunDocumentStatus,
  KarkunDocumentTargetType,
  MAX_KARKUN_DOCUMENT_CONTENT_LENGTH,
  MAX_KARKUN_DOCUMENT_REVIEW_MONTHS,
  OPEN_KARKUN_DOCUMENT_REVISION_STATUSES,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunDocumentAcknowledgements,
  KarkunDocumentAssignments,
  KarkunDocumentRevisions,
  KarkunDocuments,
  Teams,
  type KarkunDocumentAcknowledgementDocument,
  type KarkunDocumentAssignmentDocument,
  type KarkunDocumentDocument,
  type KarkunDocumentRevisionDocument,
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
import { CURRENT_KARKUN_SELECTOR } from './karkun-competences';

/*
 * Controlled documents for karkuns: policies, SOPs, codes of conduct, duty
 * briefings... Kept apart from the HR - Employees documents.
 *
 * A document's content is in its revisions. A revision is drafted (its
 * Markdown text, in English and optionally in Urdu), submitted, then
 * approved, which makes it the document's current revision and supersedes
 * the previous one. A submitted revision can be
 * returned to draft with a reason; an open one can be withdrawn. Only one
 * revision is open (draft or submitted) at a time.
 *
 * A document applies to the karkuns on the teams of its assigned duties, the
 * members of its assigned teams, and each assigned karkun. HR records that
 * they have acknowledged the current revision; a new revision needs
 * acknowledging again.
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

export interface KarkunDocumentValues {
  documentNo: string;
  title: string;
  category: string;
  description?: string | null;
  ownerPersonId?: string | null;
  reviewIntervalMonths: number;
}

async function cleanDocument(values: KarkunDocumentValues, exceptId?: string) {
  const documentNo = requireText(values.documentNo, 'Document number', 50);
  if (!(KARKUN_DOCUMENT_CATEGORIES as string[]).includes(values.category)) {
    throw hrError('BAD_USER_INPUT', 'Please choose a category.');
  }
  const reviewIntervalMonths = Number(values.reviewIntervalMonths);
  if (
    !Number.isInteger(reviewIntervalMonths) ||
    reviewIntervalMonths < 1 ||
    reviewIntervalMonths > MAX_KARKUN_DOCUMENT_REVIEW_MONTHS
  ) {
    throw hrError(
      'BAD_USER_INPUT',
      `The review interval must be 1 to ${MAX_KARKUN_DOCUMENT_REVIEW_MONTHS} months.`
    );
  }
  const ownerPersonId = cleanText(values.ownerPersonId) ?? null;
  if (ownerPersonId && !(await People.findOneAsync(ownerPersonId, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'The document owner was not found.');
  }
  const duplicate = await KarkunDocuments.findOneAsync({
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
  const document = await KarkunDocuments.findOneAsync(_id);
  if (!document) throw hrError('NOT_FOUND', 'That document was not found.');
  return document;
}

function assertActive(document: KarkunDocumentDocument) {
  if (document.status !== KarkunDocumentStatus.ACTIVE) {
    throw hrError('CONFLICT', `${document.documentNo} is obsolete.`);
  }
}

export async function createKarkunDocument(values: KarkunDocumentValues, user: ActingUser) {
  return runInTransaction(async () => {
    const doc = await cleanDocument(values);
    const date = new Date();
    const _id = await KarkunDocuments.insertAsync({
      ...(withoutNulls(doc).set as typeof doc),
      status: KarkunDocumentStatus.ACTIVE,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_DOCUMENT, _id, OperationType.CREATE, user, doc);
    // A new document starts with an empty draft, ready for its first issue.
    await insertDraftRevision(_id, 1, null, null, user);
    return KarkunDocuments.findOneAsync(_id);
  });
}

/** The text a new revision starts from: the current revision's, in both languages. */
type RevisionText = Pick<
  KarkunDocumentRevisionDocument,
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
  const _id = await KarkunDocumentRevisions.insertAsync({
    documentId,
    revisionNo,
    ...(summary ? { changeSummary: summary } : {}),
    ...(from?.englishContent
      ? { englishContent: from.englishContent, englishUpdatedAt: from.englishUpdatedAt ?? date }
      : {}),
    ...(from?.urduContent
      ? { urduContent: from.urduContent, urduUpdatedAt: from.urduUpdatedAt ?? date }
      : {}),
    status: KarkunDocumentRevisionStatus.DRAFT,
    version: 1,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
  await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.CREATE, user, {
    documentId,
    changeSummary: summary,
  });
  return _id;
}

/**
 * Changes a document's details. A new review interval moves the review due
 * date of the current revision.
 */
export async function updateKarkunDocument(
  _id: string,
  version: number,
  values: KarkunDocumentValues,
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
    const changed = await KarkunDocuments.updateAsync(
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
    await audit(EntityType.HR_KARKUN_DOCUMENT, _id, OperationType.UPDATE, user, doc);
    return KarkunDocuments.findOneAsync(_id);
  });
}

/** Retires a document. Its open revision has to be withdrawn first. */
export async function markKarkunDocumentObsolete(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const document = await requireDocument(_id);
    if (await findOpenRevision(_id)) {
      throw hrError('CONFLICT', 'Withdraw the open revision first.');
    }
    await moveStatus(
      KarkunDocuments as never,
      document._id,
      [KarkunDocumentStatus.ACTIVE],
      { status: KarkunDocumentStatus.OBSOLETE },
      user,
      'This document'
    );
    await audit(EntityType.HR_KARKUN_DOCUMENT, _id, OperationType.UPDATE, user, {
      status: KarkunDocumentStatus.OBSOLETE,
    });
    return KarkunDocuments.findOneAsync(_id);
  });
}

/** Brings an obsolete document back into use. */
export async function reactivateKarkunDocument(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    await requireDocument(_id);
    await moveStatus(
      KarkunDocuments as never,
      _id,
      [KarkunDocumentStatus.OBSOLETE],
      { status: KarkunDocumentStatus.ACTIVE },
      user,
      'This document'
    );
    await audit(EntityType.HR_KARKUN_DOCUMENT, _id, OperationType.UPDATE, user, {
      status: KarkunDocumentStatus.ACTIVE,
    });
    return KarkunDocuments.findOneAsync(_id);
  });
}

/**
 * Records that the current revision was reviewed and is still right: the
 * next review is due one interval after this one.
 */
export async function recordKarkunDocumentReview(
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
    await KarkunDocuments.updateAsync(_id, {
      $set: {
        lastReviewedAt: date,
        lastReviewedBy: user._id,
        reviewDueDate,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
      $inc: { version: 1 },
    });
    await audit(EntityType.HR_KARKUN_DOCUMENT, _id, OperationType.UPDATE, user, {
      reviewedOn: date,
      reviewDueDate,
      remarks: cleanText(remarks) ?? null,
    });
    return KarkunDocuments.findOneAsync(_id);
  });
}

export interface KarkunDocumentFilter {
  text?: string | null;
  category?: string | null;
  status?: string | null;
  // Only documents whose review is due on or before today.
  reviewDue?: boolean | null;
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}

export async function searchKarkunDocuments(filter: KarkunDocumentFilter = {}) {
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
    KarkunDocuments.find(selector).countAsync(),
    KarkunDocuments.find(selector, {
      sort: { documentNo: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
  ]);
  return { totalResults, data };
}

// ---------------------------------------------------------------------------
// Revisions
// ---------------------------------------------------------------------------

const findOpenRevision = (documentId: string) =>
  KarkunDocumentRevisions.findOneAsync({
    documentId,
    status: { $in: OPEN_KARKUN_DOCUMENT_REVISION_STATUSES },
  });

async function requireRevision(_id: string) {
  const revision = await KarkunDocumentRevisions.findOneAsync(_id);
  if (!revision) throw hrError('NOT_FOUND', 'That revision was not found.');
  return revision;
}

const revisionLabel = (revision: KarkunDocumentRevisionDocument) =>
  `Revision ${revision.revisionNo}`;

/** Starts the next revision of a document, as a draft, from the current revision's text (both languages). */
export async function createKarkunDocumentRevision(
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
    const last = await KarkunDocumentRevisions.findOneAsync(
      { documentId },
      { sort: { revisionNo: -1 } }
    );
    const current = document.currentRevisionId
      ? await KarkunDocumentRevisions.findOneAsync(document.currentRevisionId, {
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
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

/** Changes a draft revision's summary of changes. */
export async function updateKarkunDocumentRevision(
  _id: string,
  changeSummary: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireRevision(_id);
    const summary = cleanText(changeSummary) ?? null;
    const changed = await KarkunDocumentRevisions.updateAsync(
      { _id: { $eq: _id }, status: KarkunDocumentRevisionStatus.DRAFT },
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
    await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      changeSummary: summary,
    });
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

/** Normalises Markdown content: Unix line ends, no trailing blank space; null when empty. */
export function cleanKarkunDocumentContent(content: string | null | undefined): string | null {
  const text = (content ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  if (!text) return null;
  if (text.length > MAX_KARKUN_DOCUMENT_CONTENT_LENGTH) {
    throw hrError(
      'BAD_USER_INPUT',
      `The content can be at most ${MAX_KARKUN_DOCUMENT_CONTENT_LENGTH.toLocaleString('en')} characters.`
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
export async function saveKarkunDocumentRevisionContent(
  _id: string,
  version: number,
  englishContent: string | null | undefined,
  urduContent: string | null | undefined,
  user: ActingUser,
  inSync = false
) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    if (revision.status !== KarkunDocumentRevisionStatus.DRAFT) {
      throw hrError('CONFLICT', 'Only a draft revision can be changed.');
    }
    const english = cleanKarkunDocumentContent(englishContent);
    const urdu = cleanKarkunDocumentContent(urduContent);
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
    const changed = await KarkunDocumentRevisions.updateAsync(
      {
        _id: { $eq: _id },
        status: KarkunDocumentRevisionStatus.DRAFT,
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
    await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      englishContentLength: english?.length ?? 0,
      urduContentLength: urdu?.length ?? 0,
    });
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

/** Sends a draft for approval. It needs its English text; the Urdu text is optional. */
/**
 * Submits a draft revision for approval, with what changed in it (kept as the
 * revision's summary of changes when given).
 */
export async function submitKarkunDocumentRevision(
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
      KarkunDocumentRevisions as never,
      _id,
      [KarkunDocumentRevisionStatus.DRAFT],
      {
        status: KarkunDocumentRevisionStatus.SUBMITTED,
        submittedAt: new Date(),
        submittedBy: user._id,
        ...(summary ? { changeSummary: summary } : {}),
      },
      user,
      revisionLabel(revision)
    );
    await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: KarkunDocumentRevisionStatus.SUBMITTED,
    });
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

/** Sends a submitted revision back to draft, saying what needs changing. */
export async function returnKarkunDocumentRevision(
  _id: string,
  returnReason: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    const reason = requireText(returnReason, 'The reason');
    await moveStatus(
      KarkunDocumentRevisions as never,
      _id,
      [KarkunDocumentRevisionStatus.SUBMITTED],
      {
        status: KarkunDocumentRevisionStatus.DRAFT,
        returnedAt: new Date(),
        returnedBy: user._id,
        returnReason: reason,
      },
      user,
      revisionLabel(revision)
    );
    await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: KarkunDocumentRevisionStatus.DRAFT,
      returnReason: reason,
    });
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

/** Abandons an open revision. Its text stays with it, as history. */
export async function withdrawKarkunDocumentRevision(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const revision = await requireRevision(_id);
    await moveStatus(
      KarkunDocumentRevisions as never,
      _id,
      OPEN_KARKUN_DOCUMENT_REVISION_STATUSES,
      { status: KarkunDocumentRevisionStatus.WITHDRAWN, withdrawnAt: new Date(), withdrawnBy: user._id },
      user,
      revisionLabel(revision)
    );
    await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: KarkunDocumentRevisionStatus.WITHDRAWN,
    });
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

/**
 * Approves a submitted revision: it becomes the document's current revision
 * from its effective date (today by default), the previous one is
 * superseded, and the next review is due one interval later.
 */
export async function approveKarkunDocumentRevision(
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
      KarkunDocumentRevisions as never,
      _id,
      [KarkunDocumentRevisionStatus.SUBMITTED],
      {
        status: KarkunDocumentRevisionStatus.APPROVED,
        approvedAt: now,
        approvedBy: user._id,
        effectiveDate: effective,
      },
      user,
      revisionLabel(revision)
    );
    if (document.currentRevisionId) {
      await KarkunDocumentRevisions.updateAsync(
        { _id: document.currentRevisionId, status: KarkunDocumentRevisionStatus.APPROVED },
        {
          $set: {
            status: KarkunDocumentRevisionStatus.SUPERSEDED,
            supersededAt: now,
            updatedAt: now,
            updatedBy: user._id,
          },
          $inc: { version: 1 },
        }
      );
    }
    const reviewDueDate = addMonths(effective, document.reviewIntervalMonths);
    await KarkunDocuments.updateAsync(document._id, {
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
    await audit(EntityType.HR_KARKUN_DOCUMENT_REVISION, _id, OperationType.UPDATE, user, {
      status: KarkunDocumentRevisionStatus.APPROVED,
      effectiveDate: effective,
    });
    await audit(EntityType.HR_KARKUN_DOCUMENT, document._id, OperationType.UPDATE, user, {
      currentRevisionId: _id,
      revisionNo: revision.revisionNo,
      effectiveDate: effective,
      reviewDueDate,
    });
    return KarkunDocumentRevisions.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Who a document applies to
// ---------------------------------------------------------------------------

export interface KarkunDocumentTargets {
  dutyIds: string[];
  teamIds: string[];
  personIds: string[];
}

const unique = (ids: (string | null | undefined)[] | null | undefined) =>
  [...new Set((ids ?? []).filter(Boolean) as string[])];

/**
 * Replaces who a document applies to: the karkuns on these duties' teams,
 * the members of these teams, and these karkuns.
 */
export async function setKarkunDocumentAssignments(
  documentId: string,
  targets: KarkunDocumentTargets,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireDocument(documentId);
    const dutyIds = unique(targets.dutyIds);
    const teamIds = unique(targets.teamIds);
    const personIds = unique(targets.personIds);
    const duties = await Duties.find(
      { _id: { $in: dutyIds } },
      { fields: { isMehfilDuty: 1 } }
    ).fetchAsync();
    if (duties.length !== dutyIds.length || duties.some(duty => duty.isMehfilDuty)) {
      throw hrError('NOT_FOUND', 'One of the duties was not found.');
    }
    if ((await Teams.find({ _id: { $in: teamIds } }).countAsync()) !== teamIds.length) {
      throw hrError('NOT_FOUND', 'One of the teams was not found.');
    }
    const karkuns = await People.find({
      _id: { $in: personIds },
      ...CURRENT_KARKUN_SELECTOR,
    }).countAsync();
    if (karkuns !== personIds.length) {
      throw hrError('NOT_FOUND', 'One of the karkuns was not found.');
    }
    await KarkunDocumentAssignments.removeAsync({ documentId });
    const date = new Date();
    const rows = [
      ...dutyIds.map(targetId => ({ targetType: KarkunDocumentTargetType.DUTY, targetId })),
      ...teamIds.map(targetId => ({ targetType: KarkunDocumentTargetType.TEAM, targetId })),
      ...personIds.map(targetId => ({ targetType: KarkunDocumentTargetType.PERSON, targetId })),
    ];
    for (const row of rows) {
      await KarkunDocumentAssignments.insertAsync({
        documentId,
        ...row,
        createdAt: date,
        createdBy: user._id,
        updatedAt: date,
        updatedBy: user._id,
      });
    }
    await audit(EntityType.HR_KARKUN_DOCUMENT, documentId, OperationType.UPDATE, user, {
      assignedDutyIds: dutyIds,
      assignedTeamIds: teamIds,
      assignedPersonIds: personIds,
    });
    return getKarkunDocumentAssignments(documentId);
  });
}

/** The duties, teams and karkuns a document is assigned to. */
export async function getKarkunDocumentAssignments(
  documentId: string
): Promise<KarkunDocumentTargets> {
  const assignments = await KarkunDocumentAssignments.find({ documentId }).fetchAsync();
  const of = (targetType: string) =>
    assignments
      .filter(assignment => assignment.targetType === targetType)
      .map(assignment => assignment.targetId);
  return {
    dutyIds: of(KarkunDocumentTargetType.DUTY),
    teamIds: of(KarkunDocumentTargetType.TEAM),
    personIds: of(KarkunDocumentTargetType.PERSON),
  };
}

const KARKUN_TARGET_ORDER: string[] = [
  KarkunDocumentTargetType.DUTY,
  KarkunDocumentTargetType.TEAM,
  KarkunDocumentTargetType.PERSON,
];

export interface KarkunDocumentAssignmentRow extends KarkunDocumentAssignmentDocument {
  /** The duty's or team's name, or the karkun's. */
  targetName: string | null;
}

/**
 * A document's assignments with the name of what each one points at, duties
 * first, then teams, then karkuns, each by name.
 */
export async function listKarkunDocumentAssignments(
  documentId: string
): Promise<KarkunDocumentAssignmentRow[]> {
  const assignments = await KarkunDocumentAssignments.find({ documentId }).fetchAsync();
  const idsOf = (targetType: string) =>
    assignments
      .filter(assignment => assignment.targetType === targetType)
      .map(assignment => assignment.targetId);
  const [duties, teams, people] = await Promise.all([
    Duties.find(
      { _id: { $in: idsOf(KarkunDocumentTargetType.DUTY) } },
      { fields: { name: 1 } }
    ).fetchAsync(),
    Teams.find(
      { _id: { $in: idsOf(KarkunDocumentTargetType.TEAM) } },
      { fields: { name: 1 } }
    ).fetchAsync(),
    People.find(
      { _id: { $in: idsOf(KarkunDocumentTargetType.PERSON) } },
      { fields: { 'sharedData.name': 1 } }
    ).fetchAsync(),
  ]);
  const names = new Map<string, string>();
  duties.forEach(duty => names.set(`duty:${duty._id}`, String(duty.name ?? '')));
  teams.forEach(team => names.set(`team:${team._id}`, String(team.name ?? '')));
  people.forEach(person =>
    names.set(`person:${person._id}`, person.sharedData?.name ?? '')
  );
  return assignments
    .map(assignment => ({
      ...assignment,
      targetName: names.get(`${assignment.targetType}:${assignment.targetId}`) ?? null,
    }))
    .sort(
      (a, b) =>
        KARKUN_TARGET_ORDER.indexOf(a.targetType) - KARKUN_TARGET_ORDER.indexOf(b.targetType) ||
        (a.targetName ?? '').localeCompare(b.targetName ?? '')
    );
}

/** The members of the teams of these duties and of these teams. */
async function loadTeamMemberIds(dutyIds: string[], teamIds: string[]) {
  if (!dutyIds.length && !teamIds.length) return [];
  const teams = (await Teams.find(
    { $or: [{ dutyId: { $in: dutyIds } }, { _id: { $in: teamIds } }] },
    { fields: { members: 1 } }
  ).fetchAsync()) as Array<{ members?: Array<{ karkunId: string }> | null }>;
  return teams.flatMap(team => (team.members ?? []).map(member => member.karkunId));
}

/** The karkuns a document applies to, by name. */
export async function getKarkunDocumentAudience(documentId: string): Promise<string[]> {
  const { dutyIds, teamIds, personIds } = await getKarkunDocumentAssignments(documentId);
  const memberIds = await loadTeamMemberIds(dutyIds, teamIds);
  const ids = unique([...memberIds, ...personIds]);
  if (!ids.length) return [];
  const people = await People.find(
    { ...CURRENT_KARKUN_SELECTOR, _id: { $in: ids } },
    { fields: { _id: 1 }, sort: { 'sharedData.name': 1 } }
  ).fetchAsync();
  return people.map(person => person._id as string);
}

/**
 * The documents that concern some duties: assigned to the duties, to their
 * teams, or to one of the given karkuns (usually those on the teams).
 */
export async function findKarkunDocumentIdsForDuties(
  dutyIds: string[],
  personIds: string[] = []
): Promise<string[]> {
  if (!dutyIds.length && !personIds.length) return [];
  const teams = (await Teams.find(
    { dutyId: { $in: dutyIds } },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const assignments = await KarkunDocumentAssignments.find(
    {
      $or: [
        { targetType: KarkunDocumentTargetType.DUTY, targetId: { $in: dutyIds } },
        { targetType: KarkunDocumentTargetType.TEAM, targetId: { $in: teams.map(team => team._id) } },
        { targetType: KarkunDocumentTargetType.PERSON, targetId: { $in: personIds } },
      ],
    },
    { fields: { documentId: 1 } }
  ).fetchAsync();
  return unique(assignments.map(assignment => assignment.documentId));
}

// ---------------------------------------------------------------------------
// Acknowledgements
// ---------------------------------------------------------------------------

/**
 * Records that these karkuns have acknowledged the document's current
 * revision. Those who already have are skipped. Returns how many were
 * recorded.
 */
export async function recordKarkunDocumentAcknowledgements(
  documentId: string,
  personIds: string[],
  acknowledgedOn: DateInput,
  user: ActingUser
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
    const chosen = unique(personIds);
    if (!chosen.length) throw hrError('BAD_USER_INPUT', 'Please choose who acknowledged it.');
    const audience = new Set(await getKarkunDocumentAudience(documentId));
    if (chosen.some(personId => !audience.has(personId))) {
      throw hrError(
        'BAD_USER_INPUT',
        'Only karkuns the document applies to can acknowledge it.'
      );
    }
    const revisionId = document.currentRevisionId;
    const already = new Set(
      (
        await KarkunDocumentAcknowledgements.find(
          { revisionId, personId: { $in: chosen } },
          { fields: { personId: 1 } }
        ).fetchAsync()
      ).map(acknowledgement => acknowledgement.personId)
    );
    const added = chosen.filter(personId => !already.has(personId));
    const now = new Date();
    for (const personId of added) {
      await KarkunDocumentAcknowledgements.insertAsync({
        documentId,
        revisionId,
        personId,
        acknowledgedAt: date,
        method: KarkunAcknowledgementMethod.HR_RECORDED,
        recordedBy: user._id,
        createdAt: now,
        createdBy: user._id,
        updatedAt: now,
        updatedBy: user._id,
      });
    }
    if (added.length) {
      await audit(
        EntityType.HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT,
        documentId,
        OperationType.CREATE,
        user,
        { revisionId, personIds: added, acknowledgedAt: date }
      );
    }
    return added.length;
  });
}

/** Removes an acknowledgement recorded by mistake. */
export async function removeKarkunDocumentAcknowledgement(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const acknowledgement = await KarkunDocumentAcknowledgements.findOneAsync(_id);
    if (!acknowledgement) throw hrError('NOT_FOUND', 'That acknowledgement was not found.');
    const removed = await KarkunDocumentAcknowledgements.removeAsync(_id);
    await audit(
      EntityType.HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT,
      acknowledgement.documentId,
      OperationType.DELETE,
      user,
      { revisionId: acknowledgement.revisionId, personId: acknowledgement.personId }
    );
    return removed;
  });
}

export interface KarkunDocumentAudienceRow {
  personId: string;
  acknowledgement: KarkunDocumentAcknowledgementDocument | null;
}

/**
 * Everyone the document applies to, with their acknowledgement of the
 * current revision (null while pending).
 */
export async function getKarkunDocumentAcknowledgementStatus(
  documentId: string
): Promise<KarkunDocumentAudienceRow[]> {
  const document = await requireDocument(documentId);
  const audience = await getKarkunDocumentAudience(documentId);
  const acknowledgements = document.currentRevisionId
    ? await KarkunDocumentAcknowledgements.find({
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

/** How many karkuns a document applies to, and how many acknowledged it. */
export async function getKarkunDocumentAcknowledgementSummary(
  document: Pick<KarkunDocumentDocument, '_id' | 'currentRevisionId'>
) {
  const audience = await getKarkunDocumentAudience(document._id);
  const acknowledged = document.currentRevisionId
    ? await KarkunDocumentAcknowledgements.find({
        revisionId: document.currentRevisionId,
        personId: { $in: audience },
      }).countAsync()
    : 0;
  return { audienceCount: audience.length, acknowledgedCount: acknowledged };
}

/**
 * The active documents with an approved revision that apply to a karkun
 * (through their teams' duties, their teams, or by name), with their
 * acknowledgement of each.
 */
export async function getPersonKarkunDocuments(personId: string) {
  const teams = (await Teams.find(
    { 'members.karkunId': personId },
    { fields: { dutyId: 1 } }
  ).fetchAsync()) as Array<{ _id: string; dutyId?: string | null }>;
  const teamIds = teams.map(team => team._id);
  const dutyIds = unique(teams.map(team => team.dutyId));
  const assignments = await KarkunDocumentAssignments.find({
    $or: [
      { targetType: KarkunDocumentTargetType.PERSON, targetId: personId },
      ...(teamIds.length
        ? [{ targetType: KarkunDocumentTargetType.TEAM, targetId: { $in: teamIds } }]
        : []),
      ...(dutyIds.length
        ? [{ targetType: KarkunDocumentTargetType.DUTY, targetId: { $in: dutyIds } }]
        : []),
    ],
  }).fetchAsync();
  const documentIds = unique(assignments.map(assignment => assignment.documentId));
  const documents = await KarkunDocuments.find(
    {
      _id: { $in: documentIds },
      status: KarkunDocumentStatus.ACTIVE,
      currentRevisionId: { $exists: true },
    },
    { sort: { documentNo: 1 } }
  ).fetchAsync();
  const acknowledgements = await KarkunDocumentAcknowledgements.find({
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
