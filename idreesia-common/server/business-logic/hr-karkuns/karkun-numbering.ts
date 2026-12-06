import { KarkunCounters } from 'meteor/idreesia-common/server/collections/hr';

/**
 * The next karkun quality record number of the type, e.g. `KNCR-2026-0007`.
 * The sequence restarts every year. Kept apart from the HR - Employees
 * numbering. Call it inside the transaction that inserts the record, so a
 * failed insert doesn't leave a gap.
 */
export async function nextKarkunNumber(
  type: 'KNCR' | 'KAUD',
  date: Date = new Date()
): Promise<string> {
  const year = date.getFullYear();
  const result = await KarkunCounters.rawCollection().findOneAndUpdate(
    { type, year },
    { $inc: { seq: 1 }, $setOnInsert: { _id: `${type}-${year}` } },
    { upsert: true, returnDocument: 'after' }
  );
  // Driver v5 returns the document, v6 a { value } wrapper.
  const doc = (result as { value?: { seq: number } | null })?.value ?? result;
  const seq = (doc as unknown as { seq: number }).seq;
  return `${type}-${year}-${String(seq).padStart(4, '0')}`;
}
