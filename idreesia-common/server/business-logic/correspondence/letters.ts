import { ConversationSource } from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import {
  cleanTexts,
  getConversation,
  isEmptyMessage,
  type Conversation,
  type TextsInput,
} from './conversations';
import { ensureCorrespondenceIndexes } from './indexes';
import { correspondenceError, type ActingUser } from './internal';
import { resolveIssueCategories } from './issue-categories';
import { getPerson } from './people';
import { startConversation } from './start-conversation';

/** The texts are what the letter says. It needs at least one of them. */
export interface LetterInput extends TextsInput {
  /** The sender. Letters are only recorded for the sender's own issue. */
  personId: string;
  /** What the letter is about, if that is known. */
  issueCategoryIds?: string[] | null;
}

/**
 * Starts a conversation from a letter. To add a letter to one the person already has,
 * see `addContactNote`.
 *
 * Who may do it is checked by the caller (@checkPermissions).
 */
export async function createConversationFromLetter(
  { personId, issueCategoryIds, ...texts }: LetterInput,
  user: ActingUser
): Promise<Conversation> {
  const message = cleanTexts(texts, 'letter');
  if (isEmptyMessage(message)) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter what the letter says.');
  }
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
