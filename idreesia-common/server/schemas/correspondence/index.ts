import SimpleSchema from 'simpl-schema';

import {
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  FOLLOW_UP_UNITS,
  MAX_CONVERSATION_CATEGORIES,
  MESSAGE_DIRECTIONS,
  PEGHAM_TOKEN_STATUSES,
  PERSON_RELATIONSHIPS,
  QUESTION_TYPES,
  QUESTIONNAIRE_TYPES,
  CONVERSATION_STATES,
} from 'meteor/idreesia-common/constants/correspondence';

import { identifiable, timestamps } from '../common';

export const CorrespondenceIssueCategory = new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  isActive: { type: Boolean },
  // In the order they are asked.
  questionnaireIds: { type: Array },
  'questionnaireIds.$': { type: String },
  // The profile questionnaire to ask when a person reports their own issue.
  ownIssueProfileId: { type: String, optional: true },
  // Those to ask about each of the two when someone reports it for someone else.
  personWithIssueProfileId: { type: String, optional: true },
  personReportingProfileId: { type: String, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);

// A response written beforehand, to start from when responding.
export const CorrespondenceLibraryResponse = new SimpleSchema({
  name: { type: String },
  // Markdown. Either can be empty.
  urduText: { type: String, trim: false, optional: true },
  englishText: { type: String, trim: false, optional: true },
  // Only offered for conversations of this category; without one, for all.
  issueCategoryId: { type: String, optional: true },
  isActive: { type: Boolean },
})
  .extend(identifiable)
  .extend(timestamps);

export const CorrespondencePerson = new SimpleSchema({
  name: { type: String },
  // A person has a mobile number, a landline, or both.
  // Several people can share either.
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

// How two people are related. There is one for a pair, in which personId is the lower
// of the two ids.
export const CorrespondenceRelationship = new SimpleSchema({
  personId: { type: String },
  relatedPersonId: { type: String },
  // What the first one is to the second.
  relationship: { type: String, allowedValues: [...PERSON_RELATIONSHIPS] },
  // Only for "other".
  description: { type: String, optional: true },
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

// Questions agents ask. Those about an issue can be used by any number of issue
// categories.
export const CorrespondenceQuestionnaire = new SimpleSchema({
  // Set when it is created.
  type: { type: String, allowedValues: [...QUESTIONNAIRE_TYPES] },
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

// A questionnaire as a person answered it once. These are only ever added: together
// they are the history of what the person answered.
export const CorrespondenceFilledQuestionnaire = new SimpleSchema({
  // The person it is about, who has the issue.
  personId: { type: String },
  questionnaireId: { type: String },
  // As it was then.
  questionnaireName: { type: String },
  // The questions with their answers, as Markdown.
  text: { type: String, trim: false },
  // The same answers by question, to start from when it is asked again. See
  // FilledAnswer in utilities/correspondence-questions.ts.
  answers: { type: Array },
  'answers.$': { type: Object },
  'answers.$.questionId': { type: String },
  // The type the question had, as that says what the value means.
  'answers.$.type': { type: String, allowedValues: [...QUESTION_TYPES] },
  'answers.$.value': { type: String, trim: false },
  // Where it was filled in.
  conversationId: { type: String },
  answeredAt: { type: Date },
  // The user who recorded it.
  answeredBy: { type: String },
}).extend(identifiable);

// Questionnaires to get answered by the person.
const CorrespondenceInformationRequest = new SimpleSchema({
  _id: { type: String },
  questionnaires: { type: Array, minCount: 1 },
  'questionnaires.$': { type: Object },
  'questionnaires.$._id': { type: String },
  // As it was when it was requested.
  'questionnaires.$.name': { type: String },
  urduNote: { type: String, optional: true },
  englishNote: { type: String, optional: true },
});

// Everything about one matter a person got in touch about, which can have several issue
// categories. Once closed it stays closed.
export const CorrespondenceConversation = new SimpleSchema({
  conversationNumber: { type: String },
  // Whose issue it is.
  personWithIssueId: { type: String },
  // Who told us. The same person, unless it was on someone's behalf.
  personReportingId: { type: String },
  // Only one started from a letter can be without.
  issueCategoryIds: { type: Array, maxCount: MAX_CONVERSATION_CATEGORIES },
  'issueCategoryIds.$': { type: String },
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

  // Messages. `messageDate` is when it was received or sent; `createdAt` is when it was
  // recorded.
  direction: { type: String, allowedValues: [...MESSAGE_DIRECTIONS], optional: true },
  // Of answers. Letters and what a caller said have the two texts below.
  text: { type: String, optional: true, trim: false },
  messageDate: { type: Date, optional: true },

  // A response, a letter or the message of a caller, as Markdown. It has one of them or both.
  urduText: { type: String, optional: true, trim: false },
  englishText: { type: String, optional: true, trim: false },

  // Actions.
  actionType: {
    type: String,
    allowedValues: Object.values(ConversationActionType),
    optional: true,
  },
  urduNote: { type: String, optional: true },
  englishNote: { type: String, optional: true },
  details: { type: Object, optional: true, blackbox: true },

  createdAt: { type: Date },
  // Not set for an entry by the system.
  createdBy: { type: String, optional: true },
}).extend(identifiable);

// A number given to a person with a response.
export const CorrespondencePeghamToken = new SimpleSchema({
  // e.g. 2027-01-0001
  tokenNumber: { type: String },
  conversationId: { type: String },
  // The person with the issue.
  personId: { type: String },
  status: { type: String, allowedValues: [...PEGHAM_TOKEN_STATUSES] },
  // When and by whom it was closed or cancelled.
  endedAt: { type: Date, optional: true },
  endedBy: { type: String, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);

// One running sequence of conversation numbers per year (COR-2026-0001), and one of Pegham
// tokens per month (2027-01-0001).
export const CorrespondenceCounter = new SimpleSchema({
  _id: { type: String },
  year: { type: SimpleSchema.Integer },
  seq: { type: SimpleSchema.Integer },
});

// One thread with the AI assistant. Only its owner can read it. Kept for 90 days after
// the last message (TTL index on updatedAt, migration 39).
export const CorrespondenceAiChat = new SimpleSchema({
  userId: { type: String },
  title: { type: String },
  messages: { type: Array },
  'messages.$': { type: Object },
  'messages.$.role': { type: String, allowedValues: ['user', 'assistant'] },
  'messages.$.content': { type: String },
  'messages.$.createdAt': { type: Date },
  // The queries behind an answer (collection, pipeline, row count or error), without
  // their rows.
  'messages.$.queries': { type: Array, optional: true },
  'messages.$.queries.$': { type: Object, blackbox: true },
  // Shown below the answer (show_table, show_stats, show_conversations).
  'messages.$.views': { type: Array, optional: true },
  'messages.$.views.$': { type: Object, blackbox: true },
})
  .extend(identifiable)
  .extend(timestamps);

// The rows one AI query returned, after the access policy, so that a table below the
// answer can show them. Only the user who ran it can read them. Kept for 24 hours (TTL
// index on createdAt, migration 39); after that the query is run again.
export const CorrespondenceAiQueryResult = new SimpleSchema({
  userId: { type: String },
  collection: { type: String },
  pipeline: { type: String },
  // Relaxed Extended JSON text, as results can have field names that documents can't.
  rows: { type: String },
  rowCount: { type: SimpleSchema.Integer },
  truncated: { type: Boolean },
  createdAt: { type: Date },
}).extend(identifiable);
