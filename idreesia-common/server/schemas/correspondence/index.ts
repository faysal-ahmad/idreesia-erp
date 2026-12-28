import SimpleSchema from 'simpl-schema';

import {
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  CorrespondenceFileStatus,
  FOLLOW_UP_UNITS,
  INBOX_STATES,
  MESSAGE_DIRECTIONS,
  QUESTION_TYPES,
  CONVERSATION_STATES,
} from 'meteor/idreesia-common/constants/correspondence';

import { identifiable, timestamps } from '../common';

export const CorrespondenceInbox = new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  // It lists the conversations in this state. Unique, so that each is in one inbox.
  state: { type: String, allowedValues: [...INBOX_STATES] },
})
  .extend(identifiable)
  .extend(timestamps);

export const CorrespondenceIssueCategory = new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  isActive: { type: Boolean },
  // In the order they are asked.
  questionnaireIds: { type: Array },
  'questionnaireIds.$': { type: String },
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
  // The latest answers to each questionnaire, as text, to reuse when it is
  // asked again.
  questionnaireAnswers: { type: Array, optional: true },
  'questionnaireAnswers.$': { type: Object },
  'questionnaireAnswers.$.questionnaireId': { type: String },
  'questionnaireAnswers.$.text': { type: String, trim: false },
  'questionnaireAnswers.$.answeredAt': { type: Date },
})
  .extend(identifiable)
  .extend(timestamps);

// A draft may be unfinished, so its texts are optional. See
// utilities/correspondence-questions.ts for the rules.
const question = new SimpleSchema({
  _id: { type: String },
  text: { type: String, optional: true },
  helpText: { type: String, optional: true },
  type: { type: String, allowedValues: [...QUESTION_TYPES] },
  isRequired: { type: Boolean },
  options: { type: Array, optional: true },
  'options.$': { type: Object },
  'options.$._id': { type: String },
  'options.$.label': { type: String, optional: true },
  parentId: { type: String, optional: true },
  askWhen: { type: Array, optional: true },
  'askWhen.$': { type: String },
});

// Questions agents ask, for any number of issue categories.
export const CorrespondenceQuestionnaire = new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  // The questions of an inactive one are not asked.
  isActive: { type: Boolean },
  // The ones asked.
  activeQuestions: { type: Array },
  'activeQuestions.$': { type: question },
  // Being designed. Agents never see them.
  draftQuestions: { type: Array },
  'draftQuestions.$': { type: question },
  // Goes up by one each time the draft is saved.
  draftRevision: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);

// Questionnaires to get answered by the person.
const CorrespondenceInformationRequest = new SimpleSchema({
  _id: { type: String },
  questionnaires: { type: Array, minCount: 1 },
  'questionnaires.$': { type: Object },
  'questionnaires.$._id': { type: String },
  // As it was when it was requested.
  'questionnaires.$.name': { type: String },
  note: { type: String, optional: true },
});

// Everything between us and one person about one issue category. There is only
// one for both, which is reopened when the person gets in touch again.
export const CorrespondenceConversation = new SimpleSchema({
  conversationNumber: { type: String },
  customerId: { type: String },
  issueCategoryId: { type: String },
  state: { type: String, allowedValues: [...CONVERSATION_STATES] },
  // When it got its state.
  stateSince: { type: Date },
  startedAt: { type: Date },
  lastActivityAt: { type: Date },
  closedAt: { type: Date, optional: true },
  // The person called again since it got its state.
  callerFollowedUpAt: { type: Date, optional: true },
  // Only while information is requested.
  informationRequest: { type: CorrespondenceInformationRequest, optional: true },
  // Whether to follow up, and how long after the response is delivered.
  followUpAfter: { type: Object, optional: true },
  'followUpAfter.count': { type: SimpleSchema.Integer, min: 1 },
  'followUpAfter.unit': { type: String, allowedValues: [...FOLLOW_UP_UNITS] },
  // Only while a followup is pending.
  followUpDate: { type: Date, optional: true },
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

  // Messages; a response also has a text. `messageDate` is when it was received or sent; `createdAt` is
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
  // Set once the message or response it was uploaded for is saved.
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
