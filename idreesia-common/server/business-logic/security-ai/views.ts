import {
  SECURITY_AI_MAX_INCIDENT_CARDS,
  SecurityAiViewType,
} from 'meteor/idreesia-common/constants/security/ai';
import { SecurityIncidents } from 'meteor/idreesia-common/server/collections/security';
import type {
  SecurityAiView as AiView,
  SecurityAiViewField as AiViewField,
} from 'meteor/idreesia-common/server/collections/security';
import type { LlmTool } from 'meteor/idreesia-common/server/ai/llm-client';

import { type AiAccess, canReadCollection, forcedFilter } from './access-policy';

/*
 * How the assistant shows a query result below its answer: a table of its
 * rows, or a few headline numbers from its first row. The model only names a
 * result (by the id run_query returned) and which fields to show; the rows
 * are fetched by the browser from the stored result, so the numbers shown are
 * the query's, never the model's.
 *
 * show_incidents shows cards of incidents the model found with run_query, with links to
 * them. The browser loads each through the normal incident query, under the user's own
 * permissions.
 */

const INCIDENTS = 'security-incidents';
const MAX_COLUMNS = 12;
const MAX_STATS = 6;
const TITLE_LENGTH = 120;

const FIELDS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      field: { type: 'string', description: 'A field of the rows; dotted for a nested one, e.g. "_id.status"' },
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

export const SHOW_INCIDENTS_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'show_incidents',
    description:
      'Show cards of incidents (number, title, category, severity, status, with links to open them) ' +
      'below your answer. Use it when the answer is about one or a few particular incidents. ' +
      'Find their _id values with run_query on security-incidents first.',
    parameters: {
      type: 'object',
      properties: {
        incidentIds: {
          type: 'array',
          items: { type: 'string' },
          description: `The _id of each incident to show (at most ${SECURITY_AI_MAX_INCIDENT_CARDS})`,
        },
        title: { type: 'string', description: 'A short title, if more than one is shown' },
      },
      required: ['incidentIds'],
    },
  },
};

export const VIEW_TOOL_NAMES = ['show_table', 'show_stats', 'show_incidents'];

const cleanTitle = (title: unknown) =>
  typeof title === 'string' && title.trim() ? { title: title.trim().slice(0, TITLE_LENGTH) } : {};

/** Checks a show_incidents call. Returns the view, or an error for the model. */
export async function parseIncidentsView(
  args: Record<string, unknown>,
  access: AiAccess
): Promise<AiView | string> {
  const given = Array.isArray(args.incidentIds) ? args.incidentIds : [];
  const ids = Array.from(
    new Set(given.filter((id): id is string => typeof id === 'string' && /^\w{1,40}$/.test(id)))
  );
  if (!ids.length) return 'Error: give incidentIds, the _id of each incident to show.';
  if (ids.length > SECURITY_AI_MAX_INCIDENT_CARDS) {
    return `Error: show at most ${SECURITY_AI_MAX_INCIDENT_CARDS} incidents; use show_table for a longer list.`;
  }
  if (!canReadCollection(access, INCIDENTS)) return 'Error: this user is not permitted to see incidents.';
  const found = await SecurityIncidents.find(
    { ...forcedFilter(access, INCIDENTS), _id: { $in: ids } },
    { fields: { _id: 1 } }
  ).fetchAsync();
  const known = new Set(found.map(incident => incident._id));
  const unknown = ids.filter(id => !known.has(id));
  if (unknown.length) {
    return `Error: not incidents: ${unknown.join(', ')}. Use _id values from security-incidents.`;
  }
  return { type: SecurityAiViewType.INCIDENTS, incidentIds: ids, ...cleanTitle(args.title) };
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
    return { type: SecurityAiViewType.TABLE, resultId, ...title, columns };
  }
  const stats = cleanFields(args.stats, MAX_STATS);
  if (!stats.length) return 'Error: give at least one value, as {"field", "label"}.';
  return { type: SecurityAiViewType.STATS, resultId, ...title, stats };
}
