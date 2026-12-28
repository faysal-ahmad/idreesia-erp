import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceEntries,
  CorrespondenceConversations,
} from 'meteor/idreesia-common/server/collections/correspondence';

import {
  closeConversation,
  createCorrespondenceIndexes,
  createCustomer,
  createIssueCategory,
  findCustomers,
  getCustomer,
  getTimeline,
  listCustomerConversations,
  logCall,
  removeIssueCategory,
  updateCustomer,
  updateIssueCategory,
} from './index';

const ali = { _id: 'ali' };
const byAli = { type: 'user' as const, user: ali };
const code = (value: string) => ({ extensions: { code: value } });

let donations: string;
let complaints: string;

/** The customer with the number, added on first use. */
const person = async (mobileNumber = '0300 1234567', name = 'Bilal') =>
  (
    (await findCustomers({ mobileNumber }))[0] ??
    (await createCustomer({ mobileNumber, name }, ali))
  )._id;

/** A call from the person about issue categories. */
const call = async (
  issueCategoryIds = [donations],
  { customerId, text = 'Salam' }: { customerId?: string; text?: string } = {}
) =>
  logCall(
    {
      customerId: customerId ?? (await person()),
      conversations: issueCategoryIds.map(issueCategoryId => ({ issueCategoryId, text })),
    },
    ali
  );

const start = async () => (await call())[0];

const kinds = async (conversationId: string) =>
  (await getTimeline(conversationId)).map(entry => entry.actionType ?? entry.direction);

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))._id as string;
  complaints = (await createIssueCategory({ name: 'Complaints', isActive: true }, ali))
    ._id as string;
});

describe('logging a call', () => {
  it('starts a conversation for each issue category', async () => {
    const [first, second] = await call([complaints, donations]);
    expect(first).toMatchObject({
      issueCategoryId: complaints,
      state: 'pending-response',
      version: 2,
    });
    expect(first.conversationNumber).toMatch(/^COR-\d{4}-0001$/);
    expect(second.conversationNumber).toMatch(/0002$/);
    expect(await getTimeline(first._id)).toMatchObject([
      { sequence: 1, actionType: 'started', categoryName: 'Complaints', createdBy: 'ali' },
      { sequence: 2, direction: 'received', text: 'Salam', createdByName: 'Ali' },
    ]);
  });

  it('starts, reopens and continues conversations together', async () => {
    const cards = (await createIssueCategory({ name: 'Cards', isActive: true }, ali))._id as string;
    const [donation, complaint] = await call([donations, complaints]);
    await closeConversation({ conversationId: donation._id }, byAli);

    const conversations = await call([donations, complaints, cards], { text: 'Again' });
    expect(conversations.map(conversation => conversation._id).slice(0, 2)).toEqual([
      donation._id,
      complaint._id,
    ]);
    expect(conversations.map(conversation => conversation.state)).toEqual(
      Array(3).fill('pending-response')
    );
    expect(conversations[0].closedAt).toBeUndefined();
    expect(conversations.map(conversation => !!conversation.callerFollowedUpAt)).toEqual([
      true,
      true,
      false,
    ]);
    expect(await kinds(donation._id)).toEqual([
      'started',
      'received',
      'closed',
      'caller-followed-up',
      'reopened',
      'received',
    ]);
    expect(await kinds(complaint._id)).toEqual([
      'started',
      'received',
      'caller-followed-up',
      'received',
    ]);
    expect(await listCustomerConversations(donation.customerId)).toHaveLength(3);
  });

  it('needs a message only for a new conversation', async () => {
    await expect(call([donations], { text: ' ' })).rejects.toThrow(/said about Donations/);
    const { _id } = await start();
    await call([donations], { text: '' });
    expect(await kinds(_id)).toEqual(['started', 'received', 'caller-followed-up']);
  });

  it('makes one conversation when two people log it at the same moment', async () => {
    const customerId = await person();
    const results = await Promise.allSettled([
      call([donations], { customerId }),
      call([donations], { customerId }),
    ]);
    expect(results.some(result => result.status === 'fulfilled')).toBe(true);
    for (const result of results) {
      if (result.status === 'rejected') expect(result.reason).toMatchObject(code('CONFLICT'));
    }
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(1);
  });

  it('saves nothing when it is refused', async () => {
    await expect(call([])).rejects.toThrow(/what the call is about/);
    await expect(call([donations, donations])).rejects.toThrow(/twice/);
    await expect(call([donations, 'nope'])).rejects.toThrow(/category was not found/);
    await expect(call([donations], { customerId: 'nope' })).rejects.toMatchObject(
      code('NOT_FOUND')
    );
    await updateIssueCategory(complaints, { name: 'Complaints', isActive: false }, ali);
    await expect(call([donations, complaints])).rejects.toThrow(/Complaints is inactive/);
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
    expect(await CorrespondenceEntries.find({}).countAsync()).toBe(0);
  });

  it('continues a conversation whose issue category was made inactive', async () => {
    const { _id } = await start();
    await updateIssueCategory(donations, { name: 'Donations', isActive: false }, ali);
    expect((await call())[0]._id).toBe(_id);
  });

  it('keeps the latest answers with the person, also after correcting their details', async () => {
    const customerId = await person();
    const answer = (text: string, questionnaireId = 'contact') => ({ questionnaireId, text });
    const log = (questionnaireAnswers: ReturnType<typeof answer>[]) =>
      logCall(
        {
          customerId,
          conversations: [{ issueCategoryId: donations, text: 'x' }],
          questionnaireAnswers,
        },
        ali
      );
    await log([answer('Phone?\n0300'), answer('Which?\nGold', 'card'), answer(' ', 'empty')]);
    await updateCustomer({ _id: customerId, name: 'Bilal A', mobileNumber: '0300 1234567' }, ali);
    await log([answer('Phone?\n0321')]);
    expect((await getCustomer(customerId)).questionnaireAnswers).toMatchObject([
      { questionnaireId: 'card', text: 'Which?\nGold', answeredAt: expect.any(Date) },
      { questionnaireId: 'contact', text: 'Phone?\n0321' },
    ]);
  });
});

describe('issue categories', () => {
  it('cannot be deleted once used', async () => {
    await start();
    await expect(removeIssueCategory(donations, ali)).rejects.toThrow(/Make it inactive/);
    await expect(removeIssueCategory(complaints, ali)).resolves.toBe(true);
  });

  it('must have different names', async () => {
    await expect(
      createIssueCategory({ name: ' donations ', isActive: true }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
  });
});
