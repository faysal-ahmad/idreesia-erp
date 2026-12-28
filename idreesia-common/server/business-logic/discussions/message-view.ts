import {
  DiscussionSystemEvent,
  type DiscussionSystemEventValue,
} from 'meteor/idreesia-common/constants/discussions';
import type {
  DiscussionFile,
  DiscussionMessageDocument,
} from 'meteor/idreesia-common/server/collections/discussions';

import type { DiscussionActor } from './internal';
import { getDiscussionUsers, type DiscussionUser } from './people';

export interface DiscussionAttachmentView {
  kind: 'image' | 'audio' | 'video' | 'file';
  title: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface DiscussionReactionView {
  emoji: string;
  count: number;
  usernames: string[];
  reactedByMe: boolean;
}

/** A message as callers get it, seen by one user. */
export interface DiscussionMessageView {
  _id: string;
  text: string;
  sentAt: string;
  senderName: string | null;
  senderId: string | null;
  senderImageUrl: string | null;
  senderImageThumbnailUrl: string | null;
  isOwn: boolean;
  isSystem: boolean;
  attachments: DiscussionAttachmentView[];
  editedAt: string | null;
  isPinned: boolean;
  isStarred: boolean;
  reactions: DiscussionReactionView[];
  threadId: string | null;
  showInMainList: boolean;
  threadReplyCount: number;
  threadLastReplyAt: string | null;
}

/** Builds the caller's URL for a file sent in a message. */
export type DiscussionFileUrlBuilder = (fileId: string, fileName: string) => string;

const systemText = (event: DiscussionSystemEventValue, subject?: DiscussionUser) => {
  const name = subject?.name ?? 'Someone';
  switch (event) {
    case DiscussionSystemEvent.MEMBER_ADDED:
      return `${name} was added`;
    case DiscussionSystemEvent.MEMBER_REMOVED:
      return `${name} was removed`;
    case DiscussionSystemEvent.TURNED_OFF:
      return 'Discussions were turned off';
    case DiscussionSystemEvent.TURNED_ON:
      return 'Discussions were turned back on';
    default:
      return 'A message was pinned';
  }
};

const kindOf = (mimeType: string): DiscussionAttachmentView['kind'] => {
  const [type] = mimeType.split('/');
  // An SVG can run scripts, so it is a file to download, not a picture.
  if (mimeType.startsWith('image/svg')) return 'file';
  return type === 'image' || type === 'audio' || type === 'video' ? type : 'file';
};

const toAttachment = (
  file: DiscussionFile,
  fileUrl: DiscussionFileUrlBuilder
): DiscussionAttachmentView => ({
  kind: kindOf(file.mimeType),
  title: file.fileName,
  mimeType: file.mimeType,
  size: file.size,
  url: fileUrl(file._id, encodeURIComponent(file.fileName)),
});

/** Messages as the acting user sees them, in the order given. */
export const toMessageViews = async (
  messages: DiscussionMessageDocument[],
  actor: DiscussionActor,
  fileUrl: DiscussionFileUrlBuilder
): Promise<DiscussionMessageView[]> => {
  const users = await getDiscussionUsers(
    messages.flatMap(message => [
      message.authorId ?? '',
      message.subjectUserId ?? '',
      ...(message.reactions ?? []).flatMap(reaction => reaction.userIds),
    ])
  );
  const nameOf = (userId: string) => {
    const user = users.get(userId);
    return user?.username ?? user?.name ?? 'Unknown';
  };

  return messages.map(message => {
    const sender = message.authorId ? users.get(message.authorId) : undefined;
    return {
      _id: message._id,
      text: message.systemEvent
        ? systemText(message.systemEvent, users.get(message.subjectUserId ?? ''))
        : (message.text ?? ''),
      sentAt: message.createdAt.toISOString(),
      senderName: sender?.name ?? null,
      senderId: message.authorId ?? null,
      senderImageUrl: sender?.imageUrl ?? null,
      senderImageThumbnailUrl: sender?.imageThumbnailUrl ?? null,
      isOwn: message.authorId === actor._id,
      isSystem: !!message.systemEvent,
      attachments: (message.attachments ?? []).map(file => toAttachment(file, fileUrl)),
      editedAt: message.editedAt?.toISOString() ?? null,
      isPinned: !!message.pinnedAt,
      isStarred: (message.starredBy ?? []).includes(actor._id),
      reactions: (message.reactions ?? [])
        .filter(({ userIds }) => userIds.length > 0)
        .map(({ emoji, userIds }) => ({
          emoji,
          count: userIds.length,
          usernames: userIds.map(nameOf),
          reactedByMe: userIds.includes(actor._id),
        })),
      threadId: message.threadId ?? null,
      // Part of the API; no reply is shown in both places today.
      showInMainList: false,
      threadReplyCount: message.replyCount ?? 0,
      threadLastReplyAt: message.lastReplyAt?.toISOString() ?? null,
    };
  });
};
