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
  /** From the person. */
  RECEIVED: 'received',
  /** To the person. */
  SENT: 'sent',
} as const;
export type MessageDirectionValue =
  (typeof MessageDirection)[keyof typeof MessageDirection];
export const MESSAGE_DIRECTIONS = Object.values(MessageDirection);

export const ConversationActionType = {
  STARTED: 'started',
  CLOSED: 'closed',
  // The person got in touch again about something already logged.
  CALLER_FOLLOWED_UP: 'caller-followed-up',
  NOTES_ADDED: 'notes-added',
  // Questionnaires to get answered by the person. It ends when they are
  // answered, or when it is sent back without answers.
  INFORMATION_REQUESTED: 'information-requested',
  INFORMATION_PROVIDED: 'information-provided',
  INFORMATION_NOT_PROVIDED: 'information-not-provided',
  RESPONSE_ADDED: 'response-added',
  // Until it is delivered. Has the whole response as it is from then on.
  RESPONSE_CHANGED: 'response-changed',
  RESPONSE_DELIVERED: 'response-delivered',
  // Our own follow-up, after the response was delivered.
  FOLLOW_UP_DONE: 'follow-up-done',
  // Files kept with a letter, such as a scan of it.
  FILE_ADDED: 'file-added',
  FILE_DELETED: 'file-deleted',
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

/** What a conversation or a note came in. Left out for a conversation started by a call. */
export const ConversationSource = { CALL: 'call', LETTER: 'letter' } as const;
export type ConversationSourceValue =
  (typeof ConversationSource)[keyof typeof ConversationSource];

/** How many issue categories one conversation can have. */
export const MAX_CONVERSATION_CATEGORIES = 10;
export const MAX_CONVERSATION_MESSAGE_LENGTH = 10_000;
export const MAX_CONVERSATION_NOTE_LENGTH = 2_000;

// ---------------------------------------------------------------------------
// Relationships between people
// ---------------------------------------------------------------------------

/** What one person is to another. */
export const PersonRelationship = {
  PARENT: 'parent',
  CHILD: 'child',
  SPOUSE: 'spouse',
  SIBLING: 'sibling',
  GRANDPARENT: 'grandparent',
  GRANDCHILD: 'grandchild',
  UNCLE_AUNT: 'uncle-aunt',
  NEPHEW_NIECE: 'nephew-niece',
  COUSIN: 'cousin',
  IN_LAW: 'in-law',
  FRIEND: 'friend',
  NEIGHBOUR: 'neighbour',
  COLLEAGUE: 'colleague',
  // Described in a few words.
  OTHER: 'other',
} as const;
export type PersonRelationshipValue =
  (typeof PersonRelationship)[keyof typeof PersonRelationship];
export const PERSON_RELATIONSHIPS = Object.values(PersonRelationship);
export const PersonRelationshipNames: Record<PersonRelationshipValue, string> = {
  [PersonRelationship.PARENT]: 'Parent',
  [PersonRelationship.CHILD]: 'Child',
  [PersonRelationship.SPOUSE]: 'Spouse',
  [PersonRelationship.SIBLING]: 'Sibling',
  [PersonRelationship.GRANDPARENT]: 'Grandparent',
  [PersonRelationship.GRANDCHILD]: 'Grandchild',
  [PersonRelationship.UNCLE_AUNT]: 'Uncle or Aunt',
  [PersonRelationship.NEPHEW_NIECE]: 'Nephew or Niece',
  [PersonRelationship.COUSIN]: 'Cousin',
  [PersonRelationship.IN_LAW]: 'In-law',
  [PersonRelationship.FRIEND]: 'Friend',
  [PersonRelationship.NEIGHBOUR]: 'Neighbour',
  [PersonRelationship.COLLEAGUE]: 'Colleague',
  [PersonRelationship.OTHER]: 'Other',
};

const INVERSES: Partial<Record<PersonRelationshipValue, PersonRelationshipValue>> = {
  [PersonRelationship.PARENT]: PersonRelationship.CHILD,
  [PersonRelationship.CHILD]: PersonRelationship.PARENT,
  [PersonRelationship.GRANDPARENT]: PersonRelationship.GRANDCHILD,
  [PersonRelationship.GRANDCHILD]: PersonRelationship.GRANDPARENT,
  [PersonRelationship.UNCLE_AUNT]: PersonRelationship.NEPHEW_NIECE,
  [PersonRelationship.NEPHEW_NIECE]: PersonRelationship.UNCLE_AUNT,
};

/** The same relationship from the other person's side. */
export const invertRelationship = (relationship: PersonRelationshipValue) =>
  INVERSES[relationship] ?? relationship;

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

export const CorrespondenceFileStatus = {
  // The upload URL was handed out; the file may not be stored yet.
  PENDING: 'pending',
  READY: 'ready',
} as const;

export const MAX_CORRESPONDENCE_FILE_SIZE = 25 * 1024 * 1024;
/** Scans, photos and documents. Not image/*: an SVG can contain scripts. */
export const ALLOWED_CORRESPONDENCE_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/tiff',
  'image/heic',
  'image/heif',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS = 15 * 60;
export const CORRESPONDENCE_FILE_DOWNLOAD_URL_EXPIRY_SECONDS = 5 * 60;

/** Why a file can't be added, if it can't. */
export function correspondenceFileProblem(mimeType: string, size: number): string | null {
  if (!ALLOWED_CORRESPONDENCE_FILE_TYPES.includes(mimeType)) {
    return 'Only PDF, image and Word files can be added.';
  }
  if (!Number.isSafeInteger(size) || size <= 0) return 'The file is empty.';
  return size > MAX_CORRESPONDENCE_FILE_SIZE
    ? `Files can be at most ${MAX_CORRESPONDENCE_FILE_SIZE / (1024 * 1024)} MB.`
    : null;
}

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
 * page shows them. They cover the whole module, not one state. Each of the
 * conversations group also allows reading conversations. Keep them in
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
        description: 'Read every conversation, with its person',
      },
      {
        key: Permissions.CORRESPONDENCE_CORRESPOND_WITH_CALLERS,
        name: 'Correspond with Callers',
        description:
          'Log calls and add new people, record how people are related, record that a caller followed up, fill in requested questionnaires or send them back, deliver responses, close conversations, add notes and edit people',
      },
      {
        key: Permissions.CORRESPONDENCE_TRANSCRIBE_LETTERS,
        name: 'Log Letters',
        description:
          'Start conversations from letters or add them as notes, add and delete their files, add new people and edit people',
      },
      {
        key: Permissions.CORRESPONDENCE_RESPOND_TO_CONVERSATIONS,
        name: 'Respond to Conversations',
        description:
          'Add responses and edit them until they are delivered, request more information first, close conversations, add notes and edit people',
      },
      {
        key: Permissions.CORRESPONDENCE_FOLLOW_UP,
        name: 'Follow Up',
        description:
          'Record followups on responses that were delivered, which sets another date or closes the conversation, add notes and edit people',
      },
    ],
  },
  {
    featureKey: 'ai-assistant',
    featureName: 'AI Assistant',
    permissions: [
      {
        key: Permissions.CORRESPONDENCE_USE_AI_ASSISTANT,
        name: 'Use AI Assistant',
        description:
          "Ask the AI assistant questions about the correspondence. It only sees the data the user's other permissions allow, without phone numbers and CNICs. Also translate text in the Transcribe tool",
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
        description: 'See the issue categories, questionnaires and response library',
      },
      {
        key: Permissions.CORRESPONDENCE_MANAGE_SETUP_DATA,
        name: 'Manage Setup Data',
        description:
          'Everything in View Setup Data, plus add, edit and delete issue categories, questionnaires and library responses',
      },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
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

/** What a questionnaire is about: the person, or an issue they have. */
export const QuestionnaireType = { PROFILE: 'profile', ISSUE: 'issue' } as const;
export type QuestionnaireTypeValue = (typeof QuestionnaireType)[keyof typeof QuestionnaireType];
export const QUESTIONNAIRE_TYPES = Object.values(QuestionnaireType);
export const QuestionnaireTypeNames: Record<QuestionnaireTypeValue, string> = {
  [QuestionnaireType.PROFILE]: 'Profile',
  [QuestionnaireType.ISSUE]: 'Issue',
};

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
