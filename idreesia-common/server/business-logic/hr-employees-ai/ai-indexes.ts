import {
  HR_AI_CONVERSATION_RETENTION_DAYS,
  HR_AI_QUERY_RESULT_RETENTION_HOURS,
  HR_AI_USAGE_LOG_RETENTION_DAYS,
} from 'meteor/idreesia-common/constants/hr/ai';
import {
  AiConversations,
  AiQueryResults,
  AiUsageLogs,
} from 'meteor/idreesia-common/server/collections/hr';

const DAY_SECONDS = 24 * 60 * 60;

/**
 * Indexes of the AI assistant's collections. The TTL indexes are the
 * retention: a conversation goes 90 days after its last message, a usage
 * record 180 days after it was written, query result rows after 24 hours.
 */
export async function ensureAiIndexes() {
  const conversations = AiConversations.rawCollection();
  await conversations.createIndex({ userId: 1, updatedAt: -1 });
  await conversations.createIndex(
    { updatedAt: 1 },
    { expireAfterSeconds: HR_AI_CONVERSATION_RETENTION_DAYS * DAY_SECONDS }
  );
  const usage = AiUsageLogs.rawCollection();
  await usage.createIndex({ userId: 1, createdAt: -1 });
  await usage.createIndex(
    { createdAt: 1 },
    { expireAfterSeconds: HR_AI_USAGE_LOG_RETENTION_DAYS * DAY_SECONDS }
  );
  // Finding the query behind a stored result, to run it again.
  await conversations.createIndex({ userId: 1, 'messages.queries.resultId': 1 });
  await AiQueryResults.rawCollection().createIndex(
    { createdAt: 1 },
    { expireAfterSeconds: HR_AI_QUERY_RESULT_RETENTION_HOURS * 60 * 60 }
  );
}
