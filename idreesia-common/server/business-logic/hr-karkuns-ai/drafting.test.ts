import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AiUsageLogs, KarkunDocuments } from 'meteor/idreesia-common/server/collections/hr';
import { HR_AI_DEFAULTS } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';

import { reviewDocumentContent, stripTitleHeading } from './drafting';

const llm = vi.hoisted(() => ({
  completeChat: vi.fn(),
  settings: {},
}));

vi.mock('meteor/idreesia-common/server/ai/llm-client', async importOriginal => ({
  ...(await importOriginal<object>()),
  isLlmConfigured: () => true,
  completeChat: llm.completeChat,
}));

vi.mock('meteor/idreesia-common/server/business-logic/admin/system-settings', async importOriginal => {
  const actual = await importOriginal<typeof import('meteor/idreesia-common/server/business-logic/admin/system-settings')>();
  return {
    ...actual,
    getHrKarkunAiSettings: async () => ({ ...actual.HR_AI_DEFAULTS, ...llm.settings }),
  };
});

const user = { _id: 'u1' };
const usage = { inputTokens: 1000, outputTokens: 2000, reasoningTokens: 500 };
const reply = (text: string, finishReason = 'stop') => ({ text, finishReason, usage });
const sentPrompt = () => {
  const [{ messages }] = llm.completeChat.mock.calls.at(-1)!;
  return messages.map((message: { content: string }) => message.content).join('\n');
};

beforeEach(async () => {
  llm.completeChat.mockReset();
  llm.settings = {};
  await KarkunDocuments.insertAsync({
    _id: 'd1',
    documentNo: 'KR-SOP-001',
    title: 'Kitchen hygiene',
    category: 'sop',
    reviewIntervalMonths: 12,
    status: 'active',
    version: 1,
  } as any);
});

describe('stripTitleHeading', () => {
  it('drops a leading title line only', () => {
    expect(stripTitleHeading('# Kitchen hygiene\n\n## 1. Purpose\nText')).toBe('## 1. Purpose\nText');
    expect(stripTitleHeading('## 1. Purpose\nText')).toBe('## 1. Purpose\nText');
  });
});

describe('reviewDocumentContent', () => {
  it('returns the suggestions as Markdown', async () => {
    llm.completeChat.mockResolvedValue(reply('Mostly clear.\n1. Say who checks.'));
    const result = await reviewDocumentContent(user, { documentId: 'd1', content: 'Clean daily.' });
    expect(result.review).toBe('Mostly clear.\n1. Say who checks.');
    expect(llm.completeChat.mock.calls[0][0]).toMatchObject({ model: HR_AI_DEFAULTS.draftingModel });
    expect(sentPrompt()).toContain('<document>\nClean daily.\n</document>');
    const [log] = await AiUsageLogs.find({}).fetchAsync();
    expect(log).toMatchObject({ userId: 'u1', feature: 'karkun-drafting', succeeded: true, inputTokens: 1000 });
    expect(log.costUsd).toBeGreaterThan(0);
  });

  it('reviews Urdu text with Urdu-specific checks, and refuses another language', async () => {
    llm.completeChat.mockResolvedValue(reply('Clear.'));
    await reviewDocumentContent(user, { documentId: 'd1', content: 'روزانہ صفائی۔', language: 'ur' });
    const system = llm.completeChat.mock.calls[0][0].messages[0].content as string;
    expect(system).toContain('This is the Urdu version of the document');
    await expect(
      reviewDocumentContent(user, { documentId: 'd1', content: 'x', language: 'fr' })
    ).rejects.toThrow('English or Urdu');
  });

  it('uses the drafting output limit from the AI settings', async () => {
    llm.completeChat.mockResolvedValue(reply('Clear.'));
    await reviewDocumentContent(user, { documentId: 'd1', content: 'x' });
    expect(llm.completeChat.mock.calls[0][0]).toMatchObject({ maxTokens: HR_AI_DEFAULTS.draftingMaxTokens });
    llm.settings = { draftingMaxTokens: 24000 };
    await reviewDocumentContent(user, { documentId: 'd1', content: 'x' });
    expect(llm.completeChat.mock.calls[1][0]).toMatchObject({ maxTokens: 24000 });
  });

  it('logs a failed call', async () => {
    llm.completeChat.mockResolvedValue(reply('Mostly', 'length'));
    await expect(reviewDocumentContent(user, { documentId: 'd1', content: 'x' })).rejects.toThrow(/review could not finish/);
    expect(await AiUsageLogs.find({ succeeded: false }).countAsync()).toBe(1);
  });

  it('needs text, and an existing document', async () => {
    await expect(reviewDocumentContent(user, { documentId: 'd1', content: ' ' })).rejects.toThrow(/no text/);
    await expect(reviewDocumentContent(user, { documentId: 'nope', content: 'x' })).rejects.toThrow(/not found/);
    expect(llm.completeChat).not.toHaveBeenCalled();
  });
});
