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

import { correspondenceError, parseDate, type ActingUser } from './internal';
import {
  getConversation,
  getUnchangedConversation,
  moveToState,
  requireNote,
  requireState,
  type ConversationActionInput,
} from './conversations';

/*
 * Our followups with a person, some time after the response was delivered. That
 * one is required, and after how long, is part of the response. Delivering it
 * then sets the date (see responses.ts). A followup ends with another
 * date or with closing the conversation; it never asks for another response.
 *
 * When the person calls us instead, see `recordCallerFollowUp` in conversations.ts.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

export const followUpDateAfter = ({ count, unit }: CorrespondenceFollowUpAfter): Date =>
  dayjs().add(count, unit).toDate();

/** How long after the delivery to follow up, as it was entered. */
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

/** Records a followup with its notes. Sets the next date, or closes the conversation without one. */
export async function completeFollowUp(
  {
    conversationId,
    note,
    nextDate,
    version,
  }: ConversationActionInput & { nextDate?: string | number | Date | null },
  user: ActingUser
) {
  const notes = requireNote(note, 'Enter the followup notes.');
  const followUpDate = parseDate(nextDate);
  if (followUpDate && followUpDate <= new Date()) {
    throw correspondenceError('BAD_USER_INPUT', 'The next followup date must be in the future.');
  }
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_FOLLOWUP);
    await moveToState(
      conversation,
      followUpDate ? ConversationState.PENDING_FOLLOWUP : ConversationState.CLOSED,
      {
        actionType: ConversationActionType.FOLLOW_UP_DONE,
        note: notes,
        ...(followUpDate ? { details: { followUpDate } } : {}),
      },
      { type: 'user', user },
      followUpDate ? { followUpDate } : {}
    );
    return getConversation(conversationId);
  });
}
