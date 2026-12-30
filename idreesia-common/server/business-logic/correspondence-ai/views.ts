import {
  CORRESPONDENCE_AI_MAX_CONVERSATION_CARDS,
  CorrespondenceAiViewType,
} from 'meteor/idreesia-common/constants/correspondence/ai';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';
import type {
  CorrespondenceAiView as AiView,
  CorrespondenceAiViewField as AiViewField,
} from 'meteor/idreesia-common/server/collections/correspondence';
import type { LlmTool } from 'meteor/idreesia-common/server/ai/llm-client';

/*
 * How the assistant shows a query result below its answer: a table of its
 * rows, or a few headline numbers from its first row. The model only names a
 * result (by the id run_query returned) and which fields to show; the rows
 * are fetched by the browser from the stored result, so the numbers shown are
 * the query's, never the model's.
 *
 * show_conversations shows cards of conversations the model found with run_query, with
 * links to them and their people. The browser loads each through the normal
 * conversation query, under the user's own permissions.
 */

const MAX_COLUMNS = 12;
const MAX_STATS = 6;
const TITLE_LENGTH = 120;

const FIELDS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      field: { type: 'string', description: 'A field of the rows; dotted for a nested one, e.g. "_id.state"' },
      label: { type: 'string', description: 'The heading to show' },
    },
    required: ['field', 'label'],
  },
};

export const SHOW_TABLE_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'show_table',
    description:
      'Show the rows of a run_query result as a table below your answer, instead of writing a long Markdown table. ' +
      'Use it when the answer is a list of more than about 5 rows.',
    parameters: {
      type: 'object',
      properties: {
        resultId: { type: 'string', description: 'The resultId run_query returned' },
        title: { type: 'string', description: 'A short title for the table' },
        columns: { ...FIELDS_SCHEMA, description: `The columns to show, in order (at most ${MAX_COLUMNS}). No ids.` },
      },
      required: ['resultId', 'columns'],
    },
  },
};

export const SHOW_STATS_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'show_stats',
    description:
      'Show a few headline numbers from the first row of a run_query result as tiles below your answer, ' +
      'e.g. totals from a $group with _id: null.',
    parameters: {
      type: 'object',
      properties: {
        resultId: { type: 'string', description: 'The resultId run_query returned' },
        title: { type: 'string' },
        stats: { ...FIELDS_SCHEMA, description: `The values to show (at most ${MAX_STATS})` },
      },
      required: ['resultId', 'stats'],
    },
  },
};

export const SHOW_CONVERSATIONS_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'show_conversations',
    description:
      'Show cards of conversations (number, people, issue categories, state, with links to open them) ' +
      'below your answer. Use it when the answer is about one or a few particular conversations. ' +
      'Find their _id values with run_query on correspondence-conversations first.',
    parameters: {
      type: 'object',
      properties: {
        conversationIds: {
          type: 'array',
          items: { type: 'string' },
          description: `The _id of each conversation to show (at most ${CORRESPONDENCE_AI_MAX_CONVERSATION_CARDS})`,
        },
        title: { type: 'string', description: 'A short title, if more than one is shown' },
      },
      required: ['conversationIds'],
    },
  },
};

export const VIEW_TOOL_NAMES = ['show_table', 'show_stats', 'show_conversations'];

const cleanTitle = (title: unknown) =>
  typeof title === 'string' && title.trim() ? { title: title.trim().slice(0, TITLE_LENGTH) } : {};

/** Checks a show_conversations call. Returns the view, or an error for the model. */
export async function parseConversationsView(
  args: Record<string, unknown>
): Promise<AiView | string> {
  const given = Array.isArray(args.conversationIds) ? args.conversationIds : [];
  const ids = Array.from(
    new Set(given.filter((id): id is string => typeof id === 'string' && /^\w{1,40}$/.test(id)))
  );
  if (!ids.length) return 'Error: give conversationIds, the _id of each conversation to show.';
  if (ids.length > CORRESPONDENCE_AI_MAX_CONVERSATION_CARDS) {
    return `Error: show at most ${CORRESPONDENCE_AI_MAX_CONVERSATION_CARDS} conversations; use show_table for a longer list.`;
  }
  const found = await CorrespondenceConversations.find(
    { _id: { $in: ids } },
    { fields: { _id: 1 } }
  ).fetchAsync();
  const known = new Set(found.map(conversation => conversation._id));
  const unknown = ids.filter(id => !known.has(id));
  if (unknown.length) {
    return `Error: not conversations: ${unknown.join(', ')}. Use _id values from correspondence-conversations.`;
  }
  return { type: CorrespondenceAiViewType.CONVERSATIONS, conversationIds: ids, ...cleanTitle(args.title) };
}

function cleanFields(value: unknown, max: number): AiViewField[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is { field: unknown; label?: unknown } => !!item && typeof item === 'object')
    .map(item => {
      const field = typeof item.field === 'string' ? item.field.trim() : '';
      const label = typeof item.label === 'string' && item.label.trim() ? item.label.trim() : field;
      return { field, label: label.slice(0, 60) };
    })
    .filter(item => /^[\w$][\w$.-]{0,99}$/.test(item.field))
    .slice(0, max);
}

/**
 * Checks a show_table / show_stats call. Returns the view to show, or an
 * error message for the model.
 */
export function parseView(
  name: string,
  args: Record<string, unknown>,
  resultIds: ReadonlySet<string>
): AiView | string {
  const resultId = typeof args.resultId === 'string' ? args.resultId : '';
  if (!resultIds.has(resultId)) {
    return 'Error: unknown resultId. Use the resultId of a run_query result from this answer.';
  }
  const title = cleanTitle(args.title);
  if (name === 'show_table') {
    const columns = cleanFields(args.columns, MAX_COLUMNS);
    if (!columns.length) return 'Error: give at least one column, as {"field", "label"}.';
    return { type: CorrespondenceAiViewType.TABLE, resultId, ...title, columns };
  }
  const stats = cleanFields(args.stats, MAX_STATS);
  if (!stats.length) return 'Error: give at least one value, as {"field", "label"}.';
  return { type: CorrespondenceAiViewType.STATS, resultId, ...title, stats };
}
