import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addResponse,
  createConversationFromLetter,
  createCorrespondenceIndexes,
  createPerson,
  createIssueCategory,
  deliverResponse,
  getConversation,
  getTimeline,
  listPersonConversations,
  searchConversationsInState,
} from './index';

const ali = { _id: 'ali' };
const code = (value: string) => ({ extensions: { code: value } });

let personId: string;
const letter = async (urduText = 'Salam') =>
  createConversationFromLetter({ personId, urduText }, ali);

beforeEach(async () => {
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  personId = (await createPerson({ mobileNumber: '0300 1234567', name: 'Bilal' }, ali))._id;
});

describe('a letter', () => {
  it('starts a conversation without an issue category, pending a response', async () => {
    const conversation = await letter('  السلام علیکم  ');
    expect(conversation).toMatchObject({
      personWithIssueId: personId,
      personReportingId: personId,
      issueCategoryIds: [],
      state: 'pending-response',
      version: 2,
    });
    expect(conversation.conversationNumber).toMatch(/^COR-\d{4}-0001$/);
    expect(await getTimeline(conversation._id)).toMatchObject([
      { sequence: 1, actionType: 'started', source: 'letter', createdBy: 'ali' },
      {
        sequence: 2,
        source: 'letter',
        direction: 'received',
        urduText: 'السلام علیکم',
        createdByName: 'Ali',
      },
    ]);
    const { data } = await searchConversationsInState({ state: 'pending-response' });
    expect(data.map(item => item._id)).toEqual([conversation._id]);
  });

  it('keeps the Urdu and the English text, or the one there is', async () => {
    const write = async (texts: { urduText?: string; englishText?: string }) => {
      const { _id } = await createConversationFromLetter({ personId, ...texts }, ali);
      return (await getTimeline(_id))[1];
    };
    expect(await write({ urduText: 'سلام', englishText: ' Hello ' })).toMatchObject({
      urduText: 'سلام',
      englishText: 'Hello',
    });
    const english = await write({ urduText: ' ', englishText: 'Hello' });
    expect(english).toMatchObject({ source: 'letter', englishText: 'Hello' });
    expect(english.urduText).toBeUndefined();
  });

  it('starts one of its own for every letter', async () => {
    const first = await letter('First');
    const second = await letter('Second');
    expect(second._id).not.toBe(first._id);
    expect(await listPersonConversations(personId)).toHaveLength(2);
  });

  it('can have several issue categories', async () => {
    const issueCategoryIds: string[] = [];
    for (const name of ['Donations', 'Cards']) {
      issueCategoryIds.push(
        (await createIssueCategory({ name, isActive: true }, ali))._id as string
      );
    }
    const write = async () =>
      createConversationFromLetter({ personId, issueCategoryIds, englishText: 'Hi' }, ali);
    const { _id, issueCategoryIds: saved } = await write();
    expect([...saved].sort()).toEqual([...issueCategoryIds].sort());
    expect((await getTimeline(_id))[0]).toMatchObject({
      source: 'letter',
      categoryNames: ['Cards', 'Donations'],
    });
    expect((await write())._id).not.toBe(_id);
  });

  it('refuses an unknown or inactive issue category', async () => {
    const inactive = await createIssueCategory({ name: 'Old', isActive: false }, ali);
    for (const issueCategoryId of ['gone', inactive._id as string]) {
      await expect(
        createConversationFromLetter({ personId, issueCategoryIds: [issueCategoryId], englishText: 'Hi' }, ali)
      ).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
  });

  it('is responded to and closed like any other', async () => {
    const { _id: conversationId, version } = await letter();
    await addResponse({ conversationId, englishText: 'Reply', version }, ali);
    await deliverResponse(
      { conversationId, version: (await getConversation(conversationId)).version },
      ali
    );
    expect((await getConversation(conversationId)).state).toBe('closed');
  });

  it('needs a text and a known person', async () => {
    await expect(letter(' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));
    await expect(letter('a'.repeat(10_001))).rejects.toMatchObject(code('BAD_USER_INPUT'));
    await expect(
      createConversationFromLetter({ personId: 'gone', englishText: 'Salam' }, ali)
    ).rejects.toMatchObject(code('NOT_FOUND'));
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
  });
});
