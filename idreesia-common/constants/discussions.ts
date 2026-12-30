/**
 * Constants for the headless discussions module
 * (server/business-logic/discussions).
 */

/** The module's name as a headless module (notifications are keyed by it). */
export const DISCUSSIONS_MODULE = 'discussions';

export const MAX_DISCUSSION_MESSAGE_LENGTH = 5000;
export const MAX_DISCUSSION_FILE_SIZE = 25 * 1024 * 1024;
export const MAX_DISCUSSION_SEARCH_LENGTH = 200;

/** Unread messages are counted up to this many; clients show it as "99+". */
export const MAX_DISCUSSION_UNREAD_COUNT = 100;

/** How often clients refresh the unread badges, in milliseconds. */
export const DISCUSSION_UNREAD_POLL_MS = 60_000;

/** Typed as @all, it mentions everyone in the discussion. */
export const DISCUSSION_MENTION_ALL = 'all';

/** Notices the module adds to a discussion by itself. */
export const DiscussionSystemEvent = {
  MEMBER_ADDED: 'member-added',
  MEMBER_REMOVED: 'member-removed',
  TURNED_OFF: 'turned-off',
  TURNED_ON: 'turned-on',
  MESSAGE_PINNED: 'message-pinned',
} as const;
export type DiscussionSystemEventValue =
  (typeof DiscussionSystemEvent)[keyof typeof DiscussionSystemEvent];

/** The event type of the notification a mentioned user gets. */
export const DISCUSSION_MENTIONED_EVENT = 'mentioned';
