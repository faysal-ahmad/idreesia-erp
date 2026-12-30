import {
  CONVERSATION_STATES,
  ConversationState,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  CorrespondencePeople,
  CorrespondenceConversations,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { correspondenceError, parseDate, toPage, type PageInput } from './internal';
import { personMatches } from './search-people';

/* The lists of conversations: all of them, and those in one state. */

export interface ConversationFilter extends PageInput {
  /** Conversation number, or the name, phone number or CNIC of either person. */
  searchText?: string | null;
  issueCategoryIds?: string[] | null;
  /** Dates are on or after / before. */
  followUpFrom?: string | null;
  followUpTo?: string | null;
  startedFrom?: string | null;
  startedTo?: string | null;
  closedFrom?: string | null;
  closedTo?: string | null;
}

/** The condition for a date on or after / before; nothing when neither is given. */
const dateRange = (field: string, from?: string | null, to?: string | null) => {
  const $gte = parseDate(from);
  const $lte = parseDate(to);
  if (!$gte && !$lte) return {};
  return { [field]: { ...($gte ? { $gte } : {}), ...($lte ? { $lte } : {}) } };
};

async function findPage(
  states: ConversationStateValue[],
  filter: ConversationFilter,
  sort: Record<string, 1 | -1>
) {
  const { skip, limit } = toPage(filter);

  let selector: Record<string, unknown> = {
    ...(states.length ? { state: { $in: states } } : {}),
    ...(filter.issueCategoryIds?.length
      ? { issueCategoryIds: { $in: filter.issueCategoryIds } }
      : {}),
    ...dateRange('followUpDate', filter.followUpFrom, filter.followUpTo),
    ...dateRange('startedAt', filter.startedFrom, filter.startedTo),
    ...dateRange('closedAt', filter.closedFrom, filter.closedTo),
  };
  const text = filter.searchText?.trim();
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    // Only the people of the conversations being searched.
    const candidates = await CorrespondenceConversations.find(selector, {
      fields: { personWithIssueId: 1, personReportingId: 1 },
    }).fetchAsync();
    const people = await CorrespondencePeople.find(
      {
        _id: {
          $in: [
            ...new Set(
              candidates.flatMap(item => [item.personWithIssueId, item.personReportingId])
            ),
          ],
        },
        ...personMatches(text),
      },
      { fields: { _id: 1 } }
    ).fetchAsync();
    const personIds = people.map(person => person._id as string);
    selector = {
      ...selector,
      $or: [
        { conversationNumber: pattern },
        { personWithIssueId: { $in: personIds } },
        { personReportingId: { $in: personIds } },
      ],
    };
  }

  const [data, totalResults] = await Promise.all([
    CorrespondenceConversations.find(selector, {
      sort: { ...sort, _id: 1 },
      skip,
      limit,
    }).fetchAsync(),
    CorrespondenceConversations.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** Every conversation, latest activity first, optionally only those in some states. */
export const searchConversations = ({
  states,
  ...filter
}: ConversationFilter & { states?: string[] | null }) =>
  findPage(
    (states ?? []) as ConversationStateValue[],
    filter,
    { lastActivityAt: -1 }
  );

const STATE_ORDER: Partial<Record<ConversationStateValue, Record<string, 1 | -1>>> = {
  // Due first.
  [ConversationState.PENDING_FOLLOWUP]: { followUpDate: 1 },
  // Closed last.
  [ConversationState.CLOSED]: { closedAt: -1 },
};

/** The conversations in one state, for working through: the one waiting longest first. */
export async function searchConversationsInState({
  state,
  ...filter
}: ConversationFilter & { state: string }) {
  const known = CONVERSATION_STATES.find(item => item === state);
  if (!known) throw correspondenceError('BAD_USER_INPUT', 'There is no such state.');
  return findPage([known], filter, STATE_ORDER[known] ?? { stateSince: 1 });
}
