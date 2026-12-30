import { isAiDbConfigured } from 'meteor/idreesia-common/server/ai/ai-db';
import { isLlmConfigured } from 'meteor/idreesia-common/server/ai/llm-client';

/** Whether this server can run the AI features. */
export async function getAiStatus() {
  return {
    /** The server has the DO model access key. */
    configured: isLlmConfigured(),
    /** The server also has the read-only database connection for data queries. */
    queriesConfigured: isAiDbConfigured(),
  };
}
