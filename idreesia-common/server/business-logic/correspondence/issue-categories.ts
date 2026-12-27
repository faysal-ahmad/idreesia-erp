import { QuestionFlowStatus } from 'meteor/idreesia-common/constants/correspondence';
import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceIssueCategories,
  CorrespondenceConversations,
  CorrespondenceQuestionFlows,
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
}

const clean = (values: IssueCategoryValues) => ({
  name: requireText(values.name, 'The name'),
  description: boundedText(values.description, 'The description', 1000),
  isActive: !!values.isActive,
});

export async function getIssueCategory(_id: string) {
  const existing = await CorrespondenceIssueCategories.findOneAsync({ _id: { $eq: _id } });
  if (!existing) throw correspondenceError('NOT_FOUND', 'That issue category was not found.');
  return existing;
}

/** Creates the category, with empty lists of active and draft questions. */
export async function createIssueCategory(values: IssueCategoryValues, user: ActingUser) {
  const doc = clean(values);
  return runInTransaction(async () => {
    await assertUniqueName(CorrespondenceIssueCategories, doc.name, 'an issue category');
    const now = new Date();
    const _id = await CorrespondenceIssueCategories.insertAsync({
      ...doc,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    for (const status of [QuestionFlowStatus.ACTIVE, QuestionFlowStatus.DRAFT]) {
      await CorrespondenceQuestionFlows.insertAsync({
        issueCategoryId: _id,
        status,
        revision: 1,
        questions: [],
        createdAt: now,
        createdBy: user._id,
        updatedAt: now,
        updatedBy: user._id,
      });
    }
    await auditSetup(EntityType.CORRESPONDENCE_ISSUE_CATEGORY, _id, OperationType.CREATE, user, doc);
    return getIssueCategory(_id);
  });
}

export async function updateIssueCategory(_id: string, values: IssueCategoryValues, user: ActingUser) {
  const { description, ...doc } = clean(values);
  return runInTransaction(async () => {
    const existing = await getIssueCategory(_id);
    await assertUniqueName(CorrespondenceIssueCategories, doc.name, 'an issue category', _id);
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

/** Every issue category, inactive ones included (old conversations use them). */
export const listIssueCategories = () =>
  CorrespondenceIssueCategories.find({}, { sort: { name: 1 } }).fetchAsync();

/** The categories for managing them: with how many questions each has, and whether its draft differs from them. */
export async function listManagedIssueCategories() {
  const [categories, flows] = await Promise.all([
    listIssueCategories(),
    CorrespondenceQuestionFlows.find({}).fetchAsync(),
  ]);
  const questionsOf = (categoryId: string, status: string) =>
    flows.find(flow => flow.issueCategoryId === categoryId && flow.status === status)?.questions ??
    [];
  return categories.map(category => {
    const active = questionsOf(category._id as string, QuestionFlowStatus.ACTIVE);
    const draft = questionsOf(category._id as string, QuestionFlowStatus.DRAFT);
    return {
      ...category,
      questionCount: active.length,
      hasDraftChanges: JSON.stringify(draft) !== JSON.stringify(active),
    };
  });
}

/** Deletes a category no conversation has. One in use can only be made inactive. */
export async function removeIssueCategory(_id: string, user: ActingUser): Promise<true> {
  return runInTransaction(async () => {
    const existing = await getIssueCategory(_id);
    if (await CorrespondenceConversations.findOneAsync({ issueCategoryIds: _id })) {
      throw correspondenceError(
        'CONFLICT',
        `${existing.name} is used by conversations. Make it inactive instead.`
      );
    }
    await CorrespondenceQuestionFlows.removeAsync({ issueCategoryId: _id });
    await CorrespondenceIssueCategories.removeAsync({ _id });
    await auditSetup(EntityType.CORRESPONDENCE_ISSUE_CATEGORY, _id, OperationType.DELETE, user, {
      name: existing.name,
    });
    return true as const;
  });
}

/**
 * The categories to put on a conversation, checked: each must exist, and an
 * inactive one is only accepted if the conversation already has it.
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
