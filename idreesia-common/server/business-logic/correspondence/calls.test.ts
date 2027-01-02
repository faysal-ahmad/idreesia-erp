import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceEntries,
  CorrespondenceConversations,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { correspondenceConversationCountsDataLoader } from 'meteor/idreesia-common/server/data-loaders/correspondence';

import {
  activateQuestionnaireDraft,
  addContactNote,
  addResponse,
  closeConversation,
  createCorrespondenceIndexes,
  createIssueCategory,
  createPerson,
  createQuestionnaire,
  declineInformationRequest,
  deliverResponse,
  findPeople,
  getConversation,
  getTimeline,
  listActiveConversations,
  listFilledQuestionnaires,
  listPersonConversations,
  logCall,
  removeIssueCategory,
  requestInformation,
  saveQuestionnaireDraft,
  setRelationship,
  updateIssueCategory,
  type FilledQuestionnaireInput,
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

const start = async () => call();

/** Requests information on a conversation, and returns the request's id. */
const requestedInformation = async (conversationId: string) => {
  const { _id, draftRevision } = await createQuestionnaire(
    { name: 'Contact', type: 'issue', isActive: true },
    ali
  );
  const questions = [{ _id: 'q', text: 'When?', type: 'text', isRequired: false }];
  const draft = await saveQuestionnaireDraft({ _id, questions, revision: draftRevision }, ali);
  await activateQuestionnaireDraft({ _id, revision: draft.draftRevision }, ali);
  const { version } = await getConversation(conversationId);
  const { informationRequest } = await requestInformation(
    { conversationId, questionnaireIds: [_id], version },
    ali
  );
  return informationRequest!._id;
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

/** A questionnaire with one question. */
const newQuestionnaire = async (name: string) =>
  (await createQuestionnaire({ name, type: 'issue', isActive: true }, ali))._id;
const filledIn = (questionnaireId: string, value: string) => ({
  questionnaireId,
  text: `Question?\n${value}`,
  answers: [{ questionId: 'q', type: 'text', value }],
});

describe('logging a call', () => {
  it('starts one conversation with all its issue categories', async () => {
    const conversation = await call([complaints, donations]);
    const caller = await person();
    expect(conversation).toMatchObject({
      personWithIssueId: caller,
      personReportingId: caller,
      state: 'pending-response',
      version: 2,
    });
    expect([...conversation.issueCategoryIds].sort()).toEqual([complaints, donations].sort());
    expect(conversation.conversationNumber).toMatch(/^COR-\d{4}-0001$/);
    expect(await getTimeline(conversation._id)).toMatchObject([
      { actionType: 'started', categoryNames: ['Complaints', 'Donations'] },
      { direction: 'received', englishText: 'Salam' },
    ]);
  });

  it('can start another about the same issue category while one is active', async () => {
    const first = await start();
    const second = await start();
    expect(second._id).not.toBe(first._id);
    const caller = await person();
    expect(await listActiveConversations(caller)).toHaveLength(2);
    await closeConversation({ conversationId: first._id }, byAli);
    expect((await listActiveConversations(caller)).map(item => item._id)).toEqual([second._id]);
    expect(await listPersonConversations(caller)).toHaveLength(2);
  });

  it('saves nothing when it is refused', async () => {
    await expect(call([])).rejects.toThrow(/what the call is about/);
    await expect(call([donations], { text: ' ' })).rejects.toThrow(/what the person said/);
    await expect(call([donations, 'nope'])).rejects.toThrow(/category was not found/);
    await expect(call([donations], { personId: 'nope' })).rejects.toMatchObject(code('NOT_FOUND'));
    await updateIssueCategory(complaints, { name: 'Complaints', isActive: false }, ali);
    await expect(call([donations, complaints])).rejects.toThrow(/Complaints is inactive/);
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
    expect(await CorrespondenceEntries.find({}).countAsync()).toBe(0);
  });

  it('takes at most ten issue categories', async () => {
    const ids: string[] = [];
    for (let index = 0; index < 11; index += 1) {
      const category = await createIssueCategory({ name: `Issue ${index}`, isActive: true }, ali);
      ids.push(category._id as string);
    }
    await expect(call(ids)).rejects.toThrow(/at most 10/);
    expect((await call(ids.slice(1))).issueCategoryIds).toHaveLength(10);
  });
});

describe('the questionnaires of a call', () => {
  let card: string;
  let theft: string;
  const log = async (
    questionnaires: FilledQuestionnaireInput[],
    { personId, englishText }: { personId?: string; englishText?: string } = {}
  ) => {
    const caller = personId ?? (await person());
    return logCall(
      {
        personWithIssueId: caller,
        personReportingId: caller,
        issueCategoryIds: [donations],
        questionnaires,
        englishText,
      },
      ali
    );
  };
  const history = async () => listFilledQuestionnaires(await person());

  beforeEach(async () => {
    card = await newQuestionnaire('Card');
    theft = await newQuestionnaire('Theft');
  });

  it('are a message each, and kept with the person', async () => {
    const { _id, conversationNumber } = await log(
      [filledIn(card, 'Gold'), filledIn(theft, 'Yes'), { questionnaireId: `${card}x`, text: ' ' }],
      { englishText: 'Hurry' }
    );
    expect((await getTimeline(_id)).slice(1)).toMatchObject([
      { direction: 'received', questionnaireName: 'Card', text: 'Question?\nGold' },
      { direction: 'received', questionnaireName: 'Theft' },
      { direction: 'received', englishText: 'Hurry' },
    ]);
    const kept = await history();
    expect(kept).toHaveLength(2);
    expect(kept.find(item => item.questionnaireId === card)).toMatchObject({
      questionnaireName: 'Card',
      answers: [{ questionId: 'q', type: 'text', value: 'Gold' }],
      conversationId: _id,
      conversationNumber,
      answeredByName: 'Ali',
    });
  });

  it('can be used again as they are, which adds nothing to the history', async () => {
    await log([filledIn(card, 'Gold')]);
    const [earlier] = await history();
    const { _id } = await log([{ questionnaireId: card, filledQuestionnaireId: earlier._id }]);
    expect((await getTimeline(_id)).at(-1)).toMatchObject({
      text: 'Question?\nGold',
      questionnaireName: 'Card',
      answeredAt: earlier.answeredAt,
    });
    expect(await history()).toHaveLength(1);
  });

  it('are added to the history when they are answered again', async () => {
    await log([filledIn(card, 'Gold')]);
    await log([filledIn(card, 'Silver')]);
    expect((await history()).map(item => item.text).sort()).toEqual([
      'Question?\nGold',
      'Question?\nSilver',
    ]);
  });

  it("refuse someone else's answers, another questionnaire's, and one given twice", async () => {
    await log([filledIn(card, 'Gold')]);
    const [earlier] = await history();
    const other = await person('0300 7654321', 'Hamza');
    const reuse = { questionnaireId: card, filledQuestionnaireId: earlier._id };
    await expect(log([reuse], { personId: other })).rejects.toThrow(/not found/);
    await expect(log([{ ...reuse, questionnaireId: theft }])).rejects.toThrow(/not found/);
    await expect(log([filledIn(card, 'a'), filledIn(card, 'b')])).rejects.toThrow(/twice/);
    await expect(log([filledIn('gone', 'a')])).rejects.toThrow(/not found/);
    expect(await history()).toHaveLength(1);
  });

  it('are not kept if the call is not saved', async () => {
    vi.spyOn(CorrespondenceEntries, 'insertAsync')
      .mockResolvedValueOnce('started')
      .mockRejectedValueOnce(new Error('no'));
    await expect(log([filledIn(card, 'Gold')])).rejects.toThrow('no');
    expect(await history()).toEqual([]);
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
  });
});

describe("a call on someone's behalf", () => {
  let bilal: string;
  let amina: string;
  const log = async (questionnaires: FilledQuestionnaireInput[] = []) =>
    logCall(
      {
        personWithIssueId: amina,
        personReportingId: bilal,
        issueCategoryIds: [donations],
        questionnaires,
        englishText: 'For my mother',
      },
      ali
    );

  beforeEach(async () => {
    bilal = await person();
    amina = await person('0300 7654321', 'Amina');
  });

  it('keeps the questionnaires about each with that person', async () => {
    await setRelationship({ personId: bilal, relatedPersonId: amina, relationship: 'child' }, ali);
    const profile = (
      await createQuestionnaire({ name: 'Profile', type: 'profile', isActive: true }, ali)
    )._id;
    const input = {
      personWithIssueId: amina,
      personReportingId: bilal,
      issueCategoryIds: [donations],
      questionnaires: [filledIn(profile, 'Old')],
      reporterQuestionnaires: [filledIn(profile, 'Young')],
    };
    const { _id } = await logCall(input, ali);
    const [about, own] = (await getTimeline(_id)).slice(1);
    expect(about).toMatchObject({
      text: 'Question?\nYoung',
      questionnaireType: 'profile',
      aboutPersonName: 'Bilal',
    });
    expect(own).toMatchObject({ text: 'Question?\nOld', questionnaireType: 'profile' });
    expect(own).not.toHaveProperty('aboutPersonName');
    expect(await listFilledQuestionnaires(bilal)).toMatchObject([{ text: 'Question?\nYoung' }]);
    expect(await listFilledQuestionnaires(amina)).toMatchObject([{ text: 'Question?\nOld' }]);
    // There is no one else to ask about when they call about their own issue.
    await expect(logCall({ ...input, personReportingId: amina }, ali)).rejects.toThrow(
      /caller is the person/
    );
  });

  it('needs to know how they are related', async () => {
    await expect(log()).rejects.toThrow(/how the two people are related/);
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
  });

  it('is about the person with the issue, and linked to both', async () => {
    await setRelationship({ personId: bilal, relatedPersonId: amina, relationship: 'child' }, ali);
    const card = await newQuestionnaire('Card');
    const { _id, ...conversation } = await log([filledIn(card, 'Gold')]);
    expect(conversation).toMatchObject({ personWithIssueId: amina, personReportingId: bilal });
    expect(await listFilledQuestionnaires(amina)).toHaveLength(1);
    expect(await listFilledQuestionnaires(bilal)).toEqual([]);
    // To choose from: only for the one with the issue. On their pages: for both.
    expect((await listActiveConversations(amina)).map(item => item._id)).toEqual([_id]);
    expect(await listActiveConversations(bilal)).toEqual([]);
    for (const personId of [amina, bilal]) {
      expect((await listPersonConversations(personId)).map(item => item._id)).toEqual([_id]);
    }
    expect(
      await correspondenceConversationCountsDataLoader().loadMany([amina, bilal])
    ).toEqual([1, 1]);
  });
});

describe('adding a call or a letter as a note', () => {
  it('leaves the conversation pending a response, marked for the team', async () => {
    const { _id } = await start();
    const conversation = await addContactNote(
      { conversationId: _id, englishNote: '  Any *news*?  ', source: 'call' },
      ali
    );
    expect(conversation).toMatchObject({
      state: 'pending-response',
      callerFollowedUpAt: expect.any(Date),
    });
    await addContactNote({ conversationId: _id, urduNote: 'x'.repeat(10_000), source: 'letter' }, ali);
    expect((await getTimeline(_id)).slice(2)).toMatchObject([
      {
        actionType: 'notes-added',
        englishNote: 'Any *news*?',
        source: 'call',
        personReportingName: 'Bilal',
        createdByName: 'Ali',
      },
      { actionType: 'notes-added', source: 'letter' },
    ]);
  });

  it('keeps who called this time', async () => {
    const { _id, personReportingId } = await start();
    const hamza = await person('0300 7654321', 'Hamza');
    const add = async () =>
      addContactNote(
        { conversationId: _id, englishNote: 'Hi', source: 'call', personReportingId: hamza },
        ali
      );
    await expect(add()).rejects.toThrow(/how the two people are related/);
    await setRelationship(
      { personId: hamza, relatedPersonId: personReportingId, relationship: 'friend' },
      ali
    );
    expect((await add()).personReportingId).toBe(personReportingId);
    expect((await getTimeline(_id)).at(-1)).toMatchObject({ personReportingName: 'Hamza' });
  });

  it('needs a text, and a conversation that is pending a response', async () => {
    const { _id } = await start();
    const add = async (englishNote = 'Hi') =>
      addContactNote({ conversationId: _id, englishNote, source: 'call' }, ali);
    const version = async () => (await getConversation(_id)).version;
    await expect(add(' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));

    const requested = await requestedInformation(_id);
    await expect(add()).rejects.toThrow(/while it is Information Requested/);
    await declineInformationRequest({ conversationId: _id, requestId: requested, englishNote: 'x' }, ali);
    await add();
    await addResponse(
      {
        conversationId: _id,
        englishText: 'Yes',
        followUpAfter: { count: 1, unit: 'day' },
        version: await version(),
      },
      ali
    );
    await expect(add()).rejects.toThrow(/while it is Response Available/);
    await deliverResponse({ conversationId: _id, version: await version() }, ali);
    await expect(add()).rejects.toThrow(/while it is Pending Followup/);
    await closeConversation({ conversationId: _id }, byAli);
    await expect(add()).rejects.toThrow(/has been closed/);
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
