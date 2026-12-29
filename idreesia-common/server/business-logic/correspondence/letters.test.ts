import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addResponse,
  createConversationFromLetter,
  createCorrespondenceIndexes,
  createCustomer,
  createIssueCategory,
  deliverResponse,
  getConversation,
  getTimeline,
  listCustomerConversations,
  logCall,
  searchConversationsInState,
} from './index';

const ali = { _id: 'ali' };
const code = (value: string) => ({ extensions: { code: value } });

let customerId: string;
const letter = async (text = 'Salam') => createConversationFromLetter({ customerId, text }, ali);

beforeEach(async () => {
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  customerId = (await createCustomer({ mobileNumber: '0300 1234567', name: 'Bilal' }, ali))._id;
});

describe('a letter', () => {
  it('starts a conversation without an issue category, pending a response', async () => {
    const conversation = await letter('  السلام علیکم  ');
    expect(conversation).toMatchObject({ customerId, state: 'pending-response', version: 2 });
    expect(conversation.issueCategoryId).toBeUndefined();
    expect(conversation.conversationNumber).toMatch(/^COR-\d{4}-0001$/);
    expect(await getTimeline(conversation._id)).toMatchObject([
      { sequence: 1, actionType: 'started', source: 'letter', createdBy: 'ali' },
      { sequence: 2, direction: 'received', text: 'السلام علیکم', createdByName: 'Ali' },
    ]);
    const { data } = await searchConversationsInState({ state: 'pending-response' });
    expect(data.map(item => item._id)).toEqual([conversation._id]);
  });

  it('starts one of its own for every letter', async () => {
    const first = await letter('First');
    const second = await letter('Second');
    expect(second._id).not.toBe(first._id);
    expect(await listCustomerConversations(customerId)).toHaveLength(2);
  });

  it('stays apart from calls, which keep one conversation per issue category', async () => {
    const issueCategoryId = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))
      ._id as string;
    await letter();
    const call = async () =>
      (await logCall({ customerId, conversations: [{ issueCategoryId, text: 'Hi' }] }, ali))[0];
    const first = await call();
    expect((await call())._id).toBe(first._id);
    expect(await listCustomerConversations(customerId)).toHaveLength(2);
    await expect(
      CorrespondenceConversations.rawCollection().insertOne({
        _id: 'copy',
        customerId,
        issueCategoryId,
        conversationNumber: 'copy',
      } as never)
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('is responded to and closed like any other', async () => {
    const { _id: conversationId, version } = await letter();
    await addResponse({ conversationId, text: 'Reply', version }, ali);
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
      createConversationFromLetter({ customerId: 'gone', text: 'Salam' }, ali)
    ).rejects.toMatchObject(code('NOT_FOUND'));
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
  });
});
