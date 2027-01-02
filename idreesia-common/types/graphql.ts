export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Currency: { input: unknown; output: unknown; }
  Date: { input: unknown; output: unknown; }
  DateTime: { input: unknown; output: unknown; }
  EmailAddress: { input: unknown; output: unknown; }
  JSON: { input: unknown; output: unknown; }
  JSONObject: { input: unknown; output: unknown; }
  PhoneNumber: { input: unknown; output: unknown; }
  PostalCode: { input: unknown; output: unknown; }
  Time: { input: unknown; output: unknown; }
  Timestamp: { input: unknown; output: unknown; }
  URL: { input: unknown; output: unknown; }
  UtcOffset: { input: unknown; output: unknown; }
};

export type AdminHrEmployeesBaseDataInput = {
  employeeCount?: InputMaybe<Scalars['Int']['input']>;
  include: Array<AdminHrEmployeesBaseOption>;
};

export enum AdminHrEmployeesBaseOption {
  Documents = 'DOCUMENTS',
  Employees = 'EMPLOYEES',
  QualitySetup = 'QUALITY_SETUP',
  Setup = 'SETUP',
  SopRules = 'SOP_RULES'
}

export type AdminHrEmployeesTransactionalDataInput = {
  fromDate: Scalars['String']['input'];
  include: Array<AdminHrEmployeesTransactionalOption>;
  toDate: Scalars['String']['input'];
};

export enum AdminHrEmployeesTransactionalOption {
  Appraisals = 'APPRAISALS',
  Attendance = 'ATTENDANCE',
  Audits = 'AUDITS',
  Bonuses = 'BONUSES',
  Inductions = 'INDUCTIONS',
  Leaves = 'LEAVES',
  Loans = 'LOANS',
  Ncrs = 'NCRS',
  Salaries = 'SALARIES',
  SopFindings = 'SOP_FINDINGS',
  Training = 'TRAINING'
}

export type AdminHrKarkunsBaseDataInput = {
  include: Array<AdminHrKarkunsBaseOption>;
  karkunCount?: InputMaybe<Scalars['Int']['input']>;
};

export enum AdminHrKarkunsBaseOption {
  Documents = 'DOCUMENTS',
  Duties = 'DUTIES',
  Karkuns = 'KARKUNS',
  QualitySetup = 'QUALITY_SETUP',
  SopRules = 'SOP_RULES',
  Teams = 'TEAMS'
}

export type AdminHrKarkunsTransactionalDataInput = {
  fromDate: Scalars['String']['input'];
  include: Array<AdminHrKarkunsTransactionalOption>;
  toDate: Scalars['String']['input'];
};

export enum AdminHrKarkunsTransactionalOption {
  Audits = 'AUDITS',
  Competences = 'COMPETENCES',
  DutyAttendance = 'DUTY_ATTENDANCE',
  Inductions = 'INDUCTIONS',
  Ncrs = 'NCRS',
  SopFindings = 'SOP_FINDINGS',
  Training = 'TRAINING'
}

export type AdminKarkunLocationType = {
  __typename?: 'AdminKarkunLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentId?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type AdminPurchasingBaseDataInput = {
  include: Array<AdminPurchasingBaseOption>;
};

export enum AdminPurchasingBaseOption {
  Catalog = 'CATALOG',
  PettyCash = 'PETTY_CASH',
  Vendors = 'VENDORS'
}

export type AdminPurchasingTransactionalDataInput = {
  fromDate: Scalars['String']['input'];
  include: Array<AdminPurchasingTransactionalOption>;
  toDate: Scalars['String']['input'];
};

export enum AdminPurchasingTransactionalOption {
  PettyCash = 'PETTY_CASH',
  Requisitions = 'REQUISITIONS',
  StoreRequisitions = 'STORE_REQUISITIONS'
}

export type AdminSampleDataCount = {
  __typename?: 'AdminSampleDataCount';
  count: Scalars['Int']['output'];
  label: Scalars['String']['output'];
};

export type AdminSampleDataResult = {
  __typename?: 'AdminSampleDataResult';
  messages: Array<Scalars['String']['output']>;
  summary: Array<AdminSampleDataCount>;
};

export type AdminSampleDataStatus = {
  __typename?: 'AdminSampleDataStatus';
  allowed: Scalars['Boolean']['output'];
  environment?: Maybe<Scalars['String']['output']>;
};

export type AdminStoresBaseDataInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  stockLevel?: InputMaybe<AdminStoresStockLevel>;
};

export enum AdminStoresStockLevel {
  High = 'HIGH',
  Low = 'LOW',
  Normal = 'NORMAL'
}

export type AdminStoresTransactionalDataInput = {
  fromDate: Scalars['String']['input'];
  include: Array<AdminStoresTransactionalOption>;
  physicalStoreId: Scalars['String']['input'];
  toDate: Scalars['String']['input'];
};

export enum AdminStoresTransactionalOption {
  IssuanceForms = 'ISSUANCE_FORMS',
  PurchaseForms = 'PURCHASE_FORMS',
  StockAdjustments = 'STOCK_ADJUSTMENTS'
}

export type AiAssistantModuleSettingsInput = {
  assistantMaxTokens: Scalars['Int']['input'];
  assistantModel: Scalars['String']['input'];
  maxConcurrentQueries: Scalars['Int']['input'];
  maxToolCallsPerTurn: Scalars['Int']['input'];
  queryRowLimit: Scalars['Int']['input'];
  queryTimeoutMs: Scalars['Int']['input'];
};

export type AiAssistantModuleSettingsType = {
  __typename?: 'AiAssistantModuleSettingsType';
  assistantMaxTokens?: Maybe<Scalars['Int']['output']>;
  assistantModel?: Maybe<Scalars['String']['output']>;
  maxConcurrentQueries?: Maybe<Scalars['Int']['output']>;
  maxToolCallsPerTurn?: Maybe<Scalars['Int']['output']>;
  queryRowLimit?: Maybe<Scalars['Int']['output']>;
  queryTimeoutMs?: Maybe<Scalars['Int']['output']>;
};

export type AppraisalCriterionInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  weight?: InputMaybe<Scalars['Float']['input']>;
};

export type AppraisalCriterionType = {
  __typename?: 'AppraisalCriterionType';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  weight?: Maybe<Scalars['Float']['output']>;
};

export type AppraisalRatingInput = {
  comments?: InputMaybe<Scalars['String']['input']>;
  criterionId: Scalars['String']['input'];
  rating?: InputMaybe<Scalars['Int']['input']>;
};

export type AppraisalRatingType = {
  __typename?: 'AppraisalRatingType';
  comments?: Maybe<Scalars['String']['output']>;
  criterionId?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  rating?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  weight?: Maybe<Scalars['Float']['output']>;
};

export type AppraisalTemplateType = {
  __typename?: 'AppraisalTemplateType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  criteria?: Maybe<Array<Maybe<AppraisalCriterionType>>>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ratingLabels?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type Attachment = {
  __typename?: 'Attachment';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  data?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type AuditChecklistItemInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  autoCheck?: InputMaybe<Scalars['String']['input']>;
  guidance?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type AuditChecklistItemType = {
  __typename?: 'AuditChecklistItemType';
  _id?: Maybe<Scalars['String']['output']>;
  autoCheck?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type AuditChecklistType = {
  __typename?: 'AuditChecklistType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  items?: Maybe<Array<Maybe<AuditChecklistItemType>>>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type AuditFindingType = {
  __typename?: 'AuditFindingType';
  _id?: Maybe<Scalars['String']['output']>;
  affectedPeople?: Maybe<Array<Maybe<HrEmployeeType>>>;
  affectedPersonIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  autoCheck?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  itemId?: Maybe<Scalars['String']['output']>;
  ncr?: Maybe<NcrType>;
  ncrId?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type AuditLogFilter = {
  entityId?: InputMaybe<Scalars['String']['input']>;
  operationBy?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};

export type AuditLogType = {
  __typename?: 'AuditLogType';
  _id?: Maybe<Scalars['String']['output']>;
  auditValues?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  entityId?: Maybe<Scalars['String']['output']>;
  entityType?: Maybe<Scalars['String']['output']>;
  operationBy?: Maybe<Scalars['String']['output']>;
  operationByImageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  operationByImageUrl?: Maybe<Scalars['String']['output']>;
  operationByName?: Maybe<Scalars['String']['output']>;
  operationTime?: Maybe<Scalars['String']['output']>;
  operationType?: Maybe<Scalars['String']['output']>;
};

export type BenefitLineInput = {
  amount: Scalars['Float']['input'];
  benefitTypeId: Scalars['String']['input'];
};

export type BenefitLineType = {
  __typename?: 'BenefitLineType';
  amount?: Maybe<Scalars['Float']['output']>;
  benefitTypeId?: Maybe<Scalars['String']['output']>;
};

export type BenefitTypeType = {
  __typename?: 'BenefitTypeType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  payment?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type BonusLineType = {
  __typename?: 'BonusLineType';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  basisSalary?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  job?: Maybe<JobType>;
  jobId?: Maybe<Scalars['String']['output']>;
  paidOn?: Maybe<Scalars['String']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  run?: Maybe<BonusRunType>;
  runId?: Maybe<Scalars['String']['output']>;
  salaryId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type BonusRunType = {
  __typename?: 'BonusRunType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  basis?: Maybe<Scalars['String']['output']>;
  bonusType?: Maybe<BonusTypeType>;
  bonusTypeId?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  employees?: Maybe<Scalars['Int']['output']>;
  lines?: Maybe<Array<Maybe<BonusLineType>>>;
  month?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  paidOn?: Maybe<Scalars['String']['output']>;
  paymentMode?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  returnReason?: Maybe<Scalars['String']['output']>;
  returnedAt?: Maybe<Scalars['String']['output']>;
  returnedBy?: Maybe<Scalars['String']['output']>;
  salaryMonth?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type BonusTypeType = {
  __typename?: 'BonusTypeType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  defaultBasis?: Maybe<Scalars['String']['output']>;
  defaultValue?: Maybe<Scalars['Float']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type CityFilter = {
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  peripheryOf?: InputMaybe<Scalars['String']['input']>;
  region?: InputMaybe<Scalars['String']['input']>;
};

export type CityMehfilType = {
  __typename?: 'CityMehfilType';
  _id?: Maybe<Scalars['String']['output']>;
  address?: Maybe<Scalars['String']['output']>;
  cityId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  karkunCount?: Maybe<Scalars['Int']['output']>;
  lcdAvailability?: Maybe<Scalars['Boolean']['output']>;
  mehfilStartYear?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  otherMehfilDetails?: Maybe<Scalars['String']['output']>;
  tabAvailability?: Maybe<Scalars['Boolean']['output']>;
  timingDetails?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type CityType = {
  __typename?: 'CityType';
  _id?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  karkunCount?: Maybe<Scalars['Int']['output']>;
  mehfils?: Maybe<Array<Maybe<CityMehfilType>>>;
  memberCount?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  peripheryOf?: Maybe<Scalars['String']['output']>;
  peripheryOfCity?: Maybe<CityType>;
  region?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type CommitteeBasicType = {
  __typename?: 'CommitteeBasicType';
  _id?: Maybe<Scalars['String']['output']>;
  color?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type CommitteeFeatureType = {
  __typename?: 'CommitteeFeatureType';
  category?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type CommitteeMemberType = {
  __typename?: 'CommitteeMemberType';
  hasLoginAccount?: Maybe<Scalars['Boolean']['output']>;
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  karkun?: Maybe<PersonBasicType>;
  karkunId?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
};

export type CommitteeMembersPageType = {
  __typename?: 'CommitteeMembersPageType';
  data?: Maybe<Array<Maybe<CommitteeMemberType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export enum CommitteeRole {
  Coordinator = 'COORDINATOR',
  Guest = 'GUEST',
  Member = 'MEMBER',
  Observer = 'OBSERVER'
}

export type CommitteeType = {
  __typename?: 'CommitteeType';
  _id?: Maybe<Scalars['String']['output']>;
  color?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  features?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  guestCount?: Maybe<Scalars['Int']['output']>;
  locationId?: Maybe<Scalars['String']['output']>;
  memberCount?: Maybe<Scalars['Int']['output']>;
  members?: Maybe<Array<Maybe<CommitteeMemberType>>>;
  name?: Maybe<Scalars['String']['output']>;
  observerCount?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type CompetenceCellType = {
  __typename?: 'CompetenceCellType';
  competency?: Maybe<CompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  expiresOn?: Maybe<Scalars['String']['output']>;
  isMandatory?: Maybe<Scalars['Boolean']['output']>;
  isRequired?: Maybe<Scalars['Boolean']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  recordId?: Maybe<Scalars['String']['output']>;
  requiredLevel?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type CompetencyType = {
  __typename?: 'CompetencyType';
  _id?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
  validityMonths?: Maybe<Scalars['Int']['output']>;
};

export type CorrespondenceAiChatType = {
  __typename?: 'CorrespondenceAiChatType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  messages?: Maybe<Array<CorrespondenceAiMessageType>>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceAiMessageType = {
  __typename?: 'CorrespondenceAiMessageType';
  content?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
  views?: Maybe<Array<CorrespondenceAiViewType>>;
};

export type CorrespondenceAiQueryResultType = {
  __typename?: 'CorrespondenceAiQueryResultType';
  _id?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  rowCount?: Maybe<Scalars['Int']['output']>;
  rows?: Maybe<Scalars['String']['output']>;
  truncated?: Maybe<Scalars['Boolean']['output']>;
};

export type CorrespondenceAiStatusType = {
  __typename?: 'CorrespondenceAiStatusType';
  configured?: Maybe<Scalars['Boolean']['output']>;
  queriesConfigured?: Maybe<Scalars['Boolean']['output']>;
};

export type CorrespondenceAiViewFieldType = {
  __typename?: 'CorrespondenceAiViewFieldType';
  field?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceAiViewType = {
  __typename?: 'CorrespondenceAiViewType';
  columns?: Maybe<Array<CorrespondenceAiViewFieldType>>;
  conversationIds?: Maybe<Array<Scalars['String']['output']>>;
  resultId?: Maybe<Scalars['String']['output']>;
  stats?: Maybe<Array<CorrespondenceAiViewFieldType>>;
  title?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceCategoryQuestionnaireType = {
  __typename?: 'CorrespondenceCategoryQuestionnaireType';
  _id: Scalars['String']['output'];
  isActive: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
};

export type CorrespondenceConversationFilter = {
  closedFrom?: InputMaybe<Scalars['String']['input']>;
  closedTo?: InputMaybe<Scalars['String']['input']>;
  followUpFrom?: InputMaybe<Scalars['String']['input']>;
  followUpTo?: InputMaybe<Scalars['String']['input']>;
  issueCategoryIds?: InputMaybe<Array<Scalars['String']['input']>>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
  startedFrom?: InputMaybe<Scalars['String']['input']>;
  startedTo?: InputMaybe<Scalars['String']['input']>;
  states?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type CorrespondenceConversationType = {
  __typename?: 'CorrespondenceConversationType';
  _id: Scalars['String']['output'];
  callerFollowedUpAt?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  conversationNumber: Scalars['String']['output'];
  followUpAfter?: Maybe<CorrespondenceFollowUpAfterType>;
  followUpDate?: Maybe<Scalars['String']['output']>;
  informationRequest?: Maybe<CorrespondenceInformationRequestType>;
  issueCategories: Array<CorrespondenceIssueCategoryType>;
  issueCategoryIds: Array<Scalars['String']['output']>;
  lastActivityAt: Scalars['String']['output'];
  peghamTokens: Array<CorrespondencePeghamTokenType>;
  personReporting?: Maybe<CorrespondencePersonType>;
  personReportingId: Scalars['String']['output'];
  personWithIssue?: Maybe<CorrespondencePersonType>;
  personWithIssueId: Scalars['String']['output'];
  relationship?: Maybe<CorrespondenceRelationshipType>;
  startedAt: Scalars['String']['output'];
  state: Scalars['String']['output'];
  stateSince: Scalars['String']['output'];
  version: Scalars['Int']['output'];
};

export type CorrespondenceEntryType = {
  __typename?: 'CorrespondenceEntryType';
  _id: Scalars['String']['output'];
  aboutPersonName?: Maybe<Scalars['String']['output']>;
  actionType?: Maybe<Scalars['String']['output']>;
  actorType: Scalars['String']['output'];
  answeredAt?: Maybe<Scalars['String']['output']>;
  categoryNames?: Maybe<Array<Scalars['String']['output']>>;
  createdAt: Scalars['String']['output'];
  createdBy?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  direction?: Maybe<Scalars['String']['output']>;
  englishNote?: Maybe<Scalars['String']['output']>;
  englishText?: Maybe<Scalars['String']['output']>;
  followUpAfter?: Maybe<CorrespondenceFollowUpAfterType>;
  followUpDate?: Maybe<Scalars['String']['output']>;
  fromState?: Maybe<Scalars['String']['output']>;
  kind: Scalars['String']['output'];
  messageDate?: Maybe<Scalars['String']['output']>;
  personReportingId?: Maybe<Scalars['String']['output']>;
  personReportingName?: Maybe<Scalars['String']['output']>;
  questionnaireName?: Maybe<Scalars['String']['output']>;
  questionnaireNames?: Maybe<Array<Scalars['String']['output']>>;
  questionnaireType?: Maybe<Scalars['String']['output']>;
  sequence: Scalars['Int']['output'];
  source?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  toState?: Maybe<Scalars['String']['output']>;
  tokenNumber?: Maybe<Scalars['String']['output']>;
  urduNote?: Maybe<Scalars['String']['output']>;
  urduText?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceFilledAnswerInput = {
  questionId: Scalars['String']['input'];
  type: Scalars['String']['input'];
  value: Scalars['String']['input'];
};

export type CorrespondenceFilledAnswerType = {
  __typename?: 'CorrespondenceFilledAnswerType';
  questionId: Scalars['String']['output'];
  type: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type CorrespondenceFilledQuestionnaireInput = {
  answers?: InputMaybe<Array<CorrespondenceFilledAnswerInput>>;
  filledQuestionnaireId?: InputMaybe<Scalars['String']['input']>;
  questionnaireId: Scalars['String']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
};

export type CorrespondenceFilledQuestionnaireType = {
  __typename?: 'CorrespondenceFilledQuestionnaireType';
  _id: Scalars['String']['output'];
  answeredAt: Scalars['String']['output'];
  answeredBy: Scalars['String']['output'];
  answeredByName?: Maybe<Scalars['String']['output']>;
  answers: Array<CorrespondenceFilledAnswerType>;
  conversationId: Scalars['String']['output'];
  conversationNumber?: Maybe<Scalars['String']['output']>;
  personId: Scalars['String']['output'];
  questionnaireId: Scalars['String']['output'];
  questionnaireName: Scalars['String']['output'];
  text: Scalars['String']['output'];
};

export type CorrespondenceFollowUpAfterInput = {
  count: Scalars['Int']['input'];
  unit: Scalars['String']['input'];
};

export type CorrespondenceFollowUpAfterType = {
  __typename?: 'CorrespondenceFollowUpAfterType';
  count: Scalars['Int']['output'];
  unit: Scalars['String']['output'];
};

export type CorrespondenceGroupMember = {
  __typename?: 'CorrespondenceGroupMember';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceInformationRequestType = {
  __typename?: 'CorrespondenceInformationRequestType';
  _id: Scalars['String']['output'];
  englishNote?: Maybe<Scalars['String']['output']>;
  questionnaires: Array<CorrespondenceQuestionnaireNameType>;
  urduNote?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceIssueCategoryType = {
  __typename?: 'CorrespondenceIssueCategoryType';
  _id: Scalars['String']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  ownIssueProfileId?: Maybe<Scalars['String']['output']>;
  personReportingProfileId?: Maybe<Scalars['String']['output']>;
  personWithIssueProfileId?: Maybe<Scalars['String']['output']>;
  questionnaires?: Maybe<Array<CorrespondenceCategoryQuestionnaireType>>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceLibraryResponseType = {
  __typename?: 'CorrespondenceLibraryResponseType';
  _id: Scalars['String']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  englishText?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  issueCategory?: Maybe<CorrespondenceIssueCategoryType>;
  issueCategoryId?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduText?: Maybe<Scalars['String']['output']>;
};

export type CorrespondencePeghamTokenType = {
  __typename?: 'CorrespondencePeghamTokenType';
  _id: Scalars['String']['output'];
  conversationId: Scalars['String']['output'];
  conversationNumber?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  createdBy?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  endedAt?: Maybe<Scalars['String']['output']>;
  endedBy?: Maybe<Scalars['String']['output']>;
  endedByName?: Maybe<Scalars['String']['output']>;
  personId: Scalars['String']['output'];
  personName?: Maybe<Scalars['String']['output']>;
  status: Scalars['String']['output'];
  tokenNumber: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type CorrespondencePermissionAssignment = {
  __typename?: 'CorrespondencePermissionAssignment';
  committees?: Maybe<Array<Maybe<CorrespondencePermissionCommitteeHolder>>>;
  description?: Maybe<Scalars['String']['output']>;
  groups?: Maybe<Array<Maybe<CorrespondencePermissionGroupHolder>>>;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<CorrespondencePermissionHolder>>>;
};

export type CorrespondencePermissionCommitteeHolder = {
  __typename?: 'CorrespondencePermissionCommitteeHolder';
  committeeId: Scalars['String']['output'];
  locationName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type CorrespondencePermissionGroup = {
  __typename?: 'CorrespondencePermissionGroup';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions?: Maybe<Array<Maybe<CorrespondencePermissionAssignment>>>;
};

export type CorrespondencePermissionGroupHolder = {
  __typename?: 'CorrespondencePermissionGroupHolder';
  groupId: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type CorrespondencePermissionHolder = {
  __typename?: 'CorrespondencePermissionHolder';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type CorrespondencePersonType = {
  __typename?: 'CorrespondencePersonType';
  _id: Scalars['String']['output'];
  city?: Maybe<Scalars['String']['output']>;
  cnicNumber?: Maybe<Scalars['String']['output']>;
  conversationCount: Scalars['Int']['output'];
  country?: Maybe<Scalars['String']['output']>;
  landlineNumber?: Maybe<Scalars['String']['output']>;
  mobileNumber?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type CorrespondenceQuestionInput = {
  _id: Scalars['String']['input'];
  askWhen?: InputMaybe<Array<Scalars['String']['input']>>;
  helpText?: InputMaybe<Scalars['String']['input']>;
  isRequired: Scalars['Boolean']['input'];
  options?: InputMaybe<Array<CorrespondenceQuestionOptionInput>>;
  parentId?: InputMaybe<Scalars['String']['input']>;
  text: Scalars['String']['input'];
  type: Scalars['String']['input'];
};

export type CorrespondenceQuestionOptionInput = {
  _id: Scalars['String']['input'];
  label: Scalars['String']['input'];
};

export type CorrespondenceQuestionOptionType = {
  __typename?: 'CorrespondenceQuestionOptionType';
  _id: Scalars['String']['output'];
  label: Scalars['String']['output'];
};

export type CorrespondenceQuestionType = {
  __typename?: 'CorrespondenceQuestionType';
  _id: Scalars['String']['output'];
  askWhen: Array<Scalars['String']['output']>;
  helpText?: Maybe<Scalars['String']['output']>;
  isRequired: Scalars['Boolean']['output'];
  options: Array<CorrespondenceQuestionOptionType>;
  parentId?: Maybe<Scalars['String']['output']>;
  text: Scalars['String']['output'];
  type: Scalars['String']['output'];
};

export type CorrespondenceQuestionnaireNameType = {
  __typename?: 'CorrespondenceQuestionnaireNameType';
  _id: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type CorrespondenceQuestionnaireToAskType = {
  __typename?: 'CorrespondenceQuestionnaireToAskType';
  _id: Scalars['String']['output'];
  isAboutReporter: Scalars['Boolean']['output'];
  issueCategoryIds: Array<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  questions: Array<CorrespondenceQuestionType>;
  type: Scalars['String']['output'];
};

export type CorrespondenceQuestionnaireType = {
  __typename?: 'CorrespondenceQuestionnaireType';
  _id: Scalars['String']['output'];
  activeQuestions: Array<CorrespondenceQuestionType>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  draftQuestions: Array<CorrespondenceQuestionType>;
  draftRevision: Scalars['Int']['output'];
  hasDraftChanges: Scalars['Boolean']['output'];
  isActive: Scalars['Boolean']['output'];
  issueCategoryNames?: Maybe<Array<Scalars['String']['output']>>;
  name: Scalars['String']['output'];
  type: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type CorrespondenceRelationshipType = {
  __typename?: 'CorrespondenceRelationshipType';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  personId: Scalars['String']['output'];
  relatedPerson?: Maybe<CorrespondencePersonType>;
  relatedPersonId: Scalars['String']['output'];
  relationship: Scalars['String']['output'];
};

export type CorrespondenceRequestedQuestionnaireType = {
  __typename?: 'CorrespondenceRequestedQuestionnaireType';
  _id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  questions: Array<CorrespondenceQuestionType>;
};

export type CorrespondenceUserGroup = {
  __typename?: 'CorrespondenceUserGroup';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<CorrespondenceGroupMember>>>;
};

export type DaAccessType = {
  __typename?: 'DaAccessType';
  locationId: Scalars['String']['output'];
  permissions: Array<Scalars['String']['output']>;
};

export type DaAttendanceSheetRowType = {
  __typename?: 'DaAttendanceSheetRowType';
  _id: Scalars['String']['output'];
  absentCount: Scalars['Int']['output'];
  daysOnDuty: Scalars['Int']['output'];
  dutyId: Scalars['String']['output'];
  dutyName?: Maybe<Scalars['String']['output']>;
  karkunId: Scalars['String']['output'];
  lateCount: Scalars['Int']['output'];
  month: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  percentage: Scalars['Int']['output'];
  presentCount: Scalars['Int']['output'];
  unmarkedCount: Scalars['Int']['output'];
};

export type DaDutyMemberType = {
  __typename?: 'DaDutyMemberType';
  canMarkOwnAttendance?: Maybe<Scalars['Boolean']['output']>;
  daysOfWeek?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  karkun?: Maybe<PersonBasicType>;
  karkunId: Scalars['String']['output'];
};

export type DaDutyType = {
  __typename?: 'DaDutyType';
  _id: Scalars['String']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  locationId: Scalars['String']['output'];
  mehfilDutyId?: Maybe<Scalars['String']['output']>;
  members: Array<Maybe<DaDutyMemberType>>;
  name: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type DaGeoLocationInput = {
  accuracy?: InputMaybe<Scalars['Float']['input']>;
  latitude: Scalars['Float']['input'];
  longitude: Scalars['Float']['input'];
};

export type DaMehfilDutyType = {
  __typename?: 'DaMehfilDutyType';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type DaMyDutyType = {
  __typename?: 'DaMyDutyType';
  attendance?: Maybe<Scalars['String']['output']>;
  attendanceSource?: Maybe<Scalars['String']['output']>;
  canMarkOwnAttendance: Scalars['Boolean']['output'];
  date: Scalars['String']['output'];
  dutyId: Scalars['String']['output'];
  dutyName: Scalars['String']['output'];
  locationId: Scalars['String']['output'];
  locationName: Scalars['String']['output'];
};

export type DaMyLocationType = {
  __typename?: 'DaMyLocationType';
  hasWorkspace: Scalars['Boolean']['output'];
  locationId: Scalars['String']['output'];
  name: Scalars['String']['output'];
  parentId?: Maybe<Scalars['String']['output']>;
  permissions: Array<Scalars['String']['output']>;
  type: Scalars['String']['output'];
};

export type DaPlanDayType = {
  __typename?: 'DaPlanDayType';
  absentKarkunIds: Array<Maybe<Scalars['String']['output']>>;
  addedKarkunIds: Array<Maybe<Scalars['String']['output']>>;
  date: Scalars['String']['output'];
  dayOfWeek: Scalars['String']['output'];
  karkuns: Array<Maybe<DaPlanKarkunType>>;
  locked: Scalars['Boolean']['output'];
};

export type DaPlanDaysType = {
  __typename?: 'DaPlanDaysType';
  days: Array<Maybe<DaPlanDayType>>;
  startDate: Scalars['String']['output'];
};

export type DaPlanKarkunType = {
  __typename?: 'DaPlanKarkunType';
  addedForDay: Scalars['Boolean']['output'];
  attendance?: Maybe<Scalars['String']['output']>;
  contactNumber1?: Maybe<Scalars['String']['output']>;
  contactNumber2?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  karkunId: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  off: Scalars['Boolean']['output'];
};

export type DisciplinaryActionType = {
  __typename?: 'DisciplinaryActionType';
  _id?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  closedOn?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  issuedOn?: Maybe<Scalars['String']['output']>;
  ncr?: Maybe<NcrType>;
  ncrId?: Maybe<Scalars['String']['output']>;
  outcome?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type DiscussionAttachmentType = {
  __typename?: 'DiscussionAttachmentType';
  kind?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type DiscussionInfoType = {
  __typename?: 'DiscussionInfoType';
  canPin?: Maybe<Scalars['Boolean']['output']>;
  canPost?: Maybe<Scalars['Boolean']['output']>;
  videoCallsEnabled?: Maybe<Scalars['Boolean']['output']>;
};

export type DiscussionMemberType = {
  __typename?: 'DiscussionMemberType';
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  username?: Maybe<Scalars['String']['output']>;
};

export type DiscussionMessagePageType = {
  __typename?: 'DiscussionMessagePageType';
  hasMore?: Maybe<Scalars['Boolean']['output']>;
  messages?: Maybe<Array<Maybe<DiscussionMessageType>>>;
};

export type DiscussionMessageType = {
  __typename?: 'DiscussionMessageType';
  _id?: Maybe<Scalars['String']['output']>;
  attachments?: Maybe<Array<Maybe<DiscussionAttachmentType>>>;
  editedAt?: Maybe<Scalars['String']['output']>;
  isOwn?: Maybe<Scalars['Boolean']['output']>;
  isPinned?: Maybe<Scalars['Boolean']['output']>;
  isStarred?: Maybe<Scalars['Boolean']['output']>;
  isSystem?: Maybe<Scalars['Boolean']['output']>;
  reactions?: Maybe<Array<Maybe<DiscussionReactionType>>>;
  senderId?: Maybe<Scalars['String']['output']>;
  senderImageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  senderImageUrl?: Maybe<Scalars['String']['output']>;
  senderName?: Maybe<Scalars['String']['output']>;
  sentAt?: Maybe<Scalars['String']['output']>;
  showInMainList?: Maybe<Scalars['Boolean']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  threadId?: Maybe<Scalars['String']['output']>;
  threadLastReplyAt?: Maybe<Scalars['String']['output']>;
  threadReplyCount?: Maybe<Scalars['Int']['output']>;
};

export type DiscussionReactionType = {
  __typename?: 'DiscussionReactionType';
  count?: Maybe<Scalars['Int']['output']>;
  emoji?: Maybe<Scalars['String']['output']>;
  reactedByMe?: Maybe<Scalars['Boolean']['output']>;
  usernames?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type DiscussionSyncType = {
  __typename?: 'DiscussionSyncType';
  deletedIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  hasOlder?: Maybe<Scalars['Boolean']['output']>;
  messages?: Maybe<Array<Maybe<DiscussionMessageType>>>;
  syncedAt?: Maybe<Scalars['String']['output']>;
};

export type DiscussionUnreadCountType = {
  __typename?: 'DiscussionUnreadCountType';
  committeeId?: Maybe<Scalars['String']['output']>;
  unreadCount?: Maybe<Scalars['Int']['output']>;
};

export type DiscussionVideoCallInfoType = {
  __typename?: 'DiscussionVideoCallInfoType';
  participantCount?: Maybe<Scalars['Int']['output']>;
};

export type DiscussionVideoCallType = {
  __typename?: 'DiscussionVideoCallType';
  url: Scalars['String']['output'];
};

export type DuplicatePersonGroupType = {
  __typename?: 'DuplicatePersonGroupType';
  count?: Maybe<Scalars['Int']['output']>;
  people?: Maybe<Array<Maybe<DuplicatePersonSummaryType>>>;
  value?: Maybe<Scalars['String']['output']>;
};

export type DuplicatePersonSummaryType = {
  __typename?: 'DuplicatePersonSummaryType';
  _id?: Maybe<Scalars['String']['output']>;
  cnicNumber?: Maybe<Scalars['String']['output']>;
  contactNumber1?: Maybe<Scalars['String']['output']>;
  contactNumber2?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export enum DutiesAttendancePermission {
  ManageAndPlanDuties = 'MANAGE_AND_PLAN_DUTIES',
  MarkAttendance = 'MARK_ATTENDANCE',
  View = 'VIEW'
}

export type DutyAttendanceSheetRowType = {
  __typename?: 'DutyAttendanceSheetRowType';
  _id?: Maybe<Scalars['String']['output']>;
  absentCount?: Maybe<Scalars['Int']['output']>;
  daysOnDuty?: Maybe<Scalars['Int']['output']>;
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  karkun?: Maybe<PersonType>;
  karkunId?: Maybe<Scalars['String']['output']>;
  lateCount?: Maybe<Scalars['Int']['output']>;
  location?: Maybe<DutyLocationType>;
  locationId?: Maybe<Scalars['String']['output']>;
  month?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  percentage?: Maybe<Scalars['Int']['output']>;
  presentCount?: Maybe<Scalars['Int']['output']>;
  shiftId?: Maybe<Scalars['String']['output']>;
  shiftName?: Maybe<Scalars['String']['output']>;
  unmarkedCount?: Maybe<Scalars['Int']['output']>;
};

export type DutyLocationType = {
  __typename?: 'DutyLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  attendanceGeofenceMeters?: Maybe<Scalars['Int']['output']>;
  canDelete?: Maybe<Scalars['Boolean']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  latitude?: Maybe<Scalars['Float']['output']>;
  longitude?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type DutyPlanDaysDayType = {
  __typename?: 'DutyPlanDaysDayType';
  date?: Maybe<Scalars['String']['output']>;
  dayOfWeek?: Maybe<Scalars['String']['output']>;
  locked?: Maybe<Scalars['Boolean']['output']>;
  slots?: Maybe<Array<Maybe<DutyPlanDaysSlotType>>>;
};

export type DutyPlanDaysKarkunType = {
  __typename?: 'DutyPlanDaysKarkunType';
  attendance?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  karkunId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  off?: Maybe<Scalars['Boolean']['output']>;
};

export type DutyPlanDaysSlotType = {
  __typename?: 'DutyPlanDaysSlotType';
  absentKarkunIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  addedKarkunIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  addedKarkuns?: Maybe<Array<Maybe<DutyPlanDaysKarkunType>>>;
  shiftId?: Maybe<Scalars['String']['output']>;
  shiftName?: Maybe<Scalars['String']['output']>;
  teamKarkuns?: Maybe<Array<Maybe<DutyPlanDaysKarkunType>>>;
  teamName?: Maybe<Scalars['String']['output']>;
};

export type DutyPlanDaysType = {
  __typename?: 'DutyPlanDaysType';
  days?: Maybe<Array<Maybe<DutyPlanDaysDayType>>>;
  startDate?: Maybe<Scalars['String']['output']>;
};

export type DutyPlanWeekSlotType = {
  __typename?: 'DutyPlanWeekSlotType';
  shiftId?: Maybe<Scalars['String']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
  teamId?: Maybe<Scalars['String']['output']>;
  teamName?: Maybe<Scalars['String']['output']>;
};

export type DutyPlanWeekType = {
  __typename?: 'DutyPlanWeekType';
  shifts?: Maybe<Array<Maybe<DutyShiftType>>>;
  slots?: Maybe<Array<Maybe<DutyPlanWeekSlotType>>>;
};

export type DutyShiftType = {
  __typename?: 'DutyShiftType';
  _id?: Maybe<Scalars['String']['output']>;
  canDelete?: Maybe<Scalars['Boolean']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  endTime?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  startTime?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduName?: Maybe<Scalars['String']['output']>;
};

export type DutyType = {
  __typename?: 'DutyType';
  _id?: Maybe<Scalars['String']['output']>;
  canDelete?: Maybe<Scalars['Boolean']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isMehfilDuty?: Maybe<Scalars['Boolean']['output']>;
  locations?: Maybe<Array<Maybe<DutyLocationType>>>;
  name?: Maybe<Scalars['String']['output']>;
  requirements?: Maybe<Array<Maybe<HrKarkunDutyRequirementType>>>;
  shifts?: Maybe<Array<Maybe<DutyShiftType>>>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduName?: Maybe<Scalars['String']['output']>;
};

export type EmployeeAttendanceSheetRowType = {
  __typename?: 'EmployeeAttendanceSheetRowType';
  _id?: Maybe<Scalars['String']['output']>;
  absentCount?: Maybe<Scalars['Int']['output']>;
  cnicNumber?: Maybe<Scalars['String']['output']>;
  contactNumber?: Maybe<Scalars['String']['output']>;
  daysOnRoster?: Maybe<Scalars['Int']['output']>;
  employeeId?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  jobId?: Maybe<Scalars['String']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
  lateCount?: Maybe<Scalars['Int']['output']>;
  leaveDays?: Maybe<Scalars['Float']['output']>;
  month?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  percentage?: Maybe<Scalars['Int']['output']>;
  presentCount?: Maybe<Scalars['Int']['output']>;
  unmarkedCount?: Maybe<Scalars['Int']['output']>;
};

export type EmployeeCompetenceType = {
  __typename?: 'EmployeeCompetenceType';
  _id?: Maybe<Scalars['String']['output']>;
  achievedOn?: Maybe<Scalars['String']['output']>;
  competency?: Maybe<CompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  expiresOn?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  isCurrent?: Maybe<Scalars['Boolean']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  trainingSessionId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  verifiedAt?: Maybe<Scalars['String']['output']>;
  verifiedBy?: Maybe<Scalars['String']['output']>;
};

export type EmployeeRosterDayEmployeeType = {
  __typename?: 'EmployeeRosterDayEmployeeType';
  attendance?: Maybe<Scalars['String']['output']>;
  employeeId?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  leave?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  off?: Maybe<Scalars['Boolean']['output']>;
};

export type EmployeeRosterDayType = {
  __typename?: 'EmployeeRosterDayType';
  date?: Maybe<Scalars['String']['output']>;
  dayOfWeek?: Maybe<Scalars['String']['output']>;
  employees?: Maybe<Array<Maybe<EmployeeRosterDayEmployeeType>>>;
  locked?: Maybe<Scalars['Boolean']['output']>;
};

export type EmployeeRosterDaysType = {
  __typename?: 'EmployeeRosterDaysType';
  days?: Maybe<Array<Maybe<EmployeeRosterDayType>>>;
  jobId?: Maybe<Scalars['String']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
};

export type EmploymentEventType = {
  __typename?: 'EmploymentEventType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['JSON']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  eventType?: Maybe<Scalars['String']['output']>;
  exitReason?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type EnrolledTrustedDeviceType = {
  __typename?: 'EnrolledTrustedDeviceType';
  deviceId: Scalars['String']['output'];
  deviceSecret: Scalars['String']['output'];
};

export type FaceRecognitionSettingsType = {
  __typename?: 'FaceRecognitionSettingsType';
  defaults?: Maybe<FaceRecognitionSettingsValuesType>;
  matchThreshold?: Maybe<Scalars['Float']['output']>;
  minDetectionScore?: Maybe<Scalars['Float']['output']>;
  minFacePixels?: Maybe<Scalars['Int']['output']>;
  minFacePose?: Maybe<Scalars['Int']['output']>;
  minMatchMargin?: Maybe<Scalars['Float']['output']>;
  minSharpness?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type FaceRecognitionSettingsValuesType = {
  __typename?: 'FaceRecognitionSettingsValuesType';
  matchThreshold?: Maybe<Scalars['Float']['output']>;
  minDetectionScore?: Maybe<Scalars['Float']['output']>;
  minFacePixels?: Maybe<Scalars['Int']['output']>;
  minFacePose?: Maybe<Scalars['Int']['output']>;
  minMatchMargin?: Maybe<Scalars['Float']['output']>;
  minSharpness?: Maybe<Scalars['Int']['output']>;
};

export type FaceVectorResultType = {
  __typename?: 'FaceVectorResultType';
  status?: Maybe<Scalars['String']['output']>;
  vector?: Maybe<Array<Scalars['Float']['output']>>;
};

export type FreeFormCityType = {
  __typename?: 'FreeFormCityType';
  count?: Maybe<Scalars['Int']['output']>;
  locationId?: Maybe<Scalars['String']['output']>;
  locationName?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type FreeFormValueType = {
  __typename?: 'FreeFormValueType';
  count?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type HrAiConversationType = {
  __typename?: 'HrAiConversationType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  messages?: Maybe<Array<Maybe<HrAiMessageType>>>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type HrAiDocumentReviewType = {
  __typename?: 'HrAiDocumentReviewType';
  review?: Maybe<Scalars['String']['output']>;
  warning?: Maybe<Scalars['String']['output']>;
};

export type HrAiMessageType = {
  __typename?: 'HrAiMessageType';
  content?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  queries?: Maybe<Array<Maybe<HrAiQueryLogType>>>;
  role?: Maybe<Scalars['String']['output']>;
  views?: Maybe<Array<Maybe<HrAiViewType>>>;
};

export type HrAiModelInput = {
  id: Scalars['String']['input'];
  inputPricePerMillion: Scalars['Float']['input'];
  name: Scalars['String']['input'];
  outputPricePerMillion: Scalars['Float']['input'];
};

export type HrAiModelType = {
  __typename?: 'HrAiModelType';
  id?: Maybe<Scalars['String']['output']>;
  inputPricePerMillion?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  outputPricePerMillion?: Maybe<Scalars['Float']['output']>;
};

export type HrAiModuleSettingsInput = {
  assistantMaxTokens: Scalars['Int']['input'];
  assistantModel: Scalars['String']['input'];
  draftingMaxTokens: Scalars['Int']['input'];
  draftingModel: Scalars['String']['input'];
  maxConcurrentQueries: Scalars['Int']['input'];
  maxToolCallsPerTurn: Scalars['Int']['input'];
  queryRowLimit: Scalars['Int']['input'];
  queryTimeoutMs: Scalars['Int']['input'];
  sopRulesMaxTokens: Scalars['Int']['input'];
  sopRulesModel: Scalars['String']['input'];
};

export type HrAiModuleSettingsType = {
  __typename?: 'HrAiModuleSettingsType';
  assistantMaxTokens?: Maybe<Scalars['Int']['output']>;
  assistantModel?: Maybe<Scalars['String']['output']>;
  draftingMaxTokens?: Maybe<Scalars['Int']['output']>;
  draftingModel?: Maybe<Scalars['String']['output']>;
  maxConcurrentQueries?: Maybe<Scalars['Int']['output']>;
  maxToolCallsPerTurn?: Maybe<Scalars['Int']['output']>;
  queryRowLimit?: Maybe<Scalars['Int']['output']>;
  queryTimeoutMs?: Maybe<Scalars['Int']['output']>;
  sopRulesMaxTokens?: Maybe<Scalars['Int']['output']>;
  sopRulesModel?: Maybe<Scalars['String']['output']>;
};

export type HrAiQueryLogType = {
  __typename?: 'HrAiQueryLogType';
  collection?: Maybe<Scalars['String']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  ms?: Maybe<Scalars['Int']['output']>;
  pipeline?: Maybe<Scalars['String']['output']>;
  resultId?: Maybe<Scalars['String']['output']>;
  rowCount?: Maybe<Scalars['Int']['output']>;
};

export type HrAiQueryResultType = {
  __typename?: 'HrAiQueryResultType';
  _id?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  rowCount?: Maybe<Scalars['Int']['output']>;
  rows?: Maybe<Scalars['String']['output']>;
  truncated?: Maybe<Scalars['Boolean']['output']>;
};

export type HrAiSettingsInput = {
  budgetWarningPercent: Scalars['Int']['input'];
  correspondence: AiAssistantModuleSettingsInput;
  employees: HrAiModuleSettingsInput;
  karkuns: HrAiModuleSettingsInput;
  models: Array<HrAiModelInput>;
  monthlyBudgetUsd: Scalars['Float']['input'];
  security: AiAssistantModuleSettingsInput;
  userMonthlyBudgetUsd: Scalars['Float']['input'];
};

export type HrAiSettingsType = {
  __typename?: 'HrAiSettingsType';
  budgetWarningPercent?: Maybe<Scalars['Int']['output']>;
  correspondence?: Maybe<AiAssistantModuleSettingsType>;
  employees?: Maybe<HrAiModuleSettingsType>;
  karkuns?: Maybe<HrAiModuleSettingsType>;
  models?: Maybe<Array<Maybe<HrAiModelType>>>;
  monthlyBudgetUsd?: Maybe<Scalars['Float']['output']>;
  security?: Maybe<AiAssistantModuleSettingsType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  userMonthlyBudgetUsd?: Maybe<Scalars['Float']['output']>;
};

export type HrAiStatusType = {
  __typename?: 'HrAiStatusType';
  configured?: Maybe<Scalars['Boolean']['output']>;
  queriesConfigured?: Maybe<Scalars['Boolean']['output']>;
};

export type HrAiUsageRowType = {
  __typename?: 'HrAiUsageRowType';
  costUsd?: Maybe<Scalars['Float']['output']>;
  inputTokens?: Maybe<Scalars['Int']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  outputTokens?: Maybe<Scalars['Int']['output']>;
  requests?: Maybe<Scalars['Int']['output']>;
};

export type HrAiUsageSummaryType = {
  __typename?: 'HrAiUsageSummaryType';
  byFeature?: Maybe<Array<Maybe<HrAiUsageRowType>>>;
  byUser?: Maybe<Array<Maybe<HrAiUsageRowType>>>;
  month?: Maybe<Scalars['String']['output']>;
  totalCostUsd?: Maybe<Scalars['Float']['output']>;
  totalRequests?: Maybe<Scalars['Int']['output']>;
};

export type HrAiViewFieldType = {
  __typename?: 'HrAiViewFieldType';
  field?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
};

export type HrAiViewType = {
  __typename?: 'HrAiViewType';
  columns?: Maybe<Array<Maybe<HrAiViewFieldType>>>;
  personIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  resultId?: Maybe<Scalars['String']['output']>;
  stats?: Maybe<Array<Maybe<HrAiViewFieldType>>>;
  title?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type HrAppraisalType = {
  __typename?: 'HrAppraisalType';
  _id?: Maybe<Scalars['String']['output']>;
  ackMethod?: Maybe<Scalars['String']['output']>;
  ackRecordedBy?: Maybe<Scalars['String']['output']>;
  acknowledgedAt?: Maybe<Scalars['String']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  employeeComments?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  improvements?: Maybe<Scalars['String']['output']>;
  overallRating?: Maybe<Scalars['Float']['output']>;
  periodFrom?: Maybe<Scalars['String']['output']>;
  periodTo?: Maybe<Scalars['String']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  ratingLabels?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  ratings?: Maybe<Array<Maybe<AppraisalRatingType>>>;
  recommendedCourseIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  recommendedCourses?: Maybe<Array<Maybe<TrainingCourseType>>>;
  returnReason?: Maybe<Scalars['String']['output']>;
  returnedAt?: Maybe<Scalars['String']['output']>;
  returnedBy?: Maybe<Scalars['String']['output']>;
  reviewedAt?: Maybe<Scalars['String']['output']>;
  reviewedBy?: Maybe<Scalars['String']['output']>;
  reviewer?: Maybe<HrEmployeeType>;
  reviewerComments?: Maybe<Scalars['String']['output']>;
  reviewerPersonId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  strengths?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
  templateName?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrAuditType = {
  __typename?: 'HrAuditType';
  _id?: Maybe<Scalars['String']['output']>;
  auditDate?: Maybe<Scalars['String']['output']>;
  auditNo?: Maybe<Scalars['String']['output']>;
  auditor?: Maybe<HrEmployeeType>;
  auditorPersonId?: Maybe<Scalars['String']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  checklistId?: Maybe<Scalars['String']['output']>;
  checklistName?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  findings?: Maybe<Array<Maybe<AuditFindingType>>>;
  jobIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  jobs?: Maybe<Array<Maybe<JobType>>>;
  startedAt?: Maybe<Scalars['String']['output']>;
  startedBy?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrDocumentAcknowledgementType = {
  __typename?: 'HrDocumentAcknowledgementType';
  _id?: Maybe<Scalars['String']['output']>;
  acknowledgedAt?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  method?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  recordedBy?: Maybe<Scalars['String']['output']>;
  revisionId?: Maybe<Scalars['String']['output']>;
};

export type HrDocumentAudienceType = {
  __typename?: 'HrDocumentAudienceType';
  acknowledgement?: Maybe<HrDocumentAcknowledgementType>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type HrDocumentPendingCountType = {
  __typename?: 'HrDocumentPendingCountType';
  category?: Maybe<Scalars['String']['output']>;
  count?: Maybe<Scalars['Int']['output']>;
};

export type HrDocumentRevisionType = {
  __typename?: 'HrDocumentRevisionType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  changeSummary?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  englishContent?: Maybe<Scalars['String']['output']>;
  englishUpdatedAt?: Maybe<Scalars['String']['output']>;
  hasContent?: Maybe<Scalars['Boolean']['output']>;
  hasUrduContent?: Maybe<Scalars['Boolean']['output']>;
  returnReason?: Maybe<Scalars['String']['output']>;
  returnedAt?: Maybe<Scalars['String']['output']>;
  returnedBy?: Maybe<Scalars['String']['output']>;
  revisionNo?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  supersededAt?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduContent?: Maybe<Scalars['String']['output']>;
  urduUpdatedAt?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
  withdrawnAt?: Maybe<Scalars['String']['output']>;
  withdrawnBy?: Maybe<Scalars['String']['output']>;
};

export type HrDocumentType = {
  __typename?: 'HrDocumentType';
  _id?: Maybe<Scalars['String']['output']>;
  acknowledgedCount?: Maybe<Scalars['Int']['output']>;
  assignedJobs?: Maybe<Array<Maybe<JobType>>>;
  assignedPeople?: Maybe<Array<Maybe<HrEmployeeType>>>;
  audienceCount?: Maybe<Scalars['Int']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  currentRevision?: Maybe<HrDocumentRevisionType>;
  currentRevisionId?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  documentNo?: Maybe<Scalars['String']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  isReviewDue?: Maybe<Scalars['Boolean']['output']>;
  lastReviewedAt?: Maybe<Scalars['String']['output']>;
  lastReviewedBy?: Maybe<Scalars['String']['output']>;
  owner?: Maybe<HrEmployeeType>;
  ownerPersonId?: Maybe<Scalars['String']['output']>;
  reviewDueDate?: Maybe<Scalars['String']['output']>;
  reviewIntervalMonths?: Maybe<Scalars['Int']['output']>;
  revisions?: Maybe<Array<Maybe<HrDocumentRevisionType>>>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrEmployeeConfirmationInfoType = {
  __typename?: 'HrEmployeeConfirmationInfoType';
  openInductionItems?: Maybe<Scalars['Int']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  probationAppraisal?: Maybe<HrProbationAppraisalInfoType>;
};

export type HrEmployeeExitInfoType = {
  __typename?: 'HrEmployeeExitInfoType';
  loanOutstanding?: Maybe<Scalars['Float']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type HrEmployeeFilter = {
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  employmentStatus?: InputMaybe<Scalars['String']['input']>;
  jobId?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  probationEndingWithinDays?: InputMaybe<Scalars['String']['input']>;
  withoutProbationAppraisal?: InputMaybe<Scalars['Boolean']['input']>;
};

export type HrEmployeeType = {
  __typename?: 'HrEmployeeType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  dataSource?: Maybe<Scalars['String']['output']>;
  employeeData?: Maybe<PersonEmployeeDataType>;
  isEmployee?: Maybe<Scalars['Boolean']['output']>;
  isKarkun?: Maybe<Scalars['Boolean']['output']>;
  isVisitor?: Maybe<Scalars['Boolean']['output']>;
  karkunData?: Maybe<PersonKarkunDataType>;
  sharedData?: Maybe<PersonSharedDataType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type HrEmploymentSettingsType = {
  __typename?: 'HrEmploymentSettingsType';
  defaultProbationMonths?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type HrFileDownloadType = {
  __typename?: 'HrFileDownloadType';
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type HrFileType = {
  __typename?: 'HrFileType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  ownerType?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type HrFileUploadType = {
  __typename?: 'HrFileUploadType';
  contentType?: Maybe<Scalars['String']['output']>;
  uploadId?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type HrGroupMember = {
  __typename?: 'HrGroupMember';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAiConversationType = {
  __typename?: 'HrKarkunAiConversationType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  messages?: Maybe<Array<Maybe<HrKarkunAiMessageType>>>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAiDocumentReviewType = {
  __typename?: 'HrKarkunAiDocumentReviewType';
  review?: Maybe<Scalars['String']['output']>;
  warning?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAiMessageType = {
  __typename?: 'HrKarkunAiMessageType';
  content?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  queries?: Maybe<Array<Maybe<HrKarkunAiQueryLogType>>>;
  role?: Maybe<Scalars['String']['output']>;
  views?: Maybe<Array<Maybe<HrKarkunAiViewType>>>;
};

export type HrKarkunAiQueryLogType = {
  __typename?: 'HrKarkunAiQueryLogType';
  collection?: Maybe<Scalars['String']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  ms?: Maybe<Scalars['Int']['output']>;
  pipeline?: Maybe<Scalars['String']['output']>;
  resultId?: Maybe<Scalars['String']['output']>;
  rowCount?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunAiQueryResultType = {
  __typename?: 'HrKarkunAiQueryResultType';
  _id?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  rowCount?: Maybe<Scalars['Int']['output']>;
  rows?: Maybe<Scalars['String']['output']>;
  truncated?: Maybe<Scalars['Boolean']['output']>;
};

export type HrKarkunAiStatusType = {
  __typename?: 'HrKarkunAiStatusType';
  configured?: Maybe<Scalars['Boolean']['output']>;
  queriesConfigured?: Maybe<Scalars['Boolean']['output']>;
};

export type HrKarkunAiViewFieldType = {
  __typename?: 'HrKarkunAiViewFieldType';
  field?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAiViewType = {
  __typename?: 'HrKarkunAiViewType';
  columns?: Maybe<Array<Maybe<HrKarkunAiViewFieldType>>>;
  personIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  resultId?: Maybe<Scalars['String']['output']>;
  stats?: Maybe<Array<Maybe<HrKarkunAiViewFieldType>>>;
  title?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAuditChecklistItemInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  autoCheck?: InputMaybe<Scalars['String']['input']>;
  guidance?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type HrKarkunAuditChecklistItemType = {
  __typename?: 'HrKarkunAuditChecklistItemType';
  _id?: Maybe<Scalars['String']['output']>;
  autoCheck?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAuditChecklistType = {
  __typename?: 'HrKarkunAuditChecklistType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  items?: Maybe<Array<Maybe<HrKarkunAuditChecklistItemType>>>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunAuditFindingType = {
  __typename?: 'HrKarkunAuditFindingType';
  _id?: Maybe<Scalars['String']['output']>;
  affectedPeople?: Maybe<Array<Maybe<PersonType>>>;
  affectedPersonIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  autoCheck?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  itemId?: Maybe<Scalars['String']['output']>;
  ncr?: Maybe<HrKarkunNcrType>;
  ncrId?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunAuditType = {
  __typename?: 'HrKarkunAuditType';
  _id?: Maybe<Scalars['String']['output']>;
  auditDate?: Maybe<Scalars['String']['output']>;
  auditNo?: Maybe<Scalars['String']['output']>;
  auditor?: Maybe<PersonType>;
  auditorPersonId?: Maybe<Scalars['String']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  checklistId?: Maybe<Scalars['String']['output']>;
  checklistName?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  duties?: Maybe<Array<Maybe<DutyType>>>;
  dutyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  findings?: Maybe<Array<Maybe<HrKarkunAuditFindingType>>>;
  startedAt?: Maybe<Scalars['String']['output']>;
  startedBy?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunCompetenceCellType = {
  __typename?: 'HrKarkunCompetenceCellType';
  competency?: Maybe<HrKarkunCompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  duties?: Maybe<Array<Maybe<DutyType>>>;
  dutyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  expiresOn?: Maybe<Scalars['String']['output']>;
  isMandatory?: Maybe<Scalars['Boolean']['output']>;
  isRequired?: Maybe<Scalars['Boolean']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  recordId?: Maybe<Scalars['String']['output']>;
  requiredLevel?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunCompetenceType = {
  __typename?: 'HrKarkunCompetenceType';
  _id?: Maybe<Scalars['String']['output']>;
  achievedOn?: Maybe<Scalars['String']['output']>;
  competency?: Maybe<HrKarkunCompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  expiresOn?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  isCurrent?: Maybe<Scalars['Boolean']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  trainingSessionId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  verifiedAt?: Maybe<Scalars['String']['output']>;
  verifiedBy?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunCompetencyType = {
  __typename?: 'HrKarkunCompetencyType';
  _id?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
  validityMonths?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunDocumentAcknowledgementType = {
  __typename?: 'HrKarkunDocumentAcknowledgementType';
  _id?: Maybe<Scalars['String']['output']>;
  acknowledgedAt?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  method?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  recordedBy?: Maybe<Scalars['String']['output']>;
  revisionId?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunDocumentAssignmentType = {
  __typename?: 'HrKarkunDocumentAssignmentType';
  _id?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  duty?: Maybe<DutyType>;
  person?: Maybe<PersonType>;
  targetId?: Maybe<Scalars['String']['output']>;
  targetName?: Maybe<Scalars['String']['output']>;
  targetType?: Maybe<Scalars['String']['output']>;
  team?: Maybe<TeamType>;
};

export type HrKarkunDocumentAudienceType = {
  __typename?: 'HrKarkunDocumentAudienceType';
  acknowledgement?: Maybe<HrKarkunDocumentAcknowledgementType>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunDocumentRevisionType = {
  __typename?: 'HrKarkunDocumentRevisionType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  changeSummary?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrKarkunDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  englishContent?: Maybe<Scalars['String']['output']>;
  englishUpdatedAt?: Maybe<Scalars['String']['output']>;
  hasContent?: Maybe<Scalars['Boolean']['output']>;
  hasUrduContent?: Maybe<Scalars['Boolean']['output']>;
  returnReason?: Maybe<Scalars['String']['output']>;
  returnedAt?: Maybe<Scalars['String']['output']>;
  returnedBy?: Maybe<Scalars['String']['output']>;
  revisionNo?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  supersededAt?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduContent?: Maybe<Scalars['String']['output']>;
  urduUpdatedAt?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
  withdrawnAt?: Maybe<Scalars['String']['output']>;
  withdrawnBy?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunDocumentType = {
  __typename?: 'HrKarkunDocumentType';
  _id?: Maybe<Scalars['String']['output']>;
  acknowledgedCount?: Maybe<Scalars['Int']['output']>;
  assignments?: Maybe<Array<Maybe<HrKarkunDocumentAssignmentType>>>;
  audienceCount?: Maybe<Scalars['Int']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  currentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  currentRevisionId?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  documentNo?: Maybe<Scalars['String']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  isReviewDue?: Maybe<Scalars['Boolean']['output']>;
  lastReviewedAt?: Maybe<Scalars['String']['output']>;
  lastReviewedBy?: Maybe<Scalars['String']['output']>;
  owner?: Maybe<PersonType>;
  ownerPersonId?: Maybe<Scalars['String']['output']>;
  reviewDueDate?: Maybe<Scalars['String']['output']>;
  reviewIntervalMonths?: Maybe<Scalars['Int']['output']>;
  revisions?: Maybe<Array<Maybe<HrKarkunDocumentRevisionType>>>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunDutyCompetenceIssueType = {
  __typename?: 'HrKarkunDutyCompetenceIssueType';
  competency?: Maybe<HrKarkunCompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  expiresOn?: Maybe<Scalars['String']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  requiredLevel?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunDutyCompetenceWarningType = {
  __typename?: 'HrKarkunDutyCompetenceWarningType';
  issues?: Maybe<Array<Maybe<HrKarkunDutyCompetenceIssueType>>>;
  karkunId?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunDutyRequirementInput = {
  competencyId: Scalars['String']['input'];
  isMandatory?: InputMaybe<Scalars['Boolean']['input']>;
  requiredLevel: Scalars['Int']['input'];
};

export type HrKarkunDutyRequirementType = {
  __typename?: 'HrKarkunDutyRequirementType';
  competency?: Maybe<HrKarkunCompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  isMandatory?: Maybe<Scalars['Boolean']['output']>;
  requiredLevel?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunFileDownloadType = {
  __typename?: 'HrKarkunFileDownloadType';
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunFileType = {
  __typename?: 'HrKarkunFileType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  ownerType?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunFileUploadType = {
  __typename?: 'HrKarkunFileUploadType';
  contentType?: Maybe<Scalars['String']['output']>;
  uploadId?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunInductionItemType = {
  __typename?: 'HrKarkunInductionItemType';
  _id?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  completedOn?: Maybe<Scalars['String']['output']>;
  course?: Maybe<HrKarkunTrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrKarkunDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunInductionTemplateItemInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  courseId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type HrKarkunInductionTemplateItemType = {
  __typename?: 'HrKarkunInductionTemplateItemType';
  _id?: Maybe<Scalars['String']['output']>;
  course?: Maybe<HrKarkunTrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrKarkunDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunInductionTemplateType = {
  __typename?: 'HrKarkunInductionTemplateType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  duties?: Maybe<Array<Maybe<DutyType>>>;
  dutyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  items?: Maybe<Array<Maybe<HrKarkunInductionTemplateItemType>>>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunInductionType = {
  __typename?: 'HrKarkunInductionType';
  _id?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  items?: Maybe<Array<Maybe<HrKarkunInductionItemType>>>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  startedOn?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
  templateName?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunNcrActionType = {
  __typename?: 'HrKarkunNcrActionType';
  _id?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  completedOn?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  isOverdue?: Maybe<Scalars['Boolean']['output']>;
  owner?: Maybe<PersonType>;
  ownerPersonId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunNcrType = {
  __typename?: 'HrKarkunNcrType';
  _id?: Maybe<Scalars['String']['output']>;
  actions?: Maybe<Array<Maybe<HrKarkunNcrActionType>>>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  isRestricted?: Maybe<Scalars['Boolean']['output']>;
  location?: Maybe<DutyLocationType>;
  locationId?: Maybe<Scalars['String']['output']>;
  ncrNo?: Maybe<Scalars['String']['output']>;
  overdueActionCount?: Maybe<Scalars['Int']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  raisedOn?: Maybe<Scalars['String']['output']>;
  rootCause?: Maybe<Scalars['String']['output']>;
  severity?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  sourceRefId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  verifications?: Maybe<Array<Maybe<HrKarkunNcrVerificationType>>>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunNcrVerificationType = {
  __typename?: 'HrKarkunNcrVerificationType';
  effective?: Maybe<Scalars['Boolean']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  verifiedBy?: Maybe<Scalars['String']['output']>;
  verifiedOn?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunQmsAlertType = {
  __typename?: 'HrKarkunQmsAlertType';
  count?: Maybe<Scalars['Int']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunQmsAttendanceFiguresType = {
  __typename?: 'HrKarkunQmsAttendanceFiguresType';
  absent?: Maybe<Scalars['Int']['output']>;
  absentPercent?: Maybe<Scalars['Float']['output']>;
  late?: Maybe<Scalars['Int']['output']>;
  latePercent?: Maybe<Scalars['Float']['output']>;
  marked?: Maybe<Scalars['Int']['output']>;
  present?: Maybe<Scalars['Int']['output']>;
  presentPercent?: Maybe<Scalars['Float']['output']>;
};

export type HrKarkunQmsAttendanceWindowType = {
  __typename?: 'HrKarkunQmsAttendanceWindowType';
  absent?: Maybe<Scalars['Int']['output']>;
  absentPercent?: Maybe<Scalars['Float']['output']>;
  fromDate?: Maybe<Scalars['String']['output']>;
  karkunsWithoutDuty?: Maybe<Scalars['Int']['output']>;
  karkunsWithoutDutyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  late?: Maybe<Scalars['Int']['output']>;
  latePercent?: Maybe<Scalars['Float']['output']>;
  marked?: Maybe<Scalars['Int']['output']>;
  present?: Maybe<Scalars['Int']['output']>;
  presentPercent?: Maybe<Scalars['Float']['output']>;
  toDate?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunQmsCapaFiguresType = {
  __typename?: 'HrKarkunQmsCapaFiguresType';
  awaitingClosure?: Maybe<Scalars['Int']['output']>;
  openNcrs?: Maybe<Scalars['Int']['output']>;
  overdueActions?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunQmsCompetenceFiguresType = {
  __typename?: 'HrKarkunQmsCompetenceFiguresType';
  coveragePercent?: Maybe<Scalars['Float']['output']>;
  expired?: Maybe<Scalars['Int']['output']>;
  expiring?: Maybe<Scalars['Int']['output']>;
  met?: Maybe<Scalars['Int']['output']>;
  missing?: Maybe<Scalars['Int']['output']>;
  required?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunQmsDashboardType = {
  __typename?: 'HrKarkunQmsDashboardType';
  activeKarkuns?: Maybe<Scalars['Int']['output']>;
  alerts?: Maybe<Array<Maybe<HrKarkunQmsAlertType>>>;
  asOf?: Maybe<Scalars['String']['output']>;
  attendance?: Maybe<HrKarkunQmsAttendanceWindowType>;
  capa?: Maybe<HrKarkunQmsCapaFiguresType>;
  competence?: Maybe<HrKarkunQmsCompetenceFiguresType>;
  documents?: Maybe<HrKarkunQmsDocumentFiguresType>;
  inductions?: Maybe<HrKarkunQmsInductionFiguresType>;
  perDuty?: Maybe<Array<Maybe<HrKarkunQmsDutyFiguresType>>>;
  training?: Maybe<HrKarkunQmsTrainingFiguresType>;
};

export type HrKarkunQmsDocumentFiguresType = {
  __typename?: 'HrKarkunQmsDocumentFiguresType';
  acknowledged?: Maybe<Scalars['Int']['output']>;
  acknowledgementPercent?: Maybe<Scalars['Float']['output']>;
  active?: Maybe<Scalars['Int']['output']>;
  audience?: Maybe<Scalars['Int']['output']>;
  reviewDue?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunQmsDutyFiguresType = {
  __typename?: 'HrKarkunQmsDutyFiguresType';
  attendance?: Maybe<HrKarkunQmsAttendanceFiguresType>;
  coveragePercent?: Maybe<Scalars['Float']['output']>;
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  expired?: Maybe<Scalars['Int']['output']>;
  expiring?: Maybe<Scalars['Int']['output']>;
  karkuns?: Maybe<Scalars['Int']['output']>;
  met?: Maybe<Scalars['Int']['output']>;
  missing?: Maybe<Scalars['Int']['output']>;
  required?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunQmsInductionFiguresType = {
  __typename?: 'HrKarkunQmsInductionFiguresType';
  open?: Maybe<Scalars['Int']['output']>;
  overdue?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunQmsSettingsType = {
  __typename?: 'HrKarkunQmsSettingsType';
  expiryWarningDays?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunQmsTrainingFiguresType = {
  __typename?: 'HrKarkunQmsTrainingFiguresType';
  karkunsTrained?: Maybe<Scalars['Int']['output']>;
  sessionsCompleted?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunServiceAttendanceFiguresType = {
  __typename?: 'HrKarkunServiceAttendanceFiguresType';
  absent?: Maybe<Scalars['Int']['output']>;
  daysOnDuty?: Maybe<Scalars['Int']['output']>;
  late?: Maybe<Scalars['Int']['output']>;
  present?: Maybe<Scalars['Int']['output']>;
  reliabilityPercent?: Maybe<Scalars['Float']['output']>;
  shifts?: Maybe<Scalars['Int']['output']>;
  unmarked?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunServiceAttendanceType = {
  __typename?: 'HrKarkunServiceAttendanceType';
  allTime?: Maybe<HrKarkunServiceAttendanceFiguresType>;
  firstDutyDate?: Maybe<Scalars['String']['output']>;
  lastDutyDate?: Maybe<Scalars['String']['output']>;
  lastTwelveMonths?: Maybe<HrKarkunServiceAttendanceFiguresType>;
};

export type HrKarkunServiceDocumentsType = {
  __typename?: 'HrKarkunServiceDocumentsType';
  acknowledged?: Maybe<Scalars['Int']['output']>;
  applicable?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunServiceRecordType = {
  __typename?: 'HrKarkunServiceRecordType';
  attendance?: Maybe<HrKarkunServiceAttendanceType>;
  currentCompetences?: Maybe<Scalars['Int']['output']>;
  documents?: Maybe<HrKarkunServiceDocumentsType>;
  inductionsCompleted?: Maybe<Scalars['Int']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  teams?: Maybe<Array<Maybe<HrKarkunServiceTeamType>>>;
  training?: Maybe<HrKarkunServiceTrainingType>;
};

export type HrKarkunServiceTeamType = {
  __typename?: 'HrKarkunServiceTeamType';
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  location?: Maybe<DutyLocationType>;
  locationId?: Maybe<Scalars['String']['output']>;
  shift?: Maybe<DutyShiftType>;
  shiftId?: Maybe<Scalars['String']['output']>;
  teamId?: Maybe<Scalars['String']['output']>;
  teamName?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunServiceTrainingSessionType = {
  __typename?: 'HrKarkunServiceTrainingSessionType';
  attendance?: Maybe<Scalars['String']['output']>;
  courseId?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  scheduledOn?: Maybe<Scalars['String']['output']>;
  sessionId?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunServiceTrainingType = {
  __typename?: 'HrKarkunServiceTrainingType';
  sessions?: Maybe<Array<Maybe<HrKarkunServiceTrainingSessionType>>>;
  sessionsAttended?: Maybe<Scalars['Int']['output']>;
  sessionsPassed?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunSkillsMatrixRowType = {
  __typename?: 'HrKarkunSkillsMatrixRowType';
  cells?: Maybe<Array<Maybe<HrKarkunCompetenceCellType>>>;
  duties?: Maybe<Array<Maybe<DutyType>>>;
  dutyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunSkillsMatrixType = {
  __typename?: 'HrKarkunSkillsMatrixType';
  competencies?: Maybe<Array<Maybe<HrKarkunCompetencyType>>>;
  rows?: Maybe<Array<Maybe<HrKarkunSkillsMatrixRowType>>>;
};

export type HrKarkunSopFindingType = {
  __typename?: 'HrKarkunSopFindingType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  dismissReason?: Maybe<Scalars['String']['output']>;
  dismissedAt?: Maybe<Scalars['String']['output']>;
  dismissedBy?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrKarkunDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  firstFoundAt?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
  lastFoundAt?: Maybe<Scalars['String']['output']>;
  ncr?: Maybe<HrKarkunNcrType>;
  ncrId?: Maybe<Scalars['String']['output']>;
  refId?: Maybe<Scalars['String']['output']>;
  refType?: Maybe<Scalars['String']['output']>;
  ruleId?: Maybe<Scalars['String']['output']>;
  ruleTitle?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunSopRuleCheckRunType = {
  __typename?: 'HrKarkunSopRuleCheckRunType';
  failed?: Maybe<Scalars['Int']['output']>;
  findings?: Maybe<Scalars['Int']['output']>;
  rules?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunSopRuleExtractionType = {
  __typename?: 'HrKarkunSopRuleExtractionType';
  proposals?: Maybe<Array<Maybe<HrKarkunSopRuleProposalType>>>;
  warning?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunSopRuleInput = {
  checkType?: InputMaybe<Scalars['String']['input']>;
  clause?: InputMaybe<Scalars['String']['input']>;
  collection?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  kind: Scalars['String']['input'];
  params?: InputMaybe<HrKarkunSopRuleParamsInput>;
  pipeline?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type HrKarkunSopRuleParamsInput = {
  courseId?: InputMaybe<Scalars['String']['input']>;
  days?: InputMaybe<Scalars['Int']['input']>;
  documentId?: InputMaybe<Scalars['String']['input']>;
  dutyIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  months?: InputMaybe<Scalars['Int']['input']>;
  severity?: InputMaybe<Scalars['String']['input']>;
};

export type HrKarkunSopRuleParamsType = {
  __typename?: 'HrKarkunSopRuleParamsType';
  courseId?: Maybe<Scalars['String']['output']>;
  days?: Maybe<Scalars['Int']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  dutyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  months?: Maybe<Scalars['Int']['output']>;
  severity?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunSopRuleProposalType = {
  __typename?: 'HrKarkunSopRuleProposalType';
  checkType?: Maybe<Scalars['String']['output']>;
  clause?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  params?: Maybe<HrKarkunSopRuleParamsType>;
  pipeline?: Maybe<Scalars['String']['output']>;
  testCount?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunSopRuleTestType = {
  __typename?: 'HrKarkunSopRuleTestType';
  count?: Maybe<Scalars['Int']['output']>;
  sample?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type HrKarkunSopRuleType = {
  __typename?: 'HrKarkunSopRuleType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  checkType?: Maybe<Scalars['String']['output']>;
  clause?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrKarkunDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  fromAi?: Maybe<Scalars['Boolean']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  lastError?: Maybe<Scalars['String']['output']>;
  lastFindingCount?: Maybe<Scalars['Int']['output']>;
  lastRunAt?: Maybe<Scalars['String']['output']>;
  needsReview?: Maybe<Scalars['Boolean']['output']>;
  openFindingCount?: Maybe<Scalars['Int']['output']>;
  params?: Maybe<HrKarkunSopRuleParamsType>;
  pipeline?: Maybe<Scalars['String']['output']>;
  retiredAt?: Maybe<Scalars['String']['output']>;
  retiredBy?: Maybe<Scalars['String']['output']>;
  revisionId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunTrainingAttendeeResultInput = {
  attendance: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  result?: InputMaybe<Scalars['String']['input']>;
  score?: InputMaybe<Scalars['Float']['input']>;
};

export type HrKarkunTrainingAttendeeType = {
  __typename?: 'HrKarkunTrainingAttendeeType';
  attendance?: Maybe<Scalars['String']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  score?: Maybe<Scalars['Float']['output']>;
};

export type HrKarkunTrainingCourseCompetencyInput = {
  competencyId: Scalars['String']['input'];
  level: Scalars['Int']['input'];
};

export type HrKarkunTrainingCourseCompetencyType = {
  __typename?: 'HrKarkunTrainingCourseCompetencyType';
  competency?: Maybe<HrKarkunCompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunTrainingCourseType = {
  __typename?: 'HrKarkunTrainingCourseType';
  _id?: Maybe<Scalars['String']['output']>;
  competencies?: Maybe<Array<Maybe<HrKarkunTrainingCourseCompetencyType>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deliveryType?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  durationHours?: Maybe<Scalars['Float']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type HrKarkunTrainingNeedPersonType = {
  __typename?: 'HrKarkunTrainingNeedPersonType';
  competencies?: Maybe<Array<Maybe<HrKarkunCompetencyType>>>;
  competencyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type HrKarkunTrainingNeedType = {
  __typename?: 'HrKarkunTrainingNeedType';
  course?: Maybe<HrKarkunTrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  people?: Maybe<Array<Maybe<HrKarkunTrainingNeedPersonType>>>;
};

export type HrKarkunTrainingSessionType = {
  __typename?: 'HrKarkunTrainingSessionType';
  _id?: Maybe<Scalars['String']['output']>;
  attendeeCount?: Maybe<Scalars['Int']['output']>;
  attendees?: Maybe<Array<Maybe<HrKarkunTrainingAttendeeType>>>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  course?: Maybe<HrKarkunTrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  endsOn?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  scheduledOn?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  trainer?: Maybe<PersonType>;
  trainerName?: Maybe<Scalars['String']['output']>;
  trainerPersonId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  venue?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrLoanTransactionType = {
  __typename?: 'HrLoanTransactionType';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  date?: Maybe<Scalars['String']['output']>;
  loanId?: Maybe<Scalars['String']['output']>;
  month?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  salaryId?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  writeOffId?: Maybe<Scalars['String']['output']>;
};

export type HrLoanType = {
  __typename?: 'HrLoanType';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  disbursedBy?: Maybe<Scalars['String']['output']>;
  disbursedOn?: Maybe<Scalars['String']['output']>;
  installmentAmount?: Maybe<Scalars['Float']['output']>;
  isLegacy?: Maybe<Scalars['Boolean']['output']>;
  loanType?: Maybe<Scalars['String']['output']>;
  outstanding?: Maybe<Scalars['Float']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedBy?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  settledOn?: Maybe<Scalars['String']['output']>;
  startMonth?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  transactions?: Maybe<Array<Maybe<HrLoanTransactionType>>>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
  writeOffs?: Maybe<Array<Maybe<HrLoanWriteOffType>>>;
  writtenOffAt?: Maybe<Scalars['String']['output']>;
  writtenOffBy?: Maybe<Scalars['String']['output']>;
};

export type HrLoanWriteOffType = {
  __typename?: 'HrLoanWriteOffType';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  loan?: Maybe<HrLoanType>;
  loanId?: Maybe<Scalars['String']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedBy?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrPayChangeResultType = {
  __typename?: 'HrPayChangeResultType';
  employee?: Maybe<HrEmployeeType>;
  skippedApprovedMonths?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type HrPermissionAssignment = {
  __typename?: 'HrPermissionAssignment';
  committees?: Maybe<Array<Maybe<HrPermissionCommitteeHolder>>>;
  description?: Maybe<Scalars['String']['output']>;
  groups?: Maybe<Array<Maybe<HrPermissionGroupHolder>>>;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<HrPermissionHolder>>>;
};

export type HrPermissionCommitteeHolder = {
  __typename?: 'HrPermissionCommitteeHolder';
  committeeId: Scalars['String']['output'];
  locationName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type HrPermissionGroup = {
  __typename?: 'HrPermissionGroup';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions?: Maybe<Array<Maybe<HrPermissionAssignment>>>;
};

export type HrPermissionGroupHolder = {
  __typename?: 'HrPermissionGroupHolder';
  groupId: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type HrPermissionHolder = {
  __typename?: 'HrPermissionHolder';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type HrPersonLoanSummaryType = {
  __typename?: 'HrPersonLoanSummaryType';
  activeLoans?: Maybe<Scalars['Int']['output']>;
  outstanding?: Maybe<Scalars['Float']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type HrProbationAppraisalInfoType = {
  __typename?: 'HrProbationAppraisalInfoType';
  overallRating?: Maybe<Scalars['Float']['output']>;
  periodFrom?: Maybe<Scalars['String']['output']>;
  periodTo?: Maybe<Scalars['String']['output']>;
  ratingLabel?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type HrQmsSettingsType = {
  __typename?: 'HrQmsSettingsType';
  expiryWarningDays?: Maybe<Scalars['Int']['output']>;
  trainingEffectivenessDays?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type HrSopFindingType = {
  __typename?: 'HrSopFindingType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  dismissReason?: Maybe<Scalars['String']['output']>;
  dismissedAt?: Maybe<Scalars['String']['output']>;
  dismissedBy?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  firstFoundAt?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
  lastFoundAt?: Maybe<Scalars['String']['output']>;
  ncr?: Maybe<NcrType>;
  ncrId?: Maybe<Scalars['String']['output']>;
  refId?: Maybe<Scalars['String']['output']>;
  refType?: Maybe<Scalars['String']['output']>;
  ruleId?: Maybe<Scalars['String']['output']>;
  ruleTitle?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type HrSopRuleCheckRunType = {
  __typename?: 'HrSopRuleCheckRunType';
  failed?: Maybe<Scalars['Int']['output']>;
  findings?: Maybe<Scalars['Int']['output']>;
  rules?: Maybe<Scalars['Int']['output']>;
};

export type HrSopRuleExtractionType = {
  __typename?: 'HrSopRuleExtractionType';
  proposals?: Maybe<Array<Maybe<HrSopRuleProposalType>>>;
  warning?: Maybe<Scalars['String']['output']>;
};

export type HrSopRuleInput = {
  checkType?: InputMaybe<Scalars['String']['input']>;
  clause?: InputMaybe<Scalars['String']['input']>;
  collection?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  kind: Scalars['String']['input'];
  params?: InputMaybe<HrSopRuleParamsInput>;
  pipeline?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type HrSopRuleParamsInput = {
  courseId?: InputMaybe<Scalars['String']['input']>;
  days?: InputMaybe<Scalars['Int']['input']>;
  documentId?: InputMaybe<Scalars['String']['input']>;
  jobIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  months?: InputMaybe<Scalars['Int']['input']>;
  severity?: InputMaybe<Scalars['String']['input']>;
  withinDays?: InputMaybe<Scalars['Int']['input']>;
};

export type HrSopRuleParamsType = {
  __typename?: 'HrSopRuleParamsType';
  courseId?: Maybe<Scalars['String']['output']>;
  days?: Maybe<Scalars['Int']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  jobIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  months?: Maybe<Scalars['Int']['output']>;
  severity?: Maybe<Scalars['String']['output']>;
  withinDays?: Maybe<Scalars['Int']['output']>;
};

export type HrSopRuleProposalType = {
  __typename?: 'HrSopRuleProposalType';
  checkType?: Maybe<Scalars['String']['output']>;
  clause?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  params?: Maybe<HrSopRuleParamsType>;
  pipeline?: Maybe<Scalars['String']['output']>;
  testCount?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type HrSopRuleTestType = {
  __typename?: 'HrSopRuleTestType';
  count?: Maybe<Scalars['Int']['output']>;
  sample?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type HrSopRuleType = {
  __typename?: 'HrSopRuleType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  checkType?: Maybe<Scalars['String']['output']>;
  clause?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  fromAi?: Maybe<Scalars['Boolean']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  lastError?: Maybe<Scalars['String']['output']>;
  lastFindingCount?: Maybe<Scalars['Int']['output']>;
  lastRunAt?: Maybe<Scalars['String']['output']>;
  needsReview?: Maybe<Scalars['Boolean']['output']>;
  openFindingCount?: Maybe<Scalars['Int']['output']>;
  params?: Maybe<HrSopRuleParamsType>;
  pipeline?: Maybe<Scalars['String']['output']>;
  retiredAt?: Maybe<Scalars['String']['output']>;
  retiredBy?: Maybe<Scalars['String']['output']>;
  revisionId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type HrUserGroup = {
  __typename?: 'HrUserGroup';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<HrGroupMember>>>;
};

export type IdCardReadResultType = {
  __typename?: 'IdCardReadResultType';
  dateOfBirth?: Maybe<Scalars['String']['output']>;
  dateOfExpiry?: Maybe<Scalars['String']['output']>;
  dateOfIssue?: Maybe<Scalars['String']['output']>;
  fatherName?: Maybe<Scalars['String']['output']>;
  gender?: Maybe<Scalars['String']['output']>;
  husbandName?: Maybe<Scalars['String']['output']>;
  identityNumber?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  textLines?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type InductionItemType = {
  __typename?: 'InductionItemType';
  _id?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  completedOn?: Maybe<Scalars['String']['output']>;
  course?: Maybe<TrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type InductionTemplateItemInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  courseId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type InductionTemplateItemType = {
  __typename?: 'InductionTemplateItemType';
  _id?: Maybe<Scalars['String']['output']>;
  course?: Maybe<TrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  document?: Maybe<HrDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type InductionTemplateType = {
  __typename?: 'InductionTemplateType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  items?: Maybe<Array<Maybe<InductionTemplateItemType>>>;
  jobIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  jobs?: Maybe<Array<Maybe<JobType>>>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type InductionType = {
  __typename?: 'InductionType';
  _id?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  items?: Maybe<Array<Maybe<InductionItemType>>>;
  personId?: Maybe<Scalars['String']['output']>;
  startedOn?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
  templateName?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type IssuanceForm = {
  __typename?: 'IssuanceForm';
  _id?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  approvedOn?: Maybe<Scalars['String']['output']>;
  attachmentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  attachments?: Maybe<Array<Maybe<Attachment>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  handedOverTo?: Maybe<Scalars['String']['output']>;
  issueDate?: Maybe<Scalars['String']['output']>;
  issuedBy?: Maybe<Scalars['String']['output']>;
  issuedTo?: Maybe<Scalars['String']['output']>;
  items?: Maybe<Array<Maybe<ItemWithQuantity>>>;
  locationId?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  refIssuedBy?: Maybe<PersonType>;
  refIssuedTo?: Maybe<PersonType>;
  refLocation?: Maybe<Location>;
  refPhysicalStore?: Maybe<PhysicalStore>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type ItemCategory = {
  __typename?: 'ItemCategory';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  stockItemCount?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type ItemWithQuantity = {
  __typename?: 'ItemWithQuantity';
  isInflow?: Maybe<Scalars['Boolean']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  refStockItem?: Maybe<StockItem>;
  stockItemId?: Maybe<Scalars['String']['output']>;
};

export type ItemWithQuantityAndPrice = {
  __typename?: 'ItemWithQuantityAndPrice';
  isInflow?: Maybe<Scalars['Boolean']['output']>;
  price?: Maybe<Scalars['Float']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  refStockItem?: Maybe<StockItem>;
  stockItemId?: Maybe<Scalars['String']['output']>;
};

export type ItemWithQuantityAndPriceInput = {
  isInflow?: InputMaybe<Scalars['Boolean']['input']>;
  price?: InputMaybe<Scalars['Float']['input']>;
  quantity?: InputMaybe<Scalars['Float']['input']>;
  stockItemId?: InputMaybe<Scalars['String']['input']>;
};

export type ItemWithQuantityInput = {
  isInflow?: InputMaybe<Scalars['Boolean']['input']>;
  quantity?: InputMaybe<Scalars['Float']['input']>;
  stockItemId?: InputMaybe<Scalars['String']['input']>;
};

export type JobDefinitionType = {
  __typename?: 'JobDefinitionType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  defaultSchedule?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  enabled?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  schedule?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type JobLogEntryType = {
  __typename?: 'JobLogEntryType';
  _id?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['Int']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  event?: Maybe<Scalars['String']['output']>;
  failCount?: Maybe<Scalars['Int']['output']>;
  jobId?: Maybe<Scalars['String']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
  level?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  retryAttempt?: Maybe<Scalars['Int']['output']>;
  retryDelay?: Maybe<Scalars['Int']['output']>;
  timestamp?: Maybe<Scalars['DateTime']['output']>;
};

export type JobLogsFilterType = {
  event?: InputMaybe<Scalars['String']['input']>;
  jobName?: InputMaybe<Scalars['String']['input']>;
  level?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};

export type JobRequirementInput = {
  competencyId: Scalars['String']['input'];
  isMandatory?: InputMaybe<Scalars['Boolean']['input']>;
  requiredLevel: Scalars['Int']['input'];
};

export type JobRequirementType = {
  __typename?: 'JobRequirementType';
  competency?: Maybe<CompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  isMandatory?: Maybe<Scalars['Boolean']['output']>;
  requiredLevel?: Maybe<Scalars['Int']['output']>;
};

export type JobType = {
  __typename?: 'JobType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  endTime?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  requirements?: Maybe<Array<Maybe<JobRequirementType>>>;
  responsibilities?: Maybe<Scalars['String']['output']>;
  startTime?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduName?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type KarkunFilter = {
  attendance?: InputMaybe<Scalars['String']['input']>;
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cityLocationId?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  dutyId?: InputMaybe<Scalars['String']['input']>;
  dutyShiftId?: InputMaybe<Scalars['String']['input']>;
  ehadKarkun?: InputMaybe<Scalars['String']['input']>;
  lastTarteeb?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  region?: InputMaybe<Scalars['String']['input']>;
  updatedBetween?: InputMaybe<Scalars['String']['input']>;
  userAccount?: InputMaybe<Scalars['String']['input']>;
};

export type LeaveAdjustmentType = {
  __typename?: 'LeaveAdjustmentType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  days?: Maybe<Scalars['Float']['output']>;
  leaveType?: Maybe<LeaveTypeType>;
  leaveTypeId?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  year?: Maybe<Scalars['Int']['output']>;
};

export type LeaveBalanceType = {
  __typename?: 'LeaveBalanceType';
  adjustments?: Maybe<Scalars['Float']['output']>;
  carriedForward?: Maybe<Scalars['Float']['output']>;
  entitlement?: Maybe<Scalars['Float']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  isPaid?: Maybe<Scalars['Boolean']['output']>;
  leaveTypeId?: Maybe<Scalars['String']['output']>;
  leaveTypeName?: Maybe<Scalars['String']['output']>;
  pending?: Maybe<Scalars['Float']['output']>;
  remaining?: Maybe<Scalars['Float']['output']>;
  used?: Maybe<Scalars['Float']['output']>;
  year?: Maybe<Scalars['Int']['output']>;
};

export type LeaveRequestType = {
  __typename?: 'LeaveRequestType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  balanceWarning?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  confirmationRemarks?: Maybe<Scalars['String']['output']>;
  confirmedOn?: Maybe<Scalars['String']['output']>;
  confirmedWith?: Maybe<PersonType>;
  confirmedWithPersonId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  days?: Maybe<Scalars['Float']['output']>;
  fromDate?: Maybe<Scalars['String']['output']>;
  halfDay?: Maybe<Scalars['Boolean']['output']>;
  leaveType?: Maybe<LeaveTypeType>;
  leaveTypeId?: Maybe<Scalars['String']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedBy?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  toDate?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type LeaveTypeType = {
  __typename?: 'LeaveTypeType';
  _id?: Maybe<Scalars['String']['output']>;
  allowCarryForward?: Maybe<Scalars['Boolean']['output']>;
  annualEntitlementDays?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  isPaid?: Maybe<Scalars['Boolean']['output']>;
  maxCarryForwardDays?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type Location = {
  __typename?: 'Location';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isInUse?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentId?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  refParent?: Maybe<Location>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationGroupMember = {
  __typename?: 'MehfilCoordinationGroupMember';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationKarkunFilter = {
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};

export type MehfilCoordinationLocationCommitteeType = {
  __typename?: 'MehfilCoordinationLocationCommitteeType';
  _id?: Maybe<Scalars['String']['output']>;
  color?: Maybe<Scalars['String']['output']>;
  guestCount?: Maybe<Scalars['Int']['output']>;
  memberCount?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  observerCount?: Maybe<Scalars['Int']['output']>;
};

export type MehfilCoordinationLocationType = {
  __typename?: 'MehfilCoordinationLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  allParentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  committees?: Maybe<Array<Maybe<MehfilCoordinationLocationCommitteeType>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  mehfilDetails?: Maybe<OrgLocationMehfilDetailsType>;
  name?: Maybe<Scalars['String']['output']>;
  parentId?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationPermissionAssignment = {
  __typename?: 'MehfilCoordinationPermissionAssignment';
  committees?: Maybe<Array<Maybe<MehfilCoordinationPermissionCommitteeHolder>>>;
  description?: Maybe<Scalars['String']['output']>;
  groups?: Maybe<Array<Maybe<MehfilCoordinationPermissionGroupHolder>>>;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<MehfilCoordinationPermissionHolder>>>;
};

export type MehfilCoordinationPermissionCommitteeHolder = {
  __typename?: 'MehfilCoordinationPermissionCommitteeHolder';
  committeeId: Scalars['String']['output'];
  locationName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type MehfilCoordinationPermissionGroup = {
  __typename?: 'MehfilCoordinationPermissionGroup';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions?: Maybe<Array<Maybe<MehfilCoordinationPermissionAssignment>>>;
};

export type MehfilCoordinationPermissionGroupHolder = {
  __typename?: 'MehfilCoordinationPermissionGroupHolder';
  groupId: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type MehfilCoordinationPermissionHolder = {
  __typename?: 'MehfilCoordinationPermissionHolder';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationTeamMemberType = {
  __typename?: 'MehfilCoordinationTeamMemberType';
  _id: Scalars['String']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  person?: Maybe<PersonType>;
  personId: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationUserGroup = {
  __typename?: 'MehfilCoordinationUserGroup';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<MehfilCoordinationGroupMember>>>;
};

export type MehfilCoordinationVisitActionItemFilter = {
  assigneeId?: InputMaybe<Scalars['String']['input']>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  overdue?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type MehfilCoordinationVisitActionItemInput = {
  assigneeId?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  dueDate?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type MehfilCoordinationVisitActionItemType = {
  __typename?: 'MehfilCoordinationVisitActionItemType';
  _id: Scalars['String']['output'];
  assignee?: Maybe<PersonType>;
  assigneeId?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  isOverdue: Scalars['Boolean']['output'];
  location?: Maybe<MehfilCoordinationVisitPlaceType>;
  locationId: Scalars['String']['output'];
  status: Scalars['String']['output'];
  title: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  visit?: Maybe<MehfilCoordinationVisitType>;
  visitId: Scalars['String']['output'];
  visitLocationId: Scalars['String']['output'];
};

export type MehfilCoordinationVisitFilter = {
  dateFrom?: InputMaybe<Scalars['String']['input']>;
  dateTo?: InputMaybe<Scalars['String']['input']>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phases?: InputMaybe<Array<Scalars['String']['input']>>;
  text?: InputMaybe<Scalars['String']['input']>;
  travellerId?: InputMaybe<Scalars['String']['input']>;
};

export type MehfilCoordinationVisitInput = {
  endDate: Scalars['String']['input'];
  purpose?: InputMaybe<Scalars['String']['input']>;
  startDate: Scalars['String']['input'];
  title: Scalars['String']['input'];
  travelArrangements?: InputMaybe<Scalars['String']['input']>;
  travellers?: InputMaybe<Array<MehfilCoordinationVisitTravellerInput>>;
};

export type MehfilCoordinationVisitLocationInput = {
  locationId: Scalars['String']['input'];
  othersMet?: InputMaybe<Scalars['String']['input']>;
  personIds?: InputMaybe<Array<Scalars['String']['input']>>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  visitDate: Scalars['String']['input'];
  visitTime?: InputMaybe<Scalars['String']['input']>;
};

export type MehfilCoordinationVisitLocationType = {
  __typename?: 'MehfilCoordinationVisitLocationType';
  _id: Scalars['String']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  location?: Maybe<MehfilCoordinationVisitPlaceType>;
  locationId: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  notesUpdatedAt?: Maybe<Scalars['String']['output']>;
  notesUpdatedBy?: Maybe<Scalars['String']['output']>;
  othersMet?: Maybe<Scalars['String']['output']>;
  people: Array<MehfilCoordinationVisitPersonType>;
  remarks?: Maybe<Scalars['String']['output']>;
  skipReason?: Maybe<Scalars['String']['output']>;
  status: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version: Scalars['Int']['output'];
  visitDate: Scalars['String']['output'];
  visitId: Scalars['String']['output'];
  visitTime?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationVisitPersonType = {
  __typename?: 'MehfilCoordinationVisitPersonType';
  met?: Maybe<Scalars['Boolean']['output']>;
  person?: Maybe<PersonType>;
  personId: Scalars['String']['output'];
};

export type MehfilCoordinationVisitPlaceType = {
  __typename?: 'MehfilCoordinationVisitPlaceType';
  _id: Scalars['String']['output'];
  cityName?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type MehfilCoordinationVisitTravellerInput = {
  isLead?: InputMaybe<Scalars['Boolean']['input']>;
  personId: Scalars['String']['input'];
};

export type MehfilCoordinationVisitTravellerType = {
  __typename?: 'MehfilCoordinationVisitTravellerType';
  isLead: Scalars['Boolean']['output'];
  person?: Maybe<PersonType>;
  personId: Scalars['String']['output'];
};

export type MehfilCoordinationVisitType = {
  __typename?: 'MehfilCoordinationVisitType';
  _id: Scalars['String']['output'];
  actionItems: Array<MehfilCoordinationVisitActionItemType>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  endDate: Scalars['String']['output'];
  locations: Array<MehfilCoordinationVisitLocationType>;
  openActionItemCount: Scalars['Int']['output'];
  phase: Scalars['String']['output'];
  purpose?: Maybe<Scalars['String']['output']>;
  startDate: Scalars['String']['output'];
  status: Scalars['String']['output'];
  title: Scalars['String']['output'];
  travelArrangements?: Maybe<Scalars['String']['output']>;
  travellers: Array<MehfilCoordinationVisitTravellerType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version: Scalars['Int']['output'];
};

export type MehfilDetailsAccessType = {
  __typename?: 'MehfilDetailsAccessType';
  locationId: Scalars['String']['output'];
  permissions: Array<Scalars['String']['output']>;
};

export enum MehfilDetailsPermission {
  Update = 'UPDATE',
  View = 'VIEW'
}

export type MehfilDutyType = {
  __typename?: 'MehfilDutyType';
  _id: Scalars['String']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export enum MehfilKarkunsPermission {
  View = 'VIEW'
}

export type MehfilLocationKarkunType = {
  __typename?: 'MehfilLocationKarkunType';
  _id: Scalars['String']['output'];
  cnicNumber?: Maybe<Scalars['String']['output']>;
  contactNumber1?: Maybe<Scalars['String']['output']>;
  contactNumber2?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentName?: Maybe<Scalars['String']['output']>;
};

export enum MehfilPermissionsPermission {
  Manage = 'MANAGE',
  View = 'VIEW'
}

export type MehfilPermissionsType = {
  __typename?: 'MehfilPermissionsType';
  groups: Array<Maybe<MpGroupType>>;
  locationId: Scalars['String']['output'];
  permissions: Array<Scalars['String']['output']>;
};

export type MpGroupType = {
  __typename?: 'MpGroupType';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions: Array<Maybe<MpPermissionType>>;
};

export type MpPermissionType = {
  __typename?: 'MpPermissionType';
  description: Scalars['String']['output'];
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users: Array<Maybe<MpUserType>>;
};

export type MpUserType = {
  __typename?: 'MpUserType';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  abortHrFileUpload?: Maybe<Scalars['Boolean']['output']>;
  abortHrKarkunFileUpload?: Maybe<Scalars['Boolean']['output']>;
  abortPurchasingAttachmentUpload?: Maybe<Scalars['Boolean']['output']>;
  abortSecurityFileUpload?: Maybe<Scalars['Boolean']['output']>;
  acknowledgeMyAppraisal?: Maybe<MyAppraisalType>;
  acknowledgeMyHrDocument?: Maybe<MyHrDocumentType>;
  activateCorrespondenceQuestionnaireDraft?: Maybe<CorrespondenceQuestionnaireType>;
  addAdminHrEmployeesBaseData?: Maybe<AdminSampleDataResult>;
  addAdminHrEmployeesTransactionalData?: Maybe<AdminSampleDataResult>;
  addAdminHrKarkunsBaseData?: Maybe<AdminSampleDataResult>;
  addAdminHrKarkunsTransactionalData?: Maybe<AdminSampleDataResult>;
  addAdminPurchasingBaseData?: Maybe<AdminSampleDataResult>;
  addAdminPurchasingTransactionalData?: Maybe<AdminSampleDataResult>;
  addAdminStoresBaseData?: Maybe<AdminSampleDataResult>;
  addAdminStoresTransactionalData?: Maybe<AdminSampleDataResult>;
  addBonusLine?: Maybe<BonusLineType>;
  addCommitteeMember?: Maybe<CommitteeType>;
  addCorrespondenceCallNote?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondenceGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondenceLetterNote?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondenceNotes?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondencePermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondencePermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondencePermissionUser?: Maybe<Scalars['Boolean']['output']>;
  addCorrespondenceResponse?: Maybe<Scalars['Boolean']['output']>;
  addHrEmployeeAttachment?: Maybe<HrEmployeeType>;
  addHrEmployeesGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addHrEmployeesPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  addHrEmployeesPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  addHrEmployeesPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  addHrKarkunAttachment?: Maybe<PersonType>;
  addHrKarkunNcrAction?: Maybe<HrKarkunNcrType>;
  addHrKarkunTrainingAttendees?: Maybe<HrKarkunTrainingSessionType>;
  addHrKarkunsGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addHrKarkunsPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  addHrKarkunsPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  addHrKarkunsPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  addIssuanceFormAttachment?: Maybe<IssuanceForm>;
  addMehfilCoordinationGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addMehfilCoordinationPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  addMehfilCoordinationPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  addMehfilCoordinationPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  addMehfilCoordinationTeamMember?: Maybe<MehfilCoordinationTeamMemberType>;
  addMehfilCoordinationVisitLocation?: Maybe<MehfilCoordinationVisitLocationType>;
  addNcrAction?: Maybe<NcrType>;
  addOrgLocationFeatureUser?: Maybe<Scalars['Boolean']['output']>;
  addOrgLocationObserver?: Maybe<OrgLocationType>;
  addPhysicalStoreAccessGroup?: Maybe<Scalars['Boolean']['output']>;
  addPhysicalStoreAccessUser?: Maybe<Scalars['Boolean']['output']>;
  addPurchaseFormAttachment?: Maybe<PurchaseForm>;
  addPurchasingGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addPurchasingPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  addPurchasingPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  addPurchasingPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  addSecurityEventKarkun?: Maybe<SecurityEventKarkunType>;
  addSecurityGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addSecurityIncidentAction?: Maybe<SecurityIncidentType>;
  addSecurityIncidentPerson?: Maybe<SecurityIncidentType>;
  addSecurityIncidentTimelineEntry?: Maybe<SecurityIncidentType>;
  addSecurityPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  addSecurityPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  addSecurityPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  addSecurityServerProfileImage?: Maybe<SecurityServerProfileType>;
  addStoreUserGroupMember?: Maybe<Scalars['Boolean']['output']>;
  addTeamCoordinator?: Maybe<TeamType>;
  addTeamMember?: Maybe<TeamType>;
  addTrainingAttendees?: Maybe<TrainingSessionType>;
  addWorkspaceMonitoringProfilePhoto?: Maybe<WorkspaceMonitoringProfileType>;
  applyForMyLeave?: Maybe<MyLeaveRequestType>;
  approveBonusRun?: Maybe<BonusRunType>;
  approveHrDocumentRevision?: Maybe<HrDocumentRevisionType>;
  approveHrKarkunDocumentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  approveHrKarkunSopRule?: Maybe<HrKarkunSopRuleType>;
  approveHrLoan?: Maybe<HrLoanType>;
  approveHrLoanWriteOff?: Maybe<HrLoanWriteOffType>;
  approveHrSopRule?: Maybe<HrSopRuleType>;
  approveIssuanceForms?: Maybe<Array<Maybe<IssuanceForm>>>;
  approveLeaveRequest?: Maybe<LeaveRequestType>;
  approvePurchaseForms?: Maybe<Array<Maybe<PurchaseForm>>>;
  approvePurchasingOrder?: Maybe<PurchasingOrder>;
  approvePurchasingPettyCashReplenishment?: Maybe<PurchasingPettyCashReplenishment>;
  approvePurchasingPettyCashVoucher?: Maybe<PurchasingPettyCashVoucher>;
  approvePurchasingRequisition?: Maybe<PurchasingRequisition>;
  approveStockAdjustments?: Maybe<Array<Maybe<StockAdjustment>>>;
  cancelAppraisal?: Maybe<HrAppraisalType>;
  cancelBaggageCard?: Maybe<VisitorCardType>;
  cancelBonusRun?: Maybe<BonusRunType>;
  cancelCorrespondencePeghamToken?: Maybe<Scalars['Boolean']['output']>;
  cancelHrAudit?: Maybe<HrAuditType>;
  cancelHrKarkunAudit?: Maybe<HrKarkunAuditType>;
  cancelHrKarkunInduction?: Maybe<HrKarkunInductionType>;
  cancelHrKarkunNcr?: Maybe<HrKarkunNcrType>;
  cancelHrKarkunTrainingSession?: Maybe<HrKarkunTrainingSessionType>;
  cancelHrLoan?: Maybe<HrLoanType>;
  cancelHrLoanWriteOff?: Maybe<HrLoanWriteOffType>;
  cancelLeaveRequest?: Maybe<LeaveRequestType>;
  cancelMehfilCoordinationVisit?: Maybe<MehfilCoordinationVisitType>;
  cancelNcr?: Maybe<NcrType>;
  cancelParkingCard?: Maybe<VisitorCardType>;
  cancelPurchasingOrder?: Maybe<PurchasingOrder>;
  cancelPurchasingRequisition?: Maybe<PurchasingRequisition>;
  cancelSecurityIncident?: Maybe<SecurityIncidentType>;
  cancelSecurityInspection?: Maybe<SecurityInspectionType>;
  cancelStoreRequisition?: Maybe<PurchasingRequisition>;
  cancelTrainingSession?: Maybe<TrainingSessionType>;
  cancelVisitorStay?: Maybe<VisitorStayType>;
  changeCorrespondenceResponse?: Maybe<Scalars['Boolean']['output']>;
  changeEmployeeJob?: Maybe<HrEmployeeType>;
  changeEmployeePay?: Maybe<HrPayChangeResultType>;
  checkHrKarkunSopRules?: Maybe<HrKarkunSopRuleCheckRunType>;
  checkHrSopRules?: Maybe<HrSopRuleCheckRunType>;
  clearJobDefinitionSchedule?: Maybe<JobDefinitionType>;
  clearLoginBlocks?: Maybe<UserType>;
  closeAppraisal?: Maybe<HrAppraisalType>;
  closeCorrespondenceConversation?: Maybe<Scalars['Boolean']['output']>;
  closeCorrespondencePeghamToken?: Maybe<Scalars['Boolean']['output']>;
  closeDisciplinaryAction?: Maybe<DisciplinaryActionType>;
  closeHrKarkunNcr?: Maybe<HrKarkunNcrType>;
  closeNcr?: Maybe<NcrType>;
  closePurchasingOrder?: Maybe<PurchasingOrder>;
  closePurchasingRequisition?: Maybe<PurchasingRequisition>;
  closeSecurityIncident?: Maybe<SecurityIncidentType>;
  closeSecurityIncidentWithoutAction?: Maybe<SecurityIncidentType>;
  closeSecurityRisk?: Maybe<SecurityRiskType>;
  completeCorrespondenceFollowUp?: Maybe<Scalars['Boolean']['output']>;
  completeHrAudit?: Maybe<HrAuditType>;
  completeHrFileUpload?: Maybe<HrFileType>;
  completeHrKarkunAudit?: Maybe<HrKarkunAuditType>;
  completeHrKarkunFileUpload?: Maybe<HrKarkunFileType>;
  completeHrKarkunInductionItem?: Maybe<HrKarkunInductionType>;
  completeHrKarkunNcrAction?: Maybe<HrKarkunNcrType>;
  completeHrKarkunTrainingSession?: Maybe<HrKarkunTrainingSessionType>;
  completeInductionItem?: Maybe<InductionType>;
  completeMehfilCoordinationVisit?: Maybe<MehfilCoordinationVisitType>;
  completeNcrAction?: Maybe<NcrType>;
  completePurchasingAttachmentUpload?: Maybe<PurchasingAttachment>;
  completeSecurityFileUpload?: Maybe<SecurityFileType>;
  completeSecurityIncidentAction?: Maybe<SecurityIncidentType>;
  completeSecurityInspection?: Maybe<SecurityInspectionType>;
  completeTrainingSession?: Maybe<TrainingSessionType>;
  confirmEmployee?: Maybe<HrEmployeeType>;
  copySecurityEventRisks?: Maybe<Scalars['Int']['output']>;
  createAppraisal?: Maybe<HrAppraisalType>;
  createAppraisalTemplate?: Maybe<AppraisalTemplateType>;
  createAuditChecklist?: Maybe<AuditChecklistType>;
  createBenefitType?: Maybe<BenefitTypeType>;
  createBonusRun?: Maybe<BonusRunType>;
  createBonusType?: Maybe<BonusTypeType>;
  createCity?: Maybe<CityType>;
  createCityMehfil?: Maybe<CityMehfilType>;
  createCommittee?: Maybe<CommitteeType>;
  createCompetency?: Maybe<CompetencyType>;
  createCorrespondenceConversationFromLetter?: Maybe<CorrespondenceConversationType>;
  createCorrespondenceIssueCategory?: Maybe<CorrespondenceIssueCategoryType>;
  createCorrespondenceLibraryResponse?: Maybe<CorrespondenceLibraryResponseType>;
  createCorrespondencePerson?: Maybe<CorrespondencePersonType>;
  createCorrespondenceQuestionnaire?: Maybe<CorrespondenceQuestionnaireType>;
  createCorrespondenceUserGroup?: Maybe<CorrespondenceUserGroup>;
  createDisciplinaryAction?: Maybe<DisciplinaryActionType>;
  createDuty?: Maybe<DutyType>;
  createDutyLocation?: Maybe<DutyLocationType>;
  createDutyShift?: Maybe<DutyShiftType>;
  createHrAudit?: Maybe<HrAuditType>;
  createHrDocument?: Maybe<HrDocumentType>;
  createHrDocumentRevision?: Maybe<HrDocumentRevisionType>;
  createHrEmployeesUserGroup?: Maybe<HrUserGroup>;
  createHrFileUpload?: Maybe<HrFileUploadType>;
  createHrKarkun?: Maybe<PersonType>;
  createHrKarkunAudit?: Maybe<HrKarkunAuditType>;
  createHrKarkunAuditChecklist?: Maybe<HrKarkunAuditChecklistType>;
  createHrKarkunCompetency?: Maybe<HrKarkunCompetencyType>;
  createHrKarkunDocument?: Maybe<HrKarkunDocumentType>;
  createHrKarkunDocumentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  createHrKarkunFileUpload?: Maybe<HrKarkunFileUploadType>;
  createHrKarkunInductionTemplate?: Maybe<HrKarkunInductionTemplateType>;
  createHrKarkunNcr?: Maybe<HrKarkunNcrType>;
  createHrKarkunSopRules?: Maybe<Array<Maybe<HrKarkunSopRuleType>>>;
  createHrKarkunTrainingCourse?: Maybe<HrKarkunTrainingCourseType>;
  createHrKarkunTrainingSession?: Maybe<HrKarkunTrainingSessionType>;
  createHrKarkunsUserGroup?: Maybe<HrUserGroup>;
  createHrSopRules?: Maybe<Array<Maybe<HrSopRuleType>>>;
  createInductionTemplate?: Maybe<InductionTemplateType>;
  createIssuanceForm?: Maybe<IssuanceForm>;
  createItemCategory?: Maybe<ItemCategory>;
  createJob?: Maybe<JobType>;
  createLeaveAdjustment?: Maybe<LeaveAdjustmentType>;
  createLeaveRequest?: Maybe<LeaveRequestType>;
  createLeaveType?: Maybe<LeaveTypeType>;
  createLocation?: Maybe<Location>;
  createMehfilCoordinationKarkun?: Maybe<PersonType>;
  createMehfilCoordinationLocation?: Maybe<MehfilCoordinationLocationType>;
  createMehfilCoordinationUserGroup?: Maybe<MehfilCoordinationUserGroup>;
  createMehfilCoordinationVisit?: Maybe<MehfilCoordinationVisitType>;
  createMehfilCoordinationVisitActionItem?: Maybe<MehfilCoordinationVisitActionItemType>;
  createMehfilDuty?: Maybe<MehfilDutyType>;
  createMissingSecurityServerAlertThumbnails?: Maybe<Scalars['Int']['output']>;
  createMissingSecurityServerProfileThumbnails?: Maybe<Scalars['Int']['output']>;
  createNcr?: Maybe<NcrType>;
  createOrgLocation?: Maybe<OrgLocationType>;
  createPeopleTag?: Maybe<PeopleTagType>;
  createPhysicalStore?: Maybe<PhysicalStore>;
  createPurchaseForm?: Maybe<PurchaseForm>;
  createPurchasingAttachmentUpload?: Maybe<PurchasingAttachmentUpload>;
  createPurchasingCatalogItem?: Maybe<PurchasingCatalogItem>;
  createPurchasingInvoice?: Maybe<PurchasingInvoice>;
  createPurchasingOrderFromQuote?: Maybe<PurchasingOrder>;
  createPurchasingOrderFromRequisition?: Maybe<PurchasingOrder>;
  createPurchasingPettyCashExpenseHead?: Maybe<PurchasingPettyCashExpenseHead>;
  createPurchasingPettyCashFund?: Maybe<PurchasingPettyCashFund>;
  createPurchasingPettyCashVoucher?: Maybe<PurchasingPettyCashVoucher>;
  createPurchasingProject?: Maybe<PurchasingProject>;
  createPurchasingQuote?: Maybe<PurchasingQuote>;
  createPurchasingRequisition?: Maybe<PurchasingRequisition>;
  createPurchasingUserGroup?: Maybe<PurchasingUserGroup>;
  createPurchasingVendor?: Maybe<PurchasingVendor>;
  createSalaries?: Maybe<Scalars['Int']['output']>;
  createSecurityArea?: Maybe<SecurityAreaType>;
  createSecurityBooth?: Maybe<SecurityBoothType>;
  createSecurityDrill?: Maybe<SecurityDrillType>;
  createSecurityEvent?: Maybe<SecurityEventType>;
  createSecurityEventDuty?: Maybe<SecurityEventDutyType>;
  createSecurityEventLangarDish?: Maybe<SecurityEventLangarDishType>;
  createSecurityEventLangarLocation?: Maybe<SecurityEventLangarLocationType>;
  createSecurityFileUpload?: Maybe<SecurityFileUploadType>;
  createSecurityIncident?: Maybe<SecurityIncidentType>;
  createSecurityIncidentCategory?: Maybe<SecurityIncidentCategoryType>;
  createSecurityInspection?: Maybe<SecurityInspectionType>;
  createSecurityInspectionChecklist?: Maybe<SecurityInspectionChecklistType>;
  createSecurityLostFoundItem?: Maybe<SecurityLostFoundItemType>;
  createSecurityRestriction?: Maybe<SecurityRestrictionType>;
  createSecurityRisk?: Maybe<SecurityRiskType>;
  createSecurityServerChannel?: Maybe<SecurityServerChannelType>;
  createSecurityServerProfile?: Maybe<SecurityServerProfileType>;
  createSecurityUserGroup?: Maybe<SecurityUserGroup>;
  createSecurityVisitor?: Maybe<PersonType>;
  createServiceAccount?: Maybe<UserType>;
  createStockAdjustment?: Maybe<StockAdjustment>;
  createStockItem?: Maybe<StockItem>;
  createStoreRequisition?: Maybe<PurchasingRequisition>;
  createStoreUserGroup?: Maybe<StoreUserGroup>;
  createTeam?: Maybe<TeamType>;
  createTrainingCourse?: Maybe<TrainingCourseType>;
  createTrainingSession?: Maybe<TrainingSessionType>;
  createUser?: Maybe<UserType>;
  createUserGroup?: Maybe<UserGroupType>;
  createVendor?: Maybe<Vendor>;
  createVisitorStay?: Maybe<VisitorStayType>;
  declineCorrespondenceInformationRequest?: Maybe<Scalars['Boolean']['output']>;
  deleteAllSalaries?: Maybe<Scalars['Int']['output']>;
  deleteCorrespondenceAiChat?: Maybe<Scalars['Boolean']['output']>;
  deleteCorrespondenceUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteDuplicatePeople?: Maybe<Scalars['Int']['output']>;
  deleteHrAiConversation?: Maybe<Scalars['Boolean']['output']>;
  deleteHrEmployeesUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteHrFile?: Maybe<Scalars['Boolean']['output']>;
  deleteHrKarkun?: Maybe<Scalars['Int']['output']>;
  deleteHrKarkunAiConversation?: Maybe<Scalars['Boolean']['output']>;
  deleteHrKarkunFile?: Maybe<Scalars['Boolean']['output']>;
  deleteHrKarkunSopRule?: Maybe<Scalars['Boolean']['output']>;
  deleteHrKarkunsUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteHrSopRule?: Maybe<Scalars['Boolean']['output']>;
  deleteMehfilCoordinationKarkun?: Maybe<Scalars['Int']['output']>;
  deleteMehfilCoordinationUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteMehfilCoordinationVisit?: Maybe<Scalars['Boolean']['output']>;
  deleteMehfilCoordinationVisitActionItem?: Maybe<Scalars['Boolean']['output']>;
  deleteMehfilDuty?: Maybe<Scalars['Boolean']['output']>;
  deletePeopleTag?: Maybe<Scalars['Int']['output']>;
  deletePurchasingAttachment?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingOrder?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingPettyCashExpenseHead?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingPettyCashVoucher?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingProject?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingQuote?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingRequisition?: Maybe<Scalars['Boolean']['output']>;
  deletePurchasingUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteSalaries?: Maybe<Scalars['Int']['output']>;
  deleteSecurityAiChat?: Maybe<Scalars['Boolean']['output']>;
  deleteSecurityFile?: Maybe<Scalars['Boolean']['output']>;
  deleteSecurityServerChannel?: Maybe<Scalars['Int']['output']>;
  deleteSecurityServerProfile?: Maybe<Scalars['Int']['output']>;
  deleteSecurityUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteSecurityVisitor?: Maybe<Scalars['Int']['output']>;
  deleteStoreRequisition?: Maybe<Scalars['Boolean']['output']>;
  deleteStoreUserGroup?: Maybe<Scalars['Boolean']['output']>;
  deleteUserGroup?: Maybe<Scalars['Int']['output']>;
  deliverCorrespondenceResponse?: Maybe<Scalars['Boolean']['output']>;
  disableCommitteeFeature: Scalars['Boolean']['output'];
  disableTwoFactor?: Maybe<UserType>;
  disburseHrLoan?: Maybe<HrLoanType>;
  dismissHrKarkunSopFinding?: Maybe<HrKarkunSopFindingType>;
  dismissHrSopFinding?: Maybe<HrSopFindingType>;
  disposeSecurityLostFoundItem?: Maybe<SecurityLostFoundItemType>;
  enableCommitteeFeature: Scalars['Boolean']['output'];
  enableTwoFactor?: Maybe<UserType>;
  enrollTrustedDevice?: Maybe<EnrolledTrustedDeviceType>;
  exitEmployee?: Maybe<HrEmployeeType>;
  extractHrKarkunSopRules?: Maybe<HrKarkunSopRuleExtractionType>;
  extractHrSopRules?: Maybe<HrSopRuleExtractionType>;
  fixNameSpelling?: Maybe<Scalars['Int']['output']>;
  generateSecurityCards?: Maybe<Array<Maybe<SecurityCardPersonType>>>;
  hardDeletePeople?: Maybe<Scalars['Int']['output']>;
  hireEmployee?: Maybe<HrEmployeeType>;
  issueBaggageCard?: Maybe<VisitorCardType>;
  issueParkingCard?: Maybe<VisitorCardType>;
  liftSecurityRestriction?: Maybe<SecurityRestrictionType>;
  linkOrgLocationUser?: Maybe<UserType>;
  logCorrespondenceCall?: Maybe<CorrespondenceConversationType>;
  markBonusRunPaid?: Maybe<BonusRunType>;
  markHrDocumentObsolete?: Maybe<HrDocumentType>;
  markHrKarkunDocumentObsolete?: Maybe<HrKarkunDocumentType>;
  markHrKarkunNcrImplemented?: Maybe<HrKarkunNcrType>;
  markHrKarkunSopRuleReviewed?: Maybe<HrKarkunSopRuleType>;
  markHrSopRuleReviewed?: Maybe<HrSopRuleType>;
  markNcrImplemented?: Maybe<NcrType>;
  markNotificationsRead: Scalars['Boolean']['output'];
  markPurchasingOrderSent?: Maybe<PurchasingOrder>;
  markSecurityIncidentImplemented?: Maybe<SecurityIncidentType>;
  matchSecurityLostFoundItems?: Maybe<SecurityLostFoundItemType>;
  mergeStockItems?: Maybe<StockItem>;
  moveCommittee?: Maybe<CommitteeType>;
  payBonusLineSeparately?: Maybe<BonusLineType>;
  planHrKarkunNcrActions?: Maybe<HrKarkunNcrType>;
  planNcrActions?: Maybe<NcrType>;
  planSecurityIncidentActions?: Maybe<SecurityIncidentType>;
  postPurchasingPayment?: Maybe<PurchasingPayment>;
  postPurchasingReceipt?: Maybe<PurchasingReceipt>;
  postStoreReceipt?: Maybe<StoreReceipt>;
  promoteHrKarkun?: Maybe<PersonType>;
  promoteMehfilCoordinationKarkun?: Maybe<PersonType>;
  provideCorrespondenceInformation?: Maybe<Scalars['Boolean']['output']>;
  raiseHrKarkunNcrFromAuditFinding?: Maybe<HrKarkunNcrType>;
  raiseKarkunNcrFromSopFinding?: Maybe<HrKarkunNcrType>;
  raiseNcrFromAuditFinding?: Maybe<NcrType>;
  raiseNcrFromSopFinding?: Maybe<NcrType>;
  raiseSecurityIncidentFromDrill?: Maybe<SecurityIncidentType>;
  raiseSecurityIncidentFromInspectionFinding?: Maybe<SecurityIncidentType>;
  reactivateHrDocument?: Maybe<HrDocumentType>;
  reactivateHrKarkunDocument?: Maybe<HrKarkunDocumentType>;
  recalculateStockLevels?: Maybe<Array<Maybe<StockItem>>>;
  recordAppraisalAcknowledgement?: Maybe<HrAppraisalType>;
  recordAuditFinding?: Maybe<HrAuditType>;
  recordCompetence?: Maybe<EmployeeCompetenceType>;
  recordCorrespondenceCallerFollowUp?: Maybe<Scalars['Boolean']['output']>;
  recordHrDocumentAcknowledgements?: Maybe<Scalars['Int']['output']>;
  recordHrDocumentReview?: Maybe<HrDocumentType>;
  recordHrKarkunAuditFinding?: Maybe<HrKarkunAuditType>;
  recordHrKarkunCompetence?: Maybe<HrKarkunCompetenceType>;
  recordHrKarkunDocumentAcknowledgements?: Maybe<Scalars['Int']['output']>;
  recordHrKarkunDocumentReview?: Maybe<HrKarkunDocumentType>;
  recordHrLoanRepayment?: Maybe<HrLoanType>;
  recordLeaveConfirmation?: Maybe<LeaveRequestType>;
  recordSecurityInspectionFinding?: Maybe<SecurityInspectionType>;
  recordTrainingEffectiveness?: Maybe<TrainingSessionType>;
  regenerateBonusRun?: Maybe<BonusRunType>;
  registerUser?: Maybe<Scalars['Int']['output']>;
  rejectHrLoan?: Maybe<HrLoanType>;
  rejectHrLoanWriteOff?: Maybe<HrLoanWriteOffType>;
  rejectLeaveRequest?: Maybe<LeaveRequestType>;
  rejectPurchasingOrder?: Maybe<PurchasingOrder>;
  rejectPurchasingPettyCashReplenishment?: Maybe<PurchasingPettyCashReplenishment>;
  rejectPurchasingPettyCashVoucher?: Maybe<PurchasingPettyCashVoucher>;
  rejectPurchasingQuote?: Maybe<PurchasingQuote>;
  rejectPurchasingRequisition?: Maybe<PurchasingRequisition>;
  rejoinEmployee?: Maybe<HrEmployeeType>;
  removeAppraisalTemplate?: Maybe<Scalars['Int']['output']>;
  removeAuditChecklist?: Maybe<Scalars['Int']['output']>;
  removeBenefitType?: Maybe<Scalars['Int']['output']>;
  removeBonusLine?: Maybe<Scalars['Boolean']['output']>;
  removeBonusType?: Maybe<Scalars['Int']['output']>;
  removeCity?: Maybe<Scalars['Int']['output']>;
  removeCityMehfil?: Maybe<Scalars['Int']['output']>;
  removeCommittee?: Maybe<Scalars['Int']['output']>;
  removeCommitteeMember?: Maybe<CommitteeType>;
  removeCompetence?: Maybe<Scalars['Boolean']['output']>;
  removeCompetency?: Maybe<Scalars['Int']['output']>;
  removeCorrespondenceGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondenceIssueCategory?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondenceLibraryResponse?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondencePermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondencePermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondencePermissionUser?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondenceQuestionnaire?: Maybe<Scalars['Boolean']['output']>;
  removeCorrespondenceRelationship?: Maybe<Scalars['Boolean']['output']>;
  removeDisciplinaryAction?: Maybe<Scalars['Int']['output']>;
  removeDuty?: Maybe<Scalars['Int']['output']>;
  removeDutyLocation?: Maybe<Scalars['Int']['output']>;
  removeDutyShift?: Maybe<Scalars['Int']['output']>;
  removeHrDocumentAcknowledgement?: Maybe<Scalars['Int']['output']>;
  removeHrEmployeeAttachment?: Maybe<HrEmployeeType>;
  removeHrEmployeesGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removeHrEmployeesPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  removeHrEmployeesPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  removeHrEmployeesPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  removeHrKarkunAttachment?: Maybe<PersonType>;
  removeHrKarkunAuditChecklist?: Maybe<Scalars['Int']['output']>;
  removeHrKarkunCompetence?: Maybe<Scalars['Boolean']['output']>;
  removeHrKarkunCompetency?: Maybe<Scalars['Int']['output']>;
  removeHrKarkunDocumentAcknowledgement?: Maybe<Scalars['Int']['output']>;
  removeHrKarkunInductionTemplate?: Maybe<Scalars['Int']['output']>;
  removeHrKarkunNcrAction?: Maybe<HrKarkunNcrType>;
  removeHrKarkunTrainingAttendee?: Maybe<HrKarkunTrainingSessionType>;
  removeHrKarkunTrainingCourse?: Maybe<Scalars['Int']['output']>;
  removeHrKarkunsGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removeHrKarkunsPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  removeHrKarkunsPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  removeHrKarkunsPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  removeInductionTemplate?: Maybe<Scalars['Int']['output']>;
  removeIssuanceFormAttachment?: Maybe<IssuanceForm>;
  removeIssuanceForms?: Maybe<Scalars['Int']['output']>;
  removeItemCategory?: Maybe<Scalars['Int']['output']>;
  removeJob?: Maybe<Scalars['Int']['output']>;
  removeLeaveAdjustment?: Maybe<Scalars['Int']['output']>;
  removeLeaveType?: Maybe<Scalars['Int']['output']>;
  removeLocation?: Maybe<Scalars['Int']['output']>;
  removeMehfilCoordinationGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removeMehfilCoordinationPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  removeMehfilCoordinationPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  removeMehfilCoordinationPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  removeMehfilCoordinationTeamMember?: Maybe<Scalars['Int']['output']>;
  removeMehfilCoordinationVisitLocation?: Maybe<Scalars['Boolean']['output']>;
  removeNcrAction?: Maybe<NcrType>;
  removeOrgLocationFeatureUser?: Maybe<Scalars['Boolean']['output']>;
  removeOrgLocationObserver?: Maybe<OrgLocationType>;
  removePhysicalStoreAccessGroup?: Maybe<Scalars['Boolean']['output']>;
  removePhysicalStoreAccessUser?: Maybe<Scalars['Boolean']['output']>;
  removePurchaseFormAttachment?: Maybe<PurchaseForm>;
  removePurchaseForms?: Maybe<Scalars['Int']['output']>;
  removePurchasingCatalogItem?: Maybe<Scalars['Boolean']['output']>;
  removePurchasingCatalogItemImage?: Maybe<PurchasingCatalogItem>;
  removePurchasingGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removePurchasingPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  removePurchasingPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  removePurchasingPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  removePurchasingVendor?: Maybe<Scalars['Boolean']['output']>;
  removeSecurityArea?: Maybe<Scalars['Int']['output']>;
  removeSecurityBooth?: Maybe<Scalars['Int']['output']>;
  removeSecurityEvent?: Maybe<Scalars['Int']['output']>;
  removeSecurityEventDuty?: Maybe<Scalars['Int']['output']>;
  removeSecurityEventKarkun?: Maybe<Scalars['Int']['output']>;
  removeSecurityEventLangarDish?: Maybe<Scalars['Int']['output']>;
  removeSecurityEventLangarLocation?: Maybe<Scalars['Int']['output']>;
  removeSecurityGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removeSecurityIncidentAction?: Maybe<SecurityIncidentType>;
  removeSecurityIncidentCategory?: Maybe<Scalars['Int']['output']>;
  removeSecurityIncidentPerson?: Maybe<SecurityIncidentType>;
  removeSecurityInspectionChecklist?: Maybe<Scalars['Int']['output']>;
  removeSecurityPermissionCommittee?: Maybe<Scalars['Boolean']['output']>;
  removeSecurityPermissionGroup?: Maybe<Scalars['Boolean']['output']>;
  removeSecurityPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  removeSecurityServerProfileImage?: Maybe<SecurityServerProfileType>;
  removeStockAdjustments?: Maybe<Scalars['Int']['output']>;
  removeStockItem?: Maybe<Scalars['Int']['output']>;
  removeStoreUserGroupMember?: Maybe<Scalars['Boolean']['output']>;
  removeTeam?: Maybe<Scalars['Int']['output']>;
  removeTeamCoordinator?: Maybe<TeamType>;
  removeTeamMember?: Maybe<TeamType>;
  removeTrainingAttendee?: Maybe<TrainingSessionType>;
  removeTrainingCourse?: Maybe<Scalars['Int']['output']>;
  removeTrustedDevice?: Maybe<Scalars['Boolean']['output']>;
  removeVendor?: Maybe<Scalars['Int']['output']>;
  removeWorkspaceMonitoringProfilePhoto?: Maybe<WorkspaceMonitoringProfileType>;
  renameFreeFormCity?: Maybe<Scalars['Int']['output']>;
  renameFreeFormCountry?: Maybe<Scalars['Int']['output']>;
  reopenHrKarkunInductionItem?: Maybe<HrKarkunInductionType>;
  reopenHrKarkunSopFinding?: Maybe<HrKarkunSopFindingType>;
  reopenHrSopFinding?: Maybe<HrSopFindingType>;
  reopenInductionItem?: Maybe<InductionType>;
  reopenMehfilCoordinationVisit?: Maybe<MehfilCoordinationVisitType>;
  reopenPurchasingRequisition?: Maybe<PurchasingRequisition>;
  reopenSecurityIncident?: Maybe<SecurityIncidentType>;
  reopenSecurityRisk?: Maybe<SecurityRiskType>;
  reopenStoreRequisition?: Maybe<PurchasingRequisition>;
  requestCorrespondenceInformation?: Maybe<Scalars['Boolean']['output']>;
  requestHrLoan?: Maybe<HrLoanType>;
  requestHrLoanWriteOff?: Maybe<HrLoanWriteOffType>;
  requestPurchasingPettyCashReplenishment?: Maybe<PurchasingPettyCashReplenishment>;
  rerunCorrespondenceAiQueryResult?: Maybe<CorrespondenceAiQueryResultType>;
  rerunHrAiQueryResult?: Maybe<HrAiQueryResultType>;
  rerunHrKarkunAiQueryResult?: Maybe<HrKarkunAiQueryResultType>;
  rerunSecurityAiQueryResult?: Maybe<SecurityAiQueryResultType>;
  rescheduleHrLoan?: Maybe<HrLoanType>;
  resetJobDefinitionSchedule?: Maybe<JobDefinitionType>;
  resetOrgLocationUserPassword?: Maybe<UserType>;
  resetTwoFactor?: Maybe<UserType>;
  resetUserPassword?: Maybe<UserType>;
  restoreHrKarkunSopRule?: Maybe<HrKarkunSopRuleType>;
  restoreHrSopRule?: Maybe<HrSopRuleType>;
  restorePerson?: Maybe<Scalars['Int']['output']>;
  retireHrKarkunSopRule?: Maybe<HrKarkunSopRuleType>;
  retireHrSopRule?: Maybe<HrSopRuleType>;
  retryFailedJob?: Maybe<Scalars['Boolean']['output']>;
  returnAppraisal?: Maybe<HrAppraisalType>;
  returnBaggageCard?: Maybe<VisitorCardType>;
  returnBonusRun?: Maybe<BonusRunType>;
  returnHrDocumentRevision?: Maybe<HrDocumentRevisionType>;
  returnHrKarkunDocumentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  returnParkingCard?: Maybe<VisitorCardType>;
  returnSecurityLostFoundItem?: Maybe<SecurityLostFoundItemType>;
  reviewAppraisal?: Maybe<HrAppraisalType>;
  reviewHrDocumentContent?: Maybe<HrAiDocumentReviewType>;
  reviewHrKarkunDocumentContent?: Maybe<HrKarkunAiDocumentReviewType>;
  reviewSecurityRisk?: Maybe<SecurityRiskType>;
  revokeUserTrustedDevices?: Maybe<Scalars['Int']['output']>;
  runAuditAutoChecks?: Maybe<HrAuditType>;
  runHrKarkunAuditAutoChecks?: Maybe<HrKarkunAuditType>;
  runScheduledJobNow?: Maybe<Scalars['Boolean']['output']>;
  saveCorrespondenceQuestionnaireDraft?: Maybe<CorrespondenceQuestionnaireType>;
  saveHrDocumentRevisionContent?: Maybe<HrDocumentRevisionType>;
  saveHrKarkunDocumentRevisionContent?: Maybe<HrKarkunDocumentRevisionType>;
  selectPurchasingQuote?: Maybe<PurchasingQuote>;
  setCommitteeMemberRole?: Maybe<CommitteeType>;
  setCorrespondenceRelationship?: Maybe<CorrespondenceRelationshipType>;
  setDutyDayOverride?: Maybe<Scalars['Boolean']['output']>;
  setDutyDetail?: Maybe<Array<Maybe<SecurityEventKarkunType>>>;
  setHrDocumentAssignments?: Maybe<HrDocumentType>;
  setHrEmployeeEmploymentInfo?: Maybe<HrEmployeeType>;
  setHrEmployeeProfileImage?: Maybe<HrEmployeeType>;
  setHrKarkunDocumentAssignments?: Maybe<HrKarkunDocumentType>;
  setHrKarkunDutyRequirements?: Maybe<DutyType>;
  setHrKarkunProfileImage?: Maybe<PersonType>;
  setJobDefinitionEnabled?: Maybe<JobDefinitionType>;
  setJobRequirements?: Maybe<JobType>;
  setMehfilCoordinationKarkunProfileImage?: Maybe<PersonType>;
  setMehfilCoordinationVisitActionItemStatus?: Maybe<MehfilCoordinationVisitActionItemType>;
  setMehfilCoordinationVisitLocationNotes?: Maybe<MehfilCoordinationVisitLocationType>;
  setMehfilCoordinationVisitLocationStatus?: Maybe<MehfilCoordinationVisitLocationType>;
  setMehfilCoordinationVisitPersonMet?: Maybe<MehfilCoordinationVisitLocationType>;
  setOrgLocationUserLocked?: Maybe<UserType>;
  setPermissions?: Maybe<UserType>;
  setPurchasingCatalogItemActive?: Maybe<PurchasingCatalogItem>;
  setPurchasingCatalogItemImage?: Maybe<PurchasingCatalogItem>;
  setPurchasingInvoiceDisputed?: Maybe<PurchasingInvoice>;
  setPurchasingPettyCashExpenseHeadActive?: Maybe<PurchasingPettyCashExpenseHead>;
  setPurchasingPettyCashFundActive?: Maybe<PurchasingPettyCashFund>;
  setPurchasingProjectStatus?: Maybe<PurchasingProject>;
  setPurchasingRequisitionProject?: Maybe<PurchasingRequisition>;
  setPurchasingVendorActive?: Maybe<PurchasingVendor>;
  setScheduledJobEnabled?: Maybe<Scalars['Boolean']['output']>;
  setSecurityServerAlertReview?: Maybe<SecurityServerAlertType>;
  setSecurityServerProfileDefaultImage?: Maybe<SecurityServerProfileType>;
  setSecurityVisitorImage?: Maybe<PersonType>;
  setStockItemImage?: Maybe<StockItem>;
  setSuperAdmin?: Maybe<UserType>;
  setUserGroupPermissions?: Maybe<UserGroupType>;
  startHrAudit?: Maybe<HrAuditType>;
  startHrKarkunAudit?: Maybe<HrKarkunAuditType>;
  startHrKarkunInduction?: Maybe<HrKarkunInductionType>;
  startHrKarkunNcrInvestigation?: Maybe<HrKarkunNcrType>;
  startInduction?: Maybe<InductionType>;
  startNcrInvestigation?: Maybe<NcrType>;
  startSecurityIncidentInvestigation?: Maybe<SecurityIncidentType>;
  startSecurityInspection?: Maybe<SecurityInspectionType>;
  startTwoFactorSetup?: Maybe<TwoFactorSetupType>;
  submitAppraisal?: Maybe<HrAppraisalType>;
  submitBonusRun?: Maybe<BonusRunType>;
  submitHrDocumentRevision?: Maybe<HrDocumentRevisionType>;
  submitHrKarkunDocumentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  submitPurchasingOrder?: Maybe<PurchasingOrder>;
  submitPurchasingPettyCashVoucher?: Maybe<PurchasingPettyCashVoucher>;
  submitPurchasingRequisition?: Maybe<PurchasingRequisition>;
  submitStoreRequisition?: Maybe<PurchasingRequisition>;
  syncOrgLocationObservers?: Maybe<SyncOrgLocationObserversResult>;
  testHrKarkunSopRule?: Maybe<HrKarkunSopRuleTestType>;
  testHrSopRule?: Maybe<HrSopRuleTestType>;
  translateCorrespondenceText?: Maybe<Scalars['String']['output']>;
  translateHrKarkunText?: Maybe<Scalars['String']['output']>;
  translateHrText?: Maybe<Scalars['String']['output']>;
  translateSecurityText?: Maybe<Scalars['String']['output']>;
  unmatchSecurityLostFoundItem?: Maybe<SecurityLostFoundItemType>;
  updateAdminFaceRecognitionSettings?: Maybe<FaceRecognitionSettingsType>;
  updateAdminPeopleRegistrationImageSettings?: Maybe<PeopleRegistrationImageSettingsType>;
  updateAdminPeopleSearchFaceSettings?: Maybe<PeopleSearchFaceSettingsType>;
  updateAppraisal?: Maybe<HrAppraisalType>;
  updateAppraisalTemplate?: Maybe<AppraisalTemplateType>;
  updateAttachment?: Maybe<Attachment>;
  updateAuditChecklist?: Maybe<AuditChecklistType>;
  updateBaggageCard?: Maybe<VisitorCardType>;
  updateBenefitType?: Maybe<BenefitTypeType>;
  updateBonusLine?: Maybe<BonusLineType>;
  updateBonusRun?: Maybe<BonusRunType>;
  updateBonusType?: Maybe<BonusTypeType>;
  updateCity?: Maybe<CityType>;
  updateCityLocationMappings?: Maybe<Scalars['Int']['output']>;
  updateCityMehfil?: Maybe<CityMehfilType>;
  updateCommittee?: Maybe<CommitteeType>;
  updateCompetence?: Maybe<EmployeeCompetenceType>;
  updateCompetency?: Maybe<CompetencyType>;
  updateCorrespondenceIssueCategory?: Maybe<CorrespondenceIssueCategoryType>;
  updateCorrespondenceLibraryResponse?: Maybe<CorrespondenceLibraryResponseType>;
  updateCorrespondencePerson?: Maybe<CorrespondencePersonType>;
  updateCorrespondenceQuestionnaire?: Maybe<CorrespondenceQuestionnaireType>;
  updateCorrespondenceUserGroup?: Maybe<CorrespondenceUserGroup>;
  updateDisciplinaryAction?: Maybe<DisciplinaryActionType>;
  updateDuty?: Maybe<DutyType>;
  updateDutyLocation?: Maybe<DutyLocationType>;
  updateDutyShift?: Maybe<DutyShiftType>;
  updateHrAiSettings?: Maybe<HrAiSettingsType>;
  updateHrAudit?: Maybe<HrAuditType>;
  updateHrDocument?: Maybe<HrDocumentType>;
  updateHrDocumentRevision?: Maybe<HrDocumentRevisionType>;
  updateHrEmployee?: Maybe<HrEmployeeType>;
  updateHrEmployeesUserGroup?: Maybe<HrUserGroup>;
  updateHrEmploymentSettings?: Maybe<HrEmploymentSettingsType>;
  updateHrKarkun?: Maybe<PersonType>;
  updateHrKarkunAudit?: Maybe<HrKarkunAuditType>;
  updateHrKarkunAuditChecklist?: Maybe<HrKarkunAuditChecklistType>;
  updateHrKarkunCompetence?: Maybe<HrKarkunCompetenceType>;
  updateHrKarkunCompetency?: Maybe<HrKarkunCompetencyType>;
  updateHrKarkunDocument?: Maybe<HrKarkunDocumentType>;
  updateHrKarkunDocumentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  updateHrKarkunInductionTemplate?: Maybe<HrKarkunInductionTemplateType>;
  updateHrKarkunNcr?: Maybe<HrKarkunNcrType>;
  updateHrKarkunNcrAction?: Maybe<HrKarkunNcrType>;
  updateHrKarkunQmsSettings?: Maybe<HrKarkunQmsSettingsType>;
  updateHrKarkunSopRule?: Maybe<HrKarkunSopRuleType>;
  updateHrKarkunTrainingCourse?: Maybe<HrKarkunTrainingCourseType>;
  updateHrKarkunTrainingSession?: Maybe<HrKarkunTrainingSessionType>;
  updateHrKarkunsUserGroup?: Maybe<HrUserGroup>;
  updateHrLoanRequest?: Maybe<HrLoanType>;
  updateHrLoanWriteOff?: Maybe<HrLoanWriteOffType>;
  updateHrQmsSettings?: Maybe<HrQmsSettingsType>;
  updateHrSopRule?: Maybe<HrSopRuleType>;
  updateInductionTemplate?: Maybe<InductionTemplateType>;
  updateIssuanceForm?: Maybe<IssuanceForm>;
  updateItemCategory?: Maybe<ItemCategory>;
  updateJob?: Maybe<JobType>;
  updateJobDefinitionSchedule?: Maybe<JobDefinitionType>;
  updateLastActiveTime?: Maybe<Scalars['Int']['output']>;
  updateLeaveType?: Maybe<LeaveTypeType>;
  updateLocation?: Maybe<Location>;
  updateLoginTime?: Maybe<Scalars['Int']['output']>;
  updateMehfilCoordinationKarkun?: Maybe<PersonType>;
  updateMehfilCoordinationLocation?: Maybe<MehfilCoordinationLocationType>;
  updateMehfilCoordinationUserGroup?: Maybe<MehfilCoordinationUserGroup>;
  updateMehfilCoordinationVisit?: Maybe<MehfilCoordinationVisitType>;
  updateMehfilCoordinationVisitActionItem?: Maybe<MehfilCoordinationVisitActionItemType>;
  updateMehfilCoordinationVisitLocation?: Maybe<MehfilCoordinationVisitLocationType>;
  updateMehfilDuty?: Maybe<MehfilDutyType>;
  updateNcr?: Maybe<NcrType>;
  updateNcrAction?: Maybe<NcrType>;
  updateOrgLocation?: Maybe<OrgLocationType>;
  updateParkingCard?: Maybe<VisitorCardType>;
  updatePeopleTag?: Maybe<PeopleTagType>;
  updatePhysicalStore?: Maybe<PhysicalStore>;
  updatePurchaseForm?: Maybe<PurchaseForm>;
  updatePurchasingCatalogItem?: Maybe<PurchasingCatalogItem>;
  updatePurchasingInvoice?: Maybe<PurchasingInvoice>;
  updatePurchasingOrder?: Maybe<PurchasingOrder>;
  updatePurchasingPettyCashExpenseHead?: Maybe<PurchasingPettyCashExpenseHead>;
  updatePurchasingPettyCashFund?: Maybe<PurchasingPettyCashFund>;
  updatePurchasingPettyCashVoucher?: Maybe<PurchasingPettyCashVoucher>;
  updatePurchasingProject?: Maybe<PurchasingProject>;
  updatePurchasingQuote?: Maybe<PurchasingQuote>;
  updatePurchasingRequisition?: Maybe<PurchasingRequisition>;
  updatePurchasingUserGroup?: Maybe<PurchasingUserGroup>;
  updatePurchasingVendor?: Maybe<PurchasingVendor>;
  updateSalary?: Maybe<SalaryType>;
  updateSecurityArea?: Maybe<SecurityAreaType>;
  /** Changes a booth's name and code. Its type can't be changed. */
  updateSecurityBooth?: Maybe<SecurityBoothType>;
  updateSecurityDrill?: Maybe<SecurityDrillType>;
  updateSecurityEvent?: Maybe<SecurityEventType>;
  updateSecurityEventDuty?: Maybe<SecurityEventDutyType>;
  updateSecurityEventLangarDish?: Maybe<SecurityEventLangarDishType>;
  updateSecurityEventLangarLocation?: Maybe<SecurityEventLangarLocationType>;
  updateSecurityEventLessonsLearned?: Maybe<SecurityEventIncidentReportType>;
  updateSecurityIncident?: Maybe<SecurityIncidentType>;
  updateSecurityIncidentAction?: Maybe<SecurityIncidentType>;
  updateSecurityIncidentCategory?: Maybe<SecurityIncidentCategoryType>;
  updateSecurityIncidentInvestigation?: Maybe<SecurityIncidentType>;
  updateSecurityIncidentPerson?: Maybe<SecurityIncidentType>;
  updateSecurityInspection?: Maybe<SecurityInspectionType>;
  updateSecurityInspectionChecklist?: Maybe<SecurityInspectionChecklistType>;
  updateSecurityLostFoundItem?: Maybe<SecurityLostFoundItemType>;
  updateSecurityQmsSettings?: Maybe<SecurityQmsSettingsType>;
  updateSecurityRestriction?: Maybe<SecurityRestrictionType>;
  updateSecurityRisk?: Maybe<SecurityRiskType>;
  updateSecurityServerChannel?: Maybe<SecurityServerChannelType>;
  updateSecurityServerProfile?: Maybe<SecurityServerProfileType>;
  updateSecurityUserGroup?: Maybe<SecurityUserGroup>;
  updateSecurityVisitor?: Maybe<PersonType>;
  updateSecurityVisitorNotes?: Maybe<PersonType>;
  updateStockAdjustment?: Maybe<StockAdjustment>;
  updateStockItem?: Maybe<StockItem>;
  updateStoreRequisition?: Maybe<PurchasingRequisition>;
  updateStoreUserGroup?: Maybe<StoreUserGroup>;
  updateTeam?: Maybe<TeamType>;
  updateTeamMemberDays?: Maybe<TeamType>;
  updateTrainingCourse?: Maybe<TrainingCourseType>;
  updateTrainingSession?: Maybe<TrainingSessionType>;
  updateUser?: Maybe<UserType>;
  updateUserGroup?: Maybe<UserGroupType>;
  updateVendor?: Maybe<Vendor>;
  updateVisitorStay?: Maybe<VisitorStayType>;
  updateWorkspaceMonitoringProfile?: Maybe<WorkspaceMonitoringProfileType>;
  verifyCompetence?: Maybe<EmployeeCompetenceType>;
  verifyHrKarkunCompetence?: Maybe<HrKarkunCompetenceType>;
  verifyHrKarkunNcr?: Maybe<HrKarkunNcrType>;
  verifyNcr?: Maybe<NcrType>;
  verifySecurityIncident?: Maybe<SecurityIncidentType>;
  verifyStockItemLevel?: Maybe<StockItem>;
  voidPurchasingInvoice?: Maybe<PurchasingInvoice>;
  voidPurchasingPayment?: Maybe<PurchasingPayment>;
  voidPurchasingPettyCashVoucher?: Maybe<PurchasingPettyCashVoucher>;
  voidPurchasingReceipt?: Maybe<PurchasingReceipt>;
  voidStoreReceipt?: Maybe<StoreReceipt>;
  withdrawBonusRun?: Maybe<BonusRunType>;
  withdrawHrDocumentRevision?: Maybe<HrDocumentRevisionType>;
  withdrawHrKarkunDocumentRevision?: Maybe<HrKarkunDocumentRevisionType>;
  withdrawMyLeaveRequest?: Maybe<MyLeaveRequestType>;
  workspaceAbortDocumentUpload?: Maybe<Scalars['Boolean']['output']>;
  workspaceAbortMeetingAttachmentUpload?: Maybe<Scalars['Boolean']['output']>;
  workspaceAddCommitteeMember?: Maybe<WorkspaceCommitteeType>;
  workspaceAddMeetingAgendaItem?: Maybe<WorkspaceMeetingType>;
  workspaceAddMehfilPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  workspaceAddProjectParticipants?: Maybe<WorkspaceProjectType>;
  workspaceAddTaskComment?: Maybe<WorkspaceTaskCommentType>;
  workspaceCancelMeeting?: Maybe<WorkspaceMeetingType>;
  workspaceCancelPoll?: Maybe<WorkspacePollType>;
  workspaceCastPollVote?: Maybe<WorkspacePollType>;
  workspaceCheckInDocument?: Maybe<Scalars['Boolean']['output']>;
  workspaceCheckOutDocument?: Maybe<Scalars['Boolean']['output']>;
  workspaceClosePoll?: Maybe<WorkspacePollType>;
  workspaceCompleteDocumentUpload?: Maybe<WorkspaceDocumentType>;
  workspaceCompleteMeeting?: Maybe<WorkspaceMeetingType>;
  workspaceCompleteMeetingAttachmentUpload?: Maybe<WorkspaceMeetingAttachmentType>;
  workspaceCreateDocumentFolder?: Maybe<Scalars['Boolean']['output']>;
  workspaceCreateDocumentUpload?: Maybe<WorkspaceDocumentUploadType>;
  workspaceCreateMeeting?: Maybe<WorkspaceMeetingType>;
  workspaceCreateMeetingActionItem?: Maybe<WorkspaceMeetingActionItemType>;
  workspaceCreateMeetingAttachmentUpload?: Maybe<WorkspaceMeetingUploadType>;
  workspaceCreatePoll?: Maybe<WorkspacePollType>;
  workspaceCreateProject?: Maybe<WorkspaceProjectType>;
  workspaceCreateTask?: Maybe<WorkspaceTaskType>;
  workspaceDaAddDuties?: Maybe<Array<Maybe<DaDutyType>>>;
  workspaceDaAddDutyMember?: Maybe<DaDutyType>;
  workspaceDaRemoveDuty?: Maybe<Scalars['Boolean']['output']>;
  workspaceDaRemoveDutyMember?: Maybe<DaDutyType>;
  workspaceDaSetAttendance?: Maybe<Scalars['Boolean']['output']>;
  workspaceDaSetDayOverride?: Maybe<Scalars['Boolean']['output']>;
  workspaceDaUpdateDuty?: Maybe<DaDutyType>;
  workspaceDaUpdateDutyMember?: Maybe<DaDutyType>;
  workspaceDeleteDiscussionMessage: Scalars['Boolean']['output'];
  workspaceDeleteDocumentVersion?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeleteMeeting?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeleteMeetingActionItem?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeleteMeetingAttachment?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeletePoll?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeleteProject?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeleteTask?: Maybe<Scalars['Boolean']['output']>;
  workspaceDeleteTaskComment?: Maybe<Scalars['Boolean']['output']>;
  workspaceDocumentDownloadUrl?: Maybe<WorkspaceDocumentDownloadType>;
  workspaceEditDiscussionMessage: Scalars['Boolean']['output'];
  workspaceEmptyDocumentTrash?: Maybe<Scalars['Int']['output']>;
  workspaceForceUnlockDocument?: Maybe<Scalars['Boolean']['output']>;
  workspaceJoinDiscussionVideoCall?: Maybe<DiscussionVideoCallType>;
  workspaceJoinMeetingVideoCall?: Maybe<WorkspaceMeetingVideoCallType>;
  workspaceMarkDiscussionRead: Scalars['Boolean']['output'];
  workspaceMarkMeetingAttendance?: Maybe<WorkspaceMeetingType>;
  workspaceMeetingAttachmentDownloadUrl?: Maybe<WorkspaceMeetingDownloadType>;
  workspaceMoveDocument?: Maybe<Scalars['Boolean']['output']>;
  workspaceMoveDocumentFolder?: Maybe<Scalars['Boolean']['output']>;
  workspaceOpenPoll?: Maybe<WorkspacePollType>;
  workspacePurgeDocumentTrashItem?: Maybe<Scalars['Boolean']['output']>;
  workspaceReactToDiscussionMessage: Scalars['Boolean']['output'];
  workspaceRemoveCommitteeMember?: Maybe<WorkspaceCommitteeType>;
  workspaceRemoveMeetingAgendaItem?: Maybe<WorkspaceMeetingType>;
  workspaceRemoveMehfilPermissionUser?: Maybe<Scalars['Boolean']['output']>;
  workspaceRemoveProjectParticipant?: Maybe<WorkspaceProjectType>;
  workspaceRenameDocumentFolder?: Maybe<Scalars['Boolean']['output']>;
  workspaceReopenMeeting?: Maybe<WorkspaceMeetingType>;
  workspaceReopenPoll?: Maybe<WorkspacePollType>;
  workspaceReorderMeetingAgenda?: Maybe<WorkspaceMeetingType>;
  workspaceRespondToMeeting?: Maybe<WorkspaceMeetingType>;
  workspaceRestoreDocumentTrashItem?: Maybe<Scalars['Boolean']['output']>;
  workspaceRestoreDocumentVersion?: Maybe<Scalars['Boolean']['output']>;
  workspaceSendDiscussionMessage: Scalars['Boolean']['output'];
  workspaceSetCommitteeMemberCoordinator?: Maybe<Scalars['Boolean']['output']>;
  workspaceSetDiscussionMessagePinned: Scalars['Boolean']['output'];
  workspaceSetDiscussionMessageStarred: Scalars['Boolean']['output'];
  workspaceSetMeetingActionItemStatus?: Maybe<WorkspaceMeetingActionItemType>;
  workspaceSetMeetingMinutes?: Maybe<WorkspaceMeetingType>;
  workspaceSetMeetingParticipantRole?: Maybe<WorkspaceMeetingType>;
  workspaceSetMeetingParticipants?: Maybe<WorkspaceMeetingType>;
  workspaceSetProjectStatus?: Maybe<WorkspaceProjectType>;
  workspaceSetTaskProgress?: Maybe<WorkspaceTaskType>;
  workspaceSetTaskStatus?: Maybe<WorkspaceTaskType>;
  workspaceTrashDocument?: Maybe<Scalars['Boolean']['output']>;
  workspaceTrashDocumentFolder?: Maybe<Scalars['Boolean']['output']>;
  workspaceUpdateDocument?: Maybe<Scalars['Boolean']['output']>;
  workspaceUpdateMeeting?: Maybe<WorkspaceMeetingType>;
  workspaceUpdateMeetingActionItem?: Maybe<WorkspaceMeetingActionItemType>;
  workspaceUpdateMeetingAgendaItem?: Maybe<WorkspaceMeetingType>;
  workspaceUpdateMehfilDetails?: Maybe<WorkspaceMehfilDetailsType>;
  workspaceUpdatePoll?: Maybe<WorkspacePollType>;
  workspaceUpdateProject?: Maybe<WorkspaceProjectType>;
  workspaceUpdateTask?: Maybe<WorkspaceTaskType>;
  workspaceWithdrawPollVote?: Maybe<WorkspacePollType>;
};


export type MutationAbortHrFileUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationAbortHrKarkunFileUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationAbortPurchasingAttachmentUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationAbortSecurityFileUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationAcknowledgeMyAppraisalArgs = {
  _id: Scalars['String']['input'];
  employeeComments?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAcknowledgeMyHrDocumentArgs = {
  documentId: Scalars['String']['input'];
};


export type MutationActivateCorrespondenceQuestionnaireDraftArgs = {
  _id: Scalars['String']['input'];
  revision: Scalars['Int']['input'];
};


export type MutationAddAdminHrEmployeesBaseDataArgs = {
  input: AdminHrEmployeesBaseDataInput;
};


export type MutationAddAdminHrEmployeesTransactionalDataArgs = {
  input: AdminHrEmployeesTransactionalDataInput;
};


export type MutationAddAdminHrKarkunsBaseDataArgs = {
  input: AdminHrKarkunsBaseDataInput;
};


export type MutationAddAdminHrKarkunsTransactionalDataArgs = {
  input: AdminHrKarkunsTransactionalDataInput;
};


export type MutationAddAdminPurchasingBaseDataArgs = {
  input: AdminPurchasingBaseDataInput;
};


export type MutationAddAdminPurchasingTransactionalDataArgs = {
  input: AdminPurchasingTransactionalDataInput;
};


export type MutationAddAdminStoresBaseDataArgs = {
  input: AdminStoresBaseDataInput;
};


export type MutationAddAdminStoresTransactionalDataArgs = {
  input: AdminStoresTransactionalDataInput;
};


export type MutationAddBonusLineArgs = {
  amount?: InputMaybe<Scalars['Float']['input']>;
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  runId: Scalars['String']['input'];
};


export type MutationAddCommitteeMemberArgs = {
  committeeId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
  role?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddCorrespondenceCallNoteArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  personReportingId: Scalars['String']['input'];
  urduNote?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddCorrespondenceGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddCorrespondenceLetterNoteArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  urduNote?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddCorrespondenceNotesArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  urduNote?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddCorrespondencePermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddCorrespondencePermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddCorrespondencePermissionUserArgs = {
  karkunId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddCorrespondenceResponseArgs = {
  assignPeghamToken?: InputMaybe<Scalars['Boolean']['input']>;
  conversationId: Scalars['String']['input'];
  englishText?: InputMaybe<Scalars['String']['input']>;
  followUpAfter?: InputMaybe<CorrespondenceFollowUpAfterInput>;
  urduText?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationAddHrEmployeeAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
};


export type MutationAddHrEmployeesGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddHrEmployeesPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddHrEmployeesPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddHrEmployeesPermissionUserArgs = {
  karkunId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddHrKarkunAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
};


export type MutationAddHrKarkunNcrActionArgs = {
  description: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  ncrId: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddHrKarkunTrainingAttendeesArgs = {
  _id: Scalars['String']['input'];
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationAddHrKarkunsGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddHrKarkunsPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddHrKarkunsPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddHrKarkunsPermissionUserArgs = {
  karkunId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddIssuanceFormAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationAddMehfilCoordinationGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddMehfilCoordinationPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddMehfilCoordinationPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddMehfilCoordinationPermissionUserArgs = {
  karkunId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddMehfilCoordinationTeamMemberArgs = {
  personId: Scalars['String']['input'];
};


export type MutationAddMehfilCoordinationVisitLocationArgs = {
  values: MehfilCoordinationVisitLocationInput;
  visitId: Scalars['String']['input'];
};


export type MutationAddNcrActionArgs = {
  description: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  ncrId: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddOrgLocationFeatureUserArgs = {
  featureKey: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddOrgLocationObserverArgs = {
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationAddPhysicalStoreAccessGroupArgs = {
  groupId: Scalars['String']['input'];
  permission: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationAddPhysicalStoreAccessUserArgs = {
  karkunId: Scalars['String']['input'];
  permission: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationAddPurchaseFormAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationAddPurchasingGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddPurchasingPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddPurchasingPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddPurchasingPermissionUserArgs = {
  karkunId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddSecurityEventKarkunArgs = {
  dutyId: Scalars['String']['input'];
  eventId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddSecurityGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddSecurityIncidentActionArgs = {
  description: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  incidentId: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  type: Scalars['String']['input'];
};


export type MutationAddSecurityIncidentPersonArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  incidentId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  role: Scalars['String']['input'];
};


export type MutationAddSecurityIncidentTimelineEntryArgs = {
  at?: InputMaybe<Scalars['String']['input']>;
  incidentId: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationAddSecurityPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddSecurityPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddSecurityPermissionUserArgs = {
  karkunId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationAddSecurityServerProfileImageArgs = {
  imageData: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type MutationAddStoreUserGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationAddTeamCoordinatorArgs = {
  karkunId: Scalars['String']['input'];
  teamId: Scalars['String']['input'];
};


export type MutationAddTeamMemberArgs = {
  daysOfWeek: Array<Scalars['String']['input']>;
  karkunId: Scalars['String']['input'];
  teamId: Scalars['String']['input'];
};


export type MutationAddTrainingAttendeesArgs = {
  _id: Scalars['String']['input'];
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationAddWorkspaceMonitoringProfilePhotoArgs = {
  committeeId: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type MutationApplyForMyLeaveArgs = {
  fromDate: Scalars['String']['input'];
  halfDay?: InputMaybe<Scalars['Boolean']['input']>;
  leaveTypeId: Scalars['String']['input'];
  reason: Scalars['String']['input'];
  toDate: Scalars['String']['input'];
};


export type MutationApproveBonusRunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApproveHrDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  effectiveDate?: InputMaybe<Scalars['String']['input']>;
};


export type MutationApproveHrKarkunDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  effectiveDate?: InputMaybe<Scalars['String']['input']>;
};


export type MutationApproveHrKarkunSopRuleArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationApproveHrLoanArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApproveHrLoanWriteOffArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApproveHrSopRuleArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationApproveIssuanceFormsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationApproveLeaveRequestArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApprovePurchaseFormsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationApprovePurchasingOrderArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApprovePurchasingPettyCashReplenishmentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApprovePurchasingPettyCashVoucherArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApprovePurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationApproveStockAdjustmentsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationCancelAppraisalArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelBaggageCardArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelBonusRunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelCorrespondencePeghamTokenArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelHrAuditArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelHrKarkunAuditArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelHrKarkunInductionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelHrKarkunNcrArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelHrKarkunTrainingSessionArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelHrLoanArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelHrLoanWriteOffArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelLeaveRequestArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelMehfilCoordinationVisitArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationCancelNcrArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelParkingCardArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelPurchasingOrderArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelPurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCancelSecurityIncidentArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelSecurityInspectionArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationCancelStoreRequisitionArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationCancelTrainingSessionArgs = {
  _id: Scalars['String']['input'];
  cancellationReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCancelVisitorStayArgs = {
  _id: Scalars['String']['input'];
};


export type MutationChangeCorrespondenceResponseArgs = {
  assignPeghamToken?: InputMaybe<Scalars['Boolean']['input']>;
  conversationId: Scalars['String']['input'];
  englishText?: InputMaybe<Scalars['String']['input']>;
  followUpAfter?: InputMaybe<CorrespondenceFollowUpAfterInput>;
  urduText?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationChangeEmployeeJobArgs = {
  effectiveDate: Scalars['String']['input'];
  jobId: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationChangeEmployeePayArgs = {
  benefits?: InputMaybe<Array<InputMaybe<BenefitLineInput>>>;
  effectiveMonth: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  salary: Scalars['Float']['input'];
};


export type MutationCheckHrKarkunSopRulesArgs = {
  ruleId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCheckHrSopRulesArgs = {
  ruleId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationClearJobDefinitionScheduleArgs = {
  _id: Scalars['String']['input'];
};


export type MutationClearLoginBlocksArgs = {
  userId: Scalars['String']['input'];
};


export type MutationCloseAppraisalArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCloseCorrespondenceConversationArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  urduNote?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationCloseCorrespondencePeghamTokenArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCloseDisciplinaryActionArgs = {
  _id: Scalars['String']['input'];
  closedOn?: InputMaybe<Scalars['String']['input']>;
  outcome: Scalars['String']['input'];
};


export type MutationCloseHrKarkunNcrArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCloseNcrArgs = {
  _id: Scalars['String']['input'];
};


export type MutationClosePurchasingOrderArgs = {
  _id: Scalars['String']['input'];
};


export type MutationClosePurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCloseSecurityIncidentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCloseSecurityIncidentWithoutActionArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationCloseSecurityRiskArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationCompleteCorrespondenceFollowUpArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  followUpAfter?: InputMaybe<CorrespondenceFollowUpAfterInput>;
  urduNote?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationCompleteHrAuditArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCompleteHrFileUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationCompleteHrKarkunAuditArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCompleteHrKarkunFileUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationCompleteHrKarkunInductionItemArgs = {
  _id: Scalars['String']['input'];
  completedOn?: InputMaybe<Scalars['String']['input']>;
  itemId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationCompleteHrKarkunNcrActionArgs = {
  actionId: Scalars['String']['input'];
  completedOn?: InputMaybe<Scalars['String']['input']>;
  ncrId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCompleteHrKarkunTrainingSessionArgs = {
  _id: Scalars['String']['input'];
  results: Array<InputMaybe<HrKarkunTrainingAttendeeResultInput>>;
  version: Scalars['Int']['input'];
};


export type MutationCompleteInductionItemArgs = {
  _id: Scalars['String']['input'];
  completedOn?: InputMaybe<Scalars['String']['input']>;
  itemId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCompleteMehfilCoordinationVisitArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCompleteNcrActionArgs = {
  actionId: Scalars['String']['input'];
  completedOn?: InputMaybe<Scalars['String']['input']>;
  ncrId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCompletePurchasingAttachmentUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationCompleteSecurityFileUploadArgs = {
  uploadId: Scalars['String']['input'];
};


export type MutationCompleteSecurityIncidentActionArgs = {
  actionId: Scalars['String']['input'];
  completedOn?: InputMaybe<Scalars['String']['input']>;
  incidentId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCompleteSecurityInspectionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationCompleteTrainingSessionArgs = {
  _id: Scalars['String']['input'];
  results: Array<InputMaybe<TrainingAttendeeResultInput>>;
  version: Scalars['Int']['input'];
};


export type MutationConfirmEmployeeArgs = {
  confirmationDate: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCopySecurityEventRisksArgs = {
  fromEventId: Scalars['String']['input'];
  toEventId: Scalars['String']['input'];
};


export type MutationCreateAppraisalArgs = {
  periodFrom: Scalars['String']['input'];
  periodTo: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  reviewerPersonId?: InputMaybe<Scalars['String']['input']>;
  templateId: Scalars['String']['input'];
};


export type MutationCreateAppraisalTemplateArgs = {
  criteria: Array<InputMaybe<AppraisalCriterionInput>>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  ratingLabels?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  type: Scalars['String']['input'];
};


export type MutationCreateAuditChecklistArgs = {
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<AuditChecklistItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationCreateBenefitTypeArgs = {
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  payment: Scalars['String']['input'];
};


export type MutationCreateBonusRunArgs = {
  bonusTypeId: Scalars['String']['input'];
  month: Scalars['String']['input'];
  name: Scalars['String']['input'];
  paymentMode: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  salaryMonth?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateBonusTypeArgs = {
  defaultBasis: Scalars['String']['input'];
  defaultValue: Scalars['Float']['input'];
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateCityArgs = {
  country: Scalars['String']['input'];
  name: Scalars['String']['input'];
  peripheryOf?: InputMaybe<Scalars['String']['input']>;
  region?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateCityMehfilArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  cityId: Scalars['String']['input'];
  lcdAvailability?: InputMaybe<Scalars['Boolean']['input']>;
  mehfilStartYear?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  otherMehfilDetails?: InputMaybe<Scalars['String']['input']>;
  tabAvailability?: InputMaybe<Scalars['Boolean']['input']>;
  timingDetails?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateCommitteeArgs = {
  color?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  features?: InputMaybe<Array<Scalars['String']['input']>>;
  includeSampleData?: InputMaybe<Scalars['Boolean']['input']>;
  locationId: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateCompetencyArgs = {
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  validityMonths?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationCreateCorrespondenceConversationFromLetterArgs = {
  englishText?: InputMaybe<Scalars['String']['input']>;
  issueCategoryIds?: InputMaybe<Array<Scalars['String']['input']>>;
  personId: Scalars['String']['input'];
  urduText?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateCorrespondenceIssueCategoryArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  ownIssueProfileId?: InputMaybe<Scalars['String']['input']>;
  personReportingProfileId?: InputMaybe<Scalars['String']['input']>;
  personWithIssueProfileId?: InputMaybe<Scalars['String']['input']>;
  questionnaireIds?: InputMaybe<Array<Scalars['String']['input']>>;
};


export type MutationCreateCorrespondenceLibraryResponseArgs = {
  englishText?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  issueCategoryId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  urduText?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateCorrespondencePersonArgs = {
  city?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  landlineNumber?: InputMaybe<Scalars['String']['input']>;
  mobileNumber?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateCorrespondenceQuestionnaireArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  type: Scalars['String']['input'];
};


export type MutationCreateCorrespondenceUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateDisciplinaryActionArgs = {
  issuedOn?: InputMaybe<Scalars['String']['input']>;
  ncrId?: InputMaybe<Scalars['String']['input']>;
  personId: Scalars['String']['input'];
  reason: Scalars['String']['input'];
  type: Scalars['String']['input'];
};


export type MutationCreateDutyArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  isMehfilDuty: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  urduName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateDutyLocationArgs = {
  attendanceGeofenceMeters?: InputMaybe<Scalars['Int']['input']>;
  dutyId: Scalars['String']['input'];
  latitude?: InputMaybe<Scalars['Float']['input']>;
  longitude?: InputMaybe<Scalars['Float']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateDutyShiftArgs = {
  dutyId: Scalars['String']['input'];
  endTime?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  startTime?: InputMaybe<Scalars['String']['input']>;
  urduName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateHrAuditArgs = {
  auditDate: Scalars['String']['input'];
  auditorPersonId?: InputMaybe<Scalars['String']['input']>;
  checklistId: Scalars['String']['input'];
  jobIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  title: Scalars['String']['input'];
};


export type MutationCreateHrDocumentArgs = {
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  documentNo: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  reviewIntervalMonths: Scalars['Int']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateHrDocumentRevisionArgs = {
  changeSummary?: InputMaybe<Scalars['String']['input']>;
  documentId: Scalars['String']['input'];
};


export type MutationCreateHrEmployeesUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateHrFileUploadArgs = {
  fileName: Scalars['String']['input'];
  mimeType: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};


export type MutationCreateHrKarkunArgs = {
  birthDate?: InputMaybe<Scalars['String']['input']>;
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cityLocationId?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName?: InputMaybe<Scalars['String']['input']>;
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateHrKarkunAuditArgs = {
  auditDate: Scalars['String']['input'];
  auditorPersonId?: InputMaybe<Scalars['String']['input']>;
  checklistId: Scalars['String']['input'];
  dutyIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  title: Scalars['String']['input'];
};


export type MutationCreateHrKarkunAuditChecklistArgs = {
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<HrKarkunAuditChecklistItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationCreateHrKarkunCompetencyArgs = {
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  validityMonths?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationCreateHrKarkunDocumentArgs = {
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  documentNo: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  reviewIntervalMonths: Scalars['Int']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateHrKarkunDocumentRevisionArgs = {
  changeSummary?: InputMaybe<Scalars['String']['input']>;
  documentId: Scalars['String']['input'];
};


export type MutationCreateHrKarkunFileUploadArgs = {
  fileName: Scalars['String']['input'];
  mimeType: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};


export type MutationCreateHrKarkunInductionTemplateArgs = {
  dutyIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<HrKarkunInductionTemplateItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationCreateHrKarkunNcrArgs = {
  description: Scalars['String']['input'];
  dutyId?: InputMaybe<Scalars['String']['input']>;
  isRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  raisedOn?: InputMaybe<Scalars['String']['input']>;
  rootCause?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
  source: Scalars['String']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateHrKarkunSopRulesArgs = {
  documentId: Scalars['String']['input'];
  fromAi?: InputMaybe<Scalars['Boolean']['input']>;
  rules: Array<HrKarkunSopRuleInput>;
};


export type MutationCreateHrKarkunTrainingCourseArgs = {
  competencies: Array<InputMaybe<HrKarkunTrainingCourseCompetencyInput>>;
  deliveryType: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  durationHours?: InputMaybe<Scalars['Float']['input']>;
  isActive: Scalars['Boolean']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateHrKarkunTrainingSessionArgs = {
  attendeePersonIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  courseId: Scalars['String']['input'];
  endsOn?: InputMaybe<Scalars['String']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  scheduledOn: Scalars['String']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
  trainerName?: InputMaybe<Scalars['String']['input']>;
  trainerPersonId?: InputMaybe<Scalars['String']['input']>;
  venue?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateHrKarkunsUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateHrSopRulesArgs = {
  documentId: Scalars['String']['input'];
  fromAi?: InputMaybe<Scalars['Boolean']['input']>;
  rules: Array<HrSopRuleInput>;
};


export type MutationCreateInductionTemplateArgs = {
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<InductionTemplateItemInput>>;
  jobIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name: Scalars['String']['input'];
};


export type MutationCreateIssuanceFormArgs = {
  handedOverTo?: InputMaybe<Scalars['String']['input']>;
  issueDate: Scalars['String']['input'];
  issuedBy: Scalars['String']['input'];
  issuedTo: Scalars['String']['input'];
  items?: InputMaybe<Array<InputMaybe<ItemWithQuantityInput>>>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationCreateItemCategoryArgs = {
  name: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationCreateJobArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  endTime?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  startTime?: InputMaybe<Scalars['String']['input']>;
  urduName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateLeaveAdjustmentArgs = {
  days: Scalars['Float']['input'];
  leaveTypeId: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  reason: Scalars['String']['input'];
  year: Scalars['Int']['input'];
};


export type MutationCreateLeaveRequestArgs = {
  fromDate: Scalars['String']['input'];
  halfDay?: InputMaybe<Scalars['Boolean']['input']>;
  leaveTypeId: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
  toDate: Scalars['String']['input'];
};


export type MutationCreateLeaveTypeArgs = {
  allowCarryForward: Scalars['Boolean']['input'];
  annualEntitlementDays: Scalars['Float']['input'];
  isActive: Scalars['Boolean']['input'];
  isPaid: Scalars['Boolean']['input'];
  maxCarryForwardDays?: InputMaybe<Scalars['Float']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateLocationArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationCreateMehfilCoordinationKarkunArgs = {
  birthDate?: InputMaybe<Scalars['String']['input']>;
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cityLocationId: Scalars['String']['input'];
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName?: InputMaybe<Scalars['String']['input']>;
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateMehfilCoordinationLocationArgs = {
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
  type: Scalars['String']['input'];
};


export type MutationCreateMehfilCoordinationUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateMehfilCoordinationVisitArgs = {
  values: MehfilCoordinationVisitInput;
};


export type MutationCreateMehfilCoordinationVisitActionItemArgs = {
  values: MehfilCoordinationVisitActionItemInput;
  visitLocationId: Scalars['String']['input'];
};


export type MutationCreateMehfilDutyArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateNcrArgs = {
  description: Scalars['String']['input'];
  isRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  jobId?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  raisedOn?: InputMaybe<Scalars['String']['input']>;
  rootCause?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
  source: Scalars['String']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateOrgLocationArgs = {
  mehfilDetails?: InputMaybe<OrgLocationMehfilDetailsInput>;
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
  type: Scalars['String']['input'];
};


export type MutationCreatePeopleTagArgs = {
  color: Scalars['String']['input'];
  moduleNames: Array<InputMaybe<Scalars['String']['input']>>;
  name: Scalars['String']['input'];
  textColor: Scalars['String']['input'];
};


export type MutationCreatePhysicalStoreArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreatePurchaseFormArgs = {
  items?: InputMaybe<Array<InputMaybe<ItemWithQuantityAndPriceInput>>>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
  purchaseDate: Scalars['String']['input'];
  purchasedBy: Scalars['String']['input'];
  receivedBy: Scalars['String']['input'];
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreatePurchasingAttachmentUploadArgs = {
  fileName: Scalars['String']['input'];
  mimeType: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};


export type MutationCreatePurchasingCatalogItemArgs = {
  category?: InputMaybe<Scalars['String']['input']>;
  company?: InputMaybe<Scalars['String']['input']>;
  defaultUnitPrice?: InputMaybe<Scalars['Float']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  unit: Scalars['String']['input'];
};


export type MutationCreatePurchasingInvoiceArgs = {
  allowOverBilling?: InputMaybe<Scalars['Boolean']['input']>;
  dueDate?: InputMaybe<Scalars['String']['input']>;
  invoiceDate: Scalars['String']['input'];
  lines: Array<PurchasingPricedLineInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  vendorId: Scalars['String']['input'];
  vendorInvoiceNo: Scalars['String']['input'];
};


export type MutationCreatePurchasingOrderFromQuoteArgs = {
  quoteId: Scalars['String']['input'];
};


export type MutationCreatePurchasingOrderFromRequisitionArgs = {
  requisitionId: Scalars['String']['input'];
  vendorId: Scalars['String']['input'];
};


export type MutationCreatePurchasingPettyCashExpenseHeadArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreatePurchasingPettyCashFundArgs = {
  custodianPersonId: Scalars['String']['input'];
  floatAmount: Scalars['Float']['input'];
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  openingBalance?: InputMaybe<Scalars['Float']['input']>;
  perTransactionLimit?: InputMaybe<Scalars['Float']['input']>;
};


export type MutationCreatePurchasingPettyCashVoucherArgs = {
  expenseHeadId: Scalars['String']['input'];
  fundId: Scalars['String']['input'];
  lines: Array<PurchasingPettyCashVoucherLineInput>;
  payee?: InputMaybe<Scalars['String']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
  voucherDate: Scalars['String']['input'];
};


export type MutationCreatePurchasingProjectArgs = {
  budget?: InputMaybe<Scalars['Float']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  endDate?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  startDate?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreatePurchasingQuoteArgs = {
  lines: Array<PurchasingPricedLineInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  quoteDate: Scalars['String']['input'];
  reference?: InputMaybe<Scalars['String']['input']>;
  requisitionId: Scalars['String']['input'];
  validUntil?: InputMaybe<Scalars['String']['input']>;
  vendorId: Scalars['String']['input'];
};


export type MutationCreatePurchasingRequisitionArgs = {
  lines: Array<PurchasingRequisitionLineInput>;
  neededBy?: InputMaybe<Scalars['String']['input']>;
  projectId?: InputMaybe<Scalars['String']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  requestedBy?: InputMaybe<Scalars['String']['input']>;
  requestedFor?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};


export type MutationCreatePurchasingUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreatePurchasingVendorArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  bankAccountNumber?: InputMaybe<Scalars['String']['input']>;
  bankAccountTitle?: InputMaybe<Scalars['String']['input']>;
  bankName?: InputMaybe<Scalars['String']['input']>;
  contactPerson?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  paymentTermsDays?: InputMaybe<Scalars['Int']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  taxId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateSalariesArgs = {
  month: Scalars['String']['input'];
};


export type MutationCreateSecurityAreaArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityBoothArgs = {
  boothType: Scalars['String']['input'];
  code: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityDrillArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  conductedAt: Scalars['String']['input'];
  coordinatorPersonId?: InputMaybe<Scalars['String']['input']>;
  drillType: Scalars['String']['input'];
  durationMinutes?: InputMaybe<Scalars['Int']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  observations?: InputMaybe<Scalars['String']['input']>;
  outcome: Scalars['String']['input'];
  participants?: InputMaybe<Scalars['Int']['input']>;
  title: Scalars['String']['input'];
};


export type MutationCreateSecurityEventArgs = {
  eventDate: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityEventDutyArgs = {
  name: Scalars['String']['input'];
  urduName: Scalars['String']['input'];
};


export type MutationCreateSecurityEventLangarDishArgs = {
  name: Scalars['String']['input'];
  urduName: Scalars['String']['input'];
};


export type MutationCreateSecurityEventLangarLocationArgs = {
  name: Scalars['String']['input'];
  urduName: Scalars['String']['input'];
};


export type MutationCreateSecurityFileUploadArgs = {
  fileName: Scalars['String']['input'];
  mimeType: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};


export type MutationCreateSecurityIncidentArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  boothId?: InputMaybe<Scalars['String']['input']>;
  categoryId: Scalars['String']['input'];
  description: Scalars['String']['input'];
  eventId?: InputMaybe<Scalars['String']['input']>;
  immediateActionTaken?: InputMaybe<Scalars['String']['input']>;
  isRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  locationText?: InputMaybe<Scalars['String']['input']>;
  occurredAt: Scalars['String']['input'];
  people?: InputMaybe<Array<InputMaybe<SecurityIncidentPersonInput>>>;
  riskId?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateSecurityIncidentCategoryArgs = {
  defaultSeverity: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityInspectionArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  boothId?: InputMaybe<Scalars['String']['input']>;
  checklistId: Scalars['String']['input'];
  eventId?: InputMaybe<Scalars['String']['input']>;
  inspectionDate: Scalars['String']['input'];
  inspectorPersonId?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};


export type MutationCreateSecurityInspectionChecklistArgs = {
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<SecurityInspectionChecklistItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityLostFoundItemArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  contactCnic?: InputMaybe<Scalars['String']['input']>;
  contactName?: InputMaybe<Scalars['String']['input']>;
  contactPhone?: InputMaybe<Scalars['String']['input']>;
  description: Scalars['String']['input'];
  eventId?: InputMaybe<Scalars['String']['input']>;
  kind: Scalars['String']['input'];
  locationText?: InputMaybe<Scalars['String']['input']>;
  occurredAt: Scalars['String']['input'];
  storedAt?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateSecurityRestrictionArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  effectiveFrom?: InputMaybe<Scalars['String']['input']>;
  effectiveTo?: InputMaybe<Scalars['String']['input']>;
  incidentIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  reason: Scalars['String']['input'];
  scope: Scalars['String']['input'];
  type: Scalars['String']['input'];
};


export type MutationCreateSecurityRiskArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  controls?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  description?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  impact: Scalars['Int']['input'];
  likelihood: Scalars['Int']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  residualImpact?: InputMaybe<Scalars['Int']['input']>;
  residualLikelihood?: InputMaybe<Scalars['Int']['input']>;
  reviewDate?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};


export type MutationCreateSecurityServerChannelArgs = {
  connection: SecurityServerChannelConnectionInput;
  enabled: Scalars['Boolean']['input'];
  minFaceQuality?: InputMaybe<Scalars['Int']['input']>;
  minFaceSizePx?: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
  recognitionFps: Scalars['Float']['input'];
  similarityThreshold?: InputMaybe<Scalars['Float']['input']>;
};


export type MutationCreateSecurityServerProfileArgs = {
  isTest: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateSecurityVisitorArgs = {
  birthDate?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate: Scalars['String']['input'];
  imageData?: InputMaybe<Scalars['String']['input']>;
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName: Scalars['String']['input'];
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName: Scalars['String']['input'];
  tagIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type MutationCreateServiceAccountArgs = {
  displayName?: InputMaybe<Scalars['String']['input']>;
  userName: Scalars['String']['input'];
};


export type MutationCreateStockAdjustmentArgs = {
  adjustedBy: Scalars['String']['input'];
  adjustmentDate: Scalars['String']['input'];
  adjustmentReason?: InputMaybe<Scalars['String']['input']>;
  isInflow: Scalars['Boolean']['input'];
  physicalStoreId: Scalars['String']['input'];
  quantity: Scalars['Float']['input'];
  stockItemId: Scalars['String']['input'];
};


export type MutationCreateStockItemArgs = {
  categoryId: Scalars['String']['input'];
  company?: InputMaybe<Scalars['String']['input']>;
  currentStockLevel?: InputMaybe<Scalars['Float']['input']>;
  details?: InputMaybe<Scalars['String']['input']>;
  minStockLevel?: InputMaybe<Scalars['Float']['input']>;
  name: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
  unitOfMeasurement: Scalars['String']['input'];
};


export type MutationCreateStoreRequisitionArgs = {
  lines: Array<PurchasingRequisitionLineInput>;
  neededBy?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
  purpose?: InputMaybe<Scalars['String']['input']>;
  requestedBy?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};


export type MutationCreateStoreUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateTeamArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  dutyId: Scalars['String']['input'];
  locationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  shiftId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateTrainingCourseArgs = {
  competencies: Array<InputMaybe<TrainingCourseCompetencyInput>>;
  deliveryType: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  durationHours?: InputMaybe<Scalars['Float']['input']>;
  isActive: Scalars['Boolean']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateTrainingSessionArgs = {
  attendeePersonIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  courseId: Scalars['String']['input'];
  endsOn?: InputMaybe<Scalars['String']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  scheduledOn: Scalars['String']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
  trainerName?: InputMaybe<Scalars['String']['input']>;
  trainerPersonId?: InputMaybe<Scalars['String']['input']>;
  venue?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateUserArgs = {
  displayName?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  password?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  userName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateUserGroupArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  moduleName?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationCreateVendorArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  contactNumber?: InputMaybe<Scalars['String']['input']>;
  contactPerson?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationCreateVisitorStayArgs = {
  boothId: Scalars['String']['input'];
  dutyId?: InputMaybe<Scalars['String']['input']>;
  numOfDays: Scalars['Float']['input'];
  shiftId?: InputMaybe<Scalars['String']['input']>;
  stayAllowedBy?: InputMaybe<Scalars['String']['input']>;
  stayReason?: InputMaybe<Scalars['String']['input']>;
  visitorId: Scalars['String']['input'];
};


export type MutationDeclineCorrespondenceInformationRequestArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  requestId: Scalars['String']['input'];
  urduNote?: InputMaybe<Scalars['String']['input']>;
};


export type MutationDeleteAllSalariesArgs = {
  month: Scalars['String']['input'];
};


export type MutationDeleteCorrespondenceAiChatArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteCorrespondenceUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteDuplicatePeopleArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationDeleteHrAiConversationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrEmployeesUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrFileArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrKarkunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrKarkunAiConversationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrKarkunFileArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrKarkunSopRuleArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrKarkunsUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteHrSopRuleArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteMehfilCoordinationKarkunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteMehfilCoordinationUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteMehfilCoordinationVisitArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteMehfilCoordinationVisitActionItemArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteMehfilDutyArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePeopleTagArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingAttachmentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingOrderArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingPettyCashExpenseHeadArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingPettyCashVoucherArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingProjectArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingQuoteArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeletePurchasingUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteSalariesArgs = {
  ids: Array<InputMaybe<Scalars['String']['input']>>;
  month: Scalars['String']['input'];
};


export type MutationDeleteSecurityAiChatArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteSecurityFileArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteSecurityServerChannelArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteSecurityServerProfileArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteSecurityUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteSecurityVisitorArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteStoreRequisitionArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationDeleteStoreUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeleteUserGroupArgs = {
  _id: Scalars['String']['input'];
};


export type MutationDeliverCorrespondenceResponseArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  urduNote?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationDisableCommitteeFeatureArgs = {
  committeeId: Scalars['String']['input'];
  featureKey: Scalars['String']['input'];
};


export type MutationDisableTwoFactorArgs = {
  code: Scalars['String']['input'];
};


export type MutationDisburseHrLoanArgs = {
  _id: Scalars['String']['input'];
  disbursedOn: Scalars['String']['input'];
  startMonth?: InputMaybe<Scalars['String']['input']>;
};


export type MutationDismissHrKarkunSopFindingArgs = {
  _id: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationDismissHrSopFindingArgs = {
  _id: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationDisposeSecurityLostFoundItemArgs = {
  _id: Scalars['String']['input'];
  note: Scalars['String']['input'];
};


export type MutationEnableCommitteeFeatureArgs = {
  committeeId: Scalars['String']['input'];
  featureKey: Scalars['String']['input'];
};


export type MutationEnableTwoFactorArgs = {
  code: Scalars['String']['input'];
};


export type MutationEnrollTrustedDeviceArgs = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pin: Scalars['String']['input'];
  replaceDeviceId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationExitEmployeeArgs = {
  endDate: Scalars['String']['input'];
  exitReason: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationExtractHrKarkunSopRulesArgs = {
  documentId: Scalars['String']['input'];
};


export type MutationExtractHrSopRulesArgs = {
  documentId: Scalars['String']['input'];
};


export type MutationFixNameSpellingArgs = {
  existingSpelling: Scalars['String']['input'];
  newSpelling: Scalars['String']['input'];
};


export type MutationGenerateSecurityCardsArgs = {
  kind: Scalars['String']['input'];
  personIds: Array<Scalars['String']['input']>;
};


export type MutationHardDeletePeopleArgs = {
  _ids: Array<Scalars['String']['input']>;
};


export type MutationHireEmployeeArgs = {
  benefits?: InputMaybe<Array<InputMaybe<BenefitLineInput>>>;
  jobId: Scalars['String']['input'];
  onProbation: Scalars['Boolean']['input'];
  personId: Scalars['String']['input'];
  probationEndDate?: InputMaybe<Scalars['String']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  salary: Scalars['Float']['input'];
  startDate: Scalars['String']['input'];
};


export type MutationIssueBaggageCardArgs = {
  bagLocation: Scalars['String']['input'];
  baggageDetails?: InputMaybe<Scalars['String']['input']>;
  boothId: Scalars['String']['input'];
  imageData?: InputMaybe<Scalars['String']['input']>;
  visitorId: Scalars['String']['input'];
};


export type MutationIssueParkingCardArgs = {
  boothId: Scalars['String']['input'];
  imageData?: InputMaybe<Scalars['String']['input']>;
  registrationNumber?: InputMaybe<Scalars['String']['input']>;
  vehicleType: Scalars['String']['input'];
  visitorId: Scalars['String']['input'];
};


export type MutationLiftSecurityRestrictionArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationLinkOrgLocationUserArgs = {
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationLogCorrespondenceCallArgs = {
  englishText?: InputMaybe<Scalars['String']['input']>;
  issueCategoryIds: Array<Scalars['String']['input']>;
  personReportingId: Scalars['String']['input'];
  personWithIssueId: Scalars['String']['input'];
  questionnaires?: InputMaybe<Array<CorrespondenceFilledQuestionnaireInput>>;
  reporterQuestionnaires?: InputMaybe<Array<CorrespondenceFilledQuestionnaireInput>>;
  urduText?: InputMaybe<Scalars['String']['input']>;
};


export type MutationMarkBonusRunPaidArgs = {
  _id: Scalars['String']['input'];
  paidOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationMarkHrDocumentObsoleteArgs = {
  _id: Scalars['String']['input'];
};


export type MutationMarkHrKarkunDocumentObsoleteArgs = {
  _id: Scalars['String']['input'];
};


export type MutationMarkHrKarkunNcrImplementedArgs = {
  _id: Scalars['String']['input'];
};


export type MutationMarkHrKarkunSopRuleReviewedArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationMarkHrSopRuleReviewedArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationMarkNcrImplementedArgs = {
  _id: Scalars['String']['input'];
};


export type MutationMarkNotificationsReadArgs = {
  ids: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationMarkPurchasingOrderSentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationMarkSecurityIncidentImplementedArgs = {
  _id: Scalars['String']['input'];
};


export type MutationMatchSecurityLostFoundItemsArgs = {
  _id: Scalars['String']['input'];
  otherId: Scalars['String']['input'];
};


export type MutationMergeStockItemsArgs = {
  _idToKeep: Scalars['String']['input'];
  _idsToMerge: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationMoveCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationPayBonusLineSeparatelyArgs = {
  _id: Scalars['String']['input'];
  paidOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationPlanHrKarkunNcrActionsArgs = {
  _id: Scalars['String']['input'];
};


export type MutationPlanNcrActionsArgs = {
  _id: Scalars['String']['input'];
};


export type MutationPlanSecurityIncidentActionsArgs = {
  _id: Scalars['String']['input'];
};


export type MutationPostPurchasingPaymentArgs = {
  allocations: Array<PurchasingPaymentAllocationInput>;
  method: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  paymentDate: Scalars['String']['input'];
  reference?: InputMaybe<Scalars['String']['input']>;
  vendorId: Scalars['String']['input'];
};


export type MutationPostPurchasingReceiptArgs = {
  deliveryNoteNo?: InputMaybe<Scalars['String']['input']>;
  lines: Array<PurchasingReceiptLineInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  orderId: Scalars['String']['input'];
  receivedBy?: InputMaybe<Scalars['String']['input']>;
  receivedDate: Scalars['String']['input'];
};


export type MutationPostStoreReceiptArgs = {
  deliveryNoteNo?: InputMaybe<Scalars['String']['input']>;
  lines: Array<PurchasingReceiptLineInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  orderId: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
  receivedBy?: InputMaybe<Scalars['String']['input']>;
  receivedDate: Scalars['String']['input'];
};


export type MutationPromoteHrKarkunArgs = {
  _id: Scalars['String']['input'];
  cityLocationId: Scalars['String']['input'];
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationPromoteMehfilCoordinationKarkunArgs = {
  _id: Scalars['String']['input'];
  cityLocationId: Scalars['String']['input'];
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationProvideCorrespondenceInformationArgs = {
  conversationId: Scalars['String']['input'];
  questionnaires: Array<CorrespondenceFilledQuestionnaireInput>;
  requestId: Scalars['String']['input'];
};


export type MutationRaiseHrKarkunNcrFromAuditFindingArgs = {
  auditId: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  findingId: Scalars['String']['input'];
  severity: Scalars['String']['input'];
};


export type MutationRaiseKarkunNcrFromSopFindingArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
};


export type MutationRaiseNcrFromAuditFindingArgs = {
  auditId: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  findingId: Scalars['String']['input'];
  severity: Scalars['String']['input'];
};


export type MutationRaiseNcrFromSopFindingArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
};


export type MutationRaiseSecurityIncidentFromDrillArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  drillId: Scalars['String']['input'];
  severity: Scalars['String']['input'];
  title: Scalars['String']['input'];
};


export type MutationRaiseSecurityIncidentFromInspectionFindingArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  findingId: Scalars['String']['input'];
  inspectionId: Scalars['String']['input'];
  severity: Scalars['String']['input'];
};


export type MutationReactivateHrDocumentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationReactivateHrKarkunDocumentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRecalculateStockLevelsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRecordAppraisalAcknowledgementArgs = {
  _id: Scalars['String']['input'];
  acknowledgedOn?: InputMaybe<Scalars['String']['input']>;
  employeeComments?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordAuditFindingArgs = {
  auditId: Scalars['String']['input'];
  findingId: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  result?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordCompetenceArgs = {
  achievedOn: Scalars['String']['input'];
  competencyId: Scalars['String']['input'];
  expiresOn?: InputMaybe<Scalars['String']['input']>;
  level: Scalars['Int']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordCorrespondenceCallerFollowUpArgs = {
  conversationId: Scalars['String']['input'];
  englishText?: InputMaybe<Scalars['String']['input']>;
  urduText?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordHrDocumentAcknowledgementsArgs = {
  acknowledgedOn?: InputMaybe<Scalars['String']['input']>;
  documentId: Scalars['String']['input'];
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationRecordHrDocumentReviewArgs = {
  _id: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  reviewedOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordHrKarkunAuditFindingArgs = {
  auditId: Scalars['String']['input'];
  findingId: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  result?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordHrKarkunCompetenceArgs = {
  achievedOn: Scalars['String']['input'];
  competencyId: Scalars['String']['input'];
  expiresOn?: InputMaybe<Scalars['String']['input']>;
  level: Scalars['Int']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordHrKarkunDocumentAcknowledgementsArgs = {
  acknowledgedOn?: InputMaybe<Scalars['String']['input']>;
  documentId: Scalars['String']['input'];
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationRecordHrKarkunDocumentReviewArgs = {
  _id: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  reviewedOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordHrLoanRepaymentArgs = {
  _id: Scalars['String']['input'];
  amount: Scalars['Float']['input'];
  date: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordLeaveConfirmationArgs = {
  _id: Scalars['String']['input'];
  confirmationRemarks?: InputMaybe<Scalars['String']['input']>;
  confirmedOn?: InputMaybe<Scalars['String']['input']>;
  confirmedWithPersonId: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationRecordSecurityInspectionFindingArgs = {
  findingId: Scalars['String']['input'];
  inspectionId: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  result?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRecordTrainingEffectivenessArgs = {
  _id: Scalars['String']['input'];
  evaluatedOn?: InputMaybe<Scalars['String']['input']>;
  personId: Scalars['String']['input'];
  rating: Scalars['Int']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRegenerateBonusRunArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationRegisterUserArgs = {
  displayName: Scalars['String']['input'];
  email: Scalars['String']['input'];
};


export type MutationRejectHrLoanArgs = {
  _id: Scalars['String']['input'];
  rejectionReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRejectHrLoanWriteOffArgs = {
  _id: Scalars['String']['input'];
  rejectionReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRejectLeaveRequestArgs = {
  _id: Scalars['String']['input'];
  rejectionReason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRejectPurchasingOrderArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationRejectPurchasingPettyCashReplenishmentArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationRejectPurchasingPettyCashVoucherArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationRejectPurchasingQuoteArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRejectPurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationRejoinEmployeeArgs = {
  benefits?: InputMaybe<Array<InputMaybe<BenefitLineInput>>>;
  jobId: Scalars['String']['input'];
  onProbation: Scalars['Boolean']['input'];
  personId: Scalars['String']['input'];
  probationEndDate?: InputMaybe<Scalars['String']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  salary: Scalars['Float']['input'];
  startDate: Scalars['String']['input'];
};


export type MutationRemoveAppraisalTemplateArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveAuditChecklistArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveBenefitTypeArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveBonusLineArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveBonusTypeArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCityArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCityMehfilArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCommitteeArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCommitteeMemberArgs = {
  committeeId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationRemoveCompetenceArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCompetencyArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCorrespondenceGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveCorrespondenceIssueCategoryArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCorrespondenceLibraryResponseArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCorrespondencePermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveCorrespondencePermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveCorrespondencePermissionUserArgs = {
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveCorrespondenceQuestionnaireArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveCorrespondenceRelationshipArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveDisciplinaryActionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveDutyArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveDutyLocationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveDutyShiftArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrDocumentAcknowledgementArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrEmployeeAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
};


export type MutationRemoveHrEmployeesGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveHrEmployeesPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveHrEmployeesPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveHrEmployeesPermissionUserArgs = {
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunAuditChecklistArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunCompetenceArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunCompetencyArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunDocumentAcknowledgementArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunInductionTemplateArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunNcrActionArgs = {
  actionId: Scalars['String']['input'];
  ncrId: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunTrainingAttendeeArgs = {
  _id: Scalars['String']['input'];
  personId: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunTrainingCourseArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunsGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunsPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunsPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveHrKarkunsPermissionUserArgs = {
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveInductionTemplateArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveIssuanceFormAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveIssuanceFormsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveItemCategoryArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveJobArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveLeaveAdjustmentArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveLeaveTypeArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveLocationArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveMehfilCoordinationGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveMehfilCoordinationPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveMehfilCoordinationPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveMehfilCoordinationPermissionUserArgs = {
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveMehfilCoordinationTeamMemberArgs = {
  personId: Scalars['String']['input'];
};


export type MutationRemoveMehfilCoordinationVisitLocationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveNcrActionArgs = {
  actionId: Scalars['String']['input'];
  ncrId: Scalars['String']['input'];
};


export type MutationRemoveOrgLocationFeatureUserArgs = {
  featureKey: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveOrgLocationObserverArgs = {
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationRemovePhysicalStoreAccessGroupArgs = {
  groupId: Scalars['String']['input'];
  permission: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemovePhysicalStoreAccessUserArgs = {
  permission: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemovePurchaseFormAttachmentArgs = {
  _id: Scalars['String']['input'];
  attachmentId: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemovePurchaseFormsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemovePurchasingCatalogItemArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemovePurchasingCatalogItemImageArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemovePurchasingGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemovePurchasingPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemovePurchasingPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemovePurchasingPermissionUserArgs = {
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemovePurchasingVendorArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityAreaArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityBoothArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityEventArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityEventDutyArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityEventKarkunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityEventLangarDishArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityEventLangarLocationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveSecurityIncidentActionArgs = {
  actionId: Scalars['String']['input'];
  incidentId: Scalars['String']['input'];
};


export type MutationRemoveSecurityIncidentCategoryArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityIncidentPersonArgs = {
  entryId: Scalars['String']['input'];
  incidentId: Scalars['String']['input'];
};


export type MutationRemoveSecurityInspectionChecklistArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveSecurityPermissionCommitteeArgs = {
  committeeId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveSecurityPermissionGroupArgs = {
  groupId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationRemoveSecurityPermissionUserArgs = {
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveSecurityServerProfileImageArgs = {
  imageId: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type MutationRemoveStockAdjustmentsArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveStockItemArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveStoreUserGroupMemberArgs = {
  groupId: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRemoveTeamArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveTeamCoordinatorArgs = {
  karkunId: Scalars['String']['input'];
  teamId: Scalars['String']['input'];
};


export type MutationRemoveTeamMemberArgs = {
  karkunId: Scalars['String']['input'];
  teamId: Scalars['String']['input'];
};


export type MutationRemoveTrainingAttendeeArgs = {
  _id: Scalars['String']['input'];
  personId: Scalars['String']['input'];
};


export type MutationRemoveTrainingCourseArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRemoveTrustedDeviceArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationRemoveVendorArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRemoveWorkspaceMonitoringProfilePhotoArgs = {
  committeeId: Scalars['String']['input'];
  photoId: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type MutationRenameFreeFormCityArgs = {
  existingSpelling: Scalars['String']['input'];
  newSpelling: Scalars['String']['input'];
};


export type MutationRenameFreeFormCountryArgs = {
  existingSpelling: Scalars['String']['input'];
  newSpelling: Scalars['String']['input'];
};


export type MutationReopenHrKarkunInductionItemArgs = {
  _id: Scalars['String']['input'];
  itemId: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationReopenHrKarkunSopFindingArgs = {
  _id: Scalars['String']['input'];
};


export type MutationReopenHrSopFindingArgs = {
  _id: Scalars['String']['input'];
};


export type MutationReopenInductionItemArgs = {
  _id: Scalars['String']['input'];
  itemId: Scalars['String']['input'];
};


export type MutationReopenMehfilCoordinationVisitArgs = {
  _id: Scalars['String']['input'];
};


export type MutationReopenPurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationReopenSecurityIncidentArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationReopenSecurityRiskArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationReopenStoreRequisitionArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationRequestCorrespondenceInformationArgs = {
  conversationId: Scalars['String']['input'];
  englishNote?: InputMaybe<Scalars['String']['input']>;
  questionnaireIds: Array<Scalars['String']['input']>;
  urduNote?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationRequestHrLoanArgs = {
  amount: Scalars['Float']['input'];
  installmentAmount?: InputMaybe<Scalars['Float']['input']>;
  loanType: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
  startMonth?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRequestHrLoanWriteOffArgs = {
  amount: Scalars['Float']['input'];
  loanId: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationRequestPurchasingPettyCashReplenishmentArgs = {
  countedCash?: InputMaybe<Scalars['Float']['input']>;
  fundId: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  voucherIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type MutationRerunCorrespondenceAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRerunHrAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRerunHrKarkunAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRerunSecurityAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRescheduleHrLoanArgs = {
  _id: Scalars['String']['input'];
  installmentAmount: Scalars['Float']['input'];
  startMonth: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationResetJobDefinitionScheduleArgs = {
  _id: Scalars['String']['input'];
};


export type MutationResetOrgLocationUserPasswordArgs = {
  locationId: Scalars['String']['input'];
  password: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationResetTwoFactorArgs = {
  userId: Scalars['String']['input'];
};


export type MutationResetUserPasswordArgs = {
  password: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationRestoreHrKarkunSopRuleArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationRestoreHrSopRuleArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationRestorePersonArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRetireHrKarkunSopRuleArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationRetireHrSopRuleArgs = {
  _id: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationRetryFailedJobArgs = {
  _id: Scalars['String']['input'];
};


export type MutationReturnAppraisalArgs = {
  _id: Scalars['String']['input'];
  returnReason: Scalars['String']['input'];
};


export type MutationReturnBaggageCardArgs = {
  _id: Scalars['String']['input'];
  returnedToCnicNumber?: InputMaybe<Scalars['String']['input']>;
  returnedToImageData?: InputMaybe<Scalars['String']['input']>;
  returnedToName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationReturnBonusRunArgs = {
  _id: Scalars['String']['input'];
  returnReason: Scalars['String']['input'];
};


export type MutationReturnHrDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  returnReason: Scalars['String']['input'];
};


export type MutationReturnHrKarkunDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  returnReason: Scalars['String']['input'];
};


export type MutationReturnParkingCardArgs = {
  _id: Scalars['String']['input'];
  returnedToCnicNumber?: InputMaybe<Scalars['String']['input']>;
  returnedToImageData?: InputMaybe<Scalars['String']['input']>;
  returnedToName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationReturnSecurityLostFoundItemArgs = {
  _id: Scalars['String']['input'];
  returnNote?: InputMaybe<Scalars['String']['input']>;
  returnedAt?: InputMaybe<Scalars['String']['input']>;
  returnedToCnic?: InputMaybe<Scalars['String']['input']>;
  returnedToName: Scalars['String']['input'];
  returnedToPhone?: InputMaybe<Scalars['String']['input']>;
};


export type MutationReviewAppraisalArgs = {
  _id: Scalars['String']['input'];
  reviewerComments?: InputMaybe<Scalars['String']['input']>;
};


export type MutationReviewHrDocumentContentArgs = {
  content: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
};


export type MutationReviewHrKarkunDocumentContentArgs = {
  content: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
};


export type MutationReviewSecurityRiskArgs = {
  _id: Scalars['String']['input'];
  nextReviewDate?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationRevokeUserTrustedDevicesArgs = {
  userId: Scalars['String']['input'];
};


export type MutationRunAuditAutoChecksArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRunHrKarkunAuditAutoChecksArgs = {
  _id: Scalars['String']['input'];
};


export type MutationRunScheduledJobNowArgs = {
  name: Scalars['String']['input'];
};


export type MutationSaveCorrespondenceQuestionnaireDraftArgs = {
  _id: Scalars['String']['input'];
  questions: Array<CorrespondenceQuestionInput>;
  revision: Scalars['Int']['input'];
};


export type MutationSaveHrDocumentRevisionContentArgs = {
  _id: Scalars['String']['input'];
  englishContent?: InputMaybe<Scalars['String']['input']>;
  inSync?: InputMaybe<Scalars['Boolean']['input']>;
  urduContent?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationSaveHrKarkunDocumentRevisionContentArgs = {
  _id: Scalars['String']['input'];
  englishContent?: InputMaybe<Scalars['String']['input']>;
  inSync?: InputMaybe<Scalars['Boolean']['input']>;
  urduContent?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationSelectPurchasingQuoteArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSetCommitteeMemberRoleArgs = {
  committeeId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
  role: Scalars['String']['input'];
};


export type MutationSetCorrespondenceRelationshipArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  personId: Scalars['String']['input'];
  relatedPersonId: Scalars['String']['input'];
  relationship: Scalars['String']['input'];
};


export type MutationSetDutyDayOverrideArgs = {
  absentKarkunIds?: InputMaybe<Array<Scalars['String']['input']>>;
  addedKarkunIds?: InputMaybe<Array<Scalars['String']['input']>>;
  date: Scalars['String']['input'];
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  shiftId: Scalars['String']['input'];
};


export type MutationSetDutyDetailArgs = {
  dutyDetail?: InputMaybe<Scalars['String']['input']>;
  ids: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationSetHrDocumentAssignmentsArgs = {
  documentId: Scalars['String']['input'];
  jobIds: Array<InputMaybe<Scalars['String']['input']>>;
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationSetHrEmployeeEmploymentInfoArgs = {
  _id: Scalars['String']['input'];
  bankAccountDetails?: InputMaybe<Scalars['String']['input']>;
  confirmationDate?: InputMaybe<Scalars['String']['input']>;
  employmentEndDate?: InputMaybe<Scalars['String']['input']>;
  employmentStartDate?: InputMaybe<Scalars['String']['input']>;
  probationEndDate?: InputMaybe<Scalars['String']['input']>;
  reportsToPersonId?: InputMaybe<Scalars['String']['input']>;
  workingDays?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type MutationSetHrEmployeeProfileImageArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
};


export type MutationSetHrKarkunDocumentAssignmentsArgs = {
  documentId: Scalars['String']['input'];
  dutyIds: Array<InputMaybe<Scalars['String']['input']>>;
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
  teamIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationSetHrKarkunDutyRequirementsArgs = {
  dutyId: Scalars['String']['input'];
  requirements: Array<InputMaybe<HrKarkunDutyRequirementInput>>;
};


export type MutationSetHrKarkunProfileImageArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
};


export type MutationSetJobDefinitionEnabledArgs = {
  _id: Scalars['String']['input'];
  enabled: Scalars['Boolean']['input'];
};


export type MutationSetJobRequirementsArgs = {
  jobId: Scalars['String']['input'];
  requirements: Array<InputMaybe<JobRequirementInput>>;
  responsibilities?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetMehfilCoordinationKarkunProfileImageArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
};


export type MutationSetMehfilCoordinationVisitActionItemStatusArgs = {
  _id: Scalars['String']['input'];
  status: Scalars['String']['input'];
};


export type MutationSetMehfilCoordinationVisitLocationNotesArgs = {
  _id: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  previousUpdatedAt?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetMehfilCoordinationVisitLocationStatusArgs = {
  _id: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
  status: Scalars['String']['input'];
};


export type MutationSetMehfilCoordinationVisitPersonMetArgs = {
  _id: Scalars['String']['input'];
  met?: InputMaybe<Scalars['Boolean']['input']>;
  personId: Scalars['String']['input'];
};


export type MutationSetOrgLocationUserLockedArgs = {
  locationId: Scalars['String']['input'];
  locked: Scalars['Boolean']['input'];
  userId: Scalars['String']['input'];
};


export type MutationSetPermissionsArgs = {
  permissions: Array<InputMaybe<Scalars['String']['input']>>;
  userId: Scalars['String']['input'];
};


export type MutationSetPurchasingCatalogItemActiveArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
};


export type MutationSetPurchasingCatalogItemImageArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
};


export type MutationSetPurchasingInvoiceDisputedArgs = {
  _id: Scalars['String']['input'];
  isDisputed: Scalars['Boolean']['input'];
};


export type MutationSetPurchasingPettyCashExpenseHeadActiveArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
};


export type MutationSetPurchasingPettyCashFundActiveArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
};


export type MutationSetPurchasingProjectStatusArgs = {
  _id: Scalars['String']['input'];
  status: Scalars['String']['input'];
};


export type MutationSetPurchasingRequisitionProjectArgs = {
  _id: Scalars['String']['input'];
  projectId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetPurchasingVendorActiveArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
};


export type MutationSetScheduledJobEnabledArgs = {
  _id: Scalars['String']['input'];
  enabled: Scalars['Boolean']['input'];
};


export type MutationSetSecurityServerAlertReviewArgs = {
  _id: Scalars['String']['input'];
  review?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetSecurityServerProfileDefaultImageArgs = {
  imageId: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type MutationSetSecurityVisitorImageArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
};


export type MutationSetStockItemImageArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationSetSuperAdminArgs = {
  isSuperAdmin: Scalars['Boolean']['input'];
  userId: Scalars['String']['input'];
};


export type MutationSetUserGroupPermissionsArgs = {
  _id: Scalars['String']['input'];
  permissions: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationStartHrAuditArgs = {
  _id: Scalars['String']['input'];
};


export type MutationStartHrKarkunAuditArgs = {
  _id: Scalars['String']['input'];
};


export type MutationStartHrKarkunInductionArgs = {
  personId: Scalars['String']['input'];
  startedOn?: InputMaybe<Scalars['String']['input']>;
  templateId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationStartHrKarkunNcrInvestigationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationStartInductionArgs = {
  personId: Scalars['String']['input'];
  startedOn?: InputMaybe<Scalars['String']['input']>;
  templateId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationStartNcrInvestigationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationStartSecurityIncidentInvestigationArgs = {
  _id: Scalars['String']['input'];
};


export type MutationStartSecurityInspectionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSubmitAppraisalArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSubmitBonusRunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSubmitHrDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  changeSummary?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSubmitHrKarkunDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  changeSummary?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSubmitPurchasingOrderArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSubmitPurchasingPettyCashVoucherArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSubmitPurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationSubmitStoreRequisitionArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationSyncOrgLocationObserversArgs = {
  locationId: Scalars['String']['input'];
};


export type MutationTestHrKarkunSopRuleArgs = {
  documentId: Scalars['String']['input'];
  values: HrKarkunSopRuleInput;
};


export type MutationTestHrSopRuleArgs = {
  documentId: Scalars['String']['input'];
  values: HrSopRuleInput;
};


export type MutationTranslateCorrespondenceTextArgs = {
  targetLanguage: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationTranslateHrKarkunTextArgs = {
  targetLanguage: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationTranslateHrTextArgs = {
  targetLanguage: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationTranslateSecurityTextArgs = {
  targetLanguage: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationUnmatchSecurityLostFoundItemArgs = {
  _id: Scalars['String']['input'];
};


export type MutationUpdateAdminFaceRecognitionSettingsArgs = {
  matchThreshold: Scalars['Float']['input'];
  minDetectionScore: Scalars['Float']['input'];
  minFacePixels: Scalars['Int']['input'];
  minFacePose: Scalars['Int']['input'];
  minMatchMargin: Scalars['Float']['input'];
  minSharpness: Scalars['Int']['input'];
};


export type MutationUpdateAdminPeopleRegistrationImageSettingsArgs = {
  minDetectionScore: Scalars['Float']['input'];
  minFacePixels: Scalars['Int']['input'];
  minFacePose: Scalars['Int']['input'];
  minSharpness: Scalars['Int']['input'];
};


export type MutationUpdateAdminPeopleSearchFaceSettingsArgs = {
  matchThreshold: Scalars['Float']['input'];
  minDetectionScore: Scalars['Float']['input'];
  minFacePixels: Scalars['Int']['input'];
  minFacePose: Scalars['Int']['input'];
  minMatchMargin: Scalars['Float']['input'];
  minSharpness: Scalars['Int']['input'];
};


export type MutationUpdateAppraisalArgs = {
  _id: Scalars['String']['input'];
  improvements?: InputMaybe<Scalars['String']['input']>;
  periodFrom: Scalars['String']['input'];
  periodTo: Scalars['String']['input'];
  ratings?: InputMaybe<Array<InputMaybe<AppraisalRatingInput>>>;
  recommendedCourseIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  reviewerPersonId?: InputMaybe<Scalars['String']['input']>;
  strengths?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateAppraisalTemplateArgs = {
  _id: Scalars['String']['input'];
  criteria: Array<InputMaybe<AppraisalCriterionInput>>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  ratingLabels?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  type: Scalars['String']['input'];
};


export type MutationUpdateAttachmentArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateAuditChecklistArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<AuditChecklistItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationUpdateBaggageCardArgs = {
  _id: Scalars['String']['input'];
  bagLocation?: InputMaybe<Scalars['String']['input']>;
  imageData?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateBenefitTypeArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  payment: Scalars['String']['input'];
};


export type MutationUpdateBonusLineArgs = {
  _id: Scalars['String']['input'];
  amount: Scalars['Float']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateBonusRunArgs = {
  _id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  paymentMode: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  salaryMonth?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateBonusTypeArgs = {
  _id: Scalars['String']['input'];
  defaultBasis: Scalars['String']['input'];
  defaultValue: Scalars['Float']['input'];
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateCityArgs = {
  _id: Scalars['String']['input'];
  country: Scalars['String']['input'];
  name: Scalars['String']['input'];
  peripheryOf?: InputMaybe<Scalars['String']['input']>;
  region?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateCityMehfilArgs = {
  _id: Scalars['String']['input'];
  address?: InputMaybe<Scalars['String']['input']>;
  cityId: Scalars['String']['input'];
  lcdAvailability?: InputMaybe<Scalars['Boolean']['input']>;
  mehfilStartYear?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  otherMehfilDetails?: InputMaybe<Scalars['String']['input']>;
  tabAvailability?: InputMaybe<Scalars['Boolean']['input']>;
  timingDetails?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateCommitteeArgs = {
  color?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateCompetenceArgs = {
  _id: Scalars['String']['input'];
  achievedOn: Scalars['String']['input'];
  expiresOn?: InputMaybe<Scalars['String']['input']>;
  level: Scalars['Int']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateCompetencyArgs = {
  _id: Scalars['String']['input'];
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  validityMonths?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationUpdateCorrespondenceIssueCategoryArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  ownIssueProfileId?: InputMaybe<Scalars['String']['input']>;
  personReportingProfileId?: InputMaybe<Scalars['String']['input']>;
  personWithIssueProfileId?: InputMaybe<Scalars['String']['input']>;
  questionnaireIds?: InputMaybe<Array<Scalars['String']['input']>>;
};


export type MutationUpdateCorrespondenceLibraryResponseArgs = {
  _id: Scalars['String']['input'];
  englishText?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  issueCategoryId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  urduText?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateCorrespondencePersonArgs = {
  _id: Scalars['String']['input'];
  city?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  landlineNumber?: InputMaybe<Scalars['String']['input']>;
  mobileNumber?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateCorrespondenceQuestionnaireArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateCorrespondenceUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateDisciplinaryActionArgs = {
  _id: Scalars['String']['input'];
  issuedOn?: InputMaybe<Scalars['String']['input']>;
  ncrId?: InputMaybe<Scalars['String']['input']>;
  reason: Scalars['String']['input'];
  type: Scalars['String']['input'];
};


export type MutationUpdateDutyArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  urduName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateDutyLocationArgs = {
  attendanceGeofenceMeters?: InputMaybe<Scalars['Int']['input']>;
  dutyId: Scalars['String']['input'];
  id: Scalars['String']['input'];
  latitude?: InputMaybe<Scalars['Float']['input']>;
  longitude?: InputMaybe<Scalars['Float']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateDutyShiftArgs = {
  _id: Scalars['String']['input'];
  dutyId: Scalars['String']['input'];
  endTime?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  startTime?: InputMaybe<Scalars['String']['input']>;
  urduName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrAiSettingsArgs = {
  values: HrAiSettingsInput;
};


export type MutationUpdateHrAuditArgs = {
  _id: Scalars['String']['input'];
  auditDate: Scalars['String']['input'];
  auditorPersonId?: InputMaybe<Scalars['String']['input']>;
  jobIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrDocumentArgs = {
  _id: Scalars['String']['input'];
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  documentNo: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  reviewIntervalMonths: Scalars['Int']['input'];
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  changeSummary?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrEmployeeArgs = {
  _id: Scalars['String']['input'];
  birthDate?: InputMaybe<Scalars['String']['input']>;
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cityLocationId?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  deathDate?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName?: InputMaybe<Scalars['String']['input']>;
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrEmployeesUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateHrEmploymentSettingsArgs = {
  defaultProbationMonths: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunArgs = {
  _id: Scalars['String']['input'];
  birthDate?: InputMaybe<Scalars['String']['input']>;
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cityLocationId?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  deathDate?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName?: InputMaybe<Scalars['String']['input']>;
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrKarkunAuditArgs = {
  _id: Scalars['String']['input'];
  auditDate: Scalars['String']['input'];
  auditorPersonId?: InputMaybe<Scalars['String']['input']>;
  dutyIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunAuditChecklistArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<HrKarkunAuditChecklistItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationUpdateHrKarkunCompetenceArgs = {
  _id: Scalars['String']['input'];
  achievedOn: Scalars['String']['input'];
  expiresOn?: InputMaybe<Scalars['String']['input']>;
  level: Scalars['Int']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrKarkunCompetencyArgs = {
  _id: Scalars['String']['input'];
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  validityMonths?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationUpdateHrKarkunDocumentArgs = {
  _id: Scalars['String']['input'];
  category: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  documentNo: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  reviewIntervalMonths: Scalars['Int']['input'];
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
  changeSummary?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrKarkunInductionTemplateArgs = {
  _id: Scalars['String']['input'];
  dutyIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<HrKarkunInductionTemplateItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationUpdateHrKarkunNcrArgs = {
  _id: Scalars['String']['input'];
  description: Scalars['String']['input'];
  dutyId?: InputMaybe<Scalars['String']['input']>;
  isRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  raisedOn?: InputMaybe<Scalars['String']['input']>;
  rootCause?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
  source: Scalars['String']['input'];
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunNcrActionArgs = {
  actionId: Scalars['String']['input'];
  description: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  ncrId: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateHrKarkunQmsSettingsArgs = {
  expiryWarningDays: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunSopRuleArgs = {
  _id: Scalars['String']['input'];
  values: HrKarkunSopRuleInput;
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunTrainingCourseArgs = {
  _id: Scalars['String']['input'];
  competencies: Array<InputMaybe<HrKarkunTrainingCourseCompetencyInput>>;
  deliveryType: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  durationHours?: InputMaybe<Scalars['Float']['input']>;
  isActive: Scalars['Boolean']['input'];
  title: Scalars['String']['input'];
};


export type MutationUpdateHrKarkunTrainingSessionArgs = {
  _id: Scalars['String']['input'];
  endsOn?: InputMaybe<Scalars['String']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  scheduledOn: Scalars['String']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
  trainerName?: InputMaybe<Scalars['String']['input']>;
  trainerPersonId?: InputMaybe<Scalars['String']['input']>;
  venue?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrKarkunsUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateHrLoanRequestArgs = {
  _id: Scalars['String']['input'];
  amount: Scalars['Float']['input'];
  installmentAmount?: InputMaybe<Scalars['Float']['input']>;
  loanType: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
  startMonth?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrLoanWriteOffArgs = {
  _id: Scalars['String']['input'];
  amount: Scalars['Float']['input'];
  reason: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateHrQmsSettingsArgs = {
  expiryWarningDays: Scalars['Int']['input'];
  trainingEffectivenessDays: Scalars['Int']['input'];
};


export type MutationUpdateHrSopRuleArgs = {
  _id: Scalars['String']['input'];
  values: HrSopRuleInput;
  version: Scalars['Int']['input'];
};


export type MutationUpdateInductionTemplateArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<InductionTemplateItemInput>>;
  jobIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name: Scalars['String']['input'];
};


export type MutationUpdateIssuanceFormArgs = {
  _id: Scalars['String']['input'];
  handedOverTo?: InputMaybe<Scalars['String']['input']>;
  issueDate: Scalars['String']['input'];
  issuedBy: Scalars['String']['input'];
  issuedTo: Scalars['String']['input'];
  items?: InputMaybe<Array<InputMaybe<ItemWithQuantityInput>>>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationUpdateItemCategoryArgs = {
  _id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationUpdateJobArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  endTime?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  startTime?: InputMaybe<Scalars['String']['input']>;
  urduName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateJobDefinitionScheduleArgs = {
  _id: Scalars['String']['input'];
  schedule: Scalars['String']['input'];
};


export type MutationUpdateLeaveTypeArgs = {
  _id: Scalars['String']['input'];
  allowCarryForward: Scalars['Boolean']['input'];
  annualEntitlementDays: Scalars['Float']['input'];
  isActive: Scalars['Boolean']['input'];
  isPaid: Scalars['Boolean']['input'];
  maxCarryForwardDays?: InputMaybe<Scalars['Float']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateLocationArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationUpdateMehfilCoordinationKarkunArgs = {
  _id: Scalars['String']['input'];
  birthDate?: InputMaybe<Scalars['String']['input']>;
  bloodGroup?: InputMaybe<Scalars['String']['input']>;
  cityLocationId: Scalars['String']['input'];
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  deathDate?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName?: InputMaybe<Scalars['String']['input']>;
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateMehfilCoordinationLocationArgs = {
  _id: Scalars['String']['input'];
  mehfilDetails?: InputMaybe<OrgLocationMehfilDetailsInput>;
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateMehfilCoordinationUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateMehfilCoordinationVisitArgs = {
  _id: Scalars['String']['input'];
  values: MehfilCoordinationVisitInput;
  version: Scalars['Int']['input'];
};


export type MutationUpdateMehfilCoordinationVisitActionItemArgs = {
  _id: Scalars['String']['input'];
  values: MehfilCoordinationVisitActionItemInput;
};


export type MutationUpdateMehfilCoordinationVisitLocationArgs = {
  _id: Scalars['String']['input'];
  values: MehfilCoordinationVisitLocationInput;
  version: Scalars['Int']['input'];
};


export type MutationUpdateMehfilDutyArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateNcrArgs = {
  _id: Scalars['String']['input'];
  description: Scalars['String']['input'];
  isRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  jobId?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  raisedOn?: InputMaybe<Scalars['String']['input']>;
  rootCause?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
  source: Scalars['String']['input'];
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateNcrActionArgs = {
  actionId: Scalars['String']['input'];
  description: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  ncrId: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateOrgLocationArgs = {
  _id: Scalars['String']['input'];
  mehfilDetails?: InputMaybe<OrgLocationMehfilDetailsInput>;
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateParkingCardArgs = {
  _id: Scalars['String']['input'];
  imageData: Scalars['String']['input'];
};


export type MutationUpdatePeopleTagArgs = {
  _id: Scalars['String']['input'];
  color: Scalars['String']['input'];
  moduleNames: Array<InputMaybe<Scalars['String']['input']>>;
  name: Scalars['String']['input'];
  textColor: Scalars['String']['input'];
};


export type MutationUpdatePhysicalStoreArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdatePurchaseFormArgs = {
  _id: Scalars['String']['input'];
  items?: InputMaybe<Array<InputMaybe<ItemWithQuantityAndPriceInput>>>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
  purchaseDate: Scalars['String']['input'];
  purchasedBy: Scalars['String']['input'];
  receivedBy: Scalars['String']['input'];
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdatePurchasingCatalogItemArgs = {
  _id: Scalars['String']['input'];
  category?: InputMaybe<Scalars['String']['input']>;
  company?: InputMaybe<Scalars['String']['input']>;
  defaultUnitPrice?: InputMaybe<Scalars['Float']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  unit: Scalars['String']['input'];
};


export type MutationUpdatePurchasingInvoiceArgs = {
  _id: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  vendorInvoiceNo: Scalars['String']['input'];
};


export type MutationUpdatePurchasingOrderArgs = {
  _id: Scalars['String']['input'];
  deliveryAddress?: InputMaybe<Scalars['String']['input']>;
  discount?: InputMaybe<Scalars['Float']['input']>;
  expectedDeliveryDate?: InputMaybe<Scalars['String']['input']>;
  lines: Array<PurchasingPricedLineInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  orderDate: Scalars['String']['input'];
  paymentTermsDays?: InputMaybe<Scalars['Int']['input']>;
  shipping?: InputMaybe<Scalars['Float']['input']>;
  vendorId: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdatePurchasingPettyCashExpenseHeadArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdatePurchasingPettyCashFundArgs = {
  _id: Scalars['String']['input'];
  custodianPersonId: Scalars['String']['input'];
  floatAmount: Scalars['Float']['input'];
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  perTransactionLimit?: InputMaybe<Scalars['Float']['input']>;
};


export type MutationUpdatePurchasingPettyCashVoucherArgs = {
  _id: Scalars['String']['input'];
  expenseHeadId: Scalars['String']['input'];
  lines: Array<PurchasingPettyCashVoucherLineInput>;
  payee?: InputMaybe<Scalars['String']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
  voucherDate: Scalars['String']['input'];
};


export type MutationUpdatePurchasingProjectArgs = {
  _id: Scalars['String']['input'];
  budget?: InputMaybe<Scalars['Float']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  endDate?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  startDate?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdatePurchasingQuoteArgs = {
  _id: Scalars['String']['input'];
  lines: Array<PurchasingPricedLineInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  quoteDate: Scalars['String']['input'];
  reference?: InputMaybe<Scalars['String']['input']>;
  requisitionId: Scalars['String']['input'];
  validUntil?: InputMaybe<Scalars['String']['input']>;
  vendorId: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdatePurchasingRequisitionArgs = {
  _id: Scalars['String']['input'];
  lines: Array<PurchasingRequisitionLineInput>;
  neededBy?: InputMaybe<Scalars['String']['input']>;
  projectId?: InputMaybe<Scalars['String']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  requestedBy?: InputMaybe<Scalars['String']['input']>;
  requestedFor?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdatePurchasingUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdatePurchasingVendorArgs = {
  _id: Scalars['String']['input'];
  address?: InputMaybe<Scalars['String']['input']>;
  bankAccountNumber?: InputMaybe<Scalars['String']['input']>;
  bankAccountTitle?: InputMaybe<Scalars['String']['input']>;
  bankName?: InputMaybe<Scalars['String']['input']>;
  contactPerson?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  paymentTermsDays?: InputMaybe<Scalars['Int']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  taxId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateSalaryArgs = {
  _id: Scalars['String']['input'];
  arrears?: InputMaybe<Scalars['Int']['input']>;
  benefits?: InputMaybe<Array<InputMaybe<BenefitLineInput>>>;
  loanDeductions?: InputMaybe<Array<InputMaybe<SalaryLoanDeductionInput>>>;
  otherDeduction?: InputMaybe<Scalars['Int']['input']>;
  salary?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationUpdateSecurityAreaArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityBoothArgs = {
  _id: Scalars['String']['input'];
  code: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityDrillArgs = {
  _id: Scalars['String']['input'];
  areaId?: InputMaybe<Scalars['String']['input']>;
  conductedAt: Scalars['String']['input'];
  coordinatorPersonId?: InputMaybe<Scalars['String']['input']>;
  drillType: Scalars['String']['input'];
  durationMinutes?: InputMaybe<Scalars['Int']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  observations?: InputMaybe<Scalars['String']['input']>;
  outcome: Scalars['String']['input'];
  participants?: InputMaybe<Scalars['Int']['input']>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityEventArgs = {
  _id: Scalars['String']['input'];
  eventDate?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityEventDutyArgs = {
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  urduName: Scalars['String']['input'];
};


export type MutationUpdateSecurityEventLangarDishArgs = {
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  urduName: Scalars['String']['input'];
};


export type MutationUpdateSecurityEventLangarLocationArgs = {
  id: Scalars['String']['input'];
  name: Scalars['String']['input'];
  urduName: Scalars['String']['input'];
};


export type MutationUpdateSecurityEventLessonsLearnedArgs = {
  eventId: Scalars['String']['input'];
  lessonsLearned?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateSecurityIncidentArgs = {
  _id: Scalars['String']['input'];
  areaId?: InputMaybe<Scalars['String']['input']>;
  boothId?: InputMaybe<Scalars['String']['input']>;
  categoryId: Scalars['String']['input'];
  description: Scalars['String']['input'];
  eventId?: InputMaybe<Scalars['String']['input']>;
  immediateActionTaken?: InputMaybe<Scalars['String']['input']>;
  isRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  locationText?: InputMaybe<Scalars['String']['input']>;
  occurredAt: Scalars['String']['input'];
  riskId?: InputMaybe<Scalars['String']['input']>;
  severity: Scalars['String']['input'];
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityIncidentActionArgs = {
  actionId: Scalars['String']['input'];
  description: Scalars['String']['input'];
  dueDate: Scalars['String']['input'];
  incidentId: Scalars['String']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  type: Scalars['String']['input'];
};


export type MutationUpdateSecurityIncidentCategoryArgs = {
  _id: Scalars['String']['input'];
  defaultSeverity: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  isActive: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityIncidentInvestigationArgs = {
  _id: Scalars['String']['input'];
  contributingFactors?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  findings?: InputMaybe<Scalars['String']['input']>;
  investigatorPersonId?: InputMaybe<Scalars['String']['input']>;
  rootCause?: InputMaybe<Scalars['String']['input']>;
  rootCauseCategory?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityIncidentPersonArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  entryId: Scalars['String']['input'];
  incidentId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  role: Scalars['String']['input'];
};


export type MutationUpdateSecurityInspectionArgs = {
  _id: Scalars['String']['input'];
  areaId?: InputMaybe<Scalars['String']['input']>;
  boothId?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  inspectionDate: Scalars['String']['input'];
  inspectorPersonId?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityInspectionChecklistArgs = {
  _id: Scalars['String']['input'];
  isActive: Scalars['Boolean']['input'];
  items: Array<InputMaybe<SecurityInspectionChecklistItemInput>>;
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityLostFoundItemArgs = {
  _id: Scalars['String']['input'];
  areaId?: InputMaybe<Scalars['String']['input']>;
  contactCnic?: InputMaybe<Scalars['String']['input']>;
  contactName?: InputMaybe<Scalars['String']['input']>;
  contactPhone?: InputMaybe<Scalars['String']['input']>;
  description: Scalars['String']['input'];
  eventId?: InputMaybe<Scalars['String']['input']>;
  locationText?: InputMaybe<Scalars['String']['input']>;
  occurredAt: Scalars['String']['input'];
  storedAt?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityQmsSettingsArgs = {
  drillIntervalDays: Scalars['Int']['input'];
  restrictionExpiryWarningDays: Scalars['Int']['input'];
};


export type MutationUpdateSecurityRestrictionArgs = {
  _id: Scalars['String']['input'];
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  effectiveFrom?: InputMaybe<Scalars['String']['input']>;
  effectiveTo?: InputMaybe<Scalars['String']['input']>;
  incidentIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  reason: Scalars['String']['input'];
  scope: Scalars['String']['input'];
  type: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityRiskArgs = {
  _id: Scalars['String']['input'];
  areaId?: InputMaybe<Scalars['String']['input']>;
  controls?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  description?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  impact: Scalars['Int']['input'];
  likelihood: Scalars['Int']['input'];
  ownerPersonId?: InputMaybe<Scalars['String']['input']>;
  residualImpact?: InputMaybe<Scalars['Int']['input']>;
  residualLikelihood?: InputMaybe<Scalars['Int']['input']>;
  reviewDate?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateSecurityServerChannelArgs = {
  _id: Scalars['String']['input'];
  connection: SecurityServerChannelConnectionInput;
  enabled: Scalars['Boolean']['input'];
  minFaceQuality?: InputMaybe<Scalars['Int']['input']>;
  minFaceSizePx?: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
  recognitionFps: Scalars['Float']['input'];
  similarityThreshold?: InputMaybe<Scalars['Float']['input']>;
};


export type MutationUpdateSecurityServerProfileArgs = {
  _id: Scalars['String']['input'];
  isTest: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateSecurityVisitorArgs = {
  _id: Scalars['String']['input'];
  birthDate?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  contactNumber1?: InputMaybe<Scalars['String']['input']>;
  contactNumber2?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  currentAddress?: InputMaybe<Scalars['String']['input']>;
  educationalQualification?: InputMaybe<Scalars['String']['input']>;
  ehadDate: Scalars['String']['input'];
  meansOfEarning?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  parentName: Scalars['String']['input'];
  permanentAddress?: InputMaybe<Scalars['String']['input']>;
  referenceName: Scalars['String']['input'];
  tagIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type MutationUpdateSecurityVisitorNotesArgs = {
  _id: Scalars['String']['input'];
  criminalRecord?: InputMaybe<Scalars['String']['input']>;
  otherNotes?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateStockAdjustmentArgs = {
  _id: Scalars['String']['input'];
  adjustedBy: Scalars['String']['input'];
  adjustmentDate: Scalars['String']['input'];
  adjustmentReason?: InputMaybe<Scalars['String']['input']>;
  isInflow: Scalars['Boolean']['input'];
  physicalStoreId: Scalars['String']['input'];
  quantity: Scalars['Float']['input'];
};


export type MutationUpdateStockItemArgs = {
  _id: Scalars['String']['input'];
  categoryId: Scalars['String']['input'];
  company?: InputMaybe<Scalars['String']['input']>;
  details?: InputMaybe<Scalars['String']['input']>;
  minStockLevel?: InputMaybe<Scalars['Float']['input']>;
  name: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
  unitOfMeasurement: Scalars['String']['input'];
};


export type MutationUpdateStoreRequisitionArgs = {
  _id: Scalars['String']['input'];
  lines: Array<PurchasingRequisitionLineInput>;
  neededBy?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
  purpose?: InputMaybe<Scalars['String']['input']>;
  requestedBy?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  version: Scalars['Int']['input'];
};


export type MutationUpdateStoreUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationUpdateTeamArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  dutyId: Scalars['String']['input'];
  id: Scalars['String']['input'];
  locationId?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  shiftId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateTeamMemberDaysArgs = {
  daysOfWeek: Array<Scalars['String']['input']>;
  karkunId: Scalars['String']['input'];
  teamId: Scalars['String']['input'];
};


export type MutationUpdateTrainingCourseArgs = {
  _id: Scalars['String']['input'];
  competencies: Array<InputMaybe<TrainingCourseCompetencyInput>>;
  deliveryType: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  durationHours?: InputMaybe<Scalars['Float']['input']>;
  isActive: Scalars['Boolean']['input'];
  title: Scalars['String']['input'];
};


export type MutationUpdateTrainingSessionArgs = {
  _id: Scalars['String']['input'];
  endsOn?: InputMaybe<Scalars['String']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
  scheduledOn: Scalars['String']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
  trainerName?: InputMaybe<Scalars['String']['input']>;
  trainerPersonId?: InputMaybe<Scalars['String']['input']>;
  venue?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationUpdateUserArgs = {
  appEnvironment?: InputMaybe<Scalars['String']['input']>;
  displayName?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  locked?: InputMaybe<Scalars['Boolean']['input']>;
  userId: Scalars['String']['input'];
  userName?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateUserGroupArgs = {
  _id: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  moduleName?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateVendorArgs = {
  _id: Scalars['String']['input'];
  address?: InputMaybe<Scalars['String']['input']>;
  contactNumber?: InputMaybe<Scalars['String']['input']>;
  contactPerson?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type MutationUpdateVisitorStayArgs = {
  _id: Scalars['String']['input'];
  dutyId?: InputMaybe<Scalars['String']['input']>;
  fromDate: Scalars['String']['input'];
  shiftId?: InputMaybe<Scalars['String']['input']>;
  stayAllowedBy?: InputMaybe<Scalars['String']['input']>;
  stayReason?: InputMaybe<Scalars['String']['input']>;
  toDate: Scalars['String']['input'];
};


export type MutationUpdateWorkspaceMonitoringProfileArgs = {
  committeeId: Scalars['String']['input'];
  isTest: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type MutationVerifyCompetenceArgs = {
  _id: Scalars['String']['input'];
};


export type MutationVerifyHrKarkunCompetenceArgs = {
  _id: Scalars['String']['input'];
};


export type MutationVerifyHrKarkunNcrArgs = {
  _id: Scalars['String']['input'];
  effective: Scalars['Boolean']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  verifiedOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationVerifyNcrArgs = {
  _id: Scalars['String']['input'];
  effective: Scalars['Boolean']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  verifiedOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationVerifySecurityIncidentArgs = {
  _id: Scalars['String']['input'];
  effective: Scalars['Boolean']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  verifiedOn?: InputMaybe<Scalars['String']['input']>;
};


export type MutationVerifyStockItemLevelArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type MutationVoidPurchasingInvoiceArgs = {
  _id: Scalars['String']['input'];
};


export type MutationVoidPurchasingPaymentArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationVoidPurchasingPettyCashVoucherArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationVoidPurchasingReceiptArgs = {
  _id: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationVoidStoreReceiptArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationWithdrawBonusRunArgs = {
  _id: Scalars['String']['input'];
};


export type MutationWithdrawHrDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationWithdrawHrKarkunDocumentRevisionArgs = {
  _id: Scalars['String']['input'];
};


export type MutationWithdrawMyLeaveRequestArgs = {
  _id: Scalars['String']['input'];
};


export type MutationWorkspaceAbortDocumentUploadArgs = {
  committeeId: Scalars['String']['input'];
  uploadId: Scalars['String']['input'];
};


export type MutationWorkspaceAbortMeetingAttachmentUploadArgs = {
  committeeId: Scalars['String']['input'];
  uploadId: Scalars['String']['input'];
};


export type MutationWorkspaceAddCommitteeMemberArgs = {
  committeeId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
  role?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceAddMeetingAgendaItemArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceMeetingAgendaItemInput;
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceAddMehfilPermissionUserArgs = {
  featureKey: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
};


export type MutationWorkspaceAddProjectParticipantsArgs = {
  committeeId: Scalars['String']['input'];
  personIds: Array<InputMaybe<Scalars['String']['input']>>;
  projectId: Scalars['String']['input'];
};


export type MutationWorkspaceAddTaskCommentArgs = {
  committeeId: Scalars['String']['input'];
  taskId: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationWorkspaceCancelMeetingArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceCancelPollArgs = {
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceCastPollVoteArgs = {
  answers: Array<InputMaybe<WorkspacePollAnswerInput>>;
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type MutationWorkspaceCheckInDocumentArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
};


export type MutationWorkspaceCheckOutDocumentArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  durationMinutes: Scalars['Int']['input'];
  note?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceClosePollArgs = {
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type MutationWorkspaceCompleteDocumentUploadArgs = {
  committeeId: Scalars['String']['input'];
  uploadId: Scalars['String']['input'];
};


export type MutationWorkspaceCompleteMeetingArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceCompleteMeetingAttachmentUploadArgs = {
  committeeId: Scalars['String']['input'];
  uploadId: Scalars['String']['input'];
};


export type MutationWorkspaceCreateDocumentFolderArgs = {
  committeeId: Scalars['String']['input'];
  name: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceCreateDocumentUploadArgs = {
  comment?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  documentId?: InputMaybe<Scalars['String']['input']>;
  fileName: Scalars['String']['input'];
  folderId?: InputMaybe<Scalars['String']['input']>;
  mimeType?: InputMaybe<Scalars['String']['input']>;
  size: Scalars['Float']['input'];
};


export type MutationWorkspaceCreateMeetingArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceMeetingInput;
  participantIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type MutationWorkspaceCreateMeetingActionItemArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceMeetingActionItemInput;
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceCreateMeetingAttachmentUploadArgs = {
  committeeId: Scalars['String']['input'];
  fileName: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
  mimeType?: InputMaybe<Scalars['String']['input']>;
  size: Scalars['Float']['input'];
};


export type MutationWorkspaceCreatePollArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspacePollInput;
};


export type MutationWorkspaceCreateProjectArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceProjectInput;
};


export type MutationWorkspaceCreateTaskArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceTaskInput;
};


export type MutationWorkspaceDaAddDutiesArgs = {
  locationId: Scalars['String']['input'];
  mehfilDutyIds: Array<Scalars['String']['input']>;
};


export type MutationWorkspaceDaAddDutyMemberArgs = {
  canMarkOwnAttendance?: InputMaybe<Scalars['Boolean']['input']>;
  daysOfWeek?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dutyId: Scalars['String']['input'];
  isCoordinator?: InputMaybe<Scalars['Boolean']['input']>;
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationWorkspaceDaRemoveDutyArgs = {
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationWorkspaceDaRemoveDutyMemberArgs = {
  dutyId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationWorkspaceDaSetAttendanceArgs = {
  date: Scalars['String']['input'];
  dutyId: Scalars['String']['input'];
  geo?: InputMaybe<DaGeoLocationInput>;
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  source?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceDaSetDayOverrideArgs = {
  absentKarkunIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  addedKarkunIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  date: Scalars['String']['input'];
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationWorkspaceDaUpdateDutyArgs = {
  dutyId: Scalars['String']['input'];
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  locationId: Scalars['String']['input'];
};


export type MutationWorkspaceDaUpdateDutyMemberArgs = {
  canMarkOwnAttendance?: InputMaybe<Scalars['Boolean']['input']>;
  daysOfWeek?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dutyId: Scalars['String']['input'];
  isCoordinator?: InputMaybe<Scalars['Boolean']['input']>;
  karkunId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteDiscussionMessageArgs = {
  committeeId: Scalars['String']['input'];
  messageId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteDocumentVersionArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  versionId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteMeetingArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteMeetingActionItemArgs = {
  actionItemId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteMeetingAttachmentArgs = {
  attachmentId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
};


export type MutationWorkspaceDeletePollArgs = {
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteProjectArgs = {
  committeeId: Scalars['String']['input'];
  deleteTasks?: InputMaybe<Scalars['Boolean']['input']>;
  projectId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteTaskArgs = {
  committeeId: Scalars['String']['input'];
  taskId: Scalars['String']['input'];
};


export type MutationWorkspaceDeleteTaskCommentArgs = {
  commentId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
};


export type MutationWorkspaceDocumentDownloadUrlArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  inline?: InputMaybe<Scalars['Boolean']['input']>;
  versionId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceEditDiscussionMessageArgs = {
  committeeId: Scalars['String']['input'];
  messageId: Scalars['String']['input'];
  text: Scalars['String']['input'];
};


export type MutationWorkspaceEmptyDocumentTrashArgs = {
  committeeId: Scalars['String']['input'];
};


export type MutationWorkspaceForceUnlockDocumentArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
};


export type MutationWorkspaceJoinDiscussionVideoCallArgs = {
  committeeId: Scalars['String']['input'];
};


export type MutationWorkspaceJoinMeetingVideoCallArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceMarkDiscussionReadArgs = {
  committeeId: Scalars['String']['input'];
  upTo: Scalars['String']['input'];
};


export type MutationWorkspaceMarkMeetingAttendanceArgs = {
  committeeId: Scalars['String']['input'];
  entries: Array<InputMaybe<WorkspaceMeetingAttendanceInput>>;
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceMeetingAttachmentDownloadUrlArgs = {
  attachmentId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
  inline?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationWorkspaceMoveDocumentArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  folderId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceMoveDocumentFolderArgs = {
  committeeId: Scalars['String']['input'];
  folderId: Scalars['String']['input'];
  parentId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceOpenPollArgs = {
  closesAt?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type MutationWorkspacePurgeDocumentTrashItemArgs = {
  committeeId: Scalars['String']['input'];
  itemId: Scalars['String']['input'];
};


export type MutationWorkspaceReactToDiscussionMessageArgs = {
  committeeId: Scalars['String']['input'];
  emoji: Scalars['String']['input'];
  messageId: Scalars['String']['input'];
  shouldReact: Scalars['Boolean']['input'];
};


export type MutationWorkspaceRemoveCommitteeMemberArgs = {
  committeeId: Scalars['String']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationWorkspaceRemoveMeetingAgendaItemArgs = {
  agendaItemId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceRemoveMehfilPermissionUserArgs = {
  featureKey: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  permissionKey: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};


export type MutationWorkspaceRemoveProjectParticipantArgs = {
  committeeId: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  projectId: Scalars['String']['input'];
  unassignTasks?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationWorkspaceRenameDocumentFolderArgs = {
  committeeId: Scalars['String']['input'];
  folderId: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationWorkspaceReopenMeetingArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceReopenPollArgs = {
  closesAt: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type MutationWorkspaceReorderMeetingAgendaArgs = {
  agendaItemIds: Array<InputMaybe<Scalars['String']['input']>>;
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceRespondToMeetingArgs = {
  comment?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
  participantId?: InputMaybe<Scalars['String']['input']>;
  status: Scalars['String']['input'];
};


export type MutationWorkspaceRestoreDocumentTrashItemArgs = {
  committeeId: Scalars['String']['input'];
  itemId: Scalars['String']['input'];
  newName?: InputMaybe<Scalars['String']['input']>;
  toRoot?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationWorkspaceRestoreDocumentVersionArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
  versionId: Scalars['String']['input'];
};


export type MutationWorkspaceSendDiscussionMessageArgs = {
  committeeId: Scalars['String']['input'];
  text: Scalars['String']['input'];
  threadId?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceSetCommitteeMemberCoordinatorArgs = {
  committeeId: Scalars['String']['input'];
  isCoordinator: Scalars['Boolean']['input'];
  karkunId: Scalars['String']['input'];
};


export type MutationWorkspaceSetDiscussionMessagePinnedArgs = {
  committeeId: Scalars['String']['input'];
  messageId: Scalars['String']['input'];
  pinned: Scalars['Boolean']['input'];
};


export type MutationWorkspaceSetDiscussionMessageStarredArgs = {
  committeeId: Scalars['String']['input'];
  messageId: Scalars['String']['input'];
  starred: Scalars['Boolean']['input'];
};


export type MutationWorkspaceSetMeetingActionItemStatusArgs = {
  actionItemId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
  status: Scalars['String']['input'];
};


export type MutationWorkspaceSetMeetingMinutesArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
};


export type MutationWorkspaceSetMeetingParticipantRoleArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
  participantId: Scalars['String']['input'];
  role: Scalars['String']['input'];
};


export type MutationWorkspaceSetMeetingParticipantsArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
  participantIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type MutationWorkspaceSetProjectStatusArgs = {
  committeeId: Scalars['String']['input'];
  force?: InputMaybe<Scalars['Boolean']['input']>;
  projectId: Scalars['String']['input'];
  status: Scalars['String']['input'];
};


export type MutationWorkspaceSetTaskProgressArgs = {
  committeeId: Scalars['String']['input'];
  progress: Scalars['Int']['input'];
  taskId: Scalars['String']['input'];
};


export type MutationWorkspaceSetTaskStatusArgs = {
  committeeId: Scalars['String']['input'];
  status: Scalars['String']['input'];
  taskId: Scalars['String']['input'];
};


export type MutationWorkspaceTrashDocumentArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
};


export type MutationWorkspaceTrashDocumentFolderArgs = {
  committeeId: Scalars['String']['input'];
  folderId: Scalars['String']['input'];
};


export type MutationWorkspaceUpdateDocumentArgs = {
  committeeId: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  documentId: Scalars['String']['input'];
  name: Scalars['String']['input'];
  tags?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type MutationWorkspaceUpdateMeetingArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceMeetingInput;
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceUpdateMeetingActionItemArgs = {
  actionItemId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
  input: WorkspaceMeetingActionItemInput;
};


export type MutationWorkspaceUpdateMeetingAgendaItemArgs = {
  agendaItemId: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
  input: WorkspaceMeetingAgendaItemInput;
  meetingId: Scalars['String']['input'];
};


export type MutationWorkspaceUpdateMehfilDetailsArgs = {
  locationId: Scalars['String']['input'];
  mehfilDetails: OrgLocationMehfilDetailsInput;
};


export type MutationWorkspaceUpdatePollArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspacePollInput;
  pollId: Scalars['String']['input'];
};


export type MutationWorkspaceUpdateProjectArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceProjectInput;
  projectId: Scalars['String']['input'];
};


export type MutationWorkspaceUpdateTaskArgs = {
  committeeId: Scalars['String']['input'];
  input: WorkspaceTaskInput;
  taskId: Scalars['String']['input'];
};


export type MutationWorkspaceWithdrawPollVoteArgs = {
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};

export type MyAppraisalRatingType = {
  __typename?: 'MyAppraisalRatingType';
  comments?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  rating?: Maybe<Scalars['Int']['output']>;
  ratingLabel?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  weight?: Maybe<Scalars['Float']['output']>;
};

export type MyAppraisalType = {
  __typename?: 'MyAppraisalType';
  _id?: Maybe<Scalars['String']['output']>;
  ackMethod?: Maybe<Scalars['String']['output']>;
  acknowledgedAt?: Maybe<Scalars['String']['output']>;
  employeeComments?: Maybe<Scalars['String']['output']>;
  improvements?: Maybe<Scalars['String']['output']>;
  overallRating?: Maybe<Scalars['Float']['output']>;
  periodFrom?: Maybe<Scalars['String']['output']>;
  periodTo?: Maybe<Scalars['String']['output']>;
  ratings?: Maybe<Array<Maybe<MyAppraisalRatingType>>>;
  reviewedAt?: Maybe<Scalars['String']['output']>;
  reviewerComments?: Maybe<Scalars['String']['output']>;
  reviewerName?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  strengths?: Maybe<Scalars['String']['output']>;
  templateName?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type MyAttendanceDayType = {
  __typename?: 'MyAttendanceDayType';
  attendance?: Maybe<Scalars['String']['output']>;
  checkInAt?: Maybe<Scalars['String']['output']>;
  date?: Maybe<Scalars['String']['output']>;
  dayOfWeek?: Maybe<Scalars['String']['output']>;
  jobEndTime?: Maybe<Scalars['String']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
  jobStartTime?: Maybe<Scalars['String']['output']>;
  leave?: Maybe<Scalars['String']['output']>;
  locked?: Maybe<Scalars['Boolean']['output']>;
  onRoster?: Maybe<Scalars['Boolean']['output']>;
};

export type MyBenefitLineType = {
  __typename?: 'MyBenefitLineType';
  amount?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  paidSeparately?: Maybe<Scalars['Boolean']['output']>;
};

export type MyCompetenceType = {
  __typename?: 'MyCompetenceType';
  achievedOn?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  competencyId?: Maybe<Scalars['String']['output']>;
  competencyName?: Maybe<Scalars['String']['output']>;
  expiresOn?: Maybe<Scalars['String']['output']>;
  isMandatory?: Maybe<Scalars['Boolean']['output']>;
  isRequired?: Maybe<Scalars['Boolean']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  requiredLevel?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type MyEmploymentDetailsType = {
  __typename?: 'MyEmploymentDetailsType';
  confirmationDate?: Maybe<Scalars['String']['output']>;
  employmentStartDate?: Maybe<Scalars['String']['output']>;
  employmentStatus?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  jobEndTime?: Maybe<Scalars['String']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
  jobStartTime?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  probationEndDate?: Maybe<Scalars['String']['output']>;
  reportsToName?: Maybe<Scalars['String']['output']>;
  workingDays?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type MyEmploymentEventType = {
  __typename?: 'MyEmploymentEventType';
  _id?: Maybe<Scalars['String']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  eventType?: Maybe<Scalars['String']['output']>;
  exitReason?: Maybe<Scalars['String']['output']>;
  fromJobName?: Maybe<Scalars['String']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
};

export type MyHrDocumentType = {
  __typename?: 'MyHrDocumentType';
  acknowledgedAt?: Maybe<Scalars['String']['output']>;
  acknowledgedMethod?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  changeSummary?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  documentNo?: Maybe<Scalars['String']['output']>;
  effectiveDate?: Maybe<Scalars['String']['output']>;
  englishContent?: Maybe<Scalars['String']['output']>;
  revisionNo?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  urduContent?: Maybe<Scalars['String']['output']>;
};

export type MyLeaveAdjustmentType = {
  __typename?: 'MyLeaveAdjustmentType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  days?: Maybe<Scalars['Float']['output']>;
  leaveTypeName?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  year?: Maybe<Scalars['Int']['output']>;
};

export type MyLeaveRequestType = {
  __typename?: 'MyLeaveRequestType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedByName?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledByName?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  days?: Maybe<Scalars['Float']['output']>;
  fromDate?: Maybe<Scalars['String']['output']>;
  halfDay?: Maybe<Scalars['Boolean']['output']>;
  leaveTypeName?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedByName?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  toDate?: Maybe<Scalars['String']['output']>;
};

export type MyLeaveType = {
  __typename?: 'MyLeaveType';
  adjustments?: Maybe<Array<Maybe<MyLeaveAdjustmentType>>>;
  balances?: Maybe<Array<Maybe<LeaveBalanceType>>>;
  requests?: Maybe<Array<Maybe<MyLeaveRequestType>>>;
  year?: Maybe<Scalars['Int']['output']>;
};

export type MyLoanType = {
  __typename?: 'MyLoanType';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  disbursedOn?: Maybe<Scalars['String']['output']>;
  installmentAmount?: Maybe<Scalars['Float']['output']>;
  loanType?: Maybe<Scalars['String']['output']>;
  outstanding?: Maybe<Scalars['Float']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  settledOn?: Maybe<Scalars['String']['output']>;
  startMonth?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type MyMehfilDetailsLocationType = {
  __typename?: 'MyMehfilDetailsLocationType';
  hasWorkspace: Scalars['Boolean']['output'];
  locationId: Scalars['String']['output'];
  name: Scalars['String']['output'];
  parentId?: Maybe<Scalars['String']['output']>;
  permissions: Array<Scalars['String']['output']>;
  type: Scalars['String']['output'];
};

export type MyMehfilKarkunsLocationType = {
  __typename?: 'MyMehfilKarkunsLocationType';
  hasWorkspace: Scalars['Boolean']['output'];
  locationId: Scalars['String']['output'];
  name: Scalars['String']['output'];
  parentId?: Maybe<Scalars['String']['output']>;
  permissions: Array<Scalars['String']['output']>;
  type: Scalars['String']['output'];
};

export type MyMehfilPermissionsLocationType = {
  __typename?: 'MyMehfilPermissionsLocationType';
  hasWorkspace: Scalars['Boolean']['output'];
  locationId: Scalars['String']['output'];
  name: Scalars['String']['output'];
  parentId?: Maybe<Scalars['String']['output']>;
  permissions: Array<Scalars['String']['output']>;
  type: Scalars['String']['output'];
};

export type MyPayLineType = {
  __typename?: 'MyPayLineType';
  amount?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type MyPayType = {
  __typename?: 'MyPayType';
  currentBenefits?: Maybe<Array<Maybe<MyBenefitLineType>>>;
  currentSalary?: Maybe<Scalars['Float']['output']>;
  loanOutstanding?: Maybe<Scalars['Float']['output']>;
  loans?: Maybe<Array<Maybe<MyLoanType>>>;
  salaries?: Maybe<Array<Maybe<MySalaryType>>>;
  year?: Maybe<Scalars['Int']['output']>;
};

export type MySalaryType = {
  __typename?: 'MySalaryType';
  _id?: Maybe<Scalars['String']['output']>;
  arrears?: Maybe<Scalars['Float']['output']>;
  benefits?: Maybe<Array<Maybe<MyBenefitLineType>>>;
  bonuses?: Maybe<Array<Maybe<MyPayLineType>>>;
  closingLoan?: Maybe<Scalars['Float']['output']>;
  isCurrentMonth?: Maybe<Scalars['Boolean']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
  loanDeduction?: Maybe<Scalars['Float']['output']>;
  month?: Maybe<Scalars['String']['output']>;
  netPayment?: Maybe<Scalars['Float']['output']>;
  newLoan?: Maybe<Scalars['Float']['output']>;
  openingLoan?: Maybe<Scalars['Float']['output']>;
  otherDeduction?: Maybe<Scalars['Float']['output']>;
  salary?: Maybe<Scalars['Float']['output']>;
};

export type MyTrainingSessionType = {
  __typename?: 'MyTrainingSessionType';
  _id?: Maybe<Scalars['String']['output']>;
  attendance?: Maybe<Scalars['String']['output']>;
  courseTitle?: Maybe<Scalars['String']['output']>;
  endsOn?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  scheduledOn?: Maybe<Scalars['String']['output']>;
  score?: Maybe<Scalars['Float']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  trainerName?: Maybe<Scalars['String']['output']>;
  venue?: Maybe<Scalars['String']['output']>;
};

export type NcrActionType = {
  __typename?: 'NcrActionType';
  _id?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  completedOn?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  isOverdue?: Maybe<Scalars['Boolean']['output']>;
  owner?: Maybe<HrEmployeeType>;
  ownerPersonId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
};

export type NcrType = {
  __typename?: 'NcrType';
  _id?: Maybe<Scalars['String']['output']>;
  actions?: Maybe<Array<Maybe<NcrActionType>>>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  isRestricted?: Maybe<Scalars['Boolean']['output']>;
  job?: Maybe<JobType>;
  jobId?: Maybe<Scalars['String']['output']>;
  ncrNo?: Maybe<Scalars['String']['output']>;
  overdueActionCount?: Maybe<Scalars['Int']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  raisedOn?: Maybe<Scalars['String']['output']>;
  rootCause?: Maybe<Scalars['String']['output']>;
  severity?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  sourceRefId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  verifications?: Maybe<Array<Maybe<NcrVerificationType>>>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type NcrVerificationType = {
  __typename?: 'NcrVerificationType';
  effective?: Maybe<Scalars['Boolean']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  verifiedBy?: Maybe<Scalars['String']['output']>;
  verifiedOn?: Maybe<Scalars['String']['output']>;
};

export type NotificationCountType = {
  __typename?: 'NotificationCountType';
  committeeId?: Maybe<Scalars['String']['output']>;
  module?: Maybe<Scalars['String']['output']>;
  unreadCount?: Maybe<Scalars['Int']['output']>;
};

export type NotificationType = {
  __typename?: 'NotificationType';
  _id?: Maybe<Scalars['String']['output']>;
  actorUserId?: Maybe<Scalars['String']['output']>;
  committeeId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  data?: Maybe<Scalars['String']['output']>;
  entityId?: Maybe<Scalars['String']['output']>;
  entityType?: Maybe<Scalars['String']['output']>;
  eventDetails?: Maybe<Scalars['String']['output']>;
  eventType?: Maybe<Scalars['String']['output']>;
  isRead?: Maybe<Scalars['Boolean']['output']>;
  module?: Maybe<Scalars['String']['output']>;
  recipientUserId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type OrgLocationFeaturePermissionType = {
  __typename?: 'OrgLocationFeaturePermissionType';
  description: Scalars['String']['output'];
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users: Array<Maybe<OrgLocationFeaturePermissionUserType>>;
};

export type OrgLocationFeaturePermissionUserType = {
  __typename?: 'OrgLocationFeaturePermissionUserType';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type OrgLocationFeaturePermissionsType = {
  __typename?: 'OrgLocationFeaturePermissionsType';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions: Array<Maybe<OrgLocationFeaturePermissionType>>;
};

export type OrgLocationMehfilDetailsInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  attendanceGeofenceMeters?: InputMaybe<Scalars['Int']['input']>;
  latitude?: InputMaybe<Scalars['Float']['input']>;
  lcdAvailability?: InputMaybe<Scalars['Boolean']['input']>;
  longitude?: InputMaybe<Scalars['Float']['input']>;
  mehfilStartYear?: InputMaybe<Scalars['String']['input']>;
  otherMehfilDetails?: InputMaybe<Scalars['String']['input']>;
  tabAvailability?: InputMaybe<Scalars['Boolean']['input']>;
  timingDetails?: InputMaybe<Scalars['String']['input']>;
};

export type OrgLocationMehfilDetailsType = {
  __typename?: 'OrgLocationMehfilDetailsType';
  address?: Maybe<Scalars['String']['output']>;
  attendanceGeofenceMeters?: Maybe<Scalars['Int']['output']>;
  latitude?: Maybe<Scalars['Float']['output']>;
  lcdAvailability?: Maybe<Scalars['Boolean']['output']>;
  longitude?: Maybe<Scalars['Float']['output']>;
  mehfilStartYear?: Maybe<Scalars['String']['output']>;
  otherMehfilDetails?: Maybe<Scalars['String']['output']>;
  tabAvailability?: Maybe<Scalars['Boolean']['output']>;
  timingDetails?: Maybe<Scalars['String']['output']>;
};

export type OrgLocationObserverStatType = {
  __typename?: 'OrgLocationObserverStatType';
  karkunId?: Maybe<Scalars['String']['output']>;
  observedCommitteeCount?: Maybe<Scalars['Int']['output']>;
  observedCommitteeIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type OrgLocationType = {
  __typename?: 'OrgLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  allParentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  committees?: Maybe<Array<Maybe<CommitteeBasicType>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  mehfilDetails?: Maybe<OrgLocationMehfilDetailsType>;
  name?: Maybe<Scalars['String']['output']>;
  observerKarkunIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  observerStats?: Maybe<Array<Maybe<OrgLocationObserverStatType>>>;
  observers?: Maybe<Array<Maybe<PersonType>>>;
  parent?: Maybe<OrgLocationType>;
  parentId?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PagedAuditLogType = {
  __typename?: 'PagedAuditLogType';
  data?: Maybe<Array<Maybe<AuditLogType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedBonusRunType = {
  __typename?: 'PagedBonusRunType';
  data?: Maybe<Array<Maybe<BonusRunType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedCityType = {
  __typename?: 'PagedCityType';
  data?: Maybe<Array<Maybe<CityType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedCorrespondenceConversationType = {
  __typename?: 'PagedCorrespondenceConversationType';
  data?: Maybe<Array<CorrespondenceConversationType>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedCorrespondencePeghamTokenType = {
  __typename?: 'PagedCorrespondencePeghamTokenType';
  data?: Maybe<Array<CorrespondencePeghamTokenType>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedCorrespondencePersonType = {
  __typename?: 'PagedCorrespondencePersonType';
  data?: Maybe<Array<CorrespondencePersonType>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedEmployeeCompetenceType = {
  __typename?: 'PagedEmployeeCompetenceType';
  data?: Maybe<Array<Maybe<EmployeeCompetenceType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedFreeFormCity = {
  __typename?: 'PagedFreeFormCity';
  data?: Maybe<Array<Maybe<FreeFormCityType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedFreeFormValue = {
  __typename?: 'PagedFreeFormValue';
  data?: Maybe<Array<Maybe<FreeFormValueType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrAppraisalType = {
  __typename?: 'PagedHrAppraisalType';
  data?: Maybe<Array<Maybe<HrAppraisalType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrAuditType = {
  __typename?: 'PagedHrAuditType';
  data?: Maybe<Array<Maybe<HrAuditType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrDocumentRevisionType = {
  __typename?: 'PagedHrDocumentRevisionType';
  data?: Maybe<Array<Maybe<HrDocumentRevisionType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrDocumentType = {
  __typename?: 'PagedHrDocumentType';
  data?: Maybe<Array<Maybe<HrDocumentType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrEmployeeType = {
  __typename?: 'PagedHrEmployeeType';
  data?: Maybe<Array<Maybe<HrEmployeeType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrKarkunAuditType = {
  __typename?: 'PagedHrKarkunAuditType';
  data?: Maybe<Array<Maybe<HrKarkunAuditType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrKarkunCompetenceType = {
  __typename?: 'PagedHrKarkunCompetenceType';
  data?: Maybe<Array<Maybe<HrKarkunCompetenceType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrKarkunDocumentType = {
  __typename?: 'PagedHrKarkunDocumentType';
  data?: Maybe<Array<Maybe<HrKarkunDocumentType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrKarkunNcrType = {
  __typename?: 'PagedHrKarkunNcrType';
  data?: Maybe<Array<Maybe<HrKarkunNcrType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrKarkunSopFindingType = {
  __typename?: 'PagedHrKarkunSopFindingType';
  data?: Maybe<Array<Maybe<HrKarkunSopFindingType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrKarkunTrainingSessionType = {
  __typename?: 'PagedHrKarkunTrainingSessionType';
  data?: Maybe<Array<Maybe<HrKarkunTrainingSessionType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrLoanType = {
  __typename?: 'PagedHrLoanType';
  data?: Maybe<Array<Maybe<HrLoanType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrLoanWriteOffType = {
  __typename?: 'PagedHrLoanWriteOffType';
  data?: Maybe<Array<Maybe<HrLoanWriteOffType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedHrSopFindingType = {
  __typename?: 'PagedHrSopFindingType';
  data?: Maybe<Array<Maybe<HrSopFindingType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedIssuanceForm = {
  __typename?: 'PagedIssuanceForm';
  data?: Maybe<Array<Maybe<IssuanceForm>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedJobLogsType = {
  __typename?: 'PagedJobLogsType';
  data?: Maybe<Array<Maybe<JobLogEntryType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedKarkunType = {
  __typename?: 'PagedKarkunType';
  data?: Maybe<Array<Maybe<PersonType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedLeaveRequestType = {
  __typename?: 'PagedLeaveRequestType';
  data?: Maybe<Array<Maybe<LeaveRequestType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedMehfilCoordinationVisitActionItemType = {
  __typename?: 'PagedMehfilCoordinationVisitActionItemType';
  data?: Maybe<Array<Maybe<MehfilCoordinationVisitActionItemType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedMehfilCoordinationVisitType = {
  __typename?: 'PagedMehfilCoordinationVisitType';
  data?: Maybe<Array<Maybe<MehfilCoordinationVisitType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedMehfilLocationKarkunType = {
  __typename?: 'PagedMehfilLocationKarkunType';
  data: Array<MehfilLocationKarkunType>;
  totalResults: Scalars['Int']['output'];
};

export type PagedNcrType = {
  __typename?: 'PagedNcrType';
  data?: Maybe<Array<Maybe<NcrType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPeopleType = {
  __typename?: 'PagedPeopleType';
  data?: Maybe<Array<Maybe<PersonType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPickerPersonType = {
  __typename?: 'PagedPickerPersonType';
  data?: Maybe<Array<Maybe<PickerPersonType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchaseForm = {
  __typename?: 'PagedPurchaseForm';
  data?: Maybe<Array<Maybe<PurchaseForm>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingCatalogItems = {
  __typename?: 'PagedPurchasingCatalogItems';
  data?: Maybe<Array<Maybe<PurchasingCatalogItem>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingInvoices = {
  __typename?: 'PagedPurchasingInvoices';
  data?: Maybe<Array<Maybe<PurchasingInvoice>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingOrders = {
  __typename?: 'PagedPurchasingOrders';
  data?: Maybe<Array<Maybe<PurchasingOrder>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingPayments = {
  __typename?: 'PagedPurchasingPayments';
  data?: Maybe<Array<Maybe<PurchasingPayment>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingPettyCashExpenseHeads = {
  __typename?: 'PagedPurchasingPettyCashExpenseHeads';
  data?: Maybe<Array<Maybe<PurchasingPettyCashExpenseHead>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingPettyCashFunds = {
  __typename?: 'PagedPurchasingPettyCashFunds';
  data?: Maybe<Array<Maybe<PurchasingPettyCashFund>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingPettyCashReplenishments = {
  __typename?: 'PagedPurchasingPettyCashReplenishments';
  data?: Maybe<Array<Maybe<PurchasingPettyCashReplenishment>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingPettyCashVouchers = {
  __typename?: 'PagedPurchasingPettyCashVouchers';
  data?: Maybe<Array<Maybe<PurchasingPettyCashVoucher>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingProjects = {
  __typename?: 'PagedPurchasingProjects';
  data?: Maybe<Array<Maybe<PurchasingProject>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingQuotes = {
  __typename?: 'PagedPurchasingQuotes';
  data?: Maybe<Array<Maybe<PurchasingQuote>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingReceipts = {
  __typename?: 'PagedPurchasingReceipts';
  data?: Maybe<Array<Maybe<PurchasingReceipt>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingRequisitions = {
  __typename?: 'PagedPurchasingRequisitions';
  data?: Maybe<Array<Maybe<PurchasingRequisition>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedPurchasingVendors = {
  __typename?: 'PagedPurchasingVendors';
  data?: Maybe<Array<Maybe<PurchasingVendor>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSalaryType = {
  __typename?: 'PagedSalaryType';
  salaries?: Maybe<Array<Maybe<SalaryType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedScheduledJobsType = {
  __typename?: 'PagedScheduledJobsType';
  data?: Maybe<Array<Maybe<ScheduledJobType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityCardPersonType = {
  __typename?: 'PagedSecurityCardPersonType';
  data?: Maybe<Array<Maybe<SecurityCardPersonType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityDrillType = {
  __typename?: 'PagedSecurityDrillType';
  data?: Maybe<Array<Maybe<SecurityDrillType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityIncidentType = {
  __typename?: 'PagedSecurityIncidentType';
  data?: Maybe<Array<Maybe<SecurityIncidentType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityInspectionType = {
  __typename?: 'PagedSecurityInspectionType';
  data?: Maybe<Array<Maybe<SecurityInspectionType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityLogType = {
  __typename?: 'PagedSecurityLogType';
  data?: Maybe<Array<Maybe<SecurityLogType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityLostFoundItemType = {
  __typename?: 'PagedSecurityLostFoundItemType';
  data?: Maybe<Array<Maybe<SecurityLostFoundItemType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityRestrictionType = {
  __typename?: 'PagedSecurityRestrictionType';
  data?: Maybe<Array<Maybe<SecurityRestrictionType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityRiskType = {
  __typename?: 'PagedSecurityRiskType';
  data?: Maybe<Array<Maybe<SecurityRiskType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityServerAlertGroupType = {
  __typename?: 'PagedSecurityServerAlertGroupType';
  data?: Maybe<Array<Maybe<SecurityServerAlertGroupType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityServerAlertType = {
  __typename?: 'PagedSecurityServerAlertType';
  data?: Maybe<Array<Maybe<SecurityServerAlertType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedSecurityServerProfileType = {
  __typename?: 'PagedSecurityServerProfileType';
  data?: Maybe<Array<Maybe<SecurityServerProfileType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedStockAdjustment = {
  __typename?: 'PagedStockAdjustment';
  data?: Maybe<Array<Maybe<StockAdjustment>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedStockItem = {
  __typename?: 'PagedStockItem';
  data?: Maybe<Array<Maybe<StockItem>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedStoreOrders = {
  __typename?: 'PagedStoreOrders';
  data?: Maybe<Array<Maybe<StoreOrder>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedStoreReceipts = {
  __typename?: 'PagedStoreReceipts';
  data?: Maybe<Array<Maybe<StoreReceipt>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedTrainingSessionType = {
  __typename?: 'PagedTrainingSessionType';
  data?: Maybe<Array<Maybe<TrainingSessionType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedUserGroupType = {
  __typename?: 'PagedUserGroupType';
  data?: Maybe<Array<Maybe<UserGroupType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedUserType = {
  __typename?: 'PagedUserType';
  data?: Maybe<Array<Maybe<UserType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedVisitorCardType = {
  __typename?: 'PagedVisitorCardType';
  data?: Maybe<Array<Maybe<VisitorCardType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedVisitorReportType = {
  __typename?: 'PagedVisitorReportType';
  data?: Maybe<Array<Maybe<VisitorReportRowType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedVisitorStayType = {
  __typename?: 'PagedVisitorStayType';
  data?: Maybe<Array<Maybe<VisitorStayType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedVisitorType = {
  __typename?: 'PagedVisitorType';
  data?: Maybe<Array<Maybe<PersonType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceDocumentType = {
  __typename?: 'PagedWorkspaceDocumentType';
  data?: Maybe<Array<Maybe<WorkspaceDocumentType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceMeetingActionItemType = {
  __typename?: 'PagedWorkspaceMeetingActionItemType';
  data?: Maybe<Array<Maybe<WorkspaceMeetingActionItemType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceMeetingType = {
  __typename?: 'PagedWorkspaceMeetingType';
  data?: Maybe<Array<Maybe<WorkspaceMeetingType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceMonitoringAlertType = {
  __typename?: 'PagedWorkspaceMonitoringAlertType';
  data?: Maybe<Array<Maybe<WorkspaceMonitoringAlertType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceMonitoringProfileType = {
  __typename?: 'PagedWorkspaceMonitoringProfileType';
  data?: Maybe<Array<Maybe<WorkspaceMonitoringProfileType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceNightStayType = {
  __typename?: 'PagedWorkspaceNightStayType';
  data?: Maybe<Array<Maybe<WorkspaceNightStayType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspacePollType = {
  __typename?: 'PagedWorkspacePollType';
  data?: Maybe<Array<Maybe<WorkspacePollType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceProjectType = {
  __typename?: 'PagedWorkspaceProjectType';
  data?: Maybe<Array<Maybe<WorkspaceProjectType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceTaskCommentType = {
  __typename?: 'PagedWorkspaceTaskCommentType';
  data?: Maybe<Array<Maybe<WorkspaceTaskCommentType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PagedWorkspaceTaskType = {
  __typename?: 'PagedWorkspaceTaskType';
  data?: Maybe<Array<Maybe<WorkspaceTaskType>>>;
  totalResults?: Maybe<Scalars['Int']['output']>;
};

export type PeopleRegistrationImageSettingsType = {
  __typename?: 'PeopleRegistrationImageSettingsType';
  defaults?: Maybe<PeopleRegistrationImageSettingsValuesType>;
  minDetectionScore?: Maybe<Scalars['Float']['output']>;
  minFacePixels?: Maybe<Scalars['Int']['output']>;
  minFacePose?: Maybe<Scalars['Int']['output']>;
  minSharpness?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PeopleRegistrationImageSettingsValuesType = {
  __typename?: 'PeopleRegistrationImageSettingsValuesType';
  minDetectionScore?: Maybe<Scalars['Float']['output']>;
  minFacePixels?: Maybe<Scalars['Int']['output']>;
  minFacePose?: Maybe<Scalars['Int']['output']>;
  minSharpness?: Maybe<Scalars['Int']['output']>;
};

export type PeopleSearchFaceSettingsType = {
  __typename?: 'PeopleSearchFaceSettingsType';
  defaults?: Maybe<PeopleSearchFaceSettingsValuesType>;
  matchThreshold?: Maybe<Scalars['Float']['output']>;
  minDetectionScore?: Maybe<Scalars['Float']['output']>;
  minFacePixels?: Maybe<Scalars['Int']['output']>;
  minFacePose?: Maybe<Scalars['Int']['output']>;
  minMatchMargin?: Maybe<Scalars['Float']['output']>;
  minSharpness?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PeopleSearchFaceSettingsValuesType = {
  __typename?: 'PeopleSearchFaceSettingsValuesType';
  matchThreshold?: Maybe<Scalars['Float']['output']>;
  minDetectionScore?: Maybe<Scalars['Float']['output']>;
  minFacePixels?: Maybe<Scalars['Int']['output']>;
  minFacePose?: Maybe<Scalars['Int']['output']>;
  minMatchMargin?: Maybe<Scalars['Float']['output']>;
  minSharpness?: Maybe<Scalars['Int']['output']>;
};

export type PeopleTagType = {
  __typename?: 'PeopleTagType';
  _id?: Maybe<Scalars['String']['output']>;
  color?: Maybe<Scalars['String']['output']>;
  moduleNames?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  name?: Maybe<Scalars['String']['output']>;
  textColor?: Maybe<Scalars['String']['output']>;
};

export enum Permission {
  AdminManageAiSettings = 'ADMIN_MANAGE_AI_SETTINGS',
  AdminManageCities = 'ADMIN_MANAGE_CITIES',
  AdminManageCommittees = 'ADMIN_MANAGE_COMMITTEES',
  AdminManageDeletedPeople = 'ADMIN_MANAGE_DELETED_PEOPLE',
  AdminManageDuplicatePeople = 'ADMIN_MANAGE_DUPLICATE_PEOPLE',
  AdminManageFreeFormData = 'ADMIN_MANAGE_FREE_FORM_DATA',
  AdminManageOrgLocations = 'ADMIN_MANAGE_ORG_LOCATIONS',
  AdminManagePeopleTags = 'ADMIN_MANAGE_PEOPLE_TAGS',
  AdminManageScheduledJobs = 'ADMIN_MANAGE_SCHEDULED_JOBS',
  AdminManageUsersAndGroups = 'ADMIN_MANAGE_USERS_AND_GROUPS',
  AdminViewAiSettings = 'ADMIN_VIEW_AI_SETTINGS',
  AdminViewCommittees = 'ADMIN_VIEW_COMMITTEES',
  AdminViewOrgLocations = 'ADMIN_VIEW_ORG_LOCATIONS',
  AdminViewSecurityLogs = 'ADMIN_VIEW_SECURITY_LOGS',
  AdminViewUsersAndGroups = 'ADMIN_VIEW_USERS_AND_GROUPS',
  CorrespondenceCorrespondWithCallers = 'CORRESPONDENCE_CORRESPOND_WITH_CALLERS',
  CorrespondenceFollowUp = 'CORRESPONDENCE_FOLLOW_UP',
  CorrespondenceManagePeghamTokens = 'CORRESPONDENCE_MANAGE_PEGHAM_TOKENS',
  CorrespondenceManagePermissions = 'CORRESPONDENCE_MANAGE_PERMISSIONS',
  CorrespondenceManageSetupData = 'CORRESPONDENCE_MANAGE_SETUP_DATA',
  CorrespondenceRespondToConversations = 'CORRESPONDENCE_RESPOND_TO_CONVERSATIONS',
  CorrespondenceTranscribeLetters = 'CORRESPONDENCE_TRANSCRIBE_LETTERS',
  CorrespondenceUseAiAssistant = 'CORRESPONDENCE_USE_AI_ASSISTANT',
  CorrespondenceViewConversations = 'CORRESPONDENCE_VIEW_CONVERSATIONS',
  CorrespondenceViewPeghamTokens = 'CORRESPONDENCE_VIEW_PEGHAM_TOKENS',
  CorrespondenceViewPermissions = 'CORRESPONDENCE_VIEW_PERMISSIONS',
  CorrespondenceViewSetupData = 'CORRESPONDENCE_VIEW_SETUP_DATA',
  HrApproveBonuses = 'HR_APPROVE_BONUSES',
  HrApproveDocuments = 'HR_APPROVE_DOCUMENTS',
  HrApproveLeaves = 'HR_APPROVE_LEAVES',
  HrApproveLoans = 'HR_APPROVE_LOANS',
  HrApproveLoanWriteOffs = 'HR_APPROVE_LOAN_WRITE_OFFS',
  HrEmployeesManagePermissions = 'HR_EMPLOYEES_MANAGE_PERMISSIONS',
  HrEmployeesViewAuditLogs = 'HR_EMPLOYEES_VIEW_AUDIT_LOGS',
  HrEmployeesViewPermissions = 'HR_EMPLOYEES_VIEW_PERMISSIONS',
  HrKarkunsApproveDocuments = 'HR_KARKUNS_APPROVE_DOCUMENTS',
  HrKarkunsManagePermissions = 'HR_KARKUNS_MANAGE_PERMISSIONS',
  HrKarkunsManageQms = 'HR_KARKUNS_MANAGE_QMS',
  HrKarkunsUseAiAssistant = 'HR_KARKUNS_USE_AI_ASSISTANT',
  HrKarkunsViewAuditLogs = 'HR_KARKUNS_VIEW_AUDIT_LOGS',
  HrKarkunsViewPermissions = 'HR_KARKUNS_VIEW_PERMISSIONS',
  HrKarkunsViewQms = 'HR_KARKUNS_VIEW_QMS',
  HrKarkunsViewRestrictedCapa = 'HR_KARKUNS_VIEW_RESTRICTED_CAPA',
  HrKarkunsViewTimeAttendance = 'HR_KARKUNS_VIEW_TIME_ATTENDANCE',
  HrManageDisciplinary = 'HR_MANAGE_DISCIPLINARY',
  HrManageEmployees = 'HR_MANAGE_EMPLOYEES',
  HrManageEmployeesSetupData = 'HR_MANAGE_EMPLOYEES_SETUP_DATA',
  HrManageKarkuns = 'HR_MANAGE_KARKUNS',
  HrManageKarkunsSetupData = 'HR_MANAGE_KARKUNS_SETUP_DATA',
  HrManageLeaves = 'HR_MANAGE_LEAVES',
  HrManagePayroll = 'HR_MANAGE_PAYROLL',
  HrManageQms = 'HR_MANAGE_QMS',
  HrReviewAppraisals = 'HR_REVIEW_APPRAISALS',
  HrUseAiAssistant = 'HR_USE_AI_ASSISTANT',
  HrViewEmployees = 'HR_VIEW_EMPLOYEES',
  HrViewEmployeesSetupData = 'HR_VIEW_EMPLOYEES_SETUP_DATA',
  HrViewKarkuns = 'HR_VIEW_KARKUNS',
  HrViewKarkunsSetupData = 'HR_VIEW_KARKUNS_SETUP_DATA',
  HrViewPayroll = 'HR_VIEW_PAYROLL',
  HrViewQms = 'HR_VIEW_QMS',
  HrViewRestrictedCapa = 'HR_VIEW_RESTRICTED_CAPA',
  HrViewTimeAttendance = 'HR_VIEW_TIME_ATTENDANCE',
  InApproveIssuanceForms = 'IN_APPROVE_ISSUANCE_FORMS',
  InApprovePurchaseForms = 'IN_APPROVE_PURCHASE_FORMS',
  InApproveStockAdjustments = 'IN_APPROVE_STOCK_ADJUSTMENTS',
  InManageIssuanceForms = 'IN_MANAGE_ISSUANCE_FORMS',
  InManagePhysicalStores = 'IN_MANAGE_PHYSICAL_STORES',
  InManagePhysicalStorePermissions = 'IN_MANAGE_PHYSICAL_STORE_PERMISSIONS',
  InManagePurchaseForms = 'IN_MANAGE_PURCHASE_FORMS',
  InManageReceipts = 'IN_MANAGE_RECEIPTS',
  InManageRequisitions = 'IN_MANAGE_REQUISITIONS',
  InManageSetupData = 'IN_MANAGE_SETUP_DATA',
  InManageStockAdjustments = 'IN_MANAGE_STOCK_ADJUSTMENTS',
  InManageStockItems = 'IN_MANAGE_STOCK_ITEMS',
  InViewIssuanceForms = 'IN_VIEW_ISSUANCE_FORMS',
  InViewPurchaseForms = 'IN_VIEW_PURCHASE_FORMS',
  InViewReceipts = 'IN_VIEW_RECEIPTS',
  InViewRequisitions = 'IN_VIEW_REQUISITIONS',
  InViewStockAdjustments = 'IN_VIEW_STOCK_ADJUSTMENTS',
  MehfilCoordinationManageKarkuns = 'MEHFIL_COORDINATION_MANAGE_KARKUNS',
  MehfilCoordinationManagePermissions = 'MEHFIL_COORDINATION_MANAGE_PERMISSIONS',
  MehfilCoordinationManageSetupData = 'MEHFIL_COORDINATION_MANAGE_SETUP_DATA',
  MehfilCoordinationManageVisits = 'MEHFIL_COORDINATION_MANAGE_VISITS',
  MehfilCoordinationViewKarkuns = 'MEHFIL_COORDINATION_VIEW_KARKUNS',
  MehfilCoordinationViewPermissions = 'MEHFIL_COORDINATION_VIEW_PERMISSIONS',
  MehfilCoordinationViewSetupData = 'MEHFIL_COORDINATION_VIEW_SETUP_DATA',
  MehfilCoordinationViewVisits = 'MEHFIL_COORDINATION_VIEW_VISITS',
  PurchasingApproveOrders = 'PURCHASING_APPROVE_ORDERS',
  PurchasingApprovePettyCashReplenishments = 'PURCHASING_APPROVE_PETTY_CASH_REPLENISHMENTS',
  PurchasingApprovePettyCashVouchers = 'PURCHASING_APPROVE_PETTY_CASH_VOUCHERS',
  PurchasingApproveRequisitions = 'PURCHASING_APPROVE_REQUISITIONS',
  PurchasingManageCatalog = 'PURCHASING_MANAGE_CATALOG',
  PurchasingManageInvoices = 'PURCHASING_MANAGE_INVOICES',
  PurchasingManageOrders = 'PURCHASING_MANAGE_ORDERS',
  PurchasingManagePayments = 'PURCHASING_MANAGE_PAYMENTS',
  PurchasingManagePermissions = 'PURCHASING_MANAGE_PERMISSIONS',
  PurchasingManagePettyCashFunds = 'PURCHASING_MANAGE_PETTY_CASH_FUNDS',
  PurchasingManagePettyCashVouchers = 'PURCHASING_MANAGE_PETTY_CASH_VOUCHERS',
  PurchasingManageProjects = 'PURCHASING_MANAGE_PROJECTS',
  PurchasingManageReceipts = 'PURCHASING_MANAGE_RECEIPTS',
  PurchasingManageRequisitions = 'PURCHASING_MANAGE_REQUISITIONS',
  PurchasingManageVendors = 'PURCHASING_MANAGE_VENDORS',
  PurchasingViewAuditLogs = 'PURCHASING_VIEW_AUDIT_LOGS',
  PurchasingViewInvoices = 'PURCHASING_VIEW_INVOICES',
  PurchasingViewOrders = 'PURCHASING_VIEW_ORDERS',
  PurchasingViewPayments = 'PURCHASING_VIEW_PAYMENTS',
  PurchasingViewPermissions = 'PURCHASING_VIEW_PERMISSIONS',
  PurchasingViewPettyCash = 'PURCHASING_VIEW_PETTY_CASH',
  PurchasingViewProjects = 'PURCHASING_VIEW_PROJECTS',
  PurchasingViewReceipts = 'PURCHASING_VIEW_RECEIPTS',
  PurchasingViewReports = 'PURCHASING_VIEW_REPORTS',
  PurchasingViewRequisitions = 'PURCHASING_VIEW_REQUISITIONS',
  PurchasingViewVendors = 'PURCHASING_VIEW_VENDORS',
  SecurityAddNightStay = 'SECURITY_ADD_NIGHT_STAY',
  SecurityCreateVisitors = 'SECURITY_CREATE_VISITORS',
  SecurityDeleteVisitors = 'SECURITY_DELETE_VISITORS',
  SecurityEditVisitors = 'SECURITY_EDIT_VISITORS',
  SecurityIssueBaggageCard = 'SECURITY_ISSUE_BAGGAGE_CARD',
  SecurityIssueParkingCard = 'SECURITY_ISSUE_PARKING_CARD',
  SecurityManageCards = 'SECURITY_MANAGE_CARDS',
  SecurityManageEvents = 'SECURITY_MANAGE_EVENTS',
  SecurityManageIncidents = 'SECURITY_MANAGE_INCIDENTS',
  SecurityManageInspections = 'SECURITY_MANAGE_INSPECTIONS',
  SecurityManageLostFound = 'SECURITY_MANAGE_LOST_FOUND',
  SecurityManagePermissions = 'SECURITY_MANAGE_PERMISSIONS',
  SecurityManageRestrictions = 'SECURITY_MANAGE_RESTRICTIONS',
  SecurityManageRisks = 'SECURITY_MANAGE_RISKS',
  SecurityManageSecurityServerData = 'SECURITY_MANAGE_SECURITY_SERVER_DATA',
  SecurityManageSetupData = 'SECURITY_MANAGE_SETUP_DATA',
  SecurityReportIncidents = 'SECURITY_REPORT_INCIDENTS',
  SecuritySyncSecurityServerData = 'SECURITY_SYNC_SECURITY_SERVER_DATA',
  SecurityUseAiAssistant = 'SECURITY_USE_AI_ASSISTANT',
  SecurityViewAuditLogs = 'SECURITY_VIEW_AUDIT_LOGS',
  SecurityViewBaggageReport = 'SECURITY_VIEW_BAGGAGE_REPORT',
  SecurityViewCards = 'SECURITY_VIEW_CARDS',
  SecurityViewEvents = 'SECURITY_VIEW_EVENTS',
  SecurityViewIncidents = 'SECURITY_VIEW_INCIDENTS',
  SecurityViewParkingReport = 'SECURITY_VIEW_PARKING_REPORT',
  SecurityViewPermissions = 'SECURITY_VIEW_PERMISSIONS',
  SecurityViewQms = 'SECURITY_VIEW_QMS',
  SecurityViewRestrictedIncidents = 'SECURITY_VIEW_RESTRICTED_INCIDENTS',
  SecurityViewRestrictions = 'SECURITY_VIEW_RESTRICTIONS',
  SecurityViewSecurityServerData = 'SECURITY_VIEW_SECURITY_SERVER_DATA',
  SecurityViewVisitors = 'SECURITY_VIEW_VISITORS',
  SecurityViewVisitorReport = 'SECURITY_VIEW_VISITOR_REPORT'
}

export type PersonBasicSharedDataType = {
  __typename?: 'PersonBasicSharedDataType';
  cnicNumber?: Maybe<Scalars['String']['output']>;
  contactNumber1?: Maybe<Scalars['String']['output']>;
  contactNumber2?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type PersonBasicType = {
  __typename?: 'PersonBasicType';
  _id?: Maybe<Scalars['String']['output']>;
  sharedData?: Maybe<PersonBasicSharedDataType>;
};

export type PersonEmployeeDataType = {
  __typename?: 'PersonEmployeeDataType';
  bankAccountDetails?: Maybe<Scalars['String']['output']>;
  benefits?: Maybe<Array<Maybe<BenefitLineType>>>;
  confirmationDate?: Maybe<Scalars['String']['output']>;
  employmentEndDate?: Maybe<Scalars['String']['output']>;
  employmentStartDate?: Maybe<Scalars['String']['output']>;
  employmentStatus?: Maybe<Scalars['String']['output']>;
  job?: Maybe<JobType>;
  jobId?: Maybe<Scalars['String']['output']>;
  probationEndDate?: Maybe<Scalars['String']['output']>;
  reportsTo?: Maybe<PersonType>;
  reportsToPersonId?: Maybe<Scalars['String']['output']>;
  salary?: Maybe<Scalars['Float']['output']>;
  workingDays?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type PersonFilter = {
  additionalInfo?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  dataSource?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  ehadDuration?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  tagId?: InputMaybe<Scalars['String']['input']>;
  updatedBetween?: InputMaybe<Scalars['String']['input']>;
};

export type PersonHrDocumentType = {
  __typename?: 'PersonHrDocumentType';
  acknowledgement?: Maybe<HrDocumentAcknowledgementType>;
  document?: Maybe<HrDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
};

export type PersonHrKarkunDocumentType = {
  __typename?: 'PersonHrKarkunDocumentType';
  acknowledgement?: Maybe<HrKarkunDocumentAcknowledgementType>;
  document?: Maybe<HrKarkunDocumentType>;
  documentId?: Maybe<Scalars['String']['output']>;
};

export type PersonImageVectorDataType = {
  __typename?: 'PersonImageVectorDataType';
  status?: Maybe<Scalars['String']['output']>;
};

export type PersonKarkunDataType = {
  __typename?: 'PersonKarkunDataType';
  attachmentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  attachments?: Maybe<Array<Maybe<Attachment>>>;
  cityLocation?: Maybe<ReferenceOrgLocationType>;
  cityLocationId?: Maybe<Scalars['String']['output']>;
  ehadKarkun?: Maybe<Scalars['Boolean']['output']>;
  ehadPermissionDate?: Maybe<Scalars['String']['output']>;
  lastTarteebDate?: Maybe<Scalars['String']['output']>;
  mehfilLocation?: Maybe<ReferenceOrgLocationType>;
  mehfilLocationId?: Maybe<Scalars['String']['output']>;
  mehfilRaabta?: Maybe<Scalars['String']['output']>;
  msLastVisitDate?: Maybe<Scalars['String']['output']>;
  msRaabta?: Maybe<Scalars['String']['output']>;
  teams?: Maybe<Array<Maybe<TeamType>>>;
};

export type PersonRelationCountType = {
  __typename?: 'PersonRelationCountType';
  count: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type PersonRelationCounts = {
  __typename?: 'PersonRelationCounts';
  counts: Array<PersonRelationCountType>;
  personId: Scalars['String']['output'];
  total: Scalars['Int']['output'];
};

export type PersonSharedDataType = {
  __typename?: 'PersonSharedDataType';
  birthDate?: Maybe<Scalars['String']['output']>;
  bloodGroup?: Maybe<Scalars['String']['output']>;
  cnicNumber?: Maybe<Scalars['String']['output']>;
  contactNumber1?: Maybe<Scalars['String']['output']>;
  contactNumber2?: Maybe<Scalars['String']['output']>;
  currentAddress?: Maybe<Scalars['String']['output']>;
  deathDate?: Maybe<Scalars['String']['output']>;
  educationalQualification?: Maybe<Scalars['String']['output']>;
  ehadDate?: Maybe<Scalars['String']['output']>;
  emailAddress?: Maybe<Scalars['String']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  imageVectorData?: Maybe<PersonImageVectorDataType>;
  meansOfEarning?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentName?: Maybe<Scalars['String']['output']>;
  permanentAddress?: Maybe<Scalars['String']['output']>;
  referenceName?: Maybe<Scalars['String']['output']>;
  tagIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  tags?: Maybe<Array<Maybe<PeopleTagType>>>;
};

export type PersonType = {
  __typename?: 'PersonType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  dataSource?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  deletedBy?: Maybe<Scalars['String']['output']>;
  isEmployee?: Maybe<Scalars['Boolean']['output']>;
  isKarkun?: Maybe<Scalars['Boolean']['output']>;
  isVisitor?: Maybe<Scalars['Boolean']['output']>;
  karkunData?: Maybe<PersonKarkunDataType>;
  sharedData?: Maybe<PersonSharedDataType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
  visitorData?: Maybe<PersonVisitorDataType>;
};

export type PersonVisitorDataType = {
  __typename?: 'PersonVisitorDataType';
  city?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  criminalRecord?: Maybe<Scalars['String']['output']>;
  otherNotes?: Maybe<Scalars['String']['output']>;
};

export type PhysicalStore = {
  __typename?: 'PhysicalStore';
  _id?: Maybe<Scalars['String']['output']>;
  address?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  permissions?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PickerPersonType = {
  __typename?: 'PickerPersonType';
  _id: Scalars['String']['output'];
  cnicNumber?: Maybe<Scalars['String']['output']>;
  contactNumber1?: Maybe<Scalars['String']['output']>;
  hasUserAccount?: Maybe<Scalars['Boolean']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentName?: Maybe<Scalars['String']['output']>;
};

export type PurchaseForm = {
  __typename?: 'PurchaseForm';
  _id?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  approvedOn?: Maybe<Scalars['String']['output']>;
  attachmentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  attachments?: Maybe<Array<Maybe<Attachment>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  items?: Maybe<Array<Maybe<ItemWithQuantityAndPrice>>>;
  locationId?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  purchaseDate?: Maybe<Scalars['String']['output']>;
  purchasedBy?: Maybe<Scalars['String']['output']>;
  receivedBy?: Maybe<Scalars['String']['output']>;
  refLocation?: Maybe<Location>;
  refPhysicalStore?: Maybe<PhysicalStore>;
  refPurchasedBy?: Maybe<PersonType>;
  refReceivedBy?: Maybe<PersonType>;
  refVendor?: Maybe<Vendor>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vendorId?: Maybe<Scalars['String']['output']>;
};

export type PurchasingAttachment = {
  __typename?: 'PurchasingAttachment';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  ownerType?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PurchasingAttachmentDownload = {
  __typename?: 'PurchasingAttachmentDownload';
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type PurchasingAttachmentUpload = {
  __typename?: 'PurchasingAttachmentUpload';
  contentType?: Maybe<Scalars['String']['output']>;
  uploadId?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type PurchasingAuditLogFilter = {
  entityId?: InputMaybe<Scalars['String']['input']>;
  entityTypes?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  fromDate?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};

export type PurchasingCatalogItem = {
  __typename?: 'PurchasingCatalogItem';
  _id?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  company?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  defaultUnitPrice?: Maybe<Scalars['Float']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  lastUnitPrice?: Maybe<Scalars['Float']['output']>;
  lastVendorId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PurchasingDashboard = {
  __typename?: 'PurchasingDashboard';
  openOrders?: Maybe<Scalars['Int']['output']>;
  ordersAwaitingApproval?: Maybe<Scalars['Int']['output']>;
  overdueAmount?: Maybe<Scalars['Float']['output']>;
  overdueInvoices?: Maybe<Scalars['Int']['output']>;
  requisitionsAwaitingApproval?: Maybe<Scalars['Int']['output']>;
  totalPayable?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingGroupMember = {
  __typename?: 'PurchasingGroupMember';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type PurchasingInvoice = {
  __typename?: 'PurchasingInvoice';
  _id?: Maybe<Scalars['String']['output']>;
  balance?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  invoiceDate?: Maybe<Scalars['String']['output']>;
  isDisputed?: Maybe<Scalars['Boolean']['output']>;
  lines?: Maybe<Array<Maybe<PurchasingInvoiceLine>>>;
  notes?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  orderId?: Maybe<Scalars['String']['output']>;
  orderIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  orders?: Maybe<Array<Maybe<PurchasingOrder>>>;
  paidAmount?: Maybe<Scalars['Float']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  subtotal?: Maybe<Scalars['Float']['output']>;
  taxTotal?: Maybe<Scalars['Float']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
  vendorInvoiceNo?: Maybe<Scalars['String']['output']>;
  voidedAt?: Maybe<Scalars['String']['output']>;
  voidedBy?: Maybe<Scalars['String']['output']>;
};

export type PurchasingInvoiceLine = {
  __typename?: 'PurchasingInvoiceLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  internalCatalogId?: Maybe<Scalars['String']['output']>;
  orderId?: Maybe<Scalars['String']['output']>;
  orderLineId?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  taxRate?: Maybe<Scalars['Float']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
  unitPrice?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingLedgerEntry = {
  __typename?: 'PurchasingLedgerEntry';
  amount?: Maybe<Scalars['Float']['output']>;
  balance?: Maybe<Scalars['Float']['output']>;
  date?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  reference?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type PurchasingMonthlySpending = {
  __typename?: 'PurchasingMonthlySpending';
  invoiceCount?: Maybe<Scalars['Int']['output']>;
  month?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingOpenOrder = {
  __typename?: 'PurchasingOpenOrder';
  expectedDeliveryDate?: Maybe<Scalars['String']['output']>;
  isOverdue?: Maybe<Scalars['Boolean']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  orderDate?: Maybe<Scalars['String']['output']>;
  orderId?: Maybe<Scalars['String']['output']>;
  outstandingValue?: Maybe<Scalars['Float']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
};

export type PurchasingOrder = {
  __typename?: 'PurchasingOrder';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deliveryAddress?: Maybe<Scalars['String']['output']>;
  discount?: Maybe<Scalars['Float']['output']>;
  expectedDeliveryDate?: Maybe<Scalars['String']['output']>;
  externalSourceId?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<PurchasingOrderLine>>>;
  notes?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  orderDate?: Maybe<Scalars['String']['output']>;
  paymentTermsDays?: Maybe<Scalars['Int']['output']>;
  quoteId?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  requisitionId?: Maybe<Scalars['String']['output']>;
  sentAt?: Maybe<Scalars['String']['output']>;
  sentBy?: Maybe<Scalars['String']['output']>;
  shipping?: Maybe<Scalars['Float']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  subtotal?: Maybe<Scalars['Float']['output']>;
  taxTotal?: Maybe<Scalars['Float']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingOrderLine = {
  __typename?: 'PurchasingOrderLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  internalCatalogId?: Maybe<Scalars['String']['output']>;
  invoicedQuantity?: Maybe<Scalars['Float']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  receivedQuantity?: Maybe<Scalars['Float']['output']>;
  requisitionLineId?: Maybe<Scalars['String']['output']>;
  taxRate?: Maybe<Scalars['Float']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
  unitPrice?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingPayablesAgingRow = {
  __typename?: 'PurchasingPayablesAgingRow';
  current?: Maybe<Scalars['Float']['output']>;
  days1To30?: Maybe<Scalars['Float']['output']>;
  days31To60?: Maybe<Scalars['Float']['output']>;
  days61Plus?: Maybe<Scalars['Float']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
};

export type PurchasingPayment = {
  __typename?: 'PurchasingPayment';
  _id?: Maybe<Scalars['String']['output']>;
  allocations?: Maybe<Array<Maybe<PurchasingPaymentAllocation>>>;
  amount?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  method?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  paymentDate?: Maybe<Scalars['String']['output']>;
  reference?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
  voidReason?: Maybe<Scalars['String']['output']>;
  voidedAt?: Maybe<Scalars['String']['output']>;
  voidedBy?: Maybe<Scalars['String']['output']>;
};

export type PurchasingPaymentAllocation = {
  __typename?: 'PurchasingPaymentAllocation';
  amount?: Maybe<Scalars['Float']['output']>;
  invoice?: Maybe<PurchasingInvoice>;
  invoiceId?: Maybe<Scalars['String']['output']>;
};

export type PurchasingPaymentAllocationInput = {
  amount: Scalars['Float']['input'];
  invoiceId: Scalars['String']['input'];
};

export type PurchasingPermissionAssignment = {
  __typename?: 'PurchasingPermissionAssignment';
  committees?: Maybe<Array<Maybe<PurchasingPermissionCommitteeHolder>>>;
  description?: Maybe<Scalars['String']['output']>;
  groups?: Maybe<Array<Maybe<PurchasingPermissionGroupHolder>>>;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<PurchasingPermissionHolder>>>;
};

export type PurchasingPermissionCommitteeHolder = {
  __typename?: 'PurchasingPermissionCommitteeHolder';
  committeeId: Scalars['String']['output'];
  locationName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type PurchasingPermissionGroup = {
  __typename?: 'PurchasingPermissionGroup';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions?: Maybe<Array<Maybe<PurchasingPermissionAssignment>>>;
};

export type PurchasingPermissionGroupHolder = {
  __typename?: 'PurchasingPermissionGroupHolder';
  groupId: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type PurchasingPermissionHolder = {
  __typename?: 'PurchasingPermissionHolder';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type PurchasingPettyCashExpenseHead = {
  __typename?: 'PurchasingPettyCashExpenseHead';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  inUse?: Maybe<Scalars['Boolean']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingPettyCashFund = {
  __typename?: 'PurchasingPettyCashFund';
  _id?: Maybe<Scalars['String']['output']>;
  balance?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  custodian?: Maybe<PersonBasicType>;
  custodianPersonId?: Maybe<Scalars['String']['output']>;
  floatAmount?: Maybe<Scalars['Float']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  perTransactionLimit?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingPettyCashLedger = {
  __typename?: 'PurchasingPettyCashLedger';
  closingBalance?: Maybe<Scalars['Float']['output']>;
  heads?: Maybe<Array<Maybe<PurchasingPettyCashLedgerHead>>>;
  openingBalance?: Maybe<Scalars['Float']['output']>;
  replenishmentTotal?: Maybe<Scalars['Float']['output']>;
  voucherTotal?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingPettyCashLedgerHead = {
  __typename?: 'PurchasingPettyCashLedgerHead';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingPettyCashReplenishment = {
  __typename?: 'PurchasingPettyCashReplenishment';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  countedCash?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fund?: Maybe<PurchasingPettyCashFund>;
  fundId?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedBy?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  variance?: Maybe<Scalars['Float']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
  voucherIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type PurchasingPettyCashVoucher = {
  __typename?: 'PurchasingPettyCashVoucher';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  expenseHead?: Maybe<PurchasingPettyCashExpenseHead>;
  expenseHeadId?: Maybe<Scalars['String']['output']>;
  fund?: Maybe<PurchasingPettyCashFund>;
  fundId?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<PurchasingPettyCashVoucherLine>>>;
  number?: Maybe<Scalars['String']['output']>;
  payee?: Maybe<Scalars['String']['output']>;
  purpose?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedBy?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  replenishmentId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
  voidReason?: Maybe<Scalars['String']['output']>;
  voidedAt?: Maybe<Scalars['String']['output']>;
  voidedBy?: Maybe<Scalars['String']['output']>;
  voucherDate?: Maybe<Scalars['String']['output']>;
};

export type PurchasingPettyCashVoucherLine = {
  __typename?: 'PurchasingPettyCashVoucherLine';
  _id?: Maybe<Scalars['String']['output']>;
  amount?: Maybe<Scalars['Float']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  physicalStoreName?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  stockItemName?: Maybe<Scalars['String']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
  unitPrice?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingPettyCashVoucherLineInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  description: Scalars['String']['input'];
  externalCatalogId?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId?: InputMaybe<Scalars['String']['input']>;
  quantity: Scalars['Float']['input'];
  unit?: InputMaybe<Scalars['String']['input']>;
  unitPrice: Scalars['Float']['input'];
};

export type PurchasingPricedLineInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  internalCatalogId?: InputMaybe<Scalars['String']['input']>;
  orderId?: InputMaybe<Scalars['String']['input']>;
  orderLineId?: InputMaybe<Scalars['String']['input']>;
  quantity: Scalars['Float']['input'];
  requisitionLineId?: InputMaybe<Scalars['String']['input']>;
  taxRate?: InputMaybe<Scalars['Float']['input']>;
  unit?: InputMaybe<Scalars['String']['input']>;
  unitPrice: Scalars['Float']['input'];
};

export type PurchasingProject = {
  __typename?: 'PurchasingProject';
  _id?: Maybe<Scalars['String']['output']>;
  budget?: Maybe<Scalars['Float']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  endDate?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  summary?: Maybe<PurchasingProjectSummary>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingProjectDashboard = {
  __typename?: 'PurchasingProjectDashboard';
  invoices?: Maybe<Array<Maybe<PurchasingProjectInvoice>>>;
  orders?: Maybe<Array<Maybe<PurchasingOrder>>>;
  payments?: Maybe<Array<Maybe<PurchasingProjectPayment>>>;
  project?: Maybe<PurchasingProject>;
  quotes?: Maybe<Array<Maybe<PurchasingQuote>>>;
  receipts?: Maybe<Array<Maybe<PurchasingReceipt>>>;
  requisitions?: Maybe<Array<Maybe<PurchasingRequisition>>>;
  summary?: Maybe<PurchasingProjectSummary>;
  vendorSpending?: Maybe<Array<Maybe<PurchasingProjectVendorSpending>>>;
};

export type PurchasingProjectInvoice = {
  __typename?: 'PurchasingProjectInvoice';
  invoice?: Maybe<PurchasingInvoice>;
  projectPaid?: Maybe<Scalars['Float']['output']>;
  projectTotal?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingProjectPayment = {
  __typename?: 'PurchasingProjectPayment';
  payment?: Maybe<PurchasingPayment>;
  projectAmount?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingProjectSummary = {
  __typename?: 'PurchasingProjectSummary';
  budget?: Maybe<Scalars['Float']['output']>;
  budgetRemaining?: Maybe<Scalars['Float']['output']>;
  estimated?: Maybe<Scalars['Float']['output']>;
  invoiced?: Maybe<Scalars['Float']['output']>;
  orderCount?: Maybe<Scalars['Int']['output']>;
  ordered?: Maybe<Scalars['Float']['output']>;
  outstanding?: Maybe<Scalars['Float']['output']>;
  paid?: Maybe<Scalars['Float']['output']>;
  received?: Maybe<Scalars['Float']['output']>;
  requisitionCount?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingProjectVendorSpending = {
  __typename?: 'PurchasingProjectVendorSpending';
  invoiced?: Maybe<Scalars['Float']['output']>;
  ordered?: Maybe<Scalars['Float']['output']>;
  paid?: Maybe<Scalars['Float']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
};

export type PurchasingQuote = {
  __typename?: 'PurchasingQuote';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<PurchasingQuoteLine>>>;
  notes?: Maybe<Scalars['String']['output']>;
  quoteDate?: Maybe<Scalars['String']['output']>;
  reference?: Maybe<Scalars['String']['output']>;
  requisitionId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  validUntil?: Maybe<Scalars['String']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingQuoteLine = {
  __typename?: 'PurchasingQuoteLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  internalCatalogId?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  requisitionLineId?: Maybe<Scalars['String']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
  unitPrice?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingReceipt = {
  __typename?: 'PurchasingReceipt';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deliveryNoteNo?: Maybe<Scalars['String']['output']>;
  externalSourceId?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<PurchasingReceiptLine>>>;
  notes?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  order?: Maybe<PurchasingOrder>;
  orderId?: Maybe<Scalars['String']['output']>;
  receivedBy?: Maybe<Scalars['String']['output']>;
  receivedByPerson?: Maybe<PersonBasicType>;
  receivedDate?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
  voidReason?: Maybe<Scalars['String']['output']>;
  voidedAt?: Maybe<Scalars['String']['output']>;
  voidedBy?: Maybe<Scalars['String']['output']>;
};

export type PurchasingReceiptLine = {
  __typename?: 'PurchasingReceiptLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  orderLineId?: Maybe<Scalars['String']['output']>;
  receivedQuantity?: Maybe<Scalars['Float']['output']>;
  rejectedQuantity?: Maybe<Scalars['Float']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
};

export type PurchasingReceiptLineInput = {
  orderLineId: Scalars['String']['input'];
  receivedQuantity: Scalars['Float']['input'];
  rejectedQuantity?: InputMaybe<Scalars['Float']['input']>;
  remarks?: InputMaybe<Scalars['String']['input']>;
};

export type PurchasingRequisition = {
  __typename?: 'PurchasingRequisition';
  _id?: Maybe<Scalars['String']['output']>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  estimatedTotal?: Maybe<Scalars['Float']['output']>;
  externalSourceId?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<PurchasingRequisitionLine>>>;
  neededBy?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  project?: Maybe<PurchasingProject>;
  projectId?: Maybe<Scalars['String']['output']>;
  purpose?: Maybe<Scalars['String']['output']>;
  rejectedAt?: Maybe<Scalars['String']['output']>;
  rejectedBy?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  requestedBy?: Maybe<Scalars['String']['output']>;
  requestedByPerson?: Maybe<PersonBasicType>;
  requestedFor?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  submittedAt?: Maybe<Scalars['String']['output']>;
  submittedBy?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type PurchasingRequisitionLine = {
  __typename?: 'PurchasingRequisitionLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  estimatedUnitPrice?: Maybe<Scalars['Float']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  internalCatalogId?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
};

export type PurchasingRequisitionLineInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  estimatedUnitPrice?: InputMaybe<Scalars['Float']['input']>;
  internalCatalogId?: InputMaybe<Scalars['String']['input']>;
  quantity: Scalars['Float']['input'];
  unit?: InputMaybe<Scalars['String']['input']>;
};

export type PurchasingUserGroup = {
  __typename?: 'PurchasingUserGroup';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<PurchasingGroupMember>>>;
};

export type PurchasingVendor = {
  __typename?: 'PurchasingVendor';
  _id?: Maybe<Scalars['String']['output']>;
  address?: Maybe<Scalars['String']['output']>;
  bankAccountNumber?: Maybe<Scalars['String']['output']>;
  bankAccountTitle?: Maybe<Scalars['String']['output']>;
  bankName?: Maybe<Scalars['String']['output']>;
  contactPerson?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  paymentTermsDays?: Maybe<Scalars['Int']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  taxId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type PurchasingVendorLedger = {
  __typename?: 'PurchasingVendorLedger';
  closingBalance?: Maybe<Scalars['Float']['output']>;
  entries?: Maybe<Array<Maybe<PurchasingLedgerEntry>>>;
  openingBalance?: Maybe<Scalars['Float']['output']>;
};

export type PurchasingVendorSpending = {
  __typename?: 'PurchasingVendorSpending';
  invoiceCount?: Maybe<Scalars['Int']['output']>;
  paidAmount?: Maybe<Scalars['Float']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  vendor?: Maybe<PurchasingVendor>;
  vendorId?: Maybe<Scalars['String']['output']>;
};

export type QmsAlertType = {
  __typename?: 'QmsAlertType';
  count?: Maybe<Scalars['Int']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
};

export type QmsAppraisalFiguresType = {
  __typename?: 'QmsAppraisalFiguresType';
  appraised?: Maybe<Scalars['Int']['output']>;
  coveragePercent?: Maybe<Scalars['Float']['output']>;
  probationWithoutAppraisal?: Maybe<Scalars['Int']['output']>;
};

export type QmsCapaFiguresType = {
  __typename?: 'QmsCapaFiguresType';
  awaitingClosure?: Maybe<Scalars['Int']['output']>;
  openNcrs?: Maybe<Scalars['Int']['output']>;
  overdueActions?: Maybe<Scalars['Int']['output']>;
};

export type QmsCompetenceFiguresType = {
  __typename?: 'QmsCompetenceFiguresType';
  coveragePercent?: Maybe<Scalars['Float']['output']>;
  expired?: Maybe<Scalars['Int']['output']>;
  expiring?: Maybe<Scalars['Int']['output']>;
  met?: Maybe<Scalars['Int']['output']>;
  missing?: Maybe<Scalars['Int']['output']>;
  required?: Maybe<Scalars['Int']['output']>;
};

export type QmsDashboardType = {
  __typename?: 'QmsDashboardType';
  alerts?: Maybe<Array<Maybe<QmsAlertType>>>;
  appraisals?: Maybe<QmsAppraisalFiguresType>;
  asOf?: Maybe<Scalars['String']['output']>;
  capa?: Maybe<QmsCapaFiguresType>;
  competence?: Maybe<QmsCompetenceFiguresType>;
  documents?: Maybe<QmsDocumentFiguresType>;
  headcount?: Maybe<Scalars['Int']['output']>;
  people?: Maybe<QmsPeopleFiguresType>;
  perJob?: Maybe<Array<Maybe<QmsJobFiguresType>>>;
  training?: Maybe<QmsTrainingFiguresType>;
};

export type QmsDocumentFiguresType = {
  __typename?: 'QmsDocumentFiguresType';
  acknowledged?: Maybe<Scalars['Int']['output']>;
  acknowledgementPercent?: Maybe<Scalars['Float']['output']>;
  active?: Maybe<Scalars['Int']['output']>;
  audience?: Maybe<Scalars['Int']['output']>;
  reviewDue?: Maybe<Scalars['Int']['output']>;
};

export type QmsJobFiguresType = {
  __typename?: 'QmsJobFiguresType';
  coveragePercent?: Maybe<Scalars['Float']['output']>;
  employees?: Maybe<Scalars['Int']['output']>;
  expired?: Maybe<Scalars['Int']['output']>;
  job?: Maybe<JobType>;
  jobId?: Maybe<Scalars['String']['output']>;
  met?: Maybe<Scalars['Int']['output']>;
  missing?: Maybe<Scalars['Int']['output']>;
  required?: Maybe<Scalars['Int']['output']>;
};

export type QmsPeopleFiguresType = {
  __typename?: 'QmsPeopleFiguresType';
  exits?: Maybe<Scalars['Int']['output']>;
  probationConfirmed?: Maybe<Scalars['Int']['output']>;
  probationExited?: Maybe<Scalars['Int']['output']>;
  probationPassPercent?: Maybe<Scalars['Float']['output']>;
  turnoverPercent?: Maybe<Scalars['Float']['output']>;
};

export type QmsTrainingFiguresType = {
  __typename?: 'QmsTrainingFiguresType';
  effectivenessDue?: Maybe<Scalars['Int']['output']>;
  peopleTrained?: Maybe<Scalars['Int']['output']>;
  sessionsCompleted?: Maybe<Scalars['Int']['output']>;
};

export type Query = {
  __typename?: 'Query';
  adminFaceRecognitionSettings?: Maybe<FaceRecognitionSettingsType>;
  adminKarkunLocations?: Maybe<Array<Maybe<AdminKarkunLocationType>>>;
  adminPeopleRegistrationImageSettings?: Maybe<PeopleRegistrationImageSettingsType>;
  adminPeopleSearchFaceSettings?: Maybe<PeopleSearchFaceSettingsType>;
  adminSampleDataStatus?: Maybe<AdminSampleDataStatus>;
  allAccessiblePhysicalStores?: Maybe<Array<Maybe<PhysicalStore>>>;
  allAppraisalTemplates?: Maybe<Array<Maybe<AppraisalTemplateType>>>;
  allAuditChecklists?: Maybe<Array<Maybe<AuditChecklistType>>>;
  allBenefitTypes?: Maybe<Array<Maybe<BenefitTypeType>>>;
  allBonusTypes?: Maybe<Array<Maybe<BonusTypeType>>>;
  allCities?: Maybe<Array<Maybe<CityType>>>;
  allCityMehfils?: Maybe<Array<Maybe<CityMehfilType>>>;
  allCommitteeFeatures?: Maybe<Array<Maybe<CommitteeFeatureType>>>;
  allCompetencies?: Maybe<Array<Maybe<CompetencyType>>>;
  allDutyLocations?: Maybe<Array<Maybe<DutyLocationType>>>;
  allDutyShifts?: Maybe<Array<Maybe<DutyShiftType>>>;
  allHrDocuments?: Maybe<Array<Maybe<HrDocumentType>>>;
  allHrKarkunAuditChecklists?: Maybe<Array<Maybe<HrKarkunAuditChecklistType>>>;
  allHrKarkunCompetencies?: Maybe<Array<Maybe<HrKarkunCompetencyType>>>;
  allHrKarkunDocumentDuties?: Maybe<Array<Maybe<DutyType>>>;
  allHrKarkunDocumentTeams?: Maybe<Array<Maybe<TeamType>>>;
  allHrKarkunDocuments?: Maybe<Array<Maybe<HrKarkunDocumentType>>>;
  allHrKarkunInductionTemplates?: Maybe<Array<Maybe<HrKarkunInductionTemplateType>>>;
  allHrKarkunTrainingCourses?: Maybe<Array<Maybe<HrKarkunTrainingCourseType>>>;
  allInductionTemplates?: Maybe<Array<Maybe<InductionTemplateType>>>;
  allJobDefinitions?: Maybe<Array<Maybe<JobDefinitionType>>>;
  allJobs?: Maybe<Array<Maybe<JobType>>>;
  allLeaveTypes?: Maybe<Array<Maybe<LeaveTypeType>>>;
  allMSDuties?: Maybe<Array<Maybe<DutyType>>>;
  allMehfilCoordinationLocations?: Maybe<Array<Maybe<MehfilCoordinationLocationType>>>;
  allMehfilCoordinationTeamMembers?: Maybe<Array<Maybe<MehfilCoordinationTeamMemberType>>>;
  allMehfilDuties?: Maybe<Array<Maybe<MehfilDutyType>>>;
  allOrgLocations?: Maybe<Array<Maybe<OrgLocationType>>>;
  allPeopleTags?: Maybe<Array<Maybe<PeopleTagType>>>;
  allSecurityAreas?: Maybe<Array<Maybe<SecurityAreaType>>>;
  allSecurityBooths?: Maybe<Array<Maybe<SecurityBoothType>>>;
  allSecurityEventDuties?: Maybe<Array<Maybe<SecurityEventDutyType>>>;
  allSecurityEventLangarDishes?: Maybe<Array<Maybe<SecurityEventLangarDishType>>>;
  allSecurityEventLangarLocations?: Maybe<Array<Maybe<SecurityEventLangarLocationType>>>;
  allSecurityEvents?: Maybe<Array<Maybe<SecurityEventType>>>;
  allSecurityIncidentCategories?: Maybe<Array<Maybe<SecurityIncidentCategoryType>>>;
  allSecurityInspectionChecklists?: Maybe<Array<Maybe<SecurityInspectionChecklistType>>>;
  allSecurityServerChannels?: Maybe<Array<Maybe<SecurityServerChannelType>>>;
  allTeams?: Maybe<Array<Maybe<TeamType>>>;
  allTrainingCourses?: Maybe<Array<Maybe<TrainingCourseType>>>;
  appraisalById?: Maybe<HrAppraisalType>;
  appraisalsByPersonId?: Maybe<Array<Maybe<HrAppraisalType>>>;
  bonusLinesByPersonId?: Maybe<Array<Maybe<BonusLineType>>>;
  bonusRunById?: Maybe<BonusRunType>;
  checkSecurityRestrictions?: Maybe<Array<Maybe<SecurityRestrictionMatchType>>>;
  cityById?: Maybe<CityType>;
  cityMehfilsByCityId?: Maybe<Array<Maybe<CityMehfilType>>>;
  committeeById?: Maybe<CommitteeType>;
  committeeMembers?: Maybe<CommitteeMembersPageType>;
  committeesByLocationId?: Maybe<Array<Maybe<CommitteeType>>>;
  competenceGaps?: Maybe<Array<Maybe<CompetenceCellType>>>;
  correspondenceActiveConversations?: Maybe<Array<CorrespondenceConversationType>>;
  correspondenceAiChatById?: Maybe<CorrespondenceAiChatType>;
  correspondenceAiChats?: Maybe<Array<CorrespondenceAiChatType>>;
  correspondenceAiQueryResult?: Maybe<CorrespondenceAiQueryResultType>;
  correspondenceAiStatus?: Maybe<CorrespondenceAiStatusType>;
  correspondenceConversationById?: Maybe<CorrespondenceConversationType>;
  correspondenceConversationTimeline?: Maybe<Array<CorrespondenceEntryType>>;
  correspondenceFilledQuestionnaires?: Maybe<Array<CorrespondenceFilledQuestionnaireType>>;
  correspondenceIssueCategories?: Maybe<Array<CorrespondenceIssueCategoryType>>;
  correspondenceLibraryResponseById?: Maybe<CorrespondenceLibraryResponseType>;
  correspondenceLibraryResponses?: Maybe<Array<CorrespondenceLibraryResponseType>>;
  correspondenceLibraryResponsesToUse?: Maybe<Array<CorrespondenceLibraryResponseType>>;
  correspondencePermissionAssignments?: Maybe<Array<Maybe<CorrespondencePermissionGroup>>>;
  correspondencePersonById?: Maybe<CorrespondencePersonType>;
  correspondencePersonConversations?: Maybe<Array<CorrespondenceConversationType>>;
  correspondencePersonLookup?: Maybe<Array<CorrespondencePersonType>>;
  correspondencePersonPeghamTokens?: Maybe<Array<CorrespondencePeghamTokenType>>;
  correspondenceQuestionnaireById?: Maybe<CorrespondenceQuestionnaireType>;
  correspondenceQuestionnaireOptions?: Maybe<Array<CorrespondenceQuestionnaireNameType>>;
  correspondenceQuestionnaires?: Maybe<Array<CorrespondenceQuestionnaireType>>;
  correspondenceQuestionnairesToAsk?: Maybe<Array<CorrespondenceQuestionnaireToAskType>>;
  correspondenceRelationships?: Maybe<Array<CorrespondenceRelationshipType>>;
  correspondenceRequestedQuestionnaires?: Maybe<Array<CorrespondenceRequestedQuestionnaireType>>;
  correspondenceUserGroups?: Maybe<Array<Maybe<CorrespondenceUserGroup>>>;
  currentUser?: Maybe<UserType>;
  deletedPersonById?: Maybe<PersonType>;
  deletedPersonRelationCounts?: Maybe<Array<PersonRelationCounts>>;
  disciplinaryActionsByPersonId?: Maybe<Array<Maybe<DisciplinaryActionType>>>;
  distinctCities?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  distinctCountries?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  distinctPurchasingRequisitionRequestedFor?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  distinctRegions?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  distinctStayAllowedBy?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  duplicateCnics?: Maybe<Array<Maybe<DuplicatePersonGroupType>>>;
  duplicatePersonById?: Maybe<PersonType>;
  duplicatePersonRelationCounts?: Maybe<Array<PersonRelationCounts>>;
  duplicatePhoneNumbers?: Maybe<Array<Maybe<DuplicatePersonGroupType>>>;
  dutyAttendanceSheet?: Maybe<Array<Maybe<DutyAttendanceSheetRowType>>>;
  dutyPlanDays?: Maybe<DutyPlanDaysType>;
  dutyPlanWeek?: Maybe<DutyPlanWeekType>;
  employeeAttendanceSheet?: Maybe<Array<Maybe<EmployeeAttendanceSheetRowType>>>;
  employeeCompetencesByPersonId?: Maybe<Array<Maybe<EmployeeCompetenceType>>>;
  employeeInduction?: Maybe<InductionType>;
  employmentEventsByPersonId?: Maybe<Array<Maybe<EmploymentEventType>>>;
  hrAiConversationById?: Maybe<HrAiConversationType>;
  hrAiConversations?: Maybe<Array<Maybe<HrAiConversationType>>>;
  hrAiQueryResult?: Maybe<HrAiQueryResultType>;
  hrAiSettings?: Maybe<HrAiSettingsType>;
  hrAiStatus?: Maybe<HrAiStatusType>;
  hrAiUsageSummary?: Maybe<HrAiUsageSummaryType>;
  hrAuditById?: Maybe<HrAuditType>;
  hrDocumentAcknowledgementStatus?: Maybe<Array<Maybe<HrDocumentAudienceType>>>;
  hrDocumentById?: Maybe<HrDocumentType>;
  hrDocumentRevisionById?: Maybe<HrDocumentRevisionType>;
  hrDocumentRevisionsPendingCounts?: Maybe<Array<Maybe<HrDocumentPendingCountType>>>;
  hrDocumentsByPersonId?: Maybe<Array<Maybe<PersonHrDocumentType>>>;
  hrEmployeeById?: Maybe<HrEmployeeType>;
  hrEmployeeConfirmationInfo?: Maybe<HrEmployeeConfirmationInfoType>;
  hrEmployeeExitInfo?: Maybe<HrEmployeeExitInfoType>;
  hrEmployeesById?: Maybe<Array<Maybe<HrEmployeeType>>>;
  hrEmployeesPermissionAssignments?: Maybe<Array<Maybe<HrPermissionGroup>>>;
  hrEmployeesUserGroups?: Maybe<Array<Maybe<HrUserGroup>>>;
  hrEmploymentSettings?: Maybe<HrEmploymentSettingsType>;
  hrFileDownload?: Maybe<HrFileDownloadType>;
  hrFiles?: Maybe<Array<Maybe<HrFileType>>>;
  hrJobEmployees?: Maybe<Array<Maybe<HrEmployeeType>>>;
  hrKarkunAiConversationById?: Maybe<HrKarkunAiConversationType>;
  hrKarkunAiConversations?: Maybe<Array<Maybe<HrKarkunAiConversationType>>>;
  hrKarkunAiQueryResult?: Maybe<HrKarkunAiQueryResultType>;
  hrKarkunAiStatus?: Maybe<HrKarkunAiStatusType>;
  hrKarkunAuditById?: Maybe<HrKarkunAuditType>;
  hrKarkunById?: Maybe<PersonType>;
  hrKarkunCompetenceGaps?: Maybe<Array<Maybe<HrKarkunCompetenceCellType>>>;
  hrKarkunCompetencesByPersonId?: Maybe<Array<Maybe<HrKarkunCompetenceType>>>;
  hrKarkunDocumentAcknowledgementStatus?: Maybe<Array<Maybe<HrKarkunDocumentAudienceType>>>;
  hrKarkunDocumentById?: Maybe<HrKarkunDocumentType>;
  hrKarkunDocumentRevisionById?: Maybe<HrKarkunDocumentRevisionType>;
  hrKarkunDocumentsByPersonId?: Maybe<Array<Maybe<PersonHrKarkunDocumentType>>>;
  hrKarkunDutyCompetenceWarnings?: Maybe<Array<Maybe<HrKarkunDutyCompetenceWarningType>>>;
  hrKarkunFileDownload?: Maybe<HrKarkunFileDownloadType>;
  hrKarkunFiles?: Maybe<Array<Maybe<HrKarkunFileType>>>;
  hrKarkunInduction?: Maybe<HrKarkunInductionType>;
  hrKarkunInductionsByPersonId?: Maybe<Array<Maybe<HrKarkunInductionType>>>;
  hrKarkunNcrById?: Maybe<HrKarkunNcrType>;
  hrKarkunQmsAlerts?: Maybe<Array<Maybe<HrKarkunQmsAlertType>>>;
  hrKarkunQmsDashboard?: Maybe<HrKarkunQmsDashboardType>;
  hrKarkunQmsSettings?: Maybe<HrKarkunQmsSettingsType>;
  hrKarkunServiceRecord?: Maybe<HrKarkunServiceRecordType>;
  hrKarkunSkillsMatrix?: Maybe<HrKarkunSkillsMatrixType>;
  hrKarkunSopRuleById?: Maybe<HrKarkunSopRuleType>;
  hrKarkunSopRules?: Maybe<Array<Maybe<HrKarkunSopRuleType>>>;
  hrKarkunTrainingNeeds?: Maybe<Array<Maybe<HrKarkunTrainingNeedType>>>;
  hrKarkunTrainingSessionById?: Maybe<HrKarkunTrainingSessionType>;
  hrKarkunTrainingSessionsByPersonId?: Maybe<Array<Maybe<HrKarkunTrainingSessionType>>>;
  hrKarkunsById?: Maybe<Array<Maybe<PersonType>>>;
  hrKarkunsPermissionAssignments?: Maybe<Array<Maybe<HrPermissionGroup>>>;
  hrKarkunsUserGroups?: Maybe<Array<Maybe<HrUserGroup>>>;
  hrLoanById?: Maybe<HrLoanType>;
  hrLoanWriteOffById?: Maybe<HrLoanWriteOffType>;
  hrLoansByPersonId?: Maybe<Array<Maybe<HrLoanType>>>;
  hrPersonLoanSummary?: Maybe<HrPersonLoanSummaryType>;
  hrQmsSettings?: Maybe<HrQmsSettingsType>;
  hrSopRuleById?: Maybe<HrSopRuleType>;
  hrSopRules?: Maybe<Array<Maybe<HrSopRuleType>>>;
  isJobProcessorActive?: Maybe<Scalars['Boolean']['output']>;
  issuanceFormById?: Maybe<IssuanceForm>;
  issuanceFormsByMonth?: Maybe<Array<Maybe<IssuanceForm>>>;
  issuanceFormsByStockItem?: Maybe<Array<Maybe<IssuanceForm>>>;
  issuedVisitorCardsByVisitorId?: Maybe<Array<Maybe<VisitorCardType>>>;
  itemCategoriesByPhysicalStoreId?: Maybe<Array<Maybe<ItemCategory>>>;
  itemCategoryById?: Maybe<ItemCategory>;
  jobById?: Maybe<JobType>;
  jobRosterDays?: Maybe<EmployeeRosterDaysType>;
  karkunDutyAttendanceSheet?: Maybe<Array<Maybe<DutyAttendanceSheetRowType>>>;
  leaveAdjustmentsByPersonId?: Maybe<Array<Maybe<LeaveAdjustmentType>>>;
  leaveBalances?: Maybe<Array<Maybe<LeaveBalanceType>>>;
  leaveDaysCount?: Maybe<Scalars['Float']['output']>;
  leaveRequestById?: Maybe<LeaveRequestType>;
  leaveTypeById?: Maybe<LeaveTypeType>;
  locationById?: Maybe<Location>;
  locationsByPhysicalStoreId?: Maybe<Array<Maybe<Location>>>;
  managedCorrespondenceIssueCategories?: Maybe<Array<CorrespondenceIssueCategoryType>>;
  managedPhysicalStoreById?: Maybe<PhysicalStore>;
  managedPhysicalStores?: Maybe<Array<Maybe<PhysicalStore>>>;
  mehfilCoordinationKarkunById?: Maybe<PersonType>;
  mehfilCoordinationLocationById?: Maybe<MehfilCoordinationLocationType>;
  mehfilCoordinationPermissionAssignments?: Maybe<Array<Maybe<MehfilCoordinationPermissionGroup>>>;
  mehfilCoordinationUserGroups?: Maybe<Array<Maybe<MehfilCoordinationUserGroup>>>;
  mehfilCoordinationVisitById?: Maybe<MehfilCoordinationVisitType>;
  mehfilCoordinationVisitCalendar?: Maybe<Array<MehfilCoordinationVisitType>>;
  myAppraisal?: Maybe<MyAppraisalType>;
  myAppraisals?: Maybe<Array<Maybe<MyAppraisalType>>>;
  myAttendanceDay?: Maybe<MyAttendanceDayType>;
  myCommitteeLocations?: Maybe<Array<Maybe<WorkspaceLocationType>>>;
  myCommittees?: Maybe<Array<Maybe<WorkspaceCommitteeType>>>;
  myCompetences?: Maybe<Array<Maybe<MyCompetenceType>>>;
  myDiscussionUnreadCounts?: Maybe<Array<Maybe<DiscussionUnreadCountType>>>;
  myDuties: Array<Maybe<DaMyDutyType>>;
  myDutiesAttendanceLocations: Array<Maybe<DaMyLocationType>>;
  myEmploymentDetails?: Maybe<MyEmploymentDetailsType>;
  myEmploymentEvents?: Maybe<Array<Maybe<MyEmploymentEventType>>>;
  myHrDocument?: Maybe<MyHrDocumentType>;
  myHrDocuments?: Maybe<Array<Maybe<MyHrDocumentType>>>;
  myLeave?: Maybe<MyLeaveType>;
  myLeaveRequest?: Maybe<MyLeaveRequestType>;
  myMehfilDetailsLocations: Array<Maybe<MyMehfilDetailsLocationType>>;
  myMehfilKarkunsLocations: Array<Maybe<MyMehfilKarkunsLocationType>>;
  myMehfilPermissionsLocations: Array<Maybe<MyMehfilPermissionsLocationType>>;
  myNotificationCounts?: Maybe<Array<Maybe<NotificationCountType>>>;
  myNotifications?: Maybe<Array<Maybe<NotificationType>>>;
  myPay?: Maybe<MyPayType>;
  mySalary?: Maybe<MySalaryType>;
  myTrainingSessions?: Maybe<Array<Maybe<MyTrainingSessionType>>>;
  myTrustedDevices?: Maybe<Array<Maybe<TrustedDeviceType>>>;
  ncrById?: Maybe<NcrType>;
  orgLocationById?: Maybe<OrgLocationType>;
  orgLocationFeaturePermissions?: Maybe<Array<Maybe<OrgLocationFeaturePermissionsType>>>;
  outstandingBaggageCards?: Maybe<Array<Maybe<VisitorCardType>>>;
  outstandingParkingCards?: Maybe<Array<Maybe<VisitorCardType>>>;
  pagedAdminUserKarkuns?: Maybe<PagedPickerPersonType>;
  pagedAppraisalEmployees?: Maybe<PagedPickerPersonType>;
  pagedAppraisalReviewers?: Maybe<PagedPickerPersonType>;
  pagedAppraisals?: Maybe<PagedHrAppraisalType>;
  pagedBonusRuns?: Maybe<PagedBonusRunType>;
  pagedCities?: Maybe<PagedCityType>;
  pagedCorrespondenceConversations?: Maybe<PagedCorrespondenceConversationType>;
  pagedCorrespondenceConversationsInState?: Maybe<PagedCorrespondenceConversationType>;
  pagedCorrespondencePeghamTokens?: Maybe<PagedCorrespondencePeghamTokenType>;
  pagedCorrespondencePeople?: Maybe<PagedCorrespondencePersonType>;
  pagedCorrespondencePermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedDeletedPeople?: Maybe<PagedPeopleType>;
  pagedExpiringCompetences?: Maybe<PagedEmployeeCompetenceType>;
  pagedFreeFormCities?: Maybe<PagedFreeFormCity>;
  pagedFreeFormCountries?: Maybe<PagedFreeFormValue>;
  pagedHrAuditors?: Maybe<PagedPickerPersonType>;
  pagedHrAudits?: Maybe<PagedHrAuditType>;
  pagedHrBonusEmployees?: Maybe<PagedPickerPersonType>;
  pagedHrDocumentEmployees?: Maybe<PagedPickerPersonType>;
  pagedHrDocumentOwners?: Maybe<PagedPickerPersonType>;
  pagedHrDocuments?: Maybe<PagedHrDocumentType>;
  pagedHrEmployeeCandidateKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrEmployees?: Maybe<PagedHrEmployeeType>;
  pagedHrEmployeesAuditLogs?: Maybe<PagedAuditLogType>;
  pagedHrEmployeesPermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunAuditors?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunAudits?: Maybe<PagedHrKarkunAuditType>;
  pagedHrKarkunCandidatePeople?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunDocumentKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunDocumentOwners?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunDocuments?: Maybe<PagedHrKarkunDocumentType>;
  pagedHrKarkunExpiringCompetences?: Maybe<PagedHrKarkunCompetenceType>;
  pagedHrKarkunNcrKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunNcrs?: Maybe<PagedHrKarkunNcrType>;
  pagedHrKarkunSopFindings?: Maybe<PagedHrKarkunSopFindingType>;
  pagedHrKarkunTrainingKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrKarkunTrainingSessions?: Maybe<PagedHrKarkunTrainingSessionType>;
  pagedHrKarkunTrainingTrainers?: Maybe<PagedPickerPersonType>;
  pagedHrKarkuns?: Maybe<PagedKarkunType>;
  pagedHrKarkunsAuditLogs?: Maybe<PagedAuditLogType>;
  pagedHrKarkunsPermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrLeaveConfirmationKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrLeaveEmployees?: Maybe<PagedPickerPersonType>;
  pagedHrLoanEmployees?: Maybe<PagedPickerPersonType>;
  pagedHrLoanWriteOffs?: Maybe<PagedHrLoanWriteOffType>;
  pagedHrLoans?: Maybe<PagedHrLoanType>;
  pagedHrPickerKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrReportsToKarkuns?: Maybe<PagedPickerPersonType>;
  pagedHrSopFindings?: Maybe<PagedHrSopFindingType>;
  pagedHrTrainingEmployees?: Maybe<PagedPickerPersonType>;
  pagedHrTrainingTrainers?: Maybe<PagedPickerPersonType>;
  pagedIssuanceForms?: Maybe<PagedIssuanceForm>;
  pagedJobLogs?: Maybe<PagedJobLogsType>;
  pagedLeaveRequests?: Maybe<PagedLeaveRequestType>;
  pagedLinkableUsers?: Maybe<PagedUserType>;
  pagedMehfilCoordinationKarkunCandidatePeople?: Maybe<PagedPickerPersonType>;
  pagedMehfilCoordinationKarkuns?: Maybe<PagedKarkunType>;
  pagedMehfilCoordinationPermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedMehfilCoordinationTeamKarkuns?: Maybe<PagedPickerPersonType>;
  pagedMehfilCoordinationVisitActionItems?: Maybe<PagedMehfilCoordinationVisitActionItemType>;
  pagedMehfilCoordinationVisitKarkuns?: Maybe<PagedPickerPersonType>;
  pagedMehfilCoordinationVisitTravellerKarkuns?: Maybe<PagedPickerPersonType>;
  pagedMehfilCoordinationVisits?: Maybe<PagedMehfilCoordinationVisitType>;
  pagedMehfilKarkuns: PagedMehfilLocationKarkunType;
  pagedNcrEmployees?: Maybe<PagedPickerPersonType>;
  pagedNcrs?: Maybe<PagedNcrType>;
  pagedOrgLocationKarkuns?: Maybe<PagedPickerPersonType>;
  pagedOrgLocationObserverKarkuns?: Maybe<PagedPickerPersonType>;
  pagedOrgLocationUsers?: Maybe<PagedUserType>;
  pagedPendingHrDocumentRevisions?: Maybe<PagedHrDocumentRevisionType>;
  pagedPurchaseForms?: Maybe<PagedPurchaseForm>;
  pagedPurchasingAuditLogs?: Maybe<PagedAuditLogType>;
  pagedPurchasingCatalogItems?: Maybe<PagedPurchasingCatalogItems>;
  pagedPurchasingCustodianKarkuns?: Maybe<PagedPickerPersonType>;
  pagedPurchasingInvoices?: Maybe<PagedPurchasingInvoices>;
  pagedPurchasingKarkuns?: Maybe<PagedPickerPersonType>;
  pagedPurchasingOrders?: Maybe<PagedPurchasingOrders>;
  pagedPurchasingPayments?: Maybe<PagedPurchasingPayments>;
  pagedPurchasingPermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedPurchasingPettyCashExpenseHeads?: Maybe<PagedPurchasingPettyCashExpenseHeads>;
  pagedPurchasingPettyCashFunds?: Maybe<PagedPurchasingPettyCashFunds>;
  pagedPurchasingPettyCashReplenishments?: Maybe<PagedPurchasingPettyCashReplenishments>;
  pagedPurchasingPettyCashVouchers?: Maybe<PagedPurchasingPettyCashVouchers>;
  pagedPurchasingProjects?: Maybe<PagedPurchasingProjects>;
  pagedPurchasingQuotes?: Maybe<PagedPurchasingQuotes>;
  pagedPurchasingReceipts?: Maybe<PagedPurchasingReceipts>;
  pagedPurchasingRequisitions?: Maybe<PagedPurchasingRequisitions>;
  pagedPurchasingVendors?: Maybe<PagedPurchasingVendors>;
  pagedSalariesByKarkun?: Maybe<PagedSalaryType>;
  pagedScheduledJobs?: Maybe<PagedScheduledJobsType>;
  pagedSecurityAuditLogs?: Maybe<PagedAuditLogType>;
  pagedSecurityCardPeople?: Maybe<PagedSecurityCardPersonType>;
  pagedSecurityDrills?: Maybe<PagedSecurityDrillType>;
  pagedSecurityEventPeople?: Maybe<PagedPickerPersonType>;
  pagedSecurityIncidentPeople?: Maybe<PagedPickerPersonType>;
  pagedSecurityIncidents?: Maybe<PagedSecurityIncidentType>;
  pagedSecurityInspections?: Maybe<PagedSecurityInspectionType>;
  pagedSecurityLogs?: Maybe<PagedSecurityLogType>;
  pagedSecurityLostFoundItems?: Maybe<PagedSecurityLostFoundItemType>;
  pagedSecurityPermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedSecurityQmsPeople?: Maybe<PagedPickerPersonType>;
  pagedSecurityRestrictionPeople?: Maybe<PagedPickerPersonType>;
  pagedSecurityRestrictions?: Maybe<PagedSecurityRestrictionType>;
  pagedSecurityRisks?: Maybe<PagedSecurityRiskType>;
  pagedSecurityServerAlertGroups?: Maybe<PagedSecurityServerAlertGroupType>;
  pagedSecurityServerAlerts?: Maybe<PagedSecurityServerAlertType>;
  pagedSecurityServerProfiles?: Maybe<PagedSecurityServerProfileType>;
  pagedSecurityVisitors?: Maybe<PagedVisitorType>;
  pagedStockAdjustments?: Maybe<PagedStockAdjustment>;
  pagedStockItems?: Maybe<PagedStockItem>;
  pagedStoreKarkuns?: Maybe<PagedPickerPersonType>;
  pagedStoreOrders?: Maybe<PagedStoreOrders>;
  pagedStorePermissionKarkuns?: Maybe<PagedPickerPersonType>;
  pagedStoreReceipts?: Maybe<PagedStoreReceipts>;
  pagedStoreRequisitions?: Maybe<PagedPurchasingRequisitions>;
  pagedTrainingSessions?: Maybe<PagedTrainingSessionType>;
  pagedUserGroups?: Maybe<PagedUserGroupType>;
  pagedUsers?: Maybe<PagedUserType>;
  pagedVisitorCardsByVisitorId?: Maybe<PagedVisitorCardType>;
  pagedVisitorReport?: Maybe<PagedVisitorReportType>;
  pagedVisitorStays?: Maybe<PagedVisitorStayType>;
  pagedVisitorStaysByVisitorId?: Maybe<PagedVisitorStayType>;
  pagedWorkspaceCommitteeKarkuns?: Maybe<PagedPickerPersonType>;
  pagedWorkspaceDaKarkuns?: Maybe<PagedPickerPersonType>;
  pagedWorkspaceMehfilPermissionsKarkuns?: Maybe<PagedPickerPersonType>;
  physicalStoreAccess?: Maybe<Array<Maybe<StorePermissionHolders>>>;
  physicalStoreById?: Maybe<PhysicalStore>;
  probationAppraisal?: Maybe<HrAppraisalType>;
  purchaseFormById?: Maybe<PurchaseForm>;
  purchaseFormsByMonth?: Maybe<Array<Maybe<PurchaseForm>>>;
  purchaseFormsByStockItem?: Maybe<Array<Maybe<PurchaseForm>>>;
  purchasingAttachmentDownload?: Maybe<PurchasingAttachmentDownload>;
  purchasingAttachments?: Maybe<Array<Maybe<PurchasingAttachment>>>;
  purchasingCatalogItemById?: Maybe<PurchasingCatalogItem>;
  purchasingDashboard?: Maybe<PurchasingDashboard>;
  purchasingInvoiceById?: Maybe<PurchasingInvoice>;
  purchasingOpenOrders?: Maybe<Array<Maybe<PurchasingOpenOrder>>>;
  purchasingOrderById?: Maybe<PurchasingOrder>;
  purchasingPayablesAging?: Maybe<Array<Maybe<PurchasingPayablesAgingRow>>>;
  purchasingPaymentById?: Maybe<PurchasingPayment>;
  purchasingPermissionAssignments?: Maybe<Array<Maybe<PurchasingPermissionGroup>>>;
  purchasingPettyCashExpenseHeadById?: Maybe<PurchasingPettyCashExpenseHead>;
  purchasingPettyCashFundById?: Maybe<PurchasingPettyCashFund>;
  purchasingPettyCashLedger?: Maybe<PurchasingPettyCashLedger>;
  purchasingPettyCashReplenishmentById?: Maybe<PurchasingPettyCashReplenishment>;
  purchasingPettyCashVoucherById?: Maybe<PurchasingPettyCashVoucher>;
  purchasingProjectById?: Maybe<PurchasingProject>;
  purchasingProjectDashboard?: Maybe<PurchasingProjectDashboard>;
  purchasingProjectOptions?: Maybe<Array<Maybe<PurchasingProject>>>;
  purchasingQuoteById?: Maybe<PurchasingQuote>;
  purchasingReceiptById?: Maybe<PurchasingReceipt>;
  purchasingRequisitionById?: Maybe<PurchasingRequisition>;
  purchasingSpendingByMonth?: Maybe<Array<Maybe<PurchasingMonthlySpending>>>;
  purchasingSpendingByVendor?: Maybe<Array<Maybe<PurchasingVendorSpending>>>;
  purchasingUserGroups?: Maybe<Array<Maybe<PurchasingUserGroup>>>;
  purchasingVendorById?: Maybe<PurchasingVendor>;
  purchasingVendorLedger?: Maybe<PurchasingVendorLedger>;
  qmsDashboard?: Maybe<QmsDashboardType>;
  recentVisitorCardsByBoothId?: Maybe<Array<Maybe<VisitorCardType>>>;
  recentVisitorStaysByBoothId?: Maybe<Array<Maybe<VisitorStayType>>>;
  referenceCityMehfilLocations?: Maybe<Array<Maybe<ReferenceOrgLocationType>>>;
  referenceCommitteesByLocation?: Maybe<Array<Maybe<ReferenceCommitteeType>>>;
  referenceDutyShifts?: Maybe<Array<Maybe<ReferenceDutyShiftType>>>;
  referenceJobs?: Maybe<Array<Maybe<ReferenceJobType>>>;
  referenceMsDuties?: Maybe<Array<Maybe<ReferenceDutyType>>>;
  referenceOrgLocations?: Maybe<Array<Maybe<ReferenceOrgLocationType>>>;
  referencePhysicalStores?: Maybe<Array<Maybe<ReferencePhysicalStoreType>>>;
  referenceStockItems?: Maybe<Array<Maybe<ReferenceStockItemType>>>;
  salariesByIds?: Maybe<Array<Maybe<SalaryType>>>;
  salariesByMonth?: Maybe<Array<Maybe<SalaryType>>>;
  securityAiChatById?: Maybe<SecurityAiChatType>;
  securityAiChats?: Maybe<Array<SecurityAiChatType>>;
  securityAiQueryResult?: Maybe<SecurityAiQueryResultType>;
  securityAiStatus?: Maybe<SecurityAiStatusType>;
  securityBoothById?: Maybe<SecurityBoothType>;
  securityCards?: Maybe<SecurityCardsType>;
  securityDrillById?: Maybe<SecurityDrillType>;
  securityEventById?: Maybe<SecurityEventType>;
  securityEventDutyById?: Maybe<SecurityEventDutyType>;
  securityEventIncidentReport?: Maybe<SecurityEventIncidentReportType>;
  securityEventKarkunByBarcodeId?: Maybe<SecurityEventKarkunType>;
  securityEventKarkunsByEventId?: Maybe<Array<Maybe<SecurityEventKarkunType>>>;
  securityEventKarkunsByIds?: Maybe<Array<Maybe<SecurityEventKarkunType>>>;
  securityEventLangarDishById?: Maybe<SecurityEventLangarDishType>;
  securityEventLangarLocationById?: Maybe<SecurityEventLangarLocationType>;
  securityEventRiskAssessment?: Maybe<SecurityEventRiskAssessmentType>;
  securityFaceVectorFromImage?: Maybe<FaceVectorResultType>;
  securityFileDownload?: Maybe<SecurityFileDownloadType>;
  securityFiles?: Maybe<Array<Maybe<SecurityFileType>>>;
  securityIncidentById?: Maybe<SecurityIncidentType>;
  securityIncidentRiskOptions?: Maybe<Array<Maybe<SecurityIncidentRiskType>>>;
  securityInspectionById?: Maybe<SecurityInspectionType>;
  securityLogUsers: Array<SecurityLogUserOption>;
  securityLostFoundItemById?: Maybe<SecurityLostFoundItemType>;
  securityLostFoundMatchCandidates?: Maybe<Array<Maybe<SecurityLostFoundItemType>>>;
  securityPermissionAssignments?: Maybe<Array<Maybe<SecurityPermissionGroup>>>;
  securityQmsDashboard?: Maybe<SecurityQmsDashboardType>;
  securityQmsSettings?: Maybe<SecurityQmsSettingsType>;
  securityReadCardBarcode?: Maybe<Scalars['String']['output']>;
  securityReadIdCard?: Maybe<IdCardReadResultType>;
  securityRestrictionById?: Maybe<SecurityRestrictionType>;
  securityRestrictionOverrides?: Maybe<Array<Maybe<SecurityRestrictionOverrideType>>>;
  securityRiskById?: Maybe<SecurityRiskType>;
  securityServerAlertById?: Maybe<SecurityServerAlertType>;
  securityServerAlertSyncStatus?: Maybe<SecurityServerAlertSyncStatusType>;
  securityServerChannelById?: Maybe<SecurityServerChannelType>;
  securityServerProfileById?: Maybe<SecurityServerProfileType>;
  securityServerUsageStats?: Maybe<SecurityServerUsageSummaryType>;
  securityUserGroups?: Maybe<Array<Maybe<SecurityUserGroup>>>;
  securityVisitorByCnic?: Maybe<PersonType>;
  securityVisitorById?: Maybe<PersonType>;
  securityVisitorsByFaceVector?: Maybe<Array<Maybe<VisitorFaceMatchType>>>;
  skillsMatrix?: Maybe<SkillsMatrixType>;
  stockAdjustmentById?: Maybe<StockAdjustment>;
  stockAdjustmentsByStockItem?: Maybe<Array<Maybe<StockAdjustment>>>;
  stockItemById?: Maybe<StockItem>;
  stockItemsById?: Maybe<Array<Maybe<StockItem>>>;
  storeOrderById?: Maybe<StoreOrder>;
  storeOrdersByRequisition?: Maybe<Array<Maybe<StoreOrder>>>;
  storeReceiptById?: Maybe<StoreReceipt>;
  storeRequisitionById?: Maybe<PurchasingRequisition>;
  storeUserGroups?: Maybe<Array<Maybe<StoreUserGroup>>>;
  trainingNeeds?: Maybe<Array<Maybe<TrainingNeedType>>>;
  trainingSessionById?: Maybe<TrainingSessionType>;
  trainingSessionsByPersonId?: Maybe<Array<Maybe<TrainingSessionType>>>;
  userAccountAvailability: UserAccountAvailabilityType;
  userById?: Maybe<UserType>;
  userGroupById?: Maybe<UserGroupType>;
  userNames?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  userTrustedDevices?: Maybe<Array<Maybe<TrustedDeviceType>>>;
  vendorById?: Maybe<Vendor>;
  vendorsByPhysicalStoreId?: Maybe<Array<Maybe<Vendor>>>;
  visitorCardByBagLocation?: Maybe<VisitorCardType>;
  visitorCardById?: Maybe<VisitorCardType>;
  visitorCardByNumber?: Maybe<VisitorCardType>;
  visitorStayById?: Maybe<VisitorStayType>;
  visitorStayByNumber?: Maybe<VisitorStayType>;
  workspaceCommitteeById?: Maybe<WorkspaceCommitteeType>;
  workspaceDaAccess?: Maybe<DaAccessType>;
  workspaceDaAttendanceSheet?: Maybe<Array<Maybe<DaAttendanceSheetRowType>>>;
  workspaceDaDuties?: Maybe<Array<Maybe<DaDutyType>>>;
  workspaceDaDutyById?: Maybe<DaDutyType>;
  workspaceDaMehfilDuties?: Maybe<Array<Maybe<DaMehfilDutyType>>>;
  workspaceDaPlanDays?: Maybe<DaPlanDaysType>;
  workspaceDashboard?: Maybe<WorkspaceDashboardType>;
  workspaceDiscussionInfo?: Maybe<DiscussionInfoType>;
  workspaceDiscussionMembers?: Maybe<Array<Maybe<DiscussionMemberType>>>;
  workspaceDiscussionOlderMessages?: Maybe<DiscussionMessagePageType>;
  workspaceDiscussionPinnedMessages?: Maybe<Array<Maybe<DiscussionMessageType>>>;
  workspaceDiscussionSearchMessages?: Maybe<DiscussionMessagePageType>;
  workspaceDiscussionStarredMessages?: Maybe<Array<Maybe<DiscussionMessageType>>>;
  workspaceDiscussionSync?: Maybe<DiscussionSyncType>;
  workspaceDiscussionThreadMessages?: Maybe<Array<Maybe<DiscussionMessageType>>>;
  workspaceDiscussionVideoCallInfo?: Maybe<DiscussionVideoCallInfoType>;
  workspaceDocumentActivity?: Maybe<Array<Maybe<WorkspaceDocumentActivityType>>>;
  workspaceDocumentById?: Maybe<WorkspaceDocumentType>;
  workspaceDocumentFolderContents?: Maybe<WorkspaceDocumentFolderContentsType>;
  workspaceDocumentFolders?: Maybe<Array<Maybe<WorkspaceDocumentFolderType>>>;
  workspaceDocumentSearch?: Maybe<PagedWorkspaceDocumentType>;
  workspaceDocumentTrash?: Maybe<WorkspaceDocumentTrashType>;
  workspaceDocumentVersions?: Maybe<Array<Maybe<WorkspaceDocumentVersionType>>>;
  workspaceDocumentsInfo?: Maybe<WorkspaceDocumentsInfoType>;
  workspaceMeetingActionItems?: Maybe<PagedWorkspaceMeetingActionItemType>;
  workspaceMeetingActivity?: Maybe<Array<Maybe<WorkspaceMeetingActivityType>>>;
  workspaceMeetingAttachments?: Maybe<Array<Maybe<WorkspaceMeetingAttachmentType>>>;
  workspaceMeetingById?: Maybe<WorkspaceMeetingType>;
  workspaceMeetingMembers?: Maybe<Array<Maybe<WorkspaceMeetingMemberType>>>;
  workspaceMeetingVideoCallInfo?: Maybe<WorkspaceMeetingVideoCallInfoType>;
  workspaceMeetings?: Maybe<PagedWorkspaceMeetingType>;
  workspaceMeetingsInfo?: Maybe<WorkspaceMeetingsInfoType>;
  workspaceMehfilDetails?: Maybe<WorkspaceMehfilDetailsType>;
  workspaceMehfilPermissions?: Maybe<MehfilPermissionsType>;
  workspaceMonitoringAlerts?: Maybe<PagedWorkspaceMonitoringAlertType>;
  workspaceMonitoringProfileById?: Maybe<WorkspaceMonitoringProfileType>;
  workspaceMonitoringProfiles?: Maybe<PagedWorkspaceMonitoringProfileType>;
  workspaceNightStayById?: Maybe<WorkspaceNightStayType>;
  workspaceNightStays?: Maybe<PagedWorkspaceNightStayType>;
  workspacePollActivity?: Maybe<Array<Maybe<WorkspacePollActivityType>>>;
  workspacePollById?: Maybe<WorkspacePollType>;
  workspacePollResults?: Maybe<WorkspacePollResultsType>;
  workspacePolls?: Maybe<PagedWorkspacePollType>;
  workspacePollsInfo?: Maybe<WorkspacePollsInfoType>;
  workspaceProjectById?: Maybe<WorkspaceProjectType>;
  workspaceProjectMembers?: Maybe<Array<Maybe<WorkspaceProjectMemberType>>>;
  workspaceProjects?: Maybe<PagedWorkspaceProjectType>;
  workspaceProjectsActivity?: Maybe<Array<Maybe<WorkspaceProjectsActivityType>>>;
  workspaceProjectsInfo?: Maybe<WorkspaceProjectsInfoType>;
  workspaceTaskById?: Maybe<WorkspaceTaskType>;
  workspaceTaskComments?: Maybe<PagedWorkspaceTaskCommentType>;
  workspaceTasks?: Maybe<PagedWorkspaceTaskType>;
};


export type QueryAllSecurityEventDutiesArgs = {
  eventId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryAllSecurityServerChannelsArgs = {
  includeDeleted?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryAppraisalByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryAppraisalsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryBonusLinesByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryBonusRunByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCheckSecurityRestrictionsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  phoneNumbers?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryCityByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCityMehfilsByCityIdArgs = {
  cityId: Scalars['String']['input'];
};


export type QueryCommitteeByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryCommitteeMembersArgs = {
  committeeId: Scalars['String']['input'];
  pageIndex: Scalars['Int']['input'];
  pageSize: Scalars['Int']['input'];
  roles: Array<Scalars['String']['input']>;
};


export type QueryCommitteesByLocationIdArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryCompetenceGapsArgs = {
  personId: Scalars['String']['input'];
};


export type QueryCorrespondenceActiveConversationsArgs = {
  personWithIssueId: Scalars['String']['input'];
};


export type QueryCorrespondenceAiChatByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCorrespondenceAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCorrespondenceConversationByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCorrespondenceConversationTimelineArgs = {
  conversationId: Scalars['String']['input'];
};


export type QueryCorrespondenceFilledQuestionnairesArgs = {
  personId: Scalars['String']['input'];
};


export type QueryCorrespondenceLibraryResponseByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCorrespondenceLibraryResponsesToUseArgs = {
  issueCategoryIds: Array<Scalars['String']['input']>;
};


export type QueryCorrespondencePersonByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCorrespondencePersonConversationsArgs = {
  personId: Scalars['String']['input'];
};


export type QueryCorrespondencePersonLookupArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  landlineNumber?: InputMaybe<Scalars['String']['input']>;
  mobileNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryCorrespondencePersonPeghamTokensArgs = {
  personId: Scalars['String']['input'];
};


export type QueryCorrespondenceQuestionnaireByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryCorrespondenceQuestionnairesToAskArgs = {
  issueCategoryIds: Array<Scalars['String']['input']>;
  onBehalf: Scalars['Boolean']['input'];
};


export type QueryCorrespondenceRelationshipsArgs = {
  personId: Scalars['String']['input'];
};


export type QueryCorrespondenceRequestedQuestionnairesArgs = {
  conversationId: Scalars['String']['input'];
};


export type QueryDeletedPersonByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryDeletedPersonRelationCountsArgs = {
  ids: Array<Scalars['String']['input']>;
};


export type QueryDisciplinaryActionsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryDuplicatePersonByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryDuplicatePersonRelationCountsArgs = {
  ids: Array<Scalars['String']['input']>;
};


export type QueryDutyAttendanceSheetArgs = {
  dutyId: Scalars['String']['input'];
  locationId?: InputMaybe<Scalars['String']['input']>;
  month: Scalars['String']['input'];
  shiftId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryDutyPlanDaysArgs = {
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
};


export type QueryDutyPlanWeekArgs = {
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type QueryEmployeeAttendanceSheetArgs = {
  jobId?: InputMaybe<Scalars['String']['input']>;
  month: Scalars['String']['input'];
};


export type QueryEmployeeCompetencesByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryEmployeeInductionArgs = {
  personId: Scalars['String']['input'];
};


export type QueryEmploymentEventsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrAiConversationByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrAiUsageSummaryArgs = {
  month: Scalars['String']['input'];
};


export type QueryHrAuditByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrDocumentAcknowledgementStatusArgs = {
  documentId: Scalars['String']['input'];
};


export type QueryHrDocumentByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrDocumentRevisionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrDocumentsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrEmployeeByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrEmployeeConfirmationInfoArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrEmployeeExitInfoArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrEmployeesByIdArgs = {
  _ids: Scalars['String']['input'];
};


export type QueryHrFileDownloadArgs = {
  _id: Scalars['String']['input'];
  inline?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryHrFilesArgs = {
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
};


export type QueryHrJobEmployeesArgs = {
  jobId: Scalars['String']['input'];
};


export type QueryHrKarkunAiConversationByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunAuditByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunCompetenceGapsArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunCompetencesByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunDocumentAcknowledgementStatusArgs = {
  documentId: Scalars['String']['input'];
};


export type QueryHrKarkunDocumentByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunDocumentRevisionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunDocumentsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunDutyCompetenceWarningsArgs = {
  dutyId: Scalars['String']['input'];
  karkunIds: Array<InputMaybe<Scalars['String']['input']>>;
};


export type QueryHrKarkunFileDownloadArgs = {
  _id: Scalars['String']['input'];
  inline?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryHrKarkunFilesArgs = {
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
};


export type QueryHrKarkunInductionArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunInductionsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunNcrByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunQmsDashboardArgs = {
  dutyId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryHrKarkunServiceRecordArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunSkillsMatrixArgs = {
  dutyIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  teamId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryHrKarkunSopRuleByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunSopRulesArgs = {
  documentId?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryHrKarkunTrainingNeedsArgs = {
  dutyId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryHrKarkunTrainingSessionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrKarkunTrainingSessionsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrKarkunsByIdArgs = {
  _ids: Scalars['String']['input'];
};


export type QueryHrLoanByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrLoanWriteOffByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrLoansByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrPersonLoanSummaryArgs = {
  personId: Scalars['String']['input'];
};


export type QueryHrSopRuleByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryHrSopRulesArgs = {
  documentId?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryIssuanceFormByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryIssuanceFormsByMonthArgs = {
  month: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryIssuanceFormsByStockItemArgs = {
  physicalStoreId: Scalars['String']['input'];
  stockItemId: Scalars['String']['input'];
};


export type QueryIssuedVisitorCardsByVisitorIdArgs = {
  visitorId: Scalars['String']['input'];
};


export type QueryItemCategoriesByPhysicalStoreIdArgs = {
  physicalStoreId: Scalars['String']['input'];
};


export type QueryItemCategoryByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryJobByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryJobRosterDaysArgs = {
  dayCount?: InputMaybe<Scalars['Int']['input']>;
  jobId: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
};


export type QueryKarkunDutyAttendanceSheetArgs = {
  karkunId: Scalars['String']['input'];
};


export type QueryLeaveAdjustmentsByPersonIdArgs = {
  personId: Scalars['String']['input'];
  year?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryLeaveBalancesArgs = {
  personId: Scalars['String']['input'];
  year: Scalars['Int']['input'];
};


export type QueryLeaveDaysCountArgs = {
  fromDate: Scalars['String']['input'];
  halfDay?: InputMaybe<Scalars['Boolean']['input']>;
  personId: Scalars['String']['input'];
  toDate: Scalars['String']['input'];
};


export type QueryLeaveRequestByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryLeaveTypeByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryLocationByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryLocationsByPhysicalStoreIdArgs = {
  physicalStoreId: Scalars['String']['input'];
};


export type QueryManagedPhysicalStoreByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryMehfilCoordinationKarkunByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryMehfilCoordinationLocationByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryMehfilCoordinationVisitByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryMehfilCoordinationVisitCalendarArgs = {
  dateFrom: Scalars['String']['input'];
  dateTo: Scalars['String']['input'];
};


export type QueryMyAppraisalArgs = {
  _id: Scalars['String']['input'];
};


export type QueryMyAttendanceDayArgs = {
  date: Scalars['String']['input'];
};


export type QueryMyDutiesArgs = {
  date: Scalars['String']['input'];
};


export type QueryMyHrDocumentArgs = {
  documentId: Scalars['String']['input'];
};


export type QueryMyLeaveArgs = {
  year: Scalars['Int']['input'];
};


export type QueryMyLeaveRequestArgs = {
  _id: Scalars['String']['input'];
};


export type QueryMyNotificationsArgs = {
  committeeId?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  module?: InputMaybe<Scalars['String']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryMyPayArgs = {
  year: Scalars['Int']['input'];
};


export type QueryMySalaryArgs = {
  _id: Scalars['String']['input'];
};


export type QueryNcrByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryOrgLocationByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryOrgLocationFeaturePermissionsArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryPagedAdminUserKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedAppraisalEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedAppraisalReviewersArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedAppraisalsArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  jobId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  toDate?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedBonusRunsArgs = {
  bonusTypeId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  year?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedCitiesArgs = {
  filter?: InputMaybe<CityFilter>;
};


export type QueryPagedCorrespondenceConversationsArgs = {
  filter?: InputMaybe<CorrespondenceConversationFilter>;
};


export type QueryPagedCorrespondenceConversationsInStateArgs = {
  filter?: InputMaybe<CorrespondenceConversationFilter>;
  state: Scalars['String']['input'];
};


export type QueryPagedCorrespondencePeghamTokensArgs = {
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
  showEnded: Scalars['Boolean']['input'];
  showPending: Scalars['Boolean']['input'];
};


export type QueryPagedCorrespondencePeopleArgs = {
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedCorrespondencePermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedDeletedPeopleArgs = {
  filter?: InputMaybe<PersonFilter>;
};


export type QueryPagedExpiringCompetencesArgs = {
  jobId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  withinDays?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryPagedFreeFormCitiesArgs = {
  pageIndex: Scalars['Int']['input'];
  pageSize: Scalars['Int']['input'];
};


export type QueryPagedFreeFormCountriesArgs = {
  pageIndex: Scalars['Int']['input'];
  pageSize: Scalars['Int']['input'];
};


export type QueryPagedHrAuditorsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrAuditsArgs = {
  checklistId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedHrBonusEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrDocumentEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrDocumentOwnersArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrDocumentsArgs = {
  category?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  reviewDue?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrEmployeeCandidateKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrEmployeesArgs = {
  filter?: InputMaybe<HrEmployeeFilter>;
};


export type QueryPagedHrEmployeesAuditLogsArgs = {
  filter?: InputMaybe<AuditLogFilter>;
};


export type QueryPagedHrEmployeesPermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunAuditorsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunAuditsArgs = {
  checklistId?: InputMaybe<Scalars['String']['input']>;
  dutyId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedHrKarkunCandidatePeopleArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunDocumentKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunDocumentOwnersArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunDocumentsArgs = {
  category?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  reviewDue?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunExpiringCompetencesArgs = {
  dutyId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  withinDays?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryPagedHrKarkunNcrKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunNcrsArgs = {
  dutyId?: InputMaybe<Scalars['String']['input']>;
  overdueActions?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  severity?: InputMaybe<Scalars['String']['input']>;
  source?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedHrKarkunSopFindingsArgs = {
  documentId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  ruleId?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunTrainingKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunTrainingSessionsArgs = {
  courseId?: InputMaybe<Scalars['String']['input']>;
  fromDate?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunTrainingTrainersArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrKarkunsArgs = {
  filter?: InputMaybe<KarkunFilter>;
};


export type QueryPagedHrKarkunsAuditLogsArgs = {
  filter?: InputMaybe<AuditLogFilter>;
};


export type QueryPagedHrKarkunsPermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrLeaveConfirmationKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrLeaveEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrLoanEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrLoanWriteOffsArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrLoansArgs = {
  loanType?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedHrPickerKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrReportsToKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrSopFindingsArgs = {
  documentId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  ruleId?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrTrainingEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedHrTrainingTrainersArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedIssuanceFormsArgs = {
  physicalStoreId: Scalars['String']['input'];
  queryString?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedJobLogsArgs = {
  filter?: InputMaybe<JobLogsFilterType>;
};


export type QueryPagedLeaveRequestsArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  leaveTypeId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedLinkableUsersArgs = {
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedMehfilCoordinationKarkunCandidatePeopleArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedMehfilCoordinationKarkunsArgs = {
  filter?: InputMaybe<MehfilCoordinationKarkunFilter>;
};


export type QueryPagedMehfilCoordinationPermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedMehfilCoordinationTeamKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedMehfilCoordinationVisitActionItemsArgs = {
  filter?: InputMaybe<MehfilCoordinationVisitActionItemFilter>;
};


export type QueryPagedMehfilCoordinationVisitKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  locationId?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedMehfilCoordinationVisitTravellerKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedMehfilCoordinationVisitsArgs = {
  filter?: InputMaybe<MehfilCoordinationVisitFilter>;
};


export type QueryPagedMehfilKarkunsArgs = {
  locationId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedNcrEmployeesArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedNcrsArgs = {
  overdueActions?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  severity?: InputMaybe<Scalars['String']['input']>;
  source?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedOrgLocationKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  includeChildLocations?: InputMaybe<Scalars['Boolean']['input']>;
  locationId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  withUserAccount?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryPagedOrgLocationObserverKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedOrgLocationUsersArgs = {
  locationId: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPendingHrDocumentRevisionsArgs = {
  category?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchaseFormsArgs = {
  physicalStoreId: Scalars['String']['input'];
  queryString?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingAuditLogsArgs = {
  filter?: InputMaybe<PurchasingAuditLogFilter>;
};


export type QueryPagedPurchasingCatalogItemsArgs = {
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingCustodianKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingInvoicesArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  isDisputed?: InputMaybe<Scalars['Boolean']['input']>;
  orderId?: InputMaybe<Scalars['String']['input']>;
  overdue?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  withUserAccount?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryPagedPurchasingOrdersArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  requisitionId?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  source?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  toDate?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingPaymentsArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingPermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingPettyCashExpenseHeadsArgs = {
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingPettyCashFundsArgs = {
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingPettyCashReplenishmentsArgs = {
  fundId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingPettyCashVouchersArgs = {
  expenseHeadId?: InputMaybe<Scalars['String']['input']>;
  fundId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  replenishmentId?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  unreplenishedOnly?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryPagedPurchasingProjectsArgs = {
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingQuotesArgs = {
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  requisitionId?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingReceiptsArgs = {
  orderId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  vendorId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingRequisitionsArgs = {
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  projectId?: InputMaybe<Scalars['String']['input']>;
  requestedBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  source?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedPurchasingVendorsArgs = {
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSalariesByKarkunArgs = {
  queryString?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedScheduledJobsArgs = {
  filter?: InputMaybe<ScheduledJobsFilterType>;
};


export type QueryPagedSecurityAuditLogsArgs = {
  filter?: InputMaybe<AuditLogFilter>;
};


export type QueryPagedSecurityCardPeopleArgs = {
  filter?: InputMaybe<SecurityCardPeopleFilter>;
  kind: Scalars['String']['input'];
};


export type QueryPagedSecurityDrillsArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  dateFrom?: InputMaybe<Scalars['String']['input']>;
  dateTo?: InputMaybe<Scalars['String']['input']>;
  drillType?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  outcome?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityEventPeopleArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityIncidentPeopleArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityIncidentsArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  boothId?: InputMaybe<Scalars['String']['input']>;
  categoryId?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  occurredFrom?: InputMaybe<Scalars['String']['input']>;
  occurredTo?: InputMaybe<Scalars['String']['input']>;
  onlyRestricted?: InputMaybe<Scalars['Boolean']['input']>;
  overdueActions?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  riskId?: InputMaybe<Scalars['String']['input']>;
  severity?: InputMaybe<Scalars['String']['input']>;
  source?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityInspectionsArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  boothId?: InputMaybe<Scalars['String']['input']>;
  checklistId?: InputMaybe<Scalars['String']['input']>;
  dateFrom?: InputMaybe<Scalars['String']['input']>;
  dateTo?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  text?: InputMaybe<Scalars['String']['input']>;
  withFailures?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryPagedSecurityLogsArgs = {
  filter?: InputMaybe<SecurityLogFilter>;
};


export type QueryPagedSecurityLostFoundItemsArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<Scalars['String']['input']>;
  occurredFrom?: InputMaybe<Scalars['String']['input']>;
  occurredTo?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityPermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityQmsPeopleArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityRestrictionPeopleArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityRestrictionsArgs = {
  incidentId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityRisksArgs = {
  areaId?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
  level?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  reviewOverdue?: InputMaybe<Scalars['Boolean']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedSecurityServerAlertGroupsArgs = {
  filter?: InputMaybe<SecurityServerAlertFilter>;
};


export type QueryPagedSecurityServerAlertsArgs = {
  filter?: InputMaybe<SecurityServerAlertFilter>;
};


export type QueryPagedSecurityServerProfilesArgs = {
  filter?: InputMaybe<SecurityServerProfileFilter>;
};


export type QueryPagedSecurityVisitorsArgs = {
  filter?: InputMaybe<VisitorFilter>;
};


export type QueryPagedStockAdjustmentsArgs = {
  physicalStoreId: Scalars['String']['input'];
  queryString?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedStockItemsArgs = {
  physicalStoreId: Scalars['String']['input'];
  queryString?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedStoreKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  predefinedFilterName?: InputMaybe<Scalars['String']['input']>;
  predefinedFilterStoreId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedStoreOrdersArgs = {
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  physicalStoreId: Scalars['String']['input'];
  requisitionId?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedStorePermissionKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedStoreReceiptsArgs = {
  orderId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  physicalStoreId: Scalars['String']['input'];
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedStoreRequisitionsArgs = {
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  physicalStoreId: Scalars['String']['input'];
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryPagedTrainingSessionsArgs = {
  courseId?: InputMaybe<Scalars['String']['input']>;
  effectivenessDue?: InputMaybe<Scalars['Boolean']['input']>;
  fromDate?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedUserGroupsArgs = {
  queryString?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedUsersArgs = {
  filter?: InputMaybe<UserFilter>;
};


export type QueryPagedVisitorCardsByVisitorIdArgs = {
  cardType: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  visitorId: Scalars['String']['input'];
};


export type QueryPagedVisitorReportArgs = {
  queryString: Scalars['String']['input'];
};


export type QueryPagedVisitorStaysArgs = {
  queryString: Scalars['String']['input'];
};


export type QueryPagedVisitorStaysByVisitorIdArgs = {
  visitorId: Scalars['String']['input'];
};


export type QueryPagedWorkspaceCommitteeKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedWorkspaceDaKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  locationId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPagedWorkspaceMehfilPermissionsKarkunsArgs = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  locationId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPhysicalStoreAccessArgs = {
  physicalStoreId: Scalars['String']['input'];
};


export type QueryPhysicalStoreByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryProbationAppraisalArgs = {
  personId: Scalars['String']['input'];
};


export type QueryPurchaseFormByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryPurchaseFormsByMonthArgs = {
  month: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryPurchaseFormsByStockItemArgs = {
  physicalStoreId: Scalars['String']['input'];
  stockItemId: Scalars['String']['input'];
};


export type QueryPurchasingAttachmentDownloadArgs = {
  _id: Scalars['String']['input'];
  inline?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryPurchasingAttachmentsArgs = {
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
};


export type QueryPurchasingCatalogItemByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingInvoiceByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingOrderByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingPaymentByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingPettyCashExpenseHeadByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingPettyCashFundByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingPettyCashLedgerArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  fundId: Scalars['String']['input'];
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPurchasingPettyCashReplenishmentByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingPettyCashVoucherByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingProjectByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingProjectDashboardArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingProjectOptionsArgs = {
  includeClosed?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryPurchasingQuoteByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingReceiptByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingRequisitionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingSpendingByMonthArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPurchasingSpendingByVendorArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPurchasingVendorByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryPurchasingVendorLedgerArgs = {
  fromDate?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['String']['input']>;
  vendorId: Scalars['String']['input'];
};


export type QueryQmsDashboardArgs = {
  jobId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryRecentVisitorCardsByBoothIdArgs = {
  boothId: Scalars['String']['input'];
};


export type QueryRecentVisitorStaysByBoothIdArgs = {
  boothId: Scalars['String']['input'];
};


export type QueryReferenceCommitteesByLocationArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryReferenceOrgLocationsArgs = {
  types?: InputMaybe<Array<Scalars['String']['input']>>;
};


export type QueryReferenceStockItemsArgs = {
  name?: InputMaybe<Scalars['String']['input']>;
  physicalStoreId: Scalars['String']['input'];
};


export type QuerySalariesByIdsArgs = {
  ids: Scalars['String']['input'];
};


export type QuerySalariesByMonthArgs = {
  jobId?: InputMaybe<Scalars['String']['input']>;
  month: Scalars['String']['input'];
};


export type QuerySecurityAiChatByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityAiQueryResultArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityBoothByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityCardsArgs = {
  cardType: Scalars['String']['input'];
  dutyId?: InputMaybe<Scalars['String']['input']>;
  dutyShiftId?: InputMaybe<Scalars['String']['input']>;
  kind: Scalars['String']['input'];
  personIds: Array<Scalars['String']['input']>;
};


export type QuerySecurityDrillByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityEventByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityEventDutyByIdArgs = {
  id: Scalars['String']['input'];
};


export type QuerySecurityEventIncidentReportArgs = {
  eventId: Scalars['String']['input'];
};


export type QuerySecurityEventKarkunByBarcodeIdArgs = {
  barcode: Scalars['String']['input'];
};


export type QuerySecurityEventKarkunsByEventIdArgs = {
  dutyId?: InputMaybe<Scalars['String']['input']>;
  eventId: Scalars['String']['input'];
};


export type QuerySecurityEventKarkunsByIdsArgs = {
  ids: Scalars['String']['input'];
};


export type QuerySecurityEventLangarDishByIdArgs = {
  id: Scalars['String']['input'];
};


export type QuerySecurityEventLangarLocationByIdArgs = {
  id: Scalars['String']['input'];
};


export type QuerySecurityEventRiskAssessmentArgs = {
  eventId: Scalars['String']['input'];
};


export type QuerySecurityFaceVectorFromImageArgs = {
  imageData: Scalars['String']['input'];
};


export type QuerySecurityFileDownloadArgs = {
  _id: Scalars['String']['input'];
  inline?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QuerySecurityFilesArgs = {
  ownerId: Scalars['String']['input'];
  ownerType: Scalars['String']['input'];
};


export type QuerySecurityIncidentByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityIncidentRiskOptionsArgs = {
  eventId?: InputMaybe<Scalars['String']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySecurityInspectionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityLogUsersArgs = {
  ids?: InputMaybe<Array<Scalars['String']['input']>>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySecurityLostFoundItemByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityLostFoundMatchCandidatesArgs = {
  _id: Scalars['String']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySecurityQmsDashboardArgs = {
  dateFrom?: InputMaybe<Scalars['String']['input']>;
  dateTo?: InputMaybe<Scalars['String']['input']>;
  eventId?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySecurityReadCardBarcodeArgs = {
  imageData: Scalars['String']['input'];
};


export type QuerySecurityReadIdCardArgs = {
  imageData: Scalars['String']['input'];
};


export type QuerySecurityRestrictionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityRestrictionOverridesArgs = {
  restrictionId: Scalars['String']['input'];
};


export type QuerySecurityRiskByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityServerAlertByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityServerChannelByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityServerProfileByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityServerUsageStatsArgs = {
  minutes: Scalars['Int']['input'];
};


export type QuerySecurityVisitorByCnicArgs = {
  cnicNumbers: Array<InputMaybe<Scalars['String']['input']>>;
};


export type QuerySecurityVisitorByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QuerySecurityVisitorsByFaceVectorArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  vector: Array<Scalars['Float']['input']>;
};


export type QuerySkillsMatrixArgs = {
  jobIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryStockAdjustmentByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryStockAdjustmentsByStockItemArgs = {
  physicalStoreId: Scalars['String']['input'];
  stockItemId: Scalars['String']['input'];
};


export type QueryStockItemByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryStockItemsByIdArgs = {
  _ids: Array<InputMaybe<Scalars['String']['input']>>;
  physicalStoreId: Scalars['String']['input'];
};


export type QueryStoreOrderByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryStoreOrdersByRequisitionArgs = {
  physicalStoreId: Scalars['String']['input'];
  requisitionId: Scalars['String']['input'];
};


export type QueryStoreReceiptByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryStoreRequisitionByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryTrainingNeedsArgs = {
  jobId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryTrainingSessionByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryTrainingSessionsByPersonIdArgs = {
  personId: Scalars['String']['input'];
};


export type QueryUserAccountAvailabilityArgs = {
  email?: InputMaybe<Scalars['String']['input']>;
  userName?: InputMaybe<Scalars['String']['input']>;
};


export type QueryUserByIdArgs = {
  _id?: InputMaybe<Scalars['String']['input']>;
};


export type QueryUserGroupByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryUserNamesArgs = {
  ids?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryUserTrustedDevicesArgs = {
  userId: Scalars['String']['input'];
};


export type QueryVendorByIdArgs = {
  _id: Scalars['String']['input'];
  physicalStoreId: Scalars['String']['input'];
};


export type QueryVendorsByPhysicalStoreIdArgs = {
  physicalStoreId: Scalars['String']['input'];
};


export type QueryVisitorCardByBagLocationArgs = {
  bagLocation: Scalars['String']['input'];
  boothId: Scalars['String']['input'];
};


export type QueryVisitorCardByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryVisitorCardByNumberArgs = {
  cardNumber: Scalars['String']['input'];
};


export type QueryVisitorStayByIdArgs = {
  _id: Scalars['String']['input'];
};


export type QueryVisitorStayByNumberArgs = {
  cardNumber: Scalars['String']['input'];
};


export type QueryWorkspaceCommitteeByIdArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDaAccessArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryWorkspaceDaAttendanceSheetArgs = {
  dutyId?: InputMaybe<Scalars['String']['input']>;
  locationId: Scalars['String']['input'];
  month: Scalars['String']['input'];
};


export type QueryWorkspaceDaDutiesArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryWorkspaceDaDutyByIdArgs = {
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
};


export type QueryWorkspaceDaMehfilDutiesArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryWorkspaceDaPlanDaysArgs = {
  dutyId: Scalars['String']['input'];
  locationId: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
};


export type QueryWorkspaceDashboardArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionInfoArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionMembersArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionOlderMessagesArgs = {
  before: Scalars['String']['input'];
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionPinnedMessagesArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionSearchMessagesArgs = {
  committeeId: Scalars['String']['input'];
  offset?: InputMaybe<Scalars['Int']['input']>;
  searchText: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionStarredMessagesArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionSyncArgs = {
  committeeId: Scalars['String']['input'];
  since?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceDiscussionThreadMessagesArgs = {
  committeeId: Scalars['String']['input'];
  threadId: Scalars['String']['input'];
};


export type QueryWorkspaceDiscussionVideoCallInfoArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDocumentActivityArgs = {
  before?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  documentId?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryWorkspaceDocumentByIdArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
};


export type QueryWorkspaceDocumentFolderContentsArgs = {
  committeeId: Scalars['String']['input'];
  folderId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryWorkspaceDocumentFoldersArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDocumentSearchArgs = {
  committeeId: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  text: Scalars['String']['input'];
};


export type QueryWorkspaceDocumentTrashArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceDocumentVersionsArgs = {
  committeeId: Scalars['String']['input'];
  documentId: Scalars['String']['input'];
};


export type QueryWorkspaceDocumentsInfoArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceMeetingActionItemsArgs = {
  assigneeId?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  meetingId?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  status?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};


export type QueryWorkspaceMeetingActivityArgs = {
  before?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
  meetingId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceMeetingAttachmentsArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type QueryWorkspaceMeetingByIdArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type QueryWorkspaceMeetingMembersArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceMeetingVideoCallInfoArgs = {
  committeeId: Scalars['String']['input'];
  meetingId: Scalars['String']['input'];
};


export type QueryWorkspaceMeetingsArgs = {
  committeeId: Scalars['String']['input'];
  from?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
  to?: InputMaybe<Scalars['String']['input']>;
  view?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceMeetingsInfoArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceMehfilDetailsArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryWorkspaceMehfilPermissionsArgs = {
  locationId: Scalars['String']['input'];
};


export type QueryWorkspaceMonitoringAlertsArgs = {
  committeeId: Scalars['String']['input'];
  date: Scalars['String']['input'];
  includeTest?: InputMaybe<Scalars['Boolean']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceMonitoringProfileByIdArgs = {
  committeeId: Scalars['String']['input'];
  profileId: Scalars['String']['input'];
};


export type QueryWorkspaceMonitoringProfilesArgs = {
  committeeId: Scalars['String']['input'];
  includeTest?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceNightStayByIdArgs = {
  committeeId: Scalars['String']['input'];
  stayId: Scalars['String']['input'];
};


export type QueryWorkspaceNightStaysArgs = {
  city?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
  stayDate: Scalars['String']['input'];
  stayReason?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspacePollActivityArgs = {
  before?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
  pollId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspacePollByIdArgs = {
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type QueryWorkspacePollResultsArgs = {
  committeeId: Scalars['String']['input'];
  pollId: Scalars['String']['input'];
};


export type QueryWorkspacePollsArgs = {
  committeeId: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
  view?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspacePollsInfoArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceProjectByIdArgs = {
  committeeId: Scalars['String']['input'];
  projectId: Scalars['String']['input'];
};


export type QueryWorkspaceProjectMembersArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceProjectsArgs = {
  committeeId: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
  view?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceProjectsActivityArgs = {
  before?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
  projectId?: InputMaybe<Scalars['String']['input']>;
  taskId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryWorkspaceProjectsInfoArgs = {
  committeeId: Scalars['String']['input'];
};


export type QueryWorkspaceTaskByIdArgs = {
  committeeId: Scalars['String']['input'];
  taskId: Scalars['String']['input'];
};


export type QueryWorkspaceTaskCommentsArgs = {
  committeeId: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  taskId: Scalars['String']['input'];
};


export type QueryWorkspaceTasksArgs = {
  assigneeId?: InputMaybe<Scalars['String']['input']>;
  committeeId: Scalars['String']['input'];
  pageIndex?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  priority?: InputMaybe<Scalars['String']['input']>;
  projectId?: InputMaybe<Scalars['String']['input']>;
  standalone?: InputMaybe<Scalars['Boolean']['input']>;
  text?: InputMaybe<Scalars['String']['input']>;
  view?: InputMaybe<Scalars['String']['input']>;
};

export type ReferenceCommitteeType = {
  __typename?: 'ReferenceCommitteeType';
  _id: Scalars['String']['output'];
  color?: Maybe<Scalars['String']['output']>;
  memberCount: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type ReferenceDutyShiftType = {
  __typename?: 'ReferenceDutyShiftType';
  _id?: Maybe<Scalars['String']['output']>;
  dutyId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type ReferenceDutyType = {
  __typename?: 'ReferenceDutyType';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type ReferenceJobType = {
  __typename?: 'ReferenceJobType';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type ReferenceOrgLocationType = {
  __typename?: 'ReferenceOrgLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentId?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type ReferencePhysicalStoreType = {
  __typename?: 'ReferencePhysicalStoreType';
  _id?: Maybe<Scalars['String']['output']>;
  address?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type ReferenceStockItemType = {
  __typename?: 'ReferenceStockItemType';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  unitOfMeasurement?: Maybe<Scalars['String']['output']>;
};

export type SalaryBonusType = {
  __typename?: 'SalaryBonusType';
  amount?: Maybe<Scalars['Float']['output']>;
  bonusId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  runId?: Maybe<Scalars['String']['output']>;
};

export type SalaryLoanDeductionInput = {
  amount: Scalars['Float']['input'];
  loanId: Scalars['String']['input'];
};

export type SalaryLoanDeductionType = {
  __typename?: 'SalaryLoanDeductionType';
  amount?: Maybe<Scalars['Float']['output']>;
  loanId?: Maybe<Scalars['String']['output']>;
};

export type SalaryType = {
  __typename?: 'SalaryType';
  _id?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  approvedOn?: Maybe<Scalars['String']['output']>;
  approver?: Maybe<PersonType>;
  arrears?: Maybe<Scalars['Int']['output']>;
  benefits?: Maybe<Array<Maybe<BenefitLineType>>>;
  bonuses?: Maybe<Array<Maybe<SalaryBonusType>>>;
  closingLoan?: Maybe<Scalars['Int']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deductibleLoans?: Maybe<Array<Maybe<HrLoanType>>>;
  job?: Maybe<JobType>;
  jobId?: Maybe<Scalars['String']['output']>;
  karkun?: Maybe<HrEmployeeType>;
  karkunId?: Maybe<Scalars['String']['output']>;
  loanDeduction?: Maybe<Scalars['Int']['output']>;
  loanDeductions?: Maybe<Array<Maybe<SalaryLoanDeductionType>>>;
  month?: Maybe<Scalars['String']['output']>;
  netPayment?: Maybe<Scalars['Int']['output']>;
  newLoan?: Maybe<Scalars['Int']['output']>;
  openingLoan?: Maybe<Scalars['Int']['output']>;
  otherDeduction?: Maybe<Scalars['Int']['output']>;
  salary?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type ScheduledJobType = {
  __typename?: 'ScheduledJobType';
  _id?: Maybe<Scalars['String']['output']>;
  disabled?: Maybe<Scalars['Boolean']['output']>;
  failCount?: Maybe<Scalars['Int']['output']>;
  failReason?: Maybe<Scalars['String']['output']>;
  failedAt?: Maybe<Scalars['DateTime']['output']>;
  lastFinishedAt?: Maybe<Scalars['DateTime']['output']>;
  lastRunAt?: Maybe<Scalars['DateTime']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nextRunAt?: Maybe<Scalars['DateTime']['output']>;
  progress?: Maybe<Scalars['Int']['output']>;
  repeatInterval?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type ScheduledJobsFilterType = {
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
};

export type SecurityAiChatType = {
  __typename?: 'SecurityAiChatType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  messages?: Maybe<Array<SecurityAiMessageType>>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type SecurityAiMessageType = {
  __typename?: 'SecurityAiMessageType';
  content?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
  views?: Maybe<Array<SecurityAiViewType>>;
};

export type SecurityAiQueryResultType = {
  __typename?: 'SecurityAiQueryResultType';
  _id?: Maybe<Scalars['String']['output']>;
  collection?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  rowCount?: Maybe<Scalars['Int']['output']>;
  rows?: Maybe<Scalars['String']['output']>;
  truncated?: Maybe<Scalars['Boolean']['output']>;
};

export type SecurityAiStatusType = {
  __typename?: 'SecurityAiStatusType';
  configured?: Maybe<Scalars['Boolean']['output']>;
  queriesConfigured?: Maybe<Scalars['Boolean']['output']>;
};

export type SecurityAiViewFieldType = {
  __typename?: 'SecurityAiViewFieldType';
  field?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
};

export type SecurityAiViewType = {
  __typename?: 'SecurityAiViewType';
  columns?: Maybe<Array<SecurityAiViewFieldType>>;
  incidentIds?: Maybe<Array<Scalars['String']['output']>>;
  resultId?: Maybe<Scalars['String']['output']>;
  stats?: Maybe<Array<SecurityAiViewFieldType>>;
  title?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type SecurityAreaType = {
  __typename?: 'SecurityAreaType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type SecurityBoothType = {
  __typename?: 'SecurityBoothType';
  _id?: Maybe<Scalars['String']['output']>;
  boothType?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityCardPeopleFilter = {
  card?: InputMaybe<Scalars['String']['input']>;
  dutyId?: InputMaybe<Scalars['String']['input']>;
  dutyShiftId?: InputMaybe<Scalars['String']['input']>;
  jobId?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};

export type SecurityCardPersonType = {
  __typename?: 'SecurityCardPersonType';
  _id?: Maybe<Scalars['String']['output']>;
  bloodGroup?: Maybe<Scalars['String']['output']>;
  cardBarcodeGeneratedAt?: Maybe<Scalars['String']['output']>;
  cardBarcodeId?: Maybe<Scalars['String']['output']>;
  dutyNames?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  jobName?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type SecurityCardType = {
  __typename?: 'SecurityCardType';
  _id?: Maybe<Scalars['String']['output']>;
  barcodeId?: Maybe<Scalars['String']['output']>;
  bloodGroup?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  percentage?: Maybe<Scalars['Int']['output']>;
  roleName?: Maybe<Scalars['String']['output']>;
  shiftNames?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type SecurityCardsType = {
  __typename?: 'SecurityCardsType';
  cards?: Maybe<Array<Maybe<SecurityCardType>>>;
  meetingDate?: Maybe<Scalars['String']['output']>;
};

export type SecurityDrillType = {
  __typename?: 'SecurityDrillType';
  _id?: Maybe<Scalars['String']['output']>;
  area?: Maybe<SecurityAreaType>;
  areaId?: Maybe<Scalars['String']['output']>;
  conductedAt?: Maybe<Scalars['String']['output']>;
  coordinator?: Maybe<PersonType>;
  coordinatorPersonId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  drillNo?: Maybe<Scalars['String']['output']>;
  drillType?: Maybe<Scalars['String']['output']>;
  durationMinutes?: Maybe<Scalars['Int']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  incidentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  incidents?: Maybe<Array<Maybe<SecurityIncidentType>>>;
  observations?: Maybe<Scalars['String']['output']>;
  outcome?: Maybe<Scalars['String']['output']>;
  participants?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type SecurityEventDutyType = {
  __typename?: 'SecurityEventDutyType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  eventUsedCount?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  overallUsedCount?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduName?: Maybe<Scalars['String']['output']>;
};

export type SecurityEventIncidentReportType = {
  __typename?: 'SecurityEventIncidentReportType';
  averageHoursToClose?: Maybe<Scalars['Float']['output']>;
  byArea?: Maybe<Array<Maybe<SecurityEventReportCountType>>>;
  byBooth?: Maybe<Array<Maybe<SecurityEventReportCountType>>>;
  byCategory?: Maybe<Array<Maybe<SecurityEventReportCountType>>>;
  byHour?: Maybe<Array<Maybe<SecurityEventReportHourType>>>;
  bySeverity?: Maybe<Array<Maybe<SecurityEventReportCountType>>>;
  cancelled?: Maybe<Scalars['Int']['output']>;
  closed?: Maybe<Scalars['Int']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  incidents?: Maybe<Array<Maybe<SecurityIncidentType>>>;
  lessonsLearned?: Maybe<Scalars['String']['output']>;
  lessonsUpdatedAt?: Maybe<Scalars['String']['output']>;
  lessonsUpdatedBy?: Maybe<Scalars['String']['output']>;
  open?: Maybe<Scalars['Int']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
};

export type SecurityEventKarkunType = {
  __typename?: 'SecurityEventKarkunType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  duty?: Maybe<SecurityEventDutyType>;
  dutyCardBarcodeId?: Maybe<Scalars['String']['output']>;
  dutyDetail?: Maybe<Scalars['String']['output']>;
  dutyId?: Maybe<Scalars['String']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  karkun?: Maybe<PersonType>;
  karkunId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityEventLangarDishType = {
  __typename?: 'SecurityEventLangarDishType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  overallUsedCount?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduName?: Maybe<Scalars['String']['output']>;
};

export type SecurityEventLangarLocationType = {
  __typename?: 'SecurityEventLangarLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  overallUsedCount?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  urduName?: Maybe<Scalars['String']['output']>;
};

export type SecurityEventReportCountType = {
  __typename?: 'SecurityEventReportCountType';
  count?: Maybe<Scalars['Int']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
};

export type SecurityEventReportHourType = {
  __typename?: 'SecurityEventReportHourType';
  count?: Maybe<Scalars['Int']['output']>;
  hour?: Maybe<Scalars['Int']['output']>;
};

export type SecurityEventRiskAssessmentRiskType = {
  __typename?: 'SecurityEventRiskAssessmentRiskType';
  incidentCount?: Maybe<Scalars['Int']['output']>;
  risk?: Maybe<SecurityRiskType>;
};

export type SecurityEventRiskAssessmentType = {
  __typename?: 'SecurityEventRiskAssessmentType';
  eventId?: Maybe<Scalars['String']['output']>;
  linkedToEventRisks?: Maybe<Scalars['Int']['output']>;
  linkedToOtherRisks?: Maybe<Scalars['Int']['output']>;
  risks?: Maybe<Array<Maybe<SecurityEventRiskAssessmentRiskType>>>;
  totalIncidents?: Maybe<Scalars['Int']['output']>;
  unforeseenIncidents?: Maybe<Scalars['Int']['output']>;
};

export type SecurityEventType = {
  __typename?: 'SecurityEventType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  eventDate?: Maybe<Scalars['String']['output']>;
  eventKarkuns?: Maybe<SecurityEventKarkunType>;
  karkunCount?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityFileDownloadType = {
  __typename?: 'SecurityFileDownloadType';
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type SecurityFileType = {
  __typename?: 'SecurityFileType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  ownerType?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityFileUploadType = {
  __typename?: 'SecurityFileUploadType';
  contentType?: Maybe<Scalars['String']['output']>;
  uploadId?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type SecurityGroupMember = {
  __typename?: 'SecurityGroupMember';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type SecurityIncidentActionType = {
  __typename?: 'SecurityIncidentActionType';
  _id?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  completedOn?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  isOverdue?: Maybe<Scalars['Boolean']['output']>;
  owner?: Maybe<PersonType>;
  ownerPersonId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type SecurityIncidentCategoryType = {
  __typename?: 'SecurityIncidentCategoryType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  defaultSeverity?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  systemKey?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type SecurityIncidentPersonInput = {
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  personId?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  role: Scalars['String']['input'];
};

export type SecurityIncidentPersonType = {
  __typename?: 'SecurityIncidentPersonType';
  _id?: Maybe<Scalars['String']['output']>;
  cnicNumber?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  phoneNumber?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
};

export type SecurityIncidentReopeningType = {
  __typename?: 'SecurityIncidentReopeningType';
  at?: Maybe<Scalars['String']['output']>;
  by?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
};

export type SecurityIncidentRiskType = {
  __typename?: 'SecurityIncidentRiskType';
  _id?: Maybe<Scalars['String']['output']>;
  riskNo?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type SecurityIncidentTimelineEntryType = {
  __typename?: 'SecurityIncidentTimelineEntryType';
  _id?: Maybe<Scalars['String']['output']>;
  at?: Maybe<Scalars['String']['output']>;
  by?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
};

export type SecurityIncidentType = {
  __typename?: 'SecurityIncidentType';
  _id?: Maybe<Scalars['String']['output']>;
  acknowledgedAt?: Maybe<Scalars['String']['output']>;
  actions?: Maybe<Array<Maybe<SecurityIncidentActionType>>>;
  area?: Maybe<SecurityAreaType>;
  areaId?: Maybe<Scalars['String']['output']>;
  booth?: Maybe<SecurityBoothType>;
  boothId?: Maybe<Scalars['String']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  category?: Maybe<SecurityIncidentCategoryType>;
  categoryId?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  contributingFactors?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  findings?: Maybe<Scalars['String']['output']>;
  immediateActionTaken?: Maybe<Scalars['String']['output']>;
  implementedAt?: Maybe<Scalars['String']['output']>;
  incidentNo?: Maybe<Scalars['String']['output']>;
  investigator?: Maybe<PersonType>;
  investigatorPersonId?: Maybe<Scalars['String']['output']>;
  isRestricted?: Maybe<Scalars['Boolean']['output']>;
  locationText?: Maybe<Scalars['String']['output']>;
  noActionReason?: Maybe<Scalars['String']['output']>;
  occurredAt?: Maybe<Scalars['String']['output']>;
  overdueActionCount?: Maybe<Scalars['Int']['output']>;
  people?: Maybe<Array<Maybe<SecurityIncidentPersonType>>>;
  reopenings?: Maybe<Array<Maybe<SecurityIncidentReopeningType>>>;
  reportedAt?: Maybe<Scalars['String']['output']>;
  reportedBy?: Maybe<Scalars['String']['output']>;
  risk?: Maybe<SecurityIncidentRiskType>;
  riskId?: Maybe<Scalars['String']['output']>;
  rootCause?: Maybe<Scalars['String']['output']>;
  rootCauseCategory?: Maybe<Scalars['String']['output']>;
  severity?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  sourceRefId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  timeline?: Maybe<Array<Maybe<SecurityIncidentTimelineEntryType>>>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  verifications?: Maybe<Array<Maybe<SecurityIncidentVerificationType>>>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type SecurityIncidentVerificationType = {
  __typename?: 'SecurityIncidentVerificationType';
  effective?: Maybe<Scalars['Boolean']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  verifiedBy?: Maybe<Scalars['String']['output']>;
  verifiedOn?: Maybe<Scalars['String']['output']>;
};

export type SecurityInspectionChecklistItemInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  guidance?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type SecurityInspectionChecklistItemType = {
  __typename?: 'SecurityInspectionChecklistItemType';
  _id?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type SecurityInspectionChecklistType = {
  __typename?: 'SecurityInspectionChecklistType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  items?: Maybe<Array<Maybe<SecurityInspectionChecklistItemType>>>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usageCount?: Maybe<Scalars['Int']['output']>;
};

export type SecurityInspectionFindingType = {
  __typename?: 'SecurityInspectionFindingType';
  _id?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  incident?: Maybe<SecurityIncidentType>;
  incidentId?: Maybe<Scalars['String']['output']>;
  itemId?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type SecurityInspectionType = {
  __typename?: 'SecurityInspectionType';
  _id?: Maybe<Scalars['String']['output']>;
  area?: Maybe<SecurityAreaType>;
  areaId?: Maybe<Scalars['String']['output']>;
  booth?: Maybe<SecurityBoothType>;
  boothId?: Maybe<Scalars['String']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  checklistId?: Maybe<Scalars['String']['output']>;
  checklistName?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  failedCount?: Maybe<Scalars['Int']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  findings?: Maybe<Array<Maybe<SecurityInspectionFindingType>>>;
  inspectionDate?: Maybe<Scalars['String']['output']>;
  inspectionNo?: Maybe<Scalars['String']['output']>;
  inspector?: Maybe<PersonType>;
  inspectorPersonId?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['String']['output']>;
  startedBy?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type SecurityLogFilter = {
  dataSource?: InputMaybe<Scalars['String']['input']>;
  endTime?: InputMaybe<Scalars['String']['input']>;
  operationType?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  startTime?: InputMaybe<Scalars['String']['input']>;
  userId?: InputMaybe<Scalars['String']['input']>;
};

export type SecurityLogType = {
  __typename?: 'SecurityLogType';
  _id?: Maybe<Scalars['String']['output']>;
  dataSource?: Maybe<Scalars['String']['output']>;
  dataSourceDetail?: Maybe<Scalars['String']['output']>;
  operationBy?: Maybe<Scalars['String']['output']>;
  operationByImageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  operationByImageUrl?: Maybe<Scalars['String']['output']>;
  operationByName?: Maybe<Scalars['String']['output']>;
  operationDetails?: Maybe<Scalars['JSONObject']['output']>;
  operationTime?: Maybe<Scalars['String']['output']>;
  operationType?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
  userImageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  userImageUrl?: Maybe<Scalars['String']['output']>;
  userName?: Maybe<Scalars['String']['output']>;
};

export type SecurityLogUserOption = {
  __typename?: 'SecurityLogUserOption';
  _id: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type SecurityLostFoundItemType = {
  __typename?: 'SecurityLostFoundItemType';
  _id?: Maybe<Scalars['String']['output']>;
  area?: Maybe<SecurityAreaType>;
  areaId?: Maybe<Scalars['String']['output']>;
  contactCnic?: Maybe<Scalars['String']['output']>;
  contactName?: Maybe<Scalars['String']['output']>;
  contactPhone?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  disposalNote?: Maybe<Scalars['String']['output']>;
  disposedAt?: Maybe<Scalars['String']['output']>;
  disposedBy?: Maybe<Scalars['String']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  itemNo?: Maybe<Scalars['String']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  locationText?: Maybe<Scalars['String']['output']>;
  matchedAt?: Maybe<Scalars['String']['output']>;
  matchedBy?: Maybe<Scalars['String']['output']>;
  matchedItem?: Maybe<SecurityLostFoundItemType>;
  matchedItemId?: Maybe<Scalars['String']['output']>;
  occurredAt?: Maybe<Scalars['String']['output']>;
  reportedAt?: Maybe<Scalars['String']['output']>;
  reportedBy?: Maybe<Scalars['String']['output']>;
  returnNote?: Maybe<Scalars['String']['output']>;
  returnedAt?: Maybe<Scalars['String']['output']>;
  returnedBy?: Maybe<Scalars['String']['output']>;
  returnedToCnic?: Maybe<Scalars['String']['output']>;
  returnedToName?: Maybe<Scalars['String']['output']>;
  returnedToPhone?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  storedAt?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type SecurityPermissionAssignment = {
  __typename?: 'SecurityPermissionAssignment';
  committees?: Maybe<Array<Maybe<SecurityPermissionCommitteeHolder>>>;
  description?: Maybe<Scalars['String']['output']>;
  groups?: Maybe<Array<Maybe<SecurityPermissionGroupHolder>>>;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<SecurityPermissionHolder>>>;
};

export type SecurityPermissionCommitteeHolder = {
  __typename?: 'SecurityPermissionCommitteeHolder';
  committeeId: Scalars['String']['output'];
  locationName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type SecurityPermissionGroup = {
  __typename?: 'SecurityPermissionGroup';
  featureKey: Scalars['String']['output'];
  featureName: Scalars['String']['output'];
  permissions?: Maybe<Array<Maybe<SecurityPermissionAssignment>>>;
};

export type SecurityPermissionGroupHolder = {
  __typename?: 'SecurityPermissionGroupHolder';
  groupId: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type SecurityPermissionHolder = {
  __typename?: 'SecurityPermissionHolder';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type SecurityQmsActionOwnerType = {
  __typename?: 'SecurityQmsActionOwnerType';
  name?: Maybe<Scalars['String']['output']>;
  open?: Maybe<Scalars['Int']['output']>;
  overdue?: Maybe<Scalars['Int']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type SecurityQmsAlertType = {
  __typename?: 'SecurityQmsAlertType';
  count?: Maybe<Scalars['Int']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
};

export type SecurityQmsCountType = {
  __typename?: 'SecurityQmsCountType';
  count?: Maybe<Scalars['Int']['output']>;
  key?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
};

export type SecurityQmsDashboardType = {
  __typename?: 'SecurityQmsDashboardType';
  actionsByOwner?: Maybe<Array<Maybe<SecurityQmsActionOwnerType>>>;
  alerts?: Maybe<Array<Maybe<SecurityQmsAlertType>>>;
  dateFrom?: Maybe<Scalars['String']['output']>;
  dateTo?: Maybe<Scalars['String']['output']>;
  eventId?: Maybe<Scalars['String']['output']>;
  incidents?: Maybe<SecurityQmsIncidentFiguresType>;
  inspections?: Maybe<SecurityQmsInspectionFiguresType>;
  repeatPeople?: Maybe<Array<Maybe<SecurityQmsRepeatPersonType>>>;
  risks?: Maybe<SecurityQmsRiskFiguresType>;
};

export type SecurityQmsHeatCellType = {
  __typename?: 'SecurityQmsHeatCellType';
  count?: Maybe<Scalars['Int']['output']>;
  day?: Maybe<Scalars['Int']['output']>;
  hour?: Maybe<Scalars['Int']['output']>;
};

export type SecurityQmsIncidentFiguresType = {
  __typename?: 'SecurityQmsIncidentFiguresType';
  byArea?: Maybe<Array<Maybe<SecurityQmsCountType>>>;
  byBooth?: Maybe<Array<Maybe<SecurityQmsCountType>>>;
  byCategory?: Maybe<Array<Maybe<SecurityQmsCountType>>>;
  bySeverity?: Maybe<Array<Maybe<SecurityQmsCountType>>>;
  cancelled?: Maybe<Scalars['Int']['output']>;
  closed?: Maybe<Scalars['Int']['output']>;
  heatmap?: Maybe<Array<Maybe<SecurityQmsHeatCellType>>>;
  meanHoursToAcknowledge?: Maybe<Scalars['Float']['output']>;
  meanHoursToClose?: Maybe<Scalars['Float']['output']>;
  monthly?: Maybe<Array<Maybe<SecurityQmsMonthType>>>;
  open?: Maybe<Scalars['Int']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
};

export type SecurityQmsInspectionFiguresType = {
  __typename?: 'SecurityQmsInspectionFiguresType';
  completed?: Maybe<Scalars['Int']['output']>;
  drills?: Maybe<Scalars['Int']['output']>;
  withFailures?: Maybe<Scalars['Int']['output']>;
};

export type SecurityQmsMonthType = {
  __typename?: 'SecurityQmsMonthType';
  closed?: Maybe<Scalars['Int']['output']>;
  month?: Maybe<Scalars['String']['output']>;
  reported?: Maybe<Scalars['Int']['output']>;
};

export type SecurityQmsRepeatPersonType = {
  __typename?: 'SecurityQmsRepeatPersonType';
  count?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type SecurityQmsRiskFiguresType = {
  __typename?: 'SecurityQmsRiskFiguresType';
  active?: Maybe<Scalars['Int']['output']>;
  byLevel?: Maybe<Array<Maybe<SecurityQmsCountType>>>;
  reviewOverdue?: Maybe<Scalars['Int']['output']>;
};

export type SecurityQmsSettingsType = {
  __typename?: 'SecurityQmsSettingsType';
  drillIntervalDays?: Maybe<Scalars['Int']['output']>;
  restrictionExpiryWarningDays?: Maybe<Scalars['Int']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityRestrictionMatchType = {
  __typename?: 'SecurityRestrictionMatchType';
  _id?: Maybe<Scalars['String']['output']>;
  effectiveFrom?: Maybe<Scalars['String']['output']>;
  effectiveTo?: Maybe<Scalars['String']['output']>;
  matchedBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  scope?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type SecurityRestrictionOverrideType = {
  __typename?: 'SecurityRestrictionOverrideType';
  _id?: Maybe<Scalars['String']['output']>;
  at?: Maybe<Scalars['String']['output']>;
  booth?: Maybe<SecurityBoothType>;
  boothId?: Maybe<Scalars['String']['output']>;
  by?: Maybe<Scalars['String']['output']>;
  cardId?: Maybe<Scalars['String']['output']>;
  cardKind?: Maybe<Scalars['String']['output']>;
  cardNumber?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type SecurityRestrictionType = {
  __typename?: 'SecurityRestrictionType';
  _id?: Maybe<Scalars['String']['output']>;
  cnicNumber?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  effectiveFrom?: Maybe<Scalars['String']['output']>;
  effectiveTo?: Maybe<Scalars['String']['output']>;
  fileCount?: Maybe<Scalars['Int']['output']>;
  incidentIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  incidents?: Maybe<Array<Maybe<SecurityIncidentType>>>;
  liftedAt?: Maybe<Scalars['String']['output']>;
  liftedBy?: Maybe<Scalars['String']['output']>;
  liftedReason?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  phoneNumber?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  scope?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type SecurityRiskReviewType = {
  __typename?: 'SecurityRiskReviewType';
  at?: Maybe<Scalars['String']['output']>;
  by?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
};

export type SecurityRiskType = {
  __typename?: 'SecurityRiskType';
  _id?: Maybe<Scalars['String']['output']>;
  area?: Maybe<SecurityAreaType>;
  areaId?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  closureReason?: Maybe<Scalars['String']['output']>;
  controls?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  event?: Maybe<SecurityEventType>;
  eventId?: Maybe<Scalars['String']['output']>;
  impact?: Maybe<Scalars['Int']['output']>;
  incidents?: Maybe<Array<Maybe<SecurityIncidentType>>>;
  level?: Maybe<Scalars['String']['output']>;
  likelihood?: Maybe<Scalars['Int']['output']>;
  owner?: Maybe<PersonType>;
  ownerPersonId?: Maybe<Scalars['String']['output']>;
  residualImpact?: Maybe<Scalars['Int']['output']>;
  residualLevel?: Maybe<Scalars['String']['output']>;
  residualLikelihood?: Maybe<Scalars['Int']['output']>;
  residualScore?: Maybe<Scalars['Int']['output']>;
  reviewDate?: Maybe<Scalars['String']['output']>;
  reviewOverdue?: Maybe<Scalars['Boolean']['output']>;
  reviews?: Maybe<Array<Maybe<SecurityRiskReviewType>>>;
  riskNo?: Maybe<Scalars['String']['output']>;
  score?: Maybe<Scalars['Int']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type SecurityServerAlertFilter = {
  channelId?: InputMaybe<Scalars['String']['input']>;
  endDate?: InputMaybe<Scalars['String']['input']>;
  includeTest?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  profileId?: InputMaybe<Scalars['String']['input']>;
  review?: InputMaybe<Scalars['String']['input']>;
  startDate?: InputMaybe<Scalars['String']['input']>;
};

export type SecurityServerAlertGroupType = {
  __typename?: 'SecurityServerAlertGroupType';
  alertCount?: Maybe<Scalars['Int']['output']>;
  firstTimestamp?: Maybe<Scalars['String']['output']>;
  lastTimestamp?: Maybe<Scalars['String']['output']>;
  latestImageUrl?: Maybe<Scalars['String']['output']>;
  latestThumbnailUrl?: Maybe<Scalars['String']['output']>;
  notReviewedCount?: Maybe<Scalars['Int']['output']>;
  profileId?: Maybe<Scalars['String']['output']>;
  profileIsTest?: Maybe<Scalars['Boolean']['output']>;
  profileName?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerAlertSyncStatusType = {
  __typename?: 'SecurityServerAlertSyncStatusType';
  lastSyncedAt?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerAlertType = {
  __typename?: 'SecurityServerAlertType';
  _id?: Maybe<Scalars['String']['output']>;
  channelId?: Maybe<Scalars['String']['output']>;
  channelName?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  externalId?: Maybe<Scalars['String']['output']>;
  faceQualityReasons?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  faceQualityScore?: Maybe<Scalars['Float']['output']>;
  faceSizePx?: Maybe<Scalars['Int']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  profileId?: Maybe<Scalars['String']['output']>;
  profileIsTest?: Maybe<Scalars['Boolean']['output']>;
  profileName?: Maybe<Scalars['String']['output']>;
  review?: Maybe<Scalars['String']['output']>;
  reviewedAt?: Maybe<Scalars['String']['output']>;
  similarityScore?: Maybe<Scalars['Float']['output']>;
  thumbnailUrl?: Maybe<Scalars['String']['output']>;
  timestamp?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerChannelConnectionInput = {
  host: Scalars['String']['input'];
  password?: InputMaybe<Scalars['String']['input']>;
  path?: InputMaybe<Scalars['String']['input']>;
  port?: InputMaybe<Scalars['Int']['input']>;
  username?: InputMaybe<Scalars['String']['input']>;
};

export type SecurityServerChannelConnectionType = {
  __typename?: 'SecurityServerChannelConnectionType';
  hasPassword?: Maybe<Scalars['Boolean']['output']>;
  host?: Maybe<Scalars['String']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  port?: Maybe<Scalars['Int']['output']>;
  username?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerChannelType = {
  __typename?: 'SecurityServerChannelType';
  _id?: Maybe<Scalars['String']['output']>;
  alertsCount?: Maybe<Scalars['Int']['output']>;
  connection?: Maybe<SecurityServerChannelConnectionType>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  enabled?: Maybe<Scalars['Boolean']['output']>;
  minFaceQuality?: Maybe<Scalars['Int']['output']>;
  minFaceSizePx?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  recognitionFps?: Maybe<Scalars['Float']['output']>;
  similarityThreshold?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerProfileFilter = {
  includeDeleted?: InputMaybe<Scalars['String']['input']>;
  includeTest?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
};

export type SecurityServerProfileImageType = {
  __typename?: 'SecurityServerProfileImageType';
  _id?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  thumbnailUrl?: Maybe<Scalars['String']['output']>;
  uploadedAt?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerProfileType = {
  __typename?: 'SecurityServerProfileType';
  _id?: Maybe<Scalars['String']['output']>;
  alertsCount?: Maybe<Scalars['Int']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  defaultImageId?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  images?: Maybe<Array<Maybe<SecurityServerProfileImageType>>>;
  isTest?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type SecurityServerUsageChannelType = {
  __typename?: 'SecurityServerUsageChannelType';
  busySkipPct?: Maybe<Scalars['Float']['output']>;
  channelId?: Maybe<Scalars['String']['output']>;
  faceSkipPct?: Maybe<Scalars['Float']['output']>;
  faces?: Maybe<Scalars['Int']['output']>;
  frameHeight?: Maybe<Scalars['Int']['output']>;
  frameWidth?: Maybe<Scalars['Int']['output']>;
  inferenceSharePct?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  processedFps?: Maybe<Scalars['Float']['output']>;
  readFailures?: Maybe<Scalars['Int']['output']>;
  readFps?: Maybe<Scalars['Float']['output']>;
  recognitionFps?: Maybe<Scalars['Float']['output']>;
  reconnects?: Maybe<Scalars['Int']['output']>;
  skippedFaceQuality?: Maybe<Scalars['Int']['output']>;
  skippedFaceSize?: Maybe<Scalars['Int']['output']>;
};

export type SecurityServerUsageServerType = {
  __typename?: 'SecurityServerUsageServerType';
  activeChannels?: Maybe<Scalars['Int']['output']>;
  cpuAvgPct?: Maybe<Scalars['Float']['output']>;
  cpuCores?: Maybe<Scalars['Int']['output']>;
  dnnTarget?: Maybe<Scalars['String']['output']>;
  eventLoopLagMaxMs?: Maybe<Scalars['Float']['output']>;
  eventLoopLagP95Ms?: Maybe<Scalars['Float']['output']>;
  gpuMemTotalMb?: Maybe<Scalars['Float']['output']>;
  gpuMemUsedMb?: Maybe<Scalars['Float']['output']>;
  gpuUtilAvgPct?: Maybe<Scalars['Float']['output']>;
  gpuUtilMaxPct?: Maybe<Scalars['Float']['output']>;
  inferenceBusyAvgPct?: Maybe<Scalars['Float']['output']>;
  inferenceBusyMaxPct?: Maybe<Scalars['Float']['output']>;
  windowCount?: Maybe<Scalars['Int']['output']>;
};

export type SecurityServerUsageSummaryType = {
  __typename?: 'SecurityServerUsageSummaryType';
  channels?: Maybe<Array<Maybe<SecurityServerUsageChannelType>>>;
  coveredSeconds?: Maybe<Scalars['Int']['output']>;
  lastBucketAt?: Maybe<Scalars['String']['output']>;
  minutes?: Maybe<Scalars['Int']['output']>;
  server?: Maybe<SecurityServerUsageServerType>;
};

export type SecurityUserGroup = {
  __typename?: 'SecurityUserGroup';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<SecurityGroupMember>>>;
};

export type SkillsMatrixRowType = {
  __typename?: 'SkillsMatrixRowType';
  cells?: Maybe<Array<Maybe<CompetenceCellType>>>;
  job?: Maybe<JobType>;
  jobId?: Maybe<Scalars['String']['output']>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type SkillsMatrixType = {
  __typename?: 'SkillsMatrixType';
  competencies?: Maybe<Array<Maybe<CompetencyType>>>;
  rows?: Maybe<Array<Maybe<SkillsMatrixRowType>>>;
};

export type StockAdjustment = {
  __typename?: 'StockAdjustment';
  _id?: Maybe<Scalars['String']['output']>;
  adjustedBy?: Maybe<Scalars['String']['output']>;
  adjustmentDate?: Maybe<Scalars['String']['output']>;
  adjustmentReason?: Maybe<Scalars['String']['output']>;
  approvedBy?: Maybe<Scalars['String']['output']>;
  approvedOn?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  isInflow?: Maybe<Scalars['Boolean']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  refAdjustedBy?: Maybe<PersonType>;
  refPhysicalStore?: Maybe<PhysicalStore>;
  refStockItem?: Maybe<StockItem>;
  stockItemId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type StockItem = {
  __typename?: 'StockItem';
  _id?: Maybe<Scalars['String']['output']>;
  categoryId?: Maybe<Scalars['String']['output']>;
  categoryName?: Maybe<Scalars['String']['output']>;
  company?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  currentStockLevel?: Maybe<Scalars['Float']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  formattedName?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  issuanceFormsCount?: Maybe<Scalars['Float']['output']>;
  minStockLevel?: Maybe<Scalars['Float']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  purchaseFormsCount?: Maybe<Scalars['Float']['output']>;
  refPhysicalStore?: Maybe<PhysicalStore>;
  startingStockLevel?: Maybe<Scalars['Float']['output']>;
  stockAdjustmentsCount?: Maybe<Scalars['Float']['output']>;
  totalStockLevel?: Maybe<Scalars['Float']['output']>;
  unitOfMeasurement?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  verifiedOn?: Maybe<Scalars['String']['output']>;
};

export type StoreOrder = {
  __typename?: 'StoreOrder';
  _id?: Maybe<Scalars['String']['output']>;
  expectedDeliveryDate?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<StoreOrderLine>>>;
  number?: Maybe<Scalars['String']['output']>;
  orderDate?: Maybe<Scalars['String']['output']>;
  requisitionId?: Maybe<Scalars['String']['output']>;
  requisitionNumber?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  vendorName?: Maybe<Scalars['String']['output']>;
};

export type StoreOrderLine = {
  __typename?: 'StoreOrderLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Float']['output']>;
  receivedQuantity?: Maybe<Scalars['Float']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
};

export type StorePermissionGroupHolder = {
  __typename?: 'StorePermissionGroupHolder';
  groupId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type StorePermissionHolders = {
  __typename?: 'StorePermissionHolders';
  groupName?: Maybe<Scalars['String']['output']>;
  groups?: Maybe<Array<Maybe<StorePermissionGroupHolder>>>;
  key?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  users?: Maybe<Array<Maybe<StorePermissionUserHolder>>>;
};

export type StorePermissionUserHolder = {
  __typename?: 'StorePermissionUserHolder';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
  username?: Maybe<Scalars['String']['output']>;
};

export type StoreReceipt = {
  __typename?: 'StoreReceipt';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  deliveryNoteNo?: Maybe<Scalars['String']['output']>;
  lines?: Maybe<Array<Maybe<StoreReceiptLine>>>;
  notes?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  orderId?: Maybe<Scalars['String']['output']>;
  orderNumber?: Maybe<Scalars['String']['output']>;
  receivedBy?: Maybe<Scalars['String']['output']>;
  receivedByPerson?: Maybe<PersonBasicType>;
  receivedDate?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  voidReason?: Maybe<Scalars['String']['output']>;
  voidedAt?: Maybe<Scalars['String']['output']>;
};

export type StoreReceiptLine = {
  __typename?: 'StoreReceiptLine';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  externalCatalogId?: Maybe<Scalars['String']['output']>;
  orderLineId?: Maybe<Scalars['String']['output']>;
  receivedQuantity?: Maybe<Scalars['Float']['output']>;
  rejectedQuantity?: Maybe<Scalars['Float']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  unit?: Maybe<Scalars['String']['output']>;
};

export type StoreUserGroup = {
  __typename?: 'StoreUserGroup';
  _id: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  users?: Maybe<Array<Maybe<StoreUserGroupMember>>>;
};

export type StoreUserGroupMember = {
  __typename?: 'StoreUserGroupMember';
  displayName?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type SyncOrgLocationObserversResult = {
  __typename?: 'SyncOrgLocationObserversResult';
  addedCount?: Maybe<Scalars['Int']['output']>;
  committeesChecked?: Maybe<Scalars['Int']['output']>;
  removedCount?: Maybe<Scalars['Int']['output']>;
};

export type TeamAssignmentType = {
  __typename?: 'TeamAssignmentType';
  dutyId?: Maybe<Scalars['String']['output']>;
  location?: Maybe<DutyLocationType>;
  locationId?: Maybe<Scalars['String']['output']>;
  shift?: Maybe<DutyShiftType>;
  shiftId?: Maybe<Scalars['String']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
};

export type TeamMemberType = {
  __typename?: 'TeamMemberType';
  daysOfWeek?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  karkun?: Maybe<PersonBasicType>;
  karkunId?: Maybe<Scalars['String']['output']>;
};

export type TeamType = {
  __typename?: 'TeamType';
  _id?: Maybe<Scalars['String']['output']>;
  assignment?: Maybe<TeamAssignmentType>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  duty?: Maybe<DutyType>;
  dutyId?: Maybe<Scalars['String']['output']>;
  members?: Maybe<Array<Maybe<TeamMemberType>>>;
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
};

export type TrainingAttendeeResultInput = {
  attendance: Scalars['String']['input'];
  personId: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  result?: InputMaybe<Scalars['String']['input']>;
  score?: InputMaybe<Scalars['Float']['input']>;
};

export type TrainingAttendeeType = {
  __typename?: 'TrainingAttendeeType';
  attendance?: Maybe<Scalars['String']['output']>;
  effectiveness?: Maybe<TrainingEffectivenessType>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  score?: Maybe<Scalars['Float']['output']>;
};

export type TrainingCourseCompetencyInput = {
  competencyId: Scalars['String']['input'];
  level: Scalars['Int']['input'];
};

export type TrainingCourseCompetencyType = {
  __typename?: 'TrainingCourseCompetencyType';
  competency?: Maybe<CompetencyType>;
  competencyId?: Maybe<Scalars['String']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
};

export type TrainingCourseType = {
  __typename?: 'TrainingCourseType';
  _id?: Maybe<Scalars['String']['output']>;
  competencies?: Maybe<Array<Maybe<TrainingCourseCompetencyType>>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deliveryType?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  durationHours?: Maybe<Scalars['Float']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usedCount?: Maybe<Scalars['Int']['output']>;
};

export type TrainingEffectivenessType = {
  __typename?: 'TrainingEffectivenessType';
  evaluatedBy?: Maybe<Scalars['String']['output']>;
  evaluatedOn?: Maybe<Scalars['String']['output']>;
  rating?: Maybe<Scalars['Int']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
};

export type TrainingNeedPersonType = {
  __typename?: 'TrainingNeedPersonType';
  appraisalId?: Maybe<Scalars['String']['output']>;
  competencies?: Maybe<Array<Maybe<CompetencyType>>>;
  competencyIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  person?: Maybe<HrEmployeeType>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type TrainingNeedType = {
  __typename?: 'TrainingNeedType';
  course?: Maybe<TrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  people?: Maybe<Array<Maybe<TrainingNeedPersonType>>>;
};

export type TrainingSessionType = {
  __typename?: 'TrainingSessionType';
  _id?: Maybe<Scalars['String']['output']>;
  attendeeCount?: Maybe<Scalars['Int']['output']>;
  attendees?: Maybe<Array<Maybe<TrainingAttendeeType>>>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedBy?: Maybe<Scalars['String']['output']>;
  course?: Maybe<TrainingCourseType>;
  courseId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  effectivenessDueDate?: Maybe<Scalars['String']['output']>;
  endsOn?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Scalars['String']['output']>;
  scheduledOn?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  trainer?: Maybe<HrEmployeeType>;
  trainerName?: Maybe<Scalars['String']['output']>;
  trainerPersonId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  venue?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['Int']['output']>;
};

export type TrustedDeviceType = {
  __typename?: 'TrustedDeviceType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  lastUsedAt?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type TwoFactorSetupType = {
  __typename?: 'TwoFactorSetupType';
  qrCodeSvg?: Maybe<Scalars['String']['output']>;
  secret?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

export type UserAccountAvailabilityType = {
  __typename?: 'UserAccountAvailabilityType';
  emailMessage?: Maybe<Scalars['String']['output']>;
  userNameMessage?: Maybe<Scalars['String']['output']>;
};

export type UserFilter = {
  cityLocationId?: InputMaybe<Scalars['String']['input']>;
  mehfilLocationId?: InputMaybe<Scalars['String']['input']>;
  moduleAccess?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  serviceAccounts?: InputMaybe<Scalars['String']['input']>;
  showActive?: InputMaybe<Scalars['String']['input']>;
  showInactive?: InputMaybe<Scalars['String']['input']>;
  showLocked?: InputMaybe<Scalars['String']['input']>;
  showUnlocked?: InputMaybe<Scalars['String']['input']>;
};

export type UserGroupMemberType = {
  __typename?: 'UserGroupMemberType';
  displayName?: Maybe<Scalars['String']['output']>;
  karkun?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  userId: Scalars['String']['output'];
  username?: Maybe<Scalars['String']['output']>;
};

export type UserGroupType = {
  __typename?: 'UserGroupType';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  moduleName?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  permissions?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  users?: Maybe<Array<Maybe<UserGroupMemberType>>>;
};

export type UserType = {
  __typename?: 'UserType';
  _id?: Maybe<Scalars['String']['output']>;
  appEnvironment?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  emailVerified?: Maybe<Scalars['Boolean']['output']>;
  groups?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  hasStoreAccess?: Maybe<Scalars['Boolean']['output']>;
  isCurrentEmployee?: Maybe<Scalars['Boolean']['output']>;
  isServiceAccount?: Maybe<Scalars['Boolean']['output']>;
  isSuperAdmin?: Maybe<Scalars['Boolean']['output']>;
  karkun?: Maybe<PersonType>;
  lastActiveAt?: Maybe<Scalars['String']['output']>;
  lastLoggedInAt?: Maybe<Scalars['String']['output']>;
  locked?: Maybe<Scalars['Boolean']['output']>;
  loginBlockedAddresses?: Maybe<Scalars['Int']['output']>;
  permissions?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  person?: Maybe<PersonType>;
  personId?: Maybe<Scalars['String']['output']>;
  twoFactorEnabled?: Maybe<Scalars['Boolean']['output']>;
  untrustedLoginAddressesBlocked?: Maybe<Scalars['Boolean']['output']>;
  username?: Maybe<Scalars['String']['output']>;
};

export type Vendor = {
  __typename?: 'Vendor';
  _id?: Maybe<Scalars['String']['output']>;
  address?: Maybe<Scalars['String']['output']>;
  contactNumber?: Maybe<Scalars['String']['output']>;
  contactPerson?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  physicalStoreId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  usageCount?: Maybe<Scalars['Int']['output']>;
};

export type VisitorCardType = {
  __typename?: 'VisitorCardType';
  _id?: Maybe<Scalars['String']['output']>;
  bagLocation?: Maybe<Scalars['String']['output']>;
  baggageDetails?: Maybe<Scalars['String']['output']>;
  boothId?: Maybe<Scalars['String']['output']>;
  boothName?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledBy?: Maybe<Scalars['String']['output']>;
  cardNumber?: Maybe<Scalars['String']['output']>;
  cardType?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  issuedAt?: Maybe<Scalars['String']['output']>;
  issuedBy?: Maybe<Scalars['String']['output']>;
  refVisitor?: Maybe<PersonType>;
  registrationNumber?: Maybe<Scalars['String']['output']>;
  returnedAt?: Maybe<Scalars['String']['output']>;
  returnedBy?: Maybe<Scalars['String']['output']>;
  returnedToCnicNumber?: Maybe<Scalars['String']['output']>;
  returnedToImageUrl?: Maybe<Scalars['String']['output']>;
  returnedToName?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  vehicleType?: Maybe<Scalars['String']['output']>;
  visitorId?: Maybe<Scalars['String']['output']>;
};

export type VisitorFaceMatchType = {
  __typename?: 'VisitorFaceMatchType';
  person?: Maybe<PersonType>;
  score?: Maybe<Scalars['Float']['output']>;
};

export type VisitorFilter = {
  additionalInfo?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  cnicNumber?: InputMaybe<Scalars['String']['input']>;
  dataSource?: InputMaybe<Scalars['String']['input']>;
  ehadDate?: InputMaybe<Scalars['String']['input']>;
  ehadDuration?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pageIndex?: InputMaybe<Scalars['String']['input']>;
  pageSize?: InputMaybe<Scalars['String']['input']>;
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  tagId?: InputMaybe<Scalars['String']['input']>;
  updatedBetween?: InputMaybe<Scalars['String']['input']>;
};

export type VisitorReportRowType = {
  __typename?: 'VisitorReportRowType';
  _id?: Maybe<Scalars['String']['output']>;
  baggageCards?: Maybe<Array<Maybe<VisitorCardType>>>;
  latestActivityDate?: Maybe<Scalars['String']['output']>;
  parkingCards?: Maybe<Array<Maybe<VisitorCardType>>>;
  stays?: Maybe<Array<Maybe<VisitorStayType>>>;
  visitor?: Maybe<PersonType>;
};

export type VisitorStayType = {
  __typename?: 'VisitorStayType';
  _id?: Maybe<Scalars['String']['output']>;
  boothId?: Maybe<Scalars['String']['output']>;
  cancelledDate?: Maybe<Scalars['String']['output']>;
  cardNumber?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  dutyId?: Maybe<Scalars['String']['output']>;
  dutyName?: Maybe<Scalars['String']['output']>;
  dutyShiftName?: Maybe<Scalars['String']['output']>;
  fromDate?: Maybe<Scalars['String']['output']>;
  isExpired?: Maybe<Scalars['Boolean']['output']>;
  isValid?: Maybe<Scalars['Boolean']['output']>;
  numOfDays?: Maybe<Scalars['Float']['output']>;
  refVisitor?: Maybe<PersonType>;
  shiftId?: Maybe<Scalars['String']['output']>;
  shiftName?: Maybe<Scalars['String']['output']>;
  stayAllowedBy?: Maybe<Scalars['String']['output']>;
  stayReason?: Maybe<Scalars['String']['output']>;
  toDate?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  visitorId?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceCommitteeMemberType = {
  __typename?: 'WorkspaceCommitteeMemberType';
  contactNumber1?: Maybe<Scalars['String']['output']>;
  contactNumber2?: Maybe<Scalars['String']['output']>;
  hasLoginAccount?: Maybe<Scalars['Boolean']['output']>;
  imageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  karkunId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceCommitteeType = {
  __typename?: 'WorkspaceCommitteeType';
  _id?: Maybe<Scalars['String']['output']>;
  canManageMembers?: Maybe<Scalars['Boolean']['output']>;
  color?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  features?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  guestCount?: Maybe<Scalars['Int']['output']>;
  locationId?: Maybe<Scalars['String']['output']>;
  memberCount?: Maybe<Scalars['Int']['output']>;
  members?: Maybe<Array<Maybe<WorkspaceCommitteeMemberType>>>;
  name?: Maybe<Scalars['String']['output']>;
  observerCount?: Maybe<Scalars['Int']['output']>;
};

export type WorkspaceDashboardType = {
  __typename?: 'WorkspaceDashboardType';
  activeProjectCount?: Maybe<Scalars['Int']['output']>;
  features?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  memberCount?: Maybe<Scalars['Int']['output']>;
  myOverdueTaskCount?: Maybe<Scalars['Int']['output']>;
  openActionItemCount?: Maybe<Scalars['Int']['output']>;
  openPollCount?: Maybe<Scalars['Int']['output']>;
  openTaskCount?: Maybe<Scalars['Int']['output']>;
  overdueTaskCount?: Maybe<Scalars['Int']['output']>;
  pendingInvitationCount?: Maybe<Scalars['Int']['output']>;
  pendingVoteCount?: Maybe<Scalars['Int']['output']>;
  upcomingMeetingCount?: Maybe<Scalars['Int']['output']>;
};

export type WorkspaceDocumentActivityType = {
  __typename?: 'WorkspaceDocumentActivityType';
  _id?: Maybe<Scalars['String']['output']>;
  action?: Maybe<Scalars['String']['output']>;
  at?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  entityId?: Maybe<Scalars['String']['output']>;
  entityType?: Maybe<Scalars['String']['output']>;
  userName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceDocumentDownloadType = {
  __typename?: 'WorkspaceDocumentDownloadType';
  fileName?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceDocumentFolderContentsType = {
  __typename?: 'WorkspaceDocumentFolderContentsType';
  documents?: Maybe<PagedWorkspaceDocumentType>;
  folders?: Maybe<Array<Maybe<WorkspaceDocumentFolderType>>>;
  path?: Maybe<Array<Maybe<WorkspaceDocumentFolderType>>>;
};

export type WorkspaceDocumentFolderType = {
  __typename?: 'WorkspaceDocumentFolderType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  deletedByName?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedByName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceDocumentLockType = {
  __typename?: 'WorkspaceDocumentLockType';
  expiresAt?: Maybe<Scalars['String']['output']>;
  isMine?: Maybe<Scalars['Boolean']['output']>;
  lockedAt?: Maybe<Scalars['String']['output']>;
  note?: Maybe<Scalars['String']['output']>;
  userName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceDocumentTrashType = {
  __typename?: 'WorkspaceDocumentTrashType';
  documents?: Maybe<Array<Maybe<WorkspaceDocumentType>>>;
  folders?: Maybe<Array<Maybe<WorkspaceDocumentFolderType>>>;
};

export type WorkspaceDocumentType = {
  __typename?: 'WorkspaceDocumentType';
  _id?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  currentVersionNumber?: Maybe<Scalars['Int']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  deletedByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  folderId?: Maybe<Scalars['String']['output']>;
  folderName?: Maybe<Scalars['String']['output']>;
  lock?: Maybe<WorkspaceDocumentLockType>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Float']['output']>;
  tags?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedByName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceDocumentUploadType = {
  __typename?: 'WorkspaceDocumentUploadType';
  contentType?: Maybe<Scalars['String']['output']>;
  documentId?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  uploadId?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceDocumentVersionType = {
  __typename?: 'WorkspaceDocumentVersionType';
  _id?: Maybe<Scalars['String']['output']>;
  comment?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  isCurrent?: Maybe<Scalars['Boolean']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Float']['output']>;
  versionNumber?: Maybe<Scalars['Int']['output']>;
};

export type WorkspaceDocumentsInfoType = {
  __typename?: 'WorkspaceDocumentsInfoType';
  canManage?: Maybe<Scalars['Boolean']['output']>;
  maxFileSize?: Maybe<Scalars['Float']['output']>;
};

export type WorkspaceLocationType = {
  __typename?: 'WorkspaceLocationType';
  _id?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentId?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingActionItemInput = {
  agendaItemId?: InputMaybe<Scalars['String']['input']>;
  assigneeId?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  dueDate?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type WorkspaceMeetingActionItemType = {
  __typename?: 'WorkspaceMeetingActionItemType';
  _id?: Maybe<Scalars['String']['output']>;
  agendaItemId?: Maybe<Scalars['String']['output']>;
  assigneeId?: Maybe<Scalars['String']['output']>;
  assigneeName?: Maybe<Scalars['String']['output']>;
  canChangeStatus?: Maybe<Scalars['Boolean']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedByName?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  meetingEndsAt?: Maybe<Scalars['String']['output']>;
  meetingId?: Maybe<Scalars['String']['output']>;
  meetingTitle?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingActivityType = {
  __typename?: 'WorkspaceMeetingActivityType';
  _id?: Maybe<Scalars['String']['output']>;
  action?: Maybe<Scalars['String']['output']>;
  at?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  entityId?: Maybe<Scalars['String']['output']>;
  entityType?: Maybe<Scalars['String']['output']>;
  meetingId?: Maybe<Scalars['String']['output']>;
  userName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingAgendaItemInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  durationMinutes?: InputMaybe<Scalars['Int']['input']>;
  presenterId?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type WorkspaceMeetingAgendaItemType = {
  __typename?: 'WorkspaceMeetingAgendaItemType';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  durationMinutes?: Maybe<Scalars['Int']['output']>;
  presenterId?: Maybe<Scalars['String']['output']>;
  presenterName?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingAttachmentType = {
  __typename?: 'WorkspaceMeetingAttachmentType';
  _id?: Maybe<Scalars['String']['output']>;
  canDelete?: Maybe<Scalars['Boolean']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  fileName?: Maybe<Scalars['String']['output']>;
  mimeType?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Float']['output']>;
};

export type WorkspaceMeetingAttendanceInput = {
  note?: InputMaybe<Scalars['String']['input']>;
  participantId: Scalars['String']['input'];
  status?: InputMaybe<Scalars['String']['input']>;
};

export type WorkspaceMeetingDownloadType = {
  __typename?: 'WorkspaceMeetingDownloadType';
  fileName?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  endsAt: Scalars['String']['input'];
  location?: InputMaybe<Scalars['String']['input']>;
  startsAt: Scalars['String']['input'];
  title: Scalars['String']['input'];
  videoCall?: InputMaybe<Scalars['Boolean']['input']>;
};

export type WorkspaceMeetingMemberType = {
  __typename?: 'WorkspaceMeetingMemberType';
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  participantId?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingParticipantType = {
  __typename?: 'WorkspaceMeetingParticipantType';
  attendanceMarkedAt?: Maybe<Scalars['String']['output']>;
  attendanceMarkedByName?: Maybe<Scalars['String']['output']>;
  attendanceNote?: Maybe<Scalars['String']['output']>;
  attendanceStatus?: Maybe<Scalars['String']['output']>;
  isMe?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  participantId?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
  rsvpComment?: Maybe<Scalars['String']['output']>;
  rsvpRespondedAt?: Maybe<Scalars['String']['output']>;
  rsvpStatus?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingType = {
  __typename?: 'WorkspaceMeetingType';
  _id?: Maybe<Scalars['String']['output']>;
  agenda?: Maybe<Array<Maybe<WorkspaceMeetingAgendaItemType>>>;
  attachmentCount?: Maybe<Scalars['Int']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledByName?: Maybe<Scalars['String']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedByName?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  endsAt?: Maybe<Scalars['String']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  minutes?: Maybe<Scalars['String']['output']>;
  minutesUpdatedAt?: Maybe<Scalars['String']['output']>;
  minutesUpdatedByName?: Maybe<Scalars['String']['output']>;
  myRsvpStatus?: Maybe<Scalars['String']['output']>;
  openActionItemCount?: Maybe<Scalars['Int']['output']>;
  participants?: Maybe<Array<Maybe<WorkspaceMeetingParticipantType>>>;
  startsAt?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  timeZone?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedByName?: Maybe<Scalars['String']['output']>;
  videoCall?: Maybe<Scalars['Boolean']['output']>;
};

export type WorkspaceMeetingUploadType = {
  __typename?: 'WorkspaceMeetingUploadType';
  contentType?: Maybe<Scalars['String']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  uploadId?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMeetingVideoCallInfoType = {
  __typename?: 'WorkspaceMeetingVideoCallInfoType';
  participantCount?: Maybe<Scalars['Int']['output']>;
};

export type WorkspaceMeetingVideoCallType = {
  __typename?: 'WorkspaceMeetingVideoCallType';
  url: Scalars['String']['output'];
};

export type WorkspaceMeetingsInfoType = {
  __typename?: 'WorkspaceMeetingsInfoType';
  canJoinVideoCall?: Maybe<Scalars['Boolean']['output']>;
  canManage?: Maybe<Scalars['Boolean']['output']>;
  maxFileSize?: Maybe<Scalars['Float']['output']>;
  myParticipantId?: Maybe<Scalars['String']['output']>;
  timeZone?: Maybe<Scalars['String']['output']>;
  videoCallsEnabled?: Maybe<Scalars['Boolean']['output']>;
};

export type WorkspaceMehfilDetailsType = {
  __typename?: 'WorkspaceMehfilDetailsType';
  locationId: Scalars['String']['output'];
  mehfilDetails?: Maybe<OrgLocationMehfilDetailsType>;
  name: Scalars['String']['output'];
  permissions: Array<Scalars['String']['output']>;
};

export type WorkspaceMonitoringAlertType = {
  __typename?: 'WorkspaceMonitoringAlertType';
  _id?: Maybe<Scalars['String']['output']>;
  channelName?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  profileIsTest?: Maybe<Scalars['Boolean']['output']>;
  profileName?: Maybe<Scalars['String']['output']>;
  review?: Maybe<Scalars['String']['output']>;
  similarityScore?: Maybe<Scalars['Float']['output']>;
  thumbnailUrl?: Maybe<Scalars['String']['output']>;
  timestamp?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMonitoringProfilePhotoType = {
  __typename?: 'WorkspaceMonitoringProfilePhotoType';
  _id?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  thumbnailUrl?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceMonitoringProfileType = {
  __typename?: 'WorkspaceMonitoringProfileType';
  _id?: Maybe<Scalars['String']['output']>;
  alertsCount?: Maybe<Scalars['Int']['output']>;
  isTest?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  photos?: Maybe<Array<Maybe<WorkspaceMonitoringProfilePhotoType>>>;
};

export type WorkspaceNightStayType = {
  __typename?: 'WorkspaceNightStayType';
  _id?: Maybe<Scalars['String']['output']>;
  city?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  fromDate?: Maybe<Scalars['String']['output']>;
  numOfDays?: Maybe<Scalars['Float']['output']>;
  stayAllowedBy?: Maybe<Scalars['String']['output']>;
  stayHistory?: Maybe<Array<Maybe<WorkspaceStayHistoryItemType>>>;
  stayReason?: Maybe<Scalars['String']['output']>;
  toDate?: Maybe<Scalars['String']['output']>;
  visitorId?: Maybe<Scalars['String']['output']>;
  visitorImageThumbnailUrl?: Maybe<Scalars['String']['output']>;
  visitorImageUrl?: Maybe<Scalars['String']['output']>;
  visitorName?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollActivityType = {
  __typename?: 'WorkspacePollActivityType';
  _id?: Maybe<Scalars['String']['output']>;
  action?: Maybe<Scalars['String']['output']>;
  at?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  entityId?: Maybe<Scalars['String']['output']>;
  entityType?: Maybe<Scalars['String']['output']>;
  pollId?: Maybe<Scalars['String']['output']>;
  userName?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollAnswerInput = {
  optionIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  questionId: Scalars['String']['input'];
};

export type WorkspacePollAnswerType = {
  __typename?: 'WorkspacePollAnswerType';
  optionIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  questionId?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollInput = {
  anonymous?: InputMaybe<Scalars['Boolean']['input']>;
  closesAt: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  questions?: InputMaybe<Array<InputMaybe<WorkspacePollQuestionInput>>>;
  title: Scalars['String']['input'];
};

export type WorkspacePollOptionInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  text: Scalars['String']['input'];
};

export type WorkspacePollOptionResultType = {
  __typename?: 'WorkspacePollOptionResultType';
  count?: Maybe<Scalars['Int']['output']>;
  optionId?: Maybe<Scalars['String']['output']>;
  percentage?: Maybe<Scalars['Float']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  voters?: Maybe<Array<Maybe<WorkspacePollVoterType>>>;
};

export type WorkspacePollOptionType = {
  __typename?: 'WorkspacePollOptionType';
  _id?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollQuestionInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  maxChoices?: InputMaybe<Scalars['Int']['input']>;
  minChoices?: InputMaybe<Scalars['Int']['input']>;
  options: Array<InputMaybe<WorkspacePollOptionInput>>;
  required?: InputMaybe<Scalars['Boolean']['input']>;
  text: Scalars['String']['input'];
  type?: InputMaybe<Scalars['String']['input']>;
};

export type WorkspacePollQuestionResultType = {
  __typename?: 'WorkspacePollQuestionResultType';
  answeredCount?: Maybe<Scalars['Int']['output']>;
  options?: Maybe<Array<Maybe<WorkspacePollOptionResultType>>>;
  questionId?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollQuestionType = {
  __typename?: 'WorkspacePollQuestionType';
  _id?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  maxChoices?: Maybe<Scalars['Int']['output']>;
  minChoices?: Maybe<Scalars['Int']['output']>;
  options?: Maybe<Array<Maybe<WorkspacePollOptionType>>>;
  required?: Maybe<Scalars['Boolean']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollResultsType = {
  __typename?: 'WorkspacePollResultsType';
  anonymous?: Maybe<Scalars['Boolean']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  pollId?: Maybe<Scalars['String']['output']>;
  questions?: Maybe<Array<Maybe<WorkspacePollQuestionResultType>>>;
  status?: Maybe<Scalars['String']['output']>;
  totalVoters?: Maybe<Scalars['Int']['output']>;
};

export type WorkspacePollType = {
  __typename?: 'WorkspacePollType';
  _id?: Maybe<Scalars['String']['output']>;
  anonymous?: Maybe<Scalars['Boolean']['output']>;
  canSeeResults?: Maybe<Scalars['Boolean']['output']>;
  cancellationReason?: Maybe<Scalars['String']['output']>;
  cancelledAt?: Maybe<Scalars['String']['output']>;
  cancelledByName?: Maybe<Scalars['String']['output']>;
  closedAt?: Maybe<Scalars['String']['output']>;
  closedByName?: Maybe<Scalars['String']['output']>;
  closesAt?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  hasVoted?: Maybe<Scalars['Boolean']['output']>;
  isEligible?: Maybe<Scalars['Boolean']['output']>;
  myAnswers?: Maybe<Array<Maybe<WorkspacePollAnswerType>>>;
  openedAt?: Maybe<Scalars['String']['output']>;
  questions?: Maybe<Array<Maybe<WorkspacePollQuestionType>>>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedByName?: Maybe<Scalars['String']['output']>;
  voteCount?: Maybe<Scalars['Int']['output']>;
};

export type WorkspacePollVoterType = {
  __typename?: 'WorkspacePollVoterType';
  hasVoted?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  voterId?: Maybe<Scalars['String']['output']>;
};

export type WorkspacePollsInfoType = {
  __typename?: 'WorkspacePollsInfoType';
  canManage?: Maybe<Scalars['Boolean']['output']>;
  myVoterId?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceProjectInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  objective?: InputMaybe<Scalars['String']['input']>;
  participantIds?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  startDate?: InputMaybe<Scalars['String']['input']>;
  tags?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  targetDate?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type WorkspaceProjectMemberType = {
  __typename?: 'WorkspaceProjectMemberType';
  isCoordinator?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceProjectParticipantType = {
  __typename?: 'WorkspaceProjectParticipantType';
  name?: Maybe<Scalars['String']['output']>;
  personId?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceProjectType = {
  __typename?: 'WorkspaceProjectType';
  _id?: Maybe<Scalars['String']['output']>;
  canManage?: Maybe<Scalars['Boolean']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedByName?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  doneCount?: Maybe<Scalars['Int']['output']>;
  isOverdue?: Maybe<Scalars['Boolean']['output']>;
  isParticipant?: Maybe<Scalars['Boolean']['output']>;
  objective?: Maybe<Scalars['String']['output']>;
  openTaskCount?: Maybe<Scalars['Int']['output']>;
  participantCount?: Maybe<Scalars['Int']['output']>;
  participants?: Maybe<Array<Maybe<WorkspaceProjectParticipantType>>>;
  progress?: Maybe<Scalars['Int']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  targetDate?: Maybe<Scalars['String']['output']>;
  taskCount?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedByName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceProjectsActivityType = {
  __typename?: 'WorkspaceProjectsActivityType';
  _id?: Maybe<Scalars['String']['output']>;
  action?: Maybe<Scalars['String']['output']>;
  at?: Maybe<Scalars['String']['output']>;
  details?: Maybe<Scalars['String']['output']>;
  entityId?: Maybe<Scalars['String']['output']>;
  entityType?: Maybe<Scalars['String']['output']>;
  projectId?: Maybe<Scalars['String']['output']>;
  taskId?: Maybe<Scalars['String']['output']>;
  userName?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceProjectsInfoType = {
  __typename?: 'WorkspaceProjectsInfoType';
  canManage?: Maybe<Scalars['Boolean']['output']>;
  myPersonId?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceStayHistoryItemType = {
  __typename?: 'WorkspaceStayHistoryItemType';
  _id?: Maybe<Scalars['String']['output']>;
  fromDate?: Maybe<Scalars['String']['output']>;
  numOfDays?: Maybe<Scalars['Float']['output']>;
  stayReason?: Maybe<Scalars['String']['output']>;
  toDate?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceTaskCommentType = {
  __typename?: 'WorkspaceTaskCommentType';
  _id?: Maybe<Scalars['String']['output']>;
  authorName?: Maybe<Scalars['String']['output']>;
  canDelete?: Maybe<Scalars['Boolean']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  isOwn?: Maybe<Scalars['Boolean']['output']>;
  taskId?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
};

export type WorkspaceTaskInput = {
  assigneeId?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  dueDate?: InputMaybe<Scalars['String']['input']>;
  priority?: InputMaybe<Scalars['String']['input']>;
  projectId?: InputMaybe<Scalars['String']['input']>;
  tags?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  title: Scalars['String']['input'];
};

export type WorkspaceTaskType = {
  __typename?: 'WorkspaceTaskType';
  _id?: Maybe<Scalars['String']['output']>;
  assigneeId?: Maybe<Scalars['String']['output']>;
  assigneeName?: Maybe<Scalars['String']['output']>;
  canManage?: Maybe<Scalars['Boolean']['output']>;
  canUpdate?: Maybe<Scalars['Boolean']['output']>;
  commentCount?: Maybe<Scalars['Int']['output']>;
  completedAt?: Maybe<Scalars['String']['output']>;
  completedByName?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdByName?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  dueDate?: Maybe<Scalars['String']['output']>;
  isOverdue?: Maybe<Scalars['Boolean']['output']>;
  priority?: Maybe<Scalars['String']['output']>;
  progress?: Maybe<Scalars['Int']['output']>;
  projectId?: Maybe<Scalars['String']['output']>;
  projectTitle?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedByName?: Maybe<Scalars['String']['output']>;
};
