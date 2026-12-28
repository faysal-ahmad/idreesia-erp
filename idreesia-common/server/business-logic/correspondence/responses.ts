import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  ConversationActionType,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { cleanFollowUpAfter, followUpDateAfter, type FollowUpAfterInput } from './follow-ups';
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

export interface ResponseInput {
  conversationId: string;
  text: string;
  /** Left out: no followup is required. */
  followUpAfter?: FollowUpAfterInput | null;
  version: number;
}

/** Adds the response, to be delivered to the person, and says whether to follow up on it. */
export async function addResponse(
  { conversationId, text, followUpAfter, version }: ResponseInput,
  user: ActingUser
) {
  const cleanedText = boundedText(text, 'The response', MAX_CONVERSATION_MESSAGE_LENGTH);
  if (!cleanedText) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter the response.');
  }
  const cleanedAfter = followUpAfter ? cleanFollowUpAfter(followUpAfter) : null;
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_RESPONSE);
    await moveToState(
      conversation,
      ConversationState.RESPONSE_AVAILABLE,
      {
        actionType: ConversationActionType.RESPONSE_ADDED,
        text: cleanedText,
        ...(cleanedAfter ? { details: { followUpAfter: cleanedAfter } } : {}),
      },
      { type: 'user', user },
      // Also replaces that of a response that was sent back.
      { followUpAfter: cleanedAfter }
    );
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
