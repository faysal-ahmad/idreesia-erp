import {
  HR_KARKUN_AI_CONVERSATION_RETENTION_DAYS,
  HR_KARKUN_AI_QUERY_RESULT_RETENTION_HOURS,
} from 'meteor/idreesia-common/constants/hr/karkun-ai';
import {
  KarkunAiConversations,
  KarkunAiQueryResults,
} from 'meteor/idreesia-common/server/collections/hr';

const DAY_SECONDS = 24 * 60 * 60;

/**
 * Indexes of the karkun AI assistant's collections. The TTL indexes are the
 * retention: a conversation goes 90 days after its last message, query result
 * rows after 24 hours. The usage log is shared with HR - Employees and its
 * indexes are created there.
 */
export async function ensureKarkunAiIndexes() {
  const conversations = KarkunAiConversations.rawCollection();
  await conversations.createIndex({ userId: 1, updatedAt: -1 });
  await conversations.createIndex(
    { updatedAt: 1 },
    { expireAfterSeconds: HR_KARKUN_AI_CONVERSATION_RETENTION_DAYS * DAY_SECONDS }
  );
  // Finding the query behind a stored result, to run it again.
  await conversations.createIndex({ userId: 1, 'messages.queries.resultId': 1 });
  await KarkunAiQueryResults.rawCollection().createIndex(
    { createdAt: 1 },
    { expireAfterSeconds: HR_KARKUN_AI_QUERY_RESULT_RETENTION_HOURS * 60 * 60 }
  );
}
