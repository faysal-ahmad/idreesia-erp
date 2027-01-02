import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationSource,
  ConversationState,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  type ConversationSourceValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import {
  getConversation,
  recordEntry,
  requireNote,
  requireState,
  type NoteInput,
} from './conversations';
import type { ActingUser } from './internal';
import { requireReporter } from './relationships';

export interface ContactNoteInput extends NoteInput {
  conversationId: string;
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
  { conversationId, source, personReportingId, ...texts }: ContactNoteInput,
  user: ActingUser
) {
  const what = source === ConversationSource.LETTER ? 'letter' : 'call';
  const note = requireNote(
    texts,
    what === 'letter' ? 'Enter what the letter says.' : 'Enter what the person said.',
    what,
    MAX_CONVERSATION_MESSAGE_LENGTH
  );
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
        ...note,
        // It can be someone else than who reported the conversation.
        details: { source, personReportingId: reporter._id, personReportingName: reporter.name },
      },
      { type: 'user', user },
      { callerFollowedUpAt: new Date() }
    );
    return getConversation(conversationId);
  });
}
