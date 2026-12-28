import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';

import {
  addNote,
  addResponse,
  closeConversation,
  createCorrespondenceIndexes,
  createCustomer,
  createInbox,
  createIssueCategory,
  deliverResponse,
  findCustomers,
  getConversation,
  listInboxes,
  logCall,
  removeInbox,
  searchInboxConversations,
  searchConversations,
  setFollowUpRequired,
  updateInbox,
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

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))._id as string;
  complaints = (await createIssueCategory({ name: 'Complaints', isActive: true }, ali))
    ._id as string;
});

const respond = async (conversationId: string) =>
  addResponse(
    {
      conversationId,
      text: 'رسید تیار ہے',
      version: (await getConversation(conversationId)).version,
    },
    ali
  );
const newInbox = async (name: string, state: string) =>
  (await createInbox({ name, state }, ali))._id as string;
const ids = (page: { data: Array<{ _id?: string }> }) =>
  page.data.map(conversation => conversation._id);

describe('inboxes', () => {
  it('list exactly the conversations in their state, longest waiting first', async () => {
    const pending = await newInbox('Accounts', 'pending-response');
    const available = await newInbox('Front Desk', 'response-available');
    const inbox = async (inboxId: string, filter = {}) =>
      ids(await searchInboxConversations({ inboxId, ...filter }));
    const [first, second] = await call([donations, complaints]);
    // Activity doesn't change the order.
    await addNote(first._id, 'Looking into it', ali);
    expect(await inbox(pending)).toEqual([first._id, second._id]);
    expect(await inbox(pending, { issueCategoryIds: [complaints] })).toEqual([second._id]);
    expect(await inbox(pending, { pageSize: '1', pageIndex: '1' })).toEqual([second._id]);
    await respond(first._id);
    expect([await inbox(pending), await inbox(available)]).toEqual([[second._id], [first._id]]);

    // Changing its state, or deleting it, only changes what is listed.
    await updateInbox(available, { name: 'Front Desk', state: 'pending-followup' }, ali);
    expect(await inbox(available)).toEqual([]);
    await removeInbox(pending, ali);
    expect((await searchConversations({})).totalResults).toBe(2);
  });

  it('list followups by their date', async () => {
    const inboxId = await newInbox('Followups', 'pending-followup');
    const conversations = await call([donations, complaints]);
    for (const [index, { _id }] of conversations.entries()) {
      await setFollowUpRequired(
        { conversationId: _id, after: { count: 9 - index, unit: 'day' } },
        ali
      );
      const { version } = await respond(_id);
      await deliverResponse({ conversationId: _id, version }, ali);
    }
    expect(ids(await searchInboxConversations({ inboxId }))).toEqual([
      conversations[1]._id,
      conversations[0]._id,
    ]);
    const followUpTo = String(Date.now() + 8.5 * 24 * 60 * 60 * 1000);
    expect(ids(await searchConversations({ followUpTo }))).toEqual([conversations[1]._id]);
  });

  it('are one for each state, also when two are added at the same moment', async () => {
    const results = await Promise.allSettled([
      newInbox('A', 'pending-response'),
      newInbox('B', 'pending-response'),
    ]);
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    const other = await newInbox('C', 'response-available');
    await expect(updateInbox(other, { name: 'C', state: 'pending-response' }, ali)).rejects.toThrow(
      /already the inbox for Pending Response/
    );
    // Its own state is no obstacle.
    await updateInbox(other, { name: 'D', state: 'response-available' }, ali);
    for (const state of ['closed', 'nope']) {
      await expect(newInbox('E', state)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    expect(await listInboxes()).toHaveLength(2);
  });
});

describe('all conversations', () => {
  it('are listed latest activity first, and found by state and dates', async () => {
    const [first, second] = await call([donations, complaints]);
    await addNote(first._id, 'x', ali);
    expect(ids(await searchConversations({}))).toEqual([first._id, second._id]);
    await closeConversation({ conversationId: second._id }, byAli);
    expect(ids(await searchConversations({ states: ['closed', 'pending-followup'] }))).toEqual([
      second._id,
    ]);
    const before = String(Date.now() - 60_000);
    const after = String(Date.now() + 60_000);
    expect(ids(await searchConversations({ closedFrom: before, closedTo: after }))).toEqual([
      second._id,
    ]);
    expect(ids(await searchConversations({ startedFrom: after }))).toEqual([]);
  });

  it('are found by number, name, phone, CNIC and Urdu text, also of a response', async () => {
    const omar = await createCustomer(
      { name: 'Omar', mobileNumber: '03001112223', cnicNumber: '3520212345671' },
      ali
    );
    const [conversation] = await call([donations], {
      customerId: omar._id,
      text: 'مجھے عطیہ دینا ہے',
    });
    await respond(conversation._id);
    await call([donations], { customerId: await person('0300 7654321', 'Hamza') });
    for (const searchText of [
      conversation.conversationNumber,
      'omar',
      '0300-111',
      '92300111',
      '35202-1234',
      '3520212',
      'عطیہ',
      'رسید',
    ]) {
      expect(ids(await searchConversations({ searchText })), searchText).toEqual([
        conversation._id,
      ]);
    }
    expect(ids(await searchConversations({ searchText: '.*' }))).toEqual([]);
  });
});
