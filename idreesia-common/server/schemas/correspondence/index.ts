import SimpleSchema from 'simpl-schema';

import {
  CONVERSATION_STATUSES,
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  CorrespondenceFileStatus,
  MESSAGE_DIRECTIONS,
  QUESTION_TYPES,
  QuestionFlowStatus,
} from 'meteor/idreesia-common/constants/correspondence';

import { identifiable, timestamps } from '../common';

export const CorrespondenceInbox = new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  // An inactive inbox can't be given conversations.
  isActive: { type: Boolean },
})
  .extend(identifiable)
  .extend(timestamps);

export const CorrespondenceIssueCategory = new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  isActive: { type: Boolean },
})
  .extend(identifiable)
  .extend(timestamps);

export const CorrespondenceCustomer = new SimpleSchema({
  name: { type: String },
  // A customer has a mobile number, a landline, or both.
  // Several customers can share either.
  // E.164.
  mobileNumber: { type: String, optional: true },
  // As it was typed.
  landlineNumber: { type: String, optional: true },
  // What landlines are looked up by (see toLandlineDigits).
  landlineDigits: { type: String, optional: true },
  // XXXXX-XXXXXXX-X, unique when there is one.
  cnicNumber: { type: String, optional: true },
  city: { type: String, optional: true },
  country: { type: String, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);

// The questions agents ask for an issue category. A category has at most one
// active flow and one draft; a draft may be unfinished, so its texts are
// optional. See utilities/correspondence-questions.ts for the rules.
export const CorrespondenceQuestionFlow = new SimpleSchema({
  issueCategoryId: { type: String },
  status: { type: String, allowedValues: Object.values(QuestionFlowStatus) },
  // Goes up by one each time the draft is saved.
  revision: { type: SimpleSchema.Integer },
  questions: { type: Array },
  'questions.$': { type: Object },
  'questions.$._id': { type: String },
  'questions.$.text': { type: String, optional: true },
  'questions.$.helpText': { type: String, optional: true },
  'questions.$.type': { type: String, allowedValues: [...QUESTION_TYPES] },
  'questions.$.isRequired': { type: Boolean },
  'questions.$.options': { type: Array, optional: true },
  'questions.$.options.$': { type: Object },
  'questions.$.options.$._id': { type: String },
  'questions.$.options.$.label': { type: String, optional: true },
  'questions.$.parentId': { type: String, optional: true },
  'questions.$.askWhen': { type: Array, optional: true },
  'questions.$.askWhen.$': { type: String },
})
  .extend(identifiable)
  .extend(timestamps);

export const CorrespondenceConversation = new SimpleSchema({
  conversationNumber: { type: String },
  customerId: { type: String },
  // The inbox it is in now; the timeline has where it was before.
  inboxId: { type: String },
  issueCategoryIds: { type: Array },
  'issueCategoryIds.$': { type: String },
  status: { type: String, allowedValues: [...CONVERSATION_STATUSES] },
  startedAt: { type: Date },
  lastActivityAt: { type: Date },
  closedAt: { type: Date, optional: true },
  // Goes up by one with every timeline entry; also that entry's sequence.
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);

// One entry of a conversation's timeline. Entries are only ever added: they
// are the record of what happened, who did it and when.
export const CorrespondenceEntry = new SimpleSchema({
  conversationId: { type: String },
  sequence: { type: SimpleSchema.Integer },
  kind: { type: String, allowedValues: Object.values(ConversationEntryKind) },
  actorType: { type: String, allowedValues: Object.values(ConversationActorType) },

  // Messages. `messageDate` is when it was received or sent; `createdAt` is
  // when it was recorded.
  direction: { type: String, allowedValues: [...MESSAGE_DIRECTIONS], optional: true },
  text: { type: String, optional: true, trim: false },
  messageDate: { type: Date, optional: true },

  // Actions.
  actionType: {
    type: String,
    allowedValues: Object.values(ConversationActionType),
    optional: true,
  },
  note: { type: String, optional: true },
  details: { type: Object, optional: true, blackbox: true },

  createdAt: { type: Date },
  // Not set for an entry by the system.
  createdBy: { type: String, optional: true },
}).extend(identifiable);

// The file itself is in object storage, under StorageFolders.CorrespondenceFiles.
export const CorrespondenceFile = new SimpleSchema({
  inboxId: { type: String },
  // Set once the message it was uploaded for is saved.
  conversationId: { type: String, optional: true },
  entryId: { type: String, optional: true },
  fileName: { type: String },
  mimeType: { type: String },
  size: { type: SimpleSchema.Integer, min: 0 },
  fileKey: { type: String },
  status: { type: String, allowedValues: Object.values(CorrespondenceFileStatus) },
  uploadExpiresAt: { type: Date, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);

// One running sequence of conversation numbers per year (COR-2026-0001).
export const CorrespondenceCounter = new SimpleSchema({
  _id: { type: String },
  year: { type: SimpleSchema.Integer },
  seq: { type: SimpleSchema.Integer },
});
