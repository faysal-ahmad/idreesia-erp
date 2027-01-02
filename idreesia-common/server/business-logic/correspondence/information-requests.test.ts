import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';

import {
  activateQuestionnaireDraft,
  closeConversation,
  createCorrespondenceIndexes,
  createPerson,
  createIssueCategory,
  createQuestionnaire,
  declineInformationRequest,
  getRequestedQuestionnaires,
  getConversation,
  getTimeline,
  listFilledQuestionnaires,
  listQuestionnaireOptions,
  logCall,
  provideInformation,
  recordCallerFollowUp,
  requestInformation,
  saveQuestionnaireDraft,
  updateQuestionnaire,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });

let contact: string;
let card: string;
let personId: string;
let conversationId: string;

const newQuestionnaire = async (name: string, question: string) => {
  const { _id, draftRevision } = await createQuestionnaire({ name, type: 'issue', isActive: true }, ali);
  if (question) {
    const questions = [{ _id: `${name}-1`, text: question, type: 'text', isRequired: true }];
    const draft = await saveQuestionnaireDraft({ _id, questions, revision: draftRevision }, ali);
    await activateQuestionnaireDraft({ _id, revision: draft.draftRevision }, ali);
  }
  return _id;
};

const request = async (overrides: Record<string, unknown> = {}) => {
  const { version } = await getConversation(conversationId);
  return requestInformation(
    { conversationId, questionnaireIds: [contact, card], version, ...overrides },
    ali
  );
};

const requestId = async () => (await request()).informationRequest?._id as string;

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  contact = await newQuestionnaire('Contact', 'Best time to call?');
  card = await newQuestionnaire('Card', 'Which card?');
  const person = await createPerson({ name: 'Bilal', mobileNumber: '0300 1234567' }, ali);
  const category = await createIssueCategory({ name: 'Donations', isActive: true }, ali);
  personId = person._id;
  const conversation = await logCall(
    {
      personWithIssueId: personId,
      personReportingId: personId,
      issueCategoryIds: [category._id as string],
      questionnaires: [{ questionnaireId: contact, text: 'Best time to call?\nMorning' }],
      englishText: 'Hello',
    },
    ali
  );
  conversationId = conversation._id;
});

describe('requesting information', () => {
  it('makes the conversation wait for the answers', async () => {
    const conversation = await request({
      englishNote: 'Before Friday',
      questionnaireIds: [card, contact, card],
    });
    expect(conversation).toMatchObject({
      state: 'information-requested',
      informationRequest: {
        questionnaires: [
          { _id: card, name: 'Card' },
          { _id: contact, name: 'Contact' },
        ],
        englishNote: 'Before Friday',
      },
    });
    expect((await getTimeline(conversationId)).at(-1)).toMatchObject({
      actionType: 'information-requested',
      toState: 'information-requested',
      questionnaireNames: ['Card', 'Contact'],
      englishNote: 'Before Friday',
      createdByName: 'Ali',
    });
    expect(await getRequestedQuestionnaires(conversationId)).toMatchObject([
      { _id: card, questions: [{ text: 'Which card?' }] },
      { _id: contact, questions: [{ text: 'Best time to call?' }] },
    ]);
  });

  it('needs questionnaires that can be asked', async () => {
    const empty = await newQuestionnaire('Empty', '');
    await updateQuestionnaire(card, { name: 'Card', isActive: false }, ali);
    expect(await listQuestionnaireOptions()).toEqual([{ _id: contact, name: 'Contact' }]);
    for (const questionnaireIds of [[], [empty], [card], ['gone']]) {
      await expect(request({ questionnaireIds })).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    expect((await getConversation(conversationId)).state).toBe('pending-response');
  });

  it('is refused on a changed or closed conversation, and while there is one', async () => {
    await expect(request({ version: 1 })).rejects.toMatchObject(code('CONFLICT'));
    await request();
    await expect(request()).rejects.toThrow(/while it is Information Requested/);
    await closeConversation({ conversationId }, { type: 'system' });
    await expect(request()).rejects.toThrow(/closed/);
  });
});

describe('providing the information', () => {
  it('posts the answers of each questionnaire, and waits for a response again', async () => {
    const _id = await requestId();
    const [earlier] = await listFilledQuestionnaires(personId);
    // While the questions are being asked. Doesn't get in the way.
    await recordCallerFollowUp({ conversationId, englishText: 'Any news?' }, ali);
    const conversation = await provideInformation(
      {
        conversationId,
        requestId: _id,
        questionnaires: [
          { questionnaireId: contact, filledQuestionnaireId: earlier._id },
          { questionnaireId: card, text: 'Which card?\nGold' },
        ],
      },
      sara
    );
    expect(conversation.state).toBe('pending-response');
    expect(conversation.informationRequest).toBeUndefined();
    expect((await getTimeline(conversationId)).slice(-3)).toMatchObject([
      {
        direction: 'received',
        text: 'Best time to call?\nMorning',
        questionnaireName: 'Contact',
        answeredAt: earlier.answeredAt,
        createdByName: 'Sara',
      },
      { direction: 'received', text: 'Which card?\nGold', questionnaireName: 'Card' },
      {
        actionType: 'information-provided',
        questionnaireNames: ['Contact', 'Card'],
      },
    ]);
    // Only the new answers are added to the history.
    expect(await listFilledQuestionnaires(personId)).toMatchObject([
      { questionnaireId: card, text: 'Which card?\nGold', answeredByName: 'Sara' },
      { questionnaireId: contact, text: 'Best time to call?\nMorning', answeredByName: 'Ali' },
    ]);
    expect(await getRequestedQuestionnaires(conversationId)).toEqual([]);
  });

  it('refuses answers that were not asked for, or none', async () => {
    const _id = await requestId();
    const provide = (questionnaires: Array<{ questionnaireId: string; text: string }>) =>
      provideInformation({ conversationId, requestId: _id, questionnaires }, sara);
    const answer = { questionnaireId: contact, text: 'Yes' };
    for (const answers of [
      [],
      [{ ...answer, text: ' ' }],
      [answer, answer],
      [{ ...answer, questionnaireId: 'earlier' }],
    ]) {
      await expect(provide(answers)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
    expect((await getConversation(conversationId)).state).toBe('information-requested');
  });

  it('happens once, also when two do it at the same moment', async () => {
    const _id = await requestId();
    const provide = () =>
      provideInformation(
        { conversationId, requestId: _id, questionnaires: [{ questionnaireId: card, text: 'Gold' }] },
        sara
      );
    const results = await Promise.allSettled([provide(), provide()]);
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    // Nor does an old page answer a new request.
    await request();
    await expect(provide()).rejects.toMatchObject(code('CONFLICT'));
    const timeline = await getTimeline(conversationId);
    expect(timeline.filter(entry => entry.text === 'Gold')).toHaveLength(1);
  });
});

describe('sending it back without answers', () => {
  it('needs a reason', async () => {
    const _id = await requestId();
    const decline = (englishNote: string) =>
      declineInformationRequest({ conversationId, requestId: _id, englishNote }, sara);
    await expect(decline(' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));
    const conversation = await decline('No answer after three calls');
    expect(conversation.state).toBe('pending-response');
    expect(conversation.informationRequest).toBeUndefined();
    expect((await getTimeline(conversationId)).at(-1)).toMatchObject({
      actionType: 'information-not-provided',
      englishNote: 'No answer after three calls',
    });
    await expect(decline('Again')).rejects.toMatchObject(code('CONFLICT'));
  });
});

describe('a conversation with a request', () => {
  it('loses it when closed', async () => {
    const _id = await requestId();
    await recordCallerFollowUp({ conversationId, englishText: 'Never mind' }, sara);
    const conversation = await closeConversation({ conversationId }, { type: 'system' });
    expect(conversation.informationRequest).toBeUndefined();
    await expect(
      declineInformationRequest({ conversationId, requestId: _id, englishNote: 'Late' }, sara)
    ).rejects.toMatchObject(code('CONFLICT'));
  });
});
