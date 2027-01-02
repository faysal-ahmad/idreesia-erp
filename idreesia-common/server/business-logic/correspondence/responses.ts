import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceEntries } from 'meteor/idreesia-common/server/collections/correspondence';

import { cleanFollowUpAfter, followUpDateAfter, type FollowUpAfterInput } from './follow-ups';
import { correspondenceError, type ActingUser } from './internal';
import {
  cleanNote,
  cleanTexts,
  getConversation,
  getUnchangedConversation,
  moveToState,
  recordEntry,
  requireState,
  type ConversationActionInput,
  type TextsInput,
} from './conversations';
import { addTokenToTexts, assignToken, findPendingToken } from './pegham-tokens';

/*
 * The response to a person. The team that handles the matter adds it, and whoever is in
 * touch with the person delivers it. Until then it can be changed, but not taken back.
 * Delivering it closes the conversation, or sets the date of the followup if one is
 * required.
 *
 * Changing it adds an entry with the whole new response. The one before stays on the
 * timeline, so the response is that of the latest entry.
 *
 * A Pegham token can be given with it. Its number is then part of the texts.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** It needs at least one of the texts. */
export interface ResponseInput extends TextsInput {
  conversationId: string;
  /** Left out: no followup is required. */
  followUpAfter?: FollowUpAfterInput | null;
  /** Gives the conversation a Pegham token, which it can't already have. */
  assignPeghamToken?: boolean | null;
  version: number;
}

/** The texts that are there, and the followup. */
const cleanResponse = ({
  followUpAfter,
  ...input
}: Omit<ResponseInput, 'conversationId' | 'version' | 'assignPeghamToken'>) => {
  const texts = cleanTexts(input, 'response');
  if (!Object.keys(texts).length) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter the response.');
  }
  return {
    texts,
    followUpAfter: followUpAfter ? cleanFollowUpAfter(followUpAfter) : null,
  };
};

/** What the entry says besides the texts: the followup, and the token given with it. */
const responseDetails = (
  followUpAfter: ReturnType<typeof cleanResponse>['followUpAfter'],
  tokenNumber?: string
) =>
  followUpAfter || tokenNumber
    ? {
        details: {
          ...(followUpAfter ? { followUpAfter } : {}),
          ...(tokenNumber ? { tokenNumber } : {}),
        },
      }
    : {};

/** The texts with the token in them, which can't make them too long. */
const withToken = (texts: TextsInput, tokenNumber: string) =>
  cleanTexts(addTokenToTexts(texts, tokenNumber), 'response');

/** Adds the response, to be delivered to the person, and says whether to follow up on it. */
export async function addResponse(
  { conversationId, version, assignPeghamToken, ...response }: ResponseInput,
  user: ActingUser
) {
  const { texts, followUpAfter } = cleanResponse(response);
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_RESPONSE);
    const tokenNumber = assignPeghamToken ? await assignToken(conversation, user) : undefined;
    await moveToState(
      conversation,
      ConversationState.RESPONSE_AVAILABLE,
      {
        actionType: ConversationActionType.RESPONSE_ADDED,
        ...(tokenNumber ? withToken(texts, tokenNumber) : texts),
        ...responseDetails(followUpAfter, tokenNumber),
      },
      { type: 'user', user },
      { followUpAfter }
    );
    return getConversation(conversationId);
  });
}

/**
 * Replaces a response that wasn't delivered yet, and whether to follow up on it. Its
 * pending Pegham token, if it has one, stays in the texts.
 */
export async function changeResponse(
  { conversationId, version, assignPeghamToken, ...response }: ResponseInput,
  user: ActingUser
) {
  const { texts: entered, followUpAfter } = cleanResponse(response);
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
    const newToken = assignPeghamToken ? await assignToken(conversation, user) : undefined;
    const pending = (await findPendingToken(conversationId))?.tokenNumber;
    // One given with an earlier response of the conversation isn't added to this one.
    const isInResponse =
      !!pending &&
      [current?.urduText, current?.englishText].some(text => text?.includes(pending));
    const tokenNumber = newToken ?? (isInResponse ? pending : undefined);
    const texts = tokenNumber ? withToken(entered, tokenNumber) : entered;
    const currentAfter = conversation.followUpAfter;
    if (
      current?.urduText === texts.urduText &&
      current?.englishText === texts.englishText &&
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
        ...texts,
        ...responseDetails(followUpAfter, newToken),
      },
      { type: 'user', user },
      { followUpAfter }
    );
    return getConversation(conversationId);
  });
}

/** Records that the person was given the response. */
export async function deliverResponse(
  { conversationId, version, ...note }: ConversationActionInput,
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
        ...cleanedNote,
        ...(followUpDate ? { details: { followUpDate } } : {}),
      },
      { type: 'user', user },
      followUpDate ? { followUpDate } : {}
    );
    return getConversation(conversationId);
  });
}
