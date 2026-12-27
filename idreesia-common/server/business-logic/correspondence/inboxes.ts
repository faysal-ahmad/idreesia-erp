import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceInboxes } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  assertUniqueName,
  auditSetup,
  boundedText,
  correspondenceError,
  requireText,
  type ActingUser,
} from './internal';

export interface InboxValues {
  name: string;
  description?: string | null;
  isActive: boolean;
}

const clean = (values: InboxValues) => ({
  name: requireText(values.name, 'The name'),
  description: boundedText(values.description, 'The description', 1000),
  isActive: !!values.isActive,
});

export async function getInbox(_id: string) {
  const existing = await CorrespondenceInboxes.findOneAsync({ _id: { $eq: _id } });
  if (!existing) throw correspondenceError('NOT_FOUND', 'That inbox was not found.');
  return existing;
}

export async function createInbox(values: InboxValues, user: ActingUser) {
  const doc = clean(values);
  return runInTransaction(async () => {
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
  return runInTransaction(async () => {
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

/** Every inbox, inactive ones included. */
export const listInboxes = () =>
  CorrespondenceInboxes.find({}, { sort: { name: 1 } }).fetchAsync();

/** An inbox that conversations can be started in or forwarded to. */
export async function requireActiveInbox(_id: string) {
  const inbox = await getInbox(_id);
  if (!inbox.isActive) {
    throw correspondenceError('BAD_USER_INPUT', `${inbox.name} is inactive and can't take conversations.`);
  }
  return inbox;
}
