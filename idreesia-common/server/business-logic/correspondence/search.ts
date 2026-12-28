import {
  CONVERSATION_STATES,
  ConversationState,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  CorrespondenceCustomers,
  CorrespondenceEntries,
  CorrespondenceConversations,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';
import { toMobileSearchDigits } from 'meteor/idreesia-common/utilities/mobile-number';

import { correspondenceError, parseDate } from './internal';

/* The lists of conversations: all of them, and those in one state. */

export interface ConversationFilter {
  /**
   * Conversation number, person's name, phone number or CNIC. Among all conversations also
   * text of the conversation.
   */
  searchText?: string | null;
  issueCategoryIds?: string[] | null;
  /** Dates are on or after / before. */
  followUpFrom?: string | null;
  followUpTo?: string | null;
  startedFrom?: string | null;
  startedTo?: string | null;
  closedFrom?: string | null;
  closedTo?: string | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

const toInt = (value: string | null | undefined, fallback: number) => {
  const number = parseInt(value ?? '', 10);
  return Number.isNaN(number) ? fallback : number;
};

/** The condition for a date on or after / before; nothing when neither is given. */
const dateRange = (field: string, from?: string | null, to?: string | null) => {
  const $gte = parseDate(from);
  const $lte = parseDate(to);
  if (!$gte && !$lte) return {};
  return { [field]: { ...($gte ? { $gte } : {}), ...($lte ? { $lte } : {}) } };
};

/** Part of a CNIC, with or without its dashes; null for anything else. */
const cnicPattern = (text: string) => {
  const digits = text.replace(/[\s-]/g, '');
  return /^\d{4,13}$/.test(digits) ? { $regex: digits.split('').join('-?') } : null;
};

/** The text as part of an entry's text, also where a message has it escaped as Markdown. */
const entryPattern = (text: string) => ({
  $regex: [...text]
    .map(char => (/[!-/:-@[-`{-~]/.test(char) ? `\\\\?${escapeRegExp(char)}` : escapeRegExp(char)))
    .join(''),
  $options: 'i',
});

async function findPage(
  states: ConversationStateValue[],
  filter: ConversationFilter,
  sort: Record<string, 1 | -1>,
  { searchEntries }: { searchEntries: boolean }
) {
  const pageIndex = Math.max(toInt(filter.pageIndex, 0), 0);
  const pageSize = Math.min(Math.max(toInt(filter.pageSize, 20), 1), 100);

  let selector: Record<string, unknown> = {
    ...(states.length ? { state: { $in: states } } : {}),
    ...(filter.issueCategoryIds?.length
      ? { issueCategoryId: { $in: filter.issueCategoryIds } }
      : {}),
    ...dateRange('followUpDate', filter.followUpFrom, filter.followUpTo),
    ...dateRange('startedAt', filter.startedFrom, filter.startedTo),
    ...dateRange('closedAt', filter.closedFrom, filter.closedTo),
  };
  const text = filter.searchText?.trim();
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    const digits = toMobileSearchDigits(text);
    const cnicNumber = cnicPattern(text);
    // Only the people and entries of the conversations being searched.
    const candidates = await CorrespondenceConversations.find(selector, {
      fields: { customerId: 1 },
    }).fetchAsync();
    const customers = await CorrespondenceCustomers.find(
      {
        _id: { $in: [...new Set(candidates.map(conversation => conversation.customerId))] },
        $or: [
          { name: pattern },
          ...(digits
            ? [{ mobileNumber: { $regex: digits } }, { landlineDigits: { $regex: digits } }]
            : []),
          ...(cnicNumber ? [{ cnicNumber }] : []),
        ],
      },
      { fields: { _id: 1 } }
    ).fetchAsync();
    const conversationIds = searchEntries
      ? await CorrespondenceEntries.rawCollection().distinct('conversationId', {
          conversationId: { $in: candidates.map(conversation => conversation._id as string) },
          text: entryPattern(text),
        })
      : [];
    selector = {
      ...selector,
      $or: [
        { conversationNumber: pattern },
        { customerId: { $in: customers.map(customer => customer._id as string) } },
        { _id: { $in: conversationIds } },
      ],
    };
  }

  const [data, totalResults] = await Promise.all([
    CorrespondenceConversations.find(selector, {
      sort: { ...sort, _id: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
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
    { lastActivityAt: -1 },
    { searchEntries: true }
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
  return findPage([known], filter, STATE_ORDER[known] ?? { stateSince: 1 }, {
    searchEntries: false,
  });
}
