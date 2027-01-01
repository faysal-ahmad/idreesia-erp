import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MAX_TRANSLATION_LENGTH } from 'meteor/idreesia-common/constants/translation';
import { translateCorrespondenceText } from 'meteor/idreesia-common/server/business-logic/correspondence-ai/translate-text';
import { translateHrText } from 'meteor/idreesia-common/server/business-logic/hr-employees-ai/translate-text';
import { translateHrKarkunText } from 'meteor/idreesia-common/server/business-logic/hr-karkuns-ai/translate-text';
import { translateSecurityText } from 'meteor/idreesia-common/server/business-logic/security-ai/translate-text';
import { AiUsageLogs } from 'meteor/idreesia-common/server/collections/hr';

const llm = vi.hoisted(() => ({ completeChat: vi.fn() }));
vi.mock('meteor/idreesia-common/server/ai/llm-client', async importOriginal => ({
  ...(await importOriginal<object>()),
  isLlmConfigured: () => true,
  completeChat: llm.completeChat,
}));

const user = { _id: 'u1' };
const usage = { inputTokens: 1000, outputTokens: 200, reasoningTokens: 0 };
const reply = (text: string, finishReason = 'stop') => ({ text, finishReason, usage });
const translation = (text: string) => reply(JSON.stringify({ translation: text }));
beforeEach(() => {
  llm.completeChat.mockReset();
});

describe.each([
  { feature: 'translation', translateText: translateHrText },
  { feature: 'karkun-translation', translateText: translateHrKarkunText },
  { feature: 'correspondence-translation', translateText: translateCorrespondenceText },
  { feature: 'security-translation', translateText: translateSecurityText },
])('$feature', ({ feature, translateText }) => {
  const translate = (text: string, targetLanguage = 'en') =>
    translateText({ text, targetLanguage }, user);

  it('translates in the direction asked for, and logs the spend', async () => {
    llm.completeChat.mockResolvedValue(translation(' Peace be upon you. '));
    expect(await translate(' السلام علیکم۔ ')).toBe('Peace be upon you.');
    const [system, message] = llm.completeChat.mock.calls[0][0].messages;
    expect(system.content).toContain('from Urdu to English');
    expect(JSON.parse(message.content)).toEqual({ text: 'السلام علیکم۔' });
    expect(await AiUsageLogs.findOneAsync({})).toMatchObject({
      userId: 'u1',
      feature,
      inputTokens: 1000,
      succeeded: true,
    });

    llm.completeChat.mockResolvedValue(translation('السلام علیکم۔'));
    await translate('Peace be upon you.', 'ur');
    expect(llm.completeChat.mock.calls[1][0].messages[0].content).toContain('from English to Urdu');
  });

  it('refuses a reply it cannot use, and still logs the spend', async () => {
    for (const [answer, problem] of [
      [reply('Sorry'), 'could not be translated'],
      [translation(' '), 'could not be translated'],
      [reply('{"translation": "Pea', 'length'), 'too long to translate'],
    ] as const) {
      llm.completeChat.mockResolvedValue(answer);
      await expect(translate('سلام')).rejects.toThrow(problem);
    }
    const logs = await AiUsageLogs.find({}).fetchAsync();
    expect(logs).toHaveLength(3);
    logs.forEach(log => expect(log).toMatchObject({ succeeded: false, inputTokens: 1000 }));
  });

  it('hides what the AI service says when it fails, and can be tried again', async () => {
    llm.completeChat.mockRejectedValueOnce(new Error('503 upstream'));
    await expect(translate('سلام')).rejects.toThrow('could not be translated');
    expect(await AiUsageLogs.findOneAsync({})).toMatchObject({ error: '503 upstream' });
    llm.completeChat.mockResolvedValue(translation('Peace'));
    expect(await translate('سلام')).toBe('Peace');
  });

  it('runs one translation of a user at a time', async () => {
    llm.completeChat.mockResolvedValue(translation('Peace'));
    const first = translate('سلام');
    await expect(translate('سلام')).rejects.toThrow('Wait for the current translation');
    expect(await first).toBe('Peace');
  });

  it('does not call the model for a text or language it cannot translate', async () => {
    await expect(translate('  ')).rejects.toThrow('nothing to translate');
    await expect(
      translate('a'.repeat(MAX_TRANSLATION_LENGTH + 1))
    ).rejects.toThrow('too long');
    await expect(translate('سلام', 'fr')).rejects.toThrow('Unknown language');
    await expect(translate('سلام', 'toString')).rejects.toThrow('Unknown language');
    expect(llm.completeChat).not.toHaveBeenCalled();
  });
});
