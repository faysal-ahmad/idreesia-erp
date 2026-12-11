import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AiUsageLogs, HrDocuments, Jobs } from 'meteor/idreesia-common/server/collections/hr';
import { HR_AI_DEFAULTS } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';

import { draftDocumentContent, draftNcr, reviewDocumentContent, stripTitleHeading } from './drafting';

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
    getHrAiSettings: async () => ({ ...actual.HR_AI_DEFAULTS, ...llm.settings }),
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
  await HrDocuments.insertAsync({
    _id: 'd1',
    documentNo: 'HR-SOP-001',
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

describe('draftDocumentContent', () => {
  it('writes a document from notes, without its title, and logs the spend', async () => {
    llm.completeChat.mockResolvedValue(
      reply(JSON.stringify({ content: '# Kitchen hygiene\n\n## 1. Purpose\nKeep it clean.', changeSummary: '' }))
    );
    const draft = await draftDocumentContent(user, { documentId: 'd1', notes: 'Daily cleaning' });
    expect(draft).toEqual({ content: '## 1. Purpose\nKeep it clean.', changeSummary: null, warning: null });
    expect(llm.completeChat.mock.calls[0][0]).toMatchObject({ json: true, model: HR_AI_DEFAULTS.draftingModel });
    expect(sentPrompt()).toContain('Write the document from scratch');
    expect(sentPrompt()).toContain('4. Procedure');
    const [log] = await AiUsageLogs.find({}).fetchAsync();
    expect(log).toMatchObject({ userId: 'u1', feature: 'drafting', succeeded: true, inputTokens: 1000 });
    expect(log.costUsd).toBeGreaterThan(0);
  });

  it('revises the given text, fenced as data', async () => {
    llm.completeChat.mockResolvedValue(
      reply(JSON.stringify({ content: '## 1. Purpose\nNew', changeSummary: 'Added gloves.' }))
    );
    const draft = await draftDocumentContent(user, {
      documentId: 'd1',
      notes: 'Add gloves',
      baseContent: '## 1. Purpose\nOld',
    });
    expect(draft.changeSummary).toBe('Added gloves.');
    expect(sentPrompt()).toContain('<document>\n## 1. Purpose\nOld\n</document>');
  });

  it('logs a failed call', async () => {
    llm.completeChat.mockResolvedValue(reply('{"content": "cut', 'length'));
    await expect(draftDocumentContent(user, { documentId: 'd1', notes: 'x' })).rejects.toThrow(/too long/);
    expect(await AiUsageLogs.find({ succeeded: false }).countAsync()).toBe(1);
  });

  it('needs notes or text, and an existing document', async () => {
    await expect(draftDocumentContent(user, { documentId: 'd1' })).rejects.toThrow(/what the document/);
    await expect(draftDocumentContent(user, { documentId: 'nope', notes: 'x' })).rejects.toThrow(/not found/);
    expect(llm.completeChat).not.toHaveBeenCalled();
  });
});

describe('reviewDocumentContent', () => {
  it('returns the suggestions as Markdown', async () => {
    llm.completeChat.mockResolvedValue(reply('Mostly clear.\n1. Say who checks.'));
    const result = await reviewDocumentContent(user, { documentId: 'd1', content: 'Clean daily.' });
    expect(result.review).toBe('Mostly clear.\n1. Say who checks.');
  });
});

describe('draftNcr', () => {
  beforeEach(async () => {
    await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  });

  it('keeps only valid choices and matches the job by name', async () => {
    llm.completeChat.mockResolvedValue(
      reply(
        JSON.stringify({
          title: 'Food left uncovered',
          source: 'incident',
          severity: 'serious',
          description: 'Cooked food was left uncovered overnight.',
          job: 'cook',
        })
      )
    );
    const draft = await draftNcr(user, { text: 'The cook left food out overnight' });
    expect(draft).toEqual({
      title: 'Food left uncovered',
      source: 'incident',
      severity: null,
      description: 'Cooked food was left uncovered overnight.',
      jobId: 'cook',
      warning: null,
    });
    expect(sentPrompt()).toContain('Jobs: Cook');
  });
});
