import { MAX_CATEGORY_QUESTIONNAIRES } from 'meteor/idreesia-common/constants/correspondence';
import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceIssueCategories,
  CorrespondenceLibraryResponses,
  CorrespondenceQuestionnaires,
  CorrespondenceConversations,
} from 'meteor/idreesia-common/server/collections/correspondence';

import {
  assertUniqueName,
  auditSetup,
  boundedText,
  correspondenceError,
  requireText,
  type ActingUser,
} from './internal';

export interface IssueCategoryValues {
  name: string;
  description?: string | null;
  isActive: boolean;
  /** In the order they are asked. */
  questionnaireIds?: string[] | null;
}

const clean = (values: IssueCategoryValues) => ({
  name: requireText(values.name, 'The name'),
  description: boundedText(values.description, 'The description', 1000),
  isActive: !!values.isActive,
  questionnaireIds: [...new Set(values.questionnaireIds ?? [])],
});

async function requireQuestionnaires(ids: string[]) {
  if (ids.length > MAX_CATEGORY_QUESTIONNAIRES) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `An issue category can have at most ${MAX_CATEGORY_QUESTIONNAIRES} questionnaires.`
    );
  }
  const found = await CorrespondenceQuestionnaires.find({ _id: { $in: ids } }).countAsync();
  if (found !== ids.length) {
    throw correspondenceError('BAD_USER_INPUT', 'A questionnaire was not found.');
  }
}

export async function getIssueCategory(_id: string) {
  const existing = await CorrespondenceIssueCategories.findOneAsync({ _id: { $eq: _id } });
  if (!existing) throw correspondenceError('NOT_FOUND', 'That issue category was not found.');
  return existing;
}

export async function createIssueCategory(values: IssueCategoryValues, user: ActingUser) {
  const doc = clean(values);
  return runInTransaction(async () => {
    await assertUniqueName(CorrespondenceIssueCategories, doc.name, 'an issue category');
    await requireQuestionnaires(doc.questionnaireIds);
    const now = new Date();
    const _id = await CorrespondenceIssueCategories.insertAsync({
      ...doc,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await auditSetup(EntityType.CORRESPONDENCE_ISSUE_CATEGORY, _id, OperationType.CREATE, user, doc);
    return getIssueCategory(_id);
  });
}

export async function updateIssueCategory(_id: string, values: IssueCategoryValues, user: ActingUser) {
  const { description, ...doc } = clean(values);
  return runInTransaction(async () => {
    const existing = await getIssueCategory(_id);
    await assertUniqueName(CorrespondenceIssueCategories, doc.name, 'an issue category', _id);
    await requireQuestionnaires(doc.questionnaireIds);
    const changes = { ...doc, updatedAt: new Date(), updatedBy: user._id };
    await CorrespondenceIssueCategories.updateAsync(
      { _id },
      description
        ? { $set: { ...changes, description } }
        : { $set: changes, $unset: { description: '' } }
    );
    await auditSetup(
      EntityType.CORRESPONDENCE_ISSUE_CATEGORY,
      _id,
      OperationType.UPDATE,
      user,
      { ...doc, description: description ?? '' },
      existing as unknown as Record<string, unknown>
    );
    return getIssueCategory(_id);
  });
}

/** Every issue category, inactive ones included (conversations can still have them). */
export const listIssueCategories = () =>
  CorrespondenceIssueCategories.find({}, { sort: { name: 1 } }).fetchAsync();

/** The categories for the setup pages: with the names of their questionnaires. */
export async function listManagedIssueCategories() {
  const [categories, questionnaires] = await Promise.all([
    listIssueCategories(),
    CorrespondenceQuestionnaires.find(
      {},
      { fields: { name: 1, isActive: 1 } }
    ).fetchAsync(),
  ]);
  return categories.map(category => ({
    ...category,
    questionnaires: category.questionnaireIds.flatMap(_id => {
      const questionnaire = questionnaires.find(item => item._id === _id);
      return questionnaire ? [questionnaire] : [];
    }),
  }));
}

/** Deletes a category no conversation or library response has. One in use can only be made inactive. */
export async function removeIssueCategory(_id: string, user: ActingUser): Promise<true> {
  return runInTransaction(async () => {
    const existing = await getIssueCategory(_id);
    if (await CorrespondenceConversations.findOneAsync({ issueCategoryId: _id })) {
      throw correspondenceError(
        'CONFLICT',
        `${existing.name} is used by conversations. Make it inactive instead.`
      );
    }
    // Without its category, such a response would be offered for every conversation.
    if (await CorrespondenceLibraryResponses.findOneAsync({ issueCategoryId: _id })) {
      throw correspondenceError(
        'CONFLICT',
        `${existing.name} is used in the response library. Change those responses first, or make it inactive instead.`
      );
    }
    await CorrespondenceIssueCategories.removeAsync({ _id });
    await auditSetup(EntityType.CORRESPONDENCE_ISSUE_CATEGORY, _id, OperationType.DELETE, user, {
      name: existing.name,
    });
    return true as const;
  });
}

/**
 * The categories for a person's conversations, checked: each must exist, and an
 * inactive one is only accepted if it is already in use there.
 */
export async function resolveIssueCategories(ids: string[], alreadyOn: string[] = []) {
  const uniqueIds = [...new Set(ids)];
  if (!uniqueIds.length) return [];
  const categories = await CorrespondenceIssueCategories.find(
    { _id: { $in: uniqueIds } },
    { sort: { name: 1 } }
  ).fetchAsync();
  if (categories.length !== uniqueIds.length) {
    throw correspondenceError('BAD_USER_INPUT', 'An issue category was not found.');
  }
  const inactive = categories.find(
    category => !category.isActive && !alreadyOn.includes(category._id as string)
  );
  if (inactive) {
    throw correspondenceError('BAD_USER_INPUT', `${inactive.name} is inactive and can't be added.`);
  }
  return categories.map(category => ({ _id: category._id as string, name: category.name }));
}
