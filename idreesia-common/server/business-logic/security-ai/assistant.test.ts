import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MongoInternals } from 'meteor/mongo';

import { Permissions } from 'meteor/idreesia-common/constants';
import { setAiDbForTests } from 'meteor/idreesia-common/server/ai/ai-db';
import type { ToolLoopParams } from 'meteor/idreesia-common/server/ai/llm-client';
import {
  SecurityAiChats,
  SecurityAiQueryResults,
} from 'meteor/idreesia-common/server/collections/security';
import { AiUsageLogs } from 'meteor/idreesia-common/server/collections/hr';

import { type AssistantToolEvent, runAssistantTurn } from './assistant';
import { deleteOwnChat, listOwnChats, requireOwnChat } from './chats';
import { getOwnQueryResult, rerunQueryResult } from './query-results';

// The model is played by each test: it gets the tools and the prompt, and calls them.
const llm = vi.hoisted(() => ({ play: null as null | ((params: any) => Promise<string>) }));
vi.mock('meteor/idreesia-common/server/ai/llm-client', async importOriginal => {
  const actual = await importOriginal<typeof import('meteor/idreesia-common/server/ai/llm-client')>();
  return {
    ...actual,
    isLlmConfigured: () => true,
    runToolLoop: async (params: ToolLoopParams) => {
      const text = await llm.play!(params);
      Object.assign(params.usage!, { inputTokens: 1000, outputTokens: 100 });
      return { text, usage: params.usage, toolCallCount: 0, truncated: false };
    },
  };
});

const testDb = () => (MongoInternals as any).defaultRemoteCollectionDriver().mongo.client.db();
const user = {
  _id: 'u1',
  permissions: [Permissions.SECURITY_USE_AI_ASSISTANT, Permissions.SECURITY_VIEW_INCIDENTS],
};
const other = { ...user, _id: 'u2' };

const caller = (params: ToolLoopParams) => (name: string, args: unknown) =>
  params.executeTool({ id: 'x', name, arguments: JSON.stringify(args) });
const toolNames = (params: ToolLoopParams) => params.tools.map(tool => (tool as any).function.name);

beforeEach(async () => {
  const db = testDb();
  setAiDbForTests(db);
  await db.collection('common-people').insertMany([
    {
      _id: 'p1',
      isKarkun: true,
      isVisitor: false,
      sharedData: { name: 'Amina', cnicNumber: '35202-1234567-1', bloodGroup: 'B+' },
      karkunData: { ehadKarkun: true },
    },
    {
      _id: 'p2',
      isVisitor: true,
      sharedData: { name: 'Bilal', contactNumber1: '+923001234567' },
      visitorData: { city: 'Lahore', criminalRecord: 'Something' },
    },
  ]);
  await db.collection('security-incidents').insertMany([
    { _id: 'i1', incidentNo: 'INC-2026-0001', title: 'Lost child', status: 'reported', investigatorPersonId: 'p1', people: [{ role: 'witness', personId: 'p2', phoneNumber: '+923001234567' }] },
    { _id: 'i2', incidentNo: 'INC-2026-0002', title: 'Theft', status: 'closed' },
    { _id: 'i3', incidentNo: 'INC-2026-0003', title: 'Confidential matter', status: 'reported', isRestricted: true },
  ]);
});

afterEach(() => setAiDbForTests(null));

describe('runAssistantTurn', () => {
  it('answers from queries under the access policy, and keeps the chat, results and usage', async () => {
    const views: unknown[] = [];
    const tools: AssistantToolEvent[] = [];
    llm.play = async params => {
      expect(toolNames(params)).toEqual(['run_query', 'show_table', 'show_stats', 'show_incidents']);
      const call = caller(params);
      const found = await call('run_query', { collection: 'security-incidents', pipeline: [] });
      expect(found).toContain('Lost child');
      expect(found).not.toMatch(/92300|Confidential/);
      expect(await call('run_query', { collection: 'users', pipeline: [] })).toMatch(/^Error: .*not permitted/);
      const resultId = /resultId: (\S+)/.exec(found)![1];
      await call('show_table', { resultId, columns: [{ field: 'title', label: 'Title' }] });
      await call('show_incidents', { incidentIds: ['i1', 'i1'] });
      expect(await call('show_incidents', { incidentIds: ['i1', 'i3', 'nope'] })).toMatch(/not incidents: i3, nope/);
      expect(await call('show_incidents', { incidentIds: ['1', '2', '3', '4', '5', '6', '7'] })).toMatch(/at most 6/);
      expect(await call('search_sops', {})).toMatch(/unknown tool/);
      return 'One is open.';
    };

    const result = await runAssistantTurn(
      user,
      { message: 'What is open?' },
      { onView: view => views.push(view), onTool: event => tools.push(event) }
    );

    expect(views).toEqual([
      { type: 'table', resultId: expect.any(String), columns: [{ field: 'title', label: 'Title' }] },
      { type: 'incidents', incidentIds: ['i1'] },
    ]);
    expect(tools.map(tool => tool.status)).toEqual(['running', 'done', 'running', 'error']);
    const chat = await requireOwnChat(result.chatId, user);
    expect(chat.title).toBe('What is open?');
    expect(chat.messages.map(message => message.content)).toEqual(['What is open?', 'One is open.']);
    expect(chat.messages[1].views).toEqual(views);
    expect(await AiUsageLogs.findOneAsync({ feature: 'security-assistant' })).toMatchObject({
      userId: 'u1',
      succeeded: true,
      inputTokens: 1000,
    });
  });

  it('gives the name of a person a record refers to, and more only of a visitor to those who see visitors', async () => {
    const join = (localField: string) => ({
      collection: 'security-incidents',
      pipeline: [
        { $match: { _id: 'i1' } },
        { $lookup: { from: 'common-people', localField, foreignField: '_id', as: 'person' } },
        { $project: { person: 1 } },
      ],
    });
    const ask = async (permissions: string[]) => {
      let answers: string[] = [];
      llm.play = async params => {
        const call = caller(params);
        answers = [
          await call('run_query', join('investigatorPersonId')),
          await call('run_query', join('people.personId')),
          await call('run_query', { collection: 'common-people', pipeline: [] }),
        ];
        return 'Done';
      };
      await runAssistantTurn({ ...user, permissions: [...user.permissions, ...permissions] }, { message: 'Who?' });
      return answers;
    };

    let [investigator, witness, list] = await ask([]);
    expect(investigator).toContain('Amina');
    expect(investigator).not.toMatch(/35202|bloodGroup|karkunData|isKarkun/);
    expect(witness).toContain('Bilal');
    expect(witness).not.toMatch(/Lahore|92300/);
    expect(list).toMatch(/^Error: .*only read the names/);

    [investigator, witness, list] = await ask([Permissions.SECURITY_VIEW_VISITORS]);
    expect(investigator).toContain('Amina');
    expect(investigator).not.toMatch(/35202|bloodGroup|karkunData|isKarkun/);
    expect(witness).toContain('Lahore');
    expect(list).toContain('Bilal');
    expect(list).not.toContain('Amina');
    expect(witness + list).not.toMatch(/92300|Something/);
  });

  it('continues a chat with its earlier messages, but not someone else\'s', async () => {
    llm.play = async () => 'First answer';
    const { chatId } = await runAssistantTurn(user, { message: 'First' });
    llm.play = async params => params.messages.slice(1).map((message: any) => message.content).join(' | ');
    const next = await runAssistantTurn(user, { chatId, message: 'Second' });
    expect(next).toMatchObject({ chatId, text: 'First | First answer | Second' });
    await expect(runAssistantTurn(other, { chatId, message: 'Mine?' })).rejects.toThrow('Chat not found');
  });

  it('has no tools for a user who can only use the assistant', async () => {
    llm.play = async params => {
      expect(params.tools).toEqual([]);
      expect(params.maxToolCalls).toBe(0);
      expect(params.messages[0].content).not.toContain('# Data dictionary');
      return "I can't see that.";
    };
    await runAssistantTurn(
      { _id: 'u3', permissions: [Permissions.SECURITY_USE_AI_ASSISTANT] },
      { message: 'What is open?' }
    );
  });

  it('refuses an empty or too long question', async () => {
    await expect(runAssistantTurn(user, { message: '  ' })).rejects.toThrow('Type a question');
    await expect(runAssistantTurn(user, { message: 'x'.repeat(4001) })).rejects.toThrow('at most 4000');
  });

  it('logs a failed answer and lets the user ask again', async () => {
    llm.play = async () => {
      throw new Error('model down');
    };
    await expect(runAssistantTurn(user, { message: 'Hello' })).rejects.toThrow('model down');
    expect(await AiUsageLogs.findOneAsync({ succeeded: false })).toMatchObject({ error: 'model down' });
    llm.play = async () => 'Back';
    expect((await runAssistantTurn(user, { message: 'Hello' })).text).toBe('Back');
  });
});

describe('chats and stored results', () => {
  it('belong to their owner', async () => {
    let resultId = '';
    llm.play = async params => {
      const text = await caller(params)('run_query', {
        collection: 'security-incidents',
        pipeline: [{ $match: { status: 'closed' } }],
      });
      resultId = /resultId: (\S+)/.exec(text)![1];
      return 'Done';
    };
    const { chatId } = await runAssistantTurn(user, { message: 'Closed ones' });

    expect(await getOwnQueryResult(resultId, other)).toBeNull();
    await expect(rerunQueryResult(resultId, other)).rejects.toThrow('not found');
    expect(await listOwnChats(other)).toEqual([]);
    await expect(deleteOwnChat(chatId, other)).rejects.toThrow('Chat not found');

    // Expired: it can be run again under the same id, with the permissions of that moment.
    await SecurityAiQueryResults.updateAsync(resultId, {
      $set: { createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000) },
    });
    expect(await getOwnQueryResult(resultId, user)).toBeNull();
    await expect(rerunQueryResult(resultId, { _id: 'u1', permissions: [] })).rejects.toThrow('not permitted');
    expect(await rerunQueryResult(resultId, user)).toMatchObject({ _id: resultId, rowCount: 1 });

    await deleteOwnChat(chatId, user);
    expect(await SecurityAiChats.find().countAsync()).toBe(0);
  });
});
