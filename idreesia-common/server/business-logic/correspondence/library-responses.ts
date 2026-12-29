import { MAX_CONVERSATION_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';
import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceLibraryResponses } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  assertUniqueName,
  auditSetup,
  boundedText,
  correspondenceError,
  requireText,
  type ActingUser,
} from './internal';
import { resolveIssueCategories } from './issue-categories';

/*
 * The response library: responses written beforehand, to start from when
 * responding. The text is copied into the response, so changing or deleting one
 * here doesn't affect conversations.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

export interface LibraryResponseValues {
  name: string;
  /** Markdown. */
  text: string;
  /** Left out: for conversations of every issue category. */
  issueCategoryId?: string | null;
  isActive: boolean;
}

function clean(values: LibraryResponseValues) {
  const text = boundedText(values.text, 'The response', MAX_CONVERSATION_MESSAGE_LENGTH);
  if (!text) throw correspondenceError('BAD_USER_INPUT', 'The response is required.');
  return {
    name: requireText(values.name, 'The name'),
    text,
    issueCategoryId: values.issueCategoryId || undefined,
    isActive: !!values.isActive,
  };
}

export async function getLibraryResponse(_id: string) {
  const existing = await CorrespondenceLibraryResponses.findOneAsync({ _id: { $eq: _id } });
  if (!existing) throw correspondenceError('NOT_FOUND', 'That library response was not found.');
  return existing;
}

export async function createLibraryResponse(values: LibraryResponseValues, user: ActingUser) {
  const { issueCategoryId, ...rest } = clean(values);
  const doc = { ...rest, ...(issueCategoryId ? { issueCategoryId } : {}) };
  return runInTransaction(async () => {
    await assertUniqueName(CorrespondenceLibraryResponses, doc.name, 'a library response');
    if (issueCategoryId) await resolveIssueCategories([issueCategoryId]);
    const now = new Date();
    const _id = await CorrespondenceLibraryResponses.insertAsync({
      ...doc,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await auditSetup(
      EntityType.CORRESPONDENCE_LIBRARY_RESPONSE,
      _id,
      OperationType.CREATE,
      user,
      doc
    );
    return getLibraryResponse(_id);
  });
}

export async function updateLibraryResponse(
  _id: string,
  values: LibraryResponseValues,
  user: ActingUser
) {
  const { issueCategoryId, ...doc } = clean(values);
  return runInTransaction(async () => {
    const existing = await getLibraryResponse(_id);
    await assertUniqueName(CorrespondenceLibraryResponses, doc.name, 'a library response', _id);
    if (issueCategoryId) {
      // It can keep a category that was made inactive since.
      await resolveIssueCategories(
        [issueCategoryId],
        existing.issueCategoryId ? [existing.issueCategoryId] : []
      );
    }
    const changes = { ...doc, updatedAt: new Date(), updatedBy: user._id };
    await CorrespondenceLibraryResponses.updateAsync(
      { _id },
      issueCategoryId
        ? { $set: { ...changes, issueCategoryId } }
        : { $set: changes, $unset: { issueCategoryId: '' } }
    );
    await auditSetup(
      EntityType.CORRESPONDENCE_LIBRARY_RESPONSE,
      _id,
      OperationType.UPDATE,
      user,
      { ...doc, issueCategoryId: issueCategoryId ?? '' },
      existing as unknown as Record<string, unknown>
    );
    return getLibraryResponse(_id);
  });
}

export async function removeLibraryResponse(_id: string, user: ActingUser): Promise<true> {
  return runInTransaction(async () => {
    const existing = await getLibraryResponse(_id);
    await CorrespondenceLibraryResponses.removeAsync({ _id });
    await auditSetup(EntityType.CORRESPONDENCE_LIBRARY_RESPONSE, _id, OperationType.DELETE, user, {
      name: existing.name,
    });
    return true as const;
  });
}

/** The whole library, for the setup pages. */
export const listLibraryResponses = () =>
  CorrespondenceLibraryResponses.find({}, { sort: { name: 1 } }).fetchAsync();

/**
 * What to offer when responding about an issue category: the active responses
 * for it, and then those for every category. Without a category, only the latter.
 */
export async function listLibraryResponsesToUse(issueCategoryId?: string | null) {
  const responses = await CorrespondenceLibraryResponses.find(
    {
      isActive: true,
      $or: [
        ...(issueCategoryId ? [{ issueCategoryId: { $eq: issueCategoryId } }] : []),
        { issueCategoryId: { $exists: false } },
      ],
    },
    { sort: { name: 1 } }
  ).fetchAsync();
  return [
    ...responses.filter(response => response.issueCategoryId),
    ...responses.filter(response => !response.issueCategoryId),
  ];
}
