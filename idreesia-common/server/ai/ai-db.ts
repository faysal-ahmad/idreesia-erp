import { type Db, MongoClient } from 'mongodb';

/**
 * The AI assistant's own database connection, AI_MONGO_URL. In production it
 * signs in as a read-only Atlas user (a custom role with find, aggregate,
 * listCollections and collStats), so even a query that slipped past the
 * checks in run-query could not write. It is never the app's MONGO_URL
 * connection.
 *
 * secondaryPreferred keeps AI queries off the primary where the cluster has
 * secondaries (or analytics nodes, on a dedicated tier).
 */

let client: MongoClient | null = null;
let connecting: Promise<Db> | null = null;
let testDb: Db | null = null;

export const isAiDbConfigured = () => !!testDb || !!process.env.AI_MONGO_URL;

export async function getAiDb(): Promise<Db> {
  if (testDb) return testDb;
  const url = process.env.AI_MONGO_URL;
  if (!url) {
    throw new Error('AI queries are not configured (AI_MONGO_URL is not set).');
  }
  if (!connecting) {
    connecting = (async () => {
      client = new MongoClient(url, {
        readPreference: 'secondaryPreferred',
        maxPoolSize: 5,
        appName: 'idreesia-erp-ai',
      });
      await client.connect();
      return client.db();
    })().catch(error => {
      connecting = null;
      client = null;
      throw error;
    });
  }
  return connecting;
}

/** Lets tests run queries against the test database. */
export function setAiDbForTests(db: Db | null) {
  testDb = db;
}
