import SimpleSchema from 'simpl-schema';

import { DiscussionSystemEvent } from 'meteor/idreesia-common/constants/discussions';

import { identifiable } from '../common';

const file = new SimpleSchema({
  _id: { type: String },
  fileName: { type: String },
  mimeType: { type: String },
  size: { type: SimpleSchema.Integer, min: 0 },
  fileKey: { type: String },
});

const reaction = new SimpleSchema({
  emoji: { type: String },
  userIds: { type: Array },
  'userIds.$': { type: String },
});

export default new SimpleSchema({
  workspaceId: { type: String },
  // Not set on notices.
  authorId: { type: String, optional: true },
  // Empty on a message that is only a file, and on a deleted one.
  text: { type: String, optional: true },
  systemEvent: {
    type: String,
    optional: true,
    allowedValues: Object.values(DiscussionSystemEvent),
  },
  subjectUserId: { type: String, optional: true },
  attachments: { type: Array, optional: true },
  'attachments.$': { type: file },
  mentions: { type: Array, optional: true },
  'mentions.$': { type: String },
  threadId: { type: String, optional: true },
  replyCount: { type: SimpleSchema.Integer, optional: true },
  lastReplyAt: { type: Date, optional: true },
  reactions: { type: Array, optional: true },
  'reactions.$': { type: reaction },
  starredBy: { type: Array, optional: true },
  'starredBy.$': { type: String },
  pinnedAt: { type: Date, optional: true },
  pinnedBy: { type: String, optional: true },
  createdAt: { type: Date },
  updatedAt: { type: Date },
  editedAt: { type: Date, optional: true },
  deletedAt: { type: Date, optional: true },
  deletedBy: { type: String, optional: true },
}).extend(identifiable);
