import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { correspondenceConversationCountsDataLoader } from 'meteor/idreesia-common/server/data-loaders/correspondence';

import {
  addResponse,
  closeConversation,
  createCorrespondenceIndexes,
  createPerson,
  createIssueCategory,
  deliverResponse,
  findPeople,
  getConversation,
  listPersonConversations,
  logCall,
  searchConversations,
  searchConversationsInState,
  recordCallerFollowUp,
  setRelationship,
} from './index';

const ali = { _id: 'ali' };
const byAli = { type: 'user' as const, user: ali };
const code = (value: string) => ({ extensions: { code: value } });

let donations: string;
let complaints: string;

/** The person with the number, added on first use. */
const person = async (mobileNumber = '0300 1234567', name = 'Bilal') =>
  (
    (await findPeople({ mobileNumber }))[0] ??
    (await createPerson({ mobileNumber, name }, ali))
  )._id;

/** A call from the person about their own issue. */
const call = async (
  issueCategoryIds = [donations],
  { personId, text = 'Salam' }: { personId?: string; text?: string } = {}
) => {
  const caller = personId ?? (await person());
  return logCall(
    { personWithIssueId: caller, personReportingId: caller, issueCategoryIds, englishText: text },
    ali
  );
};

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))._id as string;
  complaints = (await createIssueCategory({ name: 'Complaints', isActive: true }, ali))
    ._id as string;
});

const respond = async (conversationId: string, followUpAfter?: { count: number; unit: string }) =>
  addResponse(
    {
      conversationId,
      urduText: 'رسید تیار ہے',
      followUpAfter,
      version: (await getConversation(conversationId)).version,
    },
    ali
  );
const ids = (page: { data: Array<{ _id?: string }> }) =>
  page.data.map(conversation => conversation._id);

const inState = async (state: string, filter = {}) =>
  ids(await searchConversationsInState({ state, ...filter }));

describe('the conversations in a state', () => {
  it('are exactly those, longest waiting first', async () => {
    const first = await call([donations]);
    const second = await call([complaints]);
    // Activity doesn't change the order.
    await recordCallerFollowUp({ conversationId: first._id }, ali);
    expect(await inState('pending-response')).toEqual([first._id, second._id]);
    expect(await inState('pending-response', { issueCategoryIds: [complaints] })).toEqual([
      second._id,
    ]);
    expect(await inState('pending-response', { pageSize: '1', pageIndex: '1' })).toEqual([
      second._id,
    ]);
    await respond(first._id);
    expect(await inState('pending-response')).toEqual([second._id]);
    expect(await inState('response-available')).toEqual([first._id]);
    expect(await inState('information-requested')).toEqual([]);
    await expect(inState('nope')).rejects.toMatchObject(code('BAD_USER_INPUT'));
  });

  it('are found by number, name, phone and CNIC, but not by text', async () => {
    const omar = await createPerson(
      { name: 'Omar', mobileNumber: '03001112223', cnicNumber: '3520212345671' },
      ali
    );
    const conversation = await call([donations], { personId: omar._id, text: 'Receipt' });
    await call([donations], { personId: await person('0300 7654321', 'Hamza') });
    for (const searchText of [
      conversation.conversationNumber,
      'omar',
      '0300-111',
      '35202-1234',
    ]) {
      expect(await inState('pending-response', { searchText }), searchText).toEqual([
        conversation._id,
      ]);
    }
  });

  it('are listed by followup date when waiting for one', async () => {
    const conversations = [await call([donations]), await call([complaints])];
    for (const [index, { _id }] of conversations.entries()) {
      const { version } = await respond(_id, { count: 9 - index, unit: 'day' });
      await deliverResponse({ conversationId: _id, version }, ali);
    }
    expect(await inState('pending-followup')).toEqual([conversations[1]._id, conversations[0]._id]);
    const followUpTo = String(Date.now() + 8.5 * 24 * 60 * 60 * 1000);
    expect(await inState('pending-followup', { followUpTo })).toEqual([conversations[1]._id]);
  });

  it('are listed latest first when closed', async () => {
    const first = await call([donations]);
    const second = await call([complaints]);
    await closeConversation({ conversationId: first._id }, byAli);
    await new Promise(resolve => {
      setTimeout(resolve, 5);
    });
    await closeConversation({ conversationId: second._id }, byAli);
    expect(await inState('closed')).toEqual([second._id, first._id]);
  });
});

describe('all conversations', () => {
  it('are listed latest activity first, and found by state and dates', async () => {
    const first = await call([donations]);
    const second = await call([complaints]);
    await recordCallerFollowUp({ conversationId: first._id }, ali);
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

  it('are found by number, name, phone and CNIC, but not by what was said', async () => {
    const omar = await createPerson(
      { name: 'Omar', mobileNumber: '03001112223', cnicNumber: '3520212345671' },
      ali
    );
    const conversation = await call([donations], {
      personId: omar._id,
      text: '**عطیہ**\nمجھے دینا ہے، form\\_12',
    });
    await respond(conversation._id);
    await call([donations], { personId: await person('0300 7654321', 'Hamza') });
    for (const searchText of [
      conversation.conversationNumber,
      'omar',
      '0300-111',
      '92300111',
      '35202-1234',
      '3520212',
    ]) {
      expect(ids(await searchConversations({ searchText })), searchText).toEqual([
        conversation._id,
      ]);
    }
    for (const searchText of ['عطیہ', 'رسید', 'form_12', '.*']) {
      expect(ids(await searchConversations({ searchText })), searchText).toEqual([]);
    }
  });

  it('are found by any of their issue categories, and by either person', async () => {
    const amina = await person('0300 7654321', 'Amina');
    const bilal = await person();
    await setRelationship(
      { personId: bilal, relatedPersonId: amina, relationship: 'child' },
      ali
    );
    const { _id } = await logCall(
      {
        personWithIssueId: amina,
        personReportingId: bilal,
        issueCategoryIds: [donations, complaints],
        englishText: 'x',
      },
      ali
    );
    for (const filter of [
      { issueCategoryIds: [donations] },
      { issueCategoryIds: [complaints] },
      { searchText: 'amina' },
      { searchText: 'bilal' },
    ]) {
      expect(ids(await searchConversations(filter))).toEqual([_id]);
    }
  });
});

describe("a person's conversations", () => {
  it('are counted and listed in any state, latest activity first', async () => {
    const first = await call([donations]);
    const second = await call([complaints]);
    const other = await person('0300 7654321', 'Hamza');
    await call([donations], { personId: other });
    await closeConversation(
      { conversationId: second._id, version: (await getConversation(second._id)).version },
      byAli
    );
    await new Promise(resolve => {
      setTimeout(resolve, 5);
    });
    await recordCallerFollowUp({ conversationId: first._id }, ali);

    const personId = await person();
    expect((await listPersonConversations(personId)).map(item => item._id)).toEqual([
      first._id,
      second._id,
    ]);
    expect(
      await correspondenceConversationCountsDataLoader().loadMany([other, 'nobody', personId])
    ).toEqual([1, 0, 2]);
  });
});
