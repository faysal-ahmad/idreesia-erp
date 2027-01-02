import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceEntries,
  CorrespondencePeghamTokens,
} from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addResponse,
  cancelToken,
  changeResponse,
  closeToken,
  createConversationFromLetter,
  createCorrespondenceIndexes,
  createPerson,
  deliverResponse,
  getConversation,
  getTimeline,
  listPersonTokens,
  logCall,
  createIssueCategory,
  setRelationship,
  recordCallerFollowUp,
  searchTokens,
} from './index';
import { nextPeghamTokenNumber } from './numbering';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });

let personId: string;

const start = async () =>
  (await createConversationFromLetter({ personId, englishText: 'Salam' }, ali))._id;
const versionOf = async (_id: string) => (await getConversation(_id)).version;
type Response = Partial<Parameters<typeof addResponse>[0]>;
const respond = async (conversationId: string, response: Response = {}) =>
  addResponse(
    {
      conversationId,
      englishText: 'Yes',
      assignPeghamToken: true,
      version: await versionOf(conversationId),
      ...response,
    },
    ali
  );
const change = async (conversationId: string, response: Response) =>
  changeResponse(
    { conversationId, version: await versionOf(conversationId), ...response },
    ali
  );
const tokensOf = async (conversationId: string) =>
  CorrespondencePeghamTokens.find({ conversationId }, { sort: { tokenNumber: 1 } }).fetchAsync();
const lastEntry = async (conversationId: string) => (await getTimeline(conversationId)).at(-1)!;
/** A conversation with a pending token. */
const withToken = async () => {
  const conversationId = await start();
  await respond(conversationId);
  const [token] = await tokensOf(conversationId);
  return { conversationId, tokenId: token._id as string, tokenNumber: token.tokenNumber };
};

beforeEach(async () => {
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  personId = (await createPerson({ mobileNumber: '0300 1234567', name: 'Bilal' }, ali))._id;
});

describe('the number', () => {
  it("counts up in a month, and starts again in the next, in Pakistan's time", async () => {
    expect(await nextPeghamTokenNumber(new Date('2027-01-05T10:00:00Z'))).toBe('2027-01-0001');
    expect(await nextPeghamTokenNumber(new Date('2027-01-31T18:59:00Z'))).toBe('2027-01-0002');
    // Already February in Pakistan.
    expect(await nextPeghamTokenNumber(new Date('2027-01-31T19:00:00Z'))).toBe('2027-02-0001');
  });
});

describe('giving a token with a response', () => {
  it('makes it pending, for the conversation and the person, and adds it to each text', async () => {
    const conversationId = await start();
    await respond(conversationId, { urduText: 'جی ہاں' });
    const [token] = await tokensOf(conversationId);
    expect(token).toMatchObject({ personId, status: 'pending', createdBy: 'ali' });
    expect(token.tokenNumber).toMatch(/^\d{4}-\d{2}-0001$/);
    const entry = await lastEntry(conversationId);
    expect(entry).toMatchObject({
      actionType: 'response-added',
      tokenNumber: token.tokenNumber,
      englishText: `Yes\n\nYour Pegham token is ${token.tokenNumber}.`,
    });
    expect(entry.urduText).toMatch(/^جی ہاں\n\nآپ کا پیغام ٹوکن/);
    expect(entry.urduText).toContain(token.tokenNumber);
  });

  it('is only done when asked for, and not for a language without a text', async () => {
    const plain = await start();
    await respond(plain, { assignPeghamToken: false });
    expect(await tokensOf(plain)).toEqual([]);
    expect((await lastEntry(plain)).englishText).toBe('Yes');
    const { conversationId } = await withToken();
    expect(await lastEntry(conversationId)).not.toHaveProperty('urduText');
  });

  it('leaves nothing behind when the response is not saved', async () => {
    const conversationId = await start();
    vi.spyOn(CorrespondenceEntries, 'insertAsync').mockRejectedValueOnce(new Error('failed'));
    await expect(respond(conversationId)).rejects.toThrow('failed');
    expect(await tokensOf(conversationId)).toEqual([]);
    await respond(conversationId);
    expect((await tokensOf(conversationId))[0].tokenNumber).toMatch(/-0001$/);
  });

  it('can be done when the response is changed', async () => {
    const conversationId = await start();
    await respond(conversationId, { assignPeghamToken: false });
    await change(conversationId, { englishText: 'Yes', assignPeghamToken: true });
    const [{ tokenNumber }] = await tokensOf(conversationId);
    const entry = await lastEntry(conversationId);
    expect(entry).toMatchObject({ actionType: 'response-changed', tokenNumber });
    expect(entry.englishText).toContain(tokenNumber);
  });

  it('stays in a changed response once, also in a language added to it', async () => {
    const { conversationId, tokenNumber } = await withToken();
    await change(conversationId, { englishText: `No. Token ${tokenNumber}`, urduText: 'نہیں' });
    const entry = await lastEntry(conversationId);
    expect(entry.englishText).toBe(`No. Token ${tokenNumber}`);
    expect(entry.urduText).toContain(tokenNumber);
    await change(conversationId, { englishText: 'Maybe' });
    expect((await lastEntry(conversationId)).englishText).toContain(tokenNumber);
    expect(await tokensOf(conversationId)).toHaveLength(1);
  });

  it('is refused while the conversation has a pending one', async () => {
    const conversationId = await start();
    await respond(conversationId, { followUpAfter: { count: 1, unit: 'week' } });
    await deliverResponse({ conversationId, version: await versionOf(conversationId) }, ali);
    await recordCallerFollowUp({ conversationId }, ali);
    await expect(respond(conversationId)).rejects.toMatchObject(code('CONFLICT'));
    const [first] = await tokensOf(conversationId);
    await closeToken(first._id as string, ali);
    await respond(conversationId);
    expect((await tokensOf(conversationId)).map(token => token.status)).toEqual([
      'closed',
      'pending',
    ]);
  });
});

describe('ending a token', () => {
  it.each([
    ['closed', closeToken, 'token-closed'],
    ['cancelled', cancelToken, 'token-cancelled'],
  ] as const)('that is %s records who and when, also on the timeline', async (status, end, action) => {
    const { conversationId, tokenId, tokenNumber } = await withToken();
    await end(tokenId, sara);
    const { data } = await searchTokens({ showPending: false, showEnded: true });
    expect(data).toMatchObject([
      { tokenNumber, status, endedBy: 'sara', endedByName: 'Sara', createdByName: 'Ali' },
    ]);
    expect(data[0].endedAt).toBeInstanceOf(Date);
    expect(await lastEntry(conversationId)).toMatchObject({
      actionType: action,
      tokenNumber,
      createdByName: 'Sara',
    });
    expect((await getConversation(conversationId)).state).toBe('response-available');
  });

  it('can be done once the conversation is closed, which stays closed', async () => {
    const { conversationId, tokenId } = await withToken();
    await deliverResponse({ conversationId, version: await versionOf(conversationId) }, ali);
    await closeToken(tokenId, sara);
    expect((await getConversation(conversationId)).state).toBe('closed');
    expect((await lastEntry(conversationId)).actionType).toBe('token-closed');
  });

  it('can be done only once', async () => {
    const { conversationId, tokenId } = await withToken();
    await closeToken(tokenId, ali);
    const version = await versionOf(conversationId);
    await expect(cancelToken(tokenId, sara)).rejects.toMatchObject(code('CONFLICT'));
    expect(await versionOf(conversationId)).toBe(version);
    await expect(closeToken('unknown', ali)).rejects.toMatchObject(code('NOT_FOUND'));
  });
});

describe('the tokens of a person', () => {
  it('are those about their own issues, in any status, but not those they reported', async () => {
    const first = await withToken();
    await closeToken(first.tokenId, sara);
    const second = await withToken();
    const child = (await createPerson({ mobileNumber: '0300 7654321', name: 'Amina' }, ali))._id;
    await setRelationship({ personId, relatedPersonId: child, relationship: 'parent' }, ali);
    const category = await createIssueCategory({ name: 'Cards', isActive: true }, ali);
    const { _id } = await logCall(
      {
        personWithIssueId: child,
        personReportingId: personId,
        issueCategoryIds: [category._id as string],
        englishText: 'Salam',
      },
      ali
    );
    await respond(_id);

    const tokens = await listPersonTokens(personId);
    expect(tokens).toHaveLength(2);
    expect(tokens).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          tokenNumber: first.tokenNumber,
          status: 'closed',
          endedByName: 'Sara',
        }),
        expect.objectContaining({ tokenNumber: second.tokenNumber, status: 'pending' }),
      ])
    );
    expect(await listPersonTokens(child)).toMatchObject([{ conversationId: _id }]);
  });
});

describe('searching', () => {
  it('finds tokens by part of the number, among the pending, the ended or all', async () => {
    const first = await withToken();
    const second = await withToken();
    const find = async (showPending: boolean, searchText?: string, showEnded = !showPending) =>
      (await searchTokens({ showPending, showEnded, searchText })).data.map(token => token.tokenNumber);
    expect((await find(true)).sort()).toEqual([first.tokenNumber, second.tokenNumber]);
    expect(await find(true, '0002')).toEqual([second.tokenNumber]);
    // As copied from an Urdu response.
    expect(await find(true, ` \u2066${first.tokenNumber}\u2069 `)).toEqual([first.tokenNumber]);
    await cancelToken(first.tokenId, ali);
    expect(await find(true, first.tokenNumber)).toEqual([]);
    expect(await find(false, first.tokenNumber)).toEqual([first.tokenNumber]);
    expect((await find(true, '', true)).sort()).toEqual([first.tokenNumber, second.tokenNumber]);
    expect(await find(false, '', false)).toEqual([]);
  });
});
