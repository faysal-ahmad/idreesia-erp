import { CorrespondenceCounters } from 'meteor/idreesia-common/server/collections/correspondence';

/**
 * The next conversation number, e.g. `COR-2026-0007`. The sequence restarts
 * every year. Call it inside the transaction that inserts the conversation,
 * so a failed insert doesn't leave a gap.
 */
export async function nextConversationNumber(date: Date = new Date()): Promise<string> {
  const year = date.getFullYear();
  const result = await CorrespondenceCounters.rawCollection().findOneAndUpdate(
    { _id: `conversation-${year}` as never },
    { $inc: { seq: 1 }, $setOnInsert: { year } },
    { upsert: true, returnDocument: 'after' }
  );
  // Driver v5 returns the document, v6 a { value } wrapper.
  const doc = (result as { value?: { seq: number } | null })?.value ?? result;
  const { seq } = doc as unknown as { seq: number };
  return `COR-${year}-${String(seq).padStart(4, '0')}`;
}
