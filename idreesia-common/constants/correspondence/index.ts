import Permissions from '../permissions';

// ---------------------------------------------------------------------------
// Conversations
// ---------------------------------------------------------------------------

/** What a conversation is waiting for. */
export const ConversationState = {
  PENDING_RESPONSE: 'pending-response',
  INFORMATION_REQUESTED: 'information-requested',
  RESPONSE_AVAILABLE: 'response-available',
  PENDING_FOLLOWUP: 'pending-followup',
  CLOSED: 'closed',
} as const;
export type ConversationStateValue = (typeof ConversationState)[keyof typeof ConversationState];
export const CONVERSATION_STATES = Object.values(ConversationState);
/** The states an inbox can be for. Each has at most one inbox. */
export const INBOX_STATES = CONVERSATION_STATES.filter(state => state !== ConversationState.CLOSED);
export const ConversationStateNames: Record<ConversationStateValue, string> = {
  [ConversationState.PENDING_RESPONSE]: 'Pending Response',
  [ConversationState.INFORMATION_REQUESTED]: 'Information Requested',
  [ConversationState.RESPONSE_AVAILABLE]: 'Response Available',
  [ConversationState.PENDING_FOLLOWUP]: 'Pending Followup',
  [ConversationState.CLOSED]: 'Closed',
};

/** How long after the response is delivered to follow up. */
export const FollowUpUnit = { DAY: 'day', WEEK: 'week', MONTH: 'month' } as const;
export type FollowUpUnitValue = (typeof FollowUpUnit)[keyof typeof FollowUpUnit];
export const FOLLOW_UP_UNITS = Object.values(FollowUpUnit);
export const MAX_FOLLOW_UP_COUNT = 365;

/** What a timeline entry is: something said, or something done. */
export const ConversationEntryKind = {
  MESSAGE: 'message',
  ACTION: 'action',
} as const;
export type ConversationEntryKindValue =
  (typeof ConversationEntryKind)[keyof typeof ConversationEntryKind];

export const MessageDirection = {
  /** From the customer. */
  RECEIVED: 'received',
  /** To the customer. */
  SENT: 'sent',
} as const;
export type MessageDirectionValue =
  (typeof MessageDirection)[keyof typeof MessageDirection];
export const MESSAGE_DIRECTIONS = Object.values(MessageDirection);

export const ConversationActionType = {
  STARTED: 'started',
  CLOSED: 'closed',
  REOPENED: 'reopened',
  CATEGORY_CHANGED: 'category-changed',
  // The person got in touch again about something already logged.
  CALLER_FOLLOWED_UP: 'caller-followed-up',
  NOTE_ADDED: 'note-added',
  // Questionnaires to get answered by the person. It ends when they are
  // answered, or when it is sent back without answers.
  INFORMATION_REQUESTED: 'information-requested',
  INFORMATION_PROVIDED: 'information-provided',
  INFORMATION_NOT_PROVIDED: 'information-not-provided',
  RESPONSE_ADDED: 'response-added',
  RESPONSE_RETURNED: 'response-returned',
  RESPONSE_DELIVERED: 'response-delivered',
  // Our own follow-up, after the response was delivered.
  FOLLOW_UP_SET: 'follow-up-set',
  FOLLOW_UP_REMOVED: 'follow-up-removed',
  FOLLOW_UP_DONE: 'follow-up-done',
} as const;
export type ConversationActionTypeValue =
  (typeof ConversationActionType)[keyof typeof ConversationActionType];

/** Who an entry is by. The system has no user (automatic closing). */
export const ConversationActorType = {
  USER: 'user',
  SYSTEM: 'system',
} as const;
export type ConversationActorTypeValue =
  (typeof ConversationActorType)[keyof typeof ConversationActorType];

/** How many issue categories one call can be about. */
export const MAX_CALL_CATEGORIES = 10;
export const MAX_CONVERSATION_MESSAGE_LENGTH = 10_000;
export const MAX_CONVERSATION_NOTE_LENGTH = 2_000;
export const MAX_FILES_PER_MESSAGE = 10;

// ---------------------------------------------------------------------------
// Files sent with messages, in object storage
// ---------------------------------------------------------------------------

export const CorrespondenceFileStatus = {
  // The upload URL was handed out; the file may not be stored yet.
  PENDING: 'pending',
  // Stored, but not part of a message yet.
  UPLOADED: 'uploaded',
  // Part of a message. It never changes after this.
  ATTACHED: 'attached',
} as const;

export const MAX_CORRESPONDENCE_FILE_SIZE = 25 * 1024 * 1024;
export const ALLOWED_CORRESPONDENCE_FILE_TYPES = [
  'application/pdf',
  'image/*',
  'video/*',
  'audio/*',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];
export const CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS = 15 * 60;
export const CORRESPONDENCE_FILE_DOWNLOAD_URL_EXPIRY_SECONDS = 5 * 60;
/** Files uploaded but never sent are removed after this long. */
export const CORRESPONDENCE_UNSENT_FILE_LIFETIME_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Permissions
// ---------------------------------------------------------------------------

export interface CorrespondencePermissionInfo {
  /** The permission string, e.g. "correspondence-view-conversations". */
  key: string;
  name: string;
  description: string;
}

export interface CorrespondencePermissionGroup {
  featureKey: string;
  featureName: string;
  permissions: CorrespondencePermissionInfo[];
}

/*
 * The permissions of the Correspondence module, grouped as its Permissions
 * page shows them. They cover the whole module, not one inbox. Keep them in
 * step with `CorrespondencePermissionsData` in the Admin permission picker.
 */
export const CorrespondencePermissionCatalog: CorrespondencePermissionGroup[] = [
  {
    featureKey: 'conversations',
    featureName: 'Conversations',
    permissions: [
      {
        key: Permissions.CORRESPONDENCE_VIEW_CONVERSATIONS,
        name: 'View Conversations',
        description: 'Read every conversation, with its files and person',
      },
      {
        key: Permissions.CORRESPONDENCE_MANAGE_CONVERSATIONS,
        name: 'Manage Conversations',
        description:
          'Everything in View Conversations, plus log calls, add messages, notes and responses, request information, do follow-ups, close and reopen conversations, and edit the details of people',
      },
    ],
  },
  {
    featureKey: 'setup',
    featureName: 'Setup',
    permissions: [
      {
        key: Permissions.CORRESPONDENCE_VIEW_SETUP_DATA,
        name: 'View Setup Data',
        description: 'See the issue categories and questionnaires',
      },
      {
        key: Permissions.CORRESPONDENCE_MANAGE_SETUP_DATA,
        name: 'Manage Setup Data',
        description:
          'Everything in View Setup Data, plus add, edit and delete issue categories and questionnaires',
      },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      {
        key: Permissions.CORRESPONDENCE_MANAGE_INBOXES,
        name: 'Manage Inboxes',
        description: 'Add, edit and delete inboxes',
      },
      {
        key: Permissions.CORRESPONDENCE_VIEW_PERMISSIONS,
        name: 'View Permissions',
        description:
          'See who holds each Correspondence permission, and the user groups and their members',
      },
      {
        key: Permissions.CORRESPONDENCE_MANAGE_PERMISSIONS,
        name: 'Manage Permissions',
        description:
          'Everything in View Permissions, plus add or remove users, groups and committees, and manage the user groups',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Questionnaires
// ---------------------------------------------------------------------------

export const QuestionType = {
  YES_NO: 'yes-no',
  CHOICE: 'choice',
  MULTIPLE_CHOICE: 'multiple-choice',
  DURATION: 'duration',
  TEXT: 'text',
} as const;
export type QuestionTypeValue = (typeof QuestionType)[keyof typeof QuestionType];
export const QUESTION_TYPES = Object.values(QuestionType);
export const QuestionTypeNames: Record<QuestionTypeValue, string> = {
  [QuestionType.YES_NO]: 'Yes/No',
  [QuestionType.CHOICE]: 'Choose one',
  [QuestionType.MULTIPLE_CHOICE]: 'Choose multiple',
  [QuestionType.DURATION]: 'Duration',
  [QuestionType.TEXT]: 'Text',
};

export const YesNoAnswer = { YES: 'yes', NO: 'no' } as const;
export const YesNoAnswerNames = {
  [YesNoAnswer.YES]: 'Yes',
  [YesNoAnswer.NO]: 'No',
} as const;

/** How many questionnaires an issue category can have. */
export const MAX_CATEGORY_QUESTIONNAIRES = 20;
export const MAX_QUESTIONS = 100;
export const MAX_QUESTION_OPTIONS = 30;
export const MAX_QUESTION_DEPTH = 5;
export const MAX_QUESTION_LENGTH = 500;
export const MAX_QUESTION_HELP_LENGTH = 1_000;
export const MAX_QUESTION_OPTION_LENGTH = 200;
export const MAX_QUESTION_ANSWER_LENGTH = 2_000;
/** The highest number of years, months or days in a duration. */
export const MAX_DURATION_VALUE = 999;
