import { ConversationSource } from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { cleanMessage, getConversation, type Conversation } from './conversations';
import { ensureCorrespondenceIndexes } from './indexes';
import type { ActingUser } from './internal';
import { resolveIssueCategories } from './issue-categories';
import { getPerson } from './people';
import { startConversation } from './start-conversation';

export interface LetterInput {
  /** The sender. Letters are only recorded for the sender's own issue. */
  personId: string;
  /** What the letter is about, if that is known. */
  issueCategoryIds?: string[] | null;
  /** What the letter says, as Markdown (see `escapeMarkdown`). */
  text: string;
}

/**
 * Starts a conversation from a letter. To add a letter to one the person already has,
 * see `addContactNote`.
 *
 * Who may do it is checked by the caller (@checkPermissions).
 */
export async function createConversationFromLetter(
  { personId, issueCategoryIds, text }: LetterInput,
  user: ActingUser
): Promise<Conversation> {
  const message = cleanMessage(text);
  await ensureCorrespondenceIndexes();
  return runInTransaction(async () => {
    await getPerson(personId);
    const categories = await resolveIssueCategories(issueCategoryIds ?? []);
    return getConversation(
      await startConversation(
        {
          personWithIssueId: personId,
          personReportingId: personId,
          categories,
          source: ConversationSource.LETTER,
          message,
        },
        user
      )
    );
  });
}
