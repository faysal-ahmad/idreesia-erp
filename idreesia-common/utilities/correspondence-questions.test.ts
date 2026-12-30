import { describe, expect, it } from 'vitest';

import {
  answersToKeep,
  answersToMessage,
  choicesToAnswer,
  durationToText,
  escapeMarkdown,
  fitAnswers,
  missingRequired,
  structureProblem,
  textToDuration,
  validateQuestions,
  visibleQuestions,
  type FlowQuestion,
} from './correspondence-questions';

const question = (_id: string, values: Partial<FlowQuestion> = {}): FlowQuestion => ({
  _id,
  text: `${_id}?`,
  type: 'yes-no',
  isRequired: false,
  options: [],
  askWhen: [],
  ...values,
});

const cities = [
  { _id: 'khi', label: 'Karachi' },
  { _id: 'lhr', label: 'Lahore' },
  { _id: 'mul', label: 'Multan' },
];

const flow = [
  question('stolen', { isRequired: true }),
  question('fir', { type: 'text', isRequired: true, parentId: 'reported', askWhen: ['yes'] }),
  question('city', { type: 'choice', options: cities }),
  question('reported', { parentId: 'stolen', askWhen: ['yes'] }),
  question('branch', { type: 'text', parentId: 'city', askWhen: ['khi', 'lhr'] }),
];

const ids = (questions: FlowQuestion[]) => questions.map(item => item._id);

describe('the questions asked', () => {
  it('follow the answers, at every level, with follow-ups right after their question', () => {
    expect(ids(visibleQuestions(flow, {}))).toEqual(['stolen', 'city']);
    expect(ids(visibleQuestions(flow, { stolen: 'yes', reported: 'yes' }))).toEqual([
      'stolen',
      'reported',
      'fir',
      'city',
    ]);
  });

  it('leave out follow-ups of a question that is itself no longer asked', () => {
    expect(ids(visibleQuestions(flow, { stolen: 'no', reported: 'yes' }))).toEqual([
      'stolen',
      'city',
    ]);
  });

  it('can have one follow-up for several answers', () => {
    expect(ids(visibleQuestions(flow, { city: 'khi' }))).toContain('branch');
    expect(ids(visibleQuestions(flow, { city: 'lhr' }))).toContain('branch');
    expect(ids(visibleQuestions(flow, { city: 'mul' }))).not.toContain('branch');
  });
});

describe('required questions', () => {
  it('are missing only while asked, and a blank answer is none', () => {
    expect(ids(missingRequired(flow, {}))).toEqual(['stolen']);
    expect(missingRequired(flow, { stolen: 'no', reported: 'yes' })).toEqual([]);
    const answers = { stolen: 'yes', reported: 'yes', fir: '  ' };
    expect(ids(missingRequired(flow, answers))).toEqual(['fir']);
    expect(missingRequired(flow, { ...answers, fir: '12/26' })).toEqual([]);
  });
});

describe('the message', () => {
  it('has the questions asked with their answers, without unanswered ones', () => {
    expect(
      answersToMessage(flow, { stolen: 'yes', reported: 'no', fir: 'left over', city: 'lhr' })
    ).toBe('**stolen?**\nYes\n\n**reported?**\nNo\n\n**city?**\nLahore');
  });

  it('keeps Urdu as it was typed', () => {
    expect(
      answersToMessage([question('q', { type: 'text', text: 'کیا ہوا؟' })], {
        q: ' کارڈ گم ہو گیا ',
      })
    ).toBe('**کیا ہوا؟**\nکارڈ گم ہو گیا');
  });
});

describe('Markdown', () => {
  it('has no effect in what was typed', () => {
    expect(escapeMarkdown('a_b *c* \\ 1. #d')).toBe('a\\_b \\*c\\* \\\\ 1. #d');
    const asked = question('q', { type: 'text', text: 'Form *A* ' });
    expect(answersToMessage([asked], { q: '**none**' })).toBe('**Form \\*A\\***\n\\*\\*none\\*\\*');
  });
});

describe('choosing multiple', () => {
  const symptoms = question('symptoms', {
    type: 'multiple-choice',
    isRequired: true,
    options: cities,
  });
  const more = question('more', { type: 'text', parentId: 'symptoms', askWhen: ['khi', 'lhr'] });

  it('asks a follow-up once if any of its answers is picked', () => {
    const asked = (...picked: string[]) =>
      ids(visibleQuestions([symptoms, more], { symptoms: choicesToAnswer(picked) }));
    expect(asked('mul', 'lhr')).toEqual(['symptoms', 'more']);
    expect(asked('khi', 'lhr')).toEqual(['symptoms', 'more']);
    expect(asked('mul')).toEqual(['symptoms']);
    expect(asked()).toEqual(['symptoms']);
  });

  it('goes in the message in the order of the options, and none picked is no answer', () => {
    expect(answersToMessage([symptoms], { symptoms: choicesToAnswer(['mul', 'khi']) })).toBe(
      '**symptoms?**\nKarachi\nMultan'
    );
    expect(ids(missingRequired([symptoms], { symptoms: choicesToAnswer([]) }))).toEqual([
      'symptoms',
    ]);
  });

  it('needs options, and can have follow-ups', () => {
    expect(validateQuestions([symptoms, more])).toEqual([]);
    expect(validateQuestions([{ ...symptoms, options: [] }])).toHaveLength(1);
  });
});

describe('durations', () => {
  it('are written with only the parts given, and read back', () => {
    const duration = { year: 1, month: 6, day: 10 };
    expect(durationToText(duration)).toBe('1 year, 6 months, 10 days');
    expect(textToDuration('1 year, 6 months, 10 days')).toEqual(duration);
    expect(durationToText({ year: null, month: 1, day: 0 })).toBe('1 month');
    expect(textToDuration('1 month')).toEqual({ month: 1 });
    expect(textToDuration(undefined)).toEqual({});
  });

  it('go in the message, and an empty one is no answer', () => {
    const since = question('since', { type: 'duration', isRequired: true });
    expect(answersToMessage([since], { since: '2 years' })).toBe('**since?**\n2 years');
    expect(ids(missingRequired([since], { since: durationToText({ day: 0 }) }))).toEqual(['since']);
  });
});

describe('answers kept to start from', () => {
  const colours = ['a', 'b', 'c'].map(_id => ({ _id, label: _id.toUpperCase() }));
  const questions = [
    question('stolen', { type: 'yes-no' }),
    question('fir', { type: 'text', parentId: 'stolen', askWhen: ['yes'] }),
    question('colour', { type: 'multiple-choice', options: colours }),
    question('since', { type: 'duration' }),
  ];
  const answers = { stolen: 'yes', fir: ' 12 ', colour: 'a,b', since: '1 year' };
  const kept = answersToKeep(questions, answers);

  it('are those of the questions asked', () => {
    expect(kept).toEqual([
      { questionId: 'stolen', type: 'yes-no', value: 'yes' },
      { questionId: 'fir', type: 'text', value: '12' },
      { questionId: 'colour', type: 'multiple-choice', value: 'a,b' },
      { questionId: 'since', type: 'duration', value: '1 year' },
    ]);
    expect(answersToKeep(questions, { stolen: 'no', fir: '12' })).toHaveLength(1);
  });

  it('give the same answers while the questions are the same', () => {
    expect(fitAnswers(questions, kept)).toEqual({ ...answers, fir: '12' });
  });

  it('leave out what no longer fits the questions', () => {
    const [stolen, fir, colour, since] = questions;
    // A question and an option that are gone, and a type that changed.
    expect(
      fitAnswers(
        [
          stolen,
          { ...colour, options: colours.slice(1) },
          { ...since, type: 'text' },
        ],
        kept
      )
    ).toEqual({ stolen: 'yes', colour: 'b' });
    // A follow-up of an answer that is gone.
    expect(fitAnswers([{ ...stolen, type: 'text' }, fir], kept)).toEqual({});
    expect(fitAnswers([{ ...stolen }, { ...fir, askWhen: ['no'] }], kept)).toEqual({
      stolen: 'yes',
    });
  });
});

describe('checking questions', () => {
  it('accepts a finished flow', () => {
    expect(structureProblem(flow)).toBeNull();
    expect(validateQuestions(flow)).toEqual([]);
  });

  it('refuses loops, missing parents, repeated ids and too many levels', () => {
    expect(
      structureProblem([question('a', { parentId: 'b' }), question('b', { parentId: 'a' })])
    ).toMatch(/levels deep/);
    expect(structureProblem([question('a', { parentId: 'gone' })])).toMatch(/not there/);
    expect(structureProblem([question('a'), question('a')])).toMatch(/same id/);
    const chain = Array.from({ length: 6 }, (_v, index) =>
      question(`q${index}`, index ? { parentId: `q${index - 1}`, askWhen: ['yes'] } : {})
    );
    expect(structureProblem(chain.slice(0, 5))).toBeNull();
    expect(structureProblem(chain)).toMatch(/5 levels/);
  });

  it('lists what is unfinished', () => {
    const problems = validateQuestions([
      question('empty', { text: ' ' }),
      question('few', { type: 'choice', options: [cities[0]] }),
      question('same', {
        type: 'choice',
        options: [cities[0], { _id: 'x', label: 'karachi ' }, { _id: 'y', label: '' }],
      }),
      question('never', { parentId: 'empty' }),
      question('stale', { parentId: 'few', askWhen: ['lhr'] }),
      question('words', { type: 'text' }),
      question('under', { parentId: 'words', askWhen: ['yes'] }),
      question('since', { type: 'duration' }),
      question('after', { parentId: 'since', askWhen: ['yes'] }),
    ]);
    expect(problems.map(problem => problem.questionId)).toEqual([
      'empty',
      'few',
      'same',
      'same',
      'never',
      'stale',
      'under',
      'after',
    ]);
  });
});
