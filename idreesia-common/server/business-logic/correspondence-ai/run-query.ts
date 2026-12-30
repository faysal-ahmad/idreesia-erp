import { BSON } from 'mongodb';

import { getAiDb } from 'meteor/idreesia-common/server/ai/ai-db';

import { type AiAccess, hiddenFields, securePipeline, stripHiddenFields } from './access-policy';
import { aiError } from './errors';

/**
 * Runs a pipeline the model wrote, on the AI's read-only connection, for one
 * Correspondence user (copied from hr-karkuns-ai): through the access policy, with a
 * time limit, a row limit and a cap on how many AI queries run at once (Atlas Flex has no analytics node, so these
 * share the cluster with the app).
 */

export interface AiQueryLimits {
  timeoutMs: number;
  rowLimit: number;
  maxConcurrent: number;
}

export interface AiQueryInput {
  collection: string;
  /** Stages as the model wrote them; dates as {"$date": "<ISO>"}. */
  pipeline: unknown;
}

export interface AiQueryResult {
  rowCount: number;
  ms: number;
  /** Rows as relaxed Extended JSON, for the model. */
  text: string;
  /** The text was cut to RESULT_TEXT_LIMIT. */
  truncated: boolean;
  /** The rows the user may see (hidden fields removed), for storing. */
  rows: unknown[];
}

/** Most result text sent to the model for one query. */
export const RESULT_TEXT_LIMIT = 50_000;

/** Correspondence AI queries running now. The HR modules keep their own counts. */
let running = 0;

export async function runAiQuery(
  access: AiAccess,
  input: AiQueryInput,
  limits: AiQueryLimits
): Promise<AiQueryResult> {
  let pipeline: unknown;
  try {
    pipeline = BSON.EJSON.deserialize(input.pipeline as BSON.Document, { relaxed: true });
  } catch (error) {
    throw aiError(`The pipeline is not valid Extended JSON: ${(error as Error).message}`, 'BAD_USER_INPUT');
  }
  const secured = securePipeline(access, input.collection, pipeline, limits.rowLimit);

  if (running >= limits.maxConcurrent) {
    throw aiError('Too many AI queries are running right now. Try again in a moment.', 'TOO_MANY_REQUESTS');
  }
  running += 1;
  const started = Date.now();
  try {
    const db = await getAiDb();
    const rows = await db
      .collection(input.collection)
      .aggregate(secured, { maxTimeMS: limits.timeoutMs })
      .toArray();
    const ms = Date.now() - started;
    const visible = stripHiddenFields(rows, hiddenFields());
    let text = BSON.EJSON.stringify(visible, { relaxed: true });
    const truncated = text.length > RESULT_TEXT_LIMIT;
    if (truncated) text = text.slice(0, RESULT_TEXT_LIMIT);
    return { rowCount: rows.length, ms, text, truncated, rows: visible };
  } catch (error) {
    const { codeName, message } = error as { codeName?: string; message?: string };
    if (codeName === 'MaxTimeMSExpired') {
      throw aiError(
        `The query took longer than ${limits.timeoutMs} ms. Narrow it with a $match on an indexed field, or aggregate less data.`,
        'BAD_USER_INPUT'
      );
    }
    // Mongo's own message tells the model what is wrong with the pipeline.
    throw aiError(`The query failed: ${message ?? 'unknown error'}`, 'BAD_USER_INPUT');
  } finally {
    running -= 1;
  }
}
