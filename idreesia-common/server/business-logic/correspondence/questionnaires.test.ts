import { beforeEach, describe, expect, it } from 'vitest';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';

import {
  activateQuestionnaireDraft,
  createIssueCategory,
  createQuestionnaire,
  getQuestionnaire,
  getQuestionnairesToAsk,
  listManagedIssueCategories,
  listQuestionnaires,
  removeIssueCategory,
  removeQuestionnaire,
  saveQuestionnaireDraft,
  updateIssueCategory,
  updateQuestionnaire,
  type QuestionInput,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const conflict = { extensions: { code: 'CONFLICT' } };

const stolen: QuestionInput = {
  _id: 'stolen',
  text: 'Was the card stolen?',
  type: 'yes-no',
  isRequired: true,
};
const fir: QuestionInput = {
  _id: 'fir',
  text: 'FIR number',
  helpText: 'On the police report',
  type: 'text',
  isRequired: false,
  parentId: 'stolen',
  askWhen: ['yes'],
};
const unfinished: QuestionInput = { _id: 'new', text: '', type: 'choice', isRequired: false };

let _id: string;

const newQuestionnaire = async (name: string) =>
  (await createQuestionnaire({ name, type: 'issue', isActive: true }, ali))._id;

const draft = async (questions: QuestionInput[], questionnaireId = _id) => {
  const { draftRevision } = await getQuestionnaire(questionnaireId);
  return saveQuestionnaireDraft({ _id: questionnaireId, questions, revision: draftRevision }, ali);
};

const activate = async (questions: QuestionInput[], questionnaireId = _id) => {
  const { draftRevision } = await draft(questions, questionnaireId);
  return activateQuestionnaireDraft({ _id: questionnaireId, revision: draftRevision }, ali);
};

const activeIds = async () => (await getQuestionnaire(_id)).activeQuestions.map(item => item._id);

const newCategory = async (questionnaireIds: string[], name = 'Lost Card') =>
  (await createIssueCategory({ name, isActive: true, questionnaireIds }, ali))._id as string;

beforeEach(async () => {
  _id = await newQuestionnaire('Theft');
});

describe('a questionnaire', () => {
  it('starts without active or draft questions', async () => {
    expect(await getQuestionnaire(_id)).toMatchObject({
      name: 'Theft',
      activeQuestions: [],
      draftQuestions: [],
      hasDraftChanges: false,
    });
  });

  it('is about the person or an issue', async () => {
    const values = { name: 'Background', isActive: true };
    await createQuestionnaire({ ...values, type: 'profile' }, ali);
    expect(await listQuestionnaires()).toMatchObject([
      { name: 'Background', type: 'profile' },
      { name: 'Theft', type: 'issue' },
    ]);
    await expect(
      createQuestionnaire({ name: 'Other', isActive: true, type: 'other' }, ali)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });

  it('has a name of its own', async () => {
    await expect(newQuestionnaire(' theft ')).rejects.toMatchObject(conflict);
    const other = await newQuestionnaire('Damage');
    await expect(
      updateQuestionnaire(other, { name: 'Theft', isActive: true }, ali)
    ).rejects.toMatchObject(conflict);
  });

  it('keeps its questions when its details change', async () => {
    await activate([stolen]);
    await draft([stolen, fir]);
    await updateQuestionnaire(_id, { name: 'Stolen', description: 'x', isActive: false }, ali);
    const changed = await getQuestionnaire(_id);
    expect(changed).toMatchObject({ name: 'Stolen', description: 'x', isActive: false });
    expect(changed.activeQuestions).toHaveLength(1);
    expect(changed.draftQuestions).toHaveLength(2);
  });

  it('can only be deleted when no issue category uses it', async () => {
    const category = await newCategory([_id]);
    await expect(removeQuestionnaire(_id, ali)).rejects.toMatchObject(conflict);
    await removeIssueCategory(category, ali);
    await removeQuestionnaire(_id, ali);
    expect(await listQuestionnaires()).toEqual([]);
  });
});

describe('the draft', () => {
  it('leaves the active questions alone until it is made active', async () => {
    await activate([stolen]);
    const saved = await draft([stolen, fir]);
    expect(saved.hasDraftChanges).toBe(true);
    expect(await activeIds()).toEqual(['stolen']);
    await activateQuestionnaireDraft({ _id, revision: saved.draftRevision }, ali);
    expect((await getQuestionnaire(_id)).activeQuestions).toMatchObject([
      { _id: 'stolen', isRequired: true, options: [], askWhen: [] },
      { _id: 'fir', helpText: 'On the police report', parentId: 'stolen', askWhen: ['yes'] },
    ]);
  });

  it('stays as it is when made active, for the next changes', async () => {
    const saved = await draft([stolen, fir]);
    const active = await activateQuestionnaireDraft({ _id, revision: saved.draftRevision }, ali);
    expect(active.draftQuestions).toEqual(saved.draftQuestions);
    expect(active.draftRevision).toBe(saved.draftRevision);
    expect(active.hasDraftChanges).toBe(false);
  });

  it('can be saved unfinished, but not made active', async () => {
    const saved = await draft([stolen, unfinished]);
    expect(saved.draftQuestions[1]).toMatchObject({ text: '', type: 'choice', options: [] });
    await expect(
      activateQuestionnaireDraft({ _id, revision: saved.draftRevision }, ali)
    ).rejects.toThrow(/isn't finished/);
    expect(await activeIds()).toEqual([]);
  });

  it('keeps the options of a question with several answers', async () => {
    const options = [
      { _id: 'a', label: 'Dizzy' },
      { _id: 'b', label: 'Unwell' },
    ];
    const saved = await draft([{ ...stolen, type: 'multiple-choice', options }]);
    expect(saved.draftQuestions[0]).toMatchObject({ type: 'multiple-choice', options });
  });

  it('refuses questions that make no sense', async () => {
    await expect(draft([fir])).rejects.toThrow(/not there/);
    await expect(draft([{ ...stolen, type: 'date' }])).rejects.toThrow(/unknown type/);
  });

  it('cannot be saved or activated over a change by someone else', async () => {
    const { draftRevision: revision } = await getQuestionnaire(_id);
    await saveQuestionnaireDraft({ _id, questions: [stolen], revision }, sara);
    await expect(
      saveQuestionnaireDraft({ _id, questions: [stolen, fir], revision }, ali)
    ).rejects.toMatchObject(conflict);
    await expect(activateQuestionnaireDraft({ _id, revision }, ali)).rejects.toMatchObject(conflict);
    expect((await getQuestionnaire(_id)).draftQuestions).toHaveLength(1);
  });

  it('made active is recorded in full', async () => {
    await activate([stolen]);
    const logs = await AuditLogs.find({
      entityType: 'correspondence-questionnaire',
      operationType: 'update',
    }).fetchAsync();
    expect(JSON.stringify(logs)).toContain('Was the card stolen?');
  });
});

describe('the questionnaires of an issue category', () => {
  const askedNames = async (categoryId: string) =>
    (await getQuestionnairesToAsk([categoryId], { onBehalf: false })).map(item => item.name);

  it('are asked in its order, leaving out inactive and empty ones', async () => {
    const damage = await newQuestionnaire('Damage');
    const empty = await newQuestionnaire('Empty');
    await activate([stolen]);
    await activate([{ ...stolen, _id: 'damaged', text: 'Is it damaged?' }], damage);
    await draft([stolen], empty);
    const category = await newCategory([damage, empty, _id]);
    expect(await askedNames(category)).toEqual(['Damage', 'Theft']);

    const values = { name: 'Lost Card', isActive: true };
    await updateIssueCategory(category, { ...values, questionnaireIds: [_id, damage] }, ali);
    expect(await askedNames(category)).toEqual(['Theft', 'Damage']);
    await updateQuestionnaire(damage, { name: 'Damage', isActive: false }, ali);
    expect(await askedNames(category)).toEqual(['Theft']);
    await updateIssueCategory(category, { ...values, questionnaireIds: [] }, ali);
    expect(await askedNames(category)).toEqual([]);
  });

  it('can be shared with other categories', async () => {
    const cards = await newCategory([_id]);
    const bags = await newCategory([_id], 'Lost Bag');
    await activate([stolen]);
    expect(await askedNames(cards)).toEqual(['Theft']);
    expect(await askedNames(bags)).toEqual(['Theft']);
    // Asked together, it is asked once.
    expect(await getQuestionnairesToAsk([cards, bags], { onBehalf: false })).toMatchObject([
      { name: 'Theft', issueCategoryIds: [cards, bags] },
    ]);
    expect(await listQuestionnaires()).toMatchObject([
      { name: 'Theft', issueCategoryNames: ['Lost Bag', 'Lost Card'] },
    ]);
    expect(await listManagedIssueCategories()).toMatchObject([
      { name: 'Lost Bag', questionnaires: [{ _id, name: 'Theft', isActive: true }] },
      { name: 'Lost Card' },
    ]);
  });

  it('must exist', async () => {
    await expect(newCategory(['gone'])).rejects.toThrow(/not found/);
  });

  it('cannot be profile questionnaires', async () => {
    const values = { name: 'Background', type: 'profile', isActive: true };
    const profile = await createQuestionnaire(values, ali);
    await expect(newCategory([_id, profile._id])).rejects.toThrow(/Background is not an issue/);
    const category = await newCategory([_id]);
    await expect(
      updateIssueCategory(
        category,
        { name: 'Lost Card', isActive: true, questionnaireIds: [profile._id] },
        ali
      )
    ).rejects.toThrow(/Background is not an issue/);
  });
});

describe('the profile questionnaires of an issue category', () => {
  const newProfile = async (name: string) => {
    const profile = await createQuestionnaire({ name, type: 'profile', isActive: true }, ali);
    await activate([stolen], profile._id);
    return profile._id;
  };
  const values = { name: 'Lost Card', isActive: true };
  const asked = async (categoryIds: string[], onBehalf: boolean) =>
    (await getQuestionnairesToAsk(categoryIds, { onBehalf })).map(item =>
      item.isAboutReporter ? `${item.name} (caller)` : item.name
    );
  let full: string;
  let short: string;

  beforeEach(async () => {
    await activate([stolen]);
    full = await newProfile('Full');
    short = await newProfile('Short');
  });

  it('are asked before the issue ones, depending on whose issue it is', async () => {
    const profiles = {
      ownIssueProfileId: full,
      personWithIssueProfileId: full,
      personReportingProfileId: short,
    };
    const card = await createIssueCategory({ ...values, ...profiles, questionnaireIds: [_id] }, ali);
    const bag = await createIssueCategory(
      { ...values, name: 'Lost Bag', personReportingProfileId: full },
      ali
    );
    const cardId = card._id as string;
    const both = [cardId, bag._id as string];
    expect(await asked([cardId], false)).toEqual(['Full', 'Theft']);
    expect(await asked([cardId], true)).toEqual(['Short (caller)', 'Full', 'Theft']);
    // The same one is asked about both people, but only once about each.
    expect(await asked(both, true)).toEqual(['Short (caller)', 'Full (caller)', 'Full', 'Theft']);
    expect(await asked(both, false)).toEqual(['Full', 'Theft']);
  });

  it('are optional, and can be taken off', async () => {
    const category = await createIssueCategory({ ...values, ownIssueProfileId: full }, ali);
    const id = category._id as string;
    expect(await asked([id], true)).toEqual([]);
    expect(await updateIssueCategory(id, { ...values, ownIssueProfileId: null }, ali)).not.toHaveProperty(
      'ownIssueProfileId'
    );
    expect(await asked([id], false)).toEqual([]);
  });

  it('must be of that type', async () => {
    await expect(createIssueCategory({ ...values, ownIssueProfileId: _id }, ali)).rejects.toThrow(
      /Theft is not a profile/
    );
    await expect(
      createIssueCategory({ ...values, personReportingProfileId: 'gone' }, ali)
    ).rejects.toThrow(/not found/);
  });

  it('are in use there, so they cannot be deleted', async () => {
    await createIssueCategory({ ...values, personReportingProfileId: short }, ali);
    await expect(removeQuestionnaire(short, ali)).rejects.toMatchObject(conflict);
    await removeQuestionnaire(full, ali);
    expect((await listQuestionnaires()).find(item => item._id === short)).toMatchObject({
      issueCategoryNames: ['Lost Card'],
    });
  });
});
