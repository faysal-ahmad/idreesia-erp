import type { DiscussionSystemEventValue } from 'meteor/idreesia-common/constants/discussions';

export interface DiscussionsWorkspaceDocument {
  _id: string;
  name: string;
  metadata?: Record<string, unknown>;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
  deletedAt?: Date;
  deletedBy?: string;
}

export interface DiscussionFile {
  _id: string;
  fileName: string;
  mimeType: string;
  size: number;
  /** Key of the file in object storage. Never leaves the server. */
  fileKey: string;
}

export interface DiscussionReactionEntry {
  emoji: string;
  userIds: string[];
}

export interface DiscussionMessageDocument {
  _id: string;
  workspaceId: string;
  /** Not set on notices (systemEvent). */
  authorId?: string;
  text?: string;
  /** Set on a notice the module added by itself. */
  systemEvent?: DiscussionSystemEventValue;
  /** On a notice about someone: who it is about. */
  subjectUserId?: string;
  attachments?: DiscussionFile[];
  /** Users mentioned in the text, worked out when it was saved. */
  mentions?: string[];
  /** On a thread reply: the parent message. */
  threadId?: string;
  /** On a thread's parent. */
  replyCount?: number;
  lastReplyAt?: Date;
  reactions?: DiscussionReactionEntry[];
  starredBy?: string[];
  pinnedAt?: Date;
  pinnedBy?: string;
  createdAt: Date;
  /** Changes with every change to the message; syncing goes by it. */
  updatedAt: Date;
  editedAt?: Date;
  /** A deleted message stays, emptied, so that clients learn it is gone. */
  deletedAt?: Date;
  deletedBy?: string;
}

export interface DiscussionReadStateDocument {
  /** `<workspaceId>:<userId>`, so there is one per user and workspace. */
  _id: string;
  workspaceId: string;
  userId: string;
  /** Messages up to this time have been read. */
  lastReadAt: Date;
}
