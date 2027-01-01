import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  ConversationActionType,
  ConversationEntryKind,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceEntries } from 'meteor/idreesia-common/server/collections/correspondence';

import { cleanFollowUpAfter, followUpDateAfter, type FollowUpAfterInput } from './follow-ups';
import { boundedText, correspondenceError, type ActingUser } from './internal';
import {
  cleanNote,
  getConversation,
  getUnchangedConversation,
  moveToState,
  recordEntry,
  requireState,
  type ConversationActionInput,
} from './conversations';

/*
 * The response to a person. The team that handles the matter adds it, and whoever is in
 * touch with the person delivers it. Until then it can be changed, but not taken back.
 * Delivering it closes the conversation, or sets the date of the followup if one is
 * required.
 *
 * Changing it adds an entry with the whole new response. The one before stays on the
 * timeline, so the response is that of the latest entry.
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

const cleanResponse = ({ text, followUpAfter }: Pick<ResponseInput, 'text' | 'followUpAfter'>) => {
  const cleanedText = boundedText(text, 'The response', MAX_CONVERSATION_MESSAGE_LENGTH);
  if (!cleanedText) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter the response.');
  }
  return { text: cleanedText, followUpAfter: followUpAfter ? cleanFollowUpAfter(followUpAfter) : null };
};

/** Adds the response, to be delivered to the person, and says whether to follow up on it. */
export async function addResponse(
  { conversationId, version, ...response }: ResponseInput,
  user: ActingUser
) {
  const { text, followUpAfter } = cleanResponse(response);
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_RESPONSE);
    await moveToState(
      conversation,
      ConversationState.RESPONSE_AVAILABLE,
      {
        actionType: ConversationActionType.RESPONSE_ADDED,
        text,
        ...(followUpAfter ? { details: { followUpAfter } } : {}),
      },
      { type: 'user', user },
      { followUpAfter }
    );
    return getConversation(conversationId);
  });
}

/** Replaces a response that wasn't delivered yet, and whether to follow up on it. */
export async function changeResponse(
  { conversationId, version, ...response }: ResponseInput,
  user: ActingUser
) {
  const { text, followUpAfter } = cleanResponse(response);
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.RESPONSE_AVAILABLE);
    const current = await CorrespondenceEntries.findOneAsync(
      {
        conversationId: { $eq: conversationId },
        actionType: {
          $in: [ConversationActionType.RESPONSE_ADDED, ConversationActionType.RESPONSE_CHANGED],
        },
      },
      { sort: { sequence: -1 } }
    );
    const currentAfter = conversation.followUpAfter;
    if (
      current?.text === text &&
      currentAfter?.count === followUpAfter?.count &&
      currentAfter?.unit === followUpAfter?.unit
    ) {
      throw correspondenceError('BAD_USER_INPUT', 'Nothing in the response was changed.');
    }
    await recordEntry(
      conversation,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.RESPONSE_CHANGED,
        text,
        ...(followUpAfter ? { details: { followUpAfter } } : {}),
      },
      { type: 'user', user },
      { followUpAfter }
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
