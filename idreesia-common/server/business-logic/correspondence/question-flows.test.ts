import { beforeEach, describe, expect, it } from 'vitest';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import { CorrespondenceQuestionFlows } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  activateQuestionDraft,
  createCorrespondenceIndexes,
  createIssueCategory,
  getActiveQuestions,
  getQuestionDraft,
  listManagedIssueCategories,
  removeIssueCategory,
  saveQuestionDraft,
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

let issueCategoryId: string;

const getDraft = async () => {
  const found = await getQuestionDraft(issueCategoryId);
  if (!found) throw new Error('The category has no draft');
  return found;
};

/** Saves the questions in the draft. */
const draft = async (questions: QuestionInput[]) => {
  const { revision } = await getDraft();
  return saveQuestionDraft({ issueCategoryId, questions, revision }, ali);
};

const activate = async (questions: QuestionInput[]) => {
  const { revision } = await draft(questions);
  return activateQuestionDraft({ issueCategoryId, revision }, ali);
};

const activeIds = async () => (await getActiveQuestions(issueCategoryId)).map(item => item._id);

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  issueCategoryId = (await createIssueCategory({ name: 'Lost Card', isActive: true }, ali))
    ._id as string;
});

describe('the draft', () => {
  it('is there, empty, as soon as the category is created', async () => {
    expect((await getDraft()).questions).toEqual([]);
    expect(await activeIds()).toEqual([]);
    expect(await CorrespondenceQuestionFlows.find({ issueCategoryId }).countAsync()).toBe(2);
  });

  it('leaves the active questions alone until it is made active', async () => {
    await draft([stolen]);
    expect(await activeIds()).toEqual([]);
    await activate([stolen]);
    await draft([stolen, fir]);
    expect(await activeIds()).toEqual(['stolen']);
    await activateQuestionDraft(
      { issueCategoryId, revision: (await getDraft()).revision },
      ali
    );
    expect(await getActiveQuestions(issueCategoryId)).toMatchObject([
      { _id: 'stolen', isRequired: true, options: [], askWhen: [] },
      { _id: 'fir', helpText: 'On the police report', parentId: 'stolen', askWhen: ['yes'] },
    ]);
  });

  it('stays as it is when made active, for the next changes', async () => {
    const saved = await draft([stolen, fir]);
    await activateQuestionDraft({ issueCategoryId, revision: saved.revision }, ali);
    expect(await getDraft()).toEqual(saved);
    expect(await CorrespondenceQuestionFlows.find({}).countAsync()).toBe(2);
  });

  it('can be saved unfinished, but not made active', async () => {
    const saved = await draft([stolen, unfinished]);
    expect(saved.questions[1]).toMatchObject({ text: '', type: 'choice', options: [] });
    await expect(
      activateQuestionDraft({ issueCategoryId, revision: saved.revision }, ali)
    ).rejects.toThrow(/isn't finished/);
    expect(await activeIds()).toEqual([]);
  });

  it('refuses questions that make no sense', async () => {
    await expect(draft([fir])).rejects.toThrow(/not there/);
    await expect(draft([{ ...stolen, type: 'date' }])).rejects.toThrow(/unknown type/);
  });

  it('cannot be saved or activated over a change by someone else', async () => {
    const { revision } = await getDraft();
    await saveQuestionDraft({ issueCategoryId, questions: [stolen], revision }, sara);
    const stale = { issueCategoryId, revision };
    await expect(saveQuestionDraft({ ...stale, questions: [stolen, fir] }, ali)).rejects.toMatchObject(
      conflict
    );
    await expect(activateQuestionDraft(stale, ali)).rejects.toMatchObject(conflict);
    expect((await getQuestionDraft(issueCategoryId))?.questions).toHaveLength(1);
  });

  it('turns the questions off when made active empty', async () => {
    await activate([stolen]);
    await activate([]);
    expect(await activeIds()).toEqual([]);
  });
});

it('the categories say how many questions they have and whether the draft differs', async () => {
  const listed = async () => (await listManagedIssueCategories())[0];
  expect(await listed()).toMatchObject({ questionCount: 0, hasDraftChanges: false });
  await activate([stolen, fir]);
  expect(await listed()).toMatchObject({ questionCount: 2, hasDraftChanges: false });
  await draft([stolen]);
  expect(await listed()).toMatchObject({ questionCount: 2, hasDraftChanges: true });
});

it('the questions are deleted with their category', async () => {
  await activate([stolen]);
  await draft([stolen, fir]);
  await removeIssueCategory(issueCategoryId, ali);
  expect(await CorrespondenceQuestionFlows.find({}).countAsync()).toBe(0);
});

it('making questions active is recorded in full', async () => {
  await activate([stolen]);
  const logs = await AuditLogs.find({
    entityType: 'correspondence-question-flow',
    operationType: 'update',
  }).fetchAsync();
  expect(JSON.stringify(logs)).toContain('Was the card stolen?');
});
