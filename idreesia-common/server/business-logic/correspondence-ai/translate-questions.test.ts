import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CorrespondenceQuestionnaires } from 'meteor/idreesia-common/server/collections/correspondence';
import { AiUsageLogs } from 'meteor/idreesia-common/server/collections/hr';

import { translateQuestionnaireDraft } from './translate-questions';

const llm = vi.hoisted(() => ({ completeChat: vi.fn() }));
vi.mock('meteor/idreesia-common/server/ai/llm-client', async importOriginal => ({
  ...(await importOriginal<object>()),
  isLlmConfigured: () => true,
  completeChat: llm.completeChat,
}));

const user = { _id: 'u1' };
const usage = { inputTokens: 1000, outputTokens: 200, reasoningTokens: 0 };
const reply = (texts: Record<string, string>, finishReason = 'stop') => ({
  text: JSON.stringify({ texts }),
  finishReason,
  usage,
});
const question = (_id: string, text: string, more = {}) => ({
  _id,
  text,
  type: 'yes-no',
  isRequired: false,
  options: [],
  askWhen: [],
  ...more,
});

const draftQuestions = [
  question('a', 'Namaazon qaza hoti hein?', { helpText: 'Naram lehjay mein poochein' }),
  question('b', 'کتنی قضا ہوتی ہیں؟', {
    type: 'choice',
    parentId: 'a',
    askWhen: ['yes'],
    options: [
      { _id: 'o1', label: 'Rozana' },
      { _id: 'o2', label: '1-2' },
    ],
  }),
];
const translations = {
  q1: 'نمازیں قضا ہوتی ہیں؟',
  'q1.help': 'نرم لہجے میں پوچھیں',
  'q2.option1': 'روزانہ',
};

beforeEach(async () => {
  llm.completeChat.mockReset();
  await CorrespondenceQuestionnaires.insertAsync({
    _id: 'q',
    type: 'issue',
    name: 'Namaz',
    isActive: true,
    activeQuestions: [],
    draftQuestions,
    draftRevision: 3,
    createdAt: new Date(),
    createdBy: 'u1',
    updatedAt: new Date(),
    updatedBy: 'u1',
  } as any);
});

const translate = (revision = 3) => translateQuestionnaireDraft({ _id: 'q', revision }, user);

describe('translateQuestionnaireDraft', () => {
  it('replaces only the texts, and saves nothing', async () => {
    llm.completeChat.mockResolvedValue(reply(translations));
    const [first, second] = await translate();
    expect(first).toMatchObject({ _id: 'a', text: translations.q1, helpText: translations['q1.help'] });
    expect(second).toMatchObject({
      _id: 'b',
      text: 'کتنی قضا ہوتی ہیں؟',
      parentId: 'a',
      askWhen: ['yes'],
      options: [
        { _id: 'o1', label: 'روزانہ' },
        { _id: 'o2', label: '1-2' },
      ],
    });
    const saved = await CorrespondenceQuestionnaires.findOneAsync('q');
    expect(saved?.draftQuestions[0].text).toBe('Namaazon qaza hoti hein?');
    expect(saved?.draftRevision).toBe(3);
    const [log] = await AiUsageLogs.find({}).fetchAsync();
    expect(log).toMatchObject({ userId: 'u1', feature: 'correspondence-translation', succeeded: true });
  });

  it('sends only what is not in Urdu script yet', async () => {
    llm.completeChat.mockResolvedValue(reply(translations));
    await translate();
    const { texts } = JSON.parse(llm.completeChat.mock.calls[0][0].messages[1].content);
    expect(texts.map((item: { id: string }) => item.id)).toEqual(['q1', 'q1.help', 'q2.option1']);
  });

  it('refuses a reply that leaves a text out, and still logs the spend', async () => {
    llm.completeChat.mockResolvedValue(reply({ q1: translations.q1 }));
    await expect(translate()).rejects.toThrow('did not translate all');
    const [log] = await AiUsageLogs.find({}).fetchAsync();
    expect(log).toMatchObject({ succeeded: false, inputTokens: 1000 });
  });

  it('refuses a reply that was cut short or is not JSON', async () => {
    llm.completeChat.mockResolvedValue(reply(translations, 'length'));
    await expect(translate()).rejects.toThrow('too long to translate');
    llm.completeChat.mockResolvedValue({ text: 'Sorry', finishReason: 'stop', usage });
    await expect(translate()).rejects.toThrow('did not translate all');
  });

  it('does not call the model for a changed draft, or one with nothing to translate', async () => {
    await expect(translate(2)).rejects.toThrow('changed by someone else');
    await CorrespondenceQuestionnaires.updateAsync('q', {
      $set: { draftQuestions: [question('a', 'نماز؟')] as any },
    });
    await expect(translate()).rejects.toThrow('nothing in Roman Urdu');
    expect(llm.completeChat).not.toHaveBeenCalled();
  });
});
