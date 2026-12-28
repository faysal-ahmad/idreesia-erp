import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  Users,
} from 'meteor/idreesia-common/server/collections/admin';
import {
  AuditLogs,
} from 'meteor/idreesia-common/server/collections/common';
import {
  CorrespondenceEntries,
} from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addMessage,
  addNote,
  addThreads,
  changeThreadCategory,
  closeThread,
  createCorrespondenceIndexes,
  createCustomer,
  createInbox,
  createIssueCategory,
  findCustomers,
  forwardThread,
  getConversation,
  getThread,
  getTimeline,
  listForwardTargets,
  listThreads,
  recordFollowUp,
  reopenThread,
  startConversation,
  updateInbox,
  updateIssueCategory,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };

let general: string;
let finance: string;
let donations: string;
let complaints: string;

/** The customer with the number, added on first use. */
const person = async (mobileNumber: string, name: string) =>
  ((await findCustomers({ mobileNumber }))[0] ??
    (await createCustomer({ mobileNumber, name }, ali)))._id as string;

const hello = { direction: 'received' as const, text: 'Assalam o alaikum' };

const start = async ({
  mobileNumber = '0300 1234567',
  customerName = 'Bilal',
  issueCategoryIds = [donations],
  message = hello,
  inboxId = general,
  ...overrides
}: Record<string, unknown> = {}) =>
  startConversation(
    {
      customerId: await person(mobileNumber as string, customerName as string),
      threads: (issueCategoryIds as string[]).map(issueCategoryId => ({
        issueCategoryId,
        inboxId: inboxId as string,
        message: message as typeof hello,
      })),
      ...overrides,
    },
    ali
  );

/** The first (or only) thread of a new conversation. */
const startThread = async (overrides?: Record<string, unknown>) =>
  (await listThreads((await start(overrides))._id))[0];

const byAli = { type: 'user' as const, user: ali };

const code = (value: string) => ({ extensions: { code: value } });

const kinds = async (threadId: string) =>
  (await getTimeline(threadId)).map(entry => entry.actionType ?? entry.direction);

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  const admin = { _id: 'admin' };
  general = (await createInbox({ name: 'General', isActive: true }, admin))._id as string;
  finance = (await createInbox({ name: 'Finance', isActive: true }, admin))._id as string;
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, admin))
    ._id as string;
  complaints = (await createIssueCategory({ name: 'Complaints', isActive: true }, admin))
    ._id as string;
});

describe('the timeline', () => {
  it('records every step with who did it', async () => {
    const { _id } = await startThread();
    const version = async () => (await getThread(_id)).version;
    await addMessage(_id, { direction: 'sent', text: 'Wa alaikum assalam' }, ali);
    await addNote(_id, 'Called as well', ali);
    await changeThreadCategory(
      { threadId: _id, issueCategoryId: complaints, version: await version() },
      ali
    );
    await forwardThread(
      { threadId: _id, inboxId: finance, note: 'For you', version: await version() },
      ali
    );
    await closeThread(
      { threadId: _id, note: 'Done', version: await version() },
      { type: 'user', user: sara }
    );

    const timeline = await getTimeline(_id);
    expect(timeline.map(entry => entry.sequence)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(timeline.slice(2)).toMatchObject([
      { direction: 'sent', createdByName: 'Ali' },
      { actionType: 'note-added', note: 'Called as well' },
      {
        actionType: 'category-changed',
        fromCategoryName: 'Donations',
        toCategoryName: 'Complaints',
      },
      {
        actionType: 'forwarded',
        fromInboxName: 'General',
        toInboxName: 'Finance',
        note: 'For you',
      },
      { actionType: 'closed', note: 'Done', createdByName: 'Sara' },
    ]);
    // Conversations don't write to the general audit log.
    expect(await AuditLogs.find({ entityId: _id }).countAsync()).toBe(0);
  });

  it('is separate for each thread', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const [donation, complaint] = await listThreads(_id);
    await addMessage(donation._id, { direction: 'sent', text: 'Hi' }, ali);
    expect(await kinds(donation._id)).toEqual(['started', 'received', 'sent']);
    expect(await kinds(complaint._id)).toEqual(['started', 'received']);
    // So work on one does not get in the way of the other.
    await forwardThread(
      { threadId: complaint._id, inboxId: finance, version: complaint.version },
      ali
    );
    expect((await getThread(donation._id)).inboxId).toBe(general);
  });

  it('keeps the names as they were when an inbox is renamed', async () => {
    const { _id, version } = await startThread();
    await forwardThread({ threadId: _id, inboxId: finance, version }, ali);
    await updateInbox(finance, { name: 'Accounts', isActive: true }, ali);
    expect((await getTimeline(_id)).at(-1)).toMatchObject({ toInboxName: 'Finance' });
  });

  it('does not save the change when its entry cannot be saved', async () => {
    const { _id, version } = await startThread();
    const insert = vi
      .spyOn(CorrespondenceEntries, 'insertAsync')
      .mockRejectedValue(new Error('disk full'));
    await expect(
      forwardThread({ threadId: _id, inboxId: finance, version }, ali)
    ).rejects.toThrow('disk full');
    insert.mockRestore();
    expect(await getThread(_id)).toMatchObject({ inboxId: general, version });
  });

  it('refuses a date in the future', async () => {
    const { _id } = await startThread();
    const messageDate = String(Date.now() + 3_600_000);
    await expect(
      addMessage(_id, { direction: 'sent', text: 'Hi', messageDate }, ali)
    ).rejects.toThrow(/future/);
  });

  it('never loses an entry to simultaneous changes', async () => {
    const { _id } = await startThread();
    const results = await Promise.allSettled([
      addMessage(_id, { direction: 'sent', text: 'A' }, ali),
      addMessage(_id, { direction: 'sent', text: 'B' }, sara),
    ]);
    const saved = results.filter(result => result.status === 'fulfilled').length;
    const timeline = await getTimeline(_id);
    expect(timeline).toHaveLength(2 + saved);
    expect((await getThread(_id)).version).toBe(timeline.length);
  });
});

describe('closing', () => {
  it('leaves the other threads active, and closes the conversation with the last', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const [donation, complaint] = await listThreads(_id);
    await closeThread({ threadId: donation._id }, byAli);
    expect((await getThread(complaint._id)).status).toBe('active');
    expect((await getConversation(_id)).status).toBe('active');
    await closeThread({ threadId: complaint._id }, byAli);
    const conversation = await getConversation(_id);
    expect(conversation.status).toBe('closed');
    expect(conversation.closedAt).toBeInstanceOf(Date);
  });

  it('closes the conversation when the last two are closed at the same moment', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const threads = await listThreads(_id);
    await Promise.all(threads.map(thread => closeThread({ threadId: thread._id }, byAli)));
    expect((await getConversation(_id)).status).toBe('closed');
  });

  it('can be done by the system', async () => {
    const { _id } = await startThread();
    await closeThread({ threadId: _id }, { type: 'system' });
    expect(await getThread(_id)).toMatchObject({ status: 'closed', closedAt: expect.any(Date) });
    const last = (await getTimeline(_id)).at(-1);
    expect(last).toMatchObject({ actionType: 'closed', actorType: 'system' });
    expect(last?.createdBy).toBeUndefined();
  });

  it('leaves only the issue category changeable once all are closed', async () => {
    const { _id, conversationId } = await startThread();
    const { version } = await closeThread({ threadId: _id }, byAli);
    const target = { threadId: _id, version };
    for (const refused of [
      () => addMessage(_id, { direction: 'sent', text: 'Hi' }, ali),
      () => addNote(_id, 'Hi', ali),
      () => forwardThread({ ...target, inboxId: finance }, ali),
      () => closeThread(target, byAli),
      () => reopenThread(target, ali),
      () =>
        addThreads(
          {
            conversationId,
            threads: [{ issueCategoryId: complaints, inboxId: general, message: hello }],
          },
          ali
        ),
    ]) {
      await expect(refused()).rejects.toMatchObject(code('CONFLICT'));
    }
    await changeThreadCategory({ ...target, issueCategoryId: complaints }, ali);
    expect(await kinds(_id)).toEqual(['started', 'received', 'closed', 'category-changed']);
  });
});

describe('reopening', () => {
  it('continues a closed thread while the conversation is active', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const [{ _id: threadId, version: before }] = await listThreads(_id);
    await expect(reopenThread({ threadId, version: before }, ali)).rejects.toThrow(
      /already active/
    );
    const { version } = await closeThread({ threadId }, byAli);
    const reopened = await reopenThread({ threadId, note: 'Called again', version }, sara);
    expect(reopened).toMatchObject({ status: 'active', inboxId: general });
    expect(reopened.closedAt).toBeUndefined();
    await addMessage(threadId, { direction: 'received', text: 'Hi' }, ali);
    expect(await kinds(threadId)).toEqual([
      'started',
      'received',
      'closed',
      'reopened',
      'received',
    ]);
  });
});

describe('a follow-up by the caller', () => {
  it('is recorded with or without a message', async () => {
    const { _id } = await startThread();
    await recordFollowUp({ threadId: _id, text: ' ' }, sara);
    await recordFollowUp({ threadId: _id, text: 'Any news?' }, sara);
    expect(await kinds(_id)).toEqual([
      'started',
      'received',
      'followed-up',
      'followed-up',
      'received',
    ]);
    expect((await getTimeline(_id)).at(-1)).toMatchObject({
      text: 'Any news?',
      createdByName: 'Sara',
    });
  });

  it('reopens a closed thread, but not a closed conversation', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const [donation, complaint] = await listThreads(_id);
    await closeThread({ threadId: donation._id }, byAli);
    const thread = await recordFollowUp({ threadId: donation._id, text: 'Not solved' }, sara);
    expect(thread).toMatchObject({ status: 'active', inboxId: general });
    expect(thread.closedAt).toBeUndefined();
    expect((await kinds(donation._id)).slice(2)).toEqual([
      'closed',
      'followed-up',
      'reopened',
      'received',
    ]);
    await closeThread({ threadId: donation._id }, byAli);
    await closeThread({ threadId: complaint._id }, byAli);
    await expect(recordFollowUp({ threadId: donation._id }, sara)).rejects.toMatchObject(
      code('CONFLICT')
    );
  });
});

describe('adding issue categories', () => {
  const add = async (conversationId: string, issueCategoryId: string, answers?: string[][]) =>
    addThreads(
      {
        conversationId,
        threads: [{ issueCategoryId, inboxId: finance, message: hello }],
        questionnaireAnswers: answers?.map(([questionnaireId, text]) => ({
          questionnaireId,
          text,
        })),
      },
      ali
    );

  it('adds a thread, in the inbox given', async () => {
    const { _id } = await start();
    await add(_id, complaints);
    expect(await listThreads(_id)).toMatchObject([
      { issueCategoryId: donations, inboxId: general },
      { issueCategoryId: complaints, inboxId: finance },
    ]);
  });

  it('refuses one the conversation has, also when closed or at the same moment', async () => {
    const { _id } = await start();
    await expect(add(_id, donations)).rejects.toThrow(/already has Donations\.$/);
    const results = await Promise.allSettled([add(_id, complaints), add(_id, complaints)]);
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    await closeThread({ threadId: (await listThreads(_id))[0]._id }, byAli);
    await expect(add(_id, donations)).rejects.toThrow(/Reopen it instead/);
    expect(await listThreads(_id)).toHaveLength(2);
  });

  it('never adds to a conversation that is closed at the same moment', async () => {
    const { _id, conversationId } = await startThread();
    const [closed, added] = await Promise.allSettled([
      closeThread({ threadId: _id }, byAli),
      add(conversationId, complaints),
    ]);
    expect(closed.status).toBe('fulfilled');
    expect((await getConversation(conversationId)).status).toBe(
      added.status === 'fulfilled' ? 'active' : 'closed'
    );
  });

  it('keeps the latest answers to each questionnaire', async () => {
    const { _id } = await start({
      questionnaireAnswers: [
        { questionnaireId: 'contact', text: 'Phone?\n0300' },
        { questionnaireId: 'card', text: 'Which?\nGold' },
        { questionnaireId: 'empty', text: ' ' },
      ],
    });
    const conversation = await add(_id, complaints, [['contact', 'Phone?\n0321']]);
    expect(conversation.questionnaireAnswers).toEqual([
      { questionnaireId: 'card', text: 'Which?\nGold' },
      { questionnaireId: 'contact', text: 'Phone?\n0321' },
    ]);
  });
});

describe('forwarding', () => {
  it('refuses the same, an inactive and a missing inbox', async () => {
    const { _id, version } = await startThread();
    const to = (inboxId: string) => forwardThread({ threadId: _id, inboxId, version }, ali);
    await expect(to(general)).rejects.toThrow(/already in that inbox/);
    await expect(to('gone')).rejects.toMatchObject(code('NOT_FOUND'));
    await updateInbox(finance, { name: 'Finance', isActive: false }, ali);
    await expect(to(finance)).rejects.toThrow(/Finance is inactive/);
    expect(await listForwardTargets(_id)).toEqual([]);
  });

  it('fails when the thread changed since it was opened', async () => {
    const { _id, version } = await startThread();
    await addMessage(_id, { direction: 'received', text: 'One more thing' }, ali);
    await expect(
      forwardThread({ threadId: _id, inboxId: finance, version }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
    await expect(closeThread({ threadId: _id, version }, byAli)).rejects.toMatchObject(
      code('CONFLICT')
    );
  });
});

describe('changing the issue category', () => {
  it('refuses an inactive one and one the conversation has', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const [{ _id: threadId, version }] = await listThreads(_id);
    const to = (issueCategoryId: string) =>
      changeThreadCategory({ threadId, issueCategoryId, version }, ali);
    await expect(to(complaints)).rejects.toThrow(/already has Complaints/);
    const cards = (await createIssueCategory({ name: 'Cards', isActive: false }, ali))
      ._id as string;
    await expect(to(cards)).rejects.toThrow(/Cards is inactive/);
    // Keeping it is not a change, so nothing is recorded.
    await to(donations);
    expect(await kinds(threadId)).toEqual(['started', 'received']);
    // From one that was made inactive since.
    await updateIssueCategory(donations, { name: 'Donations', isActive: false }, ali);
    await updateIssueCategory(cards, { name: 'Cards', isActive: true }, ali);
    expect(await to(cards)).toMatchObject({ issueCategoryId: cards });
  });
});
