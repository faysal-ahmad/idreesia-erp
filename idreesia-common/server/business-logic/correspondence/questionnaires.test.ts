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
  (await createQuestionnaire({ name, isActive: true }, ali))._id;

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
    (await getQuestionnairesToAsk([categoryId])).map(item => item.name);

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
    expect(await getQuestionnairesToAsk([cards, bags])).toMatchObject([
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
});
