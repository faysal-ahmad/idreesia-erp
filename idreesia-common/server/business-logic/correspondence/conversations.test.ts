import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';

import {
  addMessage,
  addNote,
  addResponse,
  changeConversationCategory,
  closeConversation,
  completeFollowUp,
  createCorrespondenceIndexes,
  createCustomer,
  createIssueCategory,
  deliverResponse,
  findCustomers,
  getConversation,
  getTimeline,
  logCall,
  recordCallerFollowUp,
  reopenConversation,
  returnResponse,
  setFollowUpRequired,
  updateIssueCategory,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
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

const day = 24 * 60 * 60 * 1000;
const daysFromNow = (date?: Date) => Math.round((Number(date) - Date.now()) / day);
const act = async (conversationId: string, note?: string) => ({
  conversationId,
  note,
  version: (await getConversation(conversationId)).version,
});
const respond = async (_id: string) => addResponse({ ...(await act(_id)), text: 'Yes' }, ali);
/** A conversation whose response was delivered, with a followup in a week. */
const pendingFollowUp = async () => {
  const { _id } = await start();
  await setFollowUpRequired({ conversationId: _id, after: { count: 1, unit: 'week' } }, ali);
  await respond(_id);
  return deliverResponse(await act(_id), ali);
};

describe('the timeline', () => {
  it('records every step with who did it', async () => {
    const { _id } = await start();
    await addMessage(_id, { direction: 'sent', text: 'Wa alaikum assalam' }, ali);
    await addNote(_id, 'Called as well', ali);
    await changeConversationCategory({ ...(await act(_id)), issueCategoryId: complaints }, ali);
    await closeConversation(await act(_id, 'Done'), { type: 'user', user: sara });
    const timeline = await getTimeline(_id);
    expect(timeline.map(entry => entry.sequence)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(timeline.slice(2)).toMatchObject([
      { direction: 'sent', createdByName: 'Ali' },
      { actionType: 'note-added', note: 'Called as well' },
      {
        actionType: 'category-changed',
        fromCategoryName: 'Donations',
        toCategoryName: 'Complaints',
      },
      {
        actionType: 'closed',
        note: 'Done',
        fromState: 'pending-response',
        toState: 'closed',
        createdByName: 'Sara',
      },
    ]);
  });

  it('names the system for what no user did', async () => {
    const { _id } = await start();
    await closeConversation({ conversationId: _id }, { type: 'system' });
    const entry = (await getTimeline(_id)).at(-1);
    expect(entry).toMatchObject({ actionType: 'closed', actorType: 'system' });
    expect(entry?.createdBy).toBeUndefined();
  });

  it('stays in order when several people add at the same moment', async () => {
    const { _id } = await start();
    await Promise.allSettled(
      ['a', 'b', 'c'].map(text => addMessage(_id, { direction: 'received', text }, ali))
    );
    const timeline = await getTimeline(_id);
    expect(timeline.map(entry => entry.sequence)).toEqual(timeline.map((_e, index) => index + 1));
    expect((await getConversation(_id)).version).toBe(timeline.length);
  });
});

describe('a response', () => {
  it('closes the conversation when it is delivered', async () => {
    const { _id } = await start();
    expect(await respond(_id)).toMatchObject({ state: 'response-available' });
    const conversation = await deliverResponse(await act(_id, 'By phone'), sara);
    expect(conversation).toMatchObject({ state: 'closed', closedAt: expect.any(Date) });
    expect((await getTimeline(_id)).slice(-2)).toMatchObject([
      { actionType: 'response-added', text: 'Yes' },
      { actionType: 'response-delivered', note: 'By phone', toState: 'closed' },
    ]);
  });

  it('can be sent back to be changed, with a reason', async () => {
    const { _id } = await start();
    await respond(_id);
    await expect(returnResponse(await act(_id, ' '), ali)).rejects.toMatchObject(
      code('BAD_USER_INPUT')
    );
    expect(await returnResponse(await act(_id, 'Which card?'), ali)).toMatchObject({
      state: 'pending-response',
    });
  });

  it('needs a text or a file', async () => {
    const { _id, version } = await start();
    await expect(
      addResponse({ conversationId: _id, text: ' ', version }, ali)
    ).rejects.toMatchObject(code('BAD_USER_INPUT'));
  });
});

describe('a required followup', () => {
  it.each([
    ['day', 3, 3, 3],
    ['week', 2, 14, 14],
    ['month', 1, 28, 31],
  ])('is due from the day of delivery, in %ss', async (unit, count, min, max) => {
    const { _id } = await start();
    const { followUpDate } = await setFollowUpRequired(
      { conversationId: _id, after: { count, unit } },
      ali
    );
    expect(followUpDate).toBeUndefined();
    await respond(_id);
    const conversation = await deliverResponse(await act(_id), ali);
    expect(conversation.state).toBe('pending-followup');
    expect(daysFromNow(conversation.followUpDate)).toBeGreaterThanOrEqual(min);
    expect(daysFromNow(conversation.followUpDate)).toBeLessThanOrEqual(max);
    // It was for this response only.
    expect(conversation.followUpAfter).toBeUndefined();
  });

  it('can be changed and removed until the response is delivered', async () => {
    const { _id } = await start();
    const set = (after: { count: number; unit: string } | null) =>
      setFollowUpRequired({ conversationId: _id, after }, ali);
    await set({ count: 1, unit: 'day' });
    await set({ count: 1, unit: 'day' });
    await respond(_id);
    await set({ count: 2, unit: 'day' });
    expect((await set(null)).followUpAfter).toBeUndefined();
    // Setting the same again is not a change.
    expect((await kinds(_id)).filter(kind => kind?.startsWith('follow-up'))).toEqual([
      'follow-up-set',
      'follow-up-set',
      'follow-up-removed',
    ]);
    for (const after of [
      { count: 0, unit: 'day' },
      { count: 1.5, unit: 'day' },
      { count: 1, unit: 'year' },
    ]) {
      await expect(set(after)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    await deliverResponse(await act(_id), ali);
    await expect(set({ count: 1, unit: 'day' })).rejects.toMatchObject(code('CONFLICT'));
  });

  it('ends with another date, any number of times, or with closing', async () => {
    const { _id } = await pendingFollowUp();
    for (const days of [10, 20]) {
      const nextDate = String(Date.now() + days * day);
      const conversation = await completeFollowUp(
        { ...(await act(_id, 'Not yet')), nextDate },
        ali
      );
      expect(conversation.state).toBe('pending-followup');
      expect(daysFromNow(conversation.followUpDate)).toBe(days);
    }
    const closed = await completeFollowUp(await act(_id, 'All is well'), ali);
    expect(closed.state).toBe('closed');
    expect(closed.followUpDate).toBeUndefined();
    expect((await getTimeline(_id)).slice(-2)).toMatchObject([
      { actionType: 'follow-up-done', note: 'Not yet', followUpDate: expect.any(Date) },
      { actionType: 'follow-up-done', note: 'All is well', toState: 'closed' },
    ]);
  });

  it('needs notes and a date in the future', async () => {
    const { _id } = await pendingFollowUp();
    await expect(completeFollowUp(await act(_id), ali)).rejects.toThrow(/followup notes/);
    await expect(
      completeFollowUp({ ...(await act(_id, 'x')), nextDate: String(Date.now() - day) }, ali)
    ).rejects.toThrow(/in the future/);
  });
});

describe('when the caller follows up', () => {
  it('a closed conversation and a pending followup wait for a response', async () => {
    const { _id } = await pendingFollowUp();
    const conversation = await recordCallerFollowUp(
      { conversationId: _id, text: 'One more thing' },
      ali
    );
    expect(conversation).toMatchObject({
      state: 'pending-response',
      callerFollowedUpAt: expect.any(Date),
    });
    expect(conversation.followUpDate).toBeUndefined();
    await closeConversation(await act(_id), byAli);
    expect(await recordCallerFollowUp({ conversationId: _id }, ali)).toMatchObject({
      state: 'pending-response',
    });
    expect((await kinds(_id)).slice(-5)).toEqual([
      'caller-followed-up',
      'received',
      'closed',
      'caller-followed-up',
      'reopened',
    ]);
  });

  it('any other stays as it is, marked until its state changes', async () => {
    const { _id } = await start();
    const before = await respond(_id);
    const conversation = await recordCallerFollowUp({ conversationId: _id }, ali);
    expect(conversation).toMatchObject({
      state: 'response-available',
      stateSince: before.stateSince,
      callerFollowedUpAt: expect.any(Date),
    });
    expect((await deliverResponse(await act(_id), ali)).callerFollowedUpAt).toBeUndefined();
  });
});

describe('what each state allows', () => {
  it('refuses actions of other states', async () => {
    const { _id } = await start();
    const conflict = code('CONFLICT');
    await expect(deliverResponse(await act(_id), ali)).rejects.toMatchObject(conflict);
    await expect(returnResponse(await act(_id, 'x'), ali)).rejects.toMatchObject(conflict);
    await expect(completeFollowUp(await act(_id, 'x'), ali)).rejects.toMatchObject(conflict);
    await expect(reopenConversation(await act(_id), ali)).rejects.toMatchObject(conflict);
    await respond(_id);
    await expect(respond(_id)).rejects.toMatchObject(conflict);
    await closeConversation(await act(_id), byAli);
    await expect(respond(_id)).rejects.toThrow(/has been closed/);
    await expect(closeConversation(await act(_id), byAli)).rejects.toMatchObject(conflict);
    await expect(addNote(_id, 'x', ali)).rejects.toMatchObject(conflict);
    await expect(addMessage(_id, { direction: 'received', text: 'x' }, ali)).rejects.toMatchObject(
      conflict
    );
    expect(await reopenConversation(await act(_id, 'By mistake'), ali)).toMatchObject({
      state: 'pending-response',
    });
  });

  it('refuses an action on a conversation that changed since it was opened', async () => {
    const { _id, version } = await start();
    await addMessage(_id, { direction: 'received', text: 'One more thing' }, ali);
    const conflict = code('CONFLICT');
    await expect(
      addResponse({ conversationId: _id, text: 'Yes', version }, ali)
    ).rejects.toMatchObject(conflict);
    await expect(closeConversation({ conversationId: _id, version }, byAli)).rejects.toMatchObject(
      conflict
    );
  });

  it('delivers a response once, also when two do it at the same moment', async () => {
    const { _id } = await start();
    await respond(_id);
    const input = await act(_id);
    const results = await Promise.allSettled([
      deliverResponse(input, ali),
      deliverResponse(input, sara),
    ]);
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected']);
  });
});

describe('changing the issue category', () => {
  it('refuses an inactive one and one the person has a conversation about', async () => {
    const [{ _id, version }, other] = await call([donations, complaints]);
    const to = (issueCategoryId: string) =>
      changeConversationCategory({ conversationId: _id, issueCategoryId, version }, ali);
    await expect(to(complaints)).rejects.toThrow(`about Complaints (${other.conversationNumber})`);
    const cards = (await createIssueCategory({ name: 'Cards', isActive: false }, ali))
      ._id as string;
    await expect(to(cards)).rejects.toThrow(/Cards is inactive/);
    // Keeping it is not a change, so nothing is recorded.
    await to(donations);
    expect(await kinds(_id)).toEqual(['started', 'received']);
    await updateIssueCategory(cards, { name: 'Cards', isActive: true }, ali);
    expect(await to(cards)).toMatchObject({ issueCategoryId: cards });
  });
});
