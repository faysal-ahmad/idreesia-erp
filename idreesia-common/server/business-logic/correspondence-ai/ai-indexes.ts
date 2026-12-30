import {
  CORRESPONDENCE_AI_CHAT_RETENTION_DAYS,
  CORRESPONDENCE_AI_QUERY_RESULT_RETENTION_HOURS,
} from 'meteor/idreesia-common/constants/correspondence/ai';
import {
  CorrespondenceAiChats,
  CorrespondenceAiQueryResults,
} from 'meteor/idreesia-common/server/collections/correspondence';

const HOUR_SECONDS = 60 * 60;

/**
 * Indexes of the AI assistant's collections. The TTL indexes are the retention: a chat
 * goes 90 days after its last message, query result rows after 24 hours.
 */
export async function ensureCorrespondenceAiIndexes() {
  const chats = CorrespondenceAiChats.rawCollection();
  await chats.createIndex({ userId: 1, updatedAt: -1 });
  await chats.createIndex(
    { updatedAt: 1 },
    { expireAfterSeconds: CORRESPONDENCE_AI_CHAT_RETENTION_DAYS * 24 * HOUR_SECONDS }
  );
  // Finding the query behind a stored result, to run it again.
  await chats.createIndex({ userId: 1, 'messages.queries.resultId': 1 });
  await CorrespondenceAiQueryResults.rawCollection().createIndex(
    { createdAt: 1 },
    { expireAfterSeconds: CORRESPONDENCE_AI_QUERY_RESULT_RETENTION_HOURS * HOUR_SECONDS }
  );
}
