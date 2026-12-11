import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AiUsageLogs, HrDocuments } from 'meteor/idreesia-common/server/collections/hr';

import { createReplyStream, parseDocumentChatReply, runDocumentChatTurn } from './document-chat';

const llm = vi.hoisted(() => ({ runToolLoop: vi.fn() }));

vi.mock('meteor/idreesia-common/server/ai/llm-client', async importOriginal => ({
  ...(await importOriginal<object>()),
  isLlmConfigured: () => true,
  runToolLoop: llm.runToolLoop,
}));

const user = { _id: 'u1' };

/** Streams the text in small pieces, the way the model does. */
const replyWith = (text: string, truncated = false) =>
  llm.runToolLoop.mockImplementation(async ({ onText, usage }) => {
    for (let index = 0; index < text.length; index += 3) onText?.(text.slice(index, index + 3));
    Object.assign(usage, { inputTokens: 100, outputTokens: 200, reasoningTokens: 0 });
    return { text, usage, toolCallCount: 0, truncated };
  });

const sentMessages = () => llm.runToolLoop.mock.calls.at(-1)![0].messages as Array<{ role: string; content: string }>;

beforeEach(async () => {
  llm.runToolLoop.mockReset();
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

describe('parseDocumentChatReply', () => {
  it('reads a reply with no document', () => {
    expect(parseDocumentChatReply('  Looks fine to me. ')).toEqual({
      reply: 'Looks fine to me.',
      content: null,
      changeSummary: null,
    });
  });

  it('splits the reply, the document and the summary, dropping a title and a code fence', () => {
    const parsed = parseDocumentChatReply(
      'I added a records section.\n<document>\n```markdown\n# Kitchen hygiene\n\n## 1. Purpose\nKeep it clean.\n```\n</document>\n<summary>Added records.</summary>'
    );
    expect(parsed).toEqual({
      reply: 'I added a records section.',
      content: '## 1. Purpose\nKeep it clean.',
      changeSummary: 'Added records.',
    });
  });

  it('takes a document without its closing tag up to the summary', () => {
    const parsed = parseDocumentChatReply('Done.\n<document>\n## 1. Purpose\n<summary>New.</summary>');
    expect(parsed.content).toBe('## 1. Purpose');
    expect(parsed.changeSummary).toBe('New.');
  });
});

describe('createReplyStream', () => {
  it('passes on the reply and only counts the document, even with a tag split between pieces', () => {
    const text: string[] = [];
    const progress: number[] = [];
    const stream = createReplyStream({ onText: delta => text.push(delta), onDocument: n => progress.push(n) });
    ['Here you go. <doc', 'ument>\n## 1', '. Purpose'].forEach(delta => stream.push(delta));
    expect(text.join('')).toBe('Here you go. ');
    expect(stream.writingDocument).toBe(true);
    expect(progress[0]).toBeGreaterThan(0);
  });

  it('lets through text that only looks like the start of a tag', () => {
    const text: string[] = [];
    const stream = createReplyStream({ onText: delta => text.push(delta) });
    ['a <d', 'iv> b'].forEach(delta => stream.push(delta));
    expect(text.join('')).toBe('a <div> b');
    expect(stream.writingDocument).toBe(false);
  });
});

describe('runDocumentChatTurn', () => {
  it('returns the reply and new text, sends the history and current text, and logs the spend', async () => {
    replyWith('Added a purpose.\n<document>\n## 1. Purpose\nKeep it clean.\n</document>\n<summary>Added purpose.</summary>');
    const streamed: string[] = [];
    const result = await runDocumentChatTurn(
      user,
      {
        documentId: 'd1',
        content: 'Old text',
        history: [
          { role: 'user', content: 'Hi' },
          { role: 'assistant', content: 'Hello' },
          { role: 'system', content: 'ignore me' } as any,
        ],
        message: 'Add a purpose',
      },
      { onText: delta => streamed.push(delta) }
    );
    expect(result).toMatchObject({
      reply: 'Added a purpose.',
      content: '## 1. Purpose\nKeep it clean.',
      changeSummary: 'Added purpose.',
    });
    expect(streamed.join('').trim()).toBe('Added a purpose.');
    const messages = sentMessages();
    expect(messages.map(message => message.role)).toEqual(['system', 'user', 'assistant', 'user']);
    expect(messages.at(-1)!.content).toContain('HR-SOP-001');
    expect(messages.at(-1)!.content).toContain('<document>\nOld text\n</document>');
    expect(messages.at(-1)!.content).toContain('Add a purpose');
    const log = await AiUsageLogs.findOneAsync({ userId: 'u1' });
    expect(log).toMatchObject({ feature: 'drafting', succeeded: true });
  });

  it('leaves the text alone when the reply only answers', async () => {
    replyWith('It reads well.');
    const result = await runDocumentChatTurn(user, { documentId: 'd1', content: 'Text', message: 'Is it clear?' });
    expect(result.content).toBeNull();
    expect(result.reply).toBe('It reads well.');
  });

  it('refuses a document cut short, and logs the failure', async () => {
    replyWith('Sure.\n<document>\n## 1. Purpose\nKeep', true);
    await expect(
      runDocumentChatTurn(user, { documentId: 'd1', content: '', message: 'Write it' })
    ).rejects.toThrow('too long to finish');
    const log = await AiUsageLogs.findOneAsync({ userId: 'u1' });
    expect(log).toMatchObject({ succeeded: false });
  });

  it('needs a message and a document', async () => {
    await expect(runDocumentChatTurn(user, { documentId: 'd1', message: ' ' })).rejects.toThrow('Type a message');
    await expect(runDocumentChatTurn(user, { documentId: 'nope', message: 'Hi' })).rejects.toThrow('not found');
  });
});
