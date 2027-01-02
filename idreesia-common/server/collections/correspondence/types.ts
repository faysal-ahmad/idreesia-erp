import type {
  ConversationActionTypeValue,
  ConversationActorTypeValue,
  ConversationEntryKindValue,
  FollowUpUnitValue,
  PersonRelationshipValue,
  MessageDirectionValue,
  QuestionnaireTypeValue,
  QuestionTypeValue,
  ConversationStateValue,
  PeghamTokenStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';

interface Stamped {
  _id?: string;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface CorrespondenceIssueCategoryDocument extends Stamped {
  name: string;
  description?: string;
  isActive: boolean;
  questionnaireIds: string[];
  ownIssueProfileId?: string;
  personWithIssueProfileId?: string;
  personReportingProfileId?: string;
}

export interface CorrespondenceLibraryResponseDocument extends Stamped {
  name: string;
  urduText?: string;
  englishText?: string;
  issueCategoryId?: string;
  isActive: boolean;
}

export interface CorrespondencePersonDocument extends Stamped {
  name: string;
  mobileNumber?: string;
  landlineNumber?: string;
  landlineDigits?: string;
  cnicNumber?: string;
  city?: string;
  country?: string;
}

export interface CorrespondenceRelationshipDocument extends Stamped {
  /** The lower of the two ids. */
  personId: string;
  relatedPersonId: string;
  /** What the first one is to the second. */
  relationship: PersonRelationshipValue;
  description?: string;
}

export interface CorrespondenceFilledQuestionnaireDocument {
  _id?: string;
  personId: string;
  questionnaireId: string;
  questionnaireName: string;
  text: string;
  answers: Array<{ questionId: string; type: QuestionTypeValue; value: string }>;
  conversationId: string;
  answeredAt: Date;
  answeredBy: string;
}

export interface CorrespondenceQuestionDocument {
  _id: string;
  text?: string;
  helpText?: string;
  type: QuestionTypeValue;
  isRequired: boolean;
  options?: Array<{ _id: string; label?: string }>;
  parentId?: string;
  askWhen?: string[];
}

export interface CorrespondenceQuestionnaireDocument extends Stamped {
  type: QuestionnaireTypeValue;
  name: string;
  description?: string;
  isActive: boolean;
  activeQuestions: CorrespondenceQuestionDocument[];
  draftQuestions: CorrespondenceQuestionDocument[];
  draftRevision: number;
}

export interface CorrespondenceInformationRequest {
  _id: string;
  questionnaires: Array<{ _id: string; name: string }>;
  urduNote?: string;
  englishNote?: string;
}

export interface CorrespondenceFollowUpAfter {
  count: number;
  unit: FollowUpUnitValue;
}

export interface CorrespondenceConversationDocument extends Stamped {
  conversationNumber: string;
  personWithIssueId: string;
  /** The same person, unless it was on someone's behalf. */
  personReportingId: string;
  /** Empty only for one started from a letter. */
  issueCategoryIds: string[];
  state: ConversationStateValue;
  stateSince: Date;
  startedAt: Date;
  lastActivityAt: Date;
  closedAt?: Date;
  callerFollowedUpAt?: Date;
  informationRequest?: CorrespondenceInformationRequest;
  followUpAfter?: CorrespondenceFollowUpAfter;
  followUpDate?: Date;
  version: number;
}

export interface CorrespondenceEntryDocument {
  _id?: string;
  conversationId: string;
  sequence: number;
  kind: ConversationEntryKindValue;
  actorType: ConversationActorTypeValue;
  direction?: MessageDirectionValue;
  text?: string;
  messageDate?: Date;
  actionType?: ConversationActionTypeValue;
  /** A response, a letter or the message of a caller has one of them or both. */
  urduText?: string;
  englishText?: string;
  urduNote?: string;
  englishNote?: string;
  details?: Record<string, unknown>;
  createdAt: Date;
  createdBy?: string;
}

export interface CorrespondencePeghamTokenDocument extends Stamped {
  tokenNumber: string;
  conversationId: string;
  /** The person with the issue. */
  personId: string;
  status: PeghamTokenStatusValue;
  /** When and by whom it was closed or cancelled. */
  endedAt?: Date;
  endedBy?: string;
}

export interface CorrespondenceCounterDocument {
  _id?: string;
  year: number;
  seq: number;
}
