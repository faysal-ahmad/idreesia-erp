import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  INBOX_STATES,
  ConversationStateNames,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceInboxes } from 'meteor/idreesia-common/server/collections/correspondence';

import { ensureCorrespondenceIndexes } from './indexes';
import {
  assertUniqueName,
  auditSetup,
  boundedText,
  correspondenceError,
  isDuplicateKey,
  requireText,
  type ActingUser,
} from './internal';

/*
 * An inbox is a view: it lists the conversations in its state, and holds nothing
 * itself. So its state can be changed, and it can be deleted, at any time.
 * Each state has at most one inbox.
 */

export interface InboxValues {
  name: string;
  description?: string | null;
  state: string;
}

function clean(values: InboxValues) {
  const state = values.state as ConversationStateValue;
  if (!INBOX_STATES.some(item => item === state)) {
    throw correspondenceError('BAD_USER_INPUT', 'Choose the state of the conversations it lists.');
  }
  return {
    name: requireText(values.name, 'The name'),
    description: boundedText(values.description, 'The description', 1000),
    state,
  };
}

/** Runs a change in a transaction, refused if it gives a state a second inbox. */
async function withUniqueState<T>(
  state: ConversationStateValue,
  exceptId: string | null,
  change: () => Promise<T>
): Promise<T> {
  await ensureCorrespondenceIndexes();
  try {
    return await runInTransaction(async () => {
      const existing = await CorrespondenceInboxes.findOneAsync({
        state,
        ...(exceptId ? { _id: { $ne: exceptId } } : {}),
      });
      if (existing) {
        throw correspondenceError(
          'CONFLICT',
          `${existing.name} is already the inbox for ${ConversationStateNames[state]}.`
        );
      }
      return change();
    });
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw correspondenceError(
        'CONFLICT',
        'There is already an inbox with this state or name.'
      );
    }
    throw error;
  }
}

export async function getInbox(_id: string) {
  const existing = await CorrespondenceInboxes.findOneAsync({ _id: { $eq: _id } });
  if (!existing) throw correspondenceError('NOT_FOUND', 'That inbox was not found.');
  return existing;
}

export async function createInbox(values: InboxValues, user: ActingUser) {
  const doc = clean(values);
  return withUniqueState(doc.state, null, async () => {
    await assertUniqueName(CorrespondenceInboxes, doc.name, 'an inbox');
    const now = new Date();
    const _id = await CorrespondenceInboxes.insertAsync({
      ...doc,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await auditSetup(EntityType.CORRESPONDENCE_INBOX, _id, OperationType.CREATE, user, doc);
    return getInbox(_id);
  });
}

export async function updateInbox(_id: string, values: InboxValues, user: ActingUser) {
  const { description, ...doc } = clean(values);
  return withUniqueState(doc.state, _id, async () => {
    const existing = await getInbox(_id);
    await assertUniqueName(CorrespondenceInboxes, doc.name, 'an inbox', _id);
    const changes = { ...doc, updatedAt: new Date(), updatedBy: user._id };
    await CorrespondenceInboxes.updateAsync(
      { _id },
      description
        ? { $set: { ...changes, description } }
        : { $set: changes, $unset: { description: '' } }
    );
    await auditSetup(
      EntityType.CORRESPONDENCE_INBOX,
      _id,
      OperationType.UPDATE,
      user,
      { ...doc, description: description ?? '' },
      existing as unknown as Record<string, unknown>
    );
    return getInbox(_id);
  });
}

/** Deletes an inbox. The conversations it listed stay, under all conversations. */
export async function removeInbox(_id: string, user: ActingUser): Promise<true> {
  return runInTransaction(async () => {
    const existing = await getInbox(_id);
    await CorrespondenceInboxes.removeAsync({ _id });
    await auditSetup(EntityType.CORRESPONDENCE_INBOX, _id, OperationType.DELETE, user, {
      name: existing.name,
    });
    return true as const;
  });
}

export const listInboxes = () =>
  CorrespondenceInboxes.find({}, { sort: { name: 1 } }).fetchAsync();
