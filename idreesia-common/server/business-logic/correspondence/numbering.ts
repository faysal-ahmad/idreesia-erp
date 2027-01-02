import { CorrespondenceCounters } from 'meteor/idreesia-common/server/collections/correspondence';

/** The next number of a sequence, which starts at 1. */
async function nextInSequence(counterId: string, year: number): Promise<string> {
  const result = await CorrespondenceCounters.rawCollection().findOneAndUpdate(
    { _id: counterId as never },
    { $inc: { seq: 1 }, $setOnInsert: { year } },
    { upsert: true, returnDocument: 'after' }
  );
  // Driver v5 returns the document, v6 a { value } wrapper.
  const doc = (result as { value?: { seq: number } | null })?.value ?? result;
  const { seq } = doc as unknown as { seq: number };
  return String(seq).padStart(4, '0');
}

/**
 * The next conversation number, e.g. `COR-2026-0007`. The sequence restarts
 * every year. Call it inside the transaction that inserts the conversation,
 * so a failed insert doesn't leave a gap.
 */
export async function nextConversationNumber(date: Date = new Date()): Promise<string> {
  const year = date.getFullYear();
  return `COR-${year}-${await nextInSequence(`conversation-${year}`, year)}`;
}

/**
 * The next Pegham token, e.g. `2027-01-0007`. The sequence restarts every month, in
 * Pakistan's time. Call it inside the transaction that inserts the token.
 */
export async function nextPeghamTokenNumber(date: Date = new Date()): Promise<string> {
  // en-CA writes a date as YYYY-MM-DD.
  const month = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }).slice(0, 7);
  return `${month}-${await nextInSequence(`pegham-token-${month}`, Number(month.slice(0, 4)))}`;
}
