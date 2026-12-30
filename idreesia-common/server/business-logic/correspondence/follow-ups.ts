import dayjs from 'dayjs';

import {
  FOLLOW_UP_UNITS,
  MAX_FOLLOW_UP_COUNT,
  ConversationActionType,
  ConversationState,
  type FollowUpUnitValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import type { CorrespondenceFollowUpAfter } from 'meteor/idreesia-common/server/collections/correspondence';

import { correspondenceError, type ActingUser } from './internal';
import {
  cleanNote,
  getConversation,
  getUnchangedConversation,
  moveToState,
  requireState,
  type ConversationActionInput,
} from './conversations';

/*
 * Our followups with a person, some time after the response was delivered. That
 * one is required, and after how long, is part of the response. Delivering it
 * then sets the date (see responses.ts). A followup ends with how
 * long until the next one or with closing the conversation; it never asks for another response.
 *
 * When the person calls us instead, see `recordCallerFollowUp` in conversations.ts.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

export const followUpDateAfter = ({ count, unit }: CorrespondenceFollowUpAfter): Date =>
  dayjs().add(count, unit).toDate();

/** How long after the delivery, or after this followup, to follow up. As it was entered. */
export interface FollowUpAfterInput {
  count: number;
  unit: string;
}

export function cleanFollowUpAfter({ count, unit }: FollowUpAfterInput) {
  if (!FOLLOW_UP_UNITS.includes(unit as FollowUpUnitValue)) {
    throw correspondenceError('BAD_USER_INPUT', 'Choose days, weeks or months.');
  }
  if (!Number.isInteger(count) || count < 1 || count > MAX_FOLLOW_UP_COUNT) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `The number must be from 1 to ${MAX_FOLLOW_UP_COUNT}.`
    );
  }
  return { count, unit: unit as FollowUpUnitValue };
}

/** Records a followup, with notes if there are any. Sets the date of the next one, or closes without `followUpAfter`. */
export async function completeFollowUp(
  {
    conversationId,
    note,
    followUpAfter,
    version,
  }: ConversationActionInput & { followUpAfter?: FollowUpAfterInput | null },
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  const cleanedAfter = followUpAfter ? cleanFollowUpAfter(followUpAfter) : null;
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_FOLLOWUP);
    const followUpDate = cleanedAfter && followUpDateAfter(cleanedAfter);
    await moveToState(
      conversation,
      followUpDate ? ConversationState.PENDING_FOLLOWUP : ConversationState.CLOSED,
      {
        actionType: ConversationActionType.FOLLOW_UP_DONE,
        ...(cleanedNote ? { note: cleanedNote } : {}),
        ...(followUpDate ? { details: { followUpDate } } : {}),
      },
      { type: 'user', user },
      followUpDate ? { followUpDate } : {}
    );
    return getConversation(conversationId);
  });
}
