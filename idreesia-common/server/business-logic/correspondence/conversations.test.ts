import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';

import {
  addNotes,
  addResponse,
  changeResponse,
  closeConversation,
  completeFollowUp,
  createCorrespondenceIndexes,
  createPerson,
  createIssueCategory,
  deliverResponse,
  findPeople,
  getConversation,
  getTimeline,
  logCall,
  recordCallerFollowUp,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const byAli = { type: 'user' as const, user: ali };
const code = (value: string) => ({ extensions: { code: value } });

let donations: string;

/** The person with the number, added on first use. */
const person = async (mobileNumber = '0300 1234567', name = 'Bilal') =>
  ((await findPeople({ mobileNumber }))[0] ?? (await createPerson({ mobileNumber, name }, ali)))
    ._id;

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

const start = async () => call();

const kinds = async (conversationId: string) =>
  (await getTimeline(conversationId)).map(entry => entry.actionType ?? entry.direction);

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))._id as string;
});

const day = 24 * 60 * 60 * 1000;
const daysFromNow = (date?: Date) => Math.round((Number(date) - Date.now()) / day);
const act = async (conversationId: string, englishNote?: string) => ({
  conversationId,
  englishNote,
  version: (await getConversation(conversationId)).version,
});
const respond = async (_id: string, followUpAfter?: { count: number; unit: string }) =>
  addResponse({ ...(await act(_id)), englishText: 'Yes', followUpAfter }, ali);
/** A conversation whose response was delivered, with a followup in a week. */
const pendingFollowUp = async () => {
  const { _id } = await start();
  await respond(_id, { count: 1, unit: 'week' });
  return deliverResponse(await act(_id), ali);
};

describe('the timeline', () => {
  it('records every step with who did it', async () => {
    const { _id } = await start();
    await recordCallerFollowUp({ conversationId: _id, englishText: 'Any news?' }, ali);
    await closeConversation(await act(_id, 'Done'), { type: 'user', user: sara });
    const timeline = await getTimeline(_id);
    expect(timeline.map(entry => entry.sequence)).toEqual([1, 2, 3, 4, 5]);
    expect(timeline.slice(2)).toMatchObject([
      { actionType: 'caller-followed-up', createdByName: 'Ali' },
      { direction: 'received', englishText: 'Any news?', createdByName: 'Ali' },
      {
        actionType: 'closed',
        englishNote: 'Done',
        fromState: 'pending-response',
        toState: 'closed',
        createdByName: 'Sara',
      },
    ]);
  });

  it('keeps a note in both languages apart', async () => {
    const { _id } = await start();
    await addNotes({ conversationId: _id, urduNote: ' فون بند تھا ', englishNote: 'Phone was off' }, sara);
    await addNotes({ conversationId: _id, urduNote: 'ٹھیک', englishNote: '' }, sara);
    const [both, urdu] = (await getTimeline(_id)).slice(-2);
    expect(both).toMatchObject({ urduNote: 'فون بند تھا', englishNote: 'Phone was off' });
    expect(urdu).toMatchObject({ urduNote: 'ٹھیک' });
    expect(urdu).not.toHaveProperty('englishNote');
    await expect(
      addNotes({ conversationId: _id, urduNote: 'a'.repeat(2001) }, sara)
    ).rejects.toThrow(/Urdu note is too long/);
  });

  it('takes notes in any state but closed, which stays the same', async () => {
    const { _id } = await start();
    const add = (englishNote: string) => addNotes({ conversationId: _id, englishNote }, sara);
    await expect(add(' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));
    expect(await add('Checked the records')).toMatchObject({ state: 'pending-response' });
    expect((await getTimeline(_id)).at(-1)).toMatchObject({
      actionType: 'notes-added',
      englishNote: 'Checked the records',
      createdByName: 'Sara',
    });
    await respond(_id);
    expect(await add('Phone was off')).toMatchObject({ state: 'response-available' });
    await closeConversation(await act(_id), byAli);
    await expect(add('Late')).rejects.toMatchObject(code('CONFLICT'));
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
      ['a', 'b', 'c'].map(text => recordCallerFollowUp({ conversationId: _id, englishText: text }, ali))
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
      { actionType: 'response-added', englishText: 'Yes' },
      { actionType: 'response-delivered', englishNote: 'By phone', toState: 'closed' },
    ]);
  });

  it('needs a text', async () => {
    const { _id, version } = await start();
    await expect(
      addResponse({ conversationId: _id, urduText: '', englishText: ' ', version }, ali)
    ).rejects.toMatchObject(code('BAD_USER_INPUT'));
  });
});

describe('changing a response', () => {
  const change = async (
    _id: string,
    text: string,
    followUpAfter?: { count: number; unit: string }
  ) => changeResponse({ ...(await act(_id)), englishText: text, followUpAfter }, sara);

  it('replaces it until it is delivered, and keeps the earlier one on the timeline', async () => {
    const { _id } = await start();
    const { stateSince } = await respond(_id, { count: 1, unit: 'week' });
    expect(await change(_id, 'No', { count: 2, unit: 'day' })).toMatchObject({
      state: 'response-available',
      stateSince,
      followUpAfter: { count: 2, unit: 'day' },
    });
    expect((await change(_id, 'No')).followUpAfter).toBeUndefined();
    expect((await getTimeline(_id)).slice(-3)).toMatchObject([
      { actionType: 'response-added', englishText: 'Yes', createdByName: 'Ali' },
      { actionType: 'response-changed', englishText: 'No', followUpAfter: { count: 2, unit: 'day' } },
      { actionType: 'response-changed', englishText: 'No', createdByName: 'Sara' },
    ]);
    // The followup was dropped, so delivering it closes the conversation.
    expect((await deliverResponse(await act(_id), ali)).state).toBe('closed');
    await expect(change(_id, 'Maybe')).rejects.toMatchObject(code('CONFLICT'));
  });

  it('is refused before there is one, and once it was delivered', async () => {
    await expect(change((await start())._id, 'No')).rejects.toMatchObject(code('CONFLICT'));
    await expect(change((await pendingFollowUp())._id, 'No')).rejects.toMatchObject(
      code('CONFLICT')
    );
  });

  it('needs a text and a change', async () => {
    const { _id } = await start();
    await respond(_id, { count: 1, unit: 'week' });
    await expect(change(_id, ' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));
    await expect(change(_id, 'Yes', { count: 1, unit: 'week' })).rejects.toThrow(/Nothing/);
  });

  it('keeps both languages apart, and can drop one', async () => {
    const { _id } = await start();
    await addResponse({ ...(await act(_id)), urduText: 'ہاں', englishText: 'Yes' }, ali);
    await changeResponse({ ...(await act(_id)), urduText: 'ہاں', englishText: '' }, ali);
    await expect(
      changeResponse({ ...(await act(_id)), urduText: 'ہاں' }, ali)
    ).rejects.toThrow(/Nothing/);
    const [added, changed] = (await getTimeline(_id)).slice(-2);
    expect(added).toMatchObject({ urduText: 'ہاں', englishText: 'Yes' });
    expect(changed).toMatchObject({ urduText: 'ہاں' });
    expect(changed).not.toHaveProperty('englishText');
  });

  it('stops a delivery by someone who saw the earlier response', async () => {
    const { _id } = await start();
    await respond(_id);
    const seen = await act(_id);
    await change(_id, 'No');
    await expect(deliverResponse(seen, ali)).rejects.toMatchObject(code('CONFLICT'));
  });
});

describe('a required followup', () => {
  it.each([
    ['day', 3, 3, 3],
    ['week', 2, 14, 14],
    ['month', 1, 28, 31],
  ])('is due from the day of delivery, in %ss', async (unit, count, min, max) => {
    const { _id } = await start();
    expect((await respond(_id, { count, unit })).followUpDate).toBeUndefined();
    expect((await getTimeline(_id)).at(-1)).toMatchObject({
      actionType: 'response-added',
      followUpAfter: { count, unit },
    });
    const conversation = await deliverResponse(await act(_id), ali);
    expect(conversation.state).toBe('pending-followup');
    expect(daysFromNow(conversation.followUpDate)).toBeGreaterThanOrEqual(min);
    expect(daysFromNow(conversation.followUpDate)).toBeLessThanOrEqual(max);
    // It was for this response only.
    expect(conversation.followUpAfter).toBeUndefined();
  });

  it('needs a whole number of days, weeks or months, and goes when it is closed', async () => {
    const { _id } = await start();
    for (const after of [
      { count: 0, unit: 'day' },
      { count: 1.5, unit: 'day' },
      { count: 1, unit: 'year' },
    ]) {
      await expect(respond(_id, after)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    await respond(_id, { count: 1, unit: 'day' });
    expect((await closeConversation(await act(_id), byAli)).followUpAfter).toBeUndefined();
  });

  it('ends with another followup, any number of times, or with closing', async () => {
    const { _id } = await pendingFollowUp();
    for (const days of [10, 20]) {
      const conversation = await completeFollowUp(
        { ...(await act(_id, 'Not yet')), followUpAfter: { count: days, unit: 'day' } },
        ali
      );
      expect(conversation.state).toBe('pending-followup');
      expect(daysFromNow(conversation.followUpDate)).toBe(days);
    }
    const closed = await completeFollowUp(await act(_id, 'All is well'), ali);
    expect(closed.state).toBe('closed');
    expect(closed.followUpDate).toBeUndefined();
    expect((await getTimeline(_id)).slice(-2)).toMatchObject([
      { actionType: 'follow-up-done', englishNote: 'Not yet', followUpDate: expect.any(Date) },
      { actionType: 'follow-up-done', englishNote: 'All is well', toState: 'closed' },
    ]);
  });

  it('needs a whole number of days, weeks or months, but no notes', async () => {
    const { _id } = await pendingFollowUp();
    for (const followUpAfter of [
      { count: 0, unit: 'day' },
      { count: 1, unit: 'year' },
    ]) {
      await expect(
        completeFollowUp({ ...(await act(_id)), followUpAfter }, ali)
      ).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    expect((await completeFollowUp(await act(_id), ali)).state).toBe('closed');
    const [entry] = (await getTimeline(_id)).slice(-1);
    expect(entry).toMatchObject({ actionType: 'follow-up-done' });
    expect(entry).not.toHaveProperty('englishNote');
  });
});

describe('when the caller follows up', () => {
  it('keeps what the caller said in each language, and leaves out an empty one', async () => {
    const { _id } = await start();
    const say = async (urduText: string, englishText: string) => {
      await recordCallerFollowUp({ conversationId: _id, urduText, englishText }, ali);
      return (await getTimeline(_id)).at(-1);
    };
    expect(await say('**سلام**', ' Hello ')).toMatchObject({
      direction: 'received',
      urduText: '**سلام**',
      englishText: 'Hello',
    });
    expect(await say('سلام', ' ')).not.toHaveProperty('englishText');
    expect(await say('', ' ')).toMatchObject({ actionType: 'caller-followed-up' });
    await expect(say('', 'a'.repeat(10_001))).rejects.toThrow(/English message/);
  });

  it('a pending followup waits for a response, and a closed one is refused', async () => {
    const { _id } = await pendingFollowUp();
    const conversation = await recordCallerFollowUp(
      { conversationId: _id, englishText: 'One more thing' },
      ali
    );
    expect(conversation).toMatchObject({
      state: 'pending-response',
      callerFollowedUpAt: expect.any(Date),
    });
    expect(conversation.followUpDate).toBeUndefined();
    await closeConversation(await act(_id), byAli);
    await expect(recordCallerFollowUp({ conversationId: _id }, ali)).rejects.toThrow(
      /has been closed/
    );
    expect((await kinds(_id)).slice(-3)).toEqual(['caller-followed-up', 'received', 'closed']);
    // Another call is another conversation.
    expect((await call())._id).not.toBe(_id);
    expect((await getConversation(_id)).state).toBe('closed');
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
    await expect(completeFollowUp(await act(_id, 'x'), ali)).rejects.toMatchObject(conflict);
    await respond(_id);
    await expect(respond(_id)).rejects.toMatchObject(conflict);
    await closeConversation(await act(_id), byAli);
    await expect(respond(_id)).rejects.toThrow(/has been closed/);
    await expect(closeConversation(await act(_id), byAli)).rejects.toMatchObject(conflict);
  });

  it('refuses an action on a conversation that changed since it was opened', async () => {
    const { _id, version } = await start();
    await recordCallerFollowUp({ conversationId: _id, englishText: 'One more thing' }, ali);
    const conflict = code('CONFLICT');
    await expect(
      addResponse({ conversationId: _id, englishText: 'Yes', version }, ali)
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
