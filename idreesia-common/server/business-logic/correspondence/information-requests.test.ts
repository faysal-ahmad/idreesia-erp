import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';

import {
  activateQuestionnaireDraft,
  addMessage,
  closeThread,
  createCorrespondenceIndexes,
  createCustomer,
  createInbox,
  createIssueCategory,
  createQuestionnaire,
  declineInformationRequest,
  forwardThread,
  getConversation,
  getRequestedQuestionnaires,
  getThread,
  getTimeline,
  listForwardTargets,
  listQuestionnaireOptions,
  listThreads,
  provideInformation,
  recordFollowUp,
  requestInformation,
  saveQuestionnaireDraft,
  startConversation,
  updateInbox,
  updateQuestionnaire,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });

let accounts: string;
let frontDesk: string;
let other: string;
let contact: string;
let card: string;
let threadId: string;

const newInbox = async (name: string) =>
  (await createInbox({ name, isActive: true }, ali))._id as string;

const newQuestionnaire = async (name: string, question: string) => {
  const { _id, draftRevision } = await createQuestionnaire({ name, isActive: true }, ali);
  if (question) {
    const questions = [{ _id: `${name}-1`, text: question, type: 'text', isRequired: true }];
    const draft = await saveQuestionnaireDraft({ _id, questions, revision: draftRevision }, ali);
    await activateQuestionnaireDraft({ _id, revision: draft.draftRevision }, ali);
  }
  return _id;
};

const request = async (overrides: Record<string, unknown> = {}) => {
  const { version } = await getThread(threadId);
  return requestInformation(
    { threadId, questionnaireIds: [contact, card], inboxId: frontDesk, version, ...overrides },
    ali
  );
};

const requestId = async () => (await request()).informationRequest?._id as string;

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  accounts = await newInbox('Accounts');
  frontDesk = await newInbox('Front Desk');
  other = await newInbox('Other');
  contact = await newQuestionnaire('Contact', 'Best time to call?');
  card = await newQuestionnaire('Card', 'Which card?');
  const customer = await createCustomer({ name: 'Bilal', mobileNumber: '0300 1234567' }, ali);
  const category = await createIssueCategory({ name: 'Donations', isActive: true }, ali);
  const conversation = await startConversation(
    {
      customerId: customer._id as string,
      threads: [
        {
          issueCategoryId: category._id as string,
          inboxId: accounts,
          message: { direction: 'received', text: 'Hello' },
        },
      ],
      questionnaireAnswers: [
        { questionnaireId: contact, text: 'Best time to call?\nMorning' },
        { questionnaireId: 'earlier', text: 'Age?\n40' },
      ],
    },
    ali
  );
  threadId = (await listThreads(conversation._id))[0]._id;
});

describe('requesting information', () => {
  it('moves the thread to the other inbox with the request on it', async () => {
    const thread = await request({ note: 'Before Friday', questionnaireIds: [card, contact, card] });
    expect(thread).toMatchObject({
      inboxId: frontDesk,
      informationRequest: {
        questionnaires: [
          { _id: card, name: 'Card' },
          { _id: contact, name: 'Contact' },
        ],
        inboxId: accounts,
        note: 'Before Friday',
      },
    });
    expect((await getTimeline(threadId)).at(-1)).toMatchObject({
      actionType: 'information-requested',
      fromInboxName: 'Accounts',
      toInboxName: 'Front Desk',
      questionnaireNames: ['Card', 'Contact'],
      note: 'Before Friday',
      createdByName: 'Ali',
    });
    expect(await getRequestedQuestionnaires(threadId)).toMatchObject([
      { _id: card, questions: [{ text: 'Which card?' }] },
      { _id: contact, questions: [{ text: 'Best time to call?' }] },
    ]);
  });

  it('needs questionnaires that can be asked, and another active inbox', async () => {
    const empty = await newQuestionnaire('Empty', '');
    await updateQuestionnaire(card, { name: 'Card', isActive: false }, ali);
    expect(await listQuestionnaireOptions()).toEqual([{ _id: contact, name: 'Contact' }]);
    for (const questionnaireIds of [[], [empty], [card], ['gone']]) {
      await expect(request({ questionnaireIds })).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    const questionnaireIds = [contact];
    await expect(request({ questionnaireIds, inboxId: accounts })).rejects.toThrow(/already in/);
    await updateInbox(frontDesk, { name: 'Front Desk', isActive: false }, ali);
    await expect(request({ questionnaireIds })).rejects.toThrow(/Front Desk is inactive/);
    expect((await getThread(threadId)).inboxId).toBe(accounts);
  });

  it('is refused on a changed or closed thread, and while there is one', async () => {
    await expect(request({ version: 1 })).rejects.toMatchObject(code('CONFLICT'));
    await request();
    await expect(request({ inboxId: other })).rejects.toThrow(/already been requested/);
    await closeThread({ threadId }, { type: 'system' });
    await expect(request()).rejects.toThrow(/closed/);
  });
});

describe('providing the information', () => {
  it('posts the answers as one message and sends the thread back', async () => {
    const _id = await requestId();
    // While the questions are being asked. Doesn't get in the way.
    await recordFollowUp({ threadId, text: 'Any news?' }, ali);
    const thread = await provideInformation(
      {
        threadId,
        requestId: _id,
        answers: [
          { questionnaireId: contact, text: 'Best time to call?\nEvening' },
          { questionnaireId: card, text: 'Which card?\nGold' },
        ],
      },
      sara
    );
    expect(thread.inboxId).toBe(accounts);
    expect(thread.informationRequest).toBeUndefined();
    expect((await getTimeline(threadId)).slice(-2)).toMatchObject([
      {
        direction: 'received',
        text: 'Best time to call?\nEvening\n\nWhich card?\nGold',
        createdByName: 'Sara',
      },
      {
        actionType: 'information-provided',
        fromInboxName: 'Front Desk',
        toInboxName: 'Accounts',
        questionnaireNames: ['Contact', 'Card'],
      },
    ]);
    // The new answers replace the earlier ones.
    expect((await getConversation(thread.conversationId)).questionnaireAnswers).toEqual([
      { questionnaireId: 'earlier', text: 'Age?\n40' },
      { questionnaireId: contact, text: 'Best time to call?\nEvening' },
      { questionnaireId: card, text: 'Which card?\nGold' },
    ]);
    expect(await getRequestedQuestionnaires(threadId)).toEqual([]);
  });

  it('refuses answers that were not asked for, or none', async () => {
    const _id = await requestId();
    const provide = (answers: Array<{ questionnaireId: string; text: string }>) =>
      provideInformation({ threadId, requestId: _id, answers }, sara);
    const answer = { questionnaireId: contact, text: 'Yes' };
    for (const answers of [
      [],
      [{ ...answer, text: ' ' }],
      [answer, answer],
      [{ ...answer, questionnaireId: 'earlier' }],
    ]) {
      await expect(provide(answers)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    expect((await getThread(threadId)).inboxId).toBe(frontDesk);
  });

  it('happens once, also when two do it at the same moment', async () => {
    const _id = await requestId();
    const provide = () =>
      provideInformation(
        { threadId, requestId: _id, answers: [{ questionnaireId: card, text: 'Gold' }] },
        sara
      );
    const results = await Promise.allSettled([provide(), provide()]);
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    // Nor does an old page answer a new request.
    await request();
    await expect(provide()).rejects.toMatchObject(code('CONFLICT'));
    const timeline = await getTimeline(threadId);
    expect(timeline.filter(entry => entry.text === 'Gold')).toHaveLength(1);
  });
});

describe('sending it back without answers', () => {
  it('needs a reason, and works after the inbox was made inactive', async () => {
    const _id = await requestId();
    const decline = (note: string) =>
      declineInformationRequest({ threadId, requestId: _id, note }, sara);
    await expect(decline(' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));
    await updateInbox(accounts, { name: 'Accounts', isActive: false }, ali);
    const thread = await decline('No answer after three calls');
    expect(thread.inboxId).toBe(accounts);
    expect(thread.informationRequest).toBeUndefined();
    expect((await getTimeline(threadId)).at(-1)).toMatchObject({
      actionType: 'information-not-provided',
      note: 'No answer after three calls',
    });
    await expect(decline('Again')).rejects.toMatchObject(code('CONFLICT'));
  });
});

describe('a thread with a request', () => {
  it('keeps it when forwarded, but not to the inbox that asked', async () => {
    const { version, informationRequest } = await request();
    expect((await listForwardTargets(threadId)).map(inbox => inbox.name)).toEqual(['Other']);
    await expect(
      forwardThread({ threadId, inboxId: accounts, version }, sara)
    ).rejects.toThrow(/waiting for information/);
    expect(await forwardThread({ threadId, inboxId: other, version }, sara)).toMatchObject({
      inboxId: other,
      informationRequest,
    });
  });

  it('loses it when closed', async () => {
    const _id = await requestId();
    await addMessage(threadId, { direction: 'received', text: 'Never mind' }, sara);
    const thread = await closeThread({ threadId }, { type: 'system' });
    expect(thread.informationRequest).toBeUndefined();
    await expect(
      declineInformationRequest({ threadId, requestId: _id, note: 'Late' }, sara)
    ).rejects.toMatchObject(code('CONFLICT'));
  });
});
