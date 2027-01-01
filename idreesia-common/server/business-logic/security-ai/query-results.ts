import { Random } from 'meteor/random';
import { BSON } from 'mongodb';

import {
  SECURITY_AI_QUERY_RESULT_RETENTION_HOURS,
  SecurityAiFeature,
} from 'meteor/idreesia-common/constants/security/ai';
import { getSecurityAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import { isAiDbConfigured } from 'meteor/idreesia-common/server/ai/ai-db';
import { emptyLlmUsage } from 'meteor/idreesia-common/server/ai/llm-client';
import {
  SecurityAiChats,
  SecurityAiQueryResults,
  type SecurityAiQueryLogEntry,
  type SecurityAiQueryResultDocument,
} from 'meteor/idreesia-common/server/collections/security';

import { type AiUser, resolveAiAccess } from './access-policy';
import { aiError } from './errors';
import { type AiQueryResult, runAiQuery } from './run-query';
import { logAiUsage } from './usage';

/*
 * Query results.
 *
 * Each query the assistant runs keeps its rows (after the access policy) for
 * 24 hours in security-ai-query-results, so a table below the answer can show
 * them by reference. After that the query is run again from the pipeline kept in the
 * chat. Running again always goes through the access policy with
 * the user's permissions at that moment.
 *
 * Pipelines only ever come from the server's own records (a chat),
 * never from the browser.
 */

export interface QueryUser extends AiUser {
  _id: string;
}

/** Most row text kept for one result; rows past it are dropped. */
const STORED_ROWS_LIMIT = 1_000_000;

const RETENTION_MS = SECURITY_AI_QUERY_RESULT_RETENTION_HOURS * 60 * 60 * 1000;

/** Rows as relaxed Extended JSON, dropping rows from the end until they fit. */
function rowsText(rows: unknown[]) {
  let kept = rows;
  let text = BSON.EJSON.stringify(kept, { relaxed: true });
  while (text.length > STORED_ROWS_LIMIT && kept.length > 1) {
    kept = kept.slice(0, Math.ceil(kept.length / 2));
    text = BSON.EJSON.stringify(kept, { relaxed: true });
  }
  return { text, truncated: kept.length < rows.length };
}

/** Keeps a query's rows for 24 hours; with an id, replaces that result (run again). */
export async function storeQueryResult(
  user: { _id: string },
  input: { collection: string; pipeline: string; result: AiQueryResult; resultId?: string }
): Promise<SecurityAiQueryResultDocument> {
  const { text, truncated } = rowsText(input.result.rows);
  const doc: SecurityAiQueryResultDocument = {
    _id: input.resultId ?? Random.id(),
    userId: user._id,
    collection: input.collection,
    pipeline: input.pipeline,
    rows: text,
    rowCount: input.result.rowCount,
    truncated,
    createdAt: new Date(),
  };
  if (input.resultId) await SecurityAiQueryResults.removeAsync({ _id: doc._id, userId: user._id });
  await SecurityAiQueryResults.insertAsync(doc);
  return doc;
}

/** One of the user's results, or null once it has expired. */
export async function getOwnQueryResult(resultId: string, user: { _id: string }) {
  const result = await SecurityAiQueryResults.findOneAsync({ _id: resultId, userId: user._id });
  if (!result || result.createdAt.getTime() < Date.now() - RETENTION_MS) return null;
  return result;
}

/** When a stored result stops being available. */
export const queryResultExpiresAt = (result: Pick<SecurityAiQueryResultDocument, 'createdAt'>) =>
  new Date(result.createdAt.getTime() + RETENTION_MS);

/** Data queries need the read-only connection. */
async function requireQueries() {
  const settings = await getSecurityAiSettings();
  if (!isAiDbConfigured()) {
    throw aiError('Data queries are not configured on this server.', 'NOT_CONFIGURED');
  }
  return settings;
}

/** Runs a stored pipeline for the user (no AI), keeps the rows and logs the query. */
async function runStoredPipeline(
  user: QueryUser,
  source: { collection: string; pipeline: string },
  resultId?: string
) {
  const settings = await requireQueries();
  let pipeline: unknown;
  try {
    pipeline = JSON.parse(source.pipeline);
  } catch {
    throw aiError('The stored pipeline could not be read.', 'BAD_USER_INPUT');
  }
  const entry: SecurityAiQueryLogEntry = { collection: source.collection, pipeline: source.pipeline };
  const started = Date.now();
  try {
    const result = await runAiQuery(resolveAiAccess(user), { collection: source.collection, pipeline }, {
      timeoutMs: settings.queryTimeoutMs,
      rowLimit: settings.queryRowLimit,
      maxConcurrent: settings.maxConcurrentQueries,
    });
    const stored = await storeQueryResult(user, { ...source, result, resultId });
    Object.assign(entry, { rowCount: result.rowCount, ms: result.ms, resultId: stored._id });
    return stored;
  } catch (error) {
    entry.error = (error as Error).message;
    throw error;
  } finally {
    // No model is called: the log records the query, at no cost.
    await logAiUsage({
      userId: user._id,
      feature: SecurityAiFeature.QUERIES,
      model: 'none',
      usage: emptyLlmUsage(),
      costUsd: 0,
      latencyMs: Date.now() - started,
      succeeded: !entry.error,
      error: entry.error?.slice(0, 500),
      queries: [entry],
    });
  }
}

/** The query behind one of the user's results, from their chats. */
async function findOwnQuery(resultId: string, user: { _id: string }) {
  const chat = await SecurityAiChats.findOneAsync(
    { userId: user._id, 'messages.queries.resultId': resultId },
    { fields: { messages: 1 } }
  );
  const entry = chat?.messages
    .flatMap(message => message.queries ?? [])
    .find(query => query.resultId === resultId);
  if (!entry) throw aiError('That query was not found.', 'NOT_FOUND');
  return entry;
}

/** Runs the query behind an expired result again, under the same result id. */
export async function rerunQueryResult(resultId: string, user: QueryUser) {
  const entry = await findOwnQuery(resultId, user);
  return runStoredPipeline(user, entry, resultId);
}
