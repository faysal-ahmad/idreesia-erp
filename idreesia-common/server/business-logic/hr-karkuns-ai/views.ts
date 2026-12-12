import {
  HR_KARKUN_AI_MAX_KARKUN_CARDS,
  HrKarkunAiViewType,
} from 'meteor/idreesia-common/constants/hr/karkun-ai';
import { People } from 'meteor/idreesia-common/server/collections/common';
import type {
  KarkunAiView as AiView,
  KarkunAiViewField as AiViewField,
} from 'meteor/idreesia-common/server/collections/hr';
import type { LlmTool } from 'meteor/idreesia-common/server/ai/llm-client';

import { type AiAccess, karkunPeopleFilter } from './access-policy';

/*
 * How the assistant shows a query result below its answer: a table of its
 * rows, or a few headline numbers from its first row. The model only names a
 * result (by the id run_query returned) and which fields to show; the rows
 * are fetched by the browser from the stored result, so the numbers shown are
 * the query's, never the model's.
 *
 * show_karkun shows karkun cards (photo, name, teams) for people the model
 * found with run_query. The browser loads each card through the normal
 * karkun query, under the user's own permissions; the photo never goes
 * through the model.
 */

const MAX_COLUMNS = 12;
const MAX_STATS = 6;
const TITLE_LENGTH = 120;

const FIELDS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      field: { type: 'string', description: 'A field of the rows; dotted for a nested one, e.g. "_id.duty"' },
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

export const SHOW_KARKUN_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'show_karkun',
    description:
      "Show karkun cards (photo, name, father's name, teams, a link to their page) below your answer. " +
      'Use it when the user asks to see a karkun, their profile or their photo. ' +
      "Find the people's _id values with run_query on common-people first.",
    parameters: {
      type: 'object',
      properties: {
        personIds: {
          type: 'array',
          items: { type: 'string' },
          description: `The common-people _id of each karkun to show (at most ${HR_KARKUN_AI_MAX_KARKUN_CARDS})`,
        },
        title: { type: 'string', description: 'A short title, if more than one karkun is shown' },
      },
      required: ['personIds'],
    },
  },
};

export const VIEW_TOOL_NAMES = ['show_table', 'show_stats', 'show_karkun'];

/**
 * Checks a show_karkun call: every id must be a karkun the assistant may show
 * (a current karkun of Multan). Returns the view, or an error for the model.
 */
export async function parseKarkunView(
  args: Record<string, unknown>,
  access: Pick<AiAccess, 'cityLocationId'>
): Promise<AiView | string> {
  const ids = Array.isArray(args.personIds)
    ? Array.from(new Set(args.personIds.filter((id): id is string => typeof id === 'string' && /^\w{1,40}$/.test(id))))
    : [];
  if (!ids.length) return 'Error: give personIds, the common-people _id of each karkun to show.';
  if (ids.length > HR_KARKUN_AI_MAX_KARKUN_CARDS) {
    return `Error: show at most ${HR_KARKUN_AI_MAX_KARKUN_CARDS} karkuns; use show_table for a longer list.`;
  }
  const found = await People.find(
    { _id: { $in: ids }, ...karkunPeopleFilter(access) },
    { fields: { _id: 1 } }
  ).fetchAsync();
  const known = new Set(found.map(person => person._id));
  const unknown = ids.filter(id => !known.has(id));
  if (unknown.length) return `Error: not karkuns: ${unknown.join(', ')}. Use _id values from common-people.`;
  const title = typeof args.title === 'string' && args.title.trim() ? args.title.trim().slice(0, TITLE_LENGTH) : undefined;
  return { type: HrKarkunAiViewType.KARKUN, personIds: ids, ...(title ? { title } : {}) };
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
  const title = typeof args.title === 'string' && args.title.trim() ? args.title.trim().slice(0, TITLE_LENGTH) : undefined;
  if (name === 'show_table') {
    const columns = cleanFields(args.columns, MAX_COLUMNS);
    if (!columns.length) return 'Error: give at least one column, as {"field", "label"}.';
    return { type: HrKarkunAiViewType.TABLE, resultId, ...(title ? { title } : {}), columns };
  }
  const stats = cleanFields(args.stats, MAX_STATS);
  if (!stats.length) return 'Error: give at least one value, as {"field", "label"}.';
  return { type: HrKarkunAiViewType.STATS, resultId, ...(title ? { title } : {}), stats };
}
