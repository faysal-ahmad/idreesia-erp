import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationSource,
  ConversationState,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  type ConversationSourceValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { getConversation, recordEntry, requireState } from './conversations';
import { boundedText, correspondenceError, type ActingUser } from './internal';
import { requireReporter } from './relationships';

export interface ContactNoteInput {
  conversationId: string;
  /** Plain text. */
  text: string;
  source: ConversationSourceValue;
  /** Who called. Left out for a letter, which is from the person with the issue. */
  personReportingId?: string | null;
}

/**
 * Adds a call or a letter as a note to a conversation that is still waiting for a
 * response, instead of starting another. The one responding sees that the person got in
 * touch again.
 *
 * Who may do it is checked by the caller (@checkPermissions).
 */
export async function addContactNote(
  { conversationId, text, source, personReportingId }: ContactNoteInput,
  user: ActingUser
) {
  const what = source === ConversationSource.LETTER ? 'letter' : 'call';
  const note = boundedText(text, `The ${what}`, MAX_CONVERSATION_MESSAGE_LENGTH);
  if (!note) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      what === 'letter' ? 'Enter what the letter says.' : 'Enter what the person said.'
    );
  }
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    requireState(conversation, ConversationState.PENDING_RESPONSE);
    const { personWithIssueId } = conversation;
    const reporter = await requireReporter(
      personReportingId ?? personWithIssueId,
      personWithIssueId
    );
    await recordEntry(
      conversation,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.NOTES_ADDED,
        note,
        // It can be someone else than who reported the conversation.
        details: { source, personReportingId: reporter._id, personReportingName: reporter.name },
      },
      { type: 'user', user },
      { callerFollowedUpAt: new Date() }
    );
    return getConversation(conversationId);
  });
}
