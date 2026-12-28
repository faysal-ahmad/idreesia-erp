import type {
  ConversationActionTypeValue,
  ConversationActorTypeValue,
  ConversationEntryKindValue,
  ConversationStatusValue,
  MessageDirectionValue,
  QuestionTypeValue,
} from 'meteor/idreesia-common/constants/correspondence';

interface Stamped {
  _id?: string;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface CorrespondenceInboxDocument extends Stamped {
  name: string;
  description?: string;
  isActive: boolean;
}

export interface CorrespondenceIssueCategoryDocument extends Stamped {
  name: string;
  description?: string;
  isActive: boolean;
  questionnaireIds: string[];
}

export interface CorrespondenceCustomerDocument extends Stamped {
  name: string;
  mobileNumber?: string;
  landlineNumber?: string;
  landlineDigits?: string;
  cnicNumber?: string;
  city?: string;
  country?: string;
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
  name: string;
  description?: string;
  isActive: boolean;
  activeQuestions: CorrespondenceQuestionDocument[];
  draftQuestions: CorrespondenceQuestionDocument[];
  draftRevision: number;
}

export interface CorrespondenceConversationDocument extends Stamped {
  conversationNumber: string;
  customerId: string;
  status: ConversationStatusValue;
  startedAt: Date;
  lastActivityAt: Date;
  closedAt?: Date;
  questionnaireAnswers: Array<{ questionnaireId: string; text: string }>;
}

export interface CorrespondenceInformationRequest {
  _id: string;
  questionnaires: Array<{ _id: string; name: string }>;
  inboxId: string;
  note?: string;
}

export interface CorrespondenceThreadDocument extends Stamped {
  conversationId: string;
  issueCategoryId: string;
  inboxId: string;
  status: ConversationStatusValue;
  position: number;
  startedAt: Date;
  lastActivityAt: Date;
  closedAt?: Date;
  informationRequest?: CorrespondenceInformationRequest;
  version: number;
}

export interface CorrespondenceEntryDocument {
  _id?: string;
  conversationId: string;
  threadId: string;
  sequence: number;
  kind: ConversationEntryKindValue;
  actorType: ConversationActorTypeValue;
  direction?: MessageDirectionValue;
  text?: string;
  messageDate?: Date;
  actionType?: ConversationActionTypeValue;
  note?: string;
  details?: Record<string, unknown>;
  createdAt: Date;
  createdBy?: string;
}

export interface CorrespondenceFileDocument extends Stamped {
  inboxId: string;
  conversationId?: string;
  threadId?: string;
  entryId?: string;
  fileName: string;
  mimeType: string;
  size: number;
  fileKey: string;
  status: string;
  uploadExpiresAt?: Date;
}

export interface CorrespondenceCounterDocument {
  _id?: string;
  year: number;
  seq: number;
}
