import { ConversationSource } from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { cleanMessage, getConversation, type Conversation } from './conversations';
import { getCustomer } from './customers';
import { ensureCorrespondenceIndexes } from './indexes';
import type { ActingUser } from './internal';
import { startConversation } from './start-conversation';

export interface LetterInput {
  customerId: string;
  /** What the letter says, as Markdown (see `escapeMarkdown`). */
  text: string;
}

/**
 * Starts a conversation from a letter the person sent. It has no issue category, so
 * every letter has a conversation of its own.
 *
 * Who may do it is checked by the caller (@checkPermissions).
 */
export async function createConversationFromLetter(
  { customerId, text }: LetterInput,
  user: ActingUser
): Promise<Conversation> {
  const message = cleanMessage(text);
  await ensureCorrespondenceIndexes();
  return runInTransaction(async () => {
    await getCustomer(customerId);
    return getConversation(
      await startConversation({ customerId, source: ConversationSource.LETTER, message }, user)
    );
  });
}
