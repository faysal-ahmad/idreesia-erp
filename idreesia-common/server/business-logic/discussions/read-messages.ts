import { MAX_DISCUSSION_SEARCH_LENGTH } from 'meteor/idreesia-common/constants/discussions';
import {
  DiscussionMessages,
  type DiscussionMessageDocument,
} from 'meteor/idreesia-common/server/collections/discussions';

import { discussionsError } from './errors';
import {
  escapeRegExp,
  liveMessages,
  parseTime,
  requireMessage,
  requireWorkspace,
  type DiscussionActor,
} from './internal';
import {
  toMessageViews,
  type DiscussionFileUrlBuilder,
  type DiscussionMessageView,
} from './message-view';

/*
 * Reading a discussion. Callers decide who may read; `fileUrl` builds their
 * own file route. Every list is returned oldest first.
 */

const PAGE_SIZE = 100;
const SEARCH_PAGE_SIZE = 50;
// Longest list of pinned or starred messages.
const MAX_MARKED = 100;
// A change is stamped before it is committed, so one can turn up slightly
// after its own time. Syncing from a little before "now" covers that; clients
// merge what they get twice by id.
const SYNC_OVERLAP_MS = 30_000;

// _id keeps messages of the same millisecond in one order.
const NEWEST_FIRST = { createdAt: -1, _id: -1 } as const;
const OLDEST_FIRST = { createdAt: 1, _id: 1 } as const;

export interface DiscussionSync {
  messages: DiscussionMessageView[];
  deletedIds: string[];
  /** Pass back as `since` on the next sync. */
  syncedAt: string;
  /** Initial load only: older messages exist. */
  hasOlder?: boolean;
}

export interface DiscussionMessagePage {
  messages: DiscussionMessageView[];
  hasMore: boolean;
}

interface ReadOptions {
  fileUrl: DiscussionFileUrlBuilder;
}

// The newest `limit` matches, oldest first, and whether there are more.
const findNewest = async (
  selector: Record<string, unknown>,
  limit: number,
  skip = 0
): Promise<{ messages: DiscussionMessageDocument[]; hasMore: boolean }> => {
  const found = await DiscussionMessages.find(selector, {
    sort: NEWEST_FIRST,
    limit: limit + 1,
    skip,
  }).fetchAsync();
  return { messages: found.slice(0, limit).reverse(), hasMore: found.length > limit };
};

/**
 * Keeps a client current. Without `since`: the latest page. With it (the
 * previous call's `syncedAt`): every message created or changed since, and the
 * ids of the ones deleted.
 */
export const syncDiscussionMessages = async (
  workspaceId: string,
  actor: DiscussionActor,
  { since, fileUrl }: ReadOptions & { since?: string | null }
): Promise<DiscussionSync> => {
  await requireWorkspace(workspaceId);
  const syncedAt = new Date(Date.now() - SYNC_OVERLAP_MS).toISOString();

  if (!since) {
    const { messages, hasMore } = await findNewest(liveMessages(workspaceId), PAGE_SIZE);
    return {
      messages: await toMessageViews(messages, actor, fileUrl),
      deletedIds: [],
      syncedAt,
      hasOlder: hasMore,
    };
  }

  const changed = await DiscussionMessages.find(
    { workspaceId, updatedAt: { $gte: parseTime(since, 'The last sync') } },
    { sort: OLDEST_FIRST }
  ).fetchAsync();
  return {
    messages: await toMessageViews(
      changed.filter(message => !message.deletedAt),
      actor,
      fileUrl
    ),
    deletedIds: changed.filter(message => message.deletedAt).map(({ _id }) => _id),
    syncedAt,
  };
};

/** The page of messages sent before `before` (an ISO time). */
export const getOlderDiscussionMessages = async (
  workspaceId: string,
  actor: DiscussionActor,
  { before, fileUrl }: ReadOptions & { before: string }
): Promise<DiscussionMessagePage> => {
  await requireWorkspace(workspaceId);
  const { messages, hasMore } = await findNewest(
    { ...liveMessages(workspaceId), createdAt: { $lt: parseTime(before, 'The time') } },
    PAGE_SIZE
  );
  return { messages: await toMessageViews(messages, actor, fileUrl), hasMore };
};

/** A thread: its parent message first, then the replies. */
export const getDiscussionThreadMessages = async (
  workspaceId: string,
  actor: DiscussionActor,
  threadId: string,
  { fileUrl }: ReadOptions
): Promise<DiscussionMessageView[]> => {
  await requireWorkspace(workspaceId);
  const parent = await requireMessage(workspaceId, threadId);
  const replies = await DiscussionMessages.find(
    { ...liveMessages(workspaceId), threadId },
    { sort: OLDEST_FIRST }
  ).fetchAsync();
  return toMessageViews([parent, ...replies], actor, fileUrl);
};

export const getPinnedDiscussionMessages = async (
  workspaceId: string,
  actor: DiscussionActor,
  { fileUrl }: ReadOptions
): Promise<DiscussionMessageView[]> => {
  await requireWorkspace(workspaceId);
  const { messages } = await findNewest(
    { ...liveMessages(workspaceId), pinnedAt: { $exists: true } },
    MAX_MARKED
  );
  return toMessageViews(messages, actor, fileUrl);
};

/** The messages the acting user starred. */
export const getStarredDiscussionMessages = async (
  workspaceId: string,
  actor: DiscussionActor,
  { fileUrl }: ReadOptions
): Promise<DiscussionMessageView[]> => {
  await requireWorkspace(workspaceId);
  const { messages } = await findNewest(
    { ...liveMessages(workspaceId), starredBy: actor._id },
    MAX_MARKED
  );
  return toMessageViews(messages, actor, fileUrl);
};

/**
 * A page of messages whose text or file name contains the search text, in any
 * case. Pages go back in time: `offset` 0 is the newest matches, then the
 * number already shown.
 */
export const searchDiscussionMessages = async (
  workspaceId: string,
  actor: DiscussionActor,
  {
    searchText,
    offset,
    fileUrl,
  }: ReadOptions & { searchText: string; offset?: number | null }
): Promise<DiscussionMessagePage> => {
  await requireWorkspace(workspaceId);
  const trimmed = (searchText ?? '').trim();
  if (!trimmed) return { messages: [], hasMore: false };
  if (trimmed.length > MAX_DISCUSSION_SEARCH_LENGTH) {
    throw discussionsError(
      'BAD_USER_INPUT',
      `Searches can be at most ${MAX_DISCUSSION_SEARCH_LENGTH} characters.`
    );
  }

  const matches = { $regex: escapeRegExp(trimmed), $options: 'i' };
  const { messages, hasMore } = await findNewest(
    {
      ...liveMessages(workspaceId),
      $or: [{ text: matches }, { 'attachments.fileName': matches }],
    },
    SEARCH_PAGE_SIZE,
    Math.max(0, offset ?? 0)
  );
  return { messages: await toMessageViews(messages, actor, fileUrl), hasMore };
};
