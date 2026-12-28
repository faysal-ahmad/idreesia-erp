import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  ConversationActionType,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { attachFiles, cleanFileIds } from './files';
import { followUpDateAfter } from './follow-ups';
import { boundedText, correspondenceError, type ActingUser } from './internal';
import {
  cleanNote,
  getConversation,
  getUnchangedConversation,
  moveToState,
  requireNote,
  requireState,
  type ConversationActionInput,
} from './conversations';

/*
 * The response to a person. The team that handles the matter adds it, and
 * whoever is in touch with the person delivers it. Delivering it closes the
 * conversation, or sets the date of the followup if one is required.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Adds the response, to be delivered to the person. */
export async function addResponse(
  {
    conversationId,
    text,
    fileIds,
    version,
  }: { conversationId: string; text?: string | null; fileIds?: string[] | null; version: number },
  user: ActingUser
) {
  const cleanedText = boundedText(text, 'The response', MAX_CONVERSATION_MESSAGE_LENGTH);
  const cleanedFileIds = cleanFileIds(fileIds);
  if (!cleanedText && !cleanedFileIds.length) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter the response or add a file.');
  }
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_RESPONSE);
    const entryId = await moveToState(
      conversation,
      ConversationState.RESPONSE_AVAILABLE,
      {
        actionType: ConversationActionType.RESPONSE_ADDED,
        ...(cleanedText ? { text: cleanedText } : {}),
      },
      { type: 'user', user }
    );
    await attachFiles(cleanedFileIds, { conversationId, entryId }, user);
    return getConversation(conversationId);
  });
}

/** Sends the response back to be changed, saying why. */
export async function returnResponse(
  { conversationId, note, version }: ConversationActionInput,
  user: ActingUser
) {
  const reason = requireNote(note, 'Enter why the response needs changing.');
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.RESPONSE_AVAILABLE);
    await moveToState(
      conversation,
      ConversationState.PENDING_RESPONSE,
      { actionType: ConversationActionType.RESPONSE_RETURNED, note: reason },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

/** Records that the person was given the response. */
export async function deliverResponse(
  { conversationId, note, version }: ConversationActionInput,
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.RESPONSE_AVAILABLE);
    const followUpDate =
      conversation.followUpAfter && followUpDateAfter(conversation.followUpAfter);
    await moveToState(
      conversation,
      followUpDate ? ConversationState.PENDING_FOLLOWUP : ConversationState.CLOSED,
      {
        actionType: ConversationActionType.RESPONSE_DELIVERED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
        ...(followUpDate ? { details: { followUpDate } } : {}),
      },
      { type: 'user', user },
      followUpDate ? { followUpDate } : {}
    );
    return getConversation(conversationId);
  });
}
