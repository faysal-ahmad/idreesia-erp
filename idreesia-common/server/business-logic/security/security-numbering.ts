import { SecurityCounters } from 'meteor/idreesia-common/server/collections/security';

/** Incidents, lost & found items, risks, inspections and drills. */
export type SecurityNumberType = 'SEC-INC' | 'SEC-LF' | 'SEC-RSK' | 'SEC-INS' | 'SEC-DRL';

/**
 * The next security record number of the type, e.g. `SEC-INC-2026-0007`. The
 * sequence restarts every year. Call it inside the transaction that inserts
 * the record, so a failed insert doesn't leave a gap.
 */
export async function nextSecurityNumber(type: SecurityNumberType, date: Date = new Date()): Promise<string> {
  const year = date.getFullYear();
  const result = await SecurityCounters.rawCollection().findOneAndUpdate(
    { type, year },
    { $inc: { seq: 1 }, $setOnInsert: { _id: `${type}-${year}` } },
    { upsert: true, returnDocument: 'after' }
  );
  // Driver v5 returns the document, v6 a { value } wrapper.
  const doc = (result as { value?: { seq: number } | null })?.value ?? result;
  const seq = (doc as unknown as { seq: number }).seq;
  return `${type}-${year}-${String(seq).padStart(4, '0')}`;
}
