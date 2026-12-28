import {
  DiscussionSystemEvent,
  MAX_DISCUSSION_MESSAGE_LENGTH,
  type DiscussionSystemEventValue,
} from 'meteor/idreesia-common/constants/discussions';
import {
  afterCommit,
  runInTransaction,
} from 'meteor/idreesia-common/server/collections';
import {
  DiscussionMessages,
  type DiscussionFile,
  type DiscussionMessageDocument,
} from 'meteor/idreesia-common/server/collections/discussions';
import { deleteFiles } from 'meteor/idreesia-common/server/file-storage';

import { discussionsError } from './errors';
import {
  liveMessages,
  requireMessage,
  requireWorkspace,
  type DiscussionActor,
  type DiscussionParticipant,
} from './internal';
import { findMentions } from './mentions';
import { notifyMentions, withdrawMentions } from './notifications';

/*
 * Writing to a discussion. Callers decide who may post, pin and so on; the
 * module makes sure a message belongs to the workspace, and that only its
 * author changes or deletes it.
 */

const checkText = (text: string) => {
  const trimmed = (text ?? '').trim();
  if (!trimmed) throw discussionsError('BAD_USER_INPUT', 'The message is empty.');
  if (trimmed.length > MAX_DISCUSSION_MESSAGE_LENGTH) {
    throw discussionsError(
      'BAD_USER_INPUT',
      `Messages can be at most ${MAX_DISCUSSION_MESSAGE_LENGTH} characters.`
    );
  }
  return trimmed;
};

const requireOwnMessage = async (
  workspaceId: string,
  actor: DiscussionActor,
  messageId: string
) => {
  const message = await requireMessage(workspaceId, messageId);
  if (message.authorId !== actor._id) {
    throw discussionsError('FORBIDDEN', 'You can only change your own messages.');
  }
  return message;
};

export interface NewDiscussionMessage {
  text?: string;
  files?: DiscussionFile[];
  /** Posts it as a reply in this message's thread. */
  threadId?: string | null;
  /** Who can be mentioned. */
  participants?: DiscussionParticipant[];
}

/** Adds a message, keeping its thread's reply count in step. */
export const addMessage = (
  workspaceId: string,
  actor: DiscussionActor,
  { text, files, threadId, participants = [] }: NewDiscussionMessage
): Promise<string> =>
  runInTransaction(async () => {
    await requireWorkspace(workspaceId);
    const now = new Date();
    if (threadId) {
      const parent = await requireMessage(workspaceId, threadId);
      if (parent.threadId) {
        throw discussionsError('BAD_USER_INPUT', 'A reply cannot have its own thread.');
      }
      await DiscussionMessages.updateAsync(threadId, {
        $inc: { replyCount: 1 },
        $set: { lastReplyAt: now, updatedAt: now },
      });
    }

    const mentions = text ? findMentions(text, participants, actor._id) : [];
    const message = {
      workspaceId,
      authorId: actor._id,
      ...(text ? { text } : {}),
      ...(files?.length ? { attachments: files } : {}),
      ...(mentions.length ? { mentions } : {}),
      ...(threadId ? { threadId } : {}),
      createdAt: now,
      updatedAt: now,
    };
    const messageId = await DiscussionMessages.insertAsync(message);
    await notifyMentions({ _id: messageId, ...message }, mentions);
    return messageId;
  });

/** Posts a text message as the user. Returns its id. */
export const sendDiscussionMessage = async (
  workspaceId: string,
  actor: DiscussionActor,
  text: string,
  options: Pick<NewDiscussionMessage, 'threadId' | 'participants'> = {}
): Promise<string> =>
  addMessage(workspaceId, actor, { ...options, text: checkText(text) });

/** Changes the text of one of the user's own messages. */
export const editDiscussionMessage = async (
  workspaceId: string,
  actor: DiscussionActor,
  messageId: string,
  text: string,
  { participants = [] }: Pick<NewDiscussionMessage, 'participants'> = {}
): Promise<true> => {
  const trimmed = checkText(text);
  return runInTransaction(async () => {
    await requireWorkspace(workspaceId);
    const message = await requireOwnMessage(workspaceId, actor, messageId);
    const mentions = findMentions(trimmed, participants, actor._id);
    const now = new Date();
    await DiscussionMessages.updateAsync(messageId, {
      $set: {
        text: trimmed,
        editedAt: now,
        updatedAt: now,
        ...(mentions.length ? { mentions } : {}),
      },
      ...(mentions.length ? {} : { $unset: { mentions: 1 } }),
    });

    // Someone mentioned before the edit has been told already.
    const before = message.mentions ?? [];
    await notifyMentions(
      { ...message, text: trimmed },
      mentions.filter(userId => !before.includes(userId))
    );
    await withdrawMentions(
      messageId,
      before.filter(userId => !mentions.includes(userId))
    );
    return true as const;
  });
};

// After a reply is gone: the parent's count and last reply time.
const updateThreadAfterRemoval = async (workspaceId: string, threadId: string, now: Date) => {
  const lastReply = await DiscussionMessages.findOneAsync(
    { ...liveMessages(workspaceId), threadId },
    { sort: { createdAt: -1 } }
  );
  await DiscussionMessages.updateAsync(threadId, {
    $inc: { replyCount: -1 },
    $set: { updatedAt: now, ...(lastReply ? { lastReplyAt: lastReply.createdAt } : {}) },
    ...(lastReply ? {} : { $unset: { lastReplyAt: 1 } }),
  });
};

const deleteStoredFiles = (files: DiscussionFile[] = []) => {
  const keys = files.map(({ fileKey }) => fileKey);
  if (keys.length === 0) return Promise.resolve();
  return afterCommit(async () => {
    try {
      await deleteFiles(keys);
    } catch (error) {
      // An orphaned file is harmless; failing the removal over it is not.
      // eslint-disable-next-line no-console
      console.error(`Discussions: could not delete files ${keys}:`, error);
    }
  });
};

/**
 * Deletes one of the user's own messages, with its files. The emptied record
 * stays, so syncing clients learn of it. Replies to it are other people's
 * messages: they are kept, as ordinary messages.
 */
export const deleteDiscussionMessage = (
  workspaceId: string,
  actor: DiscussionActor,
  messageId: string
): Promise<true> =>
  runInTransaction(async () => {
    await requireWorkspace(workspaceId);
    const message = await requireOwnMessage(workspaceId, actor, messageId);
    const now = new Date();
    await DiscussionMessages.updateAsync(messageId, {
      $set: { deletedAt: now, deletedBy: actor._id, updatedAt: now },
      $unset: {
        text: 1,
        attachments: 1,
        mentions: 1,
        reactions: 1,
        starredBy: 1,
        pinnedAt: 1,
        pinnedBy: 1,
        replyCount: 1,
        lastReplyAt: 1,
      },
    });
    if (message.threadId) {
      await updateThreadAfterRemoval(workspaceId, message.threadId, now);
    } else {
      await DiscussionMessages.updateAsync(
        { ...liveMessages(workspaceId), threadId: messageId },
        { $set: { updatedAt: now }, $unset: { threadId: 1 } },
        { multi: true }
      );
    }
    await deleteStoredFiles(message.attachments);
    await withdrawMentions(messageId, message.mentions ?? []);
    return true as const;
  });

// One emoji: a flag, a keycap, or a pictograph with its modifiers and joins.
const EMOJI =
  /^(?:\p{Regional_Indicator}{2}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|[\u{E0020}-\u{E007F}]|\u200D\p{Extended_Pictographic})*)$/u;
const MAX_EMOJI_LENGTH = 40;

/** Adds or removes the user's reaction (an emoji character) on a message. */
export const reactToDiscussionMessage = async (
  workspaceId: string,
  actor: DiscussionActor,
  messageId: string,
  emoji: string,
  shouldReact: boolean
): Promise<true> => {
  if (!emoji || emoji.length > MAX_EMOJI_LENGTH || !EMOJI.test(emoji)) {
    throw discussionsError('BAD_USER_INPUT', 'This emoji cannot be used as a reaction.');
  }
  return runInTransaction(async () => {
    await requireWorkspace(workspaceId);
    const message = await requireMessage(workspaceId, messageId);
    const reactions = (message.reactions ?? []).map(entry => ({
      emoji: entry.emoji,
      userIds: entry.userIds.filter(
        userId => entry.emoji !== emoji || userId !== actor._id
      ),
    }));
    if (shouldReact) {
      const entry = reactions.find(reaction => reaction.emoji === emoji);
      if (entry) entry.userIds.push(actor._id);
      else reactions.push({ emoji, userIds: [actor._id] });
    }
    // Two people reacting at once conflict, and the later one runs again.
    await DiscussionMessages.updateAsync(messageId, {
      $set: {
        reactions: reactions.filter(({ userIds }) => userIds.length > 0),
        updatedAt: new Date(),
      },
    });
    return true as const;
  });
};

// Applies a change to a message someone wrote, if it is in the workspace.
const updateMessage = async (
  workspaceId: string,
  messageId: string,
  modifier: Record<string, unknown>
) => {
  await requireWorkspace(workspaceId);
  const updated = await DiscussionMessages.updateAsync(
    {
      ...liveMessages(workspaceId),
      _id: messageId,
      systemEvent: { $exists: false },
    },
    modifier
  );
  if (updated === 0) throw discussionsError('NOT_FOUND', 'Message not found.');
};

/** Stars or unstars a message for the user. */
export const setDiscussionMessageStarred = async (
  workspaceId: string,
  actor: DiscussionActor,
  messageId: string,
  starred: boolean
): Promise<true> => {
  await updateMessage(workspaceId, messageId, {
    [starred ? '$addToSet' : '$pull']: { starredBy: actor._id },
    $set: { updatedAt: new Date() },
  });
  return true;
};

/** Pins or unpins a message for everyone; callers decide who may. */
export const setDiscussionMessagePinned = (
  workspaceId: string,
  actor: DiscussionActor,
  messageId: string,
  pinned: boolean
): Promise<true> =>
  runInTransaction(async () => {
    const message = await requireMessage(workspaceId, messageId);
    if (!!message.pinnedAt === pinned) return true as const;
    const now = new Date();
    await updateMessage(
      workspaceId,
      messageId,
      pinned
        ? { $set: { pinnedAt: now, pinnedBy: actor._id, updatedAt: now } }
        : { $set: { updatedAt: now }, $unset: { pinnedAt: 1, pinnedBy: 1 } }
    );
    if (pinned) await addNotice(workspaceId, DiscussionSystemEvent.MESSAGE_PINNED);
    return true as const;
  });

/** Adds a notice to the discussion, e.g. that someone was added. */
export const addNotice = async (
  workspaceId: string,
  systemEvent: DiscussionSystemEventValue,
  subjectUserId?: string
): Promise<void> => {
  const now = new Date();
  const notice: Omit<DiscussionMessageDocument, '_id'> = {
    workspaceId,
    systemEvent,
    ...(subjectUserId ? { subjectUserId } : {}),
    createdAt: now,
    updatedAt: now,
  };
  await DiscussionMessages.insertAsync(notice);
};
