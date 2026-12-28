import {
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

import { getInbox } from './inboxes';
import { parseDate } from './internal';

/* The lists of conversations: all of them, and those of an inbox. */

export interface ConversationFilter {
  /** Conversation number, person's name, phone number or CNIC, or text of the conversation. */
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

async function findPage(
  states: ConversationStateValue[],
  filter: ConversationFilter,
  sort: Record<string, 1 | -1>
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
    // Only the people and messages of the conversations being searched.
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
    const conversationIds = await CorrespondenceEntries.rawCollection().distinct('conversationId', {
      conversationId: { $in: candidates.map(conversation => conversation._id as string) },
      text: pattern,
    });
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
  findPage((states ?? []) as ConversationStateValue[], filter, { lastActivityAt: -1 });

/**
 * The conversations in an inbox: those in its state. The one waiting longest first;
 * for followups, the one due first.
 */
export async function searchInboxConversations({
  inboxId,
  ...filter
}: ConversationFilter & { inboxId: string }) {
  const { state } = await getInbox(inboxId);
  // One from before inboxes had states.
  if (!state) return { data: [], totalResults: 0 };
  return findPage(
    [state],
    filter,
    state === ConversationState.PENDING_FOLLOWUP ? { followUpDate: 1 } : { stateSince: 1 }
  );
}
