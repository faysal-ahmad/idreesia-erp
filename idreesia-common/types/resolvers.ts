import type * as Types from './graphql';

import type { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Types.Maybe<TTypes> | Promise<Types.Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = ResolversObject<{
  AdminHrEmployeesBaseDataInput: Types.AdminHrEmployeesBaseDataInput;
  AdminHrEmployeesBaseOption: Types.AdminHrEmployeesBaseOption;
  AdminHrEmployeesTransactionalDataInput: Types.AdminHrEmployeesTransactionalDataInput;
  AdminHrEmployeesTransactionalOption: Types.AdminHrEmployeesTransactionalOption;
  AdminHrKarkunsBaseDataInput: Types.AdminHrKarkunsBaseDataInput;
  AdminHrKarkunsBaseOption: Types.AdminHrKarkunsBaseOption;
  AdminHrKarkunsTransactionalDataInput: Types.AdminHrKarkunsTransactionalDataInput;
  AdminHrKarkunsTransactionalOption: Types.AdminHrKarkunsTransactionalOption;
  AdminKarkunLocationType: ResolverTypeWrapper<Types.AdminKarkunLocationType>;
  AdminPurchasingBaseDataInput: Types.AdminPurchasingBaseDataInput;
  AdminPurchasingBaseOption: Types.AdminPurchasingBaseOption;
  AdminPurchasingTransactionalDataInput: Types.AdminPurchasingTransactionalDataInput;
  AdminPurchasingTransactionalOption: Types.AdminPurchasingTransactionalOption;
  AdminSampleDataCount: ResolverTypeWrapper<Types.AdminSampleDataCount>;
  AdminSampleDataResult: ResolverTypeWrapper<Types.AdminSampleDataResult>;
  AdminSampleDataStatus: ResolverTypeWrapper<Types.AdminSampleDataStatus>;
  AdminStoresBaseDataInput: Types.AdminStoresBaseDataInput;
  AdminStoresStockLevel: Types.AdminStoresStockLevel;
  AdminStoresTransactionalDataInput: Types.AdminStoresTransactionalDataInput;
  AdminStoresTransactionalOption: Types.AdminStoresTransactionalOption;
  AiAssistantModuleSettingsInput: Types.AiAssistantModuleSettingsInput;
  AiAssistantModuleSettingsType: ResolverTypeWrapper<Types.AiAssistantModuleSettingsType>;
  AppraisalCriterionInput: Types.AppraisalCriterionInput;
  AppraisalCriterionType: ResolverTypeWrapper<Types.AppraisalCriterionType>;
  AppraisalRatingInput: Types.AppraisalRatingInput;
  AppraisalRatingType: ResolverTypeWrapper<Types.AppraisalRatingType>;
  AppraisalTemplateType: ResolverTypeWrapper<Types.AppraisalTemplateType>;
  Attachment: ResolverTypeWrapper<Types.Attachment>;
  AuditChecklistItemInput: Types.AuditChecklistItemInput;
  AuditChecklistItemType: ResolverTypeWrapper<Types.AuditChecklistItemType>;
  AuditChecklistType: ResolverTypeWrapper<Types.AuditChecklistType>;
  AuditFindingType: ResolverTypeWrapper<Types.AuditFindingType>;
  AuditLogFilter: Types.AuditLogFilter;
  AuditLogType: ResolverTypeWrapper<Types.AuditLogType>;
  BenefitLineInput: Types.BenefitLineInput;
  BenefitLineType: ResolverTypeWrapper<Types.BenefitLineType>;
  BenefitTypeType: ResolverTypeWrapper<Types.BenefitTypeType>;
  BonusLineType: ResolverTypeWrapper<Types.BonusLineType>;
  BonusRunType: ResolverTypeWrapper<Types.BonusRunType>;
  BonusTypeType: ResolverTypeWrapper<Types.BonusTypeType>;
  Boolean: ResolverTypeWrapper<Types.Scalars['Boolean']['output']>;
  CityFilter: Types.CityFilter;
  CityMehfilType: ResolverTypeWrapper<Types.CityMehfilType>;
  CityType: ResolverTypeWrapper<Types.CityType>;
  CommitteeBasicType: ResolverTypeWrapper<Types.CommitteeBasicType>;
  CommitteeFeatureType: ResolverTypeWrapper<Types.CommitteeFeatureType>;
  CommitteeMemberType: ResolverTypeWrapper<Types.CommitteeMemberType>;
  CommitteeMembersPageType: ResolverTypeWrapper<Types.CommitteeMembersPageType>;
  CommitteeRole: Types.CommitteeRole;
  CommitteeType: ResolverTypeWrapper<Types.CommitteeType>;
  CompetenceCellType: ResolverTypeWrapper<Types.CompetenceCellType>;
  CompetencyType: ResolverTypeWrapper<Types.CompetencyType>;
  CorrespondenceAiChatType: ResolverTypeWrapper<Types.CorrespondenceAiChatType>;
  CorrespondenceAiMessageType: ResolverTypeWrapper<Types.CorrespondenceAiMessageType>;
  CorrespondenceAiQueryResultType: ResolverTypeWrapper<Types.CorrespondenceAiQueryResultType>;
  CorrespondenceAiStatusType: ResolverTypeWrapper<Types.CorrespondenceAiStatusType>;
  CorrespondenceAiViewFieldType: ResolverTypeWrapper<Types.CorrespondenceAiViewFieldType>;
  CorrespondenceAiViewType: ResolverTypeWrapper<Types.CorrespondenceAiViewType>;
  CorrespondenceCategoryQuestionnaireType: ResolverTypeWrapper<Types.CorrespondenceCategoryQuestionnaireType>;
  CorrespondenceConversationFilter: Types.CorrespondenceConversationFilter;
  CorrespondenceConversationType: ResolverTypeWrapper<Types.CorrespondenceConversationType>;
  CorrespondenceEntryType: ResolverTypeWrapper<Types.CorrespondenceEntryType>;
  CorrespondenceFilledAnswerInput: Types.CorrespondenceFilledAnswerInput;
  CorrespondenceFilledAnswerType: ResolverTypeWrapper<Types.CorrespondenceFilledAnswerType>;
  CorrespondenceFilledQuestionnaireInput: Types.CorrespondenceFilledQuestionnaireInput;
  CorrespondenceFilledQuestionnaireType: ResolverTypeWrapper<Types.CorrespondenceFilledQuestionnaireType>;
  CorrespondenceFollowUpAfterInput: Types.CorrespondenceFollowUpAfterInput;
  CorrespondenceFollowUpAfterType: ResolverTypeWrapper<Types.CorrespondenceFollowUpAfterType>;
  CorrespondenceGroupMember: ResolverTypeWrapper<Types.CorrespondenceGroupMember>;
  CorrespondenceInformationRequestType: ResolverTypeWrapper<Types.CorrespondenceInformationRequestType>;
  CorrespondenceIssueCategoryType: ResolverTypeWrapper<Types.CorrespondenceIssueCategoryType>;
  CorrespondenceLibraryResponseType: ResolverTypeWrapper<Types.CorrespondenceLibraryResponseType>;
  CorrespondencePeghamTokenType: ResolverTypeWrapper<Types.CorrespondencePeghamTokenType>;
  CorrespondencePermissionAssignment: ResolverTypeWrapper<Types.CorrespondencePermissionAssignment>;
  CorrespondencePermissionCommitteeHolder: ResolverTypeWrapper<Types.CorrespondencePermissionCommitteeHolder>;
  CorrespondencePermissionGroup: ResolverTypeWrapper<Types.CorrespondencePermissionGroup>;
  CorrespondencePermissionGroupHolder: ResolverTypeWrapper<Types.CorrespondencePermissionGroupHolder>;
  CorrespondencePermissionHolder: ResolverTypeWrapper<Types.CorrespondencePermissionHolder>;
  CorrespondencePersonType: ResolverTypeWrapper<Types.CorrespondencePersonType>;
  CorrespondenceQuestionInput: Types.CorrespondenceQuestionInput;
  CorrespondenceQuestionOptionInput: Types.CorrespondenceQuestionOptionInput;
  CorrespondenceQuestionOptionType: ResolverTypeWrapper<Types.CorrespondenceQuestionOptionType>;
  CorrespondenceQuestionType: ResolverTypeWrapper<Types.CorrespondenceQuestionType>;
  CorrespondenceQuestionnaireNameType: ResolverTypeWrapper<Types.CorrespondenceQuestionnaireNameType>;
  CorrespondenceQuestionnaireToAskType: ResolverTypeWrapper<Types.CorrespondenceQuestionnaireToAskType>;
  CorrespondenceQuestionnaireType: ResolverTypeWrapper<Types.CorrespondenceQuestionnaireType>;
  CorrespondenceRelationshipType: ResolverTypeWrapper<Types.CorrespondenceRelationshipType>;
  CorrespondenceRequestedQuestionnaireType: ResolverTypeWrapper<Types.CorrespondenceRequestedQuestionnaireType>;
  CorrespondenceUserGroup: ResolverTypeWrapper<Types.CorrespondenceUserGroup>;
  Currency: ResolverTypeWrapper<Types.Scalars['Currency']['output']>;
  DaAccessType: ResolverTypeWrapper<Types.DaAccessType>;
  DaAttendanceSheetRowType: ResolverTypeWrapper<Types.DaAttendanceSheetRowType>;
  DaDutyMemberType: ResolverTypeWrapper<Types.DaDutyMemberType>;
  DaDutyType: ResolverTypeWrapper<Types.DaDutyType>;
  DaGeoLocationInput: Types.DaGeoLocationInput;
  DaMehfilDutyType: ResolverTypeWrapper<Types.DaMehfilDutyType>;
  DaMyDutyType: ResolverTypeWrapper<Types.DaMyDutyType>;
  DaMyLocationType: ResolverTypeWrapper<Types.DaMyLocationType>;
  DaPlanDayType: ResolverTypeWrapper<Types.DaPlanDayType>;
  DaPlanDaysType: ResolverTypeWrapper<Types.DaPlanDaysType>;
  DaPlanKarkunType: ResolverTypeWrapper<Types.DaPlanKarkunType>;
  Date: ResolverTypeWrapper<Types.Scalars['Date']['output']>;
  DateTime: ResolverTypeWrapper<Types.Scalars['DateTime']['output']>;
  DisciplinaryActionType: ResolverTypeWrapper<Types.DisciplinaryActionType>;
  DiscussionAttachmentType: ResolverTypeWrapper<Types.DiscussionAttachmentType>;
  DiscussionInfoType: ResolverTypeWrapper<Types.DiscussionInfoType>;
  DiscussionMemberType: ResolverTypeWrapper<Types.DiscussionMemberType>;
  DiscussionMessagePageType: ResolverTypeWrapper<Types.DiscussionMessagePageType>;
  DiscussionMessageType: ResolverTypeWrapper<Types.DiscussionMessageType>;
  DiscussionReactionType: ResolverTypeWrapper<Types.DiscussionReactionType>;
  DiscussionSyncType: ResolverTypeWrapper<Types.DiscussionSyncType>;
  DiscussionUnreadCountType: ResolverTypeWrapper<Types.DiscussionUnreadCountType>;
  DiscussionVideoCallInfoType: ResolverTypeWrapper<Types.DiscussionVideoCallInfoType>;
  DiscussionVideoCallType: ResolverTypeWrapper<Types.DiscussionVideoCallType>;
  DuplicatePersonGroupType: ResolverTypeWrapper<Types.DuplicatePersonGroupType>;
  DuplicatePersonSummaryType: ResolverTypeWrapper<Types.DuplicatePersonSummaryType>;
  DutiesAttendancePermission: Types.DutiesAttendancePermission;
  DutyAttendanceSheetRowType: ResolverTypeWrapper<Types.DutyAttendanceSheetRowType>;
  DutyLocationType: ResolverTypeWrapper<Types.DutyLocationType>;
  DutyPlanDaysDayType: ResolverTypeWrapper<Types.DutyPlanDaysDayType>;
  DutyPlanDaysKarkunType: ResolverTypeWrapper<Types.DutyPlanDaysKarkunType>;
  DutyPlanDaysSlotType: ResolverTypeWrapper<Types.DutyPlanDaysSlotType>;
  DutyPlanDaysType: ResolverTypeWrapper<Types.DutyPlanDaysType>;
  DutyPlanWeekSlotType: ResolverTypeWrapper<Types.DutyPlanWeekSlotType>;
  DutyPlanWeekType: ResolverTypeWrapper<Types.DutyPlanWeekType>;
  DutyShiftType: ResolverTypeWrapper<Types.DutyShiftType>;
  DutyType: ResolverTypeWrapper<Types.DutyType>;
  EmailAddress: ResolverTypeWrapper<Types.Scalars['EmailAddress']['output']>;
  EmployeeAttendanceSheetRowType: ResolverTypeWrapper<Types.EmployeeAttendanceSheetRowType>;
  EmployeeCompetenceType: ResolverTypeWrapper<Types.EmployeeCompetenceType>;
  EmployeeRosterDayEmployeeType: ResolverTypeWrapper<Types.EmployeeRosterDayEmployeeType>;
  EmployeeRosterDayType: ResolverTypeWrapper<Types.EmployeeRosterDayType>;
  EmployeeRosterDaysType: ResolverTypeWrapper<Types.EmployeeRosterDaysType>;
  EmploymentEventType: ResolverTypeWrapper<Types.EmploymentEventType>;
  EnrolledTrustedDeviceType: ResolverTypeWrapper<Types.EnrolledTrustedDeviceType>;
  FaceRecognitionSettingsType: ResolverTypeWrapper<Types.FaceRecognitionSettingsType>;
  FaceRecognitionSettingsValuesType: ResolverTypeWrapper<Types.FaceRecognitionSettingsValuesType>;
  FaceVectorResultType: ResolverTypeWrapper<Types.FaceVectorResultType>;
  Float: ResolverTypeWrapper<Types.Scalars['Float']['output']>;
  FreeFormCityType: ResolverTypeWrapper<Types.FreeFormCityType>;
  FreeFormValueType: ResolverTypeWrapper<Types.FreeFormValueType>;
  HrAiConversationType: ResolverTypeWrapper<Types.HrAiConversationType>;
  HrAiDocumentReviewType: ResolverTypeWrapper<Types.HrAiDocumentReviewType>;
  HrAiMessageType: ResolverTypeWrapper<Types.HrAiMessageType>;
  HrAiModelInput: Types.HrAiModelInput;
  HrAiModelType: ResolverTypeWrapper<Types.HrAiModelType>;
  HrAiModuleSettingsInput: Types.HrAiModuleSettingsInput;
  HrAiModuleSettingsType: ResolverTypeWrapper<Types.HrAiModuleSettingsType>;
  HrAiQueryLogType: ResolverTypeWrapper<Types.HrAiQueryLogType>;
  HrAiQueryResultType: ResolverTypeWrapper<Types.HrAiQueryResultType>;
  HrAiSettingsInput: Types.HrAiSettingsInput;
  HrAiSettingsType: ResolverTypeWrapper<Types.HrAiSettingsType>;
  HrAiStatusType: ResolverTypeWrapper<Types.HrAiStatusType>;
  HrAiUsageRowType: ResolverTypeWrapper<Types.HrAiUsageRowType>;
  HrAiUsageSummaryType: ResolverTypeWrapper<Types.HrAiUsageSummaryType>;
  HrAiViewFieldType: ResolverTypeWrapper<Types.HrAiViewFieldType>;
  HrAiViewType: ResolverTypeWrapper<Types.HrAiViewType>;
  HrAppraisalType: ResolverTypeWrapper<Types.HrAppraisalType>;
  HrAuditType: ResolverTypeWrapper<Types.HrAuditType>;
  HrDocumentAcknowledgementType: ResolverTypeWrapper<Types.HrDocumentAcknowledgementType>;
  HrDocumentAudienceType: ResolverTypeWrapper<Types.HrDocumentAudienceType>;
  HrDocumentPendingCountType: ResolverTypeWrapper<Types.HrDocumentPendingCountType>;
  HrDocumentRevisionType: ResolverTypeWrapper<Types.HrDocumentRevisionType>;
  HrDocumentType: ResolverTypeWrapper<Types.HrDocumentType>;
  HrEmployeeConfirmationInfoType: ResolverTypeWrapper<Types.HrEmployeeConfirmationInfoType>;
  HrEmployeeExitInfoType: ResolverTypeWrapper<Types.HrEmployeeExitInfoType>;
  HrEmployeeFilter: Types.HrEmployeeFilter;
  HrEmployeeType: ResolverTypeWrapper<Types.HrEmployeeType>;
  HrEmploymentSettingsType: ResolverTypeWrapper<Types.HrEmploymentSettingsType>;
  HrFileDownloadType: ResolverTypeWrapper<Types.HrFileDownloadType>;
  HrFileType: ResolverTypeWrapper<Types.HrFileType>;
  HrFileUploadType: ResolverTypeWrapper<Types.HrFileUploadType>;
  HrGroupMember: ResolverTypeWrapper<Types.HrGroupMember>;
  HrKarkunAiConversationType: ResolverTypeWrapper<Types.HrKarkunAiConversationType>;
  HrKarkunAiDocumentReviewType: ResolverTypeWrapper<Types.HrKarkunAiDocumentReviewType>;
  HrKarkunAiMessageType: ResolverTypeWrapper<Types.HrKarkunAiMessageType>;
  HrKarkunAiQueryLogType: ResolverTypeWrapper<Types.HrKarkunAiQueryLogType>;
  HrKarkunAiQueryResultType: ResolverTypeWrapper<Types.HrKarkunAiQueryResultType>;
  HrKarkunAiStatusType: ResolverTypeWrapper<Types.HrKarkunAiStatusType>;
  HrKarkunAiViewFieldType: ResolverTypeWrapper<Types.HrKarkunAiViewFieldType>;
  HrKarkunAiViewType: ResolverTypeWrapper<Types.HrKarkunAiViewType>;
  HrKarkunAuditChecklistItemInput: Types.HrKarkunAuditChecklistItemInput;
  HrKarkunAuditChecklistItemType: ResolverTypeWrapper<Types.HrKarkunAuditChecklistItemType>;
  HrKarkunAuditChecklistType: ResolverTypeWrapper<Types.HrKarkunAuditChecklistType>;
  HrKarkunAuditFindingType: ResolverTypeWrapper<Types.HrKarkunAuditFindingType>;
  HrKarkunAuditType: ResolverTypeWrapper<Types.HrKarkunAuditType>;
  HrKarkunCompetenceCellType: ResolverTypeWrapper<Types.HrKarkunCompetenceCellType>;
  HrKarkunCompetenceType: ResolverTypeWrapper<Types.HrKarkunCompetenceType>;
  HrKarkunCompetencyType: ResolverTypeWrapper<Types.HrKarkunCompetencyType>;
  HrKarkunDocumentAcknowledgementType: ResolverTypeWrapper<Types.HrKarkunDocumentAcknowledgementType>;
  HrKarkunDocumentAssignmentType: ResolverTypeWrapper<Types.HrKarkunDocumentAssignmentType>;
  HrKarkunDocumentAudienceType: ResolverTypeWrapper<Types.HrKarkunDocumentAudienceType>;
  HrKarkunDocumentRevisionType: ResolverTypeWrapper<Types.HrKarkunDocumentRevisionType>;
  HrKarkunDocumentType: ResolverTypeWrapper<Types.HrKarkunDocumentType>;
  HrKarkunDutyCompetenceIssueType: ResolverTypeWrapper<Types.HrKarkunDutyCompetenceIssueType>;
  HrKarkunDutyCompetenceWarningType: ResolverTypeWrapper<Types.HrKarkunDutyCompetenceWarningType>;
  HrKarkunDutyRequirementInput: Types.HrKarkunDutyRequirementInput;
  HrKarkunDutyRequirementType: ResolverTypeWrapper<Types.HrKarkunDutyRequirementType>;
  HrKarkunFileDownloadType: ResolverTypeWrapper<Types.HrKarkunFileDownloadType>;
  HrKarkunFileType: ResolverTypeWrapper<Types.HrKarkunFileType>;
  HrKarkunFileUploadType: ResolverTypeWrapper<Types.HrKarkunFileUploadType>;
  HrKarkunInductionItemType: ResolverTypeWrapper<Types.HrKarkunInductionItemType>;
  HrKarkunInductionTemplateItemInput: Types.HrKarkunInductionTemplateItemInput;
  HrKarkunInductionTemplateItemType: ResolverTypeWrapper<Types.HrKarkunInductionTemplateItemType>;
  HrKarkunInductionTemplateType: ResolverTypeWrapper<Types.HrKarkunInductionTemplateType>;
  HrKarkunInductionType: ResolverTypeWrapper<Types.HrKarkunInductionType>;
  HrKarkunNcrActionType: ResolverTypeWrapper<Types.HrKarkunNcrActionType>;
  HrKarkunNcrType: ResolverTypeWrapper<Types.HrKarkunNcrType>;
  HrKarkunNcrVerificationType: ResolverTypeWrapper<Types.HrKarkunNcrVerificationType>;
  HrKarkunQmsAlertType: ResolverTypeWrapper<Types.HrKarkunQmsAlertType>;
  HrKarkunQmsAttendanceFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsAttendanceFiguresType>;
  HrKarkunQmsAttendanceWindowType: ResolverTypeWrapper<Types.HrKarkunQmsAttendanceWindowType>;
  HrKarkunQmsCapaFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsCapaFiguresType>;
  HrKarkunQmsCompetenceFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsCompetenceFiguresType>;
  HrKarkunQmsDashboardType: ResolverTypeWrapper<Types.HrKarkunQmsDashboardType>;
  HrKarkunQmsDocumentFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsDocumentFiguresType>;
  HrKarkunQmsDutyFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsDutyFiguresType>;
  HrKarkunQmsInductionFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsInductionFiguresType>;
  HrKarkunQmsSettingsType: ResolverTypeWrapper<Types.HrKarkunQmsSettingsType>;
  HrKarkunQmsTrainingFiguresType: ResolverTypeWrapper<Types.HrKarkunQmsTrainingFiguresType>;
  HrKarkunServiceAttendanceFiguresType: ResolverTypeWrapper<Types.HrKarkunServiceAttendanceFiguresType>;
  HrKarkunServiceAttendanceType: ResolverTypeWrapper<Types.HrKarkunServiceAttendanceType>;
  HrKarkunServiceDocumentsType: ResolverTypeWrapper<Types.HrKarkunServiceDocumentsType>;
  HrKarkunServiceRecordType: ResolverTypeWrapper<Types.HrKarkunServiceRecordType>;
  HrKarkunServiceTeamType: ResolverTypeWrapper<Types.HrKarkunServiceTeamType>;
  HrKarkunServiceTrainingSessionType: ResolverTypeWrapper<Types.HrKarkunServiceTrainingSessionType>;
  HrKarkunServiceTrainingType: ResolverTypeWrapper<Types.HrKarkunServiceTrainingType>;
  HrKarkunSkillsMatrixRowType: ResolverTypeWrapper<Types.HrKarkunSkillsMatrixRowType>;
  HrKarkunSkillsMatrixType: ResolverTypeWrapper<Types.HrKarkunSkillsMatrixType>;
  HrKarkunSopFindingType: ResolverTypeWrapper<Types.HrKarkunSopFindingType>;
  HrKarkunSopRuleCheckRunType: ResolverTypeWrapper<Types.HrKarkunSopRuleCheckRunType>;
  HrKarkunSopRuleExtractionType: ResolverTypeWrapper<Types.HrKarkunSopRuleExtractionType>;
  HrKarkunSopRuleInput: Types.HrKarkunSopRuleInput;
  HrKarkunSopRuleParamsInput: Types.HrKarkunSopRuleParamsInput;
  HrKarkunSopRuleParamsType: ResolverTypeWrapper<Types.HrKarkunSopRuleParamsType>;
  HrKarkunSopRuleProposalType: ResolverTypeWrapper<Types.HrKarkunSopRuleProposalType>;
  HrKarkunSopRuleTestType: ResolverTypeWrapper<Types.HrKarkunSopRuleTestType>;
  HrKarkunSopRuleType: ResolverTypeWrapper<Types.HrKarkunSopRuleType>;
  HrKarkunTrainingAttendeeResultInput: Types.HrKarkunTrainingAttendeeResultInput;
  HrKarkunTrainingAttendeeType: ResolverTypeWrapper<Types.HrKarkunTrainingAttendeeType>;
  HrKarkunTrainingCourseCompetencyInput: Types.HrKarkunTrainingCourseCompetencyInput;
  HrKarkunTrainingCourseCompetencyType: ResolverTypeWrapper<Types.HrKarkunTrainingCourseCompetencyType>;
  HrKarkunTrainingCourseType: ResolverTypeWrapper<Types.HrKarkunTrainingCourseType>;
  HrKarkunTrainingNeedPersonType: ResolverTypeWrapper<Types.HrKarkunTrainingNeedPersonType>;
  HrKarkunTrainingNeedType: ResolverTypeWrapper<Types.HrKarkunTrainingNeedType>;
  HrKarkunTrainingSessionType: ResolverTypeWrapper<Types.HrKarkunTrainingSessionType>;
  HrLoanTransactionType: ResolverTypeWrapper<Types.HrLoanTransactionType>;
  HrLoanType: ResolverTypeWrapper<Types.HrLoanType>;
  HrLoanWriteOffType: ResolverTypeWrapper<Types.HrLoanWriteOffType>;
  HrPayChangeResultType: ResolverTypeWrapper<Types.HrPayChangeResultType>;
  HrPermissionAssignment: ResolverTypeWrapper<Types.HrPermissionAssignment>;
  HrPermissionCommitteeHolder: ResolverTypeWrapper<Types.HrPermissionCommitteeHolder>;
  HrPermissionGroup: ResolverTypeWrapper<Types.HrPermissionGroup>;
  HrPermissionGroupHolder: ResolverTypeWrapper<Types.HrPermissionGroupHolder>;
  HrPermissionHolder: ResolverTypeWrapper<Types.HrPermissionHolder>;
  HrPersonLoanSummaryType: ResolverTypeWrapper<Types.HrPersonLoanSummaryType>;
  HrProbationAppraisalInfoType: ResolverTypeWrapper<Types.HrProbationAppraisalInfoType>;
  HrQmsSettingsType: ResolverTypeWrapper<Types.HrQmsSettingsType>;
  HrSopFindingType: ResolverTypeWrapper<Types.HrSopFindingType>;
  HrSopRuleCheckRunType: ResolverTypeWrapper<Types.HrSopRuleCheckRunType>;
  HrSopRuleExtractionType: ResolverTypeWrapper<Types.HrSopRuleExtractionType>;
  HrSopRuleInput: Types.HrSopRuleInput;
  HrSopRuleParamsInput: Types.HrSopRuleParamsInput;
  HrSopRuleParamsType: ResolverTypeWrapper<Types.HrSopRuleParamsType>;
  HrSopRuleProposalType: ResolverTypeWrapper<Types.HrSopRuleProposalType>;
  HrSopRuleTestType: ResolverTypeWrapper<Types.HrSopRuleTestType>;
  HrSopRuleType: ResolverTypeWrapper<Types.HrSopRuleType>;
  HrUserGroup: ResolverTypeWrapper<Types.HrUserGroup>;
  IdCardReadResultType: ResolverTypeWrapper<Types.IdCardReadResultType>;
  InductionItemType: ResolverTypeWrapper<Types.InductionItemType>;
  InductionTemplateItemInput: Types.InductionTemplateItemInput;
  InductionTemplateItemType: ResolverTypeWrapper<Types.InductionTemplateItemType>;
  InductionTemplateType: ResolverTypeWrapper<Types.InductionTemplateType>;
  InductionType: ResolverTypeWrapper<Types.InductionType>;
  Int: ResolverTypeWrapper<Types.Scalars['Int']['output']>;
  IssuanceForm: ResolverTypeWrapper<Types.IssuanceForm>;
  ItemCategory: ResolverTypeWrapper<Types.ItemCategory>;
  ItemWithQuantity: ResolverTypeWrapper<Types.ItemWithQuantity>;
  ItemWithQuantityAndPrice: ResolverTypeWrapper<Types.ItemWithQuantityAndPrice>;
  ItemWithQuantityAndPriceInput: Types.ItemWithQuantityAndPriceInput;
  ItemWithQuantityInput: Types.ItemWithQuantityInput;
  JSON: ResolverTypeWrapper<Types.Scalars['JSON']['output']>;
  JSONObject: ResolverTypeWrapper<Types.Scalars['JSONObject']['output']>;
  JobDefinitionType: ResolverTypeWrapper<Types.JobDefinitionType>;
  JobLogEntryType: ResolverTypeWrapper<Types.JobLogEntryType>;
  JobLogsFilterType: Types.JobLogsFilterType;
  JobRequirementInput: Types.JobRequirementInput;
  JobRequirementType: ResolverTypeWrapper<Types.JobRequirementType>;
  JobType: ResolverTypeWrapper<Types.JobType>;
  KarkunFilter: Types.KarkunFilter;
  LeaveAdjustmentType: ResolverTypeWrapper<Types.LeaveAdjustmentType>;
  LeaveBalanceType: ResolverTypeWrapper<Types.LeaveBalanceType>;
  LeaveRequestType: ResolverTypeWrapper<Types.LeaveRequestType>;
  LeaveTypeType: ResolverTypeWrapper<Types.LeaveTypeType>;
  Location: ResolverTypeWrapper<Types.Location>;
  MehfilCoordinationGroupMember: ResolverTypeWrapper<Types.MehfilCoordinationGroupMember>;
  MehfilCoordinationKarkunFilter: Types.MehfilCoordinationKarkunFilter;
  MehfilCoordinationLocationCommitteeType: ResolverTypeWrapper<Types.MehfilCoordinationLocationCommitteeType>;
  MehfilCoordinationLocationType: ResolverTypeWrapper<Types.MehfilCoordinationLocationType>;
  MehfilCoordinationPermissionAssignment: ResolverTypeWrapper<Types.MehfilCoordinationPermissionAssignment>;
  MehfilCoordinationPermissionCommitteeHolder: ResolverTypeWrapper<Types.MehfilCoordinationPermissionCommitteeHolder>;
  MehfilCoordinationPermissionGroup: ResolverTypeWrapper<Types.MehfilCoordinationPermissionGroup>;
  MehfilCoordinationPermissionGroupHolder: ResolverTypeWrapper<Types.MehfilCoordinationPermissionGroupHolder>;
  MehfilCoordinationPermissionHolder: ResolverTypeWrapper<Types.MehfilCoordinationPermissionHolder>;
  MehfilCoordinationTeamMemberType: ResolverTypeWrapper<Types.MehfilCoordinationTeamMemberType>;
  MehfilCoordinationUserGroup: ResolverTypeWrapper<Types.MehfilCoordinationUserGroup>;
  MehfilCoordinationVisitActionItemFilter: Types.MehfilCoordinationVisitActionItemFilter;
  MehfilCoordinationVisitActionItemInput: Types.MehfilCoordinationVisitActionItemInput;
  MehfilCoordinationVisitActionItemType: ResolverTypeWrapper<Types.MehfilCoordinationVisitActionItemType>;
  MehfilCoordinationVisitFilter: Types.MehfilCoordinationVisitFilter;
  MehfilCoordinationVisitInput: Types.MehfilCoordinationVisitInput;
  MehfilCoordinationVisitLocationInput: Types.MehfilCoordinationVisitLocationInput;
  MehfilCoordinationVisitLocationType: ResolverTypeWrapper<Types.MehfilCoordinationVisitLocationType>;
  MehfilCoordinationVisitPersonType: ResolverTypeWrapper<Types.MehfilCoordinationVisitPersonType>;
  MehfilCoordinationVisitPlaceType: ResolverTypeWrapper<Types.MehfilCoordinationVisitPlaceType>;
  MehfilCoordinationVisitTravellerInput: Types.MehfilCoordinationVisitTravellerInput;
  MehfilCoordinationVisitTravellerType: ResolverTypeWrapper<Types.MehfilCoordinationVisitTravellerType>;
  MehfilCoordinationVisitType: ResolverTypeWrapper<Types.MehfilCoordinationVisitType>;
  MehfilDetailsAccessType: ResolverTypeWrapper<Types.MehfilDetailsAccessType>;
  MehfilDetailsPermission: Types.MehfilDetailsPermission;
  MehfilDutyType: ResolverTypeWrapper<Types.MehfilDutyType>;
  MehfilKarkunsPermission: Types.MehfilKarkunsPermission;
  MehfilLocationKarkunType: ResolverTypeWrapper<Types.MehfilLocationKarkunType>;
  MehfilPermissionsPermission: Types.MehfilPermissionsPermission;
  MehfilPermissionsType: ResolverTypeWrapper<Types.MehfilPermissionsType>;
  MpGroupType: ResolverTypeWrapper<Types.MpGroupType>;
  MpPermissionType: ResolverTypeWrapper<Types.MpPermissionType>;
  MpUserType: ResolverTypeWrapper<Types.MpUserType>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  MyAppraisalRatingType: ResolverTypeWrapper<Types.MyAppraisalRatingType>;
  MyAppraisalType: ResolverTypeWrapper<Types.MyAppraisalType>;
  MyAttendanceDayType: ResolverTypeWrapper<Types.MyAttendanceDayType>;
  MyBenefitLineType: ResolverTypeWrapper<Types.MyBenefitLineType>;
  MyCompetenceType: ResolverTypeWrapper<Types.MyCompetenceType>;
  MyEmploymentDetailsType: ResolverTypeWrapper<Types.MyEmploymentDetailsType>;
  MyEmploymentEventType: ResolverTypeWrapper<Types.MyEmploymentEventType>;
  MyHrDocumentType: ResolverTypeWrapper<Types.MyHrDocumentType>;
  MyLeaveAdjustmentType: ResolverTypeWrapper<Types.MyLeaveAdjustmentType>;
  MyLeaveRequestType: ResolverTypeWrapper<Types.MyLeaveRequestType>;
  MyLeaveType: ResolverTypeWrapper<Types.MyLeaveType>;
  MyLoanType: ResolverTypeWrapper<Types.MyLoanType>;
  MyMehfilDetailsLocationType: ResolverTypeWrapper<Types.MyMehfilDetailsLocationType>;
  MyMehfilKarkunsLocationType: ResolverTypeWrapper<Types.MyMehfilKarkunsLocationType>;
  MyMehfilPermissionsLocationType: ResolverTypeWrapper<Types.MyMehfilPermissionsLocationType>;
  MyPayLineType: ResolverTypeWrapper<Types.MyPayLineType>;
  MyPayType: ResolverTypeWrapper<Types.MyPayType>;
  MySalaryType: ResolverTypeWrapper<Types.MySalaryType>;
  MyTrainingSessionType: ResolverTypeWrapper<Types.MyTrainingSessionType>;
  NcrActionType: ResolverTypeWrapper<Types.NcrActionType>;
  NcrType: ResolverTypeWrapper<Types.NcrType>;
  NcrVerificationType: ResolverTypeWrapper<Types.NcrVerificationType>;
  NotificationCountType: ResolverTypeWrapper<Types.NotificationCountType>;
  NotificationType: ResolverTypeWrapper<Types.NotificationType>;
  OrgLocationFeaturePermissionType: ResolverTypeWrapper<Types.OrgLocationFeaturePermissionType>;
  OrgLocationFeaturePermissionUserType: ResolverTypeWrapper<Types.OrgLocationFeaturePermissionUserType>;
  OrgLocationFeaturePermissionsType: ResolverTypeWrapper<Types.OrgLocationFeaturePermissionsType>;
  OrgLocationMehfilDetailsInput: Types.OrgLocationMehfilDetailsInput;
  OrgLocationMehfilDetailsType: ResolverTypeWrapper<Types.OrgLocationMehfilDetailsType>;
  OrgLocationObserverStatType: ResolverTypeWrapper<Types.OrgLocationObserverStatType>;
  OrgLocationType: ResolverTypeWrapper<Types.OrgLocationType>;
  PagedAuditLogType: ResolverTypeWrapper<Types.PagedAuditLogType>;
  PagedBonusRunType: ResolverTypeWrapper<Types.PagedBonusRunType>;
  PagedCityType: ResolverTypeWrapper<Types.PagedCityType>;
  PagedCorrespondenceConversationType: ResolverTypeWrapper<Types.PagedCorrespondenceConversationType>;
  PagedCorrespondencePeghamTokenType: ResolverTypeWrapper<Types.PagedCorrespondencePeghamTokenType>;
  PagedCorrespondencePersonType: ResolverTypeWrapper<Types.PagedCorrespondencePersonType>;
  PagedEmployeeCompetenceType: ResolverTypeWrapper<Types.PagedEmployeeCompetenceType>;
  PagedFreeFormCity: ResolverTypeWrapper<Types.PagedFreeFormCity>;
  PagedFreeFormValue: ResolverTypeWrapper<Types.PagedFreeFormValue>;
  PagedHrAppraisalType: ResolverTypeWrapper<Types.PagedHrAppraisalType>;
  PagedHrAuditType: ResolverTypeWrapper<Types.PagedHrAuditType>;
  PagedHrDocumentRevisionType: ResolverTypeWrapper<Types.PagedHrDocumentRevisionType>;
  PagedHrDocumentType: ResolverTypeWrapper<Types.PagedHrDocumentType>;
  PagedHrEmployeeType: ResolverTypeWrapper<Types.PagedHrEmployeeType>;
  PagedHrKarkunAuditType: ResolverTypeWrapper<Types.PagedHrKarkunAuditType>;
  PagedHrKarkunCompetenceType: ResolverTypeWrapper<Types.PagedHrKarkunCompetenceType>;
  PagedHrKarkunDocumentType: ResolverTypeWrapper<Types.PagedHrKarkunDocumentType>;
  PagedHrKarkunNcrType: ResolverTypeWrapper<Types.PagedHrKarkunNcrType>;
  PagedHrKarkunSopFindingType: ResolverTypeWrapper<Types.PagedHrKarkunSopFindingType>;
  PagedHrKarkunTrainingSessionType: ResolverTypeWrapper<Types.PagedHrKarkunTrainingSessionType>;
  PagedHrLoanType: ResolverTypeWrapper<Types.PagedHrLoanType>;
  PagedHrLoanWriteOffType: ResolverTypeWrapper<Types.PagedHrLoanWriteOffType>;
  PagedHrSopFindingType: ResolverTypeWrapper<Types.PagedHrSopFindingType>;
  PagedIssuanceForm: ResolverTypeWrapper<Types.PagedIssuanceForm>;
  PagedJobLogsType: ResolverTypeWrapper<Types.PagedJobLogsType>;
  PagedKarkunType: ResolverTypeWrapper<Types.PagedKarkunType>;
  PagedLeaveRequestType: ResolverTypeWrapper<Types.PagedLeaveRequestType>;
  PagedMehfilCoordinationVisitActionItemType: ResolverTypeWrapper<Types.PagedMehfilCoordinationVisitActionItemType>;
  PagedMehfilCoordinationVisitType: ResolverTypeWrapper<Types.PagedMehfilCoordinationVisitType>;
  PagedMehfilLocationKarkunType: ResolverTypeWrapper<Types.PagedMehfilLocationKarkunType>;
  PagedNcrType: ResolverTypeWrapper<Types.PagedNcrType>;
  PagedPeopleType: ResolverTypeWrapper<Types.PagedPeopleType>;
  PagedPickerPersonType: ResolverTypeWrapper<Types.PagedPickerPersonType>;
  PagedPurchaseForm: ResolverTypeWrapper<Types.PagedPurchaseForm>;
  PagedPurchasingCatalogItems: ResolverTypeWrapper<Types.PagedPurchasingCatalogItems>;
  PagedPurchasingInvoices: ResolverTypeWrapper<Types.PagedPurchasingInvoices>;
  PagedPurchasingOrders: ResolverTypeWrapper<Types.PagedPurchasingOrders>;
  PagedPurchasingPayments: ResolverTypeWrapper<Types.PagedPurchasingPayments>;
  PagedPurchasingPettyCashExpenseHeads: ResolverTypeWrapper<Types.PagedPurchasingPettyCashExpenseHeads>;
  PagedPurchasingPettyCashFunds: ResolverTypeWrapper<Types.PagedPurchasingPettyCashFunds>;
  PagedPurchasingPettyCashReplenishments: ResolverTypeWrapper<Types.PagedPurchasingPettyCashReplenishments>;
  PagedPurchasingPettyCashVouchers: ResolverTypeWrapper<Types.PagedPurchasingPettyCashVouchers>;
  PagedPurchasingProjects: ResolverTypeWrapper<Types.PagedPurchasingProjects>;
  PagedPurchasingQuotes: ResolverTypeWrapper<Types.PagedPurchasingQuotes>;
  PagedPurchasingReceipts: ResolverTypeWrapper<Types.PagedPurchasingReceipts>;
  PagedPurchasingRequisitions: ResolverTypeWrapper<Types.PagedPurchasingRequisitions>;
  PagedPurchasingVendors: ResolverTypeWrapper<Types.PagedPurchasingVendors>;
  PagedSalaryType: ResolverTypeWrapper<Types.PagedSalaryType>;
  PagedScheduledJobsType: ResolverTypeWrapper<Types.PagedScheduledJobsType>;
  PagedSecurityCardPersonType: ResolverTypeWrapper<Types.PagedSecurityCardPersonType>;
  PagedSecurityDrillType: ResolverTypeWrapper<Types.PagedSecurityDrillType>;
  PagedSecurityIncidentType: ResolverTypeWrapper<Types.PagedSecurityIncidentType>;
  PagedSecurityInspectionType: ResolverTypeWrapper<Types.PagedSecurityInspectionType>;
  PagedSecurityLogType: ResolverTypeWrapper<Types.PagedSecurityLogType>;
  PagedSecurityLostFoundItemType: ResolverTypeWrapper<Types.PagedSecurityLostFoundItemType>;
  PagedSecurityRestrictionType: ResolverTypeWrapper<Types.PagedSecurityRestrictionType>;
  PagedSecurityRiskType: ResolverTypeWrapper<Types.PagedSecurityRiskType>;
  PagedSecurityServerAlertGroupType: ResolverTypeWrapper<Types.PagedSecurityServerAlertGroupType>;
  PagedSecurityServerAlertType: ResolverTypeWrapper<Types.PagedSecurityServerAlertType>;
  PagedSecurityServerProfileType: ResolverTypeWrapper<Types.PagedSecurityServerProfileType>;
  PagedStockAdjustment: ResolverTypeWrapper<Types.PagedStockAdjustment>;
  PagedStockItem: ResolverTypeWrapper<Types.PagedStockItem>;
  PagedStoreOrders: ResolverTypeWrapper<Types.PagedStoreOrders>;
  PagedStoreReceipts: ResolverTypeWrapper<Types.PagedStoreReceipts>;
  PagedTrainingSessionType: ResolverTypeWrapper<Types.PagedTrainingSessionType>;
  PagedUserGroupType: ResolverTypeWrapper<Types.PagedUserGroupType>;
  PagedUserType: ResolverTypeWrapper<Types.PagedUserType>;
  PagedVisitorCardType: ResolverTypeWrapper<Types.PagedVisitorCardType>;
  PagedVisitorReportType: ResolverTypeWrapper<Types.PagedVisitorReportType>;
  PagedVisitorStayType: ResolverTypeWrapper<Types.PagedVisitorStayType>;
  PagedVisitorType: ResolverTypeWrapper<Types.PagedVisitorType>;
  PagedWorkspaceDocumentType: ResolverTypeWrapper<Types.PagedWorkspaceDocumentType>;
  PagedWorkspaceMeetingActionItemType: ResolverTypeWrapper<Types.PagedWorkspaceMeetingActionItemType>;
  PagedWorkspaceMeetingType: ResolverTypeWrapper<Types.PagedWorkspaceMeetingType>;
  PagedWorkspaceMonitoringAlertType: ResolverTypeWrapper<Types.PagedWorkspaceMonitoringAlertType>;
  PagedWorkspaceMonitoringProfileType: ResolverTypeWrapper<Types.PagedWorkspaceMonitoringProfileType>;
  PagedWorkspaceNightStayType: ResolverTypeWrapper<Types.PagedWorkspaceNightStayType>;
  PagedWorkspacePollType: ResolverTypeWrapper<Types.PagedWorkspacePollType>;
  PagedWorkspaceProjectType: ResolverTypeWrapper<Types.PagedWorkspaceProjectType>;
  PagedWorkspaceTaskCommentType: ResolverTypeWrapper<Types.PagedWorkspaceTaskCommentType>;
  PagedWorkspaceTaskType: ResolverTypeWrapper<Types.PagedWorkspaceTaskType>;
  PeopleRegistrationImageSettingsType: ResolverTypeWrapper<Types.PeopleRegistrationImageSettingsType>;
  PeopleRegistrationImageSettingsValuesType: ResolverTypeWrapper<Types.PeopleRegistrationImageSettingsValuesType>;
  PeopleSearchFaceSettingsType: ResolverTypeWrapper<Types.PeopleSearchFaceSettingsType>;
  PeopleSearchFaceSettingsValuesType: ResolverTypeWrapper<Types.PeopleSearchFaceSettingsValuesType>;
  PeopleTagType: ResolverTypeWrapper<Types.PeopleTagType>;
  Permission: Types.Permission;
  PersonBasicSharedDataType: ResolverTypeWrapper<Types.PersonBasicSharedDataType>;
  PersonBasicType: ResolverTypeWrapper<Types.PersonBasicType>;
  PersonEmployeeDataType: ResolverTypeWrapper<Types.PersonEmployeeDataType>;
  PersonFilter: Types.PersonFilter;
  PersonHrDocumentType: ResolverTypeWrapper<Types.PersonHrDocumentType>;
  PersonHrKarkunDocumentType: ResolverTypeWrapper<Types.PersonHrKarkunDocumentType>;
  PersonImageVectorDataType: ResolverTypeWrapper<Types.PersonImageVectorDataType>;
  PersonKarkunDataType: ResolverTypeWrapper<Types.PersonKarkunDataType>;
  PersonRelationCountType: ResolverTypeWrapper<Types.PersonRelationCountType>;
  PersonRelationCounts: ResolverTypeWrapper<Types.PersonRelationCounts>;
  PersonSharedDataType: ResolverTypeWrapper<Types.PersonSharedDataType>;
  PersonType: ResolverTypeWrapper<Types.PersonType>;
  PersonVisitorDataType: ResolverTypeWrapper<Types.PersonVisitorDataType>;
  PhoneNumber: ResolverTypeWrapper<Types.Scalars['PhoneNumber']['output']>;
  PhysicalStore: ResolverTypeWrapper<Types.PhysicalStore>;
  PickerPersonType: ResolverTypeWrapper<Types.PickerPersonType>;
  PostalCode: ResolverTypeWrapper<Types.Scalars['PostalCode']['output']>;
  PurchaseForm: ResolverTypeWrapper<Types.PurchaseForm>;
  PurchasingAttachment: ResolverTypeWrapper<Types.PurchasingAttachment>;
  PurchasingAttachmentDownload: ResolverTypeWrapper<Types.PurchasingAttachmentDownload>;
  PurchasingAttachmentUpload: ResolverTypeWrapper<Types.PurchasingAttachmentUpload>;
  PurchasingAuditLogFilter: Types.PurchasingAuditLogFilter;
  PurchasingCatalogItem: ResolverTypeWrapper<Types.PurchasingCatalogItem>;
  PurchasingDashboard: ResolverTypeWrapper<Types.PurchasingDashboard>;
  PurchasingGroupMember: ResolverTypeWrapper<Types.PurchasingGroupMember>;
  PurchasingInvoice: ResolverTypeWrapper<Types.PurchasingInvoice>;
  PurchasingInvoiceLine: ResolverTypeWrapper<Types.PurchasingInvoiceLine>;
  PurchasingLedgerEntry: ResolverTypeWrapper<Types.PurchasingLedgerEntry>;
  PurchasingMonthlySpending: ResolverTypeWrapper<Types.PurchasingMonthlySpending>;
  PurchasingOpenOrder: ResolverTypeWrapper<Types.PurchasingOpenOrder>;
  PurchasingOrder: ResolverTypeWrapper<Types.PurchasingOrder>;
  PurchasingOrderLine: ResolverTypeWrapper<Types.PurchasingOrderLine>;
  PurchasingPayablesAgingRow: ResolverTypeWrapper<Types.PurchasingPayablesAgingRow>;
  PurchasingPayment: ResolverTypeWrapper<Types.PurchasingPayment>;
  PurchasingPaymentAllocation: ResolverTypeWrapper<Types.PurchasingPaymentAllocation>;
  PurchasingPaymentAllocationInput: Types.PurchasingPaymentAllocationInput;
  PurchasingPermissionAssignment: ResolverTypeWrapper<Types.PurchasingPermissionAssignment>;
  PurchasingPermissionCommitteeHolder: ResolverTypeWrapper<Types.PurchasingPermissionCommitteeHolder>;
  PurchasingPermissionGroup: ResolverTypeWrapper<Types.PurchasingPermissionGroup>;
  PurchasingPermissionGroupHolder: ResolverTypeWrapper<Types.PurchasingPermissionGroupHolder>;
  PurchasingPermissionHolder: ResolverTypeWrapper<Types.PurchasingPermissionHolder>;
  PurchasingPettyCashExpenseHead: ResolverTypeWrapper<Types.PurchasingPettyCashExpenseHead>;
  PurchasingPettyCashFund: ResolverTypeWrapper<Types.PurchasingPettyCashFund>;
  PurchasingPettyCashLedger: ResolverTypeWrapper<Types.PurchasingPettyCashLedger>;
  PurchasingPettyCashLedgerHead: ResolverTypeWrapper<Types.PurchasingPettyCashLedgerHead>;
  PurchasingPettyCashReplenishment: ResolverTypeWrapper<Types.PurchasingPettyCashReplenishment>;
  PurchasingPettyCashVoucher: ResolverTypeWrapper<Types.PurchasingPettyCashVoucher>;
  PurchasingPettyCashVoucherLine: ResolverTypeWrapper<Types.PurchasingPettyCashVoucherLine>;
  PurchasingPettyCashVoucherLineInput: Types.PurchasingPettyCashVoucherLineInput;
  PurchasingPricedLineInput: Types.PurchasingPricedLineInput;
  PurchasingProject: ResolverTypeWrapper<Types.PurchasingProject>;
  PurchasingProjectDashboard: ResolverTypeWrapper<Types.PurchasingProjectDashboard>;
  PurchasingProjectInvoice: ResolverTypeWrapper<Types.PurchasingProjectInvoice>;
  PurchasingProjectPayment: ResolverTypeWrapper<Types.PurchasingProjectPayment>;
  PurchasingProjectSummary: ResolverTypeWrapper<Types.PurchasingProjectSummary>;
  PurchasingProjectVendorSpending: ResolverTypeWrapper<Types.PurchasingProjectVendorSpending>;
  PurchasingQuote: ResolverTypeWrapper<Types.PurchasingQuote>;
  PurchasingQuoteLine: ResolverTypeWrapper<Types.PurchasingQuoteLine>;
  PurchasingReceipt: ResolverTypeWrapper<Types.PurchasingReceipt>;
  PurchasingReceiptLine: ResolverTypeWrapper<Types.PurchasingReceiptLine>;
  PurchasingReceiptLineInput: Types.PurchasingReceiptLineInput;
  PurchasingRequisition: ResolverTypeWrapper<Types.PurchasingRequisition>;
  PurchasingRequisitionLine: ResolverTypeWrapper<Types.PurchasingRequisitionLine>;
  PurchasingRequisitionLineInput: Types.PurchasingRequisitionLineInput;
  PurchasingUserGroup: ResolverTypeWrapper<Types.PurchasingUserGroup>;
  PurchasingVendor: ResolverTypeWrapper<Types.PurchasingVendor>;
  PurchasingVendorLedger: ResolverTypeWrapper<Types.PurchasingVendorLedger>;
  PurchasingVendorSpending: ResolverTypeWrapper<Types.PurchasingVendorSpending>;
  QmsAlertType: ResolverTypeWrapper<Types.QmsAlertType>;
  QmsAppraisalFiguresType: ResolverTypeWrapper<Types.QmsAppraisalFiguresType>;
  QmsCapaFiguresType: ResolverTypeWrapper<Types.QmsCapaFiguresType>;
  QmsCompetenceFiguresType: ResolverTypeWrapper<Types.QmsCompetenceFiguresType>;
  QmsDashboardType: ResolverTypeWrapper<Types.QmsDashboardType>;
  QmsDocumentFiguresType: ResolverTypeWrapper<Types.QmsDocumentFiguresType>;
  QmsJobFiguresType: ResolverTypeWrapper<Types.QmsJobFiguresType>;
  QmsPeopleFiguresType: ResolverTypeWrapper<Types.QmsPeopleFiguresType>;
  QmsTrainingFiguresType: ResolverTypeWrapper<Types.QmsTrainingFiguresType>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  ReferenceCommitteeType: ResolverTypeWrapper<Types.ReferenceCommitteeType>;
  ReferenceDutyShiftType: ResolverTypeWrapper<Types.ReferenceDutyShiftType>;
  ReferenceDutyType: ResolverTypeWrapper<Types.ReferenceDutyType>;
  ReferenceJobType: ResolverTypeWrapper<Types.ReferenceJobType>;
  ReferenceOrgLocationType: ResolverTypeWrapper<Types.ReferenceOrgLocationType>;
  ReferencePhysicalStoreType: ResolverTypeWrapper<Types.ReferencePhysicalStoreType>;
  ReferenceStockItemType: ResolverTypeWrapper<Types.ReferenceStockItemType>;
  SalaryBonusType: ResolverTypeWrapper<Types.SalaryBonusType>;
  SalaryLoanDeductionInput: Types.SalaryLoanDeductionInput;
  SalaryLoanDeductionType: ResolverTypeWrapper<Types.SalaryLoanDeductionType>;
  SalaryType: ResolverTypeWrapper<Types.SalaryType>;
  ScheduledJobType: ResolverTypeWrapper<Types.ScheduledJobType>;
  ScheduledJobsFilterType: Types.ScheduledJobsFilterType;
  SecurityAiChatType: ResolverTypeWrapper<Types.SecurityAiChatType>;
  SecurityAiMessageType: ResolverTypeWrapper<Types.SecurityAiMessageType>;
  SecurityAiQueryResultType: ResolverTypeWrapper<Types.SecurityAiQueryResultType>;
  SecurityAiStatusType: ResolverTypeWrapper<Types.SecurityAiStatusType>;
  SecurityAiViewFieldType: ResolverTypeWrapper<Types.SecurityAiViewFieldType>;
  SecurityAiViewType: ResolverTypeWrapper<Types.SecurityAiViewType>;
  SecurityAreaType: ResolverTypeWrapper<Types.SecurityAreaType>;
  SecurityBoothType: ResolverTypeWrapper<Types.SecurityBoothType>;
  SecurityCardPeopleFilter: Types.SecurityCardPeopleFilter;
  SecurityCardPersonType: ResolverTypeWrapper<Types.SecurityCardPersonType>;
  SecurityCardType: ResolverTypeWrapper<Types.SecurityCardType>;
  SecurityCardsType: ResolverTypeWrapper<Types.SecurityCardsType>;
  SecurityDrillType: ResolverTypeWrapper<Types.SecurityDrillType>;
  SecurityEventDutyType: ResolverTypeWrapper<Types.SecurityEventDutyType>;
  SecurityEventIncidentReportType: ResolverTypeWrapper<Types.SecurityEventIncidentReportType>;
  SecurityEventKarkunType: ResolverTypeWrapper<Types.SecurityEventKarkunType>;
  SecurityEventLangarDishType: ResolverTypeWrapper<Types.SecurityEventLangarDishType>;
  SecurityEventLangarLocationType: ResolverTypeWrapper<Types.SecurityEventLangarLocationType>;
  SecurityEventReportCountType: ResolverTypeWrapper<Types.SecurityEventReportCountType>;
  SecurityEventReportHourType: ResolverTypeWrapper<Types.SecurityEventReportHourType>;
  SecurityEventRiskAssessmentRiskType: ResolverTypeWrapper<Types.SecurityEventRiskAssessmentRiskType>;
  SecurityEventRiskAssessmentType: ResolverTypeWrapper<Types.SecurityEventRiskAssessmentType>;
  SecurityEventType: ResolverTypeWrapper<Types.SecurityEventType>;
  SecurityFileDownloadType: ResolverTypeWrapper<Types.SecurityFileDownloadType>;
  SecurityFileType: ResolverTypeWrapper<Types.SecurityFileType>;
  SecurityFileUploadType: ResolverTypeWrapper<Types.SecurityFileUploadType>;
  SecurityGroupMember: ResolverTypeWrapper<Types.SecurityGroupMember>;
  SecurityIncidentActionType: ResolverTypeWrapper<Types.SecurityIncidentActionType>;
  SecurityIncidentCategoryType: ResolverTypeWrapper<Types.SecurityIncidentCategoryType>;
  SecurityIncidentPersonInput: Types.SecurityIncidentPersonInput;
  SecurityIncidentPersonType: ResolverTypeWrapper<Types.SecurityIncidentPersonType>;
  SecurityIncidentReopeningType: ResolverTypeWrapper<Types.SecurityIncidentReopeningType>;
  SecurityIncidentRiskType: ResolverTypeWrapper<Types.SecurityIncidentRiskType>;
  SecurityIncidentTimelineEntryType: ResolverTypeWrapper<Types.SecurityIncidentTimelineEntryType>;
  SecurityIncidentType: ResolverTypeWrapper<Types.SecurityIncidentType>;
  SecurityIncidentVerificationType: ResolverTypeWrapper<Types.SecurityIncidentVerificationType>;
  SecurityInspectionChecklistItemInput: Types.SecurityInspectionChecklistItemInput;
  SecurityInspectionChecklistItemType: ResolverTypeWrapper<Types.SecurityInspectionChecklistItemType>;
  SecurityInspectionChecklistType: ResolverTypeWrapper<Types.SecurityInspectionChecklistType>;
  SecurityInspectionFindingType: ResolverTypeWrapper<Types.SecurityInspectionFindingType>;
  SecurityInspectionType: ResolverTypeWrapper<Types.SecurityInspectionType>;
  SecurityLogFilter: Types.SecurityLogFilter;
  SecurityLogType: ResolverTypeWrapper<Types.SecurityLogType>;
  SecurityLogUserOption: ResolverTypeWrapper<Types.SecurityLogUserOption>;
  SecurityLostFoundItemType: ResolverTypeWrapper<Types.SecurityLostFoundItemType>;
  SecurityPermissionAssignment: ResolverTypeWrapper<Types.SecurityPermissionAssignment>;
  SecurityPermissionCommitteeHolder: ResolverTypeWrapper<Types.SecurityPermissionCommitteeHolder>;
  SecurityPermissionGroup: ResolverTypeWrapper<Types.SecurityPermissionGroup>;
  SecurityPermissionGroupHolder: ResolverTypeWrapper<Types.SecurityPermissionGroupHolder>;
  SecurityPermissionHolder: ResolverTypeWrapper<Types.SecurityPermissionHolder>;
  SecurityQmsActionOwnerType: ResolverTypeWrapper<Types.SecurityQmsActionOwnerType>;
  SecurityQmsAlertType: ResolverTypeWrapper<Types.SecurityQmsAlertType>;
  SecurityQmsCountType: ResolverTypeWrapper<Types.SecurityQmsCountType>;
  SecurityQmsDashboardType: ResolverTypeWrapper<Types.SecurityQmsDashboardType>;
  SecurityQmsHeatCellType: ResolverTypeWrapper<Types.SecurityQmsHeatCellType>;
  SecurityQmsIncidentFiguresType: ResolverTypeWrapper<Types.SecurityQmsIncidentFiguresType>;
  SecurityQmsInspectionFiguresType: ResolverTypeWrapper<Types.SecurityQmsInspectionFiguresType>;
  SecurityQmsMonthType: ResolverTypeWrapper<Types.SecurityQmsMonthType>;
  SecurityQmsRepeatPersonType: ResolverTypeWrapper<Types.SecurityQmsRepeatPersonType>;
  SecurityQmsRiskFiguresType: ResolverTypeWrapper<Types.SecurityQmsRiskFiguresType>;
  SecurityQmsSettingsType: ResolverTypeWrapper<Types.SecurityQmsSettingsType>;
  SecurityRestrictionMatchType: ResolverTypeWrapper<Types.SecurityRestrictionMatchType>;
  SecurityRestrictionOverrideType: ResolverTypeWrapper<Types.SecurityRestrictionOverrideType>;
  SecurityRestrictionType: ResolverTypeWrapper<Types.SecurityRestrictionType>;
  SecurityRiskReviewType: ResolverTypeWrapper<Types.SecurityRiskReviewType>;
  SecurityRiskType: ResolverTypeWrapper<Types.SecurityRiskType>;
  SecurityServerAlertFilter: Types.SecurityServerAlertFilter;
  SecurityServerAlertGroupType: ResolverTypeWrapper<Types.SecurityServerAlertGroupType>;
  SecurityServerAlertSyncStatusType: ResolverTypeWrapper<Types.SecurityServerAlertSyncStatusType>;
  SecurityServerAlertType: ResolverTypeWrapper<Types.SecurityServerAlertType>;
  SecurityServerChannelConnectionInput: Types.SecurityServerChannelConnectionInput;
  SecurityServerChannelConnectionType: ResolverTypeWrapper<Types.SecurityServerChannelConnectionType>;
  SecurityServerChannelType: ResolverTypeWrapper<Types.SecurityServerChannelType>;
  SecurityServerProfileFilter: Types.SecurityServerProfileFilter;
  SecurityServerProfileImageType: ResolverTypeWrapper<Types.SecurityServerProfileImageType>;
  SecurityServerProfileType: ResolverTypeWrapper<Types.SecurityServerProfileType>;
  SecurityServerUsageChannelType: ResolverTypeWrapper<Types.SecurityServerUsageChannelType>;
  SecurityServerUsageServerType: ResolverTypeWrapper<Types.SecurityServerUsageServerType>;
  SecurityServerUsageSummaryType: ResolverTypeWrapper<Types.SecurityServerUsageSummaryType>;
  SecurityUserGroup: ResolverTypeWrapper<Types.SecurityUserGroup>;
  SkillsMatrixRowType: ResolverTypeWrapper<Types.SkillsMatrixRowType>;
  SkillsMatrixType: ResolverTypeWrapper<Types.SkillsMatrixType>;
  StockAdjustment: ResolverTypeWrapper<Types.StockAdjustment>;
  StockItem: ResolverTypeWrapper<Types.StockItem>;
  StoreOrder: ResolverTypeWrapper<Types.StoreOrder>;
  StoreOrderLine: ResolverTypeWrapper<Types.StoreOrderLine>;
  StorePermissionGroupHolder: ResolverTypeWrapper<Types.StorePermissionGroupHolder>;
  StorePermissionHolders: ResolverTypeWrapper<Types.StorePermissionHolders>;
  StorePermissionUserHolder: ResolverTypeWrapper<Types.StorePermissionUserHolder>;
  StoreReceipt: ResolverTypeWrapper<Types.StoreReceipt>;
  StoreReceiptLine: ResolverTypeWrapper<Types.StoreReceiptLine>;
  StoreUserGroup: ResolverTypeWrapper<Types.StoreUserGroup>;
  StoreUserGroupMember: ResolverTypeWrapper<Types.StoreUserGroupMember>;
  String: ResolverTypeWrapper<Types.Scalars['String']['output']>;
  SyncOrgLocationObserversResult: ResolverTypeWrapper<Types.SyncOrgLocationObserversResult>;
  TeamAssignmentType: ResolverTypeWrapper<Types.TeamAssignmentType>;
  TeamMemberType: ResolverTypeWrapper<Types.TeamMemberType>;
  TeamType: ResolverTypeWrapper<Types.TeamType>;
  Time: ResolverTypeWrapper<Types.Scalars['Time']['output']>;
  Timestamp: ResolverTypeWrapper<Types.Scalars['Timestamp']['output']>;
  TrainingAttendeeResultInput: Types.TrainingAttendeeResultInput;
  TrainingAttendeeType: ResolverTypeWrapper<Types.TrainingAttendeeType>;
  TrainingCourseCompetencyInput: Types.TrainingCourseCompetencyInput;
  TrainingCourseCompetencyType: ResolverTypeWrapper<Types.TrainingCourseCompetencyType>;
  TrainingCourseType: ResolverTypeWrapper<Types.TrainingCourseType>;
  TrainingEffectivenessType: ResolverTypeWrapper<Types.TrainingEffectivenessType>;
  TrainingNeedPersonType: ResolverTypeWrapper<Types.TrainingNeedPersonType>;
  TrainingNeedType: ResolverTypeWrapper<Types.TrainingNeedType>;
  TrainingSessionType: ResolverTypeWrapper<Types.TrainingSessionType>;
  TrustedDeviceType: ResolverTypeWrapper<Types.TrustedDeviceType>;
  TwoFactorSetupType: ResolverTypeWrapper<Types.TwoFactorSetupType>;
  URL: ResolverTypeWrapper<Types.Scalars['URL']['output']>;
  UserAccountAvailabilityType: ResolverTypeWrapper<Types.UserAccountAvailabilityType>;
  UserFilter: Types.UserFilter;
  UserGroupMemberType: ResolverTypeWrapper<Types.UserGroupMemberType>;
  UserGroupType: ResolverTypeWrapper<Types.UserGroupType>;
  UserType: ResolverTypeWrapper<Types.UserType>;
  UtcOffset: ResolverTypeWrapper<Types.Scalars['UtcOffset']['output']>;
  Vendor: ResolverTypeWrapper<Types.Vendor>;
  VisitorCardType: ResolverTypeWrapper<Types.VisitorCardType>;
  VisitorFaceMatchType: ResolverTypeWrapper<Types.VisitorFaceMatchType>;
  VisitorFilter: Types.VisitorFilter;
  VisitorReportRowType: ResolverTypeWrapper<Types.VisitorReportRowType>;
  VisitorStayType: ResolverTypeWrapper<Types.VisitorStayType>;
  WorkspaceCommitteeMemberType: ResolverTypeWrapper<Types.WorkspaceCommitteeMemberType>;
  WorkspaceCommitteeType: ResolverTypeWrapper<Types.WorkspaceCommitteeType>;
  WorkspaceDashboardType: ResolverTypeWrapper<Types.WorkspaceDashboardType>;
  WorkspaceDocumentActivityType: ResolverTypeWrapper<Types.WorkspaceDocumentActivityType>;
  WorkspaceDocumentDownloadType: ResolverTypeWrapper<Types.WorkspaceDocumentDownloadType>;
  WorkspaceDocumentFolderContentsType: ResolverTypeWrapper<Types.WorkspaceDocumentFolderContentsType>;
  WorkspaceDocumentFolderType: ResolverTypeWrapper<Types.WorkspaceDocumentFolderType>;
  WorkspaceDocumentLockType: ResolverTypeWrapper<Types.WorkspaceDocumentLockType>;
  WorkspaceDocumentTrashType: ResolverTypeWrapper<Types.WorkspaceDocumentTrashType>;
  WorkspaceDocumentType: ResolverTypeWrapper<Types.WorkspaceDocumentType>;
  WorkspaceDocumentUploadType: ResolverTypeWrapper<Types.WorkspaceDocumentUploadType>;
  WorkspaceDocumentVersionType: ResolverTypeWrapper<Types.WorkspaceDocumentVersionType>;
  WorkspaceDocumentsInfoType: ResolverTypeWrapper<Types.WorkspaceDocumentsInfoType>;
  WorkspaceLocationType: ResolverTypeWrapper<Types.WorkspaceLocationType>;
  WorkspaceMeetingActionItemInput: Types.WorkspaceMeetingActionItemInput;
  WorkspaceMeetingActionItemType: ResolverTypeWrapper<Types.WorkspaceMeetingActionItemType>;
  WorkspaceMeetingActivityType: ResolverTypeWrapper<Types.WorkspaceMeetingActivityType>;
  WorkspaceMeetingAgendaItemInput: Types.WorkspaceMeetingAgendaItemInput;
  WorkspaceMeetingAgendaItemType: ResolverTypeWrapper<Types.WorkspaceMeetingAgendaItemType>;
  WorkspaceMeetingAttachmentType: ResolverTypeWrapper<Types.WorkspaceMeetingAttachmentType>;
  WorkspaceMeetingAttendanceInput: Types.WorkspaceMeetingAttendanceInput;
  WorkspaceMeetingDownloadType: ResolverTypeWrapper<Types.WorkspaceMeetingDownloadType>;
  WorkspaceMeetingInput: Types.WorkspaceMeetingInput;
  WorkspaceMeetingMemberType: ResolverTypeWrapper<Types.WorkspaceMeetingMemberType>;
  WorkspaceMeetingParticipantType: ResolverTypeWrapper<Types.WorkspaceMeetingParticipantType>;
  WorkspaceMeetingType: ResolverTypeWrapper<Types.WorkspaceMeetingType>;
  WorkspaceMeetingUploadType: ResolverTypeWrapper<Types.WorkspaceMeetingUploadType>;
  WorkspaceMeetingVideoCallInfoType: ResolverTypeWrapper<Types.WorkspaceMeetingVideoCallInfoType>;
  WorkspaceMeetingVideoCallType: ResolverTypeWrapper<Types.WorkspaceMeetingVideoCallType>;
  WorkspaceMeetingsInfoType: ResolverTypeWrapper<Types.WorkspaceMeetingsInfoType>;
  WorkspaceMehfilDetailsType: ResolverTypeWrapper<Types.WorkspaceMehfilDetailsType>;
  WorkspaceMonitoringAlertType: ResolverTypeWrapper<Types.WorkspaceMonitoringAlertType>;
  WorkspaceMonitoringProfilePhotoType: ResolverTypeWrapper<Types.WorkspaceMonitoringProfilePhotoType>;
  WorkspaceMonitoringProfileType: ResolverTypeWrapper<Types.WorkspaceMonitoringProfileType>;
  WorkspaceNightStayType: ResolverTypeWrapper<Types.WorkspaceNightStayType>;
  WorkspacePollActivityType: ResolverTypeWrapper<Types.WorkspacePollActivityType>;
  WorkspacePollAnswerInput: Types.WorkspacePollAnswerInput;
  WorkspacePollAnswerType: ResolverTypeWrapper<Types.WorkspacePollAnswerType>;
  WorkspacePollInput: Types.WorkspacePollInput;
  WorkspacePollOptionInput: Types.WorkspacePollOptionInput;
  WorkspacePollOptionResultType: ResolverTypeWrapper<Types.WorkspacePollOptionResultType>;
  WorkspacePollOptionType: ResolverTypeWrapper<Types.WorkspacePollOptionType>;
  WorkspacePollQuestionInput: Types.WorkspacePollQuestionInput;
  WorkspacePollQuestionResultType: ResolverTypeWrapper<Types.WorkspacePollQuestionResultType>;
  WorkspacePollQuestionType: ResolverTypeWrapper<Types.WorkspacePollQuestionType>;
  WorkspacePollResultsType: ResolverTypeWrapper<Types.WorkspacePollResultsType>;
  WorkspacePollType: ResolverTypeWrapper<Types.WorkspacePollType>;
  WorkspacePollVoterType: ResolverTypeWrapper<Types.WorkspacePollVoterType>;
  WorkspacePollsInfoType: ResolverTypeWrapper<Types.WorkspacePollsInfoType>;
  WorkspaceProjectInput: Types.WorkspaceProjectInput;
  WorkspaceProjectMemberType: ResolverTypeWrapper<Types.WorkspaceProjectMemberType>;
  WorkspaceProjectParticipantType: ResolverTypeWrapper<Types.WorkspaceProjectParticipantType>;
  WorkspaceProjectType: ResolverTypeWrapper<Types.WorkspaceProjectType>;
  WorkspaceProjectsActivityType: ResolverTypeWrapper<Types.WorkspaceProjectsActivityType>;
  WorkspaceProjectsInfoType: ResolverTypeWrapper<Types.WorkspaceProjectsInfoType>;
  WorkspaceStayHistoryItemType: ResolverTypeWrapper<Types.WorkspaceStayHistoryItemType>;
  WorkspaceTaskCommentType: ResolverTypeWrapper<Types.WorkspaceTaskCommentType>;
  WorkspaceTaskInput: Types.WorkspaceTaskInput;
  WorkspaceTaskType: ResolverTypeWrapper<Types.WorkspaceTaskType>;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  AdminHrEmployeesBaseDataInput: Types.AdminHrEmployeesBaseDataInput;
  AdminHrEmployeesTransactionalDataInput: Types.AdminHrEmployeesTransactionalDataInput;
  AdminHrKarkunsBaseDataInput: Types.AdminHrKarkunsBaseDataInput;
  AdminHrKarkunsTransactionalDataInput: Types.AdminHrKarkunsTransactionalDataInput;
  AdminKarkunLocationType: Types.AdminKarkunLocationType;
  AdminPurchasingBaseDataInput: Types.AdminPurchasingBaseDataInput;
  AdminPurchasingTransactionalDataInput: Types.AdminPurchasingTransactionalDataInput;
  AdminSampleDataCount: Types.AdminSampleDataCount;
  AdminSampleDataResult: Types.AdminSampleDataResult;
  AdminSampleDataStatus: Types.AdminSampleDataStatus;
  AdminStoresBaseDataInput: Types.AdminStoresBaseDataInput;
  AdminStoresTransactionalDataInput: Types.AdminStoresTransactionalDataInput;
  AiAssistantModuleSettingsInput: Types.AiAssistantModuleSettingsInput;
  AiAssistantModuleSettingsType: Types.AiAssistantModuleSettingsType;
  AppraisalCriterionInput: Types.AppraisalCriterionInput;
  AppraisalCriterionType: Types.AppraisalCriterionType;
  AppraisalRatingInput: Types.AppraisalRatingInput;
  AppraisalRatingType: Types.AppraisalRatingType;
  AppraisalTemplateType: Types.AppraisalTemplateType;
  Attachment: Types.Attachment;
  AuditChecklistItemInput: Types.AuditChecklistItemInput;
  AuditChecklistItemType: Types.AuditChecklistItemType;
  AuditChecklistType: Types.AuditChecklistType;
  AuditFindingType: Types.AuditFindingType;
  AuditLogFilter: Types.AuditLogFilter;
  AuditLogType: Types.AuditLogType;
  BenefitLineInput: Types.BenefitLineInput;
  BenefitLineType: Types.BenefitLineType;
  BenefitTypeType: Types.BenefitTypeType;
  BonusLineType: Types.BonusLineType;
  BonusRunType: Types.BonusRunType;
  BonusTypeType: Types.BonusTypeType;
  Boolean: Types.Scalars['Boolean']['output'];
  CityFilter: Types.CityFilter;
  CityMehfilType: Types.CityMehfilType;
  CityType: Types.CityType;
  CommitteeBasicType: Types.CommitteeBasicType;
  CommitteeFeatureType: Types.CommitteeFeatureType;
  CommitteeMemberType: Types.CommitteeMemberType;
  CommitteeMembersPageType: Types.CommitteeMembersPageType;
  CommitteeType: Types.CommitteeType;
  CompetenceCellType: Types.CompetenceCellType;
  CompetencyType: Types.CompetencyType;
  CorrespondenceAiChatType: Types.CorrespondenceAiChatType;
  CorrespondenceAiMessageType: Types.CorrespondenceAiMessageType;
  CorrespondenceAiQueryResultType: Types.CorrespondenceAiQueryResultType;
  CorrespondenceAiStatusType: Types.CorrespondenceAiStatusType;
  CorrespondenceAiViewFieldType: Types.CorrespondenceAiViewFieldType;
  CorrespondenceAiViewType: Types.CorrespondenceAiViewType;
  CorrespondenceCategoryQuestionnaireType: Types.CorrespondenceCategoryQuestionnaireType;
  CorrespondenceConversationFilter: Types.CorrespondenceConversationFilter;
  CorrespondenceConversationType: Types.CorrespondenceConversationType;
  CorrespondenceEntryType: Types.CorrespondenceEntryType;
  CorrespondenceFilledAnswerInput: Types.CorrespondenceFilledAnswerInput;
  CorrespondenceFilledAnswerType: Types.CorrespondenceFilledAnswerType;
  CorrespondenceFilledQuestionnaireInput: Types.CorrespondenceFilledQuestionnaireInput;
  CorrespondenceFilledQuestionnaireType: Types.CorrespondenceFilledQuestionnaireType;
  CorrespondenceFollowUpAfterInput: Types.CorrespondenceFollowUpAfterInput;
  CorrespondenceFollowUpAfterType: Types.CorrespondenceFollowUpAfterType;
  CorrespondenceGroupMember: Types.CorrespondenceGroupMember;
  CorrespondenceInformationRequestType: Types.CorrespondenceInformationRequestType;
  CorrespondenceIssueCategoryType: Types.CorrespondenceIssueCategoryType;
  CorrespondenceLibraryResponseType: Types.CorrespondenceLibraryResponseType;
  CorrespondencePeghamTokenType: Types.CorrespondencePeghamTokenType;
  CorrespondencePermissionAssignment: Types.CorrespondencePermissionAssignment;
  CorrespondencePermissionCommitteeHolder: Types.CorrespondencePermissionCommitteeHolder;
  CorrespondencePermissionGroup: Types.CorrespondencePermissionGroup;
  CorrespondencePermissionGroupHolder: Types.CorrespondencePermissionGroupHolder;
  CorrespondencePermissionHolder: Types.CorrespondencePermissionHolder;
  CorrespondencePersonType: Types.CorrespondencePersonType;
  CorrespondenceQuestionInput: Types.CorrespondenceQuestionInput;
  CorrespondenceQuestionOptionInput: Types.CorrespondenceQuestionOptionInput;
  CorrespondenceQuestionOptionType: Types.CorrespondenceQuestionOptionType;
  CorrespondenceQuestionType: Types.CorrespondenceQuestionType;
  CorrespondenceQuestionnaireNameType: Types.CorrespondenceQuestionnaireNameType;
  CorrespondenceQuestionnaireToAskType: Types.CorrespondenceQuestionnaireToAskType;
  CorrespondenceQuestionnaireType: Types.CorrespondenceQuestionnaireType;
  CorrespondenceRelationshipType: Types.CorrespondenceRelationshipType;
  CorrespondenceRequestedQuestionnaireType: Types.CorrespondenceRequestedQuestionnaireType;
  CorrespondenceUserGroup: Types.CorrespondenceUserGroup;
  Currency: Types.Scalars['Currency']['output'];
  DaAccessType: Types.DaAccessType;
  DaAttendanceSheetRowType: Types.DaAttendanceSheetRowType;
  DaDutyMemberType: Types.DaDutyMemberType;
  DaDutyType: Types.DaDutyType;
  DaGeoLocationInput: Types.DaGeoLocationInput;
  DaMehfilDutyType: Types.DaMehfilDutyType;
  DaMyDutyType: Types.DaMyDutyType;
  DaMyLocationType: Types.DaMyLocationType;
  DaPlanDayType: Types.DaPlanDayType;
  DaPlanDaysType: Types.DaPlanDaysType;
  DaPlanKarkunType: Types.DaPlanKarkunType;
  Date: Types.Scalars['Date']['output'];
  DateTime: Types.Scalars['DateTime']['output'];
  DisciplinaryActionType: Types.DisciplinaryActionType;
  DiscussionAttachmentType: Types.DiscussionAttachmentType;
  DiscussionInfoType: Types.DiscussionInfoType;
  DiscussionMemberType: Types.DiscussionMemberType;
  DiscussionMessagePageType: Types.DiscussionMessagePageType;
  DiscussionMessageType: Types.DiscussionMessageType;
  DiscussionReactionType: Types.DiscussionReactionType;
  DiscussionSyncType: Types.DiscussionSyncType;
  DiscussionUnreadCountType: Types.DiscussionUnreadCountType;
  DiscussionVideoCallInfoType: Types.DiscussionVideoCallInfoType;
  DiscussionVideoCallType: Types.DiscussionVideoCallType;
  DuplicatePersonGroupType: Types.DuplicatePersonGroupType;
  DuplicatePersonSummaryType: Types.DuplicatePersonSummaryType;
  DutyAttendanceSheetRowType: Types.DutyAttendanceSheetRowType;
  DutyLocationType: Types.DutyLocationType;
  DutyPlanDaysDayType: Types.DutyPlanDaysDayType;
  DutyPlanDaysKarkunType: Types.DutyPlanDaysKarkunType;
  DutyPlanDaysSlotType: Types.DutyPlanDaysSlotType;
  DutyPlanDaysType: Types.DutyPlanDaysType;
  DutyPlanWeekSlotType: Types.DutyPlanWeekSlotType;
  DutyPlanWeekType: Types.DutyPlanWeekType;
  DutyShiftType: Types.DutyShiftType;
  DutyType: Types.DutyType;
  EmailAddress: Types.Scalars['EmailAddress']['output'];
  EmployeeAttendanceSheetRowType: Types.EmployeeAttendanceSheetRowType;
  EmployeeCompetenceType: Types.EmployeeCompetenceType;
  EmployeeRosterDayEmployeeType: Types.EmployeeRosterDayEmployeeType;
  EmployeeRosterDayType: Types.EmployeeRosterDayType;
  EmployeeRosterDaysType: Types.EmployeeRosterDaysType;
  EmploymentEventType: Types.EmploymentEventType;
  EnrolledTrustedDeviceType: Types.EnrolledTrustedDeviceType;
  FaceRecognitionSettingsType: Types.FaceRecognitionSettingsType;
  FaceRecognitionSettingsValuesType: Types.FaceRecognitionSettingsValuesType;
  FaceVectorResultType: Types.FaceVectorResultType;
  Float: Types.Scalars['Float']['output'];
  FreeFormCityType: Types.FreeFormCityType;
  FreeFormValueType: Types.FreeFormValueType;
  HrAiConversationType: Types.HrAiConversationType;
  HrAiDocumentReviewType: Types.HrAiDocumentReviewType;
  HrAiMessageType: Types.HrAiMessageType;
  HrAiModelInput: Types.HrAiModelInput;
  HrAiModelType: Types.HrAiModelType;
  HrAiModuleSettingsInput: Types.HrAiModuleSettingsInput;
  HrAiModuleSettingsType: Types.HrAiModuleSettingsType;
  HrAiQueryLogType: Types.HrAiQueryLogType;
  HrAiQueryResultType: Types.HrAiQueryResultType;
  HrAiSettingsInput: Types.HrAiSettingsInput;
  HrAiSettingsType: Types.HrAiSettingsType;
  HrAiStatusType: Types.HrAiStatusType;
  HrAiUsageRowType: Types.HrAiUsageRowType;
  HrAiUsageSummaryType: Types.HrAiUsageSummaryType;
  HrAiViewFieldType: Types.HrAiViewFieldType;
  HrAiViewType: Types.HrAiViewType;
  HrAppraisalType: Types.HrAppraisalType;
  HrAuditType: Types.HrAuditType;
  HrDocumentAcknowledgementType: Types.HrDocumentAcknowledgementType;
  HrDocumentAudienceType: Types.HrDocumentAudienceType;
  HrDocumentPendingCountType: Types.HrDocumentPendingCountType;
  HrDocumentRevisionType: Types.HrDocumentRevisionType;
  HrDocumentType: Types.HrDocumentType;
  HrEmployeeConfirmationInfoType: Types.HrEmployeeConfirmationInfoType;
  HrEmployeeExitInfoType: Types.HrEmployeeExitInfoType;
  HrEmployeeFilter: Types.HrEmployeeFilter;
  HrEmployeeType: Types.HrEmployeeType;
  HrEmploymentSettingsType: Types.HrEmploymentSettingsType;
  HrFileDownloadType: Types.HrFileDownloadType;
  HrFileType: Types.HrFileType;
  HrFileUploadType: Types.HrFileUploadType;
  HrGroupMember: Types.HrGroupMember;
  HrKarkunAiConversationType: Types.HrKarkunAiConversationType;
  HrKarkunAiDocumentReviewType: Types.HrKarkunAiDocumentReviewType;
  HrKarkunAiMessageType: Types.HrKarkunAiMessageType;
  HrKarkunAiQueryLogType: Types.HrKarkunAiQueryLogType;
  HrKarkunAiQueryResultType: Types.HrKarkunAiQueryResultType;
  HrKarkunAiStatusType: Types.HrKarkunAiStatusType;
  HrKarkunAiViewFieldType: Types.HrKarkunAiViewFieldType;
  HrKarkunAiViewType: Types.HrKarkunAiViewType;
  HrKarkunAuditChecklistItemInput: Types.HrKarkunAuditChecklistItemInput;
  HrKarkunAuditChecklistItemType: Types.HrKarkunAuditChecklistItemType;
  HrKarkunAuditChecklistType: Types.HrKarkunAuditChecklistType;
  HrKarkunAuditFindingType: Types.HrKarkunAuditFindingType;
  HrKarkunAuditType: Types.HrKarkunAuditType;
  HrKarkunCompetenceCellType: Types.HrKarkunCompetenceCellType;
  HrKarkunCompetenceType: Types.HrKarkunCompetenceType;
  HrKarkunCompetencyType: Types.HrKarkunCompetencyType;
  HrKarkunDocumentAcknowledgementType: Types.HrKarkunDocumentAcknowledgementType;
  HrKarkunDocumentAssignmentType: Types.HrKarkunDocumentAssignmentType;
  HrKarkunDocumentAudienceType: Types.HrKarkunDocumentAudienceType;
  HrKarkunDocumentRevisionType: Types.HrKarkunDocumentRevisionType;
  HrKarkunDocumentType: Types.HrKarkunDocumentType;
  HrKarkunDutyCompetenceIssueType: Types.HrKarkunDutyCompetenceIssueType;
  HrKarkunDutyCompetenceWarningType: Types.HrKarkunDutyCompetenceWarningType;
  HrKarkunDutyRequirementInput: Types.HrKarkunDutyRequirementInput;
  HrKarkunDutyRequirementType: Types.HrKarkunDutyRequirementType;
  HrKarkunFileDownloadType: Types.HrKarkunFileDownloadType;
  HrKarkunFileType: Types.HrKarkunFileType;
  HrKarkunFileUploadType: Types.HrKarkunFileUploadType;
  HrKarkunInductionItemType: Types.HrKarkunInductionItemType;
  HrKarkunInductionTemplateItemInput: Types.HrKarkunInductionTemplateItemInput;
  HrKarkunInductionTemplateItemType: Types.HrKarkunInductionTemplateItemType;
  HrKarkunInductionTemplateType: Types.HrKarkunInductionTemplateType;
  HrKarkunInductionType: Types.HrKarkunInductionType;
  HrKarkunNcrActionType: Types.HrKarkunNcrActionType;
  HrKarkunNcrType: Types.HrKarkunNcrType;
  HrKarkunNcrVerificationType: Types.HrKarkunNcrVerificationType;
  HrKarkunQmsAlertType: Types.HrKarkunQmsAlertType;
  HrKarkunQmsAttendanceFiguresType: Types.HrKarkunQmsAttendanceFiguresType;
  HrKarkunQmsAttendanceWindowType: Types.HrKarkunQmsAttendanceWindowType;
  HrKarkunQmsCapaFiguresType: Types.HrKarkunQmsCapaFiguresType;
  HrKarkunQmsCompetenceFiguresType: Types.HrKarkunQmsCompetenceFiguresType;
  HrKarkunQmsDashboardType: Types.HrKarkunQmsDashboardType;
  HrKarkunQmsDocumentFiguresType: Types.HrKarkunQmsDocumentFiguresType;
  HrKarkunQmsDutyFiguresType: Types.HrKarkunQmsDutyFiguresType;
  HrKarkunQmsInductionFiguresType: Types.HrKarkunQmsInductionFiguresType;
  HrKarkunQmsSettingsType: Types.HrKarkunQmsSettingsType;
  HrKarkunQmsTrainingFiguresType: Types.HrKarkunQmsTrainingFiguresType;
  HrKarkunServiceAttendanceFiguresType: Types.HrKarkunServiceAttendanceFiguresType;
  HrKarkunServiceAttendanceType: Types.HrKarkunServiceAttendanceType;
  HrKarkunServiceDocumentsType: Types.HrKarkunServiceDocumentsType;
  HrKarkunServiceRecordType: Types.HrKarkunServiceRecordType;
  HrKarkunServiceTeamType: Types.HrKarkunServiceTeamType;
  HrKarkunServiceTrainingSessionType: Types.HrKarkunServiceTrainingSessionType;
  HrKarkunServiceTrainingType: Types.HrKarkunServiceTrainingType;
  HrKarkunSkillsMatrixRowType: Types.HrKarkunSkillsMatrixRowType;
  HrKarkunSkillsMatrixType: Types.HrKarkunSkillsMatrixType;
  HrKarkunSopFindingType: Types.HrKarkunSopFindingType;
  HrKarkunSopRuleCheckRunType: Types.HrKarkunSopRuleCheckRunType;
  HrKarkunSopRuleExtractionType: Types.HrKarkunSopRuleExtractionType;
  HrKarkunSopRuleInput: Types.HrKarkunSopRuleInput;
  HrKarkunSopRuleParamsInput: Types.HrKarkunSopRuleParamsInput;
  HrKarkunSopRuleParamsType: Types.HrKarkunSopRuleParamsType;
  HrKarkunSopRuleProposalType: Types.HrKarkunSopRuleProposalType;
  HrKarkunSopRuleTestType: Types.HrKarkunSopRuleTestType;
  HrKarkunSopRuleType: Types.HrKarkunSopRuleType;
  HrKarkunTrainingAttendeeResultInput: Types.HrKarkunTrainingAttendeeResultInput;
  HrKarkunTrainingAttendeeType: Types.HrKarkunTrainingAttendeeType;
  HrKarkunTrainingCourseCompetencyInput: Types.HrKarkunTrainingCourseCompetencyInput;
  HrKarkunTrainingCourseCompetencyType: Types.HrKarkunTrainingCourseCompetencyType;
  HrKarkunTrainingCourseType: Types.HrKarkunTrainingCourseType;
  HrKarkunTrainingNeedPersonType: Types.HrKarkunTrainingNeedPersonType;
  HrKarkunTrainingNeedType: Types.HrKarkunTrainingNeedType;
  HrKarkunTrainingSessionType: Types.HrKarkunTrainingSessionType;
  HrLoanTransactionType: Types.HrLoanTransactionType;
  HrLoanType: Types.HrLoanType;
  HrLoanWriteOffType: Types.HrLoanWriteOffType;
  HrPayChangeResultType: Types.HrPayChangeResultType;
  HrPermissionAssignment: Types.HrPermissionAssignment;
  HrPermissionCommitteeHolder: Types.HrPermissionCommitteeHolder;
  HrPermissionGroup: Types.HrPermissionGroup;
  HrPermissionGroupHolder: Types.HrPermissionGroupHolder;
  HrPermissionHolder: Types.HrPermissionHolder;
  HrPersonLoanSummaryType: Types.HrPersonLoanSummaryType;
  HrProbationAppraisalInfoType: Types.HrProbationAppraisalInfoType;
  HrQmsSettingsType: Types.HrQmsSettingsType;
  HrSopFindingType: Types.HrSopFindingType;
  HrSopRuleCheckRunType: Types.HrSopRuleCheckRunType;
  HrSopRuleExtractionType: Types.HrSopRuleExtractionType;
  HrSopRuleInput: Types.HrSopRuleInput;
  HrSopRuleParamsInput: Types.HrSopRuleParamsInput;
  HrSopRuleParamsType: Types.HrSopRuleParamsType;
  HrSopRuleProposalType: Types.HrSopRuleProposalType;
  HrSopRuleTestType: Types.HrSopRuleTestType;
  HrSopRuleType: Types.HrSopRuleType;
  HrUserGroup: Types.HrUserGroup;
  IdCardReadResultType: Types.IdCardReadResultType;
  InductionItemType: Types.InductionItemType;
  InductionTemplateItemInput: Types.InductionTemplateItemInput;
  InductionTemplateItemType: Types.InductionTemplateItemType;
  InductionTemplateType: Types.InductionTemplateType;
  InductionType: Types.InductionType;
  Int: Types.Scalars['Int']['output'];
  IssuanceForm: Types.IssuanceForm;
  ItemCategory: Types.ItemCategory;
  ItemWithQuantity: Types.ItemWithQuantity;
  ItemWithQuantityAndPrice: Types.ItemWithQuantityAndPrice;
  ItemWithQuantityAndPriceInput: Types.ItemWithQuantityAndPriceInput;
  ItemWithQuantityInput: Types.ItemWithQuantityInput;
  JSON: Types.Scalars['JSON']['output'];
  JSONObject: Types.Scalars['JSONObject']['output'];
  JobDefinitionType: Types.JobDefinitionType;
  JobLogEntryType: Types.JobLogEntryType;
  JobLogsFilterType: Types.JobLogsFilterType;
  JobRequirementInput: Types.JobRequirementInput;
  JobRequirementType: Types.JobRequirementType;
  JobType: Types.JobType;
  KarkunFilter: Types.KarkunFilter;
  LeaveAdjustmentType: Types.LeaveAdjustmentType;
  LeaveBalanceType: Types.LeaveBalanceType;
  LeaveRequestType: Types.LeaveRequestType;
  LeaveTypeType: Types.LeaveTypeType;
  Location: Types.Location;
  MehfilCoordinationGroupMember: Types.MehfilCoordinationGroupMember;
  MehfilCoordinationKarkunFilter: Types.MehfilCoordinationKarkunFilter;
  MehfilCoordinationLocationCommitteeType: Types.MehfilCoordinationLocationCommitteeType;
  MehfilCoordinationLocationType: Types.MehfilCoordinationLocationType;
  MehfilCoordinationPermissionAssignment: Types.MehfilCoordinationPermissionAssignment;
  MehfilCoordinationPermissionCommitteeHolder: Types.MehfilCoordinationPermissionCommitteeHolder;
  MehfilCoordinationPermissionGroup: Types.MehfilCoordinationPermissionGroup;
  MehfilCoordinationPermissionGroupHolder: Types.MehfilCoordinationPermissionGroupHolder;
  MehfilCoordinationPermissionHolder: Types.MehfilCoordinationPermissionHolder;
  MehfilCoordinationTeamMemberType: Types.MehfilCoordinationTeamMemberType;
  MehfilCoordinationUserGroup: Types.MehfilCoordinationUserGroup;
  MehfilCoordinationVisitActionItemFilter: Types.MehfilCoordinationVisitActionItemFilter;
  MehfilCoordinationVisitActionItemInput: Types.MehfilCoordinationVisitActionItemInput;
  MehfilCoordinationVisitActionItemType: Types.MehfilCoordinationVisitActionItemType;
  MehfilCoordinationVisitFilter: Types.MehfilCoordinationVisitFilter;
  MehfilCoordinationVisitInput: Types.MehfilCoordinationVisitInput;
  MehfilCoordinationVisitLocationInput: Types.MehfilCoordinationVisitLocationInput;
  MehfilCoordinationVisitLocationType: Types.MehfilCoordinationVisitLocationType;
  MehfilCoordinationVisitPersonType: Types.MehfilCoordinationVisitPersonType;
  MehfilCoordinationVisitPlaceType: Types.MehfilCoordinationVisitPlaceType;
  MehfilCoordinationVisitTravellerInput: Types.MehfilCoordinationVisitTravellerInput;
  MehfilCoordinationVisitTravellerType: Types.MehfilCoordinationVisitTravellerType;
  MehfilCoordinationVisitType: Types.MehfilCoordinationVisitType;
  MehfilDetailsAccessType: Types.MehfilDetailsAccessType;
  MehfilDutyType: Types.MehfilDutyType;
  MehfilLocationKarkunType: Types.MehfilLocationKarkunType;
  MehfilPermissionsType: Types.MehfilPermissionsType;
  MpGroupType: Types.MpGroupType;
  MpPermissionType: Types.MpPermissionType;
  MpUserType: Types.MpUserType;
  Mutation: Record<PropertyKey, never>;
  MyAppraisalRatingType: Types.MyAppraisalRatingType;
  MyAppraisalType: Types.MyAppraisalType;
  MyAttendanceDayType: Types.MyAttendanceDayType;
  MyBenefitLineType: Types.MyBenefitLineType;
  MyCompetenceType: Types.MyCompetenceType;
  MyEmploymentDetailsType: Types.MyEmploymentDetailsType;
  MyEmploymentEventType: Types.MyEmploymentEventType;
  MyHrDocumentType: Types.MyHrDocumentType;
  MyLeaveAdjustmentType: Types.MyLeaveAdjustmentType;
  MyLeaveRequestType: Types.MyLeaveRequestType;
  MyLeaveType: Types.MyLeaveType;
  MyLoanType: Types.MyLoanType;
  MyMehfilDetailsLocationType: Types.MyMehfilDetailsLocationType;
  MyMehfilKarkunsLocationType: Types.MyMehfilKarkunsLocationType;
  MyMehfilPermissionsLocationType: Types.MyMehfilPermissionsLocationType;
  MyPayLineType: Types.MyPayLineType;
  MyPayType: Types.MyPayType;
  MySalaryType: Types.MySalaryType;
  MyTrainingSessionType: Types.MyTrainingSessionType;
  NcrActionType: Types.NcrActionType;
  NcrType: Types.NcrType;
  NcrVerificationType: Types.NcrVerificationType;
  NotificationCountType: Types.NotificationCountType;
  NotificationType: Types.NotificationType;
  OrgLocationFeaturePermissionType: Types.OrgLocationFeaturePermissionType;
  OrgLocationFeaturePermissionUserType: Types.OrgLocationFeaturePermissionUserType;
  OrgLocationFeaturePermissionsType: Types.OrgLocationFeaturePermissionsType;
  OrgLocationMehfilDetailsInput: Types.OrgLocationMehfilDetailsInput;
  OrgLocationMehfilDetailsType: Types.OrgLocationMehfilDetailsType;
  OrgLocationObserverStatType: Types.OrgLocationObserverStatType;
  OrgLocationType: Types.OrgLocationType;
  PagedAuditLogType: Types.PagedAuditLogType;
  PagedBonusRunType: Types.PagedBonusRunType;
  PagedCityType: Types.PagedCityType;
  PagedCorrespondenceConversationType: Types.PagedCorrespondenceConversationType;
  PagedCorrespondencePeghamTokenType: Types.PagedCorrespondencePeghamTokenType;
  PagedCorrespondencePersonType: Types.PagedCorrespondencePersonType;
  PagedEmployeeCompetenceType: Types.PagedEmployeeCompetenceType;
  PagedFreeFormCity: Types.PagedFreeFormCity;
  PagedFreeFormValue: Types.PagedFreeFormValue;
  PagedHrAppraisalType: Types.PagedHrAppraisalType;
  PagedHrAuditType: Types.PagedHrAuditType;
  PagedHrDocumentRevisionType: Types.PagedHrDocumentRevisionType;
  PagedHrDocumentType: Types.PagedHrDocumentType;
  PagedHrEmployeeType: Types.PagedHrEmployeeType;
  PagedHrKarkunAuditType: Types.PagedHrKarkunAuditType;
  PagedHrKarkunCompetenceType: Types.PagedHrKarkunCompetenceType;
  PagedHrKarkunDocumentType: Types.PagedHrKarkunDocumentType;
  PagedHrKarkunNcrType: Types.PagedHrKarkunNcrType;
  PagedHrKarkunSopFindingType: Types.PagedHrKarkunSopFindingType;
  PagedHrKarkunTrainingSessionType: Types.PagedHrKarkunTrainingSessionType;
  PagedHrLoanType: Types.PagedHrLoanType;
  PagedHrLoanWriteOffType: Types.PagedHrLoanWriteOffType;
  PagedHrSopFindingType: Types.PagedHrSopFindingType;
  PagedIssuanceForm: Types.PagedIssuanceForm;
  PagedJobLogsType: Types.PagedJobLogsType;
  PagedKarkunType: Types.PagedKarkunType;
  PagedLeaveRequestType: Types.PagedLeaveRequestType;
  PagedMehfilCoordinationVisitActionItemType: Types.PagedMehfilCoordinationVisitActionItemType;
  PagedMehfilCoordinationVisitType: Types.PagedMehfilCoordinationVisitType;
  PagedMehfilLocationKarkunType: Types.PagedMehfilLocationKarkunType;
  PagedNcrType: Types.PagedNcrType;
  PagedPeopleType: Types.PagedPeopleType;
  PagedPickerPersonType: Types.PagedPickerPersonType;
  PagedPurchaseForm: Types.PagedPurchaseForm;
  PagedPurchasingCatalogItems: Types.PagedPurchasingCatalogItems;
  PagedPurchasingInvoices: Types.PagedPurchasingInvoices;
  PagedPurchasingOrders: Types.PagedPurchasingOrders;
  PagedPurchasingPayments: Types.PagedPurchasingPayments;
  PagedPurchasingPettyCashExpenseHeads: Types.PagedPurchasingPettyCashExpenseHeads;
  PagedPurchasingPettyCashFunds: Types.PagedPurchasingPettyCashFunds;
  PagedPurchasingPettyCashReplenishments: Types.PagedPurchasingPettyCashReplenishments;
  PagedPurchasingPettyCashVouchers: Types.PagedPurchasingPettyCashVouchers;
  PagedPurchasingProjects: Types.PagedPurchasingProjects;
  PagedPurchasingQuotes: Types.PagedPurchasingQuotes;
  PagedPurchasingReceipts: Types.PagedPurchasingReceipts;
  PagedPurchasingRequisitions: Types.PagedPurchasingRequisitions;
  PagedPurchasingVendors: Types.PagedPurchasingVendors;
  PagedSalaryType: Types.PagedSalaryType;
  PagedScheduledJobsType: Types.PagedScheduledJobsType;
  PagedSecurityCardPersonType: Types.PagedSecurityCardPersonType;
  PagedSecurityDrillType: Types.PagedSecurityDrillType;
  PagedSecurityIncidentType: Types.PagedSecurityIncidentType;
  PagedSecurityInspectionType: Types.PagedSecurityInspectionType;
  PagedSecurityLogType: Types.PagedSecurityLogType;
  PagedSecurityLostFoundItemType: Types.PagedSecurityLostFoundItemType;
  PagedSecurityRestrictionType: Types.PagedSecurityRestrictionType;
  PagedSecurityRiskType: Types.PagedSecurityRiskType;
  PagedSecurityServerAlertGroupType: Types.PagedSecurityServerAlertGroupType;
  PagedSecurityServerAlertType: Types.PagedSecurityServerAlertType;
  PagedSecurityServerProfileType: Types.PagedSecurityServerProfileType;
  PagedStockAdjustment: Types.PagedStockAdjustment;
  PagedStockItem: Types.PagedStockItem;
  PagedStoreOrders: Types.PagedStoreOrders;
  PagedStoreReceipts: Types.PagedStoreReceipts;
  PagedTrainingSessionType: Types.PagedTrainingSessionType;
  PagedUserGroupType: Types.PagedUserGroupType;
  PagedUserType: Types.PagedUserType;
  PagedVisitorCardType: Types.PagedVisitorCardType;
  PagedVisitorReportType: Types.PagedVisitorReportType;
  PagedVisitorStayType: Types.PagedVisitorStayType;
  PagedVisitorType: Types.PagedVisitorType;
  PagedWorkspaceDocumentType: Types.PagedWorkspaceDocumentType;
  PagedWorkspaceMeetingActionItemType: Types.PagedWorkspaceMeetingActionItemType;
  PagedWorkspaceMeetingType: Types.PagedWorkspaceMeetingType;
  PagedWorkspaceMonitoringAlertType: Types.PagedWorkspaceMonitoringAlertType;
  PagedWorkspaceMonitoringProfileType: Types.PagedWorkspaceMonitoringProfileType;
  PagedWorkspaceNightStayType: Types.PagedWorkspaceNightStayType;
  PagedWorkspacePollType: Types.PagedWorkspacePollType;
  PagedWorkspaceProjectType: Types.PagedWorkspaceProjectType;
  PagedWorkspaceTaskCommentType: Types.PagedWorkspaceTaskCommentType;
  PagedWorkspaceTaskType: Types.PagedWorkspaceTaskType;
  PeopleRegistrationImageSettingsType: Types.PeopleRegistrationImageSettingsType;
  PeopleRegistrationImageSettingsValuesType: Types.PeopleRegistrationImageSettingsValuesType;
  PeopleSearchFaceSettingsType: Types.PeopleSearchFaceSettingsType;
  PeopleSearchFaceSettingsValuesType: Types.PeopleSearchFaceSettingsValuesType;
  PeopleTagType: Types.PeopleTagType;
  PersonBasicSharedDataType: Types.PersonBasicSharedDataType;
  PersonBasicType: Types.PersonBasicType;
  PersonEmployeeDataType: Types.PersonEmployeeDataType;
  PersonFilter: Types.PersonFilter;
  PersonHrDocumentType: Types.PersonHrDocumentType;
  PersonHrKarkunDocumentType: Types.PersonHrKarkunDocumentType;
  PersonImageVectorDataType: Types.PersonImageVectorDataType;
  PersonKarkunDataType: Types.PersonKarkunDataType;
  PersonRelationCountType: Types.PersonRelationCountType;
  PersonRelationCounts: Types.PersonRelationCounts;
  PersonSharedDataType: Types.PersonSharedDataType;
  PersonType: Types.PersonType;
  PersonVisitorDataType: Types.PersonVisitorDataType;
  PhoneNumber: Types.Scalars['PhoneNumber']['output'];
  PhysicalStore: Types.PhysicalStore;
  PickerPersonType: Types.PickerPersonType;
  PostalCode: Types.Scalars['PostalCode']['output'];
  PurchaseForm: Types.PurchaseForm;
  PurchasingAttachment: Types.PurchasingAttachment;
  PurchasingAttachmentDownload: Types.PurchasingAttachmentDownload;
  PurchasingAttachmentUpload: Types.PurchasingAttachmentUpload;
  PurchasingAuditLogFilter: Types.PurchasingAuditLogFilter;
  PurchasingCatalogItem: Types.PurchasingCatalogItem;
  PurchasingDashboard: Types.PurchasingDashboard;
  PurchasingGroupMember: Types.PurchasingGroupMember;
  PurchasingInvoice: Types.PurchasingInvoice;
  PurchasingInvoiceLine: Types.PurchasingInvoiceLine;
  PurchasingLedgerEntry: Types.PurchasingLedgerEntry;
  PurchasingMonthlySpending: Types.PurchasingMonthlySpending;
  PurchasingOpenOrder: Types.PurchasingOpenOrder;
  PurchasingOrder: Types.PurchasingOrder;
  PurchasingOrderLine: Types.PurchasingOrderLine;
  PurchasingPayablesAgingRow: Types.PurchasingPayablesAgingRow;
  PurchasingPayment: Types.PurchasingPayment;
  PurchasingPaymentAllocation: Types.PurchasingPaymentAllocation;
  PurchasingPaymentAllocationInput: Types.PurchasingPaymentAllocationInput;
  PurchasingPermissionAssignment: Types.PurchasingPermissionAssignment;
  PurchasingPermissionCommitteeHolder: Types.PurchasingPermissionCommitteeHolder;
  PurchasingPermissionGroup: Types.PurchasingPermissionGroup;
  PurchasingPermissionGroupHolder: Types.PurchasingPermissionGroupHolder;
  PurchasingPermissionHolder: Types.PurchasingPermissionHolder;
  PurchasingPettyCashExpenseHead: Types.PurchasingPettyCashExpenseHead;
  PurchasingPettyCashFund: Types.PurchasingPettyCashFund;
  PurchasingPettyCashLedger: Types.PurchasingPettyCashLedger;
  PurchasingPettyCashLedgerHead: Types.PurchasingPettyCashLedgerHead;
  PurchasingPettyCashReplenishment: Types.PurchasingPettyCashReplenishment;
  PurchasingPettyCashVoucher: Types.PurchasingPettyCashVoucher;
  PurchasingPettyCashVoucherLine: Types.PurchasingPettyCashVoucherLine;
  PurchasingPettyCashVoucherLineInput: Types.PurchasingPettyCashVoucherLineInput;
  PurchasingPricedLineInput: Types.PurchasingPricedLineInput;
  PurchasingProject: Types.PurchasingProject;
  PurchasingProjectDashboard: Types.PurchasingProjectDashboard;
  PurchasingProjectInvoice: Types.PurchasingProjectInvoice;
  PurchasingProjectPayment: Types.PurchasingProjectPayment;
  PurchasingProjectSummary: Types.PurchasingProjectSummary;
  PurchasingProjectVendorSpending: Types.PurchasingProjectVendorSpending;
  PurchasingQuote: Types.PurchasingQuote;
  PurchasingQuoteLine: Types.PurchasingQuoteLine;
  PurchasingReceipt: Types.PurchasingReceipt;
  PurchasingReceiptLine: Types.PurchasingReceiptLine;
  PurchasingReceiptLineInput: Types.PurchasingReceiptLineInput;
  PurchasingRequisition: Types.PurchasingRequisition;
  PurchasingRequisitionLine: Types.PurchasingRequisitionLine;
  PurchasingRequisitionLineInput: Types.PurchasingRequisitionLineInput;
  PurchasingUserGroup: Types.PurchasingUserGroup;
  PurchasingVendor: Types.PurchasingVendor;
  PurchasingVendorLedger: Types.PurchasingVendorLedger;
  PurchasingVendorSpending: Types.PurchasingVendorSpending;
  QmsAlertType: Types.QmsAlertType;
  QmsAppraisalFiguresType: Types.QmsAppraisalFiguresType;
  QmsCapaFiguresType: Types.QmsCapaFiguresType;
  QmsCompetenceFiguresType: Types.QmsCompetenceFiguresType;
  QmsDashboardType: Types.QmsDashboardType;
  QmsDocumentFiguresType: Types.QmsDocumentFiguresType;
  QmsJobFiguresType: Types.QmsJobFiguresType;
  QmsPeopleFiguresType: Types.QmsPeopleFiguresType;
  QmsTrainingFiguresType: Types.QmsTrainingFiguresType;
  Query: Record<PropertyKey, never>;
  ReferenceCommitteeType: Types.ReferenceCommitteeType;
  ReferenceDutyShiftType: Types.ReferenceDutyShiftType;
  ReferenceDutyType: Types.ReferenceDutyType;
  ReferenceJobType: Types.ReferenceJobType;
  ReferenceOrgLocationType: Types.ReferenceOrgLocationType;
  ReferencePhysicalStoreType: Types.ReferencePhysicalStoreType;
  ReferenceStockItemType: Types.ReferenceStockItemType;
  SalaryBonusType: Types.SalaryBonusType;
  SalaryLoanDeductionInput: Types.SalaryLoanDeductionInput;
  SalaryLoanDeductionType: Types.SalaryLoanDeductionType;
  SalaryType: Types.SalaryType;
  ScheduledJobType: Types.ScheduledJobType;
  ScheduledJobsFilterType: Types.ScheduledJobsFilterType;
  SecurityAiChatType: Types.SecurityAiChatType;
  SecurityAiMessageType: Types.SecurityAiMessageType;
  SecurityAiQueryResultType: Types.SecurityAiQueryResultType;
  SecurityAiStatusType: Types.SecurityAiStatusType;
  SecurityAiViewFieldType: Types.SecurityAiViewFieldType;
  SecurityAiViewType: Types.SecurityAiViewType;
  SecurityAreaType: Types.SecurityAreaType;
  SecurityBoothType: Types.SecurityBoothType;
  SecurityCardPeopleFilter: Types.SecurityCardPeopleFilter;
  SecurityCardPersonType: Types.SecurityCardPersonType;
  SecurityCardType: Types.SecurityCardType;
  SecurityCardsType: Types.SecurityCardsType;
  SecurityDrillType: Types.SecurityDrillType;
  SecurityEventDutyType: Types.SecurityEventDutyType;
  SecurityEventIncidentReportType: Types.SecurityEventIncidentReportType;
  SecurityEventKarkunType: Types.SecurityEventKarkunType;
  SecurityEventLangarDishType: Types.SecurityEventLangarDishType;
  SecurityEventLangarLocationType: Types.SecurityEventLangarLocationType;
  SecurityEventReportCountType: Types.SecurityEventReportCountType;
  SecurityEventReportHourType: Types.SecurityEventReportHourType;
  SecurityEventRiskAssessmentRiskType: Types.SecurityEventRiskAssessmentRiskType;
  SecurityEventRiskAssessmentType: Types.SecurityEventRiskAssessmentType;
  SecurityEventType: Types.SecurityEventType;
  SecurityFileDownloadType: Types.SecurityFileDownloadType;
  SecurityFileType: Types.SecurityFileType;
  SecurityFileUploadType: Types.SecurityFileUploadType;
  SecurityGroupMember: Types.SecurityGroupMember;
  SecurityIncidentActionType: Types.SecurityIncidentActionType;
  SecurityIncidentCategoryType: Types.SecurityIncidentCategoryType;
  SecurityIncidentPersonInput: Types.SecurityIncidentPersonInput;
  SecurityIncidentPersonType: Types.SecurityIncidentPersonType;
  SecurityIncidentReopeningType: Types.SecurityIncidentReopeningType;
  SecurityIncidentRiskType: Types.SecurityIncidentRiskType;
  SecurityIncidentTimelineEntryType: Types.SecurityIncidentTimelineEntryType;
  SecurityIncidentType: Types.SecurityIncidentType;
  SecurityIncidentVerificationType: Types.SecurityIncidentVerificationType;
  SecurityInspectionChecklistItemInput: Types.SecurityInspectionChecklistItemInput;
  SecurityInspectionChecklistItemType: Types.SecurityInspectionChecklistItemType;
  SecurityInspectionChecklistType: Types.SecurityInspectionChecklistType;
  SecurityInspectionFindingType: Types.SecurityInspectionFindingType;
  SecurityInspectionType: Types.SecurityInspectionType;
  SecurityLogFilter: Types.SecurityLogFilter;
  SecurityLogType: Types.SecurityLogType;
  SecurityLogUserOption: Types.SecurityLogUserOption;
  SecurityLostFoundItemType: Types.SecurityLostFoundItemType;
  SecurityPermissionAssignment: Types.SecurityPermissionAssignment;
  SecurityPermissionCommitteeHolder: Types.SecurityPermissionCommitteeHolder;
  SecurityPermissionGroup: Types.SecurityPermissionGroup;
  SecurityPermissionGroupHolder: Types.SecurityPermissionGroupHolder;
  SecurityPermissionHolder: Types.SecurityPermissionHolder;
  SecurityQmsActionOwnerType: Types.SecurityQmsActionOwnerType;
  SecurityQmsAlertType: Types.SecurityQmsAlertType;
  SecurityQmsCountType: Types.SecurityQmsCountType;
  SecurityQmsDashboardType: Types.SecurityQmsDashboardType;
  SecurityQmsHeatCellType: Types.SecurityQmsHeatCellType;
  SecurityQmsIncidentFiguresType: Types.SecurityQmsIncidentFiguresType;
  SecurityQmsInspectionFiguresType: Types.SecurityQmsInspectionFiguresType;
  SecurityQmsMonthType: Types.SecurityQmsMonthType;
  SecurityQmsRepeatPersonType: Types.SecurityQmsRepeatPersonType;
  SecurityQmsRiskFiguresType: Types.SecurityQmsRiskFiguresType;
  SecurityQmsSettingsType: Types.SecurityQmsSettingsType;
  SecurityRestrictionMatchType: Types.SecurityRestrictionMatchType;
  SecurityRestrictionOverrideType: Types.SecurityRestrictionOverrideType;
  SecurityRestrictionType: Types.SecurityRestrictionType;
  SecurityRiskReviewType: Types.SecurityRiskReviewType;
  SecurityRiskType: Types.SecurityRiskType;
  SecurityServerAlertFilter: Types.SecurityServerAlertFilter;
  SecurityServerAlertGroupType: Types.SecurityServerAlertGroupType;
  SecurityServerAlertSyncStatusType: Types.SecurityServerAlertSyncStatusType;
  SecurityServerAlertType: Types.SecurityServerAlertType;
  SecurityServerChannelConnectionInput: Types.SecurityServerChannelConnectionInput;
  SecurityServerChannelConnectionType: Types.SecurityServerChannelConnectionType;
  SecurityServerChannelType: Types.SecurityServerChannelType;
  SecurityServerProfileFilter: Types.SecurityServerProfileFilter;
  SecurityServerProfileImageType: Types.SecurityServerProfileImageType;
  SecurityServerProfileType: Types.SecurityServerProfileType;
  SecurityServerUsageChannelType: Types.SecurityServerUsageChannelType;
  SecurityServerUsageServerType: Types.SecurityServerUsageServerType;
  SecurityServerUsageSummaryType: Types.SecurityServerUsageSummaryType;
  SecurityUserGroup: Types.SecurityUserGroup;
  SkillsMatrixRowType: Types.SkillsMatrixRowType;
  SkillsMatrixType: Types.SkillsMatrixType;
  StockAdjustment: Types.StockAdjustment;
  StockItem: Types.StockItem;
  StoreOrder: Types.StoreOrder;
  StoreOrderLine: Types.StoreOrderLine;
  StorePermissionGroupHolder: Types.StorePermissionGroupHolder;
  StorePermissionHolders: Types.StorePermissionHolders;
  StorePermissionUserHolder: Types.StorePermissionUserHolder;
  StoreReceipt: Types.StoreReceipt;
  StoreReceiptLine: Types.StoreReceiptLine;
  StoreUserGroup: Types.StoreUserGroup;
  StoreUserGroupMember: Types.StoreUserGroupMember;
  String: Types.Scalars['String']['output'];
  SyncOrgLocationObserversResult: Types.SyncOrgLocationObserversResult;
  TeamAssignmentType: Types.TeamAssignmentType;
  TeamMemberType: Types.TeamMemberType;
  TeamType: Types.TeamType;
  Time: Types.Scalars['Time']['output'];
  Timestamp: Types.Scalars['Timestamp']['output'];
  TrainingAttendeeResultInput: Types.TrainingAttendeeResultInput;
  TrainingAttendeeType: Types.TrainingAttendeeType;
  TrainingCourseCompetencyInput: Types.TrainingCourseCompetencyInput;
  TrainingCourseCompetencyType: Types.TrainingCourseCompetencyType;
  TrainingCourseType: Types.TrainingCourseType;
  TrainingEffectivenessType: Types.TrainingEffectivenessType;
  TrainingNeedPersonType: Types.TrainingNeedPersonType;
  TrainingNeedType: Types.TrainingNeedType;
  TrainingSessionType: Types.TrainingSessionType;
  TrustedDeviceType: Types.TrustedDeviceType;
  TwoFactorSetupType: Types.TwoFactorSetupType;
  URL: Types.Scalars['URL']['output'];
  UserAccountAvailabilityType: Types.UserAccountAvailabilityType;
  UserFilter: Types.UserFilter;
  UserGroupMemberType: Types.UserGroupMemberType;
  UserGroupType: Types.UserGroupType;
  UserType: Types.UserType;
  UtcOffset: Types.Scalars['UtcOffset']['output'];
  Vendor: Types.Vendor;
  VisitorCardType: Types.VisitorCardType;
  VisitorFaceMatchType: Types.VisitorFaceMatchType;
  VisitorFilter: Types.VisitorFilter;
  VisitorReportRowType: Types.VisitorReportRowType;
  VisitorStayType: Types.VisitorStayType;
  WorkspaceCommitteeMemberType: Types.WorkspaceCommitteeMemberType;
  WorkspaceCommitteeType: Types.WorkspaceCommitteeType;
  WorkspaceDashboardType: Types.WorkspaceDashboardType;
  WorkspaceDocumentActivityType: Types.WorkspaceDocumentActivityType;
  WorkspaceDocumentDownloadType: Types.WorkspaceDocumentDownloadType;
  WorkspaceDocumentFolderContentsType: Types.WorkspaceDocumentFolderContentsType;
  WorkspaceDocumentFolderType: Types.WorkspaceDocumentFolderType;
  WorkspaceDocumentLockType: Types.WorkspaceDocumentLockType;
  WorkspaceDocumentTrashType: Types.WorkspaceDocumentTrashType;
  WorkspaceDocumentType: Types.WorkspaceDocumentType;
  WorkspaceDocumentUploadType: Types.WorkspaceDocumentUploadType;
  WorkspaceDocumentVersionType: Types.WorkspaceDocumentVersionType;
  WorkspaceDocumentsInfoType: Types.WorkspaceDocumentsInfoType;
  WorkspaceLocationType: Types.WorkspaceLocationType;
  WorkspaceMeetingActionItemInput: Types.WorkspaceMeetingActionItemInput;
  WorkspaceMeetingActionItemType: Types.WorkspaceMeetingActionItemType;
  WorkspaceMeetingActivityType: Types.WorkspaceMeetingActivityType;
  WorkspaceMeetingAgendaItemInput: Types.WorkspaceMeetingAgendaItemInput;
  WorkspaceMeetingAgendaItemType: Types.WorkspaceMeetingAgendaItemType;
  WorkspaceMeetingAttachmentType: Types.WorkspaceMeetingAttachmentType;
  WorkspaceMeetingAttendanceInput: Types.WorkspaceMeetingAttendanceInput;
  WorkspaceMeetingDownloadType: Types.WorkspaceMeetingDownloadType;
  WorkspaceMeetingInput: Types.WorkspaceMeetingInput;
  WorkspaceMeetingMemberType: Types.WorkspaceMeetingMemberType;
  WorkspaceMeetingParticipantType: Types.WorkspaceMeetingParticipantType;
  WorkspaceMeetingType: Types.WorkspaceMeetingType;
  WorkspaceMeetingUploadType: Types.WorkspaceMeetingUploadType;
  WorkspaceMeetingVideoCallInfoType: Types.WorkspaceMeetingVideoCallInfoType;
  WorkspaceMeetingVideoCallType: Types.WorkspaceMeetingVideoCallType;
  WorkspaceMeetingsInfoType: Types.WorkspaceMeetingsInfoType;
  WorkspaceMehfilDetailsType: Types.WorkspaceMehfilDetailsType;
  WorkspaceMonitoringAlertType: Types.WorkspaceMonitoringAlertType;
  WorkspaceMonitoringProfilePhotoType: Types.WorkspaceMonitoringProfilePhotoType;
  WorkspaceMonitoringProfileType: Types.WorkspaceMonitoringProfileType;
  WorkspaceNightStayType: Types.WorkspaceNightStayType;
  WorkspacePollActivityType: Types.WorkspacePollActivityType;
  WorkspacePollAnswerInput: Types.WorkspacePollAnswerInput;
  WorkspacePollAnswerType: Types.WorkspacePollAnswerType;
  WorkspacePollInput: Types.WorkspacePollInput;
  WorkspacePollOptionInput: Types.WorkspacePollOptionInput;
  WorkspacePollOptionResultType: Types.WorkspacePollOptionResultType;
  WorkspacePollOptionType: Types.WorkspacePollOptionType;
  WorkspacePollQuestionInput: Types.WorkspacePollQuestionInput;
  WorkspacePollQuestionResultType: Types.WorkspacePollQuestionResultType;
  WorkspacePollQuestionType: Types.WorkspacePollQuestionType;
  WorkspacePollResultsType: Types.WorkspacePollResultsType;
  WorkspacePollType: Types.WorkspacePollType;
  WorkspacePollVoterType: Types.WorkspacePollVoterType;
  WorkspacePollsInfoType: Types.WorkspacePollsInfoType;
  WorkspaceProjectInput: Types.WorkspaceProjectInput;
  WorkspaceProjectMemberType: Types.WorkspaceProjectMemberType;
  WorkspaceProjectParticipantType: Types.WorkspaceProjectParticipantType;
  WorkspaceProjectType: Types.WorkspaceProjectType;
  WorkspaceProjectsActivityType: Types.WorkspaceProjectsActivityType;
  WorkspaceProjectsInfoType: Types.WorkspaceProjectsInfoType;
  WorkspaceStayHistoryItemType: Types.WorkspaceStayHistoryItemType;
  WorkspaceTaskCommentType: Types.WorkspaceTaskCommentType;
  WorkspaceTaskInput: Types.WorkspaceTaskInput;
  WorkspaceTaskType: Types.WorkspaceTaskType;
}>;

export type CheckCommitteeAccessDirectiveArgs = {
  committeeIdArgName?: Types.Maybe<Types.Scalars['String']['input']>;
  roles: Array<Types.CommitteeRole>;
};

export type CheckCommitteeAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckCommitteeAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckDutiesAttendanceAccessDirectiveArgs = {
  locationIdArgName?: Types.Maybe<Types.Scalars['String']['input']>;
  permission: Types.DutiesAttendancePermission;
};

export type CheckDutiesAttendanceAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckDutiesAttendanceAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckInstanceAccessDirectiveArgs = {
  instanceIdArgName?: Types.Maybe<Types.Scalars['String']['input']>;
};

export type CheckInstanceAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckInstanceAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckMehfilDetailsAccessDirectiveArgs = {
  locationIdArgName?: Types.Maybe<Types.Scalars['String']['input']>;
  permission: Types.MehfilDetailsPermission;
};

export type CheckMehfilDetailsAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckMehfilDetailsAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckMehfilKarkunsAccessDirectiveArgs = {
  locationIdArgName?: Types.Maybe<Types.Scalars['String']['input']>;
  permission: Types.MehfilKarkunsPermission;
};

export type CheckMehfilKarkunsAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckMehfilKarkunsAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckMehfilPermissionsAccessDirectiveArgs = {
  locationIdArgName?: Types.Maybe<Types.Scalars['String']['input']>;
  permission: Types.MehfilPermissionsPermission;
};

export type CheckMehfilPermissionsAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckMehfilPermissionsAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckPermissionsDirectiveArgs = {
  anyStorePermissions?: Types.Maybe<Array<Types.Permission>>;
  dataFieldName?: Types.Maybe<Types.Scalars['String']['input']>;
  permissions?: Types.Maybe<Array<Types.Maybe<Types.Scalars['String']['input']>>>;
};

export type CheckPermissionsDirectiveResolver<Result, Parent, ContextType = any, Args = CheckPermissionsDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type CheckStoreAccessDirectiveArgs = {
  dataFieldName?: Types.Maybe<Types.Scalars['String']['input']>;
  permissions: Array<Types.Maybe<Types.Permission>>;
  physicalStoreIdArgName: Types.Scalars['String']['input'];
  returnType?: Types.Maybe<Types.Scalars['String']['input']>;
};

export type CheckStoreAccessDirectiveResolver<Result, Parent, ContextType = any, Args = CheckStoreAccessDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type SuperAdminOnlyDirectiveArgs = { };

export type SuperAdminOnlyDirectiveResolver<Result, Parent, ContextType = any, Args = SuperAdminOnlyDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type AdminKarkunLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AdminKarkunLocationType'] = ResolversParentTypes['AdminKarkunLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type AdminSampleDataCountResolvers<ContextType = any, ParentType extends ResolversParentTypes['AdminSampleDataCount'] = ResolversParentTypes['AdminSampleDataCount']> = ResolversObject<{
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  label?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type AdminSampleDataResultResolvers<ContextType = any, ParentType extends ResolversParentTypes['AdminSampleDataResult'] = ResolversParentTypes['AdminSampleDataResult']> = ResolversObject<{
  messages?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  summary?: Resolver<Array<ResolversTypes['AdminSampleDataCount']>, ParentType, ContextType>;
}>;

export type AdminSampleDataStatusResolvers<ContextType = any, ParentType extends ResolversParentTypes['AdminSampleDataStatus'] = ResolversParentTypes['AdminSampleDataStatus']> = ResolversObject<{
  allowed?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  environment?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type AiAssistantModuleSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AiAssistantModuleSettingsType'] = ResolversParentTypes['AiAssistantModuleSettingsType']> = ResolversObject<{
  assistantMaxTokens?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  assistantModel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  maxConcurrentQueries?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  maxToolCallsPerTurn?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  queryRowLimit?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  queryTimeoutMs?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type AppraisalCriterionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AppraisalCriterionType'] = ResolversParentTypes['AppraisalCriterionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  weight?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type AppraisalRatingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AppraisalRatingType'] = ResolversParentTypes['AppraisalRatingType']> = ResolversObject<{
  comments?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  criterionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rating?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  weight?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type AppraisalTemplateTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AppraisalTemplateType'] = ResolversParentTypes['AppraisalTemplateType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  criteria?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AppraisalCriterionType']>>>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ratingLabels?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type AttachmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Attachment'] = ResolversParentTypes['Attachment']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  data?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type AuditChecklistItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AuditChecklistItemType'] = ResolversParentTypes['AuditChecklistItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  autoCheck?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type AuditChecklistTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AuditChecklistType'] = ResolversParentTypes['AuditChecklistType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AuditChecklistItemType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type AuditFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AuditFindingType'] = ResolversParentTypes['AuditFindingType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  affectedPeople?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrEmployeeType']>>>, ParentType, ContextType>;
  affectedPersonIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  autoCheck?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  itemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType>;
  ncrId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type AuditLogTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AuditLogType'] = ResolversParentTypes['AuditLogType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditValues?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  entityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationByImageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationByImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type BenefitLineTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['BenefitLineType'] = ResolversParentTypes['BenefitLineType']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  benefitTypeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type BenefitTypeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['BenefitTypeType'] = ResolversParentTypes['BenefitTypeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  payment?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type BonusLineTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['BonusLineType'] = ResolversParentTypes['BonusLineType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  basisSalary?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  job?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paidOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  run?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType>;
  runId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  salaryId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type BonusRunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['BonusRunType'] = ResolversParentTypes['BonusRunType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  basis?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bonusType?: Resolver<Types.Maybe<ResolversTypes['BonusTypeType']>, ParentType, ContextType>;
  bonusTypeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employees?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BonusLineType']>>>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paidOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paymentMode?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  salaryMonth?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type BonusTypeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['BonusTypeType'] = ResolversParentTypes['BonusTypeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  defaultBasis?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  defaultValue?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type CityMehfilTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CityMehfilType'] = ResolversParentTypes['CityMehfilType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  address?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkunCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  lcdAvailability?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  mehfilStartYear?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  otherMehfilDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tabAvailability?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  timingDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CityType'] = ResolversParentTypes['CityType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  country?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkunCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  mehfils?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CityMehfilType']>>>, ParentType, ContextType>;
  memberCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  peripheryOf?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  peripheryOfCity?: Resolver<Types.Maybe<ResolversTypes['CityType']>, ParentType, ContextType>;
  region?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CommitteeBasicTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CommitteeBasicType'] = ResolversParentTypes['CommitteeBasicType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  color?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CommitteeFeatureTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CommitteeFeatureType'] = ResolversParentTypes['CommitteeFeatureType']> = ResolversObject<{
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CommitteeMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CommitteeMemberType'] = ResolversParentTypes['CommitteeMemberType']> = ResolversObject<{
  hasLoginAccount?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CommitteeMembersPageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CommitteeMembersPageType'] = ResolversParentTypes['CommitteeMembersPageType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CommitteeMemberType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type CommitteeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CommitteeType'] = ResolversParentTypes['CommitteeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  color?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  features?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  guestCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  memberCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  members?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CommitteeMemberType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  observerCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CompetenceCellTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CompetenceCellType'] = ResolversParentTypes['CompetenceCellType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['CompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMandatory?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isRequired?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  recordId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requiredLevel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CompetencyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CompetencyType'] = ResolversParentTypes['CompetencyType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  validityMonths?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type CorrespondenceAiChatTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceAiChatType'] = ResolversParentTypes['CorrespondenceAiChatType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  messages?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceAiMessageType']>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceAiMessageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceAiMessageType'] = ResolversParentTypes['CorrespondenceAiMessageType']> = ResolversObject<{
  content?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  views?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceAiViewType']>>, ParentType, ContextType>;
}>;

export type CorrespondenceAiQueryResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceAiQueryResultType'] = ResolversParentTypes['CorrespondenceAiQueryResultType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rows?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  truncated?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type CorrespondenceAiStatusTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceAiStatusType'] = ResolversParentTypes['CorrespondenceAiStatusType']> = ResolversObject<{
  configured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  queriesConfigured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type CorrespondenceAiViewFieldTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceAiViewFieldType'] = ResolversParentTypes['CorrespondenceAiViewFieldType']> = ResolversObject<{
  field?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceAiViewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceAiViewType'] = ResolversParentTypes['CorrespondenceAiViewType']> = ResolversObject<{
  columns?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceAiViewFieldType']>>, ParentType, ContextType>;
  conversationIds?: Resolver<Types.Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  resultId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stats?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceAiViewFieldType']>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceCategoryQuestionnaireTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceCategoryQuestionnaireType'] = ResolversParentTypes['CorrespondenceCategoryQuestionnaireType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceConversationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceConversationType'] = ResolversParentTypes['CorrespondenceConversationType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  callerFollowedUpAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conversationNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  followUpAfter?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceFollowUpAfterType']>, ParentType, ContextType>;
  followUpDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  informationRequest?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceInformationRequestType']>, ParentType, ContextType>;
  issueCategories?: Resolver<Array<ResolversTypes['CorrespondenceIssueCategoryType']>, ParentType, ContextType>;
  issueCategoryIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  lastActivityAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  peghamTokens?: Resolver<Array<ResolversTypes['CorrespondencePeghamTokenType']>, ParentType, ContextType>;
  personReporting?: Resolver<Types.Maybe<ResolversTypes['CorrespondencePersonType']>, ParentType, ContextType>;
  personReportingId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  personWithIssue?: Resolver<Types.Maybe<ResolversTypes['CorrespondencePersonType']>, ParentType, ContextType>;
  personWithIssueId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  relationship?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceRelationshipType']>, ParentType, ContextType>;
  startedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  state?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  stateSince?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  version?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type CorrespondenceEntryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceEntryType'] = ResolversParentTypes['CorrespondenceEntryType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  aboutPersonName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actionType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actorType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  answeredAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  categoryNames?: Resolver<Types.Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  direction?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  followUpAfter?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceFollowUpAfterType']>, ParentType, ContextType>;
  followUpDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromState?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  kind?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  messageDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personReportingId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personReportingName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionnaireName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionnaireNames?: Resolver<Types.Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  questionnaireType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sequence?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  toState?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tokenNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceFilledAnswerTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceFilledAnswerType'] = ResolversParentTypes['CorrespondenceFilledAnswerType']> = ResolversObject<{
  questionId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceFilledQuestionnaireTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceFilledQuestionnaireType'] = ResolversParentTypes['CorrespondenceFilledQuestionnaireType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  answeredAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  answeredBy?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  answeredByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  answers?: Resolver<Array<ResolversTypes['CorrespondenceFilledAnswerType']>, ParentType, ContextType>;
  conversationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  conversationNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questionnaireId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questionnaireName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  text?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceFollowUpAfterTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceFollowUpAfterType'] = ResolversParentTypes['CorrespondenceFollowUpAfterType']> = ResolversObject<{
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  unit?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceGroupMemberResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceGroupMember'] = ResolversParentTypes['CorrespondenceGroupMember']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceInformationRequestTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceInformationRequestType'] = ResolversParentTypes['CorrespondenceInformationRequestType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  englishNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionnaires?: Resolver<Array<ResolversTypes['CorrespondenceQuestionnaireNameType']>, ParentType, ContextType>;
  urduNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceIssueCategoryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceIssueCategoryType'] = ResolversParentTypes['CorrespondenceIssueCategoryType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ownIssueProfileId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personReportingProfileId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personWithIssueProfileId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionnaires?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceCategoryQuestionnaireType']>>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceLibraryResponseTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceLibraryResponseType'] = ResolversParentTypes['CorrespondenceLibraryResponseType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  issueCategory?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceIssueCategoryType']>, ParentType, ContextType>;
  issueCategoryId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondencePeghamTokenTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePeghamTokenType'] = ResolversParentTypes['CorrespondencePeghamTokenType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  conversationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  conversationNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  personName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  tokenNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondencePermissionAssignmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePermissionAssignment'] = ResolversParentTypes['CorrespondencePermissionAssignment']> = ResolversObject<{
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondencePermissionCommitteeHolder']>>>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondencePermissionGroupHolder']>>>, ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondencePermissionHolder']>>>, ParentType, ContextType>;
}>;

export type CorrespondencePermissionCommitteeHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePermissionCommitteeHolder'] = ResolversParentTypes['CorrespondencePermissionCommitteeHolder']> = ResolversObject<{
  committeeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondencePermissionGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePermissionGroup'] = ResolversParentTypes['CorrespondencePermissionGroup']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondencePermissionAssignment']>>>, ParentType, ContextType>;
}>;

export type CorrespondencePermissionGroupHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePermissionGroupHolder'] = ResolversParentTypes['CorrespondencePermissionGroupHolder']> = ResolversObject<{
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondencePermissionHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePermissionHolder'] = ResolversParentTypes['CorrespondencePermissionHolder']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondencePersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondencePersonType'] = ResolversParentTypes['CorrespondencePersonType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  city?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conversationCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  country?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  landlineNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mobileNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceQuestionOptionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceQuestionOptionType'] = ResolversParentTypes['CorrespondenceQuestionOptionType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  label?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceQuestionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceQuestionType'] = ResolversParentTypes['CorrespondenceQuestionType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  askWhen?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  helpText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isRequired?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  options?: Resolver<Array<ResolversTypes['CorrespondenceQuestionOptionType']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceQuestionnaireNameTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceQuestionnaireNameType'] = ResolversParentTypes['CorrespondenceQuestionnaireNameType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceQuestionnaireToAskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceQuestionnaireToAskType'] = ResolversParentTypes['CorrespondenceQuestionnaireToAskType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isAboutReporter?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  issueCategoryIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questions?: Resolver<Array<ResolversTypes['CorrespondenceQuestionType']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceQuestionnaireTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceQuestionnaireType'] = ResolversParentTypes['CorrespondenceQuestionnaireType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  activeQuestions?: Resolver<Array<ResolversTypes['CorrespondenceQuestionType']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  draftQuestions?: Resolver<Array<ResolversTypes['CorrespondenceQuestionType']>, ParentType, ContextType>;
  draftRevision?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  hasDraftChanges?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  issueCategoryNames?: Resolver<Types.Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type CorrespondenceRelationshipTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceRelationshipType'] = ResolversParentTypes['CorrespondenceRelationshipType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  relatedPerson?: Resolver<Types.Maybe<ResolversTypes['CorrespondencePersonType']>, ParentType, ContextType>;
  relatedPersonId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  relationship?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CorrespondenceRequestedQuestionnaireTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceRequestedQuestionnaireType'] = ResolversParentTypes['CorrespondenceRequestedQuestionnaireType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questions?: Resolver<Array<ResolversTypes['CorrespondenceQuestionType']>, ParentType, ContextType>;
}>;

export type CorrespondenceUserGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['CorrespondenceUserGroup'] = ResolversParentTypes['CorrespondenceUserGroup']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondenceGroupMember']>>>, ParentType, ContextType>;
}>;

export interface CurrencyScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Currency'], any> {
  name: 'Currency';
}

export type DaAccessTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaAccessType'] = ResolversParentTypes['DaAccessType']> = ResolversObject<{
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DaAttendanceSheetRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaAttendanceSheetRowType'] = ResolversParentTypes['DaAttendanceSheetRowType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  absentCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  daysOnDuty?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  dutyId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dutyName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkunId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lateCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  month?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  percentage?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  presentCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  unmarkedCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type DaDutyMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaDutyMemberType'] = ResolversParentTypes['DaDutyMemberType']> = ResolversObject<{
  canMarkOwnAttendance?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  daysOfWeek?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  karkunId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DaDutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaDutyType'] = ResolversParentTypes['DaDutyType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  mehfilDutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  members?: Resolver<Array<Types.Maybe<ResolversTypes['DaDutyMemberType']>>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DaMehfilDutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaMehfilDutyType'] = ResolversParentTypes['DaMehfilDutyType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DaMyDutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaMyDutyType'] = ResolversParentTypes['DaMyDutyType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendanceSource?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canMarkOwnAttendance?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  date?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dutyId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dutyName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DaMyLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaMyLocationType'] = ResolversParentTypes['DaMyLocationType']> = ResolversObject<{
  hasWorkspace?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DaPlanDayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaPlanDayType'] = ResolversParentTypes['DaPlanDayType']> = ResolversObject<{
  absentKarkunIds?: Resolver<Array<Types.Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  addedKarkunIds?: Resolver<Array<Types.Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  date?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dayOfWeek?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  karkuns?: Resolver<Array<Types.Maybe<ResolversTypes['DaPlanKarkunType']>>, ParentType, ContextType>;
  locked?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
}>;

export type DaPlanDaysTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaPlanDaysType'] = ResolversParentTypes['DaPlanDaysType']> = ResolversObject<{
  days?: Resolver<Array<Types.Maybe<ResolversTypes['DaPlanDayType']>>, ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DaPlanKarkunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DaPlanKarkunType'] = ResolversParentTypes['DaPlanKarkunType']> = ResolversObject<{
  addedForDay?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber2?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkunId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  off?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
}>;

export interface DateScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Date'], any> {
  name: 'Date';
}

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type DisciplinaryActionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DisciplinaryActionType'] = ResolversParentTypes['DisciplinaryActionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  issuedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType>;
  ncrId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outcome?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DiscussionAttachmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionAttachmentType'] = ResolversParentTypes['DiscussionAttachmentType']> = ResolversObject<{
  kind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DiscussionInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionInfoType'] = ResolversParentTypes['DiscussionInfoType']> = ResolversObject<{
  canPin?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  canPost?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  videoCallsEnabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type DiscussionMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionMemberType'] = ResolversParentTypes['DiscussionMemberType']> = ResolversObject<{
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DiscussionMessagePageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionMessagePageType'] = ResolversParentTypes['DiscussionMessagePageType']> = ResolversObject<{
  hasMore?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  messages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionMessageType']>>>, ParentType, ContextType>;
}>;

export type DiscussionMessageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionMessageType'] = ResolversParentTypes['DiscussionMessageType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attachments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionAttachmentType']>>>, ParentType, ContextType>;
  editedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOwn?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isPinned?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isStarred?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSystem?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  reactions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionReactionType']>>>, ParentType, ContextType>;
  senderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  senderImageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  senderImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  senderName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sentAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  showInMainList?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  threadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  threadLastReplyAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  threadReplyCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type DiscussionReactionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionReactionType'] = ResolversParentTypes['DiscussionReactionType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  emoji?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reactedByMe?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  usernames?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type DiscussionSyncTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionSyncType'] = ResolversParentTypes['DiscussionSyncType']> = ResolversObject<{
  deletedIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  hasOlder?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  messages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionMessageType']>>>, ParentType, ContextType>;
  syncedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DiscussionUnreadCountTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionUnreadCountType'] = ResolversParentTypes['DiscussionUnreadCountType']> = ResolversObject<{
  committeeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unreadCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type DiscussionVideoCallInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionVideoCallInfoType'] = ResolversParentTypes['DiscussionVideoCallInfoType']> = ResolversObject<{
  participantCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type DiscussionVideoCallTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DiscussionVideoCallType'] = ResolversParentTypes['DiscussionVideoCallType']> = ResolversObject<{
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DuplicatePersonGroupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DuplicatePersonGroupType'] = ResolversParentTypes['DuplicatePersonGroupType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  people?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DuplicatePersonSummaryType']>>>, ParentType, ContextType>;
  value?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DuplicatePersonSummaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DuplicatePersonSummaryType'] = ResolversParentTypes['DuplicatePersonSummaryType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber2?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DutyAttendanceSheetRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyAttendanceSheetRowType'] = ResolversParentTypes['DutyAttendanceSheetRowType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  absentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  daysOnDuty?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lateCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['DutyLocationType']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  percentage?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  presentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  shiftId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shiftName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unmarkedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type DutyLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyLocationType'] = ResolversParentTypes['DutyLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendanceGeofenceMeters?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  canDelete?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latitude?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  longitude?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DutyPlanDaysDayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyPlanDaysDayType'] = ResolversParentTypes['DutyPlanDaysDayType']> = ResolversObject<{
  date?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dayOfWeek?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locked?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  slots?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyPlanDaysSlotType']>>>, ParentType, ContextType>;
}>;

export type DutyPlanDaysKarkunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyPlanDaysKarkunType'] = ResolversParentTypes['DutyPlanDaysKarkunType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  off?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type DutyPlanDaysSlotTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyPlanDaysSlotType'] = ResolversParentTypes['DutyPlanDaysSlotType']> = ResolversObject<{
  absentKarkunIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  addedKarkunIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  addedKarkuns?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyPlanDaysKarkunType']>>>, ParentType, ContextType>;
  shiftId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shiftName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teamKarkuns?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyPlanDaysKarkunType']>>>, ParentType, ContextType>;
  teamName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DutyPlanDaysTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyPlanDaysType'] = ResolversParentTypes['DutyPlanDaysType']> = ResolversObject<{
  days?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyPlanDaysDayType']>>>, ParentType, ContextType>;
  startDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DutyPlanWeekSlotTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyPlanWeekSlotType'] = ResolversParentTypes['DutyPlanWeekSlotType']> = ResolversObject<{
  shiftId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teamId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teamName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DutyPlanWeekTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyPlanWeekType'] = ResolversParentTypes['DutyPlanWeekType']> = ResolversObject<{
  shifts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyShiftType']>>>, ParentType, ContextType>;
  slots?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyPlanWeekSlotType']>>>, ParentType, ContextType>;
}>;

export type DutyShiftTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyShiftType'] = ResolversParentTypes['DutyShiftType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canDelete?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type DutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['DutyType'] = ResolversParentTypes['DutyType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canDelete?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMehfilDuty?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  locations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyLocationType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirements?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDutyRequirementType']>>>, ParentType, ContextType>;
  shifts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyShiftType']>>>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface EmailAddressScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['EmailAddress'], any> {
  name: 'EmailAddress';
}

export type EmployeeAttendanceSheetRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmployeeAttendanceSheetRowType'] = ResolversParentTypes['EmployeeAttendanceSheetRowType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  absentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  daysOnRoster?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  employeeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lateCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  leaveDays?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  percentage?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  presentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unmarkedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type EmployeeCompetenceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmployeeCompetenceType'] = ResolversParentTypes['EmployeeCompetenceType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  achievedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competency?: Resolver<Types.Maybe<ResolversTypes['CompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isCurrent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainingSessionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type EmployeeRosterDayEmployeeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmployeeRosterDayEmployeeType'] = ResolversParentTypes['EmployeeRosterDayEmployeeType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employeeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  leave?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  off?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type EmployeeRosterDayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmployeeRosterDayType'] = ResolversParentTypes['EmployeeRosterDayType']> = ResolversObject<{
  date?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dayOfWeek?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['EmployeeRosterDayEmployeeType']>>>, ParentType, ContextType>;
  locked?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type EmployeeRosterDaysTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmployeeRosterDaysType'] = ResolversParentTypes['EmployeeRosterDaysType']> = ResolversObject<{
  days?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['EmployeeRosterDayType']>>>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type EmploymentEventTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmploymentEventType'] = ResolversParentTypes['EmploymentEventType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  exitReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type EnrolledTrustedDeviceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['EnrolledTrustedDeviceType'] = ResolversParentTypes['EnrolledTrustedDeviceType']> = ResolversObject<{
  deviceId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  deviceSecret?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type FaceRecognitionSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FaceRecognitionSettingsType'] = ResolversParentTypes['FaceRecognitionSettingsType']> = ResolversObject<{
  defaults?: Resolver<Types.Maybe<ResolversTypes['FaceRecognitionSettingsValuesType']>, ParentType, ContextType>;
  matchThreshold?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minDetectionScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minFacePixels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFacePose?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minMatchMargin?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minSharpness?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type FaceRecognitionSettingsValuesTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FaceRecognitionSettingsValuesType'] = ResolversParentTypes['FaceRecognitionSettingsValuesType']> = ResolversObject<{
  matchThreshold?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minDetectionScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minFacePixels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFacePose?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minMatchMargin?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minSharpness?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type FaceVectorResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FaceVectorResultType'] = ResolversParentTypes['FaceVectorResultType']> = ResolversObject<{
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vector?: Resolver<Types.Maybe<Array<ResolversTypes['Float']>>, ParentType, ContextType>;
}>;

export type FreeFormCityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FreeFormCityType'] = ResolversParentTypes['FreeFormCityType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locationName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type FreeFormValueTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FreeFormValueType'] = ResolversParentTypes['FreeFormValueType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrAiConversationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiConversationType'] = ResolversParentTypes['HrAiConversationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  messages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiMessageType']>>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrAiDocumentReviewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiDocumentReviewType'] = ResolversParentTypes['HrAiDocumentReviewType']> = ResolversObject<{
  review?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  warning?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrAiMessageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiMessageType'] = ResolversParentTypes['HrAiMessageType']> = ResolversObject<{
  content?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  queries?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiQueryLogType']>>>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  views?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiViewType']>>>, ParentType, ContextType>;
}>;

export type HrAiModelTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiModelType'] = ResolversParentTypes['HrAiModelType']> = ResolversObject<{
  id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  inputPricePerMillion?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outputPricePerMillion?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type HrAiModuleSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiModuleSettingsType'] = ResolversParentTypes['HrAiModuleSettingsType']> = ResolversObject<{
  assistantMaxTokens?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  assistantModel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  draftingMaxTokens?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  draftingModel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  maxConcurrentQueries?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  maxToolCallsPerTurn?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  queryRowLimit?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  queryTimeoutMs?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sopRulesMaxTokens?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sopRulesModel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrAiQueryLogTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiQueryLogType'] = ResolversParentTypes['HrAiQueryLogType']> = ResolversObject<{
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  error?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ms?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pipeline?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  resultId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrAiQueryResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiQueryResultType'] = ResolversParentTypes['HrAiQueryResultType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rows?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  truncated?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type HrAiSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiSettingsType'] = ResolversParentTypes['HrAiSettingsType']> = ResolversObject<{
  budgetWarningPercent?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  correspondence?: Resolver<Types.Maybe<ResolversTypes['AiAssistantModuleSettingsType']>, ParentType, ContextType>;
  employees?: Resolver<Types.Maybe<ResolversTypes['HrAiModuleSettingsType']>, ParentType, ContextType>;
  karkuns?: Resolver<Types.Maybe<ResolversTypes['HrAiModuleSettingsType']>, ParentType, ContextType>;
  models?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiModelType']>>>, ParentType, ContextType>;
  monthlyBudgetUsd?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  security?: Resolver<Types.Maybe<ResolversTypes['AiAssistantModuleSettingsType']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userMonthlyBudgetUsd?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type HrAiStatusTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiStatusType'] = ResolversParentTypes['HrAiStatusType']> = ResolversObject<{
  configured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  queriesConfigured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type HrAiUsageRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiUsageRowType'] = ResolversParentTypes['HrAiUsageRowType']> = ResolversObject<{
  costUsd?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  inputTokens?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outputTokens?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  requests?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrAiUsageSummaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiUsageSummaryType'] = ResolversParentTypes['HrAiUsageSummaryType']> = ResolversObject<{
  byFeature?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiUsageRowType']>>>, ParentType, ContextType>;
  byUser?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiUsageRowType']>>>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCostUsd?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalRequests?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrAiViewFieldTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiViewFieldType'] = ResolversParentTypes['HrAiViewFieldType']> = ResolversObject<{
  field?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrAiViewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAiViewType'] = ResolversParentTypes['HrAiViewType']> = ResolversObject<{
  columns?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiViewFieldType']>>>, ParentType, ContextType>;
  personIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  resultId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stats?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiViewFieldType']>>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrAppraisalTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAppraisalType'] = ResolversParentTypes['HrAppraisalType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ackMethod?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ackRecordedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employeeComments?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  improvements?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overallRating?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  periodFrom?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  periodTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ratingLabels?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  ratings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AppraisalRatingType']>>>, ParentType, ContextType>;
  recommendedCourseIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  recommendedCourses?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingCourseType']>>>, ParentType, ContextType>;
  returnReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewer?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  reviewerComments?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  strengths?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrAuditTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrAuditType'] = ResolversParentTypes['HrAuditType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditor?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  auditorPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checklistId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checklistName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  findings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AuditFindingType']>>>, ParentType, ContextType>;
  jobIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  jobs?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobType']>>>, ParentType, ContextType>;
  startedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrDocumentAcknowledgementTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrDocumentAcknowledgementType'] = ResolversParentTypes['HrDocumentAcknowledgementType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  method?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  recordedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrDocumentAudienceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrDocumentAudienceType'] = ResolversParentTypes['HrDocumentAudienceType']> = ResolversObject<{
  acknowledgement?: Resolver<Types.Maybe<ResolversTypes['HrDocumentAcknowledgementType']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrDocumentPendingCountTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrDocumentPendingCountType'] = ResolversParentTypes['HrDocumentPendingCountType']> = ResolversObject<{
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrDocumentRevisionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrDocumentRevisionType'] = ResolversParentTypes['HrDocumentRevisionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  changeSummary?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishContent?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasContent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasUrduContent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  returnReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionNo?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  supersededAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduContent?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  withdrawnAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  withdrawnBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrDocumentType'] = ResolversParentTypes['HrDocumentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  assignedJobs?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobType']>>>, ParentType, ContextType>;
  assignedPeople?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrEmployeeType']>>>, ParentType, ContextType>;
  audienceCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType>;
  currentRevisionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isReviewDue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastReviewedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastReviewedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  owner?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  ownerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewDueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewIntervalMonths?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  revisions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>>>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrEmployeeConfirmationInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrEmployeeConfirmationInfoType'] = ResolversParentTypes['HrEmployeeConfirmationInfoType']> = ResolversObject<{
  openInductionItems?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  probationAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrProbationAppraisalInfoType']>, ParentType, ContextType>;
}>;

export type HrEmployeeExitInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrEmployeeExitInfoType'] = ResolversParentTypes['HrEmployeeExitInfoType']> = ResolversObject<{
  loanOutstanding?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrEmployeeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrEmployeeType'] = ResolversParentTypes['HrEmployeeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dataSource?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employeeData?: Resolver<Types.Maybe<ResolversTypes['PersonEmployeeDataType']>, ParentType, ContextType>;
  isEmployee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isKarkun?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isVisitor?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkunData?: Resolver<Types.Maybe<ResolversTypes['PersonKarkunDataType']>, ParentType, ContextType>;
  sharedData?: Resolver<Types.Maybe<ResolversTypes['PersonSharedDataType']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrEmploymentSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrEmploymentSettingsType'] = ResolversParentTypes['HrEmploymentSettingsType']> = ResolversObject<{
  defaultProbationMonths?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrFileDownloadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrFileDownloadType'] = ResolversParentTypes['HrFileDownloadType']> = ResolversObject<{
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrFileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrFileType'] = ResolversParentTypes['HrFileType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrFileUploadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrFileUploadType'] = ResolversParentTypes['HrFileUploadType']> = ResolversObject<{
  contentType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrGroupMemberResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrGroupMember'] = ResolversParentTypes['HrGroupMember']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAiConversationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiConversationType'] = ResolversParentTypes['HrKarkunAiConversationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  messages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAiMessageType']>>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAiDocumentReviewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiDocumentReviewType'] = ResolversParentTypes['HrKarkunAiDocumentReviewType']> = ResolversObject<{
  review?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  warning?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAiMessageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiMessageType'] = ResolversParentTypes['HrKarkunAiMessageType']> = ResolversObject<{
  content?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  queries?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAiQueryLogType']>>>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  views?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAiViewType']>>>, ParentType, ContextType>;
}>;

export type HrKarkunAiQueryLogTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiQueryLogType'] = ResolversParentTypes['HrKarkunAiQueryLogType']> = ResolversObject<{
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  error?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ms?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pipeline?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  resultId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunAiQueryResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiQueryResultType'] = ResolversParentTypes['HrKarkunAiQueryResultType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rows?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  truncated?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type HrKarkunAiStatusTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiStatusType'] = ResolversParentTypes['HrKarkunAiStatusType']> = ResolversObject<{
  configured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  queriesConfigured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type HrKarkunAiViewFieldTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiViewFieldType'] = ResolversParentTypes['HrKarkunAiViewFieldType']> = ResolversObject<{
  field?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAiViewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAiViewType'] = ResolversParentTypes['HrKarkunAiViewType']> = ResolversObject<{
  columns?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAiViewFieldType']>>>, ParentType, ContextType>;
  personIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  resultId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stats?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAiViewFieldType']>>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAuditChecklistItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAuditChecklistItemType'] = ResolversParentTypes['HrKarkunAuditChecklistItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  autoCheck?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAuditChecklistTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAuditChecklistType'] = ResolversParentTypes['HrKarkunAuditChecklistType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAuditChecklistItemType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunAuditFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAuditFindingType'] = ResolversParentTypes['HrKarkunAuditFindingType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  affectedPeople?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonType']>>>, ParentType, ContextType>;
  affectedPersonIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  autoCheck?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  itemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType>;
  ncrId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunAuditTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunAuditType'] = ResolversParentTypes['HrKarkunAuditType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  auditor?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  auditorPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checklistId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checklistName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyType']>>>, ParentType, ContextType>;
  dutyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  findings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAuditFindingType']>>>, ParentType, ContextType>;
  startedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunCompetenceCellTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunCompetenceCellType'] = ResolversParentTypes['HrKarkunCompetenceCellType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyType']>>>, ParentType, ContextType>;
  dutyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  expiresOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMandatory?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isRequired?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  recordId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requiredLevel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunCompetenceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunCompetenceType'] = ResolversParentTypes['HrKarkunCompetenceType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  achievedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isCurrent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainingSessionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunCompetencyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunCompetencyType'] = ResolversParentTypes['HrKarkunCompetencyType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  validityMonths?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunDocumentAcknowledgementTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDocumentAcknowledgementType'] = ResolversParentTypes['HrKarkunDocumentAcknowledgementType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  method?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  recordedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunDocumentAssignmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDocumentAssignmentType'] = ResolversParentTypes['HrKarkunDocumentAssignmentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  targetId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  targetName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  targetType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  team?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType>;
}>;

export type HrKarkunDocumentAudienceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDocumentAudienceType'] = ResolversParentTypes['HrKarkunDocumentAudienceType']> = ResolversObject<{
  acknowledgement?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentAcknowledgementType']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunDocumentRevisionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDocumentRevisionType'] = ResolversParentTypes['HrKarkunDocumentRevisionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  changeSummary?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishContent?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasContent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasUrduContent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  returnReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionNo?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  supersededAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduContent?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  withdrawnAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  withdrawnBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDocumentType'] = ResolversParentTypes['HrKarkunDocumentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  assignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDocumentAssignmentType']>>>, ParentType, ContextType>;
  audienceCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType>;
  currentRevisionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isReviewDue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastReviewedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastReviewedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  owner?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  ownerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewDueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewIntervalMonths?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  revisions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>>>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunDutyCompetenceIssueTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDutyCompetenceIssueType'] = ResolversParentTypes['HrKarkunDutyCompetenceIssueType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  requiredLevel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunDutyCompetenceWarningTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDutyCompetenceWarningType'] = ResolversParentTypes['HrKarkunDutyCompetenceWarningType']> = ResolversObject<{
  issues?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDutyCompetenceIssueType']>>>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunDutyRequirementTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunDutyRequirementType'] = ResolversParentTypes['HrKarkunDutyRequirementType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMandatory?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requiredLevel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunFileDownloadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunFileDownloadType'] = ResolversParentTypes['HrKarkunFileDownloadType']> = ResolversObject<{
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunFileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunFileType'] = ResolversParentTypes['HrKarkunFileType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunFileUploadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunFileUploadType'] = ResolversParentTypes['HrKarkunFileUploadType']> = ResolversObject<{
  contentType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunInductionItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunInductionItemType'] = ResolversParentTypes['HrKarkunInductionItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  course?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunInductionTemplateItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunInductionTemplateItemType'] = ResolversParentTypes['HrKarkunInductionTemplateItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  course?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunInductionTemplateTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunInductionTemplateType'] = ResolversParentTypes['HrKarkunInductionTemplateType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyType']>>>, ParentType, ContextType>;
  dutyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunInductionTemplateItemType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunInductionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunInductionType'] = ResolversParentTypes['HrKarkunInductionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunInductionItemType']>>>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunNcrActionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunNcrActionType'] = ResolversParentTypes['HrKarkunNcrActionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  owner?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  ownerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunNcrTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunNcrType'] = ResolversParentTypes['HrKarkunNcrType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunNcrActionType']>>>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isRestricted?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['DutyLocationType']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncrNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overdueActionCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  raisedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rootCause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  severity?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceRefId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifications?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunNcrVerificationType']>>>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunNcrVerificationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunNcrVerificationType'] = ResolversParentTypes['HrKarkunNcrVerificationType']> = ResolversObject<{
  effective?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsAlertType'] = ResolversParentTypes['HrKarkunQmsAlertType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsAttendanceFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsAttendanceFiguresType'] = ResolversParentTypes['HrKarkunQmsAttendanceFiguresType']> = ResolversObject<{
  absent?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  absentPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  late?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  latePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  marked?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  present?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  presentPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsAttendanceWindowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsAttendanceWindowType'] = ResolversParentTypes['HrKarkunQmsAttendanceWindowType']> = ResolversObject<{
  absent?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  absentPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fromDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkunsWithoutDuty?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  karkunsWithoutDutyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  late?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  latePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  marked?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  present?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  presentPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  toDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsCapaFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsCapaFiguresType'] = ResolversParentTypes['HrKarkunQmsCapaFiguresType']> = ResolversObject<{
  awaitingClosure?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  openNcrs?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overdueActions?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsCompetenceFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsCompetenceFiguresType'] = ResolversParentTypes['HrKarkunQmsCompetenceFiguresType']> = ResolversObject<{
  coveragePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  expired?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  expiring?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  met?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  missing?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  required?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsDashboardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsDashboardType'] = ResolversParentTypes['HrKarkunQmsDashboardType']> = ResolversObject<{
  activeKarkuns?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  alerts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunQmsAlertType']>>>, ParentType, ContextType>;
  asOf?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendance?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsAttendanceWindowType']>, ParentType, ContextType>;
  capa?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsCapaFiguresType']>, ParentType, ContextType>;
  competence?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsCompetenceFiguresType']>, ParentType, ContextType>;
  documents?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsDocumentFiguresType']>, ParentType, ContextType>;
  inductions?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsInductionFiguresType']>, ParentType, ContextType>;
  perDuty?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunQmsDutyFiguresType']>>>, ParentType, ContextType>;
  training?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsTrainingFiguresType']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsDocumentFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsDocumentFiguresType'] = ResolversParentTypes['HrKarkunQmsDocumentFiguresType']> = ResolversObject<{
  acknowledged?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  acknowledgementPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  active?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  audience?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  reviewDue?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsDutyFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsDutyFiguresType'] = ResolversParentTypes['HrKarkunQmsDutyFiguresType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsAttendanceFiguresType']>, ParentType, ContextType>;
  coveragePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expired?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  expiring?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  karkuns?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  met?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  missing?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  required?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsInductionFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsInductionFiguresType'] = ResolversParentTypes['HrKarkunQmsInductionFiguresType']> = ResolversObject<{
  open?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overdue?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsSettingsType'] = ResolversParentTypes['HrKarkunQmsSettingsType']> = ResolversObject<{
  expiryWarningDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunQmsTrainingFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunQmsTrainingFiguresType'] = ResolversParentTypes['HrKarkunQmsTrainingFiguresType']> = ResolversObject<{
  karkunsTrained?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sessionsCompleted?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceAttendanceFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceAttendanceFiguresType'] = ResolversParentTypes['HrKarkunServiceAttendanceFiguresType']> = ResolversObject<{
  absent?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  daysOnDuty?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  late?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  present?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  reliabilityPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  shifts?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unmarked?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceAttendanceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceAttendanceType'] = ResolversParentTypes['HrKarkunServiceAttendanceType']> = ResolversObject<{
  allTime?: Resolver<Types.Maybe<ResolversTypes['HrKarkunServiceAttendanceFiguresType']>, ParentType, ContextType>;
  firstDutyDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastDutyDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastTwelveMonths?: Resolver<Types.Maybe<ResolversTypes['HrKarkunServiceAttendanceFiguresType']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceDocumentsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceDocumentsType'] = ResolversParentTypes['HrKarkunServiceDocumentsType']> = ResolversObject<{
  acknowledged?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  applicable?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceRecordTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceRecordType'] = ResolversParentTypes['HrKarkunServiceRecordType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['HrKarkunServiceAttendanceType']>, ParentType, ContextType>;
  currentCompetences?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  documents?: Resolver<Types.Maybe<ResolversTypes['HrKarkunServiceDocumentsType']>, ParentType, ContextType>;
  inductionsCompleted?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teams?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunServiceTeamType']>>>, ParentType, ContextType>;
  training?: Resolver<Types.Maybe<ResolversTypes['HrKarkunServiceTrainingType']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceTeamTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceTeamType'] = ResolversParentTypes['HrKarkunServiceTeamType']> = ResolversObject<{
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['DutyLocationType']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shift?: Resolver<Types.Maybe<ResolversTypes['DutyShiftType']>, ParentType, ContextType>;
  shiftId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teamId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teamName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceTrainingSessionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceTrainingSessionType'] = ResolversParentTypes['HrKarkunServiceTrainingSessionType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  scheduledOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sessionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunServiceTrainingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunServiceTrainingType'] = ResolversParentTypes['HrKarkunServiceTrainingType']> = ResolversObject<{
  sessions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunServiceTrainingSessionType']>>>, ParentType, ContextType>;
  sessionsAttended?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sessionsPassed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunSkillsMatrixRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSkillsMatrixRowType'] = ResolversParentTypes['HrKarkunSkillsMatrixRowType']> = ResolversObject<{
  cells?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetenceCellType']>>>, ParentType, ContextType>;
  duties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyType']>>>, ParentType, ContextType>;
  dutyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunSkillsMatrixTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSkillsMatrixType'] = ResolversParentTypes['HrKarkunSkillsMatrixType']> = ResolversObject<{
  competencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>>>, ParentType, ContextType>;
  rows?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunSkillsMatrixRowType']>>>, ParentType, ContextType>;
}>;

export type HrKarkunSopFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopFindingType'] = ResolversParentTypes['HrKarkunSopFindingType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dismissReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dismissedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dismissedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstFoundAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastFoundAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType>;
  ncrId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ruleId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ruleTitle?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunSopRuleCheckRunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopRuleCheckRunType'] = ResolversParentTypes['HrKarkunSopRuleCheckRunType']> = ResolversObject<{
  failed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  findings?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rules?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunSopRuleExtractionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopRuleExtractionType'] = ResolversParentTypes['HrKarkunSopRuleExtractionType']> = ResolversObject<{
  proposals?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunSopRuleProposalType']>>>, ParentType, ContextType>;
  warning?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunSopRuleParamsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopRuleParamsType'] = ResolversParentTypes['HrKarkunSopRuleParamsType']> = ResolversObject<{
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  days?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  months?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  severity?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunSopRuleProposalTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopRuleProposalType'] = ResolversParentTypes['HrKarkunSopRuleProposalType']> = ResolversObject<{
  checkType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  clause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  error?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  kind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  params?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleParamsType']>, ParentType, ContextType>;
  pipeline?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  testCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunSopRuleTestTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopRuleTestType'] = ResolversParentTypes['HrKarkunSopRuleTestType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sample?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type HrKarkunSopRuleTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunSopRuleType'] = ResolversParentTypes['HrKarkunSopRuleType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checkType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  clause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromAi?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  kind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastError?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastFindingCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  lastRunAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  needsReview?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  openFindingCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  params?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleParamsType']>, ParentType, ContextType>;
  pipeline?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  retiredAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  retiredBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunTrainingAttendeeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunTrainingAttendeeType'] = ResolversParentTypes['HrKarkunTrainingAttendeeType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  score?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type HrKarkunTrainingCourseCompetencyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunTrainingCourseCompetencyType'] = ResolversParentTypes['HrKarkunTrainingCourseCompetencyType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunTrainingCourseTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunTrainingCourseType'] = ResolversParentTypes['HrKarkunTrainingCourseType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseCompetencyType']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deliveryType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  durationHours?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrKarkunTrainingNeedPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunTrainingNeedPersonType'] = ResolversParentTypes['HrKarkunTrainingNeedPersonType']> = ResolversObject<{
  competencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>>>, ParentType, ContextType>;
  competencyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrKarkunTrainingNeedTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunTrainingNeedType'] = ResolversParentTypes['HrKarkunTrainingNeedType']> = ResolversObject<{
  course?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  people?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingNeedPersonType']>>>, ParentType, ContextType>;
}>;

export type HrKarkunTrainingSessionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrKarkunTrainingSessionType'] = ResolversParentTypes['HrKarkunTrainingSessionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendeeCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  attendees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingAttendeeType']>>>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  course?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endsOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  scheduledOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainer?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  trainerName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  venue?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrLoanTransactionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrLoanTransactionType'] = ResolversParentTypes['HrLoanTransactionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  date?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  loanId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  salaryId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  writeOffId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrLoanTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrLoanType'] = ResolversParentTypes['HrLoanType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disbursedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disbursedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  installmentAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isLegacy?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  loanType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outstanding?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  settledOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startMonth?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  transactions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrLoanTransactionType']>>>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  writeOffs?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>>>, ParentType, ContextType>;
  writtenOffAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  writtenOffBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrLoanWriteOffTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrLoanWriteOffType'] = ResolversParentTypes['HrLoanWriteOffType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  loan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType>;
  loanId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrPayChangeResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPayChangeResultType'] = ResolversParentTypes['HrPayChangeResultType']> = ResolversObject<{
  employee?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  skippedApprovedMonths?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type HrPermissionAssignmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPermissionAssignment'] = ResolversParentTypes['HrPermissionAssignment']> = ResolversObject<{
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrPermissionCommitteeHolder']>>>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrPermissionGroupHolder']>>>, ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrPermissionHolder']>>>, ParentType, ContextType>;
}>;

export type HrPermissionCommitteeHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPermissionCommitteeHolder'] = ResolversParentTypes['HrPermissionCommitteeHolder']> = ResolversObject<{
  committeeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type HrPermissionGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPermissionGroup'] = ResolversParentTypes['HrPermissionGroup']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrPermissionAssignment']>>>, ParentType, ContextType>;
}>;

export type HrPermissionGroupHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPermissionGroupHolder'] = ResolversParentTypes['HrPermissionGroupHolder']> = ResolversObject<{
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type HrPermissionHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPermissionHolder'] = ResolversParentTypes['HrPermissionHolder']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrPersonLoanSummaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrPersonLoanSummaryType'] = ResolversParentTypes['HrPersonLoanSummaryType']> = ResolversObject<{
  activeLoans?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  outstanding?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrProbationAppraisalInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrProbationAppraisalInfoType'] = ResolversParentTypes['HrProbationAppraisalInfoType']> = ResolversObject<{
  overallRating?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  periodFrom?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  periodTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ratingLabel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrQmsSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrQmsSettingsType'] = ResolversParentTypes['HrQmsSettingsType']> = ResolversObject<{
  expiryWarningDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  trainingEffectivenessDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrSopFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopFindingType'] = ResolversParentTypes['HrSopFindingType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dismissReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dismissedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dismissedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstFoundAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastFoundAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType>;
  ncrId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ruleId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ruleTitle?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrSopRuleCheckRunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopRuleCheckRunType'] = ResolversParentTypes['HrSopRuleCheckRunType']> = ResolversObject<{
  failed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  findings?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rules?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrSopRuleExtractionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopRuleExtractionType'] = ResolversParentTypes['HrSopRuleExtractionType']> = ResolversObject<{
  proposals?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrSopRuleProposalType']>>>, ParentType, ContextType>;
  warning?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrSopRuleParamsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopRuleParamsType'] = ResolversParentTypes['HrSopRuleParamsType']> = ResolversObject<{
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  days?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  months?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  severity?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  withinDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrSopRuleProposalTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopRuleProposalType'] = ResolversParentTypes['HrSopRuleProposalType']> = ResolversObject<{
  checkType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  clause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  error?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  kind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  params?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleParamsType']>, ParentType, ContextType>;
  pipeline?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  testCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type HrSopRuleTestTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopRuleTestType'] = ResolversParentTypes['HrSopRuleTestType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sample?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type HrSopRuleTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrSopRuleType'] = ResolversParentTypes['HrSopRuleType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checkType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  clause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromAi?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  kind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastError?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastFindingCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  lastRunAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  needsReview?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  openFindingCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  params?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleParamsType']>, ParentType, ContextType>;
  pipeline?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  retiredAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  retiredBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type HrUserGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['HrUserGroup'] = ResolversParentTypes['HrUserGroup']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrGroupMember']>>>, ParentType, ContextType>;
}>;

export type IdCardReadResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['IdCardReadResultType'] = ResolversParentTypes['IdCardReadResultType']> = ResolversObject<{
  dateOfBirth?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateOfExpiry?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateOfIssue?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fatherName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  gender?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  husbandName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  identityNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  textLines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type InductionItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['InductionItemType'] = ResolversParentTypes['InductionItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  course?: Resolver<Types.Maybe<ResolversTypes['TrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type InductionTemplateItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['InductionTemplateItemType'] = ResolversParentTypes['InductionTemplateItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  course?: Resolver<Types.Maybe<ResolversTypes['TrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type InductionTemplateTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['InductionTemplateType'] = ResolversParentTypes['InductionTemplateType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['InductionTemplateItemType']>>>, ParentType, ContextType>;
  jobIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  jobs?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type InductionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['InductionType'] = ResolversParentTypes['InductionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['InductionItemType']>>>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type IssuanceFormResolvers<ContextType = any, ParentType extends ResolversParentTypes['IssuanceForm'] = ResolversParentTypes['IssuanceForm']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attachmentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  attachments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['Attachment']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  handedOverTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issuedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issuedTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ItemWithQuantity']>>>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refIssuedBy?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  refIssuedTo?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  refLocation?: Resolver<Types.Maybe<ResolversTypes['Location']>, ParentType, ContextType>;
  refPhysicalStore?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ItemCategoryResolvers<ContextType = any, ParentType extends ResolversParentTypes['ItemCategory'] = ResolversParentTypes['ItemCategory']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stockItemCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ItemWithQuantityResolvers<ContextType = any, ParentType extends ResolversParentTypes['ItemWithQuantity'] = ResolversParentTypes['ItemWithQuantity']> = ResolversObject<{
  isInflow?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  refStockItem?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType>;
  stockItemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ItemWithQuantityAndPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['ItemWithQuantityAndPrice'] = ResolversParentTypes['ItemWithQuantityAndPrice']> = ResolversObject<{
  isInflow?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  price?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  refStockItem?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType>;
  stockItemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export interface JsonObjectScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSONObject'], any> {
  name: 'JSONObject';
}

export type JobDefinitionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['JobDefinitionType'] = ResolversParentTypes['JobDefinitionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  defaultSchedule?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  enabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  schedule?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
}>;

export type JobLogEntryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['JobLogEntryType'] = ResolversParentTypes['JobLogEntryType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duration?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  error?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  failCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  retryAttempt?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  retryDelay?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  timestamp?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
}>;

export type JobRequirementTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['JobRequirementType'] = ResolversParentTypes['JobRequirementType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['CompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMandatory?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requiredLevel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type JobTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['JobType'] = ResolversParentTypes['JobType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirements?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobRequirementType']>>>, ParentType, ContextType>;
  responsibilities?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type LeaveAdjustmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['LeaveAdjustmentType'] = ResolversParentTypes['LeaveAdjustmentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  days?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  leaveType?: Resolver<Types.Maybe<ResolversTypes['LeaveTypeType']>, ParentType, ContextType>;
  leaveTypeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  year?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type LeaveBalanceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['LeaveBalanceType'] = ResolversParentTypes['LeaveBalanceType']> = ResolversObject<{
  adjustments?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  carriedForward?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  entitlement?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isPaid?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  leaveTypeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  leaveTypeName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pending?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  remaining?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  used?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  year?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type LeaveRequestTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['LeaveRequestType'] = ResolversParentTypes['LeaveRequestType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  balanceWarning?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  confirmationRemarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  confirmedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  confirmedWith?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  confirmedWithPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  days?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fromDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  halfDay?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  leaveType?: Resolver<Types.Maybe<ResolversTypes['LeaveTypeType']>, ParentType, ContextType>;
  leaveTypeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  toDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type LeaveTypeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['LeaveTypeType'] = ResolversParentTypes['LeaveTypeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  allowCarryForward?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  annualEntitlementDays?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isPaid?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  maxCarryForwardDays?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type LocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Location'] = ResolversParentTypes['Location']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isInUse?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refParent?: Resolver<Types.Maybe<ResolversTypes['Location']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationGroupMemberResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationGroupMember'] = ResolversParentTypes['MehfilCoordinationGroupMember']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationLocationCommitteeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationLocationCommitteeType'] = ResolversParentTypes['MehfilCoordinationLocationCommitteeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  color?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guestCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  memberCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  observerCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationLocationType'] = ResolversParentTypes['MehfilCoordinationLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  allParentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationLocationCommitteeType']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mehfilDetails?: Resolver<Types.Maybe<ResolversTypes['OrgLocationMehfilDetailsType']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationPermissionAssignmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationPermissionAssignment'] = ResolversParentTypes['MehfilCoordinationPermissionAssignment']> = ResolversObject<{
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationPermissionCommitteeHolder']>>>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationPermissionGroupHolder']>>>, ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationPermissionHolder']>>>, ParentType, ContextType>;
}>;

export type MehfilCoordinationPermissionCommitteeHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationPermissionCommitteeHolder'] = ResolversParentTypes['MehfilCoordinationPermissionCommitteeHolder']> = ResolversObject<{
  committeeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MehfilCoordinationPermissionGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationPermissionGroup'] = ResolversParentTypes['MehfilCoordinationPermissionGroup']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationPermissionAssignment']>>>, ParentType, ContextType>;
}>;

export type MehfilCoordinationPermissionGroupHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationPermissionGroupHolder'] = ResolversParentTypes['MehfilCoordinationPermissionGroupHolder']> = ResolversObject<{
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MehfilCoordinationPermissionHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationPermissionHolder'] = ResolversParentTypes['MehfilCoordinationPermissionHolder']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationTeamMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationTeamMemberType'] = ResolversParentTypes['MehfilCoordinationTeamMemberType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationUserGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationUserGroup'] = ResolversParentTypes['MehfilCoordinationUserGroup']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationGroupMember']>>>, ParentType, ContextType>;
}>;

export type MehfilCoordinationVisitActionItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationVisitActionItemType'] = ResolversParentTypes['MehfilCoordinationVisitActionItemType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  assignee?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  assigneeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOverdue?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitPlaceType']>, ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visit?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType>;
  visitId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  visitLocationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MehfilCoordinationVisitLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationVisitLocationType'] = ResolversParentTypes['MehfilCoordinationVisitLocationType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitPlaceType']>, ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notesUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notesUpdatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  othersMet?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  people?: Resolver<Array<ResolversTypes['MehfilCoordinationVisitPersonType']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  skipReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  visitDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  visitId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  visitTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationVisitPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationVisitPersonType'] = ResolversParentTypes['MehfilCoordinationVisitPersonType']> = ResolversObject<{
  met?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MehfilCoordinationVisitPlaceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationVisitPlaceType'] = ResolversParentTypes['MehfilCoordinationVisitPlaceType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cityName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilCoordinationVisitTravellerTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationVisitTravellerType'] = ResolversParentTypes['MehfilCoordinationVisitTravellerType']> = ResolversObject<{
  isLead?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MehfilCoordinationVisitTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilCoordinationVisitType'] = ResolversParentTypes['MehfilCoordinationVisitType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  actionItems?: Resolver<Array<ResolversTypes['MehfilCoordinationVisitActionItemType']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locations?: Resolver<Array<ResolversTypes['MehfilCoordinationVisitLocationType']>, ParentType, ContextType>;
  openActionItemCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  phase?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelArrangements?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  travellers?: Resolver<Array<ResolversTypes['MehfilCoordinationVisitTravellerType']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type MehfilDetailsAccessTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilDetailsAccessType'] = ResolversParentTypes['MehfilDetailsAccessType']> = ResolversObject<{
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilDutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilDutyType'] = ResolversParentTypes['MehfilDutyType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilLocationKarkunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilLocationKarkunType'] = ResolversParentTypes['MehfilLocationKarkunType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber2?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MehfilPermissionsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MehfilPermissionsType'] = ResolversParentTypes['MehfilPermissionsType']> = ResolversObject<{
  groups?: Resolver<Array<Types.Maybe<ResolversTypes['MpGroupType']>>, ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MpGroupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MpGroupType'] = ResolversParentTypes['MpGroupType']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Array<Types.Maybe<ResolversTypes['MpPermissionType']>>, ParentType, ContextType>;
}>;

export type MpPermissionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MpPermissionType'] = ResolversParentTypes['MpPermissionType']> = ResolversObject<{
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Array<Types.Maybe<ResolversTypes['MpUserType']>>, ParentType, ContextType>;
}>;

export type MpUserTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MpUserType'] = ResolversParentTypes['MpUserType']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  abortHrFileUpload?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAbortHrFileUploadArgs, 'uploadId'>>;
  abortHrKarkunFileUpload?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAbortHrKarkunFileUploadArgs, 'uploadId'>>;
  abortPurchasingAttachmentUpload?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAbortPurchasingAttachmentUploadArgs, 'uploadId'>>;
  abortSecurityFileUpload?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAbortSecurityFileUploadArgs, 'uploadId'>>;
  acknowledgeMyAppraisal?: Resolver<Types.Maybe<ResolversTypes['MyAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationAcknowledgeMyAppraisalArgs, '_id'>>;
  acknowledgeMyHrDocument?: Resolver<Types.Maybe<ResolversTypes['MyHrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationAcknowledgeMyHrDocumentArgs, 'documentId'>>;
  activateCorrespondenceQuestionnaireDraft?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceQuestionnaireType']>, ParentType, ContextType, RequireFields<Types.MutationActivateCorrespondenceQuestionnaireDraftArgs, '_id' | 'revision'>>;
  addAdminHrEmployeesBaseData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminHrEmployeesBaseDataArgs, 'input'>>;
  addAdminHrEmployeesTransactionalData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminHrEmployeesTransactionalDataArgs, 'input'>>;
  addAdminHrKarkunsBaseData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminHrKarkunsBaseDataArgs, 'input'>>;
  addAdminHrKarkunsTransactionalData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminHrKarkunsTransactionalDataArgs, 'input'>>;
  addAdminPurchasingBaseData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminPurchasingBaseDataArgs, 'input'>>;
  addAdminPurchasingTransactionalData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminPurchasingTransactionalDataArgs, 'input'>>;
  addAdminStoresBaseData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminStoresBaseDataArgs, 'input'>>;
  addAdminStoresTransactionalData?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataResult']>, ParentType, ContextType, RequireFields<Types.MutationAddAdminStoresTransactionalDataArgs, 'input'>>;
  addBonusLine?: Resolver<Types.Maybe<ResolversTypes['BonusLineType']>, ParentType, ContextType, RequireFields<Types.MutationAddBonusLineArgs, 'personId' | 'runId'>>;
  addCommitteeMember?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationAddCommitteeMemberArgs, 'committeeId' | 'karkunId'>>;
  addCorrespondenceCallNote?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondenceCallNoteArgs, 'conversationId' | 'personReportingId'>>;
  addCorrespondenceGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondenceGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addCorrespondenceLetterNote?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondenceLetterNoteArgs, 'conversationId'>>;
  addCorrespondenceNotes?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondenceNotesArgs, 'conversationId'>>;
  addCorrespondencePermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondencePermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  addCorrespondencePermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondencePermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  addCorrespondencePermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondencePermissionUserArgs, 'karkunId' | 'permissionKey'>>;
  addCorrespondenceResponse?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddCorrespondenceResponseArgs, 'conversationId' | 'version'>>;
  addHrEmployeeAttachment?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationAddHrEmployeeAttachmentArgs, '_id' | 'attachmentId'>>;
  addHrEmployeesGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrEmployeesGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addHrEmployeesPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrEmployeesPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  addHrEmployeesPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrEmployeesPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  addHrEmployeesPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrEmployeesPermissionUserArgs, 'karkunId' | 'permissionKey'>>;
  addHrKarkunAttachment?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunAttachmentArgs, '_id' | 'attachmentId'>>;
  addHrKarkunNcrAction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunNcrActionArgs, 'description' | 'dueDate' | 'ncrId'>>;
  addHrKarkunTrainingAttendees?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunTrainingAttendeesArgs, '_id' | 'personIds'>>;
  addHrKarkunsGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunsGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addHrKarkunsPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunsPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  addHrKarkunsPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunsPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  addHrKarkunsPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddHrKarkunsPermissionUserArgs, 'karkunId' | 'permissionKey'>>;
  addIssuanceFormAttachment?: Resolver<Types.Maybe<ResolversTypes['IssuanceForm']>, ParentType, ContextType, RequireFields<Types.MutationAddIssuanceFormAttachmentArgs, '_id' | 'attachmentId' | 'physicalStoreId'>>;
  addMehfilCoordinationGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddMehfilCoordinationGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addMehfilCoordinationPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddMehfilCoordinationPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  addMehfilCoordinationPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddMehfilCoordinationPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  addMehfilCoordinationPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddMehfilCoordinationPermissionUserArgs, 'karkunId' | 'permissionKey'>>;
  addMehfilCoordinationTeamMember?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationTeamMemberType']>, ParentType, ContextType, RequireFields<Types.MutationAddMehfilCoordinationTeamMemberArgs, 'personId'>>;
  addMehfilCoordinationVisitLocation?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitLocationType']>, ParentType, ContextType, RequireFields<Types.MutationAddMehfilCoordinationVisitLocationArgs, 'values' | 'visitId'>>;
  addNcrAction?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationAddNcrActionArgs, 'description' | 'dueDate' | 'ncrId'>>;
  addOrgLocationFeatureUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddOrgLocationFeatureUserArgs, 'featureKey' | 'karkunId' | 'locationId' | 'permissionKey'>>;
  addOrgLocationObserver?: Resolver<Types.Maybe<ResolversTypes['OrgLocationType']>, ParentType, ContextType, RequireFields<Types.MutationAddOrgLocationObserverArgs, 'karkunId' | 'locationId'>>;
  addPhysicalStoreAccessGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddPhysicalStoreAccessGroupArgs, 'groupId' | 'permission' | 'physicalStoreId'>>;
  addPhysicalStoreAccessUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddPhysicalStoreAccessUserArgs, 'karkunId' | 'permission' | 'physicalStoreId'>>;
  addPurchaseFormAttachment?: Resolver<Types.Maybe<ResolversTypes['PurchaseForm']>, ParentType, ContextType, RequireFields<Types.MutationAddPurchaseFormAttachmentArgs, '_id' | 'attachmentId' | 'physicalStoreId'>>;
  addPurchasingGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddPurchasingGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addPurchasingPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddPurchasingPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  addPurchasingPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddPurchasingPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  addPurchasingPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddPurchasingPermissionUserArgs, 'karkunId' | 'permissionKey'>>;
  addSecurityEventKarkun?: Resolver<Types.Maybe<ResolversTypes['SecurityEventKarkunType']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityEventKarkunArgs, 'dutyId' | 'eventId' | 'karkunId'>>;
  addSecurityGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addSecurityIncidentAction?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityIncidentActionArgs, 'description' | 'dueDate' | 'incidentId' | 'type'>>;
  addSecurityIncidentPerson?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityIncidentPersonArgs, 'incidentId' | 'role'>>;
  addSecurityIncidentTimelineEntry?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityIncidentTimelineEntryArgs, 'incidentId' | 'text'>>;
  addSecurityPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  addSecurityPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  addSecurityPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityPermissionUserArgs, 'karkunId' | 'permissionKey'>>;
  addSecurityServerProfileImage?: Resolver<Types.Maybe<ResolversTypes['SecurityServerProfileType']>, ParentType, ContextType, RequireFields<Types.MutationAddSecurityServerProfileImageArgs, 'imageData' | 'profileId'>>;
  addStoreUserGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationAddStoreUserGroupMemberArgs, 'groupId' | 'karkunId'>>;
  addTeamCoordinator?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationAddTeamCoordinatorArgs, 'karkunId' | 'teamId'>>;
  addTeamMember?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationAddTeamMemberArgs, 'daysOfWeek' | 'karkunId' | 'teamId'>>;
  addTrainingAttendees?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationAddTrainingAttendeesArgs, '_id' | 'personIds'>>;
  addWorkspaceMonitoringProfilePhoto?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMonitoringProfileType']>, ParentType, ContextType, RequireFields<Types.MutationAddWorkspaceMonitoringProfilePhotoArgs, 'committeeId' | 'imageData' | 'profileId'>>;
  applyForMyLeave?: Resolver<Types.Maybe<ResolversTypes['MyLeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationApplyForMyLeaveArgs, 'fromDate' | 'leaveTypeId' | 'reason' | 'toDate'>>;
  approveBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationApproveBonusRunArgs, '_id'>>;
  approveHrDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationApproveHrDocumentRevisionArgs, '_id'>>;
  approveHrKarkunDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationApproveHrKarkunDocumentRevisionArgs, '_id'>>;
  approveHrKarkunSopRule?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationApproveHrKarkunSopRuleArgs, '_id' | 'version'>>;
  approveHrLoan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationApproveHrLoanArgs, '_id'>>;
  approveHrLoanWriteOff?: Resolver<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>, ParentType, ContextType, RequireFields<Types.MutationApproveHrLoanWriteOffArgs, '_id'>>;
  approveHrSopRule?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationApproveHrSopRuleArgs, '_id' | 'version'>>;
  approveIssuanceForms?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['IssuanceForm']>>>, ParentType, ContextType, RequireFields<Types.MutationApproveIssuanceFormsArgs, '_ids' | 'physicalStoreId'>>;
  approveLeaveRequest?: Resolver<Types.Maybe<ResolversTypes['LeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationApproveLeaveRequestArgs, '_id'>>;
  approvePurchaseForms?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchaseForm']>>>, ParentType, ContextType, RequireFields<Types.MutationApprovePurchaseFormsArgs, '_ids' | 'physicalStoreId'>>;
  approvePurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationApprovePurchasingOrderArgs, '_id'>>;
  approvePurchasingPettyCashReplenishment?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashReplenishment']>, ParentType, ContextType, RequireFields<Types.MutationApprovePurchasingPettyCashReplenishmentArgs, '_id'>>;
  approvePurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.MutationApprovePurchasingPettyCashVoucherArgs, '_id'>>;
  approvePurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationApprovePurchasingRequisitionArgs, '_id'>>;
  approveStockAdjustments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StockAdjustment']>>>, ParentType, ContextType, RequireFields<Types.MutationApproveStockAdjustmentsArgs, '_ids' | 'physicalStoreId'>>;
  cancelAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationCancelAppraisalArgs, '_id'>>;
  cancelBaggageCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationCancelBaggageCardArgs, '_id'>>;
  cancelBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationCancelBonusRunArgs, '_id'>>;
  cancelCorrespondencePeghamToken?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationCancelCorrespondencePeghamTokenArgs, '_id'>>;
  cancelHrAudit?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrAuditArgs, '_id'>>;
  cancelHrKarkunAudit?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrKarkunAuditArgs, '_id'>>;
  cancelHrKarkunInduction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrKarkunInductionArgs, '_id'>>;
  cancelHrKarkunNcr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrKarkunNcrArgs, '_id'>>;
  cancelHrKarkunTrainingSession?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrKarkunTrainingSessionArgs, '_id'>>;
  cancelHrLoan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrLoanArgs, '_id'>>;
  cancelHrLoanWriteOff?: Resolver<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>, ParentType, ContextType, RequireFields<Types.MutationCancelHrLoanWriteOffArgs, '_id'>>;
  cancelLeaveRequest?: Resolver<Types.Maybe<ResolversTypes['LeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationCancelLeaveRequestArgs, '_id'>>;
  cancelMehfilCoordinationVisit?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType, RequireFields<Types.MutationCancelMehfilCoordinationVisitArgs, '_id' | 'reason'>>;
  cancelNcr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationCancelNcrArgs, '_id'>>;
  cancelParkingCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationCancelParkingCardArgs, '_id'>>;
  cancelPurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationCancelPurchasingOrderArgs, '_id'>>;
  cancelPurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationCancelPurchasingRequisitionArgs, '_id'>>;
  cancelSecurityIncident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationCancelSecurityIncidentArgs, '_id'>>;
  cancelSecurityInspection?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.MutationCancelSecurityInspectionArgs, '_id' | 'reason'>>;
  cancelStoreRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationCancelStoreRequisitionArgs, '_id' | 'physicalStoreId'>>;
  cancelTrainingSession?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationCancelTrainingSessionArgs, '_id'>>;
  cancelVisitorStay?: Resolver<Types.Maybe<ResolversTypes['VisitorStayType']>, ParentType, ContextType, RequireFields<Types.MutationCancelVisitorStayArgs, '_id'>>;
  changeCorrespondenceResponse?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationChangeCorrespondenceResponseArgs, 'conversationId' | 'version'>>;
  changeEmployeeJob?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationChangeEmployeeJobArgs, 'effectiveDate' | 'jobId' | 'personId'>>;
  changeEmployeePay?: Resolver<Types.Maybe<ResolversTypes['HrPayChangeResultType']>, ParentType, ContextType, RequireFields<Types.MutationChangeEmployeePayArgs, 'effectiveMonth' | 'personId' | 'salary'>>;
  checkHrKarkunSopRules?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleCheckRunType']>, ParentType, ContextType, Partial<Types.MutationCheckHrKarkunSopRulesArgs>>;
  checkHrSopRules?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleCheckRunType']>, ParentType, ContextType, Partial<Types.MutationCheckHrSopRulesArgs>>;
  clearJobDefinitionSchedule?: Resolver<Types.Maybe<ResolversTypes['JobDefinitionType']>, ParentType, ContextType, RequireFields<Types.MutationClearJobDefinitionScheduleArgs, '_id'>>;
  clearLoginBlocks?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationClearLoginBlocksArgs, 'userId'>>;
  closeAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationCloseAppraisalArgs, '_id'>>;
  closeCorrespondenceConversation?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationCloseCorrespondenceConversationArgs, 'conversationId' | 'version'>>;
  closeCorrespondencePeghamToken?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationCloseCorrespondencePeghamTokenArgs, '_id'>>;
  closeDisciplinaryAction?: Resolver<Types.Maybe<ResolversTypes['DisciplinaryActionType']>, ParentType, ContextType, RequireFields<Types.MutationCloseDisciplinaryActionArgs, '_id' | 'outcome'>>;
  closeHrKarkunNcr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationCloseHrKarkunNcrArgs, '_id'>>;
  closeNcr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationCloseNcrArgs, '_id'>>;
  closePurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationClosePurchasingOrderArgs, '_id'>>;
  closePurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationClosePurchasingRequisitionArgs, '_id'>>;
  closeSecurityIncident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationCloseSecurityIncidentArgs, '_id'>>;
  closeSecurityIncidentWithoutAction?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationCloseSecurityIncidentWithoutActionArgs, '_id' | 'reason'>>;
  closeSecurityRisk?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType, RequireFields<Types.MutationCloseSecurityRiskArgs, '_id' | 'reason' | 'version'>>;
  completeCorrespondenceFollowUp?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationCompleteCorrespondenceFollowUpArgs, 'conversationId' | 'version'>>;
  completeHrAudit?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrAuditArgs, '_id'>>;
  completeHrFileUpload?: Resolver<Types.Maybe<ResolversTypes['HrFileType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrFileUploadArgs, 'uploadId'>>;
  completeHrKarkunAudit?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrKarkunAuditArgs, '_id'>>;
  completeHrKarkunFileUpload?: Resolver<Types.Maybe<ResolversTypes['HrKarkunFileType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrKarkunFileUploadArgs, 'uploadId'>>;
  completeHrKarkunInductionItem?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrKarkunInductionItemArgs, '_id' | 'itemId' | 'version'>>;
  completeHrKarkunNcrAction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrKarkunNcrActionArgs, 'actionId' | 'ncrId'>>;
  completeHrKarkunTrainingSession?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteHrKarkunTrainingSessionArgs, '_id' | 'results' | 'version'>>;
  completeInductionItem?: Resolver<Types.Maybe<ResolversTypes['InductionType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteInductionItemArgs, '_id' | 'itemId'>>;
  completeMehfilCoordinationVisit?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteMehfilCoordinationVisitArgs, '_id'>>;
  completeNcrAction?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteNcrActionArgs, 'actionId' | 'ncrId'>>;
  completePurchasingAttachmentUpload?: Resolver<Types.Maybe<ResolversTypes['PurchasingAttachment']>, ParentType, ContextType, RequireFields<Types.MutationCompletePurchasingAttachmentUploadArgs, 'uploadId'>>;
  completeSecurityFileUpload?: Resolver<Types.Maybe<ResolversTypes['SecurityFileType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteSecurityFileUploadArgs, 'uploadId'>>;
  completeSecurityIncidentAction?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteSecurityIncidentActionArgs, 'actionId' | 'incidentId'>>;
  completeSecurityInspection?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteSecurityInspectionArgs, '_id'>>;
  completeTrainingSession?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationCompleteTrainingSessionArgs, '_id' | 'results' | 'version'>>;
  confirmEmployee?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationConfirmEmployeeArgs, 'confirmationDate' | 'personId'>>;
  copySecurityEventRisks?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationCopySecurityEventRisksArgs, 'fromEventId' | 'toEventId'>>;
  createAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationCreateAppraisalArgs, 'periodFrom' | 'periodTo' | 'personId' | 'templateId'>>;
  createAppraisalTemplate?: Resolver<Types.Maybe<ResolversTypes['AppraisalTemplateType']>, ParentType, ContextType, RequireFields<Types.MutationCreateAppraisalTemplateArgs, 'criteria' | 'isActive' | 'name' | 'type'>>;
  createAuditChecklist?: Resolver<Types.Maybe<ResolversTypes['AuditChecklistType']>, ParentType, ContextType, RequireFields<Types.MutationCreateAuditChecklistArgs, 'isActive' | 'items' | 'name'>>;
  createBenefitType?: Resolver<Types.Maybe<ResolversTypes['BenefitTypeType']>, ParentType, ContextType, RequireFields<Types.MutationCreateBenefitTypeArgs, 'isActive' | 'name' | 'payment'>>;
  createBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationCreateBonusRunArgs, 'bonusTypeId' | 'month' | 'name' | 'paymentMode'>>;
  createBonusType?: Resolver<Types.Maybe<ResolversTypes['BonusTypeType']>, ParentType, ContextType, RequireFields<Types.MutationCreateBonusTypeArgs, 'defaultBasis' | 'defaultValue' | 'isActive' | 'name'>>;
  createCity?: Resolver<Types.Maybe<ResolversTypes['CityType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCityArgs, 'country' | 'name'>>;
  createCityMehfil?: Resolver<Types.Maybe<ResolversTypes['CityMehfilType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCityMehfilArgs, 'cityId' | 'name'>>;
  createCommittee?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCommitteeArgs, 'locationId' | 'name'>>;
  createCompetency?: Resolver<Types.Maybe<ResolversTypes['CompetencyType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCompetencyArgs, 'category' | 'isActive' | 'name'>>;
  createCorrespondenceConversationFromLetter?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceConversationType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCorrespondenceConversationFromLetterArgs, 'personId'>>;
  createCorrespondenceIssueCategory?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceIssueCategoryType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCorrespondenceIssueCategoryArgs, 'isActive' | 'name'>>;
  createCorrespondenceLibraryResponse?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceLibraryResponseType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCorrespondenceLibraryResponseArgs, 'isActive' | 'name'>>;
  createCorrespondencePerson?: Resolver<Types.Maybe<ResolversTypes['CorrespondencePersonType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCorrespondencePersonArgs, 'name'>>;
  createCorrespondenceQuestionnaire?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceQuestionnaireType']>, ParentType, ContextType, RequireFields<Types.MutationCreateCorrespondenceQuestionnaireArgs, 'isActive' | 'name' | 'type'>>;
  createCorrespondenceUserGroup?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreateCorrespondenceUserGroupArgs, 'name'>>;
  createDisciplinaryAction?: Resolver<Types.Maybe<ResolversTypes['DisciplinaryActionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateDisciplinaryActionArgs, 'personId' | 'reason' | 'type'>>;
  createDuty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType, RequireFields<Types.MutationCreateDutyArgs, 'isMehfilDuty' | 'name'>>;
  createDutyLocation?: Resolver<Types.Maybe<ResolversTypes['DutyLocationType']>, ParentType, ContextType, RequireFields<Types.MutationCreateDutyLocationArgs, 'dutyId' | 'name'>>;
  createDutyShift?: Resolver<Types.Maybe<ResolversTypes['DutyShiftType']>, ParentType, ContextType, RequireFields<Types.MutationCreateDutyShiftArgs, 'dutyId' | 'name'>>;
  createHrAudit?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrAuditArgs, 'auditDate' | 'checklistId' | 'title'>>;
  createHrDocument?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrDocumentArgs, 'category' | 'documentNo' | 'reviewIntervalMonths' | 'title'>>;
  createHrDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrDocumentRevisionArgs, 'documentId'>>;
  createHrEmployeesUserGroup?: Resolver<Types.Maybe<ResolversTypes['HrUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrEmployeesUserGroupArgs, 'name'>>;
  createHrFileUpload?: Resolver<Types.Maybe<ResolversTypes['HrFileUploadType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrFileUploadArgs, 'fileName' | 'mimeType' | 'ownerId' | 'ownerType' | 'size'>>;
  createHrKarkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunArgs, 'name'>>;
  createHrKarkunAudit?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunAuditArgs, 'auditDate' | 'checklistId' | 'title'>>;
  createHrKarkunAuditChecklist?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditChecklistType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunAuditChecklistArgs, 'isActive' | 'items' | 'name'>>;
  createHrKarkunCompetency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunCompetencyArgs, 'category' | 'isActive' | 'name'>>;
  createHrKarkunDocument?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunDocumentArgs, 'category' | 'documentNo' | 'reviewIntervalMonths' | 'title'>>;
  createHrKarkunDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunDocumentRevisionArgs, 'documentId'>>;
  createHrKarkunFileUpload?: Resolver<Types.Maybe<ResolversTypes['HrKarkunFileUploadType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunFileUploadArgs, 'fileName' | 'mimeType' | 'ownerId' | 'ownerType' | 'size'>>;
  createHrKarkunInductionTemplate?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionTemplateType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunInductionTemplateArgs, 'isActive' | 'items' | 'name'>>;
  createHrKarkunNcr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunNcrArgs, 'description' | 'severity' | 'source' | 'title'>>;
  createHrKarkunSopRules?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>>>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunSopRulesArgs, 'documentId' | 'rules'>>;
  createHrKarkunTrainingCourse?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunTrainingCourseArgs, 'competencies' | 'deliveryType' | 'isActive' | 'title'>>;
  createHrKarkunTrainingSession?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunTrainingSessionArgs, 'courseId' | 'scheduledOn'>>;
  createHrKarkunsUserGroup?: Resolver<Types.Maybe<ResolversTypes['HrUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreateHrKarkunsUserGroupArgs, 'name'>>;
  createHrSopRules?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrSopRuleType']>>>, ParentType, ContextType, RequireFields<Types.MutationCreateHrSopRulesArgs, 'documentId' | 'rules'>>;
  createInductionTemplate?: Resolver<Types.Maybe<ResolversTypes['InductionTemplateType']>, ParentType, ContextType, RequireFields<Types.MutationCreateInductionTemplateArgs, 'isActive' | 'items' | 'name'>>;
  createIssuanceForm?: Resolver<Types.Maybe<ResolversTypes['IssuanceForm']>, ParentType, ContextType, RequireFields<Types.MutationCreateIssuanceFormArgs, 'issueDate' | 'issuedBy' | 'issuedTo' | 'physicalStoreId'>>;
  createItemCategory?: Resolver<Types.Maybe<ResolversTypes['ItemCategory']>, ParentType, ContextType, RequireFields<Types.MutationCreateItemCategoryArgs, 'name' | 'physicalStoreId'>>;
  createJob?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType, RequireFields<Types.MutationCreateJobArgs, 'name'>>;
  createLeaveAdjustment?: Resolver<Types.Maybe<ResolversTypes['LeaveAdjustmentType']>, ParentType, ContextType, RequireFields<Types.MutationCreateLeaveAdjustmentArgs, 'days' | 'leaveTypeId' | 'personId' | 'reason' | 'year'>>;
  createLeaveRequest?: Resolver<Types.Maybe<ResolversTypes['LeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationCreateLeaveRequestArgs, 'fromDate' | 'leaveTypeId' | 'personId' | 'toDate'>>;
  createLeaveType?: Resolver<Types.Maybe<ResolversTypes['LeaveTypeType']>, ParentType, ContextType, RequireFields<Types.MutationCreateLeaveTypeArgs, 'allowCarryForward' | 'annualEntitlementDays' | 'isActive' | 'isPaid' | 'name'>>;
  createLocation?: Resolver<Types.Maybe<ResolversTypes['Location']>, ParentType, ContextType, RequireFields<Types.MutationCreateLocationArgs, 'name' | 'physicalStoreId'>>;
  createMehfilCoordinationKarkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationCreateMehfilCoordinationKarkunArgs, 'cityLocationId' | 'name'>>;
  createMehfilCoordinationLocation?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationLocationType']>, ParentType, ContextType, RequireFields<Types.MutationCreateMehfilCoordinationLocationArgs, 'name' | 'type'>>;
  createMehfilCoordinationUserGroup?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreateMehfilCoordinationUserGroupArgs, 'name'>>;
  createMehfilCoordinationVisit?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType, RequireFields<Types.MutationCreateMehfilCoordinationVisitArgs, 'values'>>;
  createMehfilCoordinationVisitActionItem?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitActionItemType']>, ParentType, ContextType, RequireFields<Types.MutationCreateMehfilCoordinationVisitActionItemArgs, 'values' | 'visitLocationId'>>;
  createMehfilDuty?: Resolver<Types.Maybe<ResolversTypes['MehfilDutyType']>, ParentType, ContextType, RequireFields<Types.MutationCreateMehfilDutyArgs, 'name'>>;
  createMissingSecurityServerAlertThumbnails?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  createMissingSecurityServerProfileThumbnails?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  createNcr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationCreateNcrArgs, 'description' | 'severity' | 'source' | 'title'>>;
  createOrgLocation?: Resolver<Types.Maybe<ResolversTypes['OrgLocationType']>, ParentType, ContextType, RequireFields<Types.MutationCreateOrgLocationArgs, 'name' | 'type'>>;
  createPeopleTag?: Resolver<Types.Maybe<ResolversTypes['PeopleTagType']>, ParentType, ContextType, RequireFields<Types.MutationCreatePeopleTagArgs, 'color' | 'moduleNames' | 'name' | 'textColor'>>;
  createPhysicalStore?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType, RequireFields<Types.MutationCreatePhysicalStoreArgs, 'name'>>;
  createPurchaseForm?: Resolver<Types.Maybe<ResolversTypes['PurchaseForm']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchaseFormArgs, 'physicalStoreId' | 'purchaseDate' | 'purchasedBy' | 'receivedBy'>>;
  createPurchasingAttachmentUpload?: Resolver<Types.Maybe<ResolversTypes['PurchasingAttachmentUpload']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingAttachmentUploadArgs, 'fileName' | 'mimeType' | 'ownerId' | 'ownerType' | 'size'>>;
  createPurchasingCatalogItem?: Resolver<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingCatalogItemArgs, 'name' | 'unit'>>;
  createPurchasingInvoice?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingInvoiceArgs, 'invoiceDate' | 'lines' | 'vendorId' | 'vendorInvoiceNo'>>;
  createPurchasingOrderFromQuote?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingOrderFromQuoteArgs, 'quoteId'>>;
  createPurchasingOrderFromRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingOrderFromRequisitionArgs, 'requisitionId' | 'vendorId'>>;
  createPurchasingPettyCashExpenseHead?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashExpenseHead']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingPettyCashExpenseHeadArgs, 'name'>>;
  createPurchasingPettyCashFund?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingPettyCashFundArgs, 'custodianPersonId' | 'floatAmount' | 'name'>>;
  createPurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingPettyCashVoucherArgs, 'expenseHeadId' | 'fundId' | 'lines' | 'voucherDate'>>;
  createPurchasingProject?: Resolver<Types.Maybe<ResolversTypes['PurchasingProject']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingProjectArgs, 'name'>>;
  createPurchasingQuote?: Resolver<Types.Maybe<ResolversTypes['PurchasingQuote']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingQuoteArgs, 'lines' | 'quoteDate' | 'requisitionId' | 'vendorId'>>;
  createPurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingRequisitionArgs, 'lines' | 'title'>>;
  createPurchasingUserGroup?: Resolver<Types.Maybe<ResolversTypes['PurchasingUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingUserGroupArgs, 'name'>>;
  createPurchasingVendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType, RequireFields<Types.MutationCreatePurchasingVendorArgs, 'name'>>;
  createSalaries?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationCreateSalariesArgs, 'month'>>;
  createSecurityArea?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityAreaArgs, 'isActive' | 'name'>>;
  createSecurityBooth?: Resolver<Types.Maybe<ResolversTypes['SecurityBoothType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityBoothArgs, 'boothType' | 'code' | 'name'>>;
  createSecurityDrill?: Resolver<Types.Maybe<ResolversTypes['SecurityDrillType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityDrillArgs, 'conductedAt' | 'drillType' | 'outcome' | 'title'>>;
  createSecurityEvent?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityEventArgs, 'eventDate' | 'name'>>;
  createSecurityEventDuty?: Resolver<Types.Maybe<ResolversTypes['SecurityEventDutyType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityEventDutyArgs, 'name' | 'urduName'>>;
  createSecurityEventLangarDish?: Resolver<Types.Maybe<ResolversTypes['SecurityEventLangarDishType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityEventLangarDishArgs, 'name' | 'urduName'>>;
  createSecurityEventLangarLocation?: Resolver<Types.Maybe<ResolversTypes['SecurityEventLangarLocationType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityEventLangarLocationArgs, 'name' | 'urduName'>>;
  createSecurityFileUpload?: Resolver<Types.Maybe<ResolversTypes['SecurityFileUploadType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityFileUploadArgs, 'fileName' | 'mimeType' | 'ownerId' | 'ownerType' | 'size'>>;
  createSecurityIncident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityIncidentArgs, 'categoryId' | 'description' | 'occurredAt' | 'severity' | 'title'>>;
  createSecurityIncidentCategory?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentCategoryType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityIncidentCategoryArgs, 'defaultSeverity' | 'isActive' | 'name'>>;
  createSecurityInspection?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityInspectionArgs, 'checklistId' | 'inspectionDate' | 'title'>>;
  createSecurityInspectionChecklist?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionChecklistType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityInspectionChecklistArgs, 'isActive' | 'items' | 'name'>>;
  createSecurityLostFoundItem?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityLostFoundItemArgs, 'description' | 'kind' | 'occurredAt'>>;
  createSecurityRestriction?: Resolver<Types.Maybe<ResolversTypes['SecurityRestrictionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityRestrictionArgs, 'reason' | 'scope' | 'type'>>;
  createSecurityRisk?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityRiskArgs, 'impact' | 'likelihood' | 'title'>>;
  createSecurityServerChannel?: Resolver<Types.Maybe<ResolversTypes['SecurityServerChannelType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityServerChannelArgs, 'connection' | 'enabled' | 'name' | 'recognitionFps'>>;
  createSecurityServerProfile?: Resolver<Types.Maybe<ResolversTypes['SecurityServerProfileType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityServerProfileArgs, 'isTest' | 'name'>>;
  createSecurityUserGroup?: Resolver<Types.Maybe<ResolversTypes['SecurityUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityUserGroupArgs, 'name'>>;
  createSecurityVisitor?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationCreateSecurityVisitorArgs, 'ehadDate' | 'name' | 'parentName' | 'referenceName'>>;
  createServiceAccount?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationCreateServiceAccountArgs, 'userName'>>;
  createStockAdjustment?: Resolver<Types.Maybe<ResolversTypes['StockAdjustment']>, ParentType, ContextType, RequireFields<Types.MutationCreateStockAdjustmentArgs, 'adjustedBy' | 'adjustmentDate' | 'isInflow' | 'physicalStoreId' | 'quantity' | 'stockItemId'>>;
  createStockItem?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType, RequireFields<Types.MutationCreateStockItemArgs, 'categoryId' | 'name' | 'physicalStoreId' | 'unitOfMeasurement'>>;
  createStoreRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationCreateStoreRequisitionArgs, 'lines' | 'physicalStoreId' | 'title'>>;
  createStoreUserGroup?: Resolver<Types.Maybe<ResolversTypes['StoreUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationCreateStoreUserGroupArgs, 'name'>>;
  createTeam?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationCreateTeamArgs, 'dutyId' | 'name'>>;
  createTrainingCourse?: Resolver<Types.Maybe<ResolversTypes['TrainingCourseType']>, ParentType, ContextType, RequireFields<Types.MutationCreateTrainingCourseArgs, 'competencies' | 'deliveryType' | 'isActive' | 'title'>>;
  createTrainingSession?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationCreateTrainingSessionArgs, 'courseId' | 'scheduledOn'>>;
  createUser?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, Partial<Types.MutationCreateUserArgs>>;
  createUserGroup?: Resolver<Types.Maybe<ResolversTypes['UserGroupType']>, ParentType, ContextType, RequireFields<Types.MutationCreateUserGroupArgs, 'name'>>;
  createVendor?: Resolver<Types.Maybe<ResolversTypes['Vendor']>, ParentType, ContextType, RequireFields<Types.MutationCreateVendorArgs, 'name' | 'physicalStoreId'>>;
  createVisitorStay?: Resolver<Types.Maybe<ResolversTypes['VisitorStayType']>, ParentType, ContextType, RequireFields<Types.MutationCreateVisitorStayArgs, 'boothId' | 'numOfDays' | 'visitorId'>>;
  declineCorrespondenceInformationRequest?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeclineCorrespondenceInformationRequestArgs, 'conversationId' | 'requestId'>>;
  deleteAllSalaries?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteAllSalariesArgs, 'month'>>;
  deleteCorrespondenceAiChat?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteCorrespondenceAiChatArgs, '_id'>>;
  deleteCorrespondenceUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteCorrespondenceUserGroupArgs, '_id'>>;
  deleteDuplicatePeople?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteDuplicatePeopleArgs, '_ids'>>;
  deleteHrAiConversation?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrAiConversationArgs, '_id'>>;
  deleteHrEmployeesUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrEmployeesUserGroupArgs, '_id'>>;
  deleteHrFile?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrFileArgs, '_id'>>;
  deleteHrKarkun?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrKarkunArgs, '_id'>>;
  deleteHrKarkunAiConversation?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrKarkunAiConversationArgs, '_id'>>;
  deleteHrKarkunFile?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrKarkunFileArgs, '_id'>>;
  deleteHrKarkunSopRule?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrKarkunSopRuleArgs, '_id'>>;
  deleteHrKarkunsUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrKarkunsUserGroupArgs, '_id'>>;
  deleteHrSopRule?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteHrSopRuleArgs, '_id'>>;
  deleteMehfilCoordinationKarkun?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteMehfilCoordinationKarkunArgs, '_id'>>;
  deleteMehfilCoordinationUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteMehfilCoordinationUserGroupArgs, '_id'>>;
  deleteMehfilCoordinationVisit?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteMehfilCoordinationVisitArgs, '_id'>>;
  deleteMehfilCoordinationVisitActionItem?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteMehfilCoordinationVisitActionItemArgs, '_id'>>;
  deleteMehfilDuty?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteMehfilDutyArgs, '_id'>>;
  deletePeopleTag?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeletePeopleTagArgs, '_id'>>;
  deletePurchasingAttachment?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingAttachmentArgs, '_id'>>;
  deletePurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingOrderArgs, '_id'>>;
  deletePurchasingPettyCashExpenseHead?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingPettyCashExpenseHeadArgs, '_id'>>;
  deletePurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingPettyCashVoucherArgs, '_id'>>;
  deletePurchasingProject?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingProjectArgs, '_id'>>;
  deletePurchasingQuote?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingQuoteArgs, '_id'>>;
  deletePurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingRequisitionArgs, '_id'>>;
  deletePurchasingUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeletePurchasingUserGroupArgs, '_id'>>;
  deleteSalaries?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSalariesArgs, 'ids' | 'month'>>;
  deleteSecurityAiChat?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSecurityAiChatArgs, '_id'>>;
  deleteSecurityFile?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSecurityFileArgs, '_id'>>;
  deleteSecurityServerChannel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSecurityServerChannelArgs, '_id'>>;
  deleteSecurityServerProfile?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSecurityServerProfileArgs, '_id'>>;
  deleteSecurityUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSecurityUserGroupArgs, '_id'>>;
  deleteSecurityVisitor?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteSecurityVisitorArgs, '_id'>>;
  deleteStoreRequisition?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteStoreRequisitionArgs, '_id' | 'physicalStoreId'>>;
  deleteStoreUserGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeleteStoreUserGroupArgs, '_id'>>;
  deleteUserGroup?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationDeleteUserGroupArgs, '_id'>>;
  deliverCorrespondenceResponse?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationDeliverCorrespondenceResponseArgs, 'conversationId' | 'version'>>;
  disableCommitteeFeature?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationDisableCommitteeFeatureArgs, 'committeeId' | 'featureKey'>>;
  disableTwoFactor?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationDisableTwoFactorArgs, 'code'>>;
  disburseHrLoan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationDisburseHrLoanArgs, '_id' | 'disbursedOn'>>;
  dismissHrKarkunSopFinding?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopFindingType']>, ParentType, ContextType, RequireFields<Types.MutationDismissHrKarkunSopFindingArgs, '_id'>>;
  dismissHrSopFinding?: Resolver<Types.Maybe<ResolversTypes['HrSopFindingType']>, ParentType, ContextType, RequireFields<Types.MutationDismissHrSopFindingArgs, '_id'>>;
  disposeSecurityLostFoundItem?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.MutationDisposeSecurityLostFoundItemArgs, '_id' | 'note'>>;
  enableCommitteeFeature?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationEnableCommitteeFeatureArgs, 'committeeId' | 'featureKey'>>;
  enableTwoFactor?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationEnableTwoFactorArgs, 'code'>>;
  enrollTrustedDevice?: Resolver<Types.Maybe<ResolversTypes['EnrolledTrustedDeviceType']>, ParentType, ContextType, RequireFields<Types.MutationEnrollTrustedDeviceArgs, 'pin'>>;
  exitEmployee?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationExitEmployeeArgs, 'endDate' | 'exitReason' | 'personId'>>;
  extractHrKarkunSopRules?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleExtractionType']>, ParentType, ContextType, RequireFields<Types.MutationExtractHrKarkunSopRulesArgs, 'documentId'>>;
  extractHrSopRules?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleExtractionType']>, ParentType, ContextType, RequireFields<Types.MutationExtractHrSopRulesArgs, 'documentId'>>;
  fixNameSpelling?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationFixNameSpellingArgs, 'existingSpelling' | 'newSpelling'>>;
  generateSecurityCards?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityCardPersonType']>>>, ParentType, ContextType, RequireFields<Types.MutationGenerateSecurityCardsArgs, 'kind' | 'personIds'>>;
  hardDeletePeople?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationHardDeletePeopleArgs, '_ids'>>;
  hireEmployee?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationHireEmployeeArgs, 'jobId' | 'onProbation' | 'personId' | 'salary' | 'startDate'>>;
  issueBaggageCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationIssueBaggageCardArgs, 'bagLocation' | 'boothId' | 'visitorId'>>;
  issueParkingCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationIssueParkingCardArgs, 'boothId' | 'vehicleType' | 'visitorId'>>;
  liftSecurityRestriction?: Resolver<Types.Maybe<ResolversTypes['SecurityRestrictionType']>, ParentType, ContextType, RequireFields<Types.MutationLiftSecurityRestrictionArgs, '_id' | 'reason'>>;
  linkOrgLocationUser?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationLinkOrgLocationUserArgs, 'karkunId' | 'locationId' | 'userId'>>;
  logCorrespondenceCall?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceConversationType']>, ParentType, ContextType, RequireFields<Types.MutationLogCorrespondenceCallArgs, 'issueCategoryIds' | 'personReportingId' | 'personWithIssueId'>>;
  markBonusRunPaid?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationMarkBonusRunPaidArgs, '_id'>>;
  markHrDocumentObsolete?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationMarkHrDocumentObsoleteArgs, '_id'>>;
  markHrKarkunDocumentObsolete?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationMarkHrKarkunDocumentObsoleteArgs, '_id'>>;
  markHrKarkunNcrImplemented?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationMarkHrKarkunNcrImplementedArgs, '_id'>>;
  markHrKarkunSopRuleReviewed?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationMarkHrKarkunSopRuleReviewedArgs, '_id' | 'version'>>;
  markHrSopRuleReviewed?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationMarkHrSopRuleReviewedArgs, '_id' | 'version'>>;
  markNcrImplemented?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationMarkNcrImplementedArgs, '_id'>>;
  markNotificationsRead?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationMarkNotificationsReadArgs, 'ids'>>;
  markPurchasingOrderSent?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationMarkPurchasingOrderSentArgs, '_id'>>;
  markSecurityIncidentImplemented?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationMarkSecurityIncidentImplementedArgs, '_id'>>;
  matchSecurityLostFoundItems?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.MutationMatchSecurityLostFoundItemsArgs, '_id' | 'otherId'>>;
  mergeStockItems?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType, RequireFields<Types.MutationMergeStockItemsArgs, '_idToKeep' | '_idsToMerge' | 'physicalStoreId'>>;
  moveCommittee?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationMoveCommitteeArgs, 'committeeId' | 'locationId'>>;
  payBonusLineSeparately?: Resolver<Types.Maybe<ResolversTypes['BonusLineType']>, ParentType, ContextType, RequireFields<Types.MutationPayBonusLineSeparatelyArgs, '_id'>>;
  planHrKarkunNcrActions?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationPlanHrKarkunNcrActionsArgs, '_id'>>;
  planNcrActions?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationPlanNcrActionsArgs, '_id'>>;
  planSecurityIncidentActions?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationPlanSecurityIncidentActionsArgs, '_id'>>;
  postPurchasingPayment?: Resolver<Types.Maybe<ResolversTypes['PurchasingPayment']>, ParentType, ContextType, RequireFields<Types.MutationPostPurchasingPaymentArgs, 'allocations' | 'method' | 'paymentDate' | 'vendorId'>>;
  postPurchasingReceipt?: Resolver<Types.Maybe<ResolversTypes['PurchasingReceipt']>, ParentType, ContextType, RequireFields<Types.MutationPostPurchasingReceiptArgs, 'lines' | 'orderId' | 'receivedDate'>>;
  postStoreReceipt?: Resolver<Types.Maybe<ResolversTypes['StoreReceipt']>, ParentType, ContextType, RequireFields<Types.MutationPostStoreReceiptArgs, 'lines' | 'orderId' | 'physicalStoreId' | 'receivedDate'>>;
  promoteHrKarkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationPromoteHrKarkunArgs, '_id' | 'cityLocationId'>>;
  promoteMehfilCoordinationKarkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationPromoteMehfilCoordinationKarkunArgs, '_id' | 'cityLocationId'>>;
  provideCorrespondenceInformation?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationProvideCorrespondenceInformationArgs, 'conversationId' | 'questionnaires' | 'requestId'>>;
  raiseHrKarkunNcrFromAuditFinding?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationRaiseHrKarkunNcrFromAuditFindingArgs, 'auditId' | 'findingId' | 'severity'>>;
  raiseKarkunNcrFromSopFinding?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationRaiseKarkunNcrFromSopFindingArgs, '_id' | 'severity'>>;
  raiseNcrFromAuditFinding?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationRaiseNcrFromAuditFindingArgs, 'auditId' | 'findingId' | 'severity'>>;
  raiseNcrFromSopFinding?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationRaiseNcrFromSopFindingArgs, '_id' | 'severity'>>;
  raiseSecurityIncidentFromDrill?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationRaiseSecurityIncidentFromDrillArgs, 'drillId' | 'severity' | 'title'>>;
  raiseSecurityIncidentFromInspectionFinding?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationRaiseSecurityIncidentFromInspectionFindingArgs, 'findingId' | 'inspectionId' | 'severity'>>;
  reactivateHrDocument?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationReactivateHrDocumentArgs, '_id'>>;
  reactivateHrKarkunDocument?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationReactivateHrKarkunDocumentArgs, '_id'>>;
  recalculateStockLevels?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StockItem']>>>, ParentType, ContextType, RequireFields<Types.MutationRecalculateStockLevelsArgs, '_ids' | 'physicalStoreId'>>;
  recordAppraisalAcknowledgement?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationRecordAppraisalAcknowledgementArgs, '_id'>>;
  recordAuditFinding?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationRecordAuditFindingArgs, 'auditId' | 'findingId'>>;
  recordCompetence?: Resolver<Types.Maybe<ResolversTypes['EmployeeCompetenceType']>, ParentType, ContextType, RequireFields<Types.MutationRecordCompetenceArgs, 'achievedOn' | 'competencyId' | 'level' | 'personId'>>;
  recordCorrespondenceCallerFollowUp?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRecordCorrespondenceCallerFollowUpArgs, 'conversationId'>>;
  recordHrDocumentAcknowledgements?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrDocumentAcknowledgementsArgs, 'documentId' | 'personIds'>>;
  recordHrDocumentReview?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrDocumentReviewArgs, '_id'>>;
  recordHrKarkunAuditFinding?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrKarkunAuditFindingArgs, 'auditId' | 'findingId'>>;
  recordHrKarkunCompetence?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetenceType']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrKarkunCompetenceArgs, 'achievedOn' | 'competencyId' | 'level' | 'personId'>>;
  recordHrKarkunDocumentAcknowledgements?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrKarkunDocumentAcknowledgementsArgs, 'documentId' | 'personIds'>>;
  recordHrKarkunDocumentReview?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrKarkunDocumentReviewArgs, '_id'>>;
  recordHrLoanRepayment?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationRecordHrLoanRepaymentArgs, '_id' | 'amount' | 'date'>>;
  recordLeaveConfirmation?: Resolver<Types.Maybe<ResolversTypes['LeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationRecordLeaveConfirmationArgs, '_id' | 'confirmedWithPersonId' | 'version'>>;
  recordSecurityInspectionFinding?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.MutationRecordSecurityInspectionFindingArgs, 'findingId' | 'inspectionId'>>;
  recordTrainingEffectiveness?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationRecordTrainingEffectivenessArgs, '_id' | 'personId' | 'rating'>>;
  regenerateBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationRegenerateBonusRunArgs, '_id' | 'version'>>;
  registerUser?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRegisterUserArgs, 'displayName' | 'email'>>;
  rejectHrLoan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationRejectHrLoanArgs, '_id'>>;
  rejectHrLoanWriteOff?: Resolver<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>, ParentType, ContextType, RequireFields<Types.MutationRejectHrLoanWriteOffArgs, '_id'>>;
  rejectLeaveRequest?: Resolver<Types.Maybe<ResolversTypes['LeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationRejectLeaveRequestArgs, '_id'>>;
  rejectPurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationRejectPurchasingOrderArgs, '_id' | 'reason'>>;
  rejectPurchasingPettyCashReplenishment?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashReplenishment']>, ParentType, ContextType, RequireFields<Types.MutationRejectPurchasingPettyCashReplenishmentArgs, '_id' | 'reason'>>;
  rejectPurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.MutationRejectPurchasingPettyCashVoucherArgs, '_id' | 'reason'>>;
  rejectPurchasingQuote?: Resolver<Types.Maybe<ResolversTypes['PurchasingQuote']>, ParentType, ContextType, RequireFields<Types.MutationRejectPurchasingQuoteArgs, '_id'>>;
  rejectPurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationRejectPurchasingRequisitionArgs, '_id' | 'reason'>>;
  rejoinEmployee?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationRejoinEmployeeArgs, 'jobId' | 'onProbation' | 'personId' | 'salary' | 'startDate'>>;
  removeAppraisalTemplate?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveAppraisalTemplateArgs, '_id'>>;
  removeAuditChecklist?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveAuditChecklistArgs, '_id'>>;
  removeBenefitType?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveBenefitTypeArgs, '_id'>>;
  removeBonusLine?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveBonusLineArgs, '_id'>>;
  removeBonusType?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveBonusTypeArgs, '_id'>>;
  removeCity?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCityArgs, '_id'>>;
  removeCityMehfil?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCityMehfilArgs, '_id'>>;
  removeCommittee?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCommitteeArgs, '_id'>>;
  removeCommitteeMember?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCommitteeMemberArgs, 'committeeId' | 'karkunId'>>;
  removeCompetence?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCompetenceArgs, '_id'>>;
  removeCompetency?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCompetencyArgs, '_id'>>;
  removeCorrespondenceGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondenceGroupMemberArgs, 'groupId' | 'userId'>>;
  removeCorrespondenceIssueCategory?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondenceIssueCategoryArgs, '_id'>>;
  removeCorrespondenceLibraryResponse?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondenceLibraryResponseArgs, '_id'>>;
  removeCorrespondencePermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondencePermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  removeCorrespondencePermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondencePermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  removeCorrespondencePermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondencePermissionUserArgs, 'permissionKey' | 'userId'>>;
  removeCorrespondenceQuestionnaire?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondenceQuestionnaireArgs, '_id'>>;
  removeCorrespondenceRelationship?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveCorrespondenceRelationshipArgs, '_id'>>;
  removeDisciplinaryAction?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveDisciplinaryActionArgs, '_id'>>;
  removeDuty?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveDutyArgs, '_id'>>;
  removeDutyLocation?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveDutyLocationArgs, '_id'>>;
  removeDutyShift?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveDutyShiftArgs, '_id'>>;
  removeHrDocumentAcknowledgement?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrDocumentAcknowledgementArgs, '_id'>>;
  removeHrEmployeeAttachment?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrEmployeeAttachmentArgs, '_id' | 'attachmentId'>>;
  removeHrEmployeesGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrEmployeesGroupMemberArgs, 'groupId' | 'userId'>>;
  removeHrEmployeesPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrEmployeesPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  removeHrEmployeesPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrEmployeesPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  removeHrEmployeesPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrEmployeesPermissionUserArgs, 'permissionKey' | 'userId'>>;
  removeHrKarkunAttachment?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunAttachmentArgs, '_id' | 'attachmentId'>>;
  removeHrKarkunAuditChecklist?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunAuditChecklistArgs, '_id'>>;
  removeHrKarkunCompetence?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunCompetenceArgs, '_id'>>;
  removeHrKarkunCompetency?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunCompetencyArgs, '_id'>>;
  removeHrKarkunDocumentAcknowledgement?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunDocumentAcknowledgementArgs, '_id'>>;
  removeHrKarkunInductionTemplate?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunInductionTemplateArgs, '_id'>>;
  removeHrKarkunNcrAction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunNcrActionArgs, 'actionId' | 'ncrId'>>;
  removeHrKarkunTrainingAttendee?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunTrainingAttendeeArgs, '_id' | 'personId'>>;
  removeHrKarkunTrainingCourse?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunTrainingCourseArgs, '_id'>>;
  removeHrKarkunsGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunsGroupMemberArgs, 'groupId' | 'userId'>>;
  removeHrKarkunsPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunsPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  removeHrKarkunsPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunsPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  removeHrKarkunsPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveHrKarkunsPermissionUserArgs, 'permissionKey' | 'userId'>>;
  removeInductionTemplate?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveInductionTemplateArgs, '_id'>>;
  removeIssuanceFormAttachment?: Resolver<Types.Maybe<ResolversTypes['IssuanceForm']>, ParentType, ContextType, RequireFields<Types.MutationRemoveIssuanceFormAttachmentArgs, '_id' | 'attachmentId' | 'physicalStoreId'>>;
  removeIssuanceForms?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveIssuanceFormsArgs, '_ids' | 'physicalStoreId'>>;
  removeItemCategory?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveItemCategoryArgs, '_id' | 'physicalStoreId'>>;
  removeJob?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveJobArgs, '_id'>>;
  removeLeaveAdjustment?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveLeaveAdjustmentArgs, '_id'>>;
  removeLeaveType?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveLeaveTypeArgs, '_id'>>;
  removeLocation?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveLocationArgs, '_id' | 'physicalStoreId'>>;
  removeMehfilCoordinationGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveMehfilCoordinationGroupMemberArgs, 'groupId' | 'userId'>>;
  removeMehfilCoordinationPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveMehfilCoordinationPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  removeMehfilCoordinationPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveMehfilCoordinationPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  removeMehfilCoordinationPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveMehfilCoordinationPermissionUserArgs, 'permissionKey' | 'userId'>>;
  removeMehfilCoordinationTeamMember?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveMehfilCoordinationTeamMemberArgs, 'personId'>>;
  removeMehfilCoordinationVisitLocation?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveMehfilCoordinationVisitLocationArgs, '_id'>>;
  removeNcrAction?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveNcrActionArgs, 'actionId' | 'ncrId'>>;
  removeOrgLocationFeatureUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveOrgLocationFeatureUserArgs, 'featureKey' | 'locationId' | 'permissionKey' | 'userId'>>;
  removeOrgLocationObserver?: Resolver<Types.Maybe<ResolversTypes['OrgLocationType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveOrgLocationObserverArgs, 'karkunId' | 'locationId'>>;
  removePhysicalStoreAccessGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePhysicalStoreAccessGroupArgs, 'groupId' | 'permission' | 'physicalStoreId'>>;
  removePhysicalStoreAccessUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePhysicalStoreAccessUserArgs, 'permission' | 'physicalStoreId' | 'userId'>>;
  removePurchaseFormAttachment?: Resolver<Types.Maybe<ResolversTypes['PurchaseForm']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchaseFormAttachmentArgs, '_id' | 'attachmentId' | 'physicalStoreId'>>;
  removePurchaseForms?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchaseFormsArgs, '_ids' | 'physicalStoreId'>>;
  removePurchasingCatalogItem?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingCatalogItemArgs, '_id'>>;
  removePurchasingCatalogItemImage?: Resolver<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingCatalogItemImageArgs, '_id'>>;
  removePurchasingGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingGroupMemberArgs, 'groupId' | 'userId'>>;
  removePurchasingPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  removePurchasingPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  removePurchasingPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingPermissionUserArgs, 'permissionKey' | 'userId'>>;
  removePurchasingVendor?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemovePurchasingVendorArgs, '_id'>>;
  removeSecurityArea?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityAreaArgs, '_id'>>;
  removeSecurityBooth?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityBoothArgs, '_id'>>;
  removeSecurityEvent?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityEventArgs, '_id'>>;
  removeSecurityEventDuty?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityEventDutyArgs, '_id'>>;
  removeSecurityEventKarkun?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityEventKarkunArgs, '_id'>>;
  removeSecurityEventLangarDish?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityEventLangarDishArgs, '_id'>>;
  removeSecurityEventLangarLocation?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityEventLangarLocationArgs, '_id'>>;
  removeSecurityGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityGroupMemberArgs, 'groupId' | 'userId'>>;
  removeSecurityIncidentAction?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityIncidentActionArgs, 'actionId' | 'incidentId'>>;
  removeSecurityIncidentCategory?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityIncidentCategoryArgs, '_id'>>;
  removeSecurityIncidentPerson?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityIncidentPersonArgs, 'entryId' | 'incidentId'>>;
  removeSecurityInspectionChecklist?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityInspectionChecklistArgs, '_id'>>;
  removeSecurityPermissionCommittee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityPermissionCommitteeArgs, 'committeeId' | 'permissionKey'>>;
  removeSecurityPermissionGroup?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityPermissionGroupArgs, 'groupId' | 'permissionKey'>>;
  removeSecurityPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityPermissionUserArgs, 'permissionKey' | 'userId'>>;
  removeSecurityServerProfileImage?: Resolver<Types.Maybe<ResolversTypes['SecurityServerProfileType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveSecurityServerProfileImageArgs, 'imageId' | 'profileId'>>;
  removeStockAdjustments?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveStockAdjustmentsArgs, '_ids' | 'physicalStoreId'>>;
  removeStockItem?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveStockItemArgs, '_id' | 'physicalStoreId'>>;
  removeStoreUserGroupMember?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveStoreUserGroupMemberArgs, 'groupId' | 'userId'>>;
  removeTeam?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveTeamArgs, '_id'>>;
  removeTeamCoordinator?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveTeamCoordinatorArgs, 'karkunId' | 'teamId'>>;
  removeTeamMember?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveTeamMemberArgs, 'karkunId' | 'teamId'>>;
  removeTrainingAttendee?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveTrainingAttendeeArgs, '_id' | 'personId'>>;
  removeTrainingCourse?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveTrainingCourseArgs, '_id'>>;
  removeTrustedDevice?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRemoveTrustedDeviceArgs, 'deviceId'>>;
  removeVendor?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRemoveVendorArgs, '_id' | 'physicalStoreId'>>;
  removeWorkspaceMonitoringProfilePhoto?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMonitoringProfileType']>, ParentType, ContextType, RequireFields<Types.MutationRemoveWorkspaceMonitoringProfilePhotoArgs, 'committeeId' | 'photoId' | 'profileId'>>;
  renameFreeFormCity?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRenameFreeFormCityArgs, 'existingSpelling' | 'newSpelling'>>;
  renameFreeFormCountry?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRenameFreeFormCountryArgs, 'existingSpelling' | 'newSpelling'>>;
  reopenHrKarkunInductionItem?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionType']>, ParentType, ContextType, RequireFields<Types.MutationReopenHrKarkunInductionItemArgs, '_id' | 'itemId' | 'version'>>;
  reopenHrKarkunSopFinding?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopFindingType']>, ParentType, ContextType, RequireFields<Types.MutationReopenHrKarkunSopFindingArgs, '_id'>>;
  reopenHrSopFinding?: Resolver<Types.Maybe<ResolversTypes['HrSopFindingType']>, ParentType, ContextType, RequireFields<Types.MutationReopenHrSopFindingArgs, '_id'>>;
  reopenInductionItem?: Resolver<Types.Maybe<ResolversTypes['InductionType']>, ParentType, ContextType, RequireFields<Types.MutationReopenInductionItemArgs, '_id' | 'itemId'>>;
  reopenMehfilCoordinationVisit?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType, RequireFields<Types.MutationReopenMehfilCoordinationVisitArgs, '_id'>>;
  reopenPurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationReopenPurchasingRequisitionArgs, '_id'>>;
  reopenSecurityIncident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationReopenSecurityIncidentArgs, '_id' | 'reason'>>;
  reopenSecurityRisk?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType, RequireFields<Types.MutationReopenSecurityRiskArgs, '_id' | 'version'>>;
  reopenStoreRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationReopenStoreRequisitionArgs, '_id' | 'physicalStoreId'>>;
  requestCorrespondenceInformation?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRequestCorrespondenceInformationArgs, 'conversationId' | 'questionnaireIds' | 'version'>>;
  requestHrLoan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationRequestHrLoanArgs, 'amount' | 'loanType' | 'personId'>>;
  requestHrLoanWriteOff?: Resolver<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>, ParentType, ContextType, RequireFields<Types.MutationRequestHrLoanWriteOffArgs, 'amount' | 'loanId' | 'reason'>>;
  requestPurchasingPettyCashReplenishment?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashReplenishment']>, ParentType, ContextType, RequireFields<Types.MutationRequestPurchasingPettyCashReplenishmentArgs, 'fundId'>>;
  rerunCorrespondenceAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.MutationRerunCorrespondenceAiQueryResultArgs, '_id'>>;
  rerunHrAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['HrAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.MutationRerunHrAiQueryResultArgs, '_id'>>;
  rerunHrKarkunAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.MutationRerunHrKarkunAiQueryResultArgs, '_id'>>;
  rerunSecurityAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['SecurityAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.MutationRerunSecurityAiQueryResultArgs, '_id'>>;
  rescheduleHrLoan?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationRescheduleHrLoanArgs, '_id' | 'installmentAmount' | 'startMonth' | 'version'>>;
  resetJobDefinitionSchedule?: Resolver<Types.Maybe<ResolversTypes['JobDefinitionType']>, ParentType, ContextType, RequireFields<Types.MutationResetJobDefinitionScheduleArgs, '_id'>>;
  resetOrgLocationUserPassword?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationResetOrgLocationUserPasswordArgs, 'locationId' | 'password' | 'userId'>>;
  resetTwoFactor?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationResetTwoFactorArgs, 'userId'>>;
  resetUserPassword?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationResetUserPasswordArgs, 'password' | 'userId'>>;
  restoreHrKarkunSopRule?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationRestoreHrKarkunSopRuleArgs, '_id' | 'version'>>;
  restoreHrSopRule?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationRestoreHrSopRuleArgs, '_id' | 'version'>>;
  restorePerson?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRestorePersonArgs, '_id'>>;
  retireHrKarkunSopRule?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationRetireHrKarkunSopRuleArgs, '_id' | 'version'>>;
  retireHrSopRule?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationRetireHrSopRuleArgs, '_id' | 'version'>>;
  retryFailedJob?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRetryFailedJobArgs, '_id'>>;
  returnAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationReturnAppraisalArgs, '_id' | 'returnReason'>>;
  returnBaggageCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationReturnBaggageCardArgs, '_id'>>;
  returnBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationReturnBonusRunArgs, '_id' | 'returnReason'>>;
  returnHrDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationReturnHrDocumentRevisionArgs, '_id' | 'returnReason'>>;
  returnHrKarkunDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationReturnHrKarkunDocumentRevisionArgs, '_id' | 'returnReason'>>;
  returnParkingCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationReturnParkingCardArgs, '_id'>>;
  returnSecurityLostFoundItem?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.MutationReturnSecurityLostFoundItemArgs, '_id' | 'returnedToName'>>;
  reviewAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationReviewAppraisalArgs, '_id'>>;
  reviewHrDocumentContent?: Resolver<Types.Maybe<ResolversTypes['HrAiDocumentReviewType']>, ParentType, ContextType, RequireFields<Types.MutationReviewHrDocumentContentArgs, 'content' | 'documentId'>>;
  reviewHrKarkunDocumentContent?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAiDocumentReviewType']>, ParentType, ContextType, RequireFields<Types.MutationReviewHrKarkunDocumentContentArgs, 'content' | 'documentId'>>;
  reviewSecurityRisk?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType, RequireFields<Types.MutationReviewSecurityRiskArgs, '_id' | 'version'>>;
  revokeUserTrustedDevices?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationRevokeUserTrustedDevicesArgs, 'userId'>>;
  runAuditAutoChecks?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationRunAuditAutoChecksArgs, '_id'>>;
  runHrKarkunAuditAutoChecks?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationRunHrKarkunAuditAutoChecksArgs, '_id'>>;
  runScheduledJobNow?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationRunScheduledJobNowArgs, 'name'>>;
  saveCorrespondenceQuestionnaireDraft?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceQuestionnaireType']>, ParentType, ContextType, RequireFields<Types.MutationSaveCorrespondenceQuestionnaireDraftArgs, '_id' | 'questions' | 'revision'>>;
  saveHrDocumentRevisionContent?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationSaveHrDocumentRevisionContentArgs, '_id' | 'version'>>;
  saveHrKarkunDocumentRevisionContent?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationSaveHrKarkunDocumentRevisionContentArgs, '_id' | 'version'>>;
  selectPurchasingQuote?: Resolver<Types.Maybe<ResolversTypes['PurchasingQuote']>, ParentType, ContextType, RequireFields<Types.MutationSelectPurchasingQuoteArgs, '_id'>>;
  setCommitteeMemberRole?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationSetCommitteeMemberRoleArgs, 'committeeId' | 'karkunId' | 'role'>>;
  setCorrespondenceRelationship?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceRelationshipType']>, ParentType, ContextType, RequireFields<Types.MutationSetCorrespondenceRelationshipArgs, 'personId' | 'relatedPersonId' | 'relationship'>>;
  setDutyDayOverride?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationSetDutyDayOverrideArgs, 'date' | 'dutyId' | 'locationId' | 'shiftId'>>;
  setDutyDetail?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventKarkunType']>>>, ParentType, ContextType, RequireFields<Types.MutationSetDutyDetailArgs, 'ids'>>;
  setHrDocumentAssignments?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationSetHrDocumentAssignmentsArgs, 'documentId' | 'jobIds' | 'personIds'>>;
  setHrEmployeeEmploymentInfo?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationSetHrEmployeeEmploymentInfoArgs, '_id'>>;
  setHrEmployeeProfileImage?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationSetHrEmployeeProfileImageArgs, '_id' | 'imageData'>>;
  setHrKarkunDocumentAssignments?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationSetHrKarkunDocumentAssignmentsArgs, 'documentId' | 'dutyIds' | 'personIds' | 'teamIds'>>;
  setHrKarkunDutyRequirements?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType, RequireFields<Types.MutationSetHrKarkunDutyRequirementsArgs, 'dutyId' | 'requirements'>>;
  setHrKarkunProfileImage?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationSetHrKarkunProfileImageArgs, '_id' | 'imageData'>>;
  setJobDefinitionEnabled?: Resolver<Types.Maybe<ResolversTypes['JobDefinitionType']>, ParentType, ContextType, RequireFields<Types.MutationSetJobDefinitionEnabledArgs, '_id' | 'enabled'>>;
  setJobRequirements?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType, RequireFields<Types.MutationSetJobRequirementsArgs, 'jobId' | 'requirements'>>;
  setMehfilCoordinationKarkunProfileImage?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationSetMehfilCoordinationKarkunProfileImageArgs, '_id' | 'imageData'>>;
  setMehfilCoordinationVisitActionItemStatus?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitActionItemType']>, ParentType, ContextType, RequireFields<Types.MutationSetMehfilCoordinationVisitActionItemStatusArgs, '_id' | 'status'>>;
  setMehfilCoordinationVisitLocationNotes?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitLocationType']>, ParentType, ContextType, RequireFields<Types.MutationSetMehfilCoordinationVisitLocationNotesArgs, '_id'>>;
  setMehfilCoordinationVisitLocationStatus?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitLocationType']>, ParentType, ContextType, RequireFields<Types.MutationSetMehfilCoordinationVisitLocationStatusArgs, '_id' | 'status'>>;
  setMehfilCoordinationVisitPersonMet?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitLocationType']>, ParentType, ContextType, RequireFields<Types.MutationSetMehfilCoordinationVisitPersonMetArgs, '_id' | 'personId'>>;
  setOrgLocationUserLocked?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationSetOrgLocationUserLockedArgs, 'locationId' | 'locked' | 'userId'>>;
  setPermissions?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationSetPermissionsArgs, 'permissions' | 'userId'>>;
  setPurchasingCatalogItemActive?: Resolver<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingCatalogItemActiveArgs, '_id' | 'isActive'>>;
  setPurchasingCatalogItemImage?: Resolver<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingCatalogItemImageArgs, '_id' | 'imageData'>>;
  setPurchasingInvoiceDisputed?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingInvoiceDisputedArgs, '_id' | 'isDisputed'>>;
  setPurchasingPettyCashExpenseHeadActive?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashExpenseHead']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingPettyCashExpenseHeadActiveArgs, '_id' | 'isActive'>>;
  setPurchasingPettyCashFundActive?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingPettyCashFundActiveArgs, '_id' | 'isActive'>>;
  setPurchasingProjectStatus?: Resolver<Types.Maybe<ResolversTypes['PurchasingProject']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingProjectStatusArgs, '_id' | 'status'>>;
  setPurchasingRequisitionProject?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingRequisitionProjectArgs, '_id'>>;
  setPurchasingVendorActive?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType, RequireFields<Types.MutationSetPurchasingVendorActiveArgs, '_id' | 'isActive'>>;
  setScheduledJobEnabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationSetScheduledJobEnabledArgs, '_id' | 'enabled'>>;
  setSecurityServerAlertReview?: Resolver<Types.Maybe<ResolversTypes['SecurityServerAlertType']>, ParentType, ContextType, RequireFields<Types.MutationSetSecurityServerAlertReviewArgs, '_id'>>;
  setSecurityServerProfileDefaultImage?: Resolver<Types.Maybe<ResolversTypes['SecurityServerProfileType']>, ParentType, ContextType, RequireFields<Types.MutationSetSecurityServerProfileDefaultImageArgs, 'imageId' | 'profileId'>>;
  setSecurityVisitorImage?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationSetSecurityVisitorImageArgs, '_id' | 'imageData'>>;
  setStockItemImage?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType, RequireFields<Types.MutationSetStockItemImageArgs, '_id' | 'imageData' | 'physicalStoreId'>>;
  setSuperAdmin?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationSetSuperAdminArgs, 'isSuperAdmin' | 'userId'>>;
  setUserGroupPermissions?: Resolver<Types.Maybe<ResolversTypes['UserGroupType']>, ParentType, ContextType, RequireFields<Types.MutationSetUserGroupPermissionsArgs, '_id' | 'permissions'>>;
  startHrAudit?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationStartHrAuditArgs, '_id'>>;
  startHrKarkunAudit?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationStartHrKarkunAuditArgs, '_id'>>;
  startHrKarkunInduction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionType']>, ParentType, ContextType, RequireFields<Types.MutationStartHrKarkunInductionArgs, 'personId'>>;
  startHrKarkunNcrInvestigation?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationStartHrKarkunNcrInvestigationArgs, '_id'>>;
  startInduction?: Resolver<Types.Maybe<ResolversTypes['InductionType']>, ParentType, ContextType, RequireFields<Types.MutationStartInductionArgs, 'personId'>>;
  startNcrInvestigation?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationStartNcrInvestigationArgs, '_id'>>;
  startSecurityIncidentInvestigation?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationStartSecurityIncidentInvestigationArgs, '_id'>>;
  startSecurityInspection?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.MutationStartSecurityInspectionArgs, '_id'>>;
  startTwoFactorSetup?: Resolver<Types.Maybe<ResolversTypes['TwoFactorSetupType']>, ParentType, ContextType>;
  submitAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationSubmitAppraisalArgs, '_id'>>;
  submitBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationSubmitBonusRunArgs, '_id'>>;
  submitHrDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationSubmitHrDocumentRevisionArgs, '_id'>>;
  submitHrKarkunDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationSubmitHrKarkunDocumentRevisionArgs, '_id'>>;
  submitPurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationSubmitPurchasingOrderArgs, '_id'>>;
  submitPurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.MutationSubmitPurchasingPettyCashVoucherArgs, '_id'>>;
  submitPurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationSubmitPurchasingRequisitionArgs, '_id'>>;
  submitStoreRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationSubmitStoreRequisitionArgs, '_id' | 'physicalStoreId'>>;
  syncOrgLocationObservers?: Resolver<Types.Maybe<ResolversTypes['SyncOrgLocationObserversResult']>, ParentType, ContextType, RequireFields<Types.MutationSyncOrgLocationObserversArgs, 'locationId'>>;
  testHrKarkunSopRule?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleTestType']>, ParentType, ContextType, RequireFields<Types.MutationTestHrKarkunSopRuleArgs, 'documentId' | 'values'>>;
  testHrSopRule?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleTestType']>, ParentType, ContextType, RequireFields<Types.MutationTestHrSopRuleArgs, 'documentId' | 'values'>>;
  translateCorrespondenceText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<Types.MutationTranslateCorrespondenceTextArgs, 'targetLanguage' | 'text'>>;
  translateHrKarkunText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<Types.MutationTranslateHrKarkunTextArgs, 'targetLanguage' | 'text'>>;
  translateHrText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<Types.MutationTranslateHrTextArgs, 'targetLanguage' | 'text'>>;
  translateSecurityText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<Types.MutationTranslateSecurityTextArgs, 'targetLanguage' | 'text'>>;
  unmatchSecurityLostFoundItem?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.MutationUnmatchSecurityLostFoundItemArgs, '_id'>>;
  updateAdminFaceRecognitionSettings?: Resolver<Types.Maybe<ResolversTypes['FaceRecognitionSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAdminFaceRecognitionSettingsArgs, 'matchThreshold' | 'minDetectionScore' | 'minFacePixels' | 'minFacePose' | 'minMatchMargin' | 'minSharpness'>>;
  updateAdminPeopleRegistrationImageSettings?: Resolver<Types.Maybe<ResolversTypes['PeopleRegistrationImageSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAdminPeopleRegistrationImageSettingsArgs, 'minDetectionScore' | 'minFacePixels' | 'minFacePose' | 'minSharpness'>>;
  updateAdminPeopleSearchFaceSettings?: Resolver<Types.Maybe<ResolversTypes['PeopleSearchFaceSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAdminPeopleSearchFaceSettingsArgs, 'matchThreshold' | 'minDetectionScore' | 'minFacePixels' | 'minFacePose' | 'minMatchMargin' | 'minSharpness'>>;
  updateAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAppraisalArgs, '_id' | 'periodFrom' | 'periodTo' | 'version'>>;
  updateAppraisalTemplate?: Resolver<Types.Maybe<ResolversTypes['AppraisalTemplateType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAppraisalTemplateArgs, '_id' | 'criteria' | 'isActive' | 'name' | 'type'>>;
  updateAttachment?: Resolver<Types.Maybe<ResolversTypes['Attachment']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAttachmentArgs, '_id'>>;
  updateAuditChecklist?: Resolver<Types.Maybe<ResolversTypes['AuditChecklistType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateAuditChecklistArgs, '_id' | 'isActive' | 'items' | 'name'>>;
  updateBaggageCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateBaggageCardArgs, '_id'>>;
  updateBenefitType?: Resolver<Types.Maybe<ResolversTypes['BenefitTypeType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateBenefitTypeArgs, '_id' | 'isActive' | 'name' | 'payment'>>;
  updateBonusLine?: Resolver<Types.Maybe<ResolversTypes['BonusLineType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateBonusLineArgs, '_id' | 'amount'>>;
  updateBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateBonusRunArgs, '_id' | 'name' | 'paymentMode' | 'version'>>;
  updateBonusType?: Resolver<Types.Maybe<ResolversTypes['BonusTypeType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateBonusTypeArgs, '_id' | 'defaultBasis' | 'defaultValue' | 'isActive' | 'name'>>;
  updateCity?: Resolver<Types.Maybe<ResolversTypes['CityType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCityArgs, '_id' | 'country' | 'name'>>;
  updateCityLocationMappings?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updateCityMehfil?: Resolver<Types.Maybe<ResolversTypes['CityMehfilType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCityMehfilArgs, '_id' | 'cityId' | 'name'>>;
  updateCommittee?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCommitteeArgs, 'id' | 'name'>>;
  updateCompetence?: Resolver<Types.Maybe<ResolversTypes['EmployeeCompetenceType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCompetenceArgs, '_id' | 'achievedOn' | 'level'>>;
  updateCompetency?: Resolver<Types.Maybe<ResolversTypes['CompetencyType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCompetencyArgs, '_id' | 'category' | 'isActive' | 'name'>>;
  updateCorrespondenceIssueCategory?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceIssueCategoryType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCorrespondenceIssueCategoryArgs, '_id' | 'isActive' | 'name'>>;
  updateCorrespondenceLibraryResponse?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceLibraryResponseType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCorrespondenceLibraryResponseArgs, '_id' | 'isActive' | 'name'>>;
  updateCorrespondencePerson?: Resolver<Types.Maybe<ResolversTypes['CorrespondencePersonType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCorrespondencePersonArgs, '_id' | 'name'>>;
  updateCorrespondenceQuestionnaire?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceQuestionnaireType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCorrespondenceQuestionnaireArgs, '_id' | 'isActive' | 'name'>>;
  updateCorrespondenceUserGroup?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdateCorrespondenceUserGroupArgs, '_id' | 'name'>>;
  updateDisciplinaryAction?: Resolver<Types.Maybe<ResolversTypes['DisciplinaryActionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateDisciplinaryActionArgs, '_id' | 'reason' | 'type'>>;
  updateDuty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateDutyArgs, 'id' | 'name'>>;
  updateDutyLocation?: Resolver<Types.Maybe<ResolversTypes['DutyLocationType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateDutyLocationArgs, 'dutyId' | 'id' | 'name'>>;
  updateDutyShift?: Resolver<Types.Maybe<ResolversTypes['DutyShiftType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateDutyShiftArgs, '_id' | 'dutyId' | 'name'>>;
  updateHrAiSettings?: Resolver<Types.Maybe<ResolversTypes['HrAiSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrAiSettingsArgs, 'values'>>;
  updateHrAudit?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrAuditArgs, '_id' | 'auditDate' | 'title' | 'version'>>;
  updateHrDocument?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrDocumentArgs, '_id' | 'category' | 'documentNo' | 'reviewIntervalMonths' | 'title' | 'version'>>;
  updateHrDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrDocumentRevisionArgs, '_id'>>;
  updateHrEmployee?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrEmployeeArgs, '_id' | 'name'>>;
  updateHrEmployeesUserGroup?: Resolver<Types.Maybe<ResolversTypes['HrUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrEmployeesUserGroupArgs, '_id' | 'name'>>;
  updateHrEmploymentSettings?: Resolver<Types.Maybe<ResolversTypes['HrEmploymentSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrEmploymentSettingsArgs, 'defaultProbationMonths'>>;
  updateHrKarkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunArgs, '_id' | 'name'>>;
  updateHrKarkunAudit?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunAuditArgs, '_id' | 'auditDate' | 'title' | 'version'>>;
  updateHrKarkunAuditChecklist?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditChecklistType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunAuditChecklistArgs, '_id' | 'isActive' | 'items' | 'name'>>;
  updateHrKarkunCompetence?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetenceType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunCompetenceArgs, '_id' | 'achievedOn' | 'level'>>;
  updateHrKarkunCompetency?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunCompetencyArgs, '_id' | 'category' | 'isActive' | 'name'>>;
  updateHrKarkunDocument?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunDocumentArgs, '_id' | 'category' | 'documentNo' | 'reviewIntervalMonths' | 'title' | 'version'>>;
  updateHrKarkunDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunDocumentRevisionArgs, '_id'>>;
  updateHrKarkunInductionTemplate?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionTemplateType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunInductionTemplateArgs, '_id' | 'isActive' | 'items' | 'name'>>;
  updateHrKarkunNcr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunNcrArgs, '_id' | 'description' | 'severity' | 'source' | 'title' | 'version'>>;
  updateHrKarkunNcrAction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunNcrActionArgs, 'actionId' | 'description' | 'dueDate' | 'ncrId'>>;
  updateHrKarkunQmsSettings?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunQmsSettingsArgs, 'expiryWarningDays'>>;
  updateHrKarkunSopRule?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunSopRuleArgs, '_id' | 'values' | 'version'>>;
  updateHrKarkunTrainingCourse?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunTrainingCourseArgs, '_id' | 'competencies' | 'deliveryType' | 'isActive' | 'title'>>;
  updateHrKarkunTrainingSession?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunTrainingSessionArgs, '_id' | 'scheduledOn' | 'version'>>;
  updateHrKarkunsUserGroup?: Resolver<Types.Maybe<ResolversTypes['HrUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrKarkunsUserGroupArgs, '_id' | 'name'>>;
  updateHrLoanRequest?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrLoanRequestArgs, '_id' | 'amount' | 'loanType' | 'version'>>;
  updateHrLoanWriteOff?: Resolver<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrLoanWriteOffArgs, '_id' | 'amount' | 'reason' | 'version'>>;
  updateHrQmsSettings?: Resolver<Types.Maybe<ResolversTypes['HrQmsSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrQmsSettingsArgs, 'expiryWarningDays' | 'trainingEffectivenessDays'>>;
  updateHrSopRule?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateHrSopRuleArgs, '_id' | 'values' | 'version'>>;
  updateInductionTemplate?: Resolver<Types.Maybe<ResolversTypes['InductionTemplateType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateInductionTemplateArgs, '_id' | 'isActive' | 'items' | 'name'>>;
  updateIssuanceForm?: Resolver<Types.Maybe<ResolversTypes['IssuanceForm']>, ParentType, ContextType, RequireFields<Types.MutationUpdateIssuanceFormArgs, '_id' | 'issueDate' | 'issuedBy' | 'issuedTo' | 'physicalStoreId'>>;
  updateItemCategory?: Resolver<Types.Maybe<ResolversTypes['ItemCategory']>, ParentType, ContextType, RequireFields<Types.MutationUpdateItemCategoryArgs, '_id' | 'name' | 'physicalStoreId'>>;
  updateJob?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateJobArgs, 'id' | 'name'>>;
  updateJobDefinitionSchedule?: Resolver<Types.Maybe<ResolversTypes['JobDefinitionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateJobDefinitionScheduleArgs, '_id' | 'schedule'>>;
  updateLastActiveTime?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updateLeaveType?: Resolver<Types.Maybe<ResolversTypes['LeaveTypeType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateLeaveTypeArgs, '_id' | 'allowCarryForward' | 'annualEntitlementDays' | 'isActive' | 'isPaid' | 'name'>>;
  updateLocation?: Resolver<Types.Maybe<ResolversTypes['Location']>, ParentType, ContextType, RequireFields<Types.MutationUpdateLocationArgs, '_id' | 'name' | 'physicalStoreId'>>;
  updateLoginTime?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updateMehfilCoordinationKarkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilCoordinationKarkunArgs, '_id' | 'cityLocationId' | 'name'>>;
  updateMehfilCoordinationLocation?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationLocationType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilCoordinationLocationArgs, '_id' | 'name'>>;
  updateMehfilCoordinationUserGroup?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilCoordinationUserGroupArgs, '_id' | 'name'>>;
  updateMehfilCoordinationVisit?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilCoordinationVisitArgs, '_id' | 'values' | 'version'>>;
  updateMehfilCoordinationVisitActionItem?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitActionItemType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilCoordinationVisitActionItemArgs, '_id' | 'values'>>;
  updateMehfilCoordinationVisitLocation?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitLocationType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilCoordinationVisitLocationArgs, '_id' | 'values' | 'version'>>;
  updateMehfilDuty?: Resolver<Types.Maybe<ResolversTypes['MehfilDutyType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateMehfilDutyArgs, '_id'>>;
  updateNcr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateNcrArgs, '_id' | 'description' | 'severity' | 'source' | 'title' | 'version'>>;
  updateNcrAction?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateNcrActionArgs, 'actionId' | 'description' | 'dueDate' | 'ncrId'>>;
  updateOrgLocation?: Resolver<Types.Maybe<ResolversTypes['OrgLocationType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateOrgLocationArgs, '_id' | 'name'>>;
  updateParkingCard?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateParkingCardArgs, '_id' | 'imageData'>>;
  updatePeopleTag?: Resolver<Types.Maybe<ResolversTypes['PeopleTagType']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePeopleTagArgs, '_id' | 'color' | 'moduleNames' | 'name' | 'textColor'>>;
  updatePhysicalStore?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePhysicalStoreArgs, 'id' | 'name'>>;
  updatePurchaseForm?: Resolver<Types.Maybe<ResolversTypes['PurchaseForm']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchaseFormArgs, '_id' | 'physicalStoreId' | 'purchaseDate' | 'purchasedBy' | 'receivedBy'>>;
  updatePurchasingCatalogItem?: Resolver<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingCatalogItemArgs, '_id' | 'name' | 'unit'>>;
  updatePurchasingInvoice?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingInvoiceArgs, '_id' | 'dueDate' | 'vendorInvoiceNo'>>;
  updatePurchasingOrder?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingOrderArgs, '_id' | 'lines' | 'orderDate' | 'vendorId' | 'version'>>;
  updatePurchasingPettyCashExpenseHead?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashExpenseHead']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingPettyCashExpenseHeadArgs, '_id' | 'name'>>;
  updatePurchasingPettyCashFund?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingPettyCashFundArgs, '_id' | 'custodianPersonId' | 'floatAmount' | 'name'>>;
  updatePurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingPettyCashVoucherArgs, '_id' | 'expenseHeadId' | 'lines' | 'voucherDate'>>;
  updatePurchasingProject?: Resolver<Types.Maybe<ResolversTypes['PurchasingProject']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingProjectArgs, '_id' | 'name' | 'version'>>;
  updatePurchasingQuote?: Resolver<Types.Maybe<ResolversTypes['PurchasingQuote']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingQuoteArgs, '_id' | 'lines' | 'quoteDate' | 'requisitionId' | 'vendorId' | 'version'>>;
  updatePurchasingRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingRequisitionArgs, '_id' | 'lines' | 'title' | 'version'>>;
  updatePurchasingUserGroup?: Resolver<Types.Maybe<ResolversTypes['PurchasingUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingUserGroupArgs, '_id' | 'name'>>;
  updatePurchasingVendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType, RequireFields<Types.MutationUpdatePurchasingVendorArgs, '_id' | 'name'>>;
  updateSalary?: Resolver<Types.Maybe<ResolversTypes['SalaryType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSalaryArgs, '_id'>>;
  updateSecurityArea?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityAreaArgs, '_id' | 'isActive' | 'name'>>;
  updateSecurityBooth?: Resolver<Types.Maybe<ResolversTypes['SecurityBoothType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityBoothArgs, '_id' | 'code' | 'name'>>;
  updateSecurityDrill?: Resolver<Types.Maybe<ResolversTypes['SecurityDrillType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityDrillArgs, '_id' | 'conductedAt' | 'drillType' | 'outcome' | 'title' | 'version'>>;
  updateSecurityEvent?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityEventArgs, '_id' | 'name'>>;
  updateSecurityEventDuty?: Resolver<Types.Maybe<ResolversTypes['SecurityEventDutyType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityEventDutyArgs, 'id' | 'name' | 'urduName'>>;
  updateSecurityEventLangarDish?: Resolver<Types.Maybe<ResolversTypes['SecurityEventLangarDishType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityEventLangarDishArgs, 'id' | 'name' | 'urduName'>>;
  updateSecurityEventLangarLocation?: Resolver<Types.Maybe<ResolversTypes['SecurityEventLangarLocationType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityEventLangarLocationArgs, 'id' | 'name' | 'urduName'>>;
  updateSecurityEventLessonsLearned?: Resolver<Types.Maybe<ResolversTypes['SecurityEventIncidentReportType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityEventLessonsLearnedArgs, 'eventId'>>;
  updateSecurityIncident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityIncidentArgs, '_id' | 'categoryId' | 'description' | 'occurredAt' | 'severity' | 'title' | 'version'>>;
  updateSecurityIncidentAction?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityIncidentActionArgs, 'actionId' | 'description' | 'dueDate' | 'incidentId' | 'type'>>;
  updateSecurityIncidentCategory?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentCategoryType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityIncidentCategoryArgs, '_id' | 'defaultSeverity' | 'isActive' | 'name'>>;
  updateSecurityIncidentInvestigation?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityIncidentInvestigationArgs, '_id' | 'version'>>;
  updateSecurityIncidentPerson?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityIncidentPersonArgs, 'entryId' | 'incidentId' | 'role'>>;
  updateSecurityInspection?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityInspectionArgs, '_id' | 'inspectionDate' | 'title' | 'version'>>;
  updateSecurityInspectionChecklist?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionChecklistType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityInspectionChecklistArgs, '_id' | 'isActive' | 'items' | 'name'>>;
  updateSecurityLostFoundItem?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityLostFoundItemArgs, '_id' | 'description' | 'occurredAt' | 'version'>>;
  updateSecurityQmsSettings?: Resolver<Types.Maybe<ResolversTypes['SecurityQmsSettingsType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityQmsSettingsArgs, 'drillIntervalDays' | 'restrictionExpiryWarningDays'>>;
  updateSecurityRestriction?: Resolver<Types.Maybe<ResolversTypes['SecurityRestrictionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityRestrictionArgs, '_id' | 'reason' | 'scope' | 'type' | 'version'>>;
  updateSecurityRisk?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityRiskArgs, '_id' | 'impact' | 'likelihood' | 'title' | 'version'>>;
  updateSecurityServerChannel?: Resolver<Types.Maybe<ResolversTypes['SecurityServerChannelType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityServerChannelArgs, '_id' | 'connection' | 'enabled' | 'name' | 'recognitionFps'>>;
  updateSecurityServerProfile?: Resolver<Types.Maybe<ResolversTypes['SecurityServerProfileType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityServerProfileArgs, '_id' | 'isTest' | 'name'>>;
  updateSecurityUserGroup?: Resolver<Types.Maybe<ResolversTypes['SecurityUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityUserGroupArgs, '_id' | 'name'>>;
  updateSecurityVisitor?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityVisitorArgs, '_id' | 'ehadDate' | 'name' | 'parentName' | 'referenceName'>>;
  updateSecurityVisitorNotes?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateSecurityVisitorNotesArgs, '_id'>>;
  updateStockAdjustment?: Resolver<Types.Maybe<ResolversTypes['StockAdjustment']>, ParentType, ContextType, RequireFields<Types.MutationUpdateStockAdjustmentArgs, '_id' | 'adjustedBy' | 'adjustmentDate' | 'isInflow' | 'physicalStoreId' | 'quantity'>>;
  updateStockItem?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType, RequireFields<Types.MutationUpdateStockItemArgs, '_id' | 'categoryId' | 'name' | 'physicalStoreId' | 'unitOfMeasurement'>>;
  updateStoreRequisition?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.MutationUpdateStoreRequisitionArgs, '_id' | 'lines' | 'physicalStoreId' | 'title' | 'version'>>;
  updateStoreUserGroup?: Resolver<Types.Maybe<ResolversTypes['StoreUserGroup']>, ParentType, ContextType, RequireFields<Types.MutationUpdateStoreUserGroupArgs, '_id' | 'name'>>;
  updateTeam?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateTeamArgs, 'dutyId' | 'id' | 'name'>>;
  updateTeamMemberDays?: Resolver<Types.Maybe<ResolversTypes['TeamType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateTeamMemberDaysArgs, 'daysOfWeek' | 'karkunId' | 'teamId'>>;
  updateTrainingCourse?: Resolver<Types.Maybe<ResolversTypes['TrainingCourseType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateTrainingCourseArgs, '_id' | 'competencies' | 'deliveryType' | 'isActive' | 'title'>>;
  updateTrainingSession?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateTrainingSessionArgs, '_id' | 'scheduledOn' | 'version'>>;
  updateUser?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateUserArgs, 'userId'>>;
  updateUserGroup?: Resolver<Types.Maybe<ResolversTypes['UserGroupType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateUserGroupArgs, '_id'>>;
  updateVendor?: Resolver<Types.Maybe<ResolversTypes['Vendor']>, ParentType, ContextType, RequireFields<Types.MutationUpdateVendorArgs, '_id' | 'physicalStoreId'>>;
  updateVisitorStay?: Resolver<Types.Maybe<ResolversTypes['VisitorStayType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateVisitorStayArgs, '_id' | 'fromDate' | 'toDate'>>;
  updateWorkspaceMonitoringProfile?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMonitoringProfileType']>, ParentType, ContextType, RequireFields<Types.MutationUpdateWorkspaceMonitoringProfileArgs, 'committeeId' | 'isTest' | 'name' | 'profileId'>>;
  verifyCompetence?: Resolver<Types.Maybe<ResolversTypes['EmployeeCompetenceType']>, ParentType, ContextType, RequireFields<Types.MutationVerifyCompetenceArgs, '_id'>>;
  verifyHrKarkunCompetence?: Resolver<Types.Maybe<ResolversTypes['HrKarkunCompetenceType']>, ParentType, ContextType, RequireFields<Types.MutationVerifyHrKarkunCompetenceArgs, '_id'>>;
  verifyHrKarkunNcr?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.MutationVerifyHrKarkunNcrArgs, '_id' | 'effective'>>;
  verifyNcr?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.MutationVerifyNcrArgs, '_id' | 'effective'>>;
  verifySecurityIncident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.MutationVerifySecurityIncidentArgs, '_id' | 'effective'>>;
  verifyStockItemLevel?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType, RequireFields<Types.MutationVerifyStockItemLevelArgs, '_id' | 'physicalStoreId'>>;
  voidPurchasingInvoice?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType, RequireFields<Types.MutationVoidPurchasingInvoiceArgs, '_id'>>;
  voidPurchasingPayment?: Resolver<Types.Maybe<ResolversTypes['PurchasingPayment']>, ParentType, ContextType, RequireFields<Types.MutationVoidPurchasingPaymentArgs, '_id' | 'reason'>>;
  voidPurchasingPettyCashVoucher?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.MutationVoidPurchasingPettyCashVoucherArgs, '_id' | 'reason'>>;
  voidPurchasingReceipt?: Resolver<Types.Maybe<ResolversTypes['PurchasingReceipt']>, ParentType, ContextType, RequireFields<Types.MutationVoidPurchasingReceiptArgs, '_id' | 'reason'>>;
  voidStoreReceipt?: Resolver<Types.Maybe<ResolversTypes['StoreReceipt']>, ParentType, ContextType, RequireFields<Types.MutationVoidStoreReceiptArgs, '_id' | 'physicalStoreId' | 'reason'>>;
  withdrawBonusRun?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.MutationWithdrawBonusRunArgs, '_id'>>;
  withdrawHrDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationWithdrawHrDocumentRevisionArgs, '_id'>>;
  withdrawHrKarkunDocumentRevision?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.MutationWithdrawHrKarkunDocumentRevisionArgs, '_id'>>;
  withdrawMyLeaveRequest?: Resolver<Types.Maybe<ResolversTypes['MyLeaveRequestType']>, ParentType, ContextType, RequireFields<Types.MutationWithdrawMyLeaveRequestArgs, '_id'>>;
  workspaceAbortDocumentUpload?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAbortDocumentUploadArgs, 'committeeId' | 'uploadId'>>;
  workspaceAbortMeetingAttachmentUpload?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAbortMeetingAttachmentUploadArgs, 'committeeId' | 'uploadId'>>;
  workspaceAddCommitteeMember?: Resolver<Types.Maybe<ResolversTypes['WorkspaceCommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAddCommitteeMemberArgs, 'committeeId' | 'karkunId'>>;
  workspaceAddMeetingAgendaItem?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAddMeetingAgendaItemArgs, 'committeeId' | 'input' | 'meetingId'>>;
  workspaceAddMehfilPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAddMehfilPermissionUserArgs, 'featureKey' | 'karkunId' | 'locationId' | 'permissionKey'>>;
  workspaceAddProjectParticipants?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAddProjectParticipantsArgs, 'committeeId' | 'personIds' | 'projectId'>>;
  workspaceAddTaskComment?: Resolver<Types.Maybe<ResolversTypes['WorkspaceTaskCommentType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceAddTaskCommentArgs, 'committeeId' | 'taskId' | 'text'>>;
  workspaceCancelMeeting?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCancelMeetingArgs, 'committeeId' | 'meetingId'>>;
  workspaceCancelPoll?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCancelPollArgs, 'committeeId' | 'pollId'>>;
  workspaceCastPollVote?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCastPollVoteArgs, 'answers' | 'committeeId' | 'pollId'>>;
  workspaceCheckInDocument?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCheckInDocumentArgs, 'committeeId' | 'documentId'>>;
  workspaceCheckOutDocument?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCheckOutDocumentArgs, 'committeeId' | 'documentId' | 'durationMinutes'>>;
  workspaceClosePoll?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceClosePollArgs, 'committeeId' | 'pollId'>>;
  workspaceCompleteDocumentUpload?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCompleteDocumentUploadArgs, 'committeeId' | 'uploadId'>>;
  workspaceCompleteMeeting?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCompleteMeetingArgs, 'committeeId' | 'meetingId'>>;
  workspaceCompleteMeetingAttachmentUpload?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingAttachmentType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCompleteMeetingAttachmentUploadArgs, 'committeeId' | 'uploadId'>>;
  workspaceCreateDocumentFolder?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateDocumentFolderArgs, 'committeeId' | 'name'>>;
  workspaceCreateDocumentUpload?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentUploadType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateDocumentUploadArgs, 'committeeId' | 'fileName' | 'size'>>;
  workspaceCreateMeeting?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateMeetingArgs, 'committeeId' | 'input'>>;
  workspaceCreateMeetingActionItem?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingActionItemType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateMeetingActionItemArgs, 'committeeId' | 'input' | 'meetingId'>>;
  workspaceCreateMeetingAttachmentUpload?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingUploadType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateMeetingAttachmentUploadArgs, 'committeeId' | 'fileName' | 'meetingId' | 'size'>>;
  workspaceCreatePoll?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreatePollArgs, 'committeeId' | 'input'>>;
  workspaceCreateProject?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateProjectArgs, 'committeeId' | 'input'>>;
  workspaceCreateTask?: Resolver<Types.Maybe<ResolversTypes['WorkspaceTaskType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceCreateTaskArgs, 'committeeId' | 'input'>>;
  workspaceDaAddDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DaDutyType']>>>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaAddDutiesArgs, 'locationId' | 'mehfilDutyIds'>>;
  workspaceDaAddDutyMember?: Resolver<Types.Maybe<ResolversTypes['DaDutyType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaAddDutyMemberArgs, 'dutyId' | 'karkunId' | 'locationId'>>;
  workspaceDaRemoveDuty?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaRemoveDutyArgs, 'dutyId' | 'locationId'>>;
  workspaceDaRemoveDutyMember?: Resolver<Types.Maybe<ResolversTypes['DaDutyType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaRemoveDutyMemberArgs, 'dutyId' | 'karkunId' | 'locationId'>>;
  workspaceDaSetAttendance?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaSetAttendanceArgs, 'date' | 'dutyId' | 'karkunId' | 'locationId'>>;
  workspaceDaSetDayOverride?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaSetDayOverrideArgs, 'date' | 'dutyId' | 'locationId'>>;
  workspaceDaUpdateDuty?: Resolver<Types.Maybe<ResolversTypes['DaDutyType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaUpdateDutyArgs, 'dutyId' | 'locationId'>>;
  workspaceDaUpdateDutyMember?: Resolver<Types.Maybe<ResolversTypes['DaDutyType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDaUpdateDutyMemberArgs, 'dutyId' | 'karkunId' | 'locationId'>>;
  workspaceDeleteDiscussionMessage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteDiscussionMessageArgs, 'committeeId' | 'messageId'>>;
  workspaceDeleteDocumentVersion?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteDocumentVersionArgs, 'committeeId' | 'documentId' | 'versionId'>>;
  workspaceDeleteMeeting?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteMeetingArgs, 'committeeId' | 'meetingId'>>;
  workspaceDeleteMeetingActionItem?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteMeetingActionItemArgs, 'actionItemId' | 'committeeId'>>;
  workspaceDeleteMeetingAttachment?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteMeetingAttachmentArgs, 'attachmentId' | 'committeeId'>>;
  workspaceDeletePoll?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeletePollArgs, 'committeeId' | 'pollId'>>;
  workspaceDeleteProject?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteProjectArgs, 'committeeId' | 'projectId'>>;
  workspaceDeleteTask?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteTaskArgs, 'committeeId' | 'taskId'>>;
  workspaceDeleteTaskComment?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDeleteTaskCommentArgs, 'commentId' | 'committeeId'>>;
  workspaceDocumentDownloadUrl?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentDownloadType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceDocumentDownloadUrlArgs, 'committeeId' | 'documentId'>>;
  workspaceEditDiscussionMessage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceEditDiscussionMessageArgs, 'committeeId' | 'messageId' | 'text'>>;
  workspaceEmptyDocumentTrash?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceEmptyDocumentTrashArgs, 'committeeId'>>;
  workspaceForceUnlockDocument?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceForceUnlockDocumentArgs, 'committeeId' | 'documentId'>>;
  workspaceJoinDiscussionVideoCall?: Resolver<Types.Maybe<ResolversTypes['DiscussionVideoCallType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceJoinDiscussionVideoCallArgs, 'committeeId'>>;
  workspaceJoinMeetingVideoCall?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingVideoCallType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceJoinMeetingVideoCallArgs, 'committeeId' | 'meetingId'>>;
  workspaceMarkDiscussionRead?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceMarkDiscussionReadArgs, 'committeeId' | 'upTo'>>;
  workspaceMarkMeetingAttendance?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceMarkMeetingAttendanceArgs, 'committeeId' | 'entries' | 'meetingId'>>;
  workspaceMeetingAttachmentDownloadUrl?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingDownloadType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceMeetingAttachmentDownloadUrlArgs, 'attachmentId' | 'committeeId'>>;
  workspaceMoveDocument?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceMoveDocumentArgs, 'committeeId' | 'documentId'>>;
  workspaceMoveDocumentFolder?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceMoveDocumentFolderArgs, 'committeeId' | 'folderId'>>;
  workspaceOpenPoll?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceOpenPollArgs, 'committeeId' | 'pollId'>>;
  workspacePurgeDocumentTrashItem?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspacePurgeDocumentTrashItemArgs, 'committeeId' | 'itemId'>>;
  workspaceReactToDiscussionMessage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceReactToDiscussionMessageArgs, 'committeeId' | 'emoji' | 'messageId' | 'shouldReact'>>;
  workspaceRemoveCommitteeMember?: Resolver<Types.Maybe<ResolversTypes['WorkspaceCommitteeType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRemoveCommitteeMemberArgs, 'committeeId' | 'karkunId'>>;
  workspaceRemoveMeetingAgendaItem?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRemoveMeetingAgendaItemArgs, 'agendaItemId' | 'committeeId' | 'meetingId'>>;
  workspaceRemoveMehfilPermissionUser?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRemoveMehfilPermissionUserArgs, 'featureKey' | 'locationId' | 'permissionKey' | 'userId'>>;
  workspaceRemoveProjectParticipant?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRemoveProjectParticipantArgs, 'committeeId' | 'personId' | 'projectId'>>;
  workspaceRenameDocumentFolder?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRenameDocumentFolderArgs, 'committeeId' | 'folderId' | 'name'>>;
  workspaceReopenMeeting?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceReopenMeetingArgs, 'committeeId' | 'meetingId'>>;
  workspaceReopenPoll?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceReopenPollArgs, 'closesAt' | 'committeeId' | 'pollId'>>;
  workspaceReorderMeetingAgenda?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceReorderMeetingAgendaArgs, 'agendaItemIds' | 'committeeId' | 'meetingId'>>;
  workspaceRespondToMeeting?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRespondToMeetingArgs, 'committeeId' | 'meetingId' | 'status'>>;
  workspaceRestoreDocumentTrashItem?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRestoreDocumentTrashItemArgs, 'committeeId' | 'itemId'>>;
  workspaceRestoreDocumentVersion?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceRestoreDocumentVersionArgs, 'committeeId' | 'documentId' | 'versionId'>>;
  workspaceSendDiscussionMessage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceSendDiscussionMessageArgs, 'committeeId' | 'text'>>;
  workspaceSetCommitteeMemberCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetCommitteeMemberCoordinatorArgs, 'committeeId' | 'isCoordinator' | 'karkunId'>>;
  workspaceSetDiscussionMessagePinned?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetDiscussionMessagePinnedArgs, 'committeeId' | 'messageId' | 'pinned'>>;
  workspaceSetDiscussionMessageStarred?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetDiscussionMessageStarredArgs, 'committeeId' | 'messageId' | 'starred'>>;
  workspaceSetMeetingActionItemStatus?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingActionItemType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetMeetingActionItemStatusArgs, 'actionItemId' | 'committeeId' | 'status'>>;
  workspaceSetMeetingMinutes?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetMeetingMinutesArgs, 'committeeId' | 'meetingId'>>;
  workspaceSetMeetingParticipantRole?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetMeetingParticipantRoleArgs, 'committeeId' | 'meetingId' | 'participantId' | 'role'>>;
  workspaceSetMeetingParticipants?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetMeetingParticipantsArgs, 'committeeId' | 'meetingId' | 'participantIds'>>;
  workspaceSetProjectStatus?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetProjectStatusArgs, 'committeeId' | 'projectId' | 'status'>>;
  workspaceSetTaskProgress?: Resolver<Types.Maybe<ResolversTypes['WorkspaceTaskType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetTaskProgressArgs, 'committeeId' | 'progress' | 'taskId'>>;
  workspaceSetTaskStatus?: Resolver<Types.Maybe<ResolversTypes['WorkspaceTaskType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceSetTaskStatusArgs, 'committeeId' | 'status' | 'taskId'>>;
  workspaceTrashDocument?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceTrashDocumentArgs, 'committeeId' | 'documentId'>>;
  workspaceTrashDocumentFolder?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceTrashDocumentFolderArgs, 'committeeId' | 'folderId'>>;
  workspaceUpdateDocument?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateDocumentArgs, 'committeeId' | 'documentId' | 'name'>>;
  workspaceUpdateMeeting?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateMeetingArgs, 'committeeId' | 'input' | 'meetingId'>>;
  workspaceUpdateMeetingActionItem?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingActionItemType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateMeetingActionItemArgs, 'actionItemId' | 'committeeId' | 'input'>>;
  workspaceUpdateMeetingAgendaItem?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateMeetingAgendaItemArgs, 'agendaItemId' | 'committeeId' | 'input' | 'meetingId'>>;
  workspaceUpdateMehfilDetails?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMehfilDetailsType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateMehfilDetailsArgs, 'locationId' | 'mehfilDetails'>>;
  workspaceUpdatePoll?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdatePollArgs, 'committeeId' | 'input' | 'pollId'>>;
  workspaceUpdateProject?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateProjectArgs, 'committeeId' | 'input' | 'projectId'>>;
  workspaceUpdateTask?: Resolver<Types.Maybe<ResolversTypes['WorkspaceTaskType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceUpdateTaskArgs, 'committeeId' | 'input' | 'taskId'>>;
  workspaceWithdrawPollVote?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.MutationWorkspaceWithdrawPollVoteArgs, 'committeeId' | 'pollId'>>;
}>;

export type MyAppraisalRatingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyAppraisalRatingType'] = ResolversParentTypes['MyAppraisalRatingType']> = ResolversObject<{
  comments?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rating?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ratingLabel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  weight?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type MyAppraisalTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyAppraisalType'] = ResolversParentTypes['MyAppraisalType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ackMethod?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employeeComments?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  improvements?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overallRating?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  periodFrom?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  periodTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ratings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyAppraisalRatingType']>>>, ParentType, ContextType>;
  reviewedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewerComments?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewerName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  strengths?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyAttendanceDayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyAttendanceDayType'] = ResolversParentTypes['MyAttendanceDayType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checkInAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  date?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dayOfWeek?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobEndTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobStartTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  leave?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locked?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  onRoster?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type MyBenefitLineTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyBenefitLineType'] = ResolversParentTypes['MyBenefitLineType']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paidSeparately?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type MyCompetenceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyCompetenceType'] = ResolversParentTypes['MyCompetenceType']> = ResolversObject<{
  achievedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competencyName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMandatory?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isRequired?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  requiredLevel?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyEmploymentDetailsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyEmploymentDetailsType'] = ResolversParentTypes['MyEmploymentDetailsType']> = ResolversObject<{
  confirmationDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employmentStartDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employmentStatus?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobEndTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobStartTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  probationEndDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reportsToName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  workingDays?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type MyEmploymentEventTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyEmploymentEventType'] = ResolversParentTypes['MyEmploymentEventType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  exitReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromJobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyHrDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyHrDocumentType'] = ResolversParentTypes['MyHrDocumentType']> = ResolversObject<{
  acknowledgedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedMethod?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  changeSummary?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  englishContent?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  revisionNo?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduContent?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyLeaveAdjustmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyLeaveAdjustmentType'] = ResolversParentTypes['MyLeaveAdjustmentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  days?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  leaveTypeName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  year?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type MyLeaveRequestTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyLeaveRequestType'] = ResolversParentTypes['MyLeaveRequestType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  days?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fromDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  halfDay?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  leaveTypeName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  toDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyLeaveTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyLeaveType'] = ResolversParentTypes['MyLeaveType']> = ResolversObject<{
  adjustments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyLeaveAdjustmentType']>>>, ParentType, ContextType>;
  balances?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['LeaveBalanceType']>>>, ParentType, ContextType>;
  requests?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyLeaveRequestType']>>>, ParentType, ContextType>;
  year?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type MyLoanTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyLoanType'] = ResolversParentTypes['MyLoanType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disbursedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  installmentAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  loanType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outstanding?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  settledOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startMonth?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyMehfilDetailsLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyMehfilDetailsLocationType'] = ResolversParentTypes['MyMehfilDetailsLocationType']> = ResolversObject<{
  hasWorkspace?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MyMehfilKarkunsLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyMehfilKarkunsLocationType'] = ResolversParentTypes['MyMehfilKarkunsLocationType']> = ResolversObject<{
  hasWorkspace?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MyMehfilPermissionsLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyMehfilPermissionsLocationType'] = ResolversParentTypes['MyMehfilPermissionsLocationType']> = ResolversObject<{
  hasWorkspace?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type MyPayLineTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyPayLineType'] = ResolversParentTypes['MyPayLineType']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type MyPayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyPayType'] = ResolversParentTypes['MyPayType']> = ResolversObject<{
  currentBenefits?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyBenefitLineType']>>>, ParentType, ContextType>;
  currentSalary?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  loanOutstanding?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  loans?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyLoanType']>>>, ParentType, ContextType>;
  salaries?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MySalaryType']>>>, ParentType, ContextType>;
  year?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type MySalaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MySalaryType'] = ResolversParentTypes['MySalaryType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  arrears?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  benefits?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyBenefitLineType']>>>, ParentType, ContextType>;
  bonuses?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyPayLineType']>>>, ParentType, ContextType>;
  closingLoan?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isCurrentMonth?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  loanDeduction?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  netPayment?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  newLoan?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  openingLoan?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  otherDeduction?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  salary?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type MyTrainingSessionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['MyTrainingSessionType'] = ResolversParentTypes['MyTrainingSessionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  courseTitle?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endsOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  scheduledOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  score?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainerName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  venue?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type NcrActionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['NcrActionType'] = ResolversParentTypes['NcrActionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  owner?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  ownerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type NcrTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['NcrType'] = ResolversParentTypes['NcrType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['NcrActionType']>>>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isRestricted?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  job?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ncrNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overdueActionCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  raisedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rootCause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  severity?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceRefId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifications?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['NcrVerificationType']>>>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type NcrVerificationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['NcrVerificationType'] = ResolversParentTypes['NcrVerificationType']> = ResolversObject<{
  effective?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type NotificationCountTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['NotificationCountType'] = ResolversParentTypes['NotificationCountType']> = ResolversObject<{
  committeeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  module?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unreadCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type NotificationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['NotificationType'] = ResolversParentTypes['NotificationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actorUserId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  committeeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  data?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isRead?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  module?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  recipientUserId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type OrgLocationFeaturePermissionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['OrgLocationFeaturePermissionType'] = ResolversParentTypes['OrgLocationFeaturePermissionType']> = ResolversObject<{
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Array<Types.Maybe<ResolversTypes['OrgLocationFeaturePermissionUserType']>>, ParentType, ContextType>;
}>;

export type OrgLocationFeaturePermissionUserTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['OrgLocationFeaturePermissionUserType'] = ResolversParentTypes['OrgLocationFeaturePermissionUserType']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type OrgLocationFeaturePermissionsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['OrgLocationFeaturePermissionsType'] = ResolversParentTypes['OrgLocationFeaturePermissionsType']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Array<Types.Maybe<ResolversTypes['OrgLocationFeaturePermissionType']>>, ParentType, ContextType>;
}>;

export type OrgLocationMehfilDetailsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['OrgLocationMehfilDetailsType'] = ResolversParentTypes['OrgLocationMehfilDetailsType']> = ResolversObject<{
  address?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendanceGeofenceMeters?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  latitude?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  lcdAvailability?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  longitude?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  mehfilStartYear?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  otherMehfilDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tabAvailability?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  timingDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type OrgLocationObserverStatTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['OrgLocationObserverStatType'] = ResolversParentTypes['OrgLocationObserverStatType']> = ResolversObject<{
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  observedCommitteeCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  observedCommitteeIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type OrgLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['OrgLocationType'] = ResolversParentTypes['OrgLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  allParentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CommitteeBasicType']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mehfilDetails?: Resolver<Types.Maybe<ResolversTypes['OrgLocationMehfilDetailsType']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  observerKarkunIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  observerStats?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['OrgLocationObserverStatType']>>>, ParentType, ContextType>;
  observers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonType']>>>, ParentType, ContextType>;
  parent?: Resolver<Types.Maybe<ResolversTypes['OrgLocationType']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PagedAuditLogTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedAuditLogType'] = ResolversParentTypes['PagedAuditLogType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AuditLogType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedBonusRunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedBonusRunType'] = ResolversParentTypes['PagedBonusRunType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BonusRunType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedCityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedCityType'] = ResolversParentTypes['PagedCityType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CityType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedCorrespondenceConversationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedCorrespondenceConversationType'] = ResolversParentTypes['PagedCorrespondenceConversationType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceConversationType']>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedCorrespondencePeghamTokenTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedCorrespondencePeghamTokenType'] = ResolversParentTypes['PagedCorrespondencePeghamTokenType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondencePeghamTokenType']>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedCorrespondencePersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedCorrespondencePersonType'] = ResolversParentTypes['PagedCorrespondencePersonType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondencePersonType']>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedEmployeeCompetenceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedEmployeeCompetenceType'] = ResolversParentTypes['PagedEmployeeCompetenceType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['EmployeeCompetenceType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedFreeFormCityResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedFreeFormCity'] = ResolversParentTypes['PagedFreeFormCity']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['FreeFormCityType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedFreeFormValueResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedFreeFormValue'] = ResolversParentTypes['PagedFreeFormValue']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['FreeFormValueType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrAppraisalTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrAppraisalType'] = ResolversParentTypes['PagedHrAppraisalType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAppraisalType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrAuditTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrAuditType'] = ResolversParentTypes['PagedHrAuditType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAuditType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrDocumentRevisionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrDocumentRevisionType'] = ResolversParentTypes['PagedHrDocumentRevisionType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrDocumentType'] = ResolversParentTypes['PagedHrDocumentType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrDocumentType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrEmployeeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrEmployeeType'] = ResolversParentTypes['PagedHrEmployeeType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrEmployeeType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrKarkunAuditTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrKarkunAuditType'] = ResolversParentTypes['PagedHrKarkunAuditType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAuditType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrKarkunCompetenceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrKarkunCompetenceType'] = ResolversParentTypes['PagedHrKarkunCompetenceType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetenceType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrKarkunDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrKarkunDocumentType'] = ResolversParentTypes['PagedHrKarkunDocumentType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrKarkunNcrTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrKarkunNcrType'] = ResolversParentTypes['PagedHrKarkunNcrType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunNcrType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrKarkunSopFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrKarkunSopFindingType'] = ResolversParentTypes['PagedHrKarkunSopFindingType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunSopFindingType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrKarkunTrainingSessionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrKarkunTrainingSessionType'] = ResolversParentTypes['PagedHrKarkunTrainingSessionType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrLoanTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrLoanType'] = ResolversParentTypes['PagedHrLoanType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrLoanType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrLoanWriteOffTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrLoanWriteOffType'] = ResolversParentTypes['PagedHrLoanWriteOffType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedHrSopFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedHrSopFindingType'] = ResolversParentTypes['PagedHrSopFindingType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrSopFindingType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedIssuanceFormResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedIssuanceForm'] = ResolversParentTypes['PagedIssuanceForm']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['IssuanceForm']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedJobLogsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedJobLogsType'] = ResolversParentTypes['PagedJobLogsType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobLogEntryType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedKarkunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedKarkunType'] = ResolversParentTypes['PagedKarkunType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedLeaveRequestTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedLeaveRequestType'] = ResolversParentTypes['PagedLeaveRequestType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['LeaveRequestType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedMehfilCoordinationVisitActionItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedMehfilCoordinationVisitActionItemType'] = ResolversParentTypes['PagedMehfilCoordinationVisitActionItemType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationVisitActionItemType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedMehfilCoordinationVisitTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedMehfilCoordinationVisitType'] = ResolversParentTypes['PagedMehfilCoordinationVisitType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedMehfilLocationKarkunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedMehfilLocationKarkunType'] = ResolversParentTypes['PagedMehfilLocationKarkunType']> = ResolversObject<{
  data?: Resolver<Array<ResolversTypes['MehfilLocationKarkunType']>, ParentType, ContextType>;
  totalResults?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type PagedNcrTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedNcrType'] = ResolversParentTypes['PagedNcrType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['NcrType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPeopleTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPeopleType'] = ResolversParentTypes['PagedPeopleType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPickerPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPickerPersonType'] = ResolversParentTypes['PagedPickerPersonType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PickerPersonType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchaseFormResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchaseForm'] = ResolversParentTypes['PagedPurchaseForm']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchaseForm']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingCatalogItemsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingCatalogItems'] = ResolversParentTypes['PagedPurchasingCatalogItems']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingInvoicesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingInvoices'] = ResolversParentTypes['PagedPurchasingInvoices']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingInvoice']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingOrdersResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingOrders'] = ResolversParentTypes['PagedPurchasingOrders']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingOrder']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingPaymentsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingPayments'] = ResolversParentTypes['PagedPurchasingPayments']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPayment']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingPettyCashExpenseHeadsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingPettyCashExpenseHeads'] = ResolversParentTypes['PagedPurchasingPettyCashExpenseHeads']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPettyCashExpenseHead']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingPettyCashFundsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingPettyCashFunds'] = ResolversParentTypes['PagedPurchasingPettyCashFunds']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingPettyCashReplenishmentsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingPettyCashReplenishments'] = ResolversParentTypes['PagedPurchasingPettyCashReplenishments']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPettyCashReplenishment']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingPettyCashVouchersResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingPettyCashVouchers'] = ResolversParentTypes['PagedPurchasingPettyCashVouchers']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingProjectsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingProjects'] = ResolversParentTypes['PagedPurchasingProjects']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingProject']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingQuotesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingQuotes'] = ResolversParentTypes['PagedPurchasingQuotes']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingQuote']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingReceiptsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingReceipts'] = ResolversParentTypes['PagedPurchasingReceipts']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingReceipt']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingRequisitionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingRequisitions'] = ResolversParentTypes['PagedPurchasingRequisitions']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingRequisition']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedPurchasingVendorsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedPurchasingVendors'] = ResolversParentTypes['PagedPurchasingVendors']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingVendor']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSalaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSalaryType'] = ResolversParentTypes['PagedSalaryType']> = ResolversObject<{
  salaries?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SalaryType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedScheduledJobsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedScheduledJobsType'] = ResolversParentTypes['PagedScheduledJobsType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ScheduledJobType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityCardPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityCardPersonType'] = ResolversParentTypes['PagedSecurityCardPersonType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityCardPersonType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityDrillTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityDrillType'] = ResolversParentTypes['PagedSecurityDrillType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityDrillType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityIncidentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityIncidentType'] = ResolversParentTypes['PagedSecurityIncidentType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityInspectionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityInspectionType'] = ResolversParentTypes['PagedSecurityInspectionType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityInspectionType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityLogTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityLogType'] = ResolversParentTypes['PagedSecurityLogType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityLogType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityLostFoundItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityLostFoundItemType'] = ResolversParentTypes['PagedSecurityLostFoundItemType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityRestrictionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityRestrictionType'] = ResolversParentTypes['PagedSecurityRestrictionType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityRestrictionType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityRiskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityRiskType'] = ResolversParentTypes['PagedSecurityRiskType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityRiskType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityServerAlertGroupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityServerAlertGroupType'] = ResolversParentTypes['PagedSecurityServerAlertGroupType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityServerAlertGroupType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityServerAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityServerAlertType'] = ResolversParentTypes['PagedSecurityServerAlertType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityServerAlertType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedSecurityServerProfileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedSecurityServerProfileType'] = ResolversParentTypes['PagedSecurityServerProfileType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityServerProfileType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedStockAdjustmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedStockAdjustment'] = ResolversParentTypes['PagedStockAdjustment']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StockAdjustment']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedStockItemResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedStockItem'] = ResolversParentTypes['PagedStockItem']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StockItem']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedStoreOrdersResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedStoreOrders'] = ResolversParentTypes['PagedStoreOrders']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreOrder']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedStoreReceiptsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedStoreReceipts'] = ResolversParentTypes['PagedStoreReceipts']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreReceipt']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedTrainingSessionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedTrainingSessionType'] = ResolversParentTypes['PagedTrainingSessionType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingSessionType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedUserGroupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedUserGroupType'] = ResolversParentTypes['PagedUserGroupType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['UserGroupType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedUserTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedUserType'] = ResolversParentTypes['PagedUserType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['UserType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedVisitorCardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedVisitorCardType'] = ResolversParentTypes['PagedVisitorCardType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedVisitorReportTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedVisitorReportType'] = ResolversParentTypes['PagedVisitorReportType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorReportRowType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedVisitorStayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedVisitorStayType'] = ResolversParentTypes['PagedVisitorStayType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorStayType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedVisitorTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedVisitorType'] = ResolversParentTypes['PagedVisitorType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceDocumentType'] = ResolversParentTypes['PagedWorkspaceDocumentType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceMeetingActionItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceMeetingActionItemType'] = ResolversParentTypes['PagedWorkspaceMeetingActionItemType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingActionItemType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceMeetingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceMeetingType'] = ResolversParentTypes['PagedWorkspaceMeetingType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceMonitoringAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceMonitoringAlertType'] = ResolversParentTypes['PagedWorkspaceMonitoringAlertType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMonitoringAlertType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceMonitoringProfileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceMonitoringProfileType'] = ResolversParentTypes['PagedWorkspaceMonitoringProfileType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMonitoringProfileType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceNightStayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceNightStayType'] = ResolversParentTypes['PagedWorkspaceNightStayType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceNightStayType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspacePollTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspacePollType'] = ResolversParentTypes['PagedWorkspacePollType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceProjectTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceProjectType'] = ResolversParentTypes['PagedWorkspaceProjectType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceProjectType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceTaskCommentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceTaskCommentType'] = ResolversParentTypes['PagedWorkspaceTaskCommentType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceTaskCommentType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PagedWorkspaceTaskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PagedWorkspaceTaskType'] = ResolversParentTypes['PagedWorkspaceTaskType']> = ResolversObject<{
  data?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceTaskType']>>>, ParentType, ContextType>;
  totalResults?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PeopleRegistrationImageSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PeopleRegistrationImageSettingsType'] = ResolversParentTypes['PeopleRegistrationImageSettingsType']> = ResolversObject<{
  defaults?: Resolver<Types.Maybe<ResolversTypes['PeopleRegistrationImageSettingsValuesType']>, ParentType, ContextType>;
  minDetectionScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minFacePixels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFacePose?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minSharpness?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PeopleRegistrationImageSettingsValuesTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PeopleRegistrationImageSettingsValuesType'] = ResolversParentTypes['PeopleRegistrationImageSettingsValuesType']> = ResolversObject<{
  minDetectionScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minFacePixels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFacePose?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minSharpness?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PeopleSearchFaceSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PeopleSearchFaceSettingsType'] = ResolversParentTypes['PeopleSearchFaceSettingsType']> = ResolversObject<{
  defaults?: Resolver<Types.Maybe<ResolversTypes['PeopleSearchFaceSettingsValuesType']>, ParentType, ContextType>;
  matchThreshold?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minDetectionScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minFacePixels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFacePose?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minMatchMargin?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minSharpness?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PeopleSearchFaceSettingsValuesTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PeopleSearchFaceSettingsValuesType'] = ResolversParentTypes['PeopleSearchFaceSettingsValuesType']> = ResolversObject<{
  matchThreshold?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minDetectionScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minFacePixels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFacePose?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minMatchMargin?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minSharpness?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PeopleTagTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PeopleTagType'] = ResolversParentTypes['PeopleTagType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  color?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  moduleNames?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  textColor?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PersonBasicSharedDataTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonBasicSharedDataType'] = ResolversParentTypes['PersonBasicSharedDataType']> = ResolversObject<{
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber2?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PersonBasicTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonBasicType'] = ResolversParentTypes['PersonBasicType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sharedData?: Resolver<Types.Maybe<ResolversTypes['PersonBasicSharedDataType']>, ParentType, ContextType>;
}>;

export type PersonEmployeeDataTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonEmployeeDataType'] = ResolversParentTypes['PersonEmployeeDataType']> = ResolversObject<{
  bankAccountDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  benefits?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BenefitLineType']>>>, ParentType, ContextType>;
  confirmationDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employmentEndDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employmentStartDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  employmentStatus?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  job?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  probationEndDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reportsTo?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  reportsToPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  salary?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  workingDays?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type PersonHrDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonHrDocumentType'] = ResolversParentTypes['PersonHrDocumentType']> = ResolversObject<{
  acknowledgement?: Resolver<Types.Maybe<ResolversTypes['HrDocumentAcknowledgementType']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PersonHrKarkunDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonHrKarkunDocumentType'] = ResolversParentTypes['PersonHrKarkunDocumentType']> = ResolversObject<{
  acknowledgement?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentAcknowledgementType']>, ParentType, ContextType>;
  document?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PersonImageVectorDataTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonImageVectorDataType'] = ResolversParentTypes['PersonImageVectorDataType']> = ResolversObject<{
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PersonKarkunDataTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonKarkunDataType'] = ResolversParentTypes['PersonKarkunDataType']> = ResolversObject<{
  attachmentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  attachments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['Attachment']>>>, ParentType, ContextType>;
  cityLocation?: Resolver<Types.Maybe<ResolversTypes['ReferenceOrgLocationType']>, ParentType, ContextType>;
  cityLocationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ehadKarkun?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  ehadPermissionDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastTarteebDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mehfilLocation?: Resolver<Types.Maybe<ResolversTypes['ReferenceOrgLocationType']>, ParentType, ContextType>;
  mehfilLocationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mehfilRaabta?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  msLastVisitDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  msRaabta?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  teams?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TeamType']>>>, ParentType, ContextType>;
}>;

export type PersonRelationCountTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonRelationCountType'] = ResolversParentTypes['PersonRelationCountType']> = ResolversObject<{
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type PersonRelationCountsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonRelationCounts'] = ResolversParentTypes['PersonRelationCounts']> = ResolversObject<{
  counts?: Resolver<Array<ResolversTypes['PersonRelationCountType']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  total?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type PersonSharedDataTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonSharedDataType'] = ResolversParentTypes['PersonSharedDataType']> = ResolversObject<{
  birthDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bloodGroup?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber2?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currentAddress?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deathDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  educationalQualification?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ehadDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  emailAddress?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageVectorData?: Resolver<Types.Maybe<ResolversTypes['PersonImageVectorDataType']>, ParentType, ContextType>;
  meansOfEarning?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permanentAddress?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  referenceName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tagIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  tags?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PeopleTagType']>>>, ParentType, ContextType>;
}>;

export type PersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonType'] = ResolversParentTypes['PersonType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dataSource?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isEmployee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isKarkun?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isVisitor?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkunData?: Resolver<Types.Maybe<ResolversTypes['PersonKarkunDataType']>, ParentType, ContextType>;
  sharedData?: Resolver<Types.Maybe<ResolversTypes['PersonSharedDataType']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorData?: Resolver<Types.Maybe<ResolversTypes['PersonVisitorDataType']>, ParentType, ContextType>;
}>;

export type PersonVisitorDataTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PersonVisitorDataType'] = ResolversParentTypes['PersonVisitorDataType']> = ResolversObject<{
  city?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  country?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  criminalRecord?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  otherNotes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface PhoneNumberScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['PhoneNumber'], any> {
  name: 'PhoneNumber';
}

export type PhysicalStoreResolvers<ContextType = any, ParentType extends ResolversParentTypes['PhysicalStore'] = ResolversParentTypes['PhysicalStore']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  address?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PickerPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PickerPersonType'] = ResolversParentTypes['PickerPersonType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasUserAccount?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface PostalCodeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['PostalCode'], any> {
  name: 'PostalCode';
}

export type PurchaseFormResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchaseForm'] = ResolversParentTypes['PurchaseForm']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attachmentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  attachments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['Attachment']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ItemWithQuantityAndPrice']>>>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purchaseDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purchasedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refLocation?: Resolver<Types.Maybe<ResolversTypes['Location']>, ParentType, ContextType>;
  refPhysicalStore?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType>;
  refPurchasedBy?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  refReceivedBy?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  refVendor?: Resolver<Types.Maybe<ResolversTypes['Vendor']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingAttachmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingAttachment'] = ResolversParentTypes['PurchasingAttachment']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingAttachmentDownloadResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingAttachmentDownload'] = ResolversParentTypes['PurchasingAttachmentDownload']> = ResolversObject<{
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingAttachmentUploadResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingAttachmentUpload'] = ResolversParentTypes['PurchasingAttachmentUpload']> = ResolversObject<{
  contentType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingCatalogItemResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingCatalogItem'] = ResolversParentTypes['PurchasingCatalogItem']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  company?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  defaultUnitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastUnitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  lastVendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingDashboardResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingDashboard'] = ResolversParentTypes['PurchasingDashboard']> = ResolversObject<{
  openOrders?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ordersAwaitingApproval?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overdueAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  overdueInvoices?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  requisitionsAwaitingApproval?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  totalPayable?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingGroupMemberResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingGroupMember'] = ResolversParentTypes['PurchasingGroupMember']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingInvoiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingInvoice'] = ResolversParentTypes['PurchasingInvoice']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  balance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  invoiceDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isDisputed?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingInvoiceLine']>>>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  orders?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingOrder']>>>, ParentType, ContextType>;
  paidAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  subtotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  taxTotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendorInvoiceNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingInvoiceLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingInvoiceLine'] = ResolversParentTypes['PurchasingInvoiceLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  internalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderLineId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  taxRate?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingLedgerEntryResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingLedgerEntry'] = ResolversParentTypes['PurchasingLedgerEntry']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  balance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  date?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reference?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingMonthlySpendingResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingMonthlySpending'] = ResolversParentTypes['PurchasingMonthlySpending']> = ResolversObject<{
  invoiceCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingOpenOrderResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingOpenOrder'] = ResolversParentTypes['PurchasingOpenOrder']> = ResolversObject<{
  expectedDeliveryDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outstandingValue?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingOrderResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingOrder'] = ResolversParentTypes['PurchasingOrder']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deliveryAddress?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  discount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  expectedDeliveryDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalSourceId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingOrderLine']>>>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paymentTermsDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  quoteId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requisitionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sentAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sentBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shipping?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  subtotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  taxTotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingOrderLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingOrderLine'] = ResolversParentTypes['PurchasingOrderLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  internalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  invoicedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  receivedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  requisitionLineId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  taxRate?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingPayablesAgingRowResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPayablesAgingRow'] = ResolversParentTypes['PurchasingPayablesAgingRow']> = ResolversObject<{
  current?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  days1To30?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  days31To60?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  days61Plus?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingPaymentResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPayment'] = ResolversParentTypes['PurchasingPayment']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  allocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPaymentAllocation']>>>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  method?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paymentDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reference?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingPaymentAllocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPaymentAllocation'] = ResolversParentTypes['PurchasingPaymentAllocation']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  invoice?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType>;
  invoiceId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingPermissionAssignmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPermissionAssignment'] = ResolversParentTypes['PurchasingPermissionAssignment']> = ResolversObject<{
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPermissionCommitteeHolder']>>>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPermissionGroupHolder']>>>, ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPermissionHolder']>>>, ParentType, ContextType>;
}>;

export type PurchasingPermissionCommitteeHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPermissionCommitteeHolder'] = ResolversParentTypes['PurchasingPermissionCommitteeHolder']> = ResolversObject<{
  committeeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type PurchasingPermissionGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPermissionGroup'] = ResolversParentTypes['PurchasingPermissionGroup']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPermissionAssignment']>>>, ParentType, ContextType>;
}>;

export type PurchasingPermissionGroupHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPermissionGroupHolder'] = ResolversParentTypes['PurchasingPermissionGroupHolder']> = ResolversObject<{
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type PurchasingPermissionHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPermissionHolder'] = ResolversParentTypes['PurchasingPermissionHolder']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashExpenseHeadResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashExpenseHead'] = ResolversParentTypes['PurchasingPettyCashExpenseHead']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  inUse?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashFundResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashFund'] = ResolversParentTypes['PurchasingPettyCashFund']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  balance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  custodian?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  custodianPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  floatAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  perTransactionLimit?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashLedgerResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashLedger'] = ResolversParentTypes['PurchasingPettyCashLedger']> = ResolversObject<{
  closingBalance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  heads?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPettyCashLedgerHead']>>>, ParentType, ContextType>;
  openingBalance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  replenishmentTotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  voucherTotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashLedgerHeadResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashLedgerHead'] = ResolversParentTypes['PurchasingPettyCashLedgerHead']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashReplenishmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashReplenishment'] = ResolversParentTypes['PurchasingPettyCashReplenishment']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countedCash?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fund?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>, ParentType, ContextType>;
  fundId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  variance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  voucherIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashVoucherResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashVoucher'] = ResolversParentTypes['PurchasingPettyCashVoucher']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expenseHead?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashExpenseHead']>, ParentType, ContextType>;
  expenseHeadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fund?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>, ParentType, ContextType>;
  fundId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucherLine']>>>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  payee?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purpose?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  replenishmentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  voidReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voucherDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingPettyCashVoucherLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingPettyCashVoucherLine'] = ResolversParentTypes['PurchasingPettyCashVoucherLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  stockItemName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingProjectResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingProject'] = ResolversParentTypes['PurchasingProject']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  budget?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  summary?: Resolver<Types.Maybe<ResolversTypes['PurchasingProjectSummary']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingProjectDashboardResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingProjectDashboard'] = ResolversParentTypes['PurchasingProjectDashboard']> = ResolversObject<{
  invoices?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingProjectInvoice']>>>, ParentType, ContextType>;
  orders?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingOrder']>>>, ParentType, ContextType>;
  payments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingProjectPayment']>>>, ParentType, ContextType>;
  project?: Resolver<Types.Maybe<ResolversTypes['PurchasingProject']>, ParentType, ContextType>;
  quotes?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingQuote']>>>, ParentType, ContextType>;
  receipts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingReceipt']>>>, ParentType, ContextType>;
  requisitions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingRequisition']>>>, ParentType, ContextType>;
  summary?: Resolver<Types.Maybe<ResolversTypes['PurchasingProjectSummary']>, ParentType, ContextType>;
  vendorSpending?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingProjectVendorSpending']>>>, ParentType, ContextType>;
}>;

export type PurchasingProjectInvoiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingProjectInvoice'] = ResolversParentTypes['PurchasingProjectInvoice']> = ResolversObject<{
  invoice?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType>;
  projectPaid?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  projectTotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingProjectPaymentResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingProjectPayment'] = ResolversParentTypes['PurchasingProjectPayment']> = ResolversObject<{
  payment?: Resolver<Types.Maybe<ResolversTypes['PurchasingPayment']>, ParentType, ContextType>;
  projectAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingProjectSummaryResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingProjectSummary'] = ResolversParentTypes['PurchasingProjectSummary']> = ResolversObject<{
  budget?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  budgetRemaining?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  estimated?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  invoiced?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  orderCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ordered?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  outstanding?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  paid?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  received?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  requisitionCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingProjectVendorSpendingResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingProjectVendorSpending'] = ResolversParentTypes['PurchasingProjectVendorSpending']> = ResolversObject<{
  invoiced?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  ordered?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  paid?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingQuoteResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingQuote'] = ResolversParentTypes['PurchasingQuote']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingQuoteLine']>>>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quoteDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reference?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requisitionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  validUntil?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingQuoteLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingQuoteLine'] = ResolversParentTypes['PurchasingQuoteLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  internalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  requisitionLineId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingReceiptResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingReceipt'] = ResolversParentTypes['PurchasingReceipt']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deliveryNoteNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalSourceId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingReceiptLine']>>>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  order?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType>;
  orderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedByPerson?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  receivedDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingReceiptLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingReceiptLine'] = ResolversParentTypes['PurchasingReceiptLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderLineId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  rejectedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingRequisitionResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingRequisition'] = ResolversParentTypes['PurchasingRequisition']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  estimatedTotal?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  externalSourceId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingRequisitionLine']>>>, ParentType, ContextType>;
  neededBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  project?: Resolver<Types.Maybe<ResolversTypes['PurchasingProject']>, ParentType, ContextType>;
  projectId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purpose?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requestedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requestedByPerson?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  requestedFor?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  submittedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type PurchasingRequisitionLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingRequisitionLine'] = ResolversParentTypes['PurchasingRequisitionLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  estimatedUnitPrice?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  internalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingUserGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingUserGroup'] = ResolversParentTypes['PurchasingUserGroup']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingGroupMember']>>>, ParentType, ContextType>;
}>;

export type PurchasingVendorResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingVendor'] = ResolversParentTypes['PurchasingVendor']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  address?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bankAccountNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bankAccountTitle?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bankName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactPerson?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paymentTermsDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  phone?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  taxId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PurchasingVendorLedgerResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingVendorLedger'] = ResolversParentTypes['PurchasingVendorLedger']> = ResolversObject<{
  closingBalance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  entries?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingLedgerEntry']>>>, ParentType, ContextType>;
  openingBalance?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type PurchasingVendorSpendingResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasingVendorSpending'] = ResolversParentTypes['PurchasingVendorSpending']> = ResolversObject<{
  invoiceCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  paidAmount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  vendor?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType>;
  vendorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type QmsAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsAlertType'] = ResolversParentTypes['QmsAlertType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type QmsAppraisalFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsAppraisalFiguresType'] = ResolversParentTypes['QmsAppraisalFiguresType']> = ResolversObject<{
  appraised?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  coveragePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  probationWithoutAppraisal?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type QmsCapaFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsCapaFiguresType'] = ResolversParentTypes['QmsCapaFiguresType']> = ResolversObject<{
  awaitingClosure?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  openNcrs?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overdueActions?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type QmsCompetenceFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsCompetenceFiguresType'] = ResolversParentTypes['QmsCompetenceFiguresType']> = ResolversObject<{
  coveragePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  expired?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  expiring?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  met?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  missing?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  required?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type QmsDashboardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsDashboardType'] = ResolversParentTypes['QmsDashboardType']> = ResolversObject<{
  alerts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['QmsAlertType']>>>, ParentType, ContextType>;
  appraisals?: Resolver<Types.Maybe<ResolversTypes['QmsAppraisalFiguresType']>, ParentType, ContextType>;
  asOf?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  capa?: Resolver<Types.Maybe<ResolversTypes['QmsCapaFiguresType']>, ParentType, ContextType>;
  competence?: Resolver<Types.Maybe<ResolversTypes['QmsCompetenceFiguresType']>, ParentType, ContextType>;
  documents?: Resolver<Types.Maybe<ResolversTypes['QmsDocumentFiguresType']>, ParentType, ContextType>;
  headcount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  people?: Resolver<Types.Maybe<ResolversTypes['QmsPeopleFiguresType']>, ParentType, ContextType>;
  perJob?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['QmsJobFiguresType']>>>, ParentType, ContextType>;
  training?: Resolver<Types.Maybe<ResolversTypes['QmsTrainingFiguresType']>, ParentType, ContextType>;
}>;

export type QmsDocumentFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsDocumentFiguresType'] = ResolversParentTypes['QmsDocumentFiguresType']> = ResolversObject<{
  acknowledged?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  acknowledgementPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  active?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  audience?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  reviewDue?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type QmsJobFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsJobFiguresType'] = ResolversParentTypes['QmsJobFiguresType']> = ResolversObject<{
  coveragePercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  employees?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  expired?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  job?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  met?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  missing?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  required?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type QmsPeopleFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsPeopleFiguresType'] = ResolversParentTypes['QmsPeopleFiguresType']> = ResolversObject<{
  exits?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  probationConfirmed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  probationExited?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  probationPassPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  turnoverPercent?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type QmsTrainingFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['QmsTrainingFiguresType'] = ResolversParentTypes['QmsTrainingFiguresType']> = ResolversObject<{
  effectivenessDue?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  peopleTrained?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sessionsCompleted?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  adminFaceRecognitionSettings?: Resolver<Types.Maybe<ResolversTypes['FaceRecognitionSettingsType']>, ParentType, ContextType>;
  adminKarkunLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AdminKarkunLocationType']>>>, ParentType, ContextType>;
  adminPeopleRegistrationImageSettings?: Resolver<Types.Maybe<ResolversTypes['PeopleRegistrationImageSettingsType']>, ParentType, ContextType>;
  adminPeopleSearchFaceSettings?: Resolver<Types.Maybe<ResolversTypes['PeopleSearchFaceSettingsType']>, ParentType, ContextType>;
  adminSampleDataStatus?: Resolver<Types.Maybe<ResolversTypes['AdminSampleDataStatus']>, ParentType, ContextType>;
  allAccessiblePhysicalStores?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PhysicalStore']>>>, ParentType, ContextType>;
  allAppraisalTemplates?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AppraisalTemplateType']>>>, ParentType, ContextType>;
  allAuditChecklists?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['AuditChecklistType']>>>, ParentType, ContextType>;
  allBenefitTypes?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BenefitTypeType']>>>, ParentType, ContextType>;
  allBonusTypes?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BonusTypeType']>>>, ParentType, ContextType>;
  allCities?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CityType']>>>, ParentType, ContextType>;
  allCityMehfils?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CityMehfilType']>>>, ParentType, ContextType>;
  allCommitteeFeatures?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CommitteeFeatureType']>>>, ParentType, ContextType>;
  allCompetencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CompetencyType']>>>, ParentType, ContextType>;
  allDutyLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyLocationType']>>>, ParentType, ContextType>;
  allDutyShifts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyShiftType']>>>, ParentType, ContextType>;
  allHrDocuments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrDocumentType']>>>, ParentType, ContextType>;
  allHrKarkunAuditChecklists?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAuditChecklistType']>>>, ParentType, ContextType>;
  allHrKarkunCompetencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetencyType']>>>, ParentType, ContextType>;
  allHrKarkunDocumentDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyType']>>>, ParentType, ContextType>;
  allHrKarkunDocumentTeams?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TeamType']>>>, ParentType, ContextType>;
  allHrKarkunDocuments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>>>, ParentType, ContextType>;
  allHrKarkunInductionTemplates?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunInductionTemplateType']>>>, ParentType, ContextType>;
  allHrKarkunTrainingCourses?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingCourseType']>>>, ParentType, ContextType>;
  allInductionTemplates?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['InductionTemplateType']>>>, ParentType, ContextType>;
  allJobDefinitions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobDefinitionType']>>>, ParentType, ContextType>;
  allJobs?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['JobType']>>>, ParentType, ContextType>;
  allLeaveTypes?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['LeaveTypeType']>>>, ParentType, ContextType>;
  allMSDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyType']>>>, ParentType, ContextType>;
  allMehfilCoordinationLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationLocationType']>>>, ParentType, ContextType>;
  allMehfilCoordinationTeamMembers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationTeamMemberType']>>>, ParentType, ContextType>;
  allMehfilDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilDutyType']>>>, ParentType, ContextType>;
  allOrgLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['OrgLocationType']>>>, ParentType, ContextType>;
  allPeopleTags?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PeopleTagType']>>>, ParentType, ContextType>;
  allSecurityAreas?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityAreaType']>>>, ParentType, ContextType>;
  allSecurityBooths?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityBoothType']>>>, ParentType, ContextType>;
  allSecurityEventDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventDutyType']>>>, ParentType, ContextType, Partial<Types.QueryAllSecurityEventDutiesArgs>>;
  allSecurityEventLangarDishes?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventLangarDishType']>>>, ParentType, ContextType>;
  allSecurityEventLangarLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventLangarLocationType']>>>, ParentType, ContextType>;
  allSecurityEvents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventType']>>>, ParentType, ContextType>;
  allSecurityIncidentCategories?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentCategoryType']>>>, ParentType, ContextType>;
  allSecurityInspectionChecklists?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityInspectionChecklistType']>>>, ParentType, ContextType>;
  allSecurityServerChannels?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityServerChannelType']>>>, ParentType, ContextType, Partial<Types.QueryAllSecurityServerChannelsArgs>>;
  allTeams?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TeamType']>>>, ParentType, ContextType>;
  allTrainingCourses?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingCourseType']>>>, ParentType, ContextType>;
  appraisalById?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.QueryAppraisalByIdArgs, '_id'>>;
  appraisalsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAppraisalType']>>>, ParentType, ContextType, RequireFields<Types.QueryAppraisalsByPersonIdArgs, 'personId'>>;
  bonusLinesByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BonusLineType']>>>, ParentType, ContextType, RequireFields<Types.QueryBonusLinesByPersonIdArgs, 'personId'>>;
  bonusRunById?: Resolver<Types.Maybe<ResolversTypes['BonusRunType']>, ParentType, ContextType, RequireFields<Types.QueryBonusRunByIdArgs, '_id'>>;
  checkSecurityRestrictions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityRestrictionMatchType']>>>, ParentType, ContextType, Partial<Types.QueryCheckSecurityRestrictionsArgs>>;
  cityById?: Resolver<Types.Maybe<ResolversTypes['CityType']>, ParentType, ContextType, RequireFields<Types.QueryCityByIdArgs, '_id'>>;
  cityMehfilsByCityId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CityMehfilType']>>>, ParentType, ContextType, RequireFields<Types.QueryCityMehfilsByCityIdArgs, 'cityId'>>;
  committeeById?: Resolver<Types.Maybe<ResolversTypes['CommitteeType']>, ParentType, ContextType, RequireFields<Types.QueryCommitteeByIdArgs, 'id'>>;
  committeeMembers?: Resolver<Types.Maybe<ResolversTypes['CommitteeMembersPageType']>, ParentType, ContextType, RequireFields<Types.QueryCommitteeMembersArgs, 'committeeId' | 'pageIndex' | 'pageSize' | 'roles'>>;
  committeesByLocationId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CommitteeType']>>>, ParentType, ContextType, RequireFields<Types.QueryCommitteesByLocationIdArgs, 'locationId'>>;
  competenceGaps?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CompetenceCellType']>>>, ParentType, ContextType, RequireFields<Types.QueryCompetenceGapsArgs, 'personId'>>;
  correspondenceActiveConversations?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceConversationType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceActiveConversationsArgs, 'personWithIssueId'>>;
  correspondenceAiChatById?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceAiChatType']>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceAiChatByIdArgs, '_id'>>;
  correspondenceAiChats?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceAiChatType']>>, ParentType, ContextType>;
  correspondenceAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceAiQueryResultArgs, '_id'>>;
  correspondenceAiStatus?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceAiStatusType']>, ParentType, ContextType>;
  correspondenceConversationById?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceConversationType']>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceConversationByIdArgs, '_id'>>;
  correspondenceConversationTimeline?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceEntryType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceConversationTimelineArgs, 'conversationId'>>;
  correspondenceFilledQuestionnaires?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceFilledQuestionnaireType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceFilledQuestionnairesArgs, 'personId'>>;
  correspondenceIssueCategories?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceIssueCategoryType']>>, ParentType, ContextType>;
  correspondenceLibraryResponseById?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceLibraryResponseType']>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceLibraryResponseByIdArgs, '_id'>>;
  correspondenceLibraryResponses?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceLibraryResponseType']>>, ParentType, ContextType>;
  correspondenceLibraryResponsesToUse?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceLibraryResponseType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceLibraryResponsesToUseArgs, 'issueCategoryIds'>>;
  correspondencePermissionAssignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondencePermissionGroup']>>>, ParentType, ContextType>;
  correspondencePersonById?: Resolver<Types.Maybe<ResolversTypes['CorrespondencePersonType']>, ParentType, ContextType, RequireFields<Types.QueryCorrespondencePersonByIdArgs, '_id'>>;
  correspondencePersonConversations?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceConversationType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondencePersonConversationsArgs, 'personId'>>;
  correspondencePersonLookup?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondencePersonType']>>, ParentType, ContextType, Partial<Types.QueryCorrespondencePersonLookupArgs>>;
  correspondencePersonPeghamTokens?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondencePeghamTokenType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondencePersonPeghamTokensArgs, 'personId'>>;
  correspondenceQuestionnaireById?: Resolver<Types.Maybe<ResolversTypes['CorrespondenceQuestionnaireType']>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceQuestionnaireByIdArgs, '_id'>>;
  correspondenceQuestionnaireOptions?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceQuestionnaireNameType']>>, ParentType, ContextType>;
  correspondenceQuestionnaires?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceQuestionnaireType']>>, ParentType, ContextType>;
  correspondenceQuestionnairesToAsk?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceQuestionnaireToAskType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceQuestionnairesToAskArgs, 'issueCategoryIds' | 'onBehalf'>>;
  correspondenceRelationships?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceRelationshipType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceRelationshipsArgs, 'personId'>>;
  correspondenceRequestedQuestionnaires?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceRequestedQuestionnaireType']>>, ParentType, ContextType, RequireFields<Types.QueryCorrespondenceRequestedQuestionnairesArgs, 'conversationId'>>;
  correspondenceUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CorrespondenceUserGroup']>>>, ParentType, ContextType>;
  currentUser?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType>;
  deletedPersonById?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.QueryDeletedPersonByIdArgs, '_id'>>;
  deletedPersonRelationCounts?: Resolver<Types.Maybe<Array<ResolversTypes['PersonRelationCounts']>>, ParentType, ContextType, RequireFields<Types.QueryDeletedPersonRelationCountsArgs, 'ids'>>;
  disciplinaryActionsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DisciplinaryActionType']>>>, ParentType, ContextType, RequireFields<Types.QueryDisciplinaryActionsByPersonIdArgs, 'personId'>>;
  distinctCities?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  distinctCountries?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  distinctPurchasingRequisitionRequestedFor?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  distinctRegions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  distinctStayAllowedBy?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  duplicateCnics?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DuplicatePersonGroupType']>>>, ParentType, ContextType>;
  duplicatePersonById?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.QueryDuplicatePersonByIdArgs, '_id'>>;
  duplicatePersonRelationCounts?: Resolver<Types.Maybe<Array<ResolversTypes['PersonRelationCounts']>>, ParentType, ContextType, RequireFields<Types.QueryDuplicatePersonRelationCountsArgs, 'ids'>>;
  duplicatePhoneNumbers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DuplicatePersonGroupType']>>>, ParentType, ContextType>;
  dutyAttendanceSheet?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyAttendanceSheetRowType']>>>, ParentType, ContextType, RequireFields<Types.QueryDutyAttendanceSheetArgs, 'dutyId' | 'month'>>;
  dutyPlanDays?: Resolver<Types.Maybe<ResolversTypes['DutyPlanDaysType']>, ParentType, ContextType, RequireFields<Types.QueryDutyPlanDaysArgs, 'dutyId' | 'locationId' | 'startDate'>>;
  dutyPlanWeek?: Resolver<Types.Maybe<ResolversTypes['DutyPlanWeekType']>, ParentType, ContextType, RequireFields<Types.QueryDutyPlanWeekArgs, 'dutyId' | 'locationId'>>;
  employeeAttendanceSheet?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['EmployeeAttendanceSheetRowType']>>>, ParentType, ContextType, RequireFields<Types.QueryEmployeeAttendanceSheetArgs, 'month'>>;
  employeeCompetencesByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['EmployeeCompetenceType']>>>, ParentType, ContextType, RequireFields<Types.QueryEmployeeCompetencesByPersonIdArgs, 'personId'>>;
  employeeInduction?: Resolver<Types.Maybe<ResolversTypes['InductionType']>, ParentType, ContextType, RequireFields<Types.QueryEmployeeInductionArgs, 'personId'>>;
  employmentEventsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['EmploymentEventType']>>>, ParentType, ContextType, RequireFields<Types.QueryEmploymentEventsByPersonIdArgs, 'personId'>>;
  hrAiConversationById?: Resolver<Types.Maybe<ResolversTypes['HrAiConversationType']>, ParentType, ContextType, RequireFields<Types.QueryHrAiConversationByIdArgs, '_id'>>;
  hrAiConversations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrAiConversationType']>>>, ParentType, ContextType>;
  hrAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['HrAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.QueryHrAiQueryResultArgs, '_id'>>;
  hrAiSettings?: Resolver<Types.Maybe<ResolversTypes['HrAiSettingsType']>, ParentType, ContextType>;
  hrAiStatus?: Resolver<Types.Maybe<ResolversTypes['HrAiStatusType']>, ParentType, ContextType>;
  hrAiUsageSummary?: Resolver<Types.Maybe<ResolversTypes['HrAiUsageSummaryType']>, ParentType, ContextType, RequireFields<Types.QueryHrAiUsageSummaryArgs, 'month'>>;
  hrAuditById?: Resolver<Types.Maybe<ResolversTypes['HrAuditType']>, ParentType, ContextType, RequireFields<Types.QueryHrAuditByIdArgs, '_id'>>;
  hrDocumentAcknowledgementStatus?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrDocumentAudienceType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrDocumentAcknowledgementStatusArgs, 'documentId'>>;
  hrDocumentById?: Resolver<Types.Maybe<ResolversTypes['HrDocumentType']>, ParentType, ContextType, RequireFields<Types.QueryHrDocumentByIdArgs, '_id'>>;
  hrDocumentRevisionById?: Resolver<Types.Maybe<ResolversTypes['HrDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.QueryHrDocumentRevisionByIdArgs, '_id'>>;
  hrDocumentRevisionsPendingCounts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrDocumentPendingCountType']>>>, ParentType, ContextType>;
  hrDocumentsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonHrDocumentType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrDocumentsByPersonIdArgs, 'personId'>>;
  hrEmployeeById?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType, RequireFields<Types.QueryHrEmployeeByIdArgs, '_id'>>;
  hrEmployeeConfirmationInfo?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeConfirmationInfoType']>, ParentType, ContextType, RequireFields<Types.QueryHrEmployeeConfirmationInfoArgs, 'personId'>>;
  hrEmployeeExitInfo?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeExitInfoType']>, ParentType, ContextType, RequireFields<Types.QueryHrEmployeeExitInfoArgs, 'personId'>>;
  hrEmployeesById?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrEmployeeType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrEmployeesByIdArgs, '_ids'>>;
  hrEmployeesPermissionAssignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrPermissionGroup']>>>, ParentType, ContextType>;
  hrEmployeesUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrUserGroup']>>>, ParentType, ContextType>;
  hrEmploymentSettings?: Resolver<Types.Maybe<ResolversTypes['HrEmploymentSettingsType']>, ParentType, ContextType>;
  hrFileDownload?: Resolver<Types.Maybe<ResolversTypes['HrFileDownloadType']>, ParentType, ContextType, RequireFields<Types.QueryHrFileDownloadArgs, '_id'>>;
  hrFiles?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrFileType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrFilesArgs, 'ownerId' | 'ownerType'>>;
  hrJobEmployees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrEmployeeType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrJobEmployeesArgs, 'jobId'>>;
  hrKarkunAiConversationById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAiConversationType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunAiConversationByIdArgs, '_id'>>;
  hrKarkunAiConversations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunAiConversationType']>>>, ParentType, ContextType>;
  hrKarkunAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunAiQueryResultArgs, '_id'>>;
  hrKarkunAiStatus?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAiStatusType']>, ParentType, ContextType>;
  hrKarkunAuditById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunAuditType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunAuditByIdArgs, '_id'>>;
  hrKarkunById?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunByIdArgs, '_id'>>;
  hrKarkunCompetenceGaps?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetenceCellType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunCompetenceGapsArgs, 'personId'>>;
  hrKarkunCompetencesByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunCompetenceType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunCompetencesByPersonIdArgs, 'personId'>>;
  hrKarkunDocumentAcknowledgementStatus?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDocumentAudienceType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunDocumentAcknowledgementStatusArgs, 'documentId'>>;
  hrKarkunDocumentById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunDocumentByIdArgs, '_id'>>;
  hrKarkunDocumentRevisionById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunDocumentRevisionType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunDocumentRevisionByIdArgs, '_id'>>;
  hrKarkunDocumentsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonHrKarkunDocumentType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunDocumentsByPersonIdArgs, 'personId'>>;
  hrKarkunDutyCompetenceWarnings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunDutyCompetenceWarningType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunDutyCompetenceWarningsArgs, 'dutyId' | 'karkunIds'>>;
  hrKarkunFileDownload?: Resolver<Types.Maybe<ResolversTypes['HrKarkunFileDownloadType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunFileDownloadArgs, '_id'>>;
  hrKarkunFiles?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunFileType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunFilesArgs, 'ownerId' | 'ownerType'>>;
  hrKarkunInduction?: Resolver<Types.Maybe<ResolversTypes['HrKarkunInductionType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunInductionArgs, 'personId'>>;
  hrKarkunInductionsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunInductionType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunInductionsByPersonIdArgs, 'personId'>>;
  hrKarkunNcrById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunNcrType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunNcrByIdArgs, '_id'>>;
  hrKarkunQmsAlerts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunQmsAlertType']>>>, ParentType, ContextType>;
  hrKarkunQmsDashboard?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsDashboardType']>, ParentType, ContextType, Partial<Types.QueryHrKarkunQmsDashboardArgs>>;
  hrKarkunQmsSettings?: Resolver<Types.Maybe<ResolversTypes['HrKarkunQmsSettingsType']>, ParentType, ContextType>;
  hrKarkunServiceRecord?: Resolver<Types.Maybe<ResolversTypes['HrKarkunServiceRecordType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunServiceRecordArgs, 'personId'>>;
  hrKarkunSkillsMatrix?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSkillsMatrixType']>, ParentType, ContextType, Partial<Types.QueryHrKarkunSkillsMatrixArgs>>;
  hrKarkunSopRuleById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunSopRuleByIdArgs, '_id'>>;
  hrKarkunSopRules?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunSopRuleType']>>>, ParentType, ContextType, Partial<Types.QueryHrKarkunSopRulesArgs>>;
  hrKarkunTrainingNeeds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingNeedType']>>>, ParentType, ContextType, Partial<Types.QueryHrKarkunTrainingNeedsArgs>>;
  hrKarkunTrainingSessionById?: Resolver<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunTrainingSessionByIdArgs, '_id'>>;
  hrKarkunTrainingSessionsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrKarkunTrainingSessionType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunTrainingSessionsByPersonIdArgs, 'personId'>>;
  hrKarkunsById?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PersonType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrKarkunsByIdArgs, '_ids'>>;
  hrKarkunsPermissionAssignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrPermissionGroup']>>>, ParentType, ContextType>;
  hrKarkunsUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrUserGroup']>>>, ParentType, ContextType>;
  hrLoanById?: Resolver<Types.Maybe<ResolversTypes['HrLoanType']>, ParentType, ContextType, RequireFields<Types.QueryHrLoanByIdArgs, '_id'>>;
  hrLoanWriteOffById?: Resolver<Types.Maybe<ResolversTypes['HrLoanWriteOffType']>, ParentType, ContextType, RequireFields<Types.QueryHrLoanWriteOffByIdArgs, '_id'>>;
  hrLoansByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrLoanType']>>>, ParentType, ContextType, RequireFields<Types.QueryHrLoansByPersonIdArgs, 'personId'>>;
  hrPersonLoanSummary?: Resolver<Types.Maybe<ResolversTypes['HrPersonLoanSummaryType']>, ParentType, ContextType, RequireFields<Types.QueryHrPersonLoanSummaryArgs, 'personId'>>;
  hrQmsSettings?: Resolver<Types.Maybe<ResolversTypes['HrQmsSettingsType']>, ParentType, ContextType>;
  hrSopRuleById?: Resolver<Types.Maybe<ResolversTypes['HrSopRuleType']>, ParentType, ContextType, RequireFields<Types.QueryHrSopRuleByIdArgs, '_id'>>;
  hrSopRules?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrSopRuleType']>>>, ParentType, ContextType, Partial<Types.QueryHrSopRulesArgs>>;
  isJobProcessorActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  issuanceFormById?: Resolver<Types.Maybe<ResolversTypes['IssuanceForm']>, ParentType, ContextType, RequireFields<Types.QueryIssuanceFormByIdArgs, '_id' | 'physicalStoreId'>>;
  issuanceFormsByMonth?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['IssuanceForm']>>>, ParentType, ContextType, RequireFields<Types.QueryIssuanceFormsByMonthArgs, 'month' | 'physicalStoreId'>>;
  issuanceFormsByStockItem?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['IssuanceForm']>>>, ParentType, ContextType, RequireFields<Types.QueryIssuanceFormsByStockItemArgs, 'physicalStoreId' | 'stockItemId'>>;
  issuedVisitorCardsByVisitorId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType, RequireFields<Types.QueryIssuedVisitorCardsByVisitorIdArgs, 'visitorId'>>;
  itemCategoriesByPhysicalStoreId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ItemCategory']>>>, ParentType, ContextType, RequireFields<Types.QueryItemCategoriesByPhysicalStoreIdArgs, 'physicalStoreId'>>;
  itemCategoryById?: Resolver<Types.Maybe<ResolversTypes['ItemCategory']>, ParentType, ContextType, RequireFields<Types.QueryItemCategoryByIdArgs, '_id' | 'physicalStoreId'>>;
  jobById?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType, RequireFields<Types.QueryJobByIdArgs, 'id'>>;
  jobRosterDays?: Resolver<Types.Maybe<ResolversTypes['EmployeeRosterDaysType']>, ParentType, ContextType, RequireFields<Types.QueryJobRosterDaysArgs, 'jobId' | 'startDate'>>;
  karkunDutyAttendanceSheet?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DutyAttendanceSheetRowType']>>>, ParentType, ContextType, RequireFields<Types.QueryKarkunDutyAttendanceSheetArgs, 'karkunId'>>;
  leaveAdjustmentsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['LeaveAdjustmentType']>>>, ParentType, ContextType, RequireFields<Types.QueryLeaveAdjustmentsByPersonIdArgs, 'personId'>>;
  leaveBalances?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['LeaveBalanceType']>>>, ParentType, ContextType, RequireFields<Types.QueryLeaveBalancesArgs, 'personId' | 'year'>>;
  leaveDaysCount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType, RequireFields<Types.QueryLeaveDaysCountArgs, 'fromDate' | 'personId' | 'toDate'>>;
  leaveRequestById?: Resolver<Types.Maybe<ResolversTypes['LeaveRequestType']>, ParentType, ContextType, RequireFields<Types.QueryLeaveRequestByIdArgs, '_id'>>;
  leaveTypeById?: Resolver<Types.Maybe<ResolversTypes['LeaveTypeType']>, ParentType, ContextType, RequireFields<Types.QueryLeaveTypeByIdArgs, '_id'>>;
  locationById?: Resolver<Types.Maybe<ResolversTypes['Location']>, ParentType, ContextType, RequireFields<Types.QueryLocationByIdArgs, '_id' | 'physicalStoreId'>>;
  locationsByPhysicalStoreId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['Location']>>>, ParentType, ContextType, RequireFields<Types.QueryLocationsByPhysicalStoreIdArgs, 'physicalStoreId'>>;
  managedCorrespondenceIssueCategories?: Resolver<Types.Maybe<Array<ResolversTypes['CorrespondenceIssueCategoryType']>>, ParentType, ContextType>;
  managedPhysicalStoreById?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType, RequireFields<Types.QueryManagedPhysicalStoreByIdArgs, 'id'>>;
  managedPhysicalStores?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PhysicalStore']>>>, ParentType, ContextType>;
  mehfilCoordinationKarkunById?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.QueryMehfilCoordinationKarkunByIdArgs, '_id'>>;
  mehfilCoordinationLocationById?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationLocationType']>, ParentType, ContextType, RequireFields<Types.QueryMehfilCoordinationLocationByIdArgs, '_id'>>;
  mehfilCoordinationPermissionAssignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationPermissionGroup']>>>, ParentType, ContextType>;
  mehfilCoordinationUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MehfilCoordinationUserGroup']>>>, ParentType, ContextType>;
  mehfilCoordinationVisitById?: Resolver<Types.Maybe<ResolversTypes['MehfilCoordinationVisitType']>, ParentType, ContextType, RequireFields<Types.QueryMehfilCoordinationVisitByIdArgs, '_id'>>;
  mehfilCoordinationVisitCalendar?: Resolver<Types.Maybe<Array<ResolversTypes['MehfilCoordinationVisitType']>>, ParentType, ContextType, RequireFields<Types.QueryMehfilCoordinationVisitCalendarArgs, 'dateFrom' | 'dateTo'>>;
  myAppraisal?: Resolver<Types.Maybe<ResolversTypes['MyAppraisalType']>, ParentType, ContextType, RequireFields<Types.QueryMyAppraisalArgs, '_id'>>;
  myAppraisals?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyAppraisalType']>>>, ParentType, ContextType>;
  myAttendanceDay?: Resolver<Types.Maybe<ResolversTypes['MyAttendanceDayType']>, ParentType, ContextType, RequireFields<Types.QueryMyAttendanceDayArgs, 'date'>>;
  myCommitteeLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceLocationType']>>>, ParentType, ContextType>;
  myCommittees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceCommitteeType']>>>, ParentType, ContextType>;
  myCompetences?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyCompetenceType']>>>, ParentType, ContextType>;
  myDiscussionUnreadCounts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionUnreadCountType']>>>, ParentType, ContextType>;
  myDuties?: Resolver<Array<Types.Maybe<ResolversTypes['DaMyDutyType']>>, ParentType, ContextType, RequireFields<Types.QueryMyDutiesArgs, 'date'>>;
  myDutiesAttendanceLocations?: Resolver<Array<Types.Maybe<ResolversTypes['DaMyLocationType']>>, ParentType, ContextType>;
  myEmploymentDetails?: Resolver<Types.Maybe<ResolversTypes['MyEmploymentDetailsType']>, ParentType, ContextType>;
  myEmploymentEvents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyEmploymentEventType']>>>, ParentType, ContextType>;
  myHrDocument?: Resolver<Types.Maybe<ResolversTypes['MyHrDocumentType']>, ParentType, ContextType, RequireFields<Types.QueryMyHrDocumentArgs, 'documentId'>>;
  myHrDocuments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyHrDocumentType']>>>, ParentType, ContextType>;
  myLeave?: Resolver<Types.Maybe<ResolversTypes['MyLeaveType']>, ParentType, ContextType, RequireFields<Types.QueryMyLeaveArgs, 'year'>>;
  myLeaveRequest?: Resolver<Types.Maybe<ResolversTypes['MyLeaveRequestType']>, ParentType, ContextType, RequireFields<Types.QueryMyLeaveRequestArgs, '_id'>>;
  myMehfilDetailsLocations?: Resolver<Array<Types.Maybe<ResolversTypes['MyMehfilDetailsLocationType']>>, ParentType, ContextType>;
  myMehfilKarkunsLocations?: Resolver<Array<Types.Maybe<ResolversTypes['MyMehfilKarkunsLocationType']>>, ParentType, ContextType>;
  myMehfilPermissionsLocations?: Resolver<Array<Types.Maybe<ResolversTypes['MyMehfilPermissionsLocationType']>>, ParentType, ContextType>;
  myNotificationCounts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['NotificationCountType']>>>, ParentType, ContextType>;
  myNotifications?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['NotificationType']>>>, ParentType, ContextType, Partial<Types.QueryMyNotificationsArgs>>;
  myPay?: Resolver<Types.Maybe<ResolversTypes['MyPayType']>, ParentType, ContextType, RequireFields<Types.QueryMyPayArgs, 'year'>>;
  mySalary?: Resolver<Types.Maybe<ResolversTypes['MySalaryType']>, ParentType, ContextType, RequireFields<Types.QueryMySalaryArgs, '_id'>>;
  myTrainingSessions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['MyTrainingSessionType']>>>, ParentType, ContextType>;
  myTrustedDevices?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrustedDeviceType']>>>, ParentType, ContextType>;
  ncrById?: Resolver<Types.Maybe<ResolversTypes['NcrType']>, ParentType, ContextType, RequireFields<Types.QueryNcrByIdArgs, '_id'>>;
  orgLocationById?: Resolver<Types.Maybe<ResolversTypes['OrgLocationType']>, ParentType, ContextType, RequireFields<Types.QueryOrgLocationByIdArgs, '_id'>>;
  orgLocationFeaturePermissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['OrgLocationFeaturePermissionsType']>>>, ParentType, ContextType, RequireFields<Types.QueryOrgLocationFeaturePermissionsArgs, 'locationId'>>;
  outstandingBaggageCards?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType>;
  outstandingParkingCards?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType>;
  pagedAdminUserKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedAdminUserKarkunsArgs>>;
  pagedAppraisalEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedAppraisalEmployeesArgs>>;
  pagedAppraisalReviewers?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedAppraisalReviewersArgs>>;
  pagedAppraisals?: Resolver<Types.Maybe<ResolversTypes['PagedHrAppraisalType']>, ParentType, ContextType, Partial<Types.QueryPagedAppraisalsArgs>>;
  pagedBonusRuns?: Resolver<Types.Maybe<ResolversTypes['PagedBonusRunType']>, ParentType, ContextType, Partial<Types.QueryPagedBonusRunsArgs>>;
  pagedCities?: Resolver<Types.Maybe<ResolversTypes['PagedCityType']>, ParentType, ContextType, Partial<Types.QueryPagedCitiesArgs>>;
  pagedCorrespondenceConversations?: Resolver<Types.Maybe<ResolversTypes['PagedCorrespondenceConversationType']>, ParentType, ContextType, Partial<Types.QueryPagedCorrespondenceConversationsArgs>>;
  pagedCorrespondenceConversationsInState?: Resolver<Types.Maybe<ResolversTypes['PagedCorrespondenceConversationType']>, ParentType, ContextType, RequireFields<Types.QueryPagedCorrespondenceConversationsInStateArgs, 'state'>>;
  pagedCorrespondencePeghamTokens?: Resolver<Types.Maybe<ResolversTypes['PagedCorrespondencePeghamTokenType']>, ParentType, ContextType, RequireFields<Types.QueryPagedCorrespondencePeghamTokensArgs, 'showEnded' | 'showPending'>>;
  pagedCorrespondencePeople?: Resolver<Types.Maybe<ResolversTypes['PagedCorrespondencePersonType']>, ParentType, ContextType, Partial<Types.QueryPagedCorrespondencePeopleArgs>>;
  pagedCorrespondencePermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedCorrespondencePermissionKarkunsArgs>>;
  pagedDeletedPeople?: Resolver<Types.Maybe<ResolversTypes['PagedPeopleType']>, ParentType, ContextType, Partial<Types.QueryPagedDeletedPeopleArgs>>;
  pagedExpiringCompetences?: Resolver<Types.Maybe<ResolversTypes['PagedEmployeeCompetenceType']>, ParentType, ContextType, Partial<Types.QueryPagedExpiringCompetencesArgs>>;
  pagedFreeFormCities?: Resolver<Types.Maybe<ResolversTypes['PagedFreeFormCity']>, ParentType, ContextType, RequireFields<Types.QueryPagedFreeFormCitiesArgs, 'pageIndex' | 'pageSize'>>;
  pagedFreeFormCountries?: Resolver<Types.Maybe<ResolversTypes['PagedFreeFormValue']>, ParentType, ContextType, RequireFields<Types.QueryPagedFreeFormCountriesArgs, 'pageIndex' | 'pageSize'>>;
  pagedHrAuditors?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrAuditorsArgs>>;
  pagedHrAudits?: Resolver<Types.Maybe<ResolversTypes['PagedHrAuditType']>, ParentType, ContextType, Partial<Types.QueryPagedHrAuditsArgs>>;
  pagedHrBonusEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrBonusEmployeesArgs>>;
  pagedHrDocumentEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrDocumentEmployeesArgs>>;
  pagedHrDocumentOwners?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrDocumentOwnersArgs>>;
  pagedHrDocuments?: Resolver<Types.Maybe<ResolversTypes['PagedHrDocumentType']>, ParentType, ContextType, Partial<Types.QueryPagedHrDocumentsArgs>>;
  pagedHrEmployeeCandidateKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrEmployeeCandidateKarkunsArgs>>;
  pagedHrEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedHrEmployeeType']>, ParentType, ContextType, Partial<Types.QueryPagedHrEmployeesArgs>>;
  pagedHrEmployeesAuditLogs?: Resolver<Types.Maybe<ResolversTypes['PagedAuditLogType']>, ParentType, ContextType, Partial<Types.QueryPagedHrEmployeesAuditLogsArgs>>;
  pagedHrEmployeesPermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrEmployeesPermissionKarkunsArgs>>;
  pagedHrKarkunAuditors?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunAuditorsArgs>>;
  pagedHrKarkunAudits?: Resolver<Types.Maybe<ResolversTypes['PagedHrKarkunAuditType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunAuditsArgs>>;
  pagedHrKarkunCandidatePeople?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunCandidatePeopleArgs>>;
  pagedHrKarkunDocumentKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunDocumentKarkunsArgs>>;
  pagedHrKarkunDocumentOwners?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunDocumentOwnersArgs>>;
  pagedHrKarkunDocuments?: Resolver<Types.Maybe<ResolversTypes['PagedHrKarkunDocumentType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunDocumentsArgs>>;
  pagedHrKarkunExpiringCompetences?: Resolver<Types.Maybe<ResolversTypes['PagedHrKarkunCompetenceType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunExpiringCompetencesArgs>>;
  pagedHrKarkunNcrKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunNcrKarkunsArgs>>;
  pagedHrKarkunNcrs?: Resolver<Types.Maybe<ResolversTypes['PagedHrKarkunNcrType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunNcrsArgs>>;
  pagedHrKarkunSopFindings?: Resolver<Types.Maybe<ResolversTypes['PagedHrKarkunSopFindingType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunSopFindingsArgs>>;
  pagedHrKarkunTrainingKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunTrainingKarkunsArgs>>;
  pagedHrKarkunTrainingSessions?: Resolver<Types.Maybe<ResolversTypes['PagedHrKarkunTrainingSessionType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunTrainingSessionsArgs>>;
  pagedHrKarkunTrainingTrainers?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunTrainingTrainersArgs>>;
  pagedHrKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedKarkunType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunsArgs>>;
  pagedHrKarkunsAuditLogs?: Resolver<Types.Maybe<ResolversTypes['PagedAuditLogType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunsAuditLogsArgs>>;
  pagedHrKarkunsPermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrKarkunsPermissionKarkunsArgs>>;
  pagedHrLeaveConfirmationKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrLeaveConfirmationKarkunsArgs>>;
  pagedHrLeaveEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrLeaveEmployeesArgs>>;
  pagedHrLoanEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrLoanEmployeesArgs>>;
  pagedHrLoanWriteOffs?: Resolver<Types.Maybe<ResolversTypes['PagedHrLoanWriteOffType']>, ParentType, ContextType, Partial<Types.QueryPagedHrLoanWriteOffsArgs>>;
  pagedHrLoans?: Resolver<Types.Maybe<ResolversTypes['PagedHrLoanType']>, ParentType, ContextType, Partial<Types.QueryPagedHrLoansArgs>>;
  pagedHrPickerKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrPickerKarkunsArgs>>;
  pagedHrReportsToKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrReportsToKarkunsArgs>>;
  pagedHrSopFindings?: Resolver<Types.Maybe<ResolversTypes['PagedHrSopFindingType']>, ParentType, ContextType, Partial<Types.QueryPagedHrSopFindingsArgs>>;
  pagedHrTrainingEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrTrainingEmployeesArgs>>;
  pagedHrTrainingTrainers?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedHrTrainingTrainersArgs>>;
  pagedIssuanceForms?: Resolver<Types.Maybe<ResolversTypes['PagedIssuanceForm']>, ParentType, ContextType, RequireFields<Types.QueryPagedIssuanceFormsArgs, 'physicalStoreId'>>;
  pagedJobLogs?: Resolver<Types.Maybe<ResolversTypes['PagedJobLogsType']>, ParentType, ContextType, Partial<Types.QueryPagedJobLogsArgs>>;
  pagedLeaveRequests?: Resolver<Types.Maybe<ResolversTypes['PagedLeaveRequestType']>, ParentType, ContextType, Partial<Types.QueryPagedLeaveRequestsArgs>>;
  pagedLinkableUsers?: Resolver<Types.Maybe<ResolversTypes['PagedUserType']>, ParentType, ContextType, Partial<Types.QueryPagedLinkableUsersArgs>>;
  pagedMehfilCoordinationKarkunCandidatePeople?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationKarkunCandidatePeopleArgs>>;
  pagedMehfilCoordinationKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedKarkunType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationKarkunsArgs>>;
  pagedMehfilCoordinationPermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationPermissionKarkunsArgs>>;
  pagedMehfilCoordinationTeamKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationTeamKarkunsArgs>>;
  pagedMehfilCoordinationVisitActionItems?: Resolver<Types.Maybe<ResolversTypes['PagedMehfilCoordinationVisitActionItemType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationVisitActionItemsArgs>>;
  pagedMehfilCoordinationVisitKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationVisitKarkunsArgs>>;
  pagedMehfilCoordinationVisitTravellerKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationVisitTravellerKarkunsArgs>>;
  pagedMehfilCoordinationVisits?: Resolver<Types.Maybe<ResolversTypes['PagedMehfilCoordinationVisitType']>, ParentType, ContextType, Partial<Types.QueryPagedMehfilCoordinationVisitsArgs>>;
  pagedMehfilKarkuns?: Resolver<ResolversTypes['PagedMehfilLocationKarkunType'], ParentType, ContextType, RequireFields<Types.QueryPagedMehfilKarkunsArgs, 'locationId'>>;
  pagedNcrEmployees?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedNcrEmployeesArgs>>;
  pagedNcrs?: Resolver<Types.Maybe<ResolversTypes['PagedNcrType']>, ParentType, ContextType, Partial<Types.QueryPagedNcrsArgs>>;
  pagedOrgLocationKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, RequireFields<Types.QueryPagedOrgLocationKarkunsArgs, 'locationId'>>;
  pagedOrgLocationObserverKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedOrgLocationObserverKarkunsArgs>>;
  pagedOrgLocationUsers?: Resolver<Types.Maybe<ResolversTypes['PagedUserType']>, ParentType, ContextType, RequireFields<Types.QueryPagedOrgLocationUsersArgs, 'locationId'>>;
  pagedPendingHrDocumentRevisions?: Resolver<Types.Maybe<ResolversTypes['PagedHrDocumentRevisionType']>, ParentType, ContextType, Partial<Types.QueryPagedPendingHrDocumentRevisionsArgs>>;
  pagedPurchaseForms?: Resolver<Types.Maybe<ResolversTypes['PagedPurchaseForm']>, ParentType, ContextType, RequireFields<Types.QueryPagedPurchaseFormsArgs, 'physicalStoreId'>>;
  pagedPurchasingAuditLogs?: Resolver<Types.Maybe<ResolversTypes['PagedAuditLogType']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingAuditLogsArgs>>;
  pagedPurchasingCatalogItems?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingCatalogItems']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingCatalogItemsArgs>>;
  pagedPurchasingCustodianKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingCustodianKarkunsArgs>>;
  pagedPurchasingInvoices?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingInvoices']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingInvoicesArgs>>;
  pagedPurchasingKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingKarkunsArgs>>;
  pagedPurchasingOrders?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingOrders']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingOrdersArgs>>;
  pagedPurchasingPayments?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingPayments']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingPaymentsArgs>>;
  pagedPurchasingPermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingPermissionKarkunsArgs>>;
  pagedPurchasingPettyCashExpenseHeads?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingPettyCashExpenseHeads']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingPettyCashExpenseHeadsArgs>>;
  pagedPurchasingPettyCashFunds?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingPettyCashFunds']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingPettyCashFundsArgs>>;
  pagedPurchasingPettyCashReplenishments?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingPettyCashReplenishments']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingPettyCashReplenishmentsArgs>>;
  pagedPurchasingPettyCashVouchers?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingPettyCashVouchers']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingPettyCashVouchersArgs>>;
  pagedPurchasingProjects?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingProjects']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingProjectsArgs>>;
  pagedPurchasingQuotes?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingQuotes']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingQuotesArgs>>;
  pagedPurchasingReceipts?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingReceipts']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingReceiptsArgs>>;
  pagedPurchasingRequisitions?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingRequisitions']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingRequisitionsArgs>>;
  pagedPurchasingVendors?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingVendors']>, ParentType, ContextType, Partial<Types.QueryPagedPurchasingVendorsArgs>>;
  pagedSalariesByKarkun?: Resolver<Types.Maybe<ResolversTypes['PagedSalaryType']>, ParentType, ContextType, Partial<Types.QueryPagedSalariesByKarkunArgs>>;
  pagedScheduledJobs?: Resolver<Types.Maybe<ResolversTypes['PagedScheduledJobsType']>, ParentType, ContextType, Partial<Types.QueryPagedScheduledJobsArgs>>;
  pagedSecurityAuditLogs?: Resolver<Types.Maybe<ResolversTypes['PagedAuditLogType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityAuditLogsArgs>>;
  pagedSecurityCardPeople?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityCardPersonType']>, ParentType, ContextType, RequireFields<Types.QueryPagedSecurityCardPeopleArgs, 'kind'>>;
  pagedSecurityDrills?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityDrillType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityDrillsArgs>>;
  pagedSecurityEventPeople?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityEventPeopleArgs>>;
  pagedSecurityIncidentPeople?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityIncidentPeopleArgs>>;
  pagedSecurityIncidents?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityIncidentType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityIncidentsArgs>>;
  pagedSecurityInspections?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityInspectionType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityInspectionsArgs>>;
  pagedSecurityLogs?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityLogType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityLogsArgs>>;
  pagedSecurityLostFoundItems?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityLostFoundItemType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityLostFoundItemsArgs>>;
  pagedSecurityPermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityPermissionKarkunsArgs>>;
  pagedSecurityQmsPeople?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityQmsPeopleArgs>>;
  pagedSecurityRestrictionPeople?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityRestrictionPeopleArgs>>;
  pagedSecurityRestrictions?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityRestrictionType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityRestrictionsArgs>>;
  pagedSecurityRisks?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityRiskType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityRisksArgs>>;
  pagedSecurityServerAlertGroups?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityServerAlertGroupType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityServerAlertGroupsArgs>>;
  pagedSecurityServerAlerts?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityServerAlertType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityServerAlertsArgs>>;
  pagedSecurityServerProfiles?: Resolver<Types.Maybe<ResolversTypes['PagedSecurityServerProfileType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityServerProfilesArgs>>;
  pagedSecurityVisitors?: Resolver<Types.Maybe<ResolversTypes['PagedVisitorType']>, ParentType, ContextType, Partial<Types.QueryPagedSecurityVisitorsArgs>>;
  pagedStockAdjustments?: Resolver<Types.Maybe<ResolversTypes['PagedStockAdjustment']>, ParentType, ContextType, RequireFields<Types.QueryPagedStockAdjustmentsArgs, 'physicalStoreId'>>;
  pagedStockItems?: Resolver<Types.Maybe<ResolversTypes['PagedStockItem']>, ParentType, ContextType, RequireFields<Types.QueryPagedStockItemsArgs, 'physicalStoreId'>>;
  pagedStoreKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedStoreKarkunsArgs>>;
  pagedStoreOrders?: Resolver<Types.Maybe<ResolversTypes['PagedStoreOrders']>, ParentType, ContextType, RequireFields<Types.QueryPagedStoreOrdersArgs, 'physicalStoreId'>>;
  pagedStorePermissionKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, Partial<Types.QueryPagedStorePermissionKarkunsArgs>>;
  pagedStoreReceipts?: Resolver<Types.Maybe<ResolversTypes['PagedStoreReceipts']>, ParentType, ContextType, RequireFields<Types.QueryPagedStoreReceiptsArgs, 'physicalStoreId'>>;
  pagedStoreRequisitions?: Resolver<Types.Maybe<ResolversTypes['PagedPurchasingRequisitions']>, ParentType, ContextType, RequireFields<Types.QueryPagedStoreRequisitionsArgs, 'physicalStoreId'>>;
  pagedTrainingSessions?: Resolver<Types.Maybe<ResolversTypes['PagedTrainingSessionType']>, ParentType, ContextType, Partial<Types.QueryPagedTrainingSessionsArgs>>;
  pagedUserGroups?: Resolver<Types.Maybe<ResolversTypes['PagedUserGroupType']>, ParentType, ContextType, Partial<Types.QueryPagedUserGroupsArgs>>;
  pagedUsers?: Resolver<Types.Maybe<ResolversTypes['PagedUserType']>, ParentType, ContextType, Partial<Types.QueryPagedUsersArgs>>;
  pagedVisitorCardsByVisitorId?: Resolver<Types.Maybe<ResolversTypes['PagedVisitorCardType']>, ParentType, ContextType, RequireFields<Types.QueryPagedVisitorCardsByVisitorIdArgs, 'cardType' | 'visitorId'>>;
  pagedVisitorReport?: Resolver<Types.Maybe<ResolversTypes['PagedVisitorReportType']>, ParentType, ContextType, RequireFields<Types.QueryPagedVisitorReportArgs, 'queryString'>>;
  pagedVisitorStays?: Resolver<Types.Maybe<ResolversTypes['PagedVisitorStayType']>, ParentType, ContextType, RequireFields<Types.QueryPagedVisitorStaysArgs, 'queryString'>>;
  pagedVisitorStaysByVisitorId?: Resolver<Types.Maybe<ResolversTypes['PagedVisitorStayType']>, ParentType, ContextType, RequireFields<Types.QueryPagedVisitorStaysByVisitorIdArgs, 'visitorId'>>;
  pagedWorkspaceCommitteeKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, RequireFields<Types.QueryPagedWorkspaceCommitteeKarkunsArgs, 'committeeId'>>;
  pagedWorkspaceDaKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, RequireFields<Types.QueryPagedWorkspaceDaKarkunsArgs, 'locationId'>>;
  pagedWorkspaceMehfilPermissionsKarkuns?: Resolver<Types.Maybe<ResolversTypes['PagedPickerPersonType']>, ParentType, ContextType, RequireFields<Types.QueryPagedWorkspaceMehfilPermissionsKarkunsArgs, 'locationId'>>;
  physicalStoreAccess?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StorePermissionHolders']>>>, ParentType, ContextType, RequireFields<Types.QueryPhysicalStoreAccessArgs, 'physicalStoreId'>>;
  physicalStoreById?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType, RequireFields<Types.QueryPhysicalStoreByIdArgs, 'id'>>;
  probationAppraisal?: Resolver<Types.Maybe<ResolversTypes['HrAppraisalType']>, ParentType, ContextType, RequireFields<Types.QueryProbationAppraisalArgs, 'personId'>>;
  purchaseFormById?: Resolver<Types.Maybe<ResolversTypes['PurchaseForm']>, ParentType, ContextType, RequireFields<Types.QueryPurchaseFormByIdArgs, '_id' | 'physicalStoreId'>>;
  purchaseFormsByMonth?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchaseForm']>>>, ParentType, ContextType, RequireFields<Types.QueryPurchaseFormsByMonthArgs, 'month' | 'physicalStoreId'>>;
  purchaseFormsByStockItem?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchaseForm']>>>, ParentType, ContextType, RequireFields<Types.QueryPurchaseFormsByStockItemArgs, 'physicalStoreId' | 'stockItemId'>>;
  purchasingAttachmentDownload?: Resolver<Types.Maybe<ResolversTypes['PurchasingAttachmentDownload']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingAttachmentDownloadArgs, '_id'>>;
  purchasingAttachments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingAttachment']>>>, ParentType, ContextType, RequireFields<Types.QueryPurchasingAttachmentsArgs, 'ownerId' | 'ownerType'>>;
  purchasingCatalogItemById?: Resolver<Types.Maybe<ResolversTypes['PurchasingCatalogItem']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingCatalogItemByIdArgs, '_id'>>;
  purchasingDashboard?: Resolver<Types.Maybe<ResolversTypes['PurchasingDashboard']>, ParentType, ContextType>;
  purchasingInvoiceById?: Resolver<Types.Maybe<ResolversTypes['PurchasingInvoice']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingInvoiceByIdArgs, '_id'>>;
  purchasingOpenOrders?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingOpenOrder']>>>, ParentType, ContextType>;
  purchasingOrderById?: Resolver<Types.Maybe<ResolversTypes['PurchasingOrder']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingOrderByIdArgs, '_id'>>;
  purchasingPayablesAging?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPayablesAgingRow']>>>, ParentType, ContextType>;
  purchasingPaymentById?: Resolver<Types.Maybe<ResolversTypes['PurchasingPayment']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingPaymentByIdArgs, '_id'>>;
  purchasingPermissionAssignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingPermissionGroup']>>>, ParentType, ContextType>;
  purchasingPettyCashExpenseHeadById?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashExpenseHead']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingPettyCashExpenseHeadByIdArgs, '_id'>>;
  purchasingPettyCashFundById?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashFund']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingPettyCashFundByIdArgs, '_id'>>;
  purchasingPettyCashLedger?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashLedger']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingPettyCashLedgerArgs, 'fundId'>>;
  purchasingPettyCashReplenishmentById?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashReplenishment']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingPettyCashReplenishmentByIdArgs, '_id'>>;
  purchasingPettyCashVoucherById?: Resolver<Types.Maybe<ResolversTypes['PurchasingPettyCashVoucher']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingPettyCashVoucherByIdArgs, '_id'>>;
  purchasingProjectById?: Resolver<Types.Maybe<ResolversTypes['PurchasingProject']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingProjectByIdArgs, '_id'>>;
  purchasingProjectDashboard?: Resolver<Types.Maybe<ResolversTypes['PurchasingProjectDashboard']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingProjectDashboardArgs, '_id'>>;
  purchasingProjectOptions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingProject']>>>, ParentType, ContextType, Partial<Types.QueryPurchasingProjectOptionsArgs>>;
  purchasingQuoteById?: Resolver<Types.Maybe<ResolversTypes['PurchasingQuote']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingQuoteByIdArgs, '_id'>>;
  purchasingReceiptById?: Resolver<Types.Maybe<ResolversTypes['PurchasingReceipt']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingReceiptByIdArgs, '_id'>>;
  purchasingRequisitionById?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingRequisitionByIdArgs, '_id'>>;
  purchasingSpendingByMonth?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingMonthlySpending']>>>, ParentType, ContextType, Partial<Types.QueryPurchasingSpendingByMonthArgs>>;
  purchasingSpendingByVendor?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingVendorSpending']>>>, ParentType, ContextType, Partial<Types.QueryPurchasingSpendingByVendorArgs>>;
  purchasingUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['PurchasingUserGroup']>>>, ParentType, ContextType>;
  purchasingVendorById?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendor']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingVendorByIdArgs, '_id'>>;
  purchasingVendorLedger?: Resolver<Types.Maybe<ResolversTypes['PurchasingVendorLedger']>, ParentType, ContextType, RequireFields<Types.QueryPurchasingVendorLedgerArgs, 'vendorId'>>;
  qmsDashboard?: Resolver<Types.Maybe<ResolversTypes['QmsDashboardType']>, ParentType, ContextType, Partial<Types.QueryQmsDashboardArgs>>;
  recentVisitorCardsByBoothId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType, RequireFields<Types.QueryRecentVisitorCardsByBoothIdArgs, 'boothId'>>;
  recentVisitorStaysByBoothId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorStayType']>>>, ParentType, ContextType, RequireFields<Types.QueryRecentVisitorStaysByBoothIdArgs, 'boothId'>>;
  referenceCityMehfilLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceOrgLocationType']>>>, ParentType, ContextType>;
  referenceCommitteesByLocation?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceCommitteeType']>>>, ParentType, ContextType, RequireFields<Types.QueryReferenceCommitteesByLocationArgs, 'locationId'>>;
  referenceDutyShifts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceDutyShiftType']>>>, ParentType, ContextType>;
  referenceJobs?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceJobType']>>>, ParentType, ContextType>;
  referenceMsDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceDutyType']>>>, ParentType, ContextType>;
  referenceOrgLocations?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceOrgLocationType']>>>, ParentType, ContextType, Partial<Types.QueryReferenceOrgLocationsArgs>>;
  referencePhysicalStores?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferencePhysicalStoreType']>>>, ParentType, ContextType>;
  referenceStockItems?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['ReferenceStockItemType']>>>, ParentType, ContextType, RequireFields<Types.QueryReferenceStockItemsArgs, 'physicalStoreId'>>;
  salariesByIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SalaryType']>>>, ParentType, ContextType, RequireFields<Types.QuerySalariesByIdsArgs, 'ids'>>;
  salariesByMonth?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SalaryType']>>>, ParentType, ContextType, RequireFields<Types.QuerySalariesByMonthArgs, 'month'>>;
  securityAiChatById?: Resolver<Types.Maybe<ResolversTypes['SecurityAiChatType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityAiChatByIdArgs, '_id'>>;
  securityAiChats?: Resolver<Types.Maybe<Array<ResolversTypes['SecurityAiChatType']>>, ParentType, ContextType>;
  securityAiQueryResult?: Resolver<Types.Maybe<ResolversTypes['SecurityAiQueryResultType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityAiQueryResultArgs, '_id'>>;
  securityAiStatus?: Resolver<Types.Maybe<ResolversTypes['SecurityAiStatusType']>, ParentType, ContextType>;
  securityBoothById?: Resolver<Types.Maybe<ResolversTypes['SecurityBoothType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityBoothByIdArgs, '_id'>>;
  securityCards?: Resolver<Types.Maybe<ResolversTypes['SecurityCardsType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityCardsArgs, 'cardType' | 'kind' | 'personIds'>>;
  securityDrillById?: Resolver<Types.Maybe<ResolversTypes['SecurityDrillType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityDrillByIdArgs, '_id'>>;
  securityEventById?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventByIdArgs, '_id'>>;
  securityEventDutyById?: Resolver<Types.Maybe<ResolversTypes['SecurityEventDutyType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventDutyByIdArgs, 'id'>>;
  securityEventIncidentReport?: Resolver<Types.Maybe<ResolversTypes['SecurityEventIncidentReportType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventIncidentReportArgs, 'eventId'>>;
  securityEventKarkunByBarcodeId?: Resolver<Types.Maybe<ResolversTypes['SecurityEventKarkunType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventKarkunByBarcodeIdArgs, 'barcode'>>;
  securityEventKarkunsByEventId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventKarkunType']>>>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventKarkunsByEventIdArgs, 'eventId'>>;
  securityEventKarkunsByIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventKarkunType']>>>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventKarkunsByIdsArgs, 'ids'>>;
  securityEventLangarDishById?: Resolver<Types.Maybe<ResolversTypes['SecurityEventLangarDishType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventLangarDishByIdArgs, 'id'>>;
  securityEventLangarLocationById?: Resolver<Types.Maybe<ResolversTypes['SecurityEventLangarLocationType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventLangarLocationByIdArgs, 'id'>>;
  securityEventRiskAssessment?: Resolver<Types.Maybe<ResolversTypes['SecurityEventRiskAssessmentType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityEventRiskAssessmentArgs, 'eventId'>>;
  securityFaceVectorFromImage?: Resolver<Types.Maybe<ResolversTypes['FaceVectorResultType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityFaceVectorFromImageArgs, 'imageData'>>;
  securityFileDownload?: Resolver<Types.Maybe<ResolversTypes['SecurityFileDownloadType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityFileDownloadArgs, '_id'>>;
  securityFiles?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityFileType']>>>, ParentType, ContextType, RequireFields<Types.QuerySecurityFilesArgs, 'ownerId' | 'ownerType'>>;
  securityIncidentById?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityIncidentByIdArgs, '_id'>>;
  securityIncidentRiskOptions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentRiskType']>>>, ParentType, ContextType, Partial<Types.QuerySecurityIncidentRiskOptionsArgs>>;
  securityInspectionById?: Resolver<Types.Maybe<ResolversTypes['SecurityInspectionType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityInspectionByIdArgs, '_id'>>;
  securityLogUsers?: Resolver<Array<ResolversTypes['SecurityLogUserOption']>, ParentType, ContextType, Partial<Types.QuerySecurityLogUsersArgs>>;
  securityLostFoundItemById?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityLostFoundItemByIdArgs, '_id'>>;
  securityLostFoundMatchCandidates?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>>>, ParentType, ContextType, RequireFields<Types.QuerySecurityLostFoundMatchCandidatesArgs, '_id'>>;
  securityPermissionAssignments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityPermissionGroup']>>>, ParentType, ContextType>;
  securityQmsDashboard?: Resolver<Types.Maybe<ResolversTypes['SecurityQmsDashboardType']>, ParentType, ContextType, Partial<Types.QuerySecurityQmsDashboardArgs>>;
  securityQmsSettings?: Resolver<Types.Maybe<ResolversTypes['SecurityQmsSettingsType']>, ParentType, ContextType>;
  securityReadCardBarcode?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<Types.QuerySecurityReadCardBarcodeArgs, 'imageData'>>;
  securityReadIdCard?: Resolver<Types.Maybe<ResolversTypes['IdCardReadResultType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityReadIdCardArgs, 'imageData'>>;
  securityRestrictionById?: Resolver<Types.Maybe<ResolversTypes['SecurityRestrictionType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityRestrictionByIdArgs, '_id'>>;
  securityRestrictionOverrides?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityRestrictionOverrideType']>>>, ParentType, ContextType, RequireFields<Types.QuerySecurityRestrictionOverridesArgs, 'restrictionId'>>;
  securityRiskById?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityRiskByIdArgs, '_id'>>;
  securityServerAlertById?: Resolver<Types.Maybe<ResolversTypes['SecurityServerAlertType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityServerAlertByIdArgs, '_id'>>;
  securityServerAlertSyncStatus?: Resolver<Types.Maybe<ResolversTypes['SecurityServerAlertSyncStatusType']>, ParentType, ContextType>;
  securityServerChannelById?: Resolver<Types.Maybe<ResolversTypes['SecurityServerChannelType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityServerChannelByIdArgs, '_id'>>;
  securityServerProfileById?: Resolver<Types.Maybe<ResolversTypes['SecurityServerProfileType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityServerProfileByIdArgs, '_id'>>;
  securityServerUsageStats?: Resolver<Types.Maybe<ResolversTypes['SecurityServerUsageSummaryType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityServerUsageStatsArgs, 'minutes'>>;
  securityUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityUserGroup']>>>, ParentType, ContextType>;
  securityVisitorByCnic?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityVisitorByCnicArgs, 'cnicNumbers'>>;
  securityVisitorById?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType, RequireFields<Types.QuerySecurityVisitorByIdArgs, '_id'>>;
  securityVisitorsByFaceVector?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorFaceMatchType']>>>, ParentType, ContextType, RequireFields<Types.QuerySecurityVisitorsByFaceVectorArgs, 'vector'>>;
  skillsMatrix?: Resolver<Types.Maybe<ResolversTypes['SkillsMatrixType']>, ParentType, ContextType, Partial<Types.QuerySkillsMatrixArgs>>;
  stockAdjustmentById?: Resolver<Types.Maybe<ResolversTypes['StockAdjustment']>, ParentType, ContextType, RequireFields<Types.QueryStockAdjustmentByIdArgs, '_id' | 'physicalStoreId'>>;
  stockAdjustmentsByStockItem?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StockAdjustment']>>>, ParentType, ContextType, RequireFields<Types.QueryStockAdjustmentsByStockItemArgs, 'physicalStoreId' | 'stockItemId'>>;
  stockItemById?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType, RequireFields<Types.QueryStockItemByIdArgs, '_id' | 'physicalStoreId'>>;
  stockItemsById?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StockItem']>>>, ParentType, ContextType, RequireFields<Types.QueryStockItemsByIdArgs, '_ids' | 'physicalStoreId'>>;
  storeOrderById?: Resolver<Types.Maybe<ResolversTypes['StoreOrder']>, ParentType, ContextType, RequireFields<Types.QueryStoreOrderByIdArgs, '_id' | 'physicalStoreId'>>;
  storeOrdersByRequisition?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreOrder']>>>, ParentType, ContextType, RequireFields<Types.QueryStoreOrdersByRequisitionArgs, 'physicalStoreId' | 'requisitionId'>>;
  storeReceiptById?: Resolver<Types.Maybe<ResolversTypes['StoreReceipt']>, ParentType, ContextType, RequireFields<Types.QueryStoreReceiptByIdArgs, '_id' | 'physicalStoreId'>>;
  storeRequisitionById?: Resolver<Types.Maybe<ResolversTypes['PurchasingRequisition']>, ParentType, ContextType, RequireFields<Types.QueryStoreRequisitionByIdArgs, '_id' | 'physicalStoreId'>>;
  storeUserGroups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreUserGroup']>>>, ParentType, ContextType>;
  trainingNeeds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingNeedType']>>>, ParentType, ContextType, Partial<Types.QueryTrainingNeedsArgs>>;
  trainingSessionById?: Resolver<Types.Maybe<ResolversTypes['TrainingSessionType']>, ParentType, ContextType, RequireFields<Types.QueryTrainingSessionByIdArgs, '_id'>>;
  trainingSessionsByPersonId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingSessionType']>>>, ParentType, ContextType, RequireFields<Types.QueryTrainingSessionsByPersonIdArgs, 'personId'>>;
  userAccountAvailability?: Resolver<ResolversTypes['UserAccountAvailabilityType'], ParentType, ContextType, Partial<Types.QueryUserAccountAvailabilityArgs>>;
  userById?: Resolver<Types.Maybe<ResolversTypes['UserType']>, ParentType, ContextType, Partial<Types.QueryUserByIdArgs>>;
  userGroupById?: Resolver<Types.Maybe<ResolversTypes['UserGroupType']>, ParentType, ContextType, RequireFields<Types.QueryUserGroupByIdArgs, '_id'>>;
  userNames?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType, Partial<Types.QueryUserNamesArgs>>;
  userTrustedDevices?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrustedDeviceType']>>>, ParentType, ContextType, RequireFields<Types.QueryUserTrustedDevicesArgs, 'userId'>>;
  vendorById?: Resolver<Types.Maybe<ResolversTypes['Vendor']>, ParentType, ContextType, RequireFields<Types.QueryVendorByIdArgs, '_id' | 'physicalStoreId'>>;
  vendorsByPhysicalStoreId?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['Vendor']>>>, ParentType, ContextType, RequireFields<Types.QueryVendorsByPhysicalStoreIdArgs, 'physicalStoreId'>>;
  visitorCardByBagLocation?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.QueryVisitorCardByBagLocationArgs, 'bagLocation' | 'boothId'>>;
  visitorCardById?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.QueryVisitorCardByIdArgs, '_id'>>;
  visitorCardByNumber?: Resolver<Types.Maybe<ResolversTypes['VisitorCardType']>, ParentType, ContextType, RequireFields<Types.QueryVisitorCardByNumberArgs, 'cardNumber'>>;
  visitorStayById?: Resolver<Types.Maybe<ResolversTypes['VisitorStayType']>, ParentType, ContextType, RequireFields<Types.QueryVisitorStayByIdArgs, '_id'>>;
  visitorStayByNumber?: Resolver<Types.Maybe<ResolversTypes['VisitorStayType']>, ParentType, ContextType, RequireFields<Types.QueryVisitorStayByNumberArgs, 'cardNumber'>>;
  workspaceCommitteeById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceCommitteeType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceCommitteeByIdArgs, 'committeeId'>>;
  workspaceDaAccess?: Resolver<Types.Maybe<ResolversTypes['DaAccessType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDaAccessArgs, 'locationId'>>;
  workspaceDaAttendanceSheet?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DaAttendanceSheetRowType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDaAttendanceSheetArgs, 'locationId' | 'month'>>;
  workspaceDaDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DaDutyType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDaDutiesArgs, 'locationId'>>;
  workspaceDaDutyById?: Resolver<Types.Maybe<ResolversTypes['DaDutyType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDaDutyByIdArgs, 'dutyId' | 'locationId'>>;
  workspaceDaMehfilDuties?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DaMehfilDutyType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDaMehfilDutiesArgs, 'locationId'>>;
  workspaceDaPlanDays?: Resolver<Types.Maybe<ResolversTypes['DaPlanDaysType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDaPlanDaysArgs, 'dutyId' | 'locationId' | 'startDate'>>;
  workspaceDashboard?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDashboardType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDashboardArgs, 'committeeId'>>;
  workspaceDiscussionInfo?: Resolver<Types.Maybe<ResolversTypes['DiscussionInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionInfoArgs, 'committeeId'>>;
  workspaceDiscussionMembers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionMemberType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionMembersArgs, 'committeeId'>>;
  workspaceDiscussionOlderMessages?: Resolver<Types.Maybe<ResolversTypes['DiscussionMessagePageType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionOlderMessagesArgs, 'before' | 'committeeId'>>;
  workspaceDiscussionPinnedMessages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionMessageType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionPinnedMessagesArgs, 'committeeId'>>;
  workspaceDiscussionSearchMessages?: Resolver<Types.Maybe<ResolversTypes['DiscussionMessagePageType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionSearchMessagesArgs, 'committeeId' | 'searchText'>>;
  workspaceDiscussionStarredMessages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionMessageType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionStarredMessagesArgs, 'committeeId'>>;
  workspaceDiscussionSync?: Resolver<Types.Maybe<ResolversTypes['DiscussionSyncType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionSyncArgs, 'committeeId'>>;
  workspaceDiscussionThreadMessages?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['DiscussionMessageType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionThreadMessagesArgs, 'committeeId' | 'threadId'>>;
  workspaceDiscussionVideoCallInfo?: Resolver<Types.Maybe<ResolversTypes['DiscussionVideoCallInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDiscussionVideoCallInfoArgs, 'committeeId'>>;
  workspaceDocumentActivity?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentActivityType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentActivityArgs, 'committeeId'>>;
  workspaceDocumentById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentByIdArgs, 'committeeId' | 'documentId'>>;
  workspaceDocumentFolderContents?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentFolderContentsType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentFolderContentsArgs, 'committeeId'>>;
  workspaceDocumentFolders?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentFolderType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentFoldersArgs, 'committeeId'>>;
  workspaceDocumentSearch?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceDocumentType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentSearchArgs, 'committeeId' | 'text'>>;
  workspaceDocumentTrash?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentTrashType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentTrashArgs, 'committeeId'>>;
  workspaceDocumentVersions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentVersionType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentVersionsArgs, 'committeeId' | 'documentId'>>;
  workspaceDocumentsInfo?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentsInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceDocumentsInfoArgs, 'committeeId'>>;
  workspaceMeetingActionItems?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceMeetingActionItemType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingActionItemsArgs, 'committeeId'>>;
  workspaceMeetingActivity?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingActivityType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingActivityArgs, 'committeeId'>>;
  workspaceMeetingAttachments?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingAttachmentType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingAttachmentsArgs, 'committeeId' | 'meetingId'>>;
  workspaceMeetingById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingByIdArgs, 'committeeId' | 'meetingId'>>;
  workspaceMeetingMembers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingMemberType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingMembersArgs, 'committeeId'>>;
  workspaceMeetingVideoCallInfo?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingVideoCallInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingVideoCallInfoArgs, 'committeeId' | 'meetingId'>>;
  workspaceMeetings?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceMeetingType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingsArgs, 'committeeId'>>;
  workspaceMeetingsInfo?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMeetingsInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMeetingsInfoArgs, 'committeeId'>>;
  workspaceMehfilDetails?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMehfilDetailsType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMehfilDetailsArgs, 'locationId'>>;
  workspaceMehfilPermissions?: Resolver<Types.Maybe<ResolversTypes['MehfilPermissionsType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMehfilPermissionsArgs, 'locationId'>>;
  workspaceMonitoringAlerts?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceMonitoringAlertType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMonitoringAlertsArgs, 'committeeId' | 'date'>>;
  workspaceMonitoringProfileById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceMonitoringProfileType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMonitoringProfileByIdArgs, 'committeeId' | 'profileId'>>;
  workspaceMonitoringProfiles?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceMonitoringProfileType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceMonitoringProfilesArgs, 'committeeId'>>;
  workspaceNightStayById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceNightStayType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceNightStayByIdArgs, 'committeeId' | 'stayId'>>;
  workspaceNightStays?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceNightStayType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceNightStaysArgs, 'committeeId' | 'stayDate'>>;
  workspacePollActivity?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollActivityType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspacePollActivityArgs, 'committeeId'>>;
  workspacePollById?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspacePollByIdArgs, 'committeeId' | 'pollId'>>;
  workspacePollResults?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollResultsType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspacePollResultsArgs, 'committeeId' | 'pollId'>>;
  workspacePolls?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspacePollType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspacePollsArgs, 'committeeId'>>;
  workspacePollsInfo?: Resolver<Types.Maybe<ResolversTypes['WorkspacePollsInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspacePollsInfoArgs, 'committeeId'>>;
  workspaceProjectById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceProjectByIdArgs, 'committeeId' | 'projectId'>>;
  workspaceProjectMembers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceProjectMemberType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceProjectMembersArgs, 'committeeId'>>;
  workspaceProjects?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceProjectType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceProjectsArgs, 'committeeId'>>;
  workspaceProjectsActivity?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceProjectsActivityType']>>>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceProjectsActivityArgs, 'committeeId'>>;
  workspaceProjectsInfo?: Resolver<Types.Maybe<ResolversTypes['WorkspaceProjectsInfoType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceProjectsInfoArgs, 'committeeId'>>;
  workspaceTaskById?: Resolver<Types.Maybe<ResolversTypes['WorkspaceTaskType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceTaskByIdArgs, 'committeeId' | 'taskId'>>;
  workspaceTaskComments?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceTaskCommentType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceTaskCommentsArgs, 'committeeId' | 'taskId'>>;
  workspaceTasks?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceTaskType']>, ParentType, ContextType, RequireFields<Types.QueryWorkspaceTasksArgs, 'committeeId'>>;
}>;

export type ReferenceCommitteeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferenceCommitteeType'] = ResolversParentTypes['ReferenceCommitteeType']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  color?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  memberCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type ReferenceDutyShiftTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferenceDutyShiftType'] = ResolversParentTypes['ReferenceDutyShiftType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ReferenceDutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferenceDutyType'] = ResolversParentTypes['ReferenceDutyType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ReferenceJobTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferenceJobType'] = ResolversParentTypes['ReferenceJobType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ReferenceOrgLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferenceOrgLocationType'] = ResolversParentTypes['ReferenceOrgLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ReferencePhysicalStoreTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferencePhysicalStoreType'] = ResolversParentTypes['ReferencePhysicalStoreType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  address?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ReferenceStockItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ReferenceStockItemType'] = ResolversParentTypes['ReferenceStockItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unitOfMeasurement?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SalaryBonusTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SalaryBonusType'] = ResolversParentTypes['SalaryBonusType']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  bonusId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  runId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SalaryLoanDeductionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SalaryLoanDeductionType'] = ResolversParentTypes['SalaryLoanDeductionType']> = ResolversObject<{
  amount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  loanId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SalaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SalaryType'] = ResolversParentTypes['SalaryType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approver?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  arrears?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  benefits?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['BenefitLineType']>>>, ParentType, ContextType>;
  bonuses?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SalaryBonusType']>>>, ParentType, ContextType>;
  closingLoan?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deductibleLoans?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['HrLoanType']>>>, ParentType, ContextType>;
  job?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  loanDeduction?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  loanDeductions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SalaryLoanDeductionType']>>>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  netPayment?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  newLoan?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  openingLoan?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  otherDeduction?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  salary?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ScheduledJobTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ScheduledJobType'] = ResolversParentTypes['ScheduledJobType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  failCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  failReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  failedAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  lastFinishedAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  lastRunAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nextRunAt?: Resolver<Types.Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  progress?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  repeatInterval?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityAiChatTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAiChatType'] = ResolversParentTypes['SecurityAiChatType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  messages?: Resolver<Types.Maybe<Array<ResolversTypes['SecurityAiMessageType']>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityAiMessageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAiMessageType'] = ResolversParentTypes['SecurityAiMessageType']> = ResolversObject<{
  content?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  views?: Resolver<Types.Maybe<Array<ResolversTypes['SecurityAiViewType']>>, ParentType, ContextType>;
}>;

export type SecurityAiQueryResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAiQueryResultType'] = ResolversParentTypes['SecurityAiQueryResultType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collection?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rows?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  truncated?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type SecurityAiStatusTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAiStatusType'] = ResolversParentTypes['SecurityAiStatusType']> = ResolversObject<{
  configured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  queriesConfigured?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type SecurityAiViewFieldTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAiViewFieldType'] = ResolversParentTypes['SecurityAiViewFieldType']> = ResolversObject<{
  field?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityAiViewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAiViewType'] = ResolversParentTypes['SecurityAiViewType']> = ResolversObject<{
  columns?: Resolver<Types.Maybe<Array<ResolversTypes['SecurityAiViewFieldType']>>, ParentType, ContextType>;
  incidentIds?: Resolver<Types.Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  resultId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stats?: Resolver<Types.Maybe<Array<ResolversTypes['SecurityAiViewFieldType']>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityAreaTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityAreaType'] = ResolversParentTypes['SecurityAreaType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityBoothTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityBoothType'] = ResolversParentTypes['SecurityBoothType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  boothType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityCardPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityCardPersonType'] = ResolversParentTypes['SecurityCardPersonType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bloodGroup?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardBarcodeGeneratedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardBarcodeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyNames?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  jobName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityCardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityCardType'] = ResolversParentTypes['SecurityCardType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  barcodeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bloodGroup?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  percentage?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  roleName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shiftNames?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
}>;

export type SecurityCardsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityCardsType'] = ResolversParentTypes['SecurityCardsType']> = ResolversObject<{
  cards?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityCardType']>>>, ParentType, ContextType>;
  meetingDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityDrillTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityDrillType'] = ResolversParentTypes['SecurityDrillType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  area?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType>;
  areaId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conductedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  coordinator?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  coordinatorPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  drillNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  drillType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  durationMinutes?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  incidentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  incidents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentType']>>>, ParentType, ContextType>;
  observations?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  outcome?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  participants?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityEventDutyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventDutyType'] = ResolversParentTypes['SecurityEventDutyType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventUsedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overallUsedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityEventIncidentReportTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventIncidentReportType'] = ResolversParentTypes['SecurityEventIncidentReportType']> = ResolversObject<{
  averageHoursToClose?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  byArea?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventReportCountType']>>>, ParentType, ContextType>;
  byBooth?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventReportCountType']>>>, ParentType, ContextType>;
  byCategory?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventReportCountType']>>>, ParentType, ContextType>;
  byHour?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventReportHourType']>>>, ParentType, ContextType>;
  bySeverity?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventReportCountType']>>>, ParentType, ContextType>;
  cancelled?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  closed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  incidents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentType']>>>, ParentType, ContextType>;
  lessonsLearned?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lessonsUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lessonsUpdatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  open?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityEventKarkunTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventKarkunType'] = ResolversParentTypes['SecurityEventKarkunType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['SecurityEventDutyType']>, ParentType, ContextType>;
  dutyCardBarcodeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyDetail?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityEventLangarDishTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventLangarDishType'] = ResolversParentTypes['SecurityEventLangarDishType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overallUsedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityEventLangarLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventLangarLocationType'] = ResolversParentTypes['SecurityEventLangarLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overallUsedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  urduName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityEventReportCountTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventReportCountType'] = ResolversParentTypes['SecurityEventReportCountType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityEventReportHourTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventReportHourType'] = ResolversParentTypes['SecurityEventReportHourType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hour?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityEventRiskAssessmentRiskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventRiskAssessmentRiskType'] = ResolversParentTypes['SecurityEventRiskAssessmentRiskType']> = ResolversObject<{
  incidentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  risk?: Resolver<Types.Maybe<ResolversTypes['SecurityRiskType']>, ParentType, ContextType>;
}>;

export type SecurityEventRiskAssessmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventRiskAssessmentType'] = ResolversParentTypes['SecurityEventRiskAssessmentType']> = ResolversObject<{
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  linkedToEventRisks?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  linkedToOtherRisks?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  risks?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityEventRiskAssessmentRiskType']>>>, ParentType, ContextType>;
  totalIncidents?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unforeseenIncidents?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityEventTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityEventType'] = ResolversParentTypes['SecurityEventType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventKarkuns?: Resolver<Types.Maybe<ResolversTypes['SecurityEventKarkunType']>, ParentType, ContextType>;
  karkunCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityFileDownloadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityFileDownloadType'] = ResolversParentTypes['SecurityFileDownloadType']> = ResolversObject<{
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityFileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityFileType'] = ResolversParentTypes['SecurityFileType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityFileUploadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityFileUploadType'] = ResolversParentTypes['SecurityFileUploadType']> = ResolversObject<{
  contentType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityGroupMemberResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityGroupMember'] = ResolversParentTypes['SecurityGroupMember']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityIncidentActionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentActionType'] = ResolversParentTypes['SecurityIncidentActionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  owner?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  ownerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityIncidentCategoryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentCategoryType'] = ResolversParentTypes['SecurityIncidentCategoryType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  defaultSeverity?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  systemKey?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityIncidentPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentPersonType'] = ResolversParentTypes['SecurityIncidentPersonType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phoneNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityIncidentReopeningTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentReopeningType'] = ResolversParentTypes['SecurityIncidentReopeningType']> = ResolversObject<{
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  by?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityIncidentRiskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentRiskType'] = ResolversParentTypes['SecurityIncidentRiskType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  riskNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityIncidentTimelineEntryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentTimelineEntryType'] = ResolversParentTypes['SecurityIncidentTimelineEntryType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  by?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityIncidentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentType'] = ResolversParentTypes['SecurityIncidentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  acknowledgedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentActionType']>>>, ParentType, ContextType>;
  area?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType>;
  areaId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  booth?: Resolver<Types.Maybe<ResolversTypes['SecurityBoothType']>, ParentType, ContextType>;
  boothId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentCategoryType']>, ParentType, ContextType>;
  categoryId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contributingFactors?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  findings?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  immediateActionTaken?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  implementedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  incidentNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  investigator?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  investigatorPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isRestricted?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  locationText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  noActionReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  occurredAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  overdueActionCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  people?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentPersonType']>>>, ParentType, ContextType>;
  reopenings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentReopeningType']>>>, ParentType, ContextType>;
  reportedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reportedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  risk?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentRiskType']>, ParentType, ContextType>;
  riskId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rootCause?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rootCauseCategory?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  severity?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceRefId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeline?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentTimelineEntryType']>>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifications?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentVerificationType']>>>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityIncidentVerificationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityIncidentVerificationType'] = ResolversParentTypes['SecurityIncidentVerificationType']> = ResolversObject<{
  effective?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityInspectionChecklistItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityInspectionChecklistItemType'] = ResolversParentTypes['SecurityInspectionChecklistItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityInspectionChecklistTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityInspectionChecklistType'] = ResolversParentTypes['SecurityInspectionChecklistType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityInspectionChecklistItemType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usageCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityInspectionFindingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityInspectionFindingType'] = ResolversParentTypes['SecurityInspectionFindingType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  incident?: Resolver<Types.Maybe<ResolversTypes['SecurityIncidentType']>, ParentType, ContextType>;
  incidentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  itemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityInspectionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityInspectionType'] = ResolversParentTypes['SecurityInspectionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  area?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType>;
  areaId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  booth?: Resolver<Types.Maybe<ResolversTypes['SecurityBoothType']>, ParentType, ContextType>;
  boothId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checklistId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checklistName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  failedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  findings?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityInspectionFindingType']>>>, ParentType, ContextType>;
  inspectionDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  inspectionNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  inspector?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  inspectorPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityLogTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityLogType'] = ResolversParentTypes['SecurityLogType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dataSource?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dataSourceDetail?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationByImageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationByImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationDetails?: Resolver<Types.Maybe<ResolversTypes['JSONObject']>, ParentType, ContextType>;
  operationTime?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operationType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userImageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityLogUserOptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityLogUserOption'] = ResolversParentTypes['SecurityLogUserOption']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type SecurityLostFoundItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityLostFoundItemType'] = ResolversParentTypes['SecurityLostFoundItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  area?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType>;
  areaId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactCnic?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactPhone?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disposalNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disposedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disposedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  itemNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  kind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locationText?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  matchedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  matchedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  matchedItem?: Resolver<Types.Maybe<ResolversTypes['SecurityLostFoundItemType']>, ParentType, ContextType>;
  matchedItemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  occurredAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reportedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reportedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedToCnic?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedToName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedToPhone?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  storedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityPermissionAssignmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityPermissionAssignment'] = ResolversParentTypes['SecurityPermissionAssignment']> = ResolversObject<{
  committees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityPermissionCommitteeHolder']>>>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityPermissionGroupHolder']>>>, ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityPermissionHolder']>>>, ParentType, ContextType>;
}>;

export type SecurityPermissionCommitteeHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityPermissionCommitteeHolder'] = ResolversParentTypes['SecurityPermissionCommitteeHolder']> = ResolversObject<{
  committeeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type SecurityPermissionGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityPermissionGroup'] = ResolversParentTypes['SecurityPermissionGroup']> = ResolversObject<{
  featureKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityPermissionAssignment']>>>, ParentType, ContextType>;
}>;

export type SecurityPermissionGroupHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityPermissionGroupHolder'] = ResolversParentTypes['SecurityPermissionGroupHolder']> = ResolversObject<{
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type SecurityPermissionHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityPermissionHolder'] = ResolversParentTypes['SecurityPermissionHolder']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityQmsActionOwnerTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsActionOwnerType'] = ResolversParentTypes['SecurityQmsActionOwnerType']> = ResolversObject<{
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  open?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overdue?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityQmsAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsAlertType'] = ResolversParentTypes['SecurityQmsAlertType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityQmsCountTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsCountType'] = ResolversParentTypes['SecurityQmsCountType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityQmsDashboardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsDashboardType'] = ResolversParentTypes['SecurityQmsDashboardType']> = ResolversObject<{
  actionsByOwner?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsActionOwnerType']>>>, ParentType, ContextType>;
  alerts?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsAlertType']>>>, ParentType, ContextType>;
  dateFrom?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  incidents?: Resolver<Types.Maybe<ResolversTypes['SecurityQmsIncidentFiguresType']>, ParentType, ContextType>;
  inspections?: Resolver<Types.Maybe<ResolversTypes['SecurityQmsInspectionFiguresType']>, ParentType, ContextType>;
  repeatPeople?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsRepeatPersonType']>>>, ParentType, ContextType>;
  risks?: Resolver<Types.Maybe<ResolversTypes['SecurityQmsRiskFiguresType']>, ParentType, ContextType>;
}>;

export type SecurityQmsHeatCellTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsHeatCellType'] = ResolversParentTypes['SecurityQmsHeatCellType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  day?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hour?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityQmsIncidentFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsIncidentFiguresType'] = ResolversParentTypes['SecurityQmsIncidentFiguresType']> = ResolversObject<{
  byArea?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsCountType']>>>, ParentType, ContextType>;
  byBooth?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsCountType']>>>, ParentType, ContextType>;
  byCategory?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsCountType']>>>, ParentType, ContextType>;
  bySeverity?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsCountType']>>>, ParentType, ContextType>;
  cancelled?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  closed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  heatmap?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsHeatCellType']>>>, ParentType, ContextType>;
  meanHoursToAcknowledge?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  meanHoursToClose?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  monthly?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsMonthType']>>>, ParentType, ContextType>;
  open?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  total?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityQmsInspectionFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsInspectionFiguresType'] = ResolversParentTypes['SecurityQmsInspectionFiguresType']> = ResolversObject<{
  completed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  drills?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  withFailures?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityQmsMonthTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsMonthType'] = ResolversParentTypes['SecurityQmsMonthType']> = ResolversObject<{
  closed?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  month?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reported?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityQmsRepeatPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsRepeatPersonType'] = ResolversParentTypes['SecurityQmsRepeatPersonType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityQmsRiskFiguresTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsRiskFiguresType'] = ResolversParentTypes['SecurityQmsRiskFiguresType']> = ResolversObject<{
  active?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  byLevel?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityQmsCountType']>>>, ParentType, ContextType>;
  reviewOverdue?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityQmsSettingsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityQmsSettingsType'] = ResolversParentTypes['SecurityQmsSettingsType']> = ResolversObject<{
  drillIntervalDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  restrictionExpiryWarningDays?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityRestrictionMatchTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityRestrictionMatchType'] = ResolversParentTypes['SecurityRestrictionMatchType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveFrom?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  matchedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  scope?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityRestrictionOverrideTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityRestrictionOverrideType'] = ResolversParentTypes['SecurityRestrictionOverrideType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  booth?: Resolver<Types.Maybe<ResolversTypes['SecurityBoothType']>, ParentType, ContextType>;
  boothId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  by?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardKind?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityRestrictionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityRestrictionType'] = ResolversParentTypes['SecurityRestrictionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveFrom?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveTo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  incidentIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  incidents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentType']>>>, ParentType, ContextType>;
  liftedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  liftedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  liftedReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phoneNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  scope?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  state?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityRiskReviewTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityRiskReviewType'] = ResolversParentTypes['SecurityRiskReviewType']> = ResolversObject<{
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  by?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityRiskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityRiskType'] = ResolversParentTypes['SecurityRiskType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  area?: Resolver<Types.Maybe<ResolversTypes['SecurityAreaType']>, ParentType, ContextType>;
  areaId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closureReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  controls?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  event?: Resolver<Types.Maybe<ResolversTypes['SecurityEventType']>, ParentType, ContextType>;
  eventId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  impact?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  incidents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityIncidentType']>>>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  likelihood?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  owner?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  ownerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  residualImpact?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  residualLevel?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  residualLikelihood?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  residualScore?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  reviewDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  reviews?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityRiskReviewType']>>>, ParentType, ContextType>;
  riskNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  score?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityServerAlertGroupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerAlertGroupType'] = ResolversParentTypes['SecurityServerAlertGroupType']> = ResolversObject<{
  alertCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  firstTimestamp?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastTimestamp?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notReviewedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  profileId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  profileIsTest?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  profileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerAlertSyncStatusTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerAlertSyncStatusType'] = ResolversParentTypes['SecurityServerAlertSyncStatusType']> = ResolversObject<{
  lastSyncedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerAlertType'] = ResolversParentTypes['SecurityServerAlertType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  channelId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  channelName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  faceQualityReasons?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  faceQualityScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  faceSizePx?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  profileId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  profileIsTest?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  profileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  review?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  similarityScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  thumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timestamp?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerChannelConnectionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerChannelConnectionType'] = ResolversParentTypes['SecurityServerChannelConnectionType']> = ResolversObject<{
  hasPassword?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  host?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  path?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  port?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerChannelTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerChannelType'] = ResolversParentTypes['SecurityServerChannelType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  alertsCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  connection?: Resolver<Types.Maybe<ResolversTypes['SecurityServerChannelConnectionType']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  enabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  minFaceQuality?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minFaceSizePx?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  recognitionFps?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  similarityThreshold?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerProfileImageTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerProfileImageType'] = ResolversParentTypes['SecurityServerProfileImageType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  thumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerProfileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerProfileType'] = ResolversParentTypes['SecurityServerProfileType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  alertsCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  defaultImageId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  images?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityServerProfileImageType']>>>, ParentType, ContextType>;
  isTest?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SecurityServerUsageChannelTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerUsageChannelType'] = ResolversParentTypes['SecurityServerUsageChannelType']> = ResolversObject<{
  busySkipPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  channelId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  faceSkipPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  faces?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  frameHeight?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  frameWidth?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  inferenceSharePct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  processedFps?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  readFailures?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  readFps?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  recognitionFps?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  reconnects?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  skippedFaceQuality?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  skippedFaceSize?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityServerUsageServerTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerUsageServerType'] = ResolversParentTypes['SecurityServerUsageServerType']> = ResolversObject<{
  activeChannels?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  cpuAvgPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  cpuCores?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  dnnTarget?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventLoopLagMaxMs?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  eventLoopLagP95Ms?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  gpuMemTotalMb?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  gpuMemUsedMb?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  gpuUtilAvgPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  gpuUtilMaxPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  inferenceBusyAvgPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  inferenceBusyMaxPct?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  windowCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type SecurityServerUsageSummaryTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityServerUsageSummaryType'] = ResolversParentTypes['SecurityServerUsageSummaryType']> = ResolversObject<{
  channels?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityServerUsageChannelType']>>>, ParentType, ContextType>;
  coveredSeconds?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  lastBucketAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  minutes?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  server?: Resolver<Types.Maybe<ResolversTypes['SecurityServerUsageServerType']>, ParentType, ContextType>;
}>;

export type SecurityUserGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['SecurityUserGroup'] = ResolversParentTypes['SecurityUserGroup']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SecurityGroupMember']>>>, ParentType, ContextType>;
}>;

export type SkillsMatrixRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkillsMatrixRowType'] = ResolversParentTypes['SkillsMatrixRowType']> = ResolversObject<{
  cells?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CompetenceCellType']>>>, ParentType, ContextType>;
  job?: Resolver<Types.Maybe<ResolversTypes['JobType']>, ParentType, ContextType>;
  jobId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SkillsMatrixTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkillsMatrixType'] = ResolversParentTypes['SkillsMatrixType']> = ResolversObject<{
  competencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CompetencyType']>>>, ParentType, ContextType>;
  rows?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['SkillsMatrixRowType']>>>, ParentType, ContextType>;
}>;

export type StockAdjustmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['StockAdjustment'] = ResolversParentTypes['StockAdjustment']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  adjustedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  adjustmentDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  adjustmentReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  approvedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isInflow?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  refAdjustedBy?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  refPhysicalStore?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType>;
  refStockItem?: Resolver<Types.Maybe<ResolversTypes['StockItem']>, ParentType, ContextType>;
  stockItemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StockItemResolvers<ContextType = any, ParentType extends ResolversParentTypes['StockItem'] = ResolversParentTypes['StockItem']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  categoryId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  categoryName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  company?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currentStockLevel?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  formattedName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issuanceFormsCount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  minStockLevel?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purchaseFormsCount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  refPhysicalStore?: Resolver<Types.Maybe<ResolversTypes['PhysicalStore']>, ParentType, ContextType>;
  startingStockLevel?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  stockAdjustmentsCount?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalStockLevel?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  unitOfMeasurement?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  verifiedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StoreOrderResolvers<ContextType = any, ParentType extends ResolversParentTypes['StoreOrder'] = ResolversParentTypes['StoreOrder']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expectedDeliveryDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreOrderLine']>>>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requisitionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requisitionNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vendorName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StoreOrderLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['StoreOrderLine'] = ResolversParentTypes['StoreOrderLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  receivedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StorePermissionGroupHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['StorePermissionGroupHolder'] = ResolversParentTypes['StorePermissionGroupHolder']> = ResolversObject<{
  groupId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StorePermissionHoldersResolvers<ContextType = any, ParentType extends ResolversParentTypes['StorePermissionHolders'] = ResolversParentTypes['StorePermissionHolders']> = ResolversObject<{
  groupName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StorePermissionGroupHolder']>>>, ParentType, ContextType>;
  key?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StorePermissionUserHolder']>>>, ParentType, ContextType>;
}>;

export type StorePermissionUserHolderResolvers<ContextType = any, ParentType extends ResolversParentTypes['StorePermissionUserHolder'] = ResolversParentTypes['StorePermissionUserHolder']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StoreReceiptResolvers<ContextType = any, ParentType extends ResolversParentTypes['StoreReceipt'] = ResolversParentTypes['StoreReceipt']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deliveryNoteNo?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreReceiptLine']>>>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedByPerson?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  receivedDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voidedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StoreReceiptLineResolvers<ContextType = any, ParentType extends ResolversParentTypes['StoreReceiptLine'] = ResolversParentTypes['StoreReceiptLine']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  externalCatalogId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orderLineId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  receivedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  rejectedQuantity?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unit?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type StoreUserGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['StoreUserGroup'] = ResolversParentTypes['StoreUserGroup']> = ResolversObject<{
  _id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['StoreUserGroupMember']>>>, ParentType, ContextType>;
}>;

export type StoreUserGroupMemberResolvers<ContextType = any, ParentType extends ResolversParentTypes['StoreUserGroupMember'] = ResolversParentTypes['StoreUserGroupMember']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SyncOrgLocationObserversResultResolvers<ContextType = any, ParentType extends ResolversParentTypes['SyncOrgLocationObserversResult'] = ResolversParentTypes['SyncOrgLocationObserversResult']> = ResolversObject<{
  addedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  committeesChecked?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  removedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type TeamAssignmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TeamAssignmentType'] = ResolversParentTypes['TeamAssignmentType']> = ResolversObject<{
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['DutyLocationType']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shift?: Resolver<Types.Maybe<ResolversTypes['DutyShiftType']>, ParentType, ContextType>;
  shiftId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type TeamMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TeamMemberType'] = ResolversParentTypes['TeamMemberType']> = ResolversObject<{
  daysOfWeek?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonBasicType']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type TeamTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TeamType'] = ResolversParentTypes['TeamType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  assignment?: Resolver<Types.Maybe<ResolversTypes['TeamAssignmentType']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duty?: Resolver<Types.Maybe<ResolversTypes['DutyType']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  members?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TeamMemberType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface TimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Time'], any> {
  name: 'Time';
}

export interface TimestampScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Timestamp'], any> {
  name: 'Timestamp';
}

export type TrainingAttendeeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingAttendeeType'] = ResolversParentTypes['TrainingAttendeeType']> = ResolversObject<{
  attendance?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectiveness?: Resolver<Types.Maybe<ResolversTypes['TrainingEffectivenessType']>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  result?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  score?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type TrainingCourseCompetencyTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingCourseCompetencyType'] = ResolversParentTypes['TrainingCourseCompetencyType']> = ResolversObject<{
  competency?: Resolver<Types.Maybe<ResolversTypes['CompetencyType']>, ParentType, ContextType>;
  competencyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  level?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type TrainingCourseTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingCourseType'] = ResolversParentTypes['TrainingCourseType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingCourseCompetencyType']>>>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deliveryType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  durationHours?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  isActive?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usedCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type TrainingEffectivenessTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingEffectivenessType'] = ResolversParentTypes['TrainingEffectivenessType']> = ResolversObject<{
  evaluatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  evaluatedOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rating?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type TrainingNeedPersonTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingNeedPersonType'] = ResolversParentTypes['TrainingNeedPersonType']> = ResolversObject<{
  appraisalId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  competencies?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['CompetencyType']>>>, ParentType, ContextType>;
  competencyIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type TrainingNeedTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingNeedType'] = ResolversParentTypes['TrainingNeedType']> = ResolversObject<{
  course?: Resolver<Types.Maybe<ResolversTypes['TrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  people?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingNeedPersonType']>>>, ParentType, ContextType>;
}>;

export type TrainingSessionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrainingSessionType'] = ResolversParentTypes['TrainingSessionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendeeCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  attendees?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['TrainingAttendeeType']>>>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  course?: Resolver<Types.Maybe<ResolversTypes['TrainingCourseType']>, ParentType, ContextType>;
  courseId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  effectivenessDueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endsOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  scheduledOn?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainer?: Resolver<Types.Maybe<ResolversTypes['HrEmployeeType']>, ParentType, ContextType>;
  trainerName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  trainerPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  venue?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type TrustedDeviceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TrustedDeviceType'] = ResolversParentTypes['TrustedDeviceType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastUsedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type TwoFactorSetupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TwoFactorSetupType'] = ResolversParentTypes['TwoFactorSetupType']> = ResolversObject<{
  qrCodeSvg?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  secret?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface UrlScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['URL'], any> {
  name: 'URL';
}

export type UserAccountAvailabilityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserAccountAvailabilityType'] = ResolversParentTypes['UserAccountAvailabilityType']> = ResolversObject<{
  emailMessage?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userNameMessage?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type UserGroupMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserGroupMemberType'] = ResolversParentTypes['UserGroupMemberType']> = ResolversObject<{
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type UserGroupTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserGroupType'] = ResolversParentTypes['UserGroupType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  moduleName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  users?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['UserGroupMemberType']>>>, ParentType, ContextType>;
}>;

export type UserTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserType'] = ResolversParentTypes['UserType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  appEnvironment?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  emailVerified?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  groups?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  hasStoreAccess?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isCurrentEmployee?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isServiceAccount?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSuperAdmin?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkun?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  lastActiveAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastLoggedInAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locked?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  loginBlockedAddresses?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  permissions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  twoFactorEnabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  untrustedLoginAddressesBlocked?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  username?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface UtcOffsetScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['UtcOffset'], any> {
  name: 'UtcOffset';
}

export type VendorResolvers<ContextType = any, ParentType extends ResolversParentTypes['Vendor'] = ResolversParentTypes['Vendor']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  address?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactPerson?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  notes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  physicalStoreId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  usageCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type VisitorCardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['VisitorCardType'] = ResolversParentTypes['VisitorCardType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bagLocation?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  baggageDetails?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  boothId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  boothName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issuedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issuedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refVisitor?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  registrationNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedToCnicNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedToImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  returnedToName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  vehicleType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type VisitorFaceMatchTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['VisitorFaceMatchType'] = ResolversParentTypes['VisitorFaceMatchType']> = ResolversObject<{
  person?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  score?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type VisitorReportRowTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['VisitorReportRowType'] = ResolversParentTypes['VisitorReportRowType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  baggageCards?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType>;
  latestActivityDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parkingCards?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorCardType']>>>, ParentType, ContextType>;
  stays?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['VisitorStayType']>>>, ParentType, ContextType>;
  visitor?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
}>;

export type VisitorStayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['VisitorStayType'] = ResolversParentTypes['VisitorStayType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  boothId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardNumber?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dutyShiftName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isExpired?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isValid?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  numOfDays?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  refVisitor?: Resolver<Types.Maybe<ResolversTypes['PersonType']>, ParentType, ContextType>;
  shiftId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  shiftName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stayAllowedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stayReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  toDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceCommitteeMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceCommitteeMemberType'] = ResolversParentTypes['WorkspaceCommitteeMemberType']> = ResolversObject<{
  contactNumber1?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactNumber2?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasLoginAccount?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  imageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  karkunId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceCommitteeTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceCommitteeType'] = ResolversParentTypes['WorkspaceCommitteeType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canManageMembers?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  color?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  features?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  guestCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  locationId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  memberCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  members?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceCommitteeMemberType']>>>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  observerCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type WorkspaceDashboardTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDashboardType'] = ResolversParentTypes['WorkspaceDashboardType']> = ResolversObject<{
  activeProjectCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  features?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  memberCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  myOverdueTaskCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  openActionItemCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  openPollCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  openTaskCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overdueTaskCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pendingInvitationCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pendingVoteCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  upcomingMeetingCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentActivityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentActivityType'] = ResolversParentTypes['WorkspaceDocumentActivityType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  action?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentDownloadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentDownloadType'] = ResolversParentTypes['WorkspaceDocumentDownloadType']> = ResolversObject<{
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentFolderContentsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentFolderContentsType'] = ResolversParentTypes['WorkspaceDocumentFolderContentsType']> = ResolversObject<{
  documents?: Resolver<Types.Maybe<ResolversTypes['PagedWorkspaceDocumentType']>, ParentType, ContextType>;
  folders?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentFolderType']>>>, ParentType, ContextType>;
  path?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentFolderType']>>>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentFolderTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentFolderType'] = ResolversParentTypes['WorkspaceDocumentFolderType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentLockTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentLockType'] = ResolversParentTypes['WorkspaceDocumentLockType']> = ResolversObject<{
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMine?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lockedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  note?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentTrashTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentTrashType'] = ResolversParentTypes['WorkspaceDocumentTrashType']> = ResolversObject<{
  documents?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentType']>>>, ParentType, ContextType>;
  folders?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceDocumentFolderType']>>>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentType'] = ResolversParentTypes['WorkspaceDocumentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currentVersionNumber?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  deletedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deletedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  folderId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  folderName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lock?: Resolver<Types.Maybe<ResolversTypes['WorkspaceDocumentLockType']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  tags?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentUploadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentUploadType'] = ResolversParentTypes['WorkspaceDocumentUploadType']> = ResolversObject<{
  contentType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  documentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentVersionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentVersionType'] = ResolversParentTypes['WorkspaceDocumentVersionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  comment?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isCurrent?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  versionNumber?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type WorkspaceDocumentsInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceDocumentsInfoType'] = ResolversParentTypes['WorkspaceDocumentsInfoType']> = ResolversObject<{
  canManage?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  maxFileSize?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type WorkspaceLocationTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceLocationType'] = ResolversParentTypes['WorkspaceLocationType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingActionItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingActionItemType'] = ResolversParentTypes['WorkspaceMeetingActionItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  agendaItemId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  assigneeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  assigneeName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canChangeStatus?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  meetingEndsAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  meetingId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  meetingTitle?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingActivityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingActivityType'] = ResolversParentTypes['WorkspaceMeetingActivityType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  action?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  meetingId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingAgendaItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingAgendaItemType'] = ResolversParentTypes['WorkspaceMeetingAgendaItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  durationMinutes?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  presenterId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  presenterName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingAttachmentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingAttachmentType'] = ResolversParentTypes['WorkspaceMeetingAttachmentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canDelete?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mimeType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  size?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingDownloadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingDownloadType'] = ResolversParentTypes['WorkspaceMeetingDownloadType']> = ResolversObject<{
  fileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingMemberType'] = ResolversParentTypes['WorkspaceMeetingMemberType']> = ResolversObject<{
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  participantId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingParticipantTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingParticipantType'] = ResolversParentTypes['WorkspaceMeetingParticipantType']> = ResolversObject<{
  attendanceMarkedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendanceMarkedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendanceNote?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  attendanceStatus?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isMe?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  participantId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rsvpComment?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rsvpRespondedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rsvpStatus?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingType'] = ResolversParentTypes['WorkspaceMeetingType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  agenda?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingAgendaItemType']>>>, ParentType, ContextType>;
  attachmentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endsAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  location?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  minutes?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  minutesUpdatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  minutesUpdatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  myRsvpStatus?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  openActionItemCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  participants?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMeetingParticipantType']>>>, ParentType, ContextType>;
  startsAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  videoCall?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingUploadTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingUploadType'] = ResolversParentTypes['WorkspaceMeetingUploadType']> = ResolversObject<{
  contentType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiresAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uploadId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingVideoCallInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingVideoCallInfoType'] = ResolversParentTypes['WorkspaceMeetingVideoCallInfoType']> = ResolversObject<{
  participantCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type WorkspaceMeetingVideoCallTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingVideoCallType'] = ResolversParentTypes['WorkspaceMeetingVideoCallType']> = ResolversObject<{
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type WorkspaceMeetingsInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMeetingsInfoType'] = ResolversParentTypes['WorkspaceMeetingsInfoType']> = ResolversObject<{
  canJoinVideoCall?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  canManage?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  maxFileSize?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  myParticipantId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  videoCallsEnabled?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type WorkspaceMehfilDetailsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMehfilDetailsType'] = ResolversParentTypes['WorkspaceMehfilDetailsType']> = ResolversObject<{
  locationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  mehfilDetails?: Resolver<Types.Maybe<ResolversTypes['OrgLocationMehfilDetailsType']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permissions?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMonitoringAlertTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMonitoringAlertType'] = ResolversParentTypes['WorkspaceMonitoringAlertType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  channelName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  profileIsTest?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  profileName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  review?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  similarityScore?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  thumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timestamp?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMonitoringProfilePhotoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMonitoringProfilePhotoType'] = ResolversParentTypes['WorkspaceMonitoringProfilePhotoType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  thumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceMonitoringProfileTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceMonitoringProfileType'] = ResolversParentTypes['WorkspaceMonitoringProfileType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  alertsCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isTest?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  photos?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceMonitoringProfilePhotoType']>>>, ParentType, ContextType>;
}>;

export type WorkspaceNightStayTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceNightStayType'] = ResolversParentTypes['WorkspaceNightStayType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  city?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  country?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  numOfDays?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  stayAllowedBy?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stayHistory?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceStayHistoryItemType']>>>, ParentType, ContextType>;
  stayReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  toDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorImageThumbnailUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorImageUrl?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visitorName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollActivityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollActivityType'] = ResolversParentTypes['WorkspacePollActivityType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  action?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pollId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollAnswerTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollAnswerType'] = ResolversParentTypes['WorkspacePollAnswerType']> = ResolversObject<{
  optionIds?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  questionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollOptionResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollOptionResultType'] = ResolversParentTypes['WorkspacePollOptionResultType']> = ResolversObject<{
  count?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  optionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  percentage?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voters?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollVoterType']>>>, ParentType, ContextType>;
}>;

export type WorkspacePollOptionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollOptionType'] = ResolversParentTypes['WorkspacePollOptionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollQuestionResultTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollQuestionResultType'] = ResolversParentTypes['WorkspacePollQuestionResultType']> = ResolversObject<{
  answeredCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  options?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollOptionResultType']>>>, ParentType, ContextType>;
  questionId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollQuestionTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollQuestionType'] = ResolversParentTypes['WorkspacePollQuestionType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  maxChoices?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minChoices?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  options?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollOptionType']>>>, ParentType, ContextType>;
  required?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollResultsTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollResultsType'] = ResolversParentTypes['WorkspacePollResultsType']> = ResolversObject<{
  anonymous?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pollId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollQuestionResultType']>>>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalVoters?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type WorkspacePollTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollType'] = ResolversParentTypes['WorkspacePollType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  anonymous?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  canSeeResults?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  cancellationReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cancelledByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  closesAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasVoted?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isEligible?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  myAnswers?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollAnswerType']>>>, ParentType, ContextType>;
  openedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questions?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspacePollQuestionType']>>>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voteCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
}>;

export type WorkspacePollVoterTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollVoterType'] = ResolversParentTypes['WorkspacePollVoterType']> = ResolversObject<{
  hasVoted?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  voterId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspacePollsInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspacePollsInfoType'] = ResolversParentTypes['WorkspacePollsInfoType']> = ResolversObject<{
  canManage?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  myVoterId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceProjectMemberTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceProjectMemberType'] = ResolversParentTypes['WorkspaceProjectMemberType']> = ResolversObject<{
  isCoordinator?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceProjectParticipantTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceProjectParticipantType'] = ResolversParentTypes['WorkspaceProjectParticipantType']> = ResolversObject<{
  name?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceProjectTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceProjectType'] = ResolversParentTypes['WorkspaceProjectType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canManage?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  doneCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isParticipant?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  objective?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  openTaskCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  participantCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  participants?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['WorkspaceProjectParticipantType']>>>, ParentType, ContextType>;
  progress?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  startDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tags?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  targetDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  taskCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceProjectsActivityTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceProjectsActivityType'] = ResolversParentTypes['WorkspaceProjectsActivityType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  action?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  at?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  details?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  entityType?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  taskId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceProjectsInfoTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceProjectsInfoType'] = ResolversParentTypes['WorkspaceProjectsInfoType']> = ResolversObject<{
  canManage?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  myPersonId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceStayHistoryItemTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceStayHistoryItemType'] = ResolversParentTypes['WorkspaceStayHistoryItemType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fromDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  numOfDays?: Resolver<Types.Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  stayReason?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  toDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceTaskCommentTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceTaskCommentType'] = ResolversParentTypes['WorkspaceTaskCommentType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  authorName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canDelete?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOwn?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  taskId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type WorkspaceTaskTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['WorkspaceTaskType'] = ResolversParentTypes['WorkspaceTaskType']> = ResolversObject<{
  _id?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  assigneeId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  assigneeName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  canManage?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  canUpdate?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  commentCount?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  completedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dueDate?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isOverdue?: Resolver<Types.Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  priority?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  progress?: Resolver<Types.Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  projectId?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectTitle?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tags?: Resolver<Types.Maybe<Array<Types.Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  title?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedByName?: Resolver<Types.Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type Resolvers<ContextType = any> = ResolversObject<{
  AdminKarkunLocationType?: AdminKarkunLocationTypeResolvers<ContextType>;
  AdminSampleDataCount?: AdminSampleDataCountResolvers<ContextType>;
  AdminSampleDataResult?: AdminSampleDataResultResolvers<ContextType>;
  AdminSampleDataStatus?: AdminSampleDataStatusResolvers<ContextType>;
  AiAssistantModuleSettingsType?: AiAssistantModuleSettingsTypeResolvers<ContextType>;
  AppraisalCriterionType?: AppraisalCriterionTypeResolvers<ContextType>;
  AppraisalRatingType?: AppraisalRatingTypeResolvers<ContextType>;
  AppraisalTemplateType?: AppraisalTemplateTypeResolvers<ContextType>;
  Attachment?: AttachmentResolvers<ContextType>;
  AuditChecklistItemType?: AuditChecklistItemTypeResolvers<ContextType>;
  AuditChecklistType?: AuditChecklistTypeResolvers<ContextType>;
  AuditFindingType?: AuditFindingTypeResolvers<ContextType>;
  AuditLogType?: AuditLogTypeResolvers<ContextType>;
  BenefitLineType?: BenefitLineTypeResolvers<ContextType>;
  BenefitTypeType?: BenefitTypeTypeResolvers<ContextType>;
  BonusLineType?: BonusLineTypeResolvers<ContextType>;
  BonusRunType?: BonusRunTypeResolvers<ContextType>;
  BonusTypeType?: BonusTypeTypeResolvers<ContextType>;
  CityMehfilType?: CityMehfilTypeResolvers<ContextType>;
  CityType?: CityTypeResolvers<ContextType>;
  CommitteeBasicType?: CommitteeBasicTypeResolvers<ContextType>;
  CommitteeFeatureType?: CommitteeFeatureTypeResolvers<ContextType>;
  CommitteeMemberType?: CommitteeMemberTypeResolvers<ContextType>;
  CommitteeMembersPageType?: CommitteeMembersPageTypeResolvers<ContextType>;
  CommitteeType?: CommitteeTypeResolvers<ContextType>;
  CompetenceCellType?: CompetenceCellTypeResolvers<ContextType>;
  CompetencyType?: CompetencyTypeResolvers<ContextType>;
  CorrespondenceAiChatType?: CorrespondenceAiChatTypeResolvers<ContextType>;
  CorrespondenceAiMessageType?: CorrespondenceAiMessageTypeResolvers<ContextType>;
  CorrespondenceAiQueryResultType?: CorrespondenceAiQueryResultTypeResolvers<ContextType>;
  CorrespondenceAiStatusType?: CorrespondenceAiStatusTypeResolvers<ContextType>;
  CorrespondenceAiViewFieldType?: CorrespondenceAiViewFieldTypeResolvers<ContextType>;
  CorrespondenceAiViewType?: CorrespondenceAiViewTypeResolvers<ContextType>;
  CorrespondenceCategoryQuestionnaireType?: CorrespondenceCategoryQuestionnaireTypeResolvers<ContextType>;
  CorrespondenceConversationType?: CorrespondenceConversationTypeResolvers<ContextType>;
  CorrespondenceEntryType?: CorrespondenceEntryTypeResolvers<ContextType>;
  CorrespondenceFilledAnswerType?: CorrespondenceFilledAnswerTypeResolvers<ContextType>;
  CorrespondenceFilledQuestionnaireType?: CorrespondenceFilledQuestionnaireTypeResolvers<ContextType>;
  CorrespondenceFollowUpAfterType?: CorrespondenceFollowUpAfterTypeResolvers<ContextType>;
  CorrespondenceGroupMember?: CorrespondenceGroupMemberResolvers<ContextType>;
  CorrespondenceInformationRequestType?: CorrespondenceInformationRequestTypeResolvers<ContextType>;
  CorrespondenceIssueCategoryType?: CorrespondenceIssueCategoryTypeResolvers<ContextType>;
  CorrespondenceLibraryResponseType?: CorrespondenceLibraryResponseTypeResolvers<ContextType>;
  CorrespondencePeghamTokenType?: CorrespondencePeghamTokenTypeResolvers<ContextType>;
  CorrespondencePermissionAssignment?: CorrespondencePermissionAssignmentResolvers<ContextType>;
  CorrespondencePermissionCommitteeHolder?: CorrespondencePermissionCommitteeHolderResolvers<ContextType>;
  CorrespondencePermissionGroup?: CorrespondencePermissionGroupResolvers<ContextType>;
  CorrespondencePermissionGroupHolder?: CorrespondencePermissionGroupHolderResolvers<ContextType>;
  CorrespondencePermissionHolder?: CorrespondencePermissionHolderResolvers<ContextType>;
  CorrespondencePersonType?: CorrespondencePersonTypeResolvers<ContextType>;
  CorrespondenceQuestionOptionType?: CorrespondenceQuestionOptionTypeResolvers<ContextType>;
  CorrespondenceQuestionType?: CorrespondenceQuestionTypeResolvers<ContextType>;
  CorrespondenceQuestionnaireNameType?: CorrespondenceQuestionnaireNameTypeResolvers<ContextType>;
  CorrespondenceQuestionnaireToAskType?: CorrespondenceQuestionnaireToAskTypeResolvers<ContextType>;
  CorrespondenceQuestionnaireType?: CorrespondenceQuestionnaireTypeResolvers<ContextType>;
  CorrespondenceRelationshipType?: CorrespondenceRelationshipTypeResolvers<ContextType>;
  CorrespondenceRequestedQuestionnaireType?: CorrespondenceRequestedQuestionnaireTypeResolvers<ContextType>;
  CorrespondenceUserGroup?: CorrespondenceUserGroupResolvers<ContextType>;
  Currency?: GraphQLScalarType;
  DaAccessType?: DaAccessTypeResolvers<ContextType>;
  DaAttendanceSheetRowType?: DaAttendanceSheetRowTypeResolvers<ContextType>;
  DaDutyMemberType?: DaDutyMemberTypeResolvers<ContextType>;
  DaDutyType?: DaDutyTypeResolvers<ContextType>;
  DaMehfilDutyType?: DaMehfilDutyTypeResolvers<ContextType>;
  DaMyDutyType?: DaMyDutyTypeResolvers<ContextType>;
  DaMyLocationType?: DaMyLocationTypeResolvers<ContextType>;
  DaPlanDayType?: DaPlanDayTypeResolvers<ContextType>;
  DaPlanDaysType?: DaPlanDaysTypeResolvers<ContextType>;
  DaPlanKarkunType?: DaPlanKarkunTypeResolvers<ContextType>;
  Date?: GraphQLScalarType;
  DateTime?: GraphQLScalarType;
  DisciplinaryActionType?: DisciplinaryActionTypeResolvers<ContextType>;
  DiscussionAttachmentType?: DiscussionAttachmentTypeResolvers<ContextType>;
  DiscussionInfoType?: DiscussionInfoTypeResolvers<ContextType>;
  DiscussionMemberType?: DiscussionMemberTypeResolvers<ContextType>;
  DiscussionMessagePageType?: DiscussionMessagePageTypeResolvers<ContextType>;
  DiscussionMessageType?: DiscussionMessageTypeResolvers<ContextType>;
  DiscussionReactionType?: DiscussionReactionTypeResolvers<ContextType>;
  DiscussionSyncType?: DiscussionSyncTypeResolvers<ContextType>;
  DiscussionUnreadCountType?: DiscussionUnreadCountTypeResolvers<ContextType>;
  DiscussionVideoCallInfoType?: DiscussionVideoCallInfoTypeResolvers<ContextType>;
  DiscussionVideoCallType?: DiscussionVideoCallTypeResolvers<ContextType>;
  DuplicatePersonGroupType?: DuplicatePersonGroupTypeResolvers<ContextType>;
  DuplicatePersonSummaryType?: DuplicatePersonSummaryTypeResolvers<ContextType>;
  DutyAttendanceSheetRowType?: DutyAttendanceSheetRowTypeResolvers<ContextType>;
  DutyLocationType?: DutyLocationTypeResolvers<ContextType>;
  DutyPlanDaysDayType?: DutyPlanDaysDayTypeResolvers<ContextType>;
  DutyPlanDaysKarkunType?: DutyPlanDaysKarkunTypeResolvers<ContextType>;
  DutyPlanDaysSlotType?: DutyPlanDaysSlotTypeResolvers<ContextType>;
  DutyPlanDaysType?: DutyPlanDaysTypeResolvers<ContextType>;
  DutyPlanWeekSlotType?: DutyPlanWeekSlotTypeResolvers<ContextType>;
  DutyPlanWeekType?: DutyPlanWeekTypeResolvers<ContextType>;
  DutyShiftType?: DutyShiftTypeResolvers<ContextType>;
  DutyType?: DutyTypeResolvers<ContextType>;
  EmailAddress?: GraphQLScalarType;
  EmployeeAttendanceSheetRowType?: EmployeeAttendanceSheetRowTypeResolvers<ContextType>;
  EmployeeCompetenceType?: EmployeeCompetenceTypeResolvers<ContextType>;
  EmployeeRosterDayEmployeeType?: EmployeeRosterDayEmployeeTypeResolvers<ContextType>;
  EmployeeRosterDayType?: EmployeeRosterDayTypeResolvers<ContextType>;
  EmployeeRosterDaysType?: EmployeeRosterDaysTypeResolvers<ContextType>;
  EmploymentEventType?: EmploymentEventTypeResolvers<ContextType>;
  EnrolledTrustedDeviceType?: EnrolledTrustedDeviceTypeResolvers<ContextType>;
  FaceRecognitionSettingsType?: FaceRecognitionSettingsTypeResolvers<ContextType>;
  FaceRecognitionSettingsValuesType?: FaceRecognitionSettingsValuesTypeResolvers<ContextType>;
  FaceVectorResultType?: FaceVectorResultTypeResolvers<ContextType>;
  FreeFormCityType?: FreeFormCityTypeResolvers<ContextType>;
  FreeFormValueType?: FreeFormValueTypeResolvers<ContextType>;
  HrAiConversationType?: HrAiConversationTypeResolvers<ContextType>;
  HrAiDocumentReviewType?: HrAiDocumentReviewTypeResolvers<ContextType>;
  HrAiMessageType?: HrAiMessageTypeResolvers<ContextType>;
  HrAiModelType?: HrAiModelTypeResolvers<ContextType>;
  HrAiModuleSettingsType?: HrAiModuleSettingsTypeResolvers<ContextType>;
  HrAiQueryLogType?: HrAiQueryLogTypeResolvers<ContextType>;
  HrAiQueryResultType?: HrAiQueryResultTypeResolvers<ContextType>;
  HrAiSettingsType?: HrAiSettingsTypeResolvers<ContextType>;
  HrAiStatusType?: HrAiStatusTypeResolvers<ContextType>;
  HrAiUsageRowType?: HrAiUsageRowTypeResolvers<ContextType>;
  HrAiUsageSummaryType?: HrAiUsageSummaryTypeResolvers<ContextType>;
  HrAiViewFieldType?: HrAiViewFieldTypeResolvers<ContextType>;
  HrAiViewType?: HrAiViewTypeResolvers<ContextType>;
  HrAppraisalType?: HrAppraisalTypeResolvers<ContextType>;
  HrAuditType?: HrAuditTypeResolvers<ContextType>;
  HrDocumentAcknowledgementType?: HrDocumentAcknowledgementTypeResolvers<ContextType>;
  HrDocumentAudienceType?: HrDocumentAudienceTypeResolvers<ContextType>;
  HrDocumentPendingCountType?: HrDocumentPendingCountTypeResolvers<ContextType>;
  HrDocumentRevisionType?: HrDocumentRevisionTypeResolvers<ContextType>;
  HrDocumentType?: HrDocumentTypeResolvers<ContextType>;
  HrEmployeeConfirmationInfoType?: HrEmployeeConfirmationInfoTypeResolvers<ContextType>;
  HrEmployeeExitInfoType?: HrEmployeeExitInfoTypeResolvers<ContextType>;
  HrEmployeeType?: HrEmployeeTypeResolvers<ContextType>;
  HrEmploymentSettingsType?: HrEmploymentSettingsTypeResolvers<ContextType>;
  HrFileDownloadType?: HrFileDownloadTypeResolvers<ContextType>;
  HrFileType?: HrFileTypeResolvers<ContextType>;
  HrFileUploadType?: HrFileUploadTypeResolvers<ContextType>;
  HrGroupMember?: HrGroupMemberResolvers<ContextType>;
  HrKarkunAiConversationType?: HrKarkunAiConversationTypeResolvers<ContextType>;
  HrKarkunAiDocumentReviewType?: HrKarkunAiDocumentReviewTypeResolvers<ContextType>;
  HrKarkunAiMessageType?: HrKarkunAiMessageTypeResolvers<ContextType>;
  HrKarkunAiQueryLogType?: HrKarkunAiQueryLogTypeResolvers<ContextType>;
  HrKarkunAiQueryResultType?: HrKarkunAiQueryResultTypeResolvers<ContextType>;
  HrKarkunAiStatusType?: HrKarkunAiStatusTypeResolvers<ContextType>;
  HrKarkunAiViewFieldType?: HrKarkunAiViewFieldTypeResolvers<ContextType>;
  HrKarkunAiViewType?: HrKarkunAiViewTypeResolvers<ContextType>;
  HrKarkunAuditChecklistItemType?: HrKarkunAuditChecklistItemTypeResolvers<ContextType>;
  HrKarkunAuditChecklistType?: HrKarkunAuditChecklistTypeResolvers<ContextType>;
  HrKarkunAuditFindingType?: HrKarkunAuditFindingTypeResolvers<ContextType>;
  HrKarkunAuditType?: HrKarkunAuditTypeResolvers<ContextType>;
  HrKarkunCompetenceCellType?: HrKarkunCompetenceCellTypeResolvers<ContextType>;
  HrKarkunCompetenceType?: HrKarkunCompetenceTypeResolvers<ContextType>;
  HrKarkunCompetencyType?: HrKarkunCompetencyTypeResolvers<ContextType>;
  HrKarkunDocumentAcknowledgementType?: HrKarkunDocumentAcknowledgementTypeResolvers<ContextType>;
  HrKarkunDocumentAssignmentType?: HrKarkunDocumentAssignmentTypeResolvers<ContextType>;
  HrKarkunDocumentAudienceType?: HrKarkunDocumentAudienceTypeResolvers<ContextType>;
  HrKarkunDocumentRevisionType?: HrKarkunDocumentRevisionTypeResolvers<ContextType>;
  HrKarkunDocumentType?: HrKarkunDocumentTypeResolvers<ContextType>;
  HrKarkunDutyCompetenceIssueType?: HrKarkunDutyCompetenceIssueTypeResolvers<ContextType>;
  HrKarkunDutyCompetenceWarningType?: HrKarkunDutyCompetenceWarningTypeResolvers<ContextType>;
  HrKarkunDutyRequirementType?: HrKarkunDutyRequirementTypeResolvers<ContextType>;
  HrKarkunFileDownloadType?: HrKarkunFileDownloadTypeResolvers<ContextType>;
  HrKarkunFileType?: HrKarkunFileTypeResolvers<ContextType>;
  HrKarkunFileUploadType?: HrKarkunFileUploadTypeResolvers<ContextType>;
  HrKarkunInductionItemType?: HrKarkunInductionItemTypeResolvers<ContextType>;
  HrKarkunInductionTemplateItemType?: HrKarkunInductionTemplateItemTypeResolvers<ContextType>;
  HrKarkunInductionTemplateType?: HrKarkunInductionTemplateTypeResolvers<ContextType>;
  HrKarkunInductionType?: HrKarkunInductionTypeResolvers<ContextType>;
  HrKarkunNcrActionType?: HrKarkunNcrActionTypeResolvers<ContextType>;
  HrKarkunNcrType?: HrKarkunNcrTypeResolvers<ContextType>;
  HrKarkunNcrVerificationType?: HrKarkunNcrVerificationTypeResolvers<ContextType>;
  HrKarkunQmsAlertType?: HrKarkunQmsAlertTypeResolvers<ContextType>;
  HrKarkunQmsAttendanceFiguresType?: HrKarkunQmsAttendanceFiguresTypeResolvers<ContextType>;
  HrKarkunQmsAttendanceWindowType?: HrKarkunQmsAttendanceWindowTypeResolvers<ContextType>;
  HrKarkunQmsCapaFiguresType?: HrKarkunQmsCapaFiguresTypeResolvers<ContextType>;
  HrKarkunQmsCompetenceFiguresType?: HrKarkunQmsCompetenceFiguresTypeResolvers<ContextType>;
  HrKarkunQmsDashboardType?: HrKarkunQmsDashboardTypeResolvers<ContextType>;
  HrKarkunQmsDocumentFiguresType?: HrKarkunQmsDocumentFiguresTypeResolvers<ContextType>;
  HrKarkunQmsDutyFiguresType?: HrKarkunQmsDutyFiguresTypeResolvers<ContextType>;
  HrKarkunQmsInductionFiguresType?: HrKarkunQmsInductionFiguresTypeResolvers<ContextType>;
  HrKarkunQmsSettingsType?: HrKarkunQmsSettingsTypeResolvers<ContextType>;
  HrKarkunQmsTrainingFiguresType?: HrKarkunQmsTrainingFiguresTypeResolvers<ContextType>;
  HrKarkunServiceAttendanceFiguresType?: HrKarkunServiceAttendanceFiguresTypeResolvers<ContextType>;
  HrKarkunServiceAttendanceType?: HrKarkunServiceAttendanceTypeResolvers<ContextType>;
  HrKarkunServiceDocumentsType?: HrKarkunServiceDocumentsTypeResolvers<ContextType>;
  HrKarkunServiceRecordType?: HrKarkunServiceRecordTypeResolvers<ContextType>;
  HrKarkunServiceTeamType?: HrKarkunServiceTeamTypeResolvers<ContextType>;
  HrKarkunServiceTrainingSessionType?: HrKarkunServiceTrainingSessionTypeResolvers<ContextType>;
  HrKarkunServiceTrainingType?: HrKarkunServiceTrainingTypeResolvers<ContextType>;
  HrKarkunSkillsMatrixRowType?: HrKarkunSkillsMatrixRowTypeResolvers<ContextType>;
  HrKarkunSkillsMatrixType?: HrKarkunSkillsMatrixTypeResolvers<ContextType>;
  HrKarkunSopFindingType?: HrKarkunSopFindingTypeResolvers<ContextType>;
  HrKarkunSopRuleCheckRunType?: HrKarkunSopRuleCheckRunTypeResolvers<ContextType>;
  HrKarkunSopRuleExtractionType?: HrKarkunSopRuleExtractionTypeResolvers<ContextType>;
  HrKarkunSopRuleParamsType?: HrKarkunSopRuleParamsTypeResolvers<ContextType>;
  HrKarkunSopRuleProposalType?: HrKarkunSopRuleProposalTypeResolvers<ContextType>;
  HrKarkunSopRuleTestType?: HrKarkunSopRuleTestTypeResolvers<ContextType>;
  HrKarkunSopRuleType?: HrKarkunSopRuleTypeResolvers<ContextType>;
  HrKarkunTrainingAttendeeType?: HrKarkunTrainingAttendeeTypeResolvers<ContextType>;
  HrKarkunTrainingCourseCompetencyType?: HrKarkunTrainingCourseCompetencyTypeResolvers<ContextType>;
  HrKarkunTrainingCourseType?: HrKarkunTrainingCourseTypeResolvers<ContextType>;
  HrKarkunTrainingNeedPersonType?: HrKarkunTrainingNeedPersonTypeResolvers<ContextType>;
  HrKarkunTrainingNeedType?: HrKarkunTrainingNeedTypeResolvers<ContextType>;
  HrKarkunTrainingSessionType?: HrKarkunTrainingSessionTypeResolvers<ContextType>;
  HrLoanTransactionType?: HrLoanTransactionTypeResolvers<ContextType>;
  HrLoanType?: HrLoanTypeResolvers<ContextType>;
  HrLoanWriteOffType?: HrLoanWriteOffTypeResolvers<ContextType>;
  HrPayChangeResultType?: HrPayChangeResultTypeResolvers<ContextType>;
  HrPermissionAssignment?: HrPermissionAssignmentResolvers<ContextType>;
  HrPermissionCommitteeHolder?: HrPermissionCommitteeHolderResolvers<ContextType>;
  HrPermissionGroup?: HrPermissionGroupResolvers<ContextType>;
  HrPermissionGroupHolder?: HrPermissionGroupHolderResolvers<ContextType>;
  HrPermissionHolder?: HrPermissionHolderResolvers<ContextType>;
  HrPersonLoanSummaryType?: HrPersonLoanSummaryTypeResolvers<ContextType>;
  HrProbationAppraisalInfoType?: HrProbationAppraisalInfoTypeResolvers<ContextType>;
  HrQmsSettingsType?: HrQmsSettingsTypeResolvers<ContextType>;
  HrSopFindingType?: HrSopFindingTypeResolvers<ContextType>;
  HrSopRuleCheckRunType?: HrSopRuleCheckRunTypeResolvers<ContextType>;
  HrSopRuleExtractionType?: HrSopRuleExtractionTypeResolvers<ContextType>;
  HrSopRuleParamsType?: HrSopRuleParamsTypeResolvers<ContextType>;
  HrSopRuleProposalType?: HrSopRuleProposalTypeResolvers<ContextType>;
  HrSopRuleTestType?: HrSopRuleTestTypeResolvers<ContextType>;
  HrSopRuleType?: HrSopRuleTypeResolvers<ContextType>;
  HrUserGroup?: HrUserGroupResolvers<ContextType>;
  IdCardReadResultType?: IdCardReadResultTypeResolvers<ContextType>;
  InductionItemType?: InductionItemTypeResolvers<ContextType>;
  InductionTemplateItemType?: InductionTemplateItemTypeResolvers<ContextType>;
  InductionTemplateType?: InductionTemplateTypeResolvers<ContextType>;
  InductionType?: InductionTypeResolvers<ContextType>;
  IssuanceForm?: IssuanceFormResolvers<ContextType>;
  ItemCategory?: ItemCategoryResolvers<ContextType>;
  ItemWithQuantity?: ItemWithQuantityResolvers<ContextType>;
  ItemWithQuantityAndPrice?: ItemWithQuantityAndPriceResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  JSONObject?: GraphQLScalarType;
  JobDefinitionType?: JobDefinitionTypeResolvers<ContextType>;
  JobLogEntryType?: JobLogEntryTypeResolvers<ContextType>;
  JobRequirementType?: JobRequirementTypeResolvers<ContextType>;
  JobType?: JobTypeResolvers<ContextType>;
  LeaveAdjustmentType?: LeaveAdjustmentTypeResolvers<ContextType>;
  LeaveBalanceType?: LeaveBalanceTypeResolvers<ContextType>;
  LeaveRequestType?: LeaveRequestTypeResolvers<ContextType>;
  LeaveTypeType?: LeaveTypeTypeResolvers<ContextType>;
  Location?: LocationResolvers<ContextType>;
  MehfilCoordinationGroupMember?: MehfilCoordinationGroupMemberResolvers<ContextType>;
  MehfilCoordinationLocationCommitteeType?: MehfilCoordinationLocationCommitteeTypeResolvers<ContextType>;
  MehfilCoordinationLocationType?: MehfilCoordinationLocationTypeResolvers<ContextType>;
  MehfilCoordinationPermissionAssignment?: MehfilCoordinationPermissionAssignmentResolvers<ContextType>;
  MehfilCoordinationPermissionCommitteeHolder?: MehfilCoordinationPermissionCommitteeHolderResolvers<ContextType>;
  MehfilCoordinationPermissionGroup?: MehfilCoordinationPermissionGroupResolvers<ContextType>;
  MehfilCoordinationPermissionGroupHolder?: MehfilCoordinationPermissionGroupHolderResolvers<ContextType>;
  MehfilCoordinationPermissionHolder?: MehfilCoordinationPermissionHolderResolvers<ContextType>;
  MehfilCoordinationTeamMemberType?: MehfilCoordinationTeamMemberTypeResolvers<ContextType>;
  MehfilCoordinationUserGroup?: MehfilCoordinationUserGroupResolvers<ContextType>;
  MehfilCoordinationVisitActionItemType?: MehfilCoordinationVisitActionItemTypeResolvers<ContextType>;
  MehfilCoordinationVisitLocationType?: MehfilCoordinationVisitLocationTypeResolvers<ContextType>;
  MehfilCoordinationVisitPersonType?: MehfilCoordinationVisitPersonTypeResolvers<ContextType>;
  MehfilCoordinationVisitPlaceType?: MehfilCoordinationVisitPlaceTypeResolvers<ContextType>;
  MehfilCoordinationVisitTravellerType?: MehfilCoordinationVisitTravellerTypeResolvers<ContextType>;
  MehfilCoordinationVisitType?: MehfilCoordinationVisitTypeResolvers<ContextType>;
  MehfilDetailsAccessType?: MehfilDetailsAccessTypeResolvers<ContextType>;
  MehfilDutyType?: MehfilDutyTypeResolvers<ContextType>;
  MehfilLocationKarkunType?: MehfilLocationKarkunTypeResolvers<ContextType>;
  MehfilPermissionsType?: MehfilPermissionsTypeResolvers<ContextType>;
  MpGroupType?: MpGroupTypeResolvers<ContextType>;
  MpPermissionType?: MpPermissionTypeResolvers<ContextType>;
  MpUserType?: MpUserTypeResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  MyAppraisalRatingType?: MyAppraisalRatingTypeResolvers<ContextType>;
  MyAppraisalType?: MyAppraisalTypeResolvers<ContextType>;
  MyAttendanceDayType?: MyAttendanceDayTypeResolvers<ContextType>;
  MyBenefitLineType?: MyBenefitLineTypeResolvers<ContextType>;
  MyCompetenceType?: MyCompetenceTypeResolvers<ContextType>;
  MyEmploymentDetailsType?: MyEmploymentDetailsTypeResolvers<ContextType>;
  MyEmploymentEventType?: MyEmploymentEventTypeResolvers<ContextType>;
  MyHrDocumentType?: MyHrDocumentTypeResolvers<ContextType>;
  MyLeaveAdjustmentType?: MyLeaveAdjustmentTypeResolvers<ContextType>;
  MyLeaveRequestType?: MyLeaveRequestTypeResolvers<ContextType>;
  MyLeaveType?: MyLeaveTypeResolvers<ContextType>;
  MyLoanType?: MyLoanTypeResolvers<ContextType>;
  MyMehfilDetailsLocationType?: MyMehfilDetailsLocationTypeResolvers<ContextType>;
  MyMehfilKarkunsLocationType?: MyMehfilKarkunsLocationTypeResolvers<ContextType>;
  MyMehfilPermissionsLocationType?: MyMehfilPermissionsLocationTypeResolvers<ContextType>;
  MyPayLineType?: MyPayLineTypeResolvers<ContextType>;
  MyPayType?: MyPayTypeResolvers<ContextType>;
  MySalaryType?: MySalaryTypeResolvers<ContextType>;
  MyTrainingSessionType?: MyTrainingSessionTypeResolvers<ContextType>;
  NcrActionType?: NcrActionTypeResolvers<ContextType>;
  NcrType?: NcrTypeResolvers<ContextType>;
  NcrVerificationType?: NcrVerificationTypeResolvers<ContextType>;
  NotificationCountType?: NotificationCountTypeResolvers<ContextType>;
  NotificationType?: NotificationTypeResolvers<ContextType>;
  OrgLocationFeaturePermissionType?: OrgLocationFeaturePermissionTypeResolvers<ContextType>;
  OrgLocationFeaturePermissionUserType?: OrgLocationFeaturePermissionUserTypeResolvers<ContextType>;
  OrgLocationFeaturePermissionsType?: OrgLocationFeaturePermissionsTypeResolvers<ContextType>;
  OrgLocationMehfilDetailsType?: OrgLocationMehfilDetailsTypeResolvers<ContextType>;
  OrgLocationObserverStatType?: OrgLocationObserverStatTypeResolvers<ContextType>;
  OrgLocationType?: OrgLocationTypeResolvers<ContextType>;
  PagedAuditLogType?: PagedAuditLogTypeResolvers<ContextType>;
  PagedBonusRunType?: PagedBonusRunTypeResolvers<ContextType>;
  PagedCityType?: PagedCityTypeResolvers<ContextType>;
  PagedCorrespondenceConversationType?: PagedCorrespondenceConversationTypeResolvers<ContextType>;
  PagedCorrespondencePeghamTokenType?: PagedCorrespondencePeghamTokenTypeResolvers<ContextType>;
  PagedCorrespondencePersonType?: PagedCorrespondencePersonTypeResolvers<ContextType>;
  PagedEmployeeCompetenceType?: PagedEmployeeCompetenceTypeResolvers<ContextType>;
  PagedFreeFormCity?: PagedFreeFormCityResolvers<ContextType>;
  PagedFreeFormValue?: PagedFreeFormValueResolvers<ContextType>;
  PagedHrAppraisalType?: PagedHrAppraisalTypeResolvers<ContextType>;
  PagedHrAuditType?: PagedHrAuditTypeResolvers<ContextType>;
  PagedHrDocumentRevisionType?: PagedHrDocumentRevisionTypeResolvers<ContextType>;
  PagedHrDocumentType?: PagedHrDocumentTypeResolvers<ContextType>;
  PagedHrEmployeeType?: PagedHrEmployeeTypeResolvers<ContextType>;
  PagedHrKarkunAuditType?: PagedHrKarkunAuditTypeResolvers<ContextType>;
  PagedHrKarkunCompetenceType?: PagedHrKarkunCompetenceTypeResolvers<ContextType>;
  PagedHrKarkunDocumentType?: PagedHrKarkunDocumentTypeResolvers<ContextType>;
  PagedHrKarkunNcrType?: PagedHrKarkunNcrTypeResolvers<ContextType>;
  PagedHrKarkunSopFindingType?: PagedHrKarkunSopFindingTypeResolvers<ContextType>;
  PagedHrKarkunTrainingSessionType?: PagedHrKarkunTrainingSessionTypeResolvers<ContextType>;
  PagedHrLoanType?: PagedHrLoanTypeResolvers<ContextType>;
  PagedHrLoanWriteOffType?: PagedHrLoanWriteOffTypeResolvers<ContextType>;
  PagedHrSopFindingType?: PagedHrSopFindingTypeResolvers<ContextType>;
  PagedIssuanceForm?: PagedIssuanceFormResolvers<ContextType>;
  PagedJobLogsType?: PagedJobLogsTypeResolvers<ContextType>;
  PagedKarkunType?: PagedKarkunTypeResolvers<ContextType>;
  PagedLeaveRequestType?: PagedLeaveRequestTypeResolvers<ContextType>;
  PagedMehfilCoordinationVisitActionItemType?: PagedMehfilCoordinationVisitActionItemTypeResolvers<ContextType>;
  PagedMehfilCoordinationVisitType?: PagedMehfilCoordinationVisitTypeResolvers<ContextType>;
  PagedMehfilLocationKarkunType?: PagedMehfilLocationKarkunTypeResolvers<ContextType>;
  PagedNcrType?: PagedNcrTypeResolvers<ContextType>;
  PagedPeopleType?: PagedPeopleTypeResolvers<ContextType>;
  PagedPickerPersonType?: PagedPickerPersonTypeResolvers<ContextType>;
  PagedPurchaseForm?: PagedPurchaseFormResolvers<ContextType>;
  PagedPurchasingCatalogItems?: PagedPurchasingCatalogItemsResolvers<ContextType>;
  PagedPurchasingInvoices?: PagedPurchasingInvoicesResolvers<ContextType>;
  PagedPurchasingOrders?: PagedPurchasingOrdersResolvers<ContextType>;
  PagedPurchasingPayments?: PagedPurchasingPaymentsResolvers<ContextType>;
  PagedPurchasingPettyCashExpenseHeads?: PagedPurchasingPettyCashExpenseHeadsResolvers<ContextType>;
  PagedPurchasingPettyCashFunds?: PagedPurchasingPettyCashFundsResolvers<ContextType>;
  PagedPurchasingPettyCashReplenishments?: PagedPurchasingPettyCashReplenishmentsResolvers<ContextType>;
  PagedPurchasingPettyCashVouchers?: PagedPurchasingPettyCashVouchersResolvers<ContextType>;
  PagedPurchasingProjects?: PagedPurchasingProjectsResolvers<ContextType>;
  PagedPurchasingQuotes?: PagedPurchasingQuotesResolvers<ContextType>;
  PagedPurchasingReceipts?: PagedPurchasingReceiptsResolvers<ContextType>;
  PagedPurchasingRequisitions?: PagedPurchasingRequisitionsResolvers<ContextType>;
  PagedPurchasingVendors?: PagedPurchasingVendorsResolvers<ContextType>;
  PagedSalaryType?: PagedSalaryTypeResolvers<ContextType>;
  PagedScheduledJobsType?: PagedScheduledJobsTypeResolvers<ContextType>;
  PagedSecurityCardPersonType?: PagedSecurityCardPersonTypeResolvers<ContextType>;
  PagedSecurityDrillType?: PagedSecurityDrillTypeResolvers<ContextType>;
  PagedSecurityIncidentType?: PagedSecurityIncidentTypeResolvers<ContextType>;
  PagedSecurityInspectionType?: PagedSecurityInspectionTypeResolvers<ContextType>;
  PagedSecurityLogType?: PagedSecurityLogTypeResolvers<ContextType>;
  PagedSecurityLostFoundItemType?: PagedSecurityLostFoundItemTypeResolvers<ContextType>;
  PagedSecurityRestrictionType?: PagedSecurityRestrictionTypeResolvers<ContextType>;
  PagedSecurityRiskType?: PagedSecurityRiskTypeResolvers<ContextType>;
  PagedSecurityServerAlertGroupType?: PagedSecurityServerAlertGroupTypeResolvers<ContextType>;
  PagedSecurityServerAlertType?: PagedSecurityServerAlertTypeResolvers<ContextType>;
  PagedSecurityServerProfileType?: PagedSecurityServerProfileTypeResolvers<ContextType>;
  PagedStockAdjustment?: PagedStockAdjustmentResolvers<ContextType>;
  PagedStockItem?: PagedStockItemResolvers<ContextType>;
  PagedStoreOrders?: PagedStoreOrdersResolvers<ContextType>;
  PagedStoreReceipts?: PagedStoreReceiptsResolvers<ContextType>;
  PagedTrainingSessionType?: PagedTrainingSessionTypeResolvers<ContextType>;
  PagedUserGroupType?: PagedUserGroupTypeResolvers<ContextType>;
  PagedUserType?: PagedUserTypeResolvers<ContextType>;
  PagedVisitorCardType?: PagedVisitorCardTypeResolvers<ContextType>;
  PagedVisitorReportType?: PagedVisitorReportTypeResolvers<ContextType>;
  PagedVisitorStayType?: PagedVisitorStayTypeResolvers<ContextType>;
  PagedVisitorType?: PagedVisitorTypeResolvers<ContextType>;
  PagedWorkspaceDocumentType?: PagedWorkspaceDocumentTypeResolvers<ContextType>;
  PagedWorkspaceMeetingActionItemType?: PagedWorkspaceMeetingActionItemTypeResolvers<ContextType>;
  PagedWorkspaceMeetingType?: PagedWorkspaceMeetingTypeResolvers<ContextType>;
  PagedWorkspaceMonitoringAlertType?: PagedWorkspaceMonitoringAlertTypeResolvers<ContextType>;
  PagedWorkspaceMonitoringProfileType?: PagedWorkspaceMonitoringProfileTypeResolvers<ContextType>;
  PagedWorkspaceNightStayType?: PagedWorkspaceNightStayTypeResolvers<ContextType>;
  PagedWorkspacePollType?: PagedWorkspacePollTypeResolvers<ContextType>;
  PagedWorkspaceProjectType?: PagedWorkspaceProjectTypeResolvers<ContextType>;
  PagedWorkspaceTaskCommentType?: PagedWorkspaceTaskCommentTypeResolvers<ContextType>;
  PagedWorkspaceTaskType?: PagedWorkspaceTaskTypeResolvers<ContextType>;
  PeopleRegistrationImageSettingsType?: PeopleRegistrationImageSettingsTypeResolvers<ContextType>;
  PeopleRegistrationImageSettingsValuesType?: PeopleRegistrationImageSettingsValuesTypeResolvers<ContextType>;
  PeopleSearchFaceSettingsType?: PeopleSearchFaceSettingsTypeResolvers<ContextType>;
  PeopleSearchFaceSettingsValuesType?: PeopleSearchFaceSettingsValuesTypeResolvers<ContextType>;
  PeopleTagType?: PeopleTagTypeResolvers<ContextType>;
  PersonBasicSharedDataType?: PersonBasicSharedDataTypeResolvers<ContextType>;
  PersonBasicType?: PersonBasicTypeResolvers<ContextType>;
  PersonEmployeeDataType?: PersonEmployeeDataTypeResolvers<ContextType>;
  PersonHrDocumentType?: PersonHrDocumentTypeResolvers<ContextType>;
  PersonHrKarkunDocumentType?: PersonHrKarkunDocumentTypeResolvers<ContextType>;
  PersonImageVectorDataType?: PersonImageVectorDataTypeResolvers<ContextType>;
  PersonKarkunDataType?: PersonKarkunDataTypeResolvers<ContextType>;
  PersonRelationCountType?: PersonRelationCountTypeResolvers<ContextType>;
  PersonRelationCounts?: PersonRelationCountsResolvers<ContextType>;
  PersonSharedDataType?: PersonSharedDataTypeResolvers<ContextType>;
  PersonType?: PersonTypeResolvers<ContextType>;
  PersonVisitorDataType?: PersonVisitorDataTypeResolvers<ContextType>;
  PhoneNumber?: GraphQLScalarType;
  PhysicalStore?: PhysicalStoreResolvers<ContextType>;
  PickerPersonType?: PickerPersonTypeResolvers<ContextType>;
  PostalCode?: GraphQLScalarType;
  PurchaseForm?: PurchaseFormResolvers<ContextType>;
  PurchasingAttachment?: PurchasingAttachmentResolvers<ContextType>;
  PurchasingAttachmentDownload?: PurchasingAttachmentDownloadResolvers<ContextType>;
  PurchasingAttachmentUpload?: PurchasingAttachmentUploadResolvers<ContextType>;
  PurchasingCatalogItem?: PurchasingCatalogItemResolvers<ContextType>;
  PurchasingDashboard?: PurchasingDashboardResolvers<ContextType>;
  PurchasingGroupMember?: PurchasingGroupMemberResolvers<ContextType>;
  PurchasingInvoice?: PurchasingInvoiceResolvers<ContextType>;
  PurchasingInvoiceLine?: PurchasingInvoiceLineResolvers<ContextType>;
  PurchasingLedgerEntry?: PurchasingLedgerEntryResolvers<ContextType>;
  PurchasingMonthlySpending?: PurchasingMonthlySpendingResolvers<ContextType>;
  PurchasingOpenOrder?: PurchasingOpenOrderResolvers<ContextType>;
  PurchasingOrder?: PurchasingOrderResolvers<ContextType>;
  PurchasingOrderLine?: PurchasingOrderLineResolvers<ContextType>;
  PurchasingPayablesAgingRow?: PurchasingPayablesAgingRowResolvers<ContextType>;
  PurchasingPayment?: PurchasingPaymentResolvers<ContextType>;
  PurchasingPaymentAllocation?: PurchasingPaymentAllocationResolvers<ContextType>;
  PurchasingPermissionAssignment?: PurchasingPermissionAssignmentResolvers<ContextType>;
  PurchasingPermissionCommitteeHolder?: PurchasingPermissionCommitteeHolderResolvers<ContextType>;
  PurchasingPermissionGroup?: PurchasingPermissionGroupResolvers<ContextType>;
  PurchasingPermissionGroupHolder?: PurchasingPermissionGroupHolderResolvers<ContextType>;
  PurchasingPermissionHolder?: PurchasingPermissionHolderResolvers<ContextType>;
  PurchasingPettyCashExpenseHead?: PurchasingPettyCashExpenseHeadResolvers<ContextType>;
  PurchasingPettyCashFund?: PurchasingPettyCashFundResolvers<ContextType>;
  PurchasingPettyCashLedger?: PurchasingPettyCashLedgerResolvers<ContextType>;
  PurchasingPettyCashLedgerHead?: PurchasingPettyCashLedgerHeadResolvers<ContextType>;
  PurchasingPettyCashReplenishment?: PurchasingPettyCashReplenishmentResolvers<ContextType>;
  PurchasingPettyCashVoucher?: PurchasingPettyCashVoucherResolvers<ContextType>;
  PurchasingPettyCashVoucherLine?: PurchasingPettyCashVoucherLineResolvers<ContextType>;
  PurchasingProject?: PurchasingProjectResolvers<ContextType>;
  PurchasingProjectDashboard?: PurchasingProjectDashboardResolvers<ContextType>;
  PurchasingProjectInvoice?: PurchasingProjectInvoiceResolvers<ContextType>;
  PurchasingProjectPayment?: PurchasingProjectPaymentResolvers<ContextType>;
  PurchasingProjectSummary?: PurchasingProjectSummaryResolvers<ContextType>;
  PurchasingProjectVendorSpending?: PurchasingProjectVendorSpendingResolvers<ContextType>;
  PurchasingQuote?: PurchasingQuoteResolvers<ContextType>;
  PurchasingQuoteLine?: PurchasingQuoteLineResolvers<ContextType>;
  PurchasingReceipt?: PurchasingReceiptResolvers<ContextType>;
  PurchasingReceiptLine?: PurchasingReceiptLineResolvers<ContextType>;
  PurchasingRequisition?: PurchasingRequisitionResolvers<ContextType>;
  PurchasingRequisitionLine?: PurchasingRequisitionLineResolvers<ContextType>;
  PurchasingUserGroup?: PurchasingUserGroupResolvers<ContextType>;
  PurchasingVendor?: PurchasingVendorResolvers<ContextType>;
  PurchasingVendorLedger?: PurchasingVendorLedgerResolvers<ContextType>;
  PurchasingVendorSpending?: PurchasingVendorSpendingResolvers<ContextType>;
  QmsAlertType?: QmsAlertTypeResolvers<ContextType>;
  QmsAppraisalFiguresType?: QmsAppraisalFiguresTypeResolvers<ContextType>;
  QmsCapaFiguresType?: QmsCapaFiguresTypeResolvers<ContextType>;
  QmsCompetenceFiguresType?: QmsCompetenceFiguresTypeResolvers<ContextType>;
  QmsDashboardType?: QmsDashboardTypeResolvers<ContextType>;
  QmsDocumentFiguresType?: QmsDocumentFiguresTypeResolvers<ContextType>;
  QmsJobFiguresType?: QmsJobFiguresTypeResolvers<ContextType>;
  QmsPeopleFiguresType?: QmsPeopleFiguresTypeResolvers<ContextType>;
  QmsTrainingFiguresType?: QmsTrainingFiguresTypeResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  ReferenceCommitteeType?: ReferenceCommitteeTypeResolvers<ContextType>;
  ReferenceDutyShiftType?: ReferenceDutyShiftTypeResolvers<ContextType>;
  ReferenceDutyType?: ReferenceDutyTypeResolvers<ContextType>;
  ReferenceJobType?: ReferenceJobTypeResolvers<ContextType>;
  ReferenceOrgLocationType?: ReferenceOrgLocationTypeResolvers<ContextType>;
  ReferencePhysicalStoreType?: ReferencePhysicalStoreTypeResolvers<ContextType>;
  ReferenceStockItemType?: ReferenceStockItemTypeResolvers<ContextType>;
  SalaryBonusType?: SalaryBonusTypeResolvers<ContextType>;
  SalaryLoanDeductionType?: SalaryLoanDeductionTypeResolvers<ContextType>;
  SalaryType?: SalaryTypeResolvers<ContextType>;
  ScheduledJobType?: ScheduledJobTypeResolvers<ContextType>;
  SecurityAiChatType?: SecurityAiChatTypeResolvers<ContextType>;
  SecurityAiMessageType?: SecurityAiMessageTypeResolvers<ContextType>;
  SecurityAiQueryResultType?: SecurityAiQueryResultTypeResolvers<ContextType>;
  SecurityAiStatusType?: SecurityAiStatusTypeResolvers<ContextType>;
  SecurityAiViewFieldType?: SecurityAiViewFieldTypeResolvers<ContextType>;
  SecurityAiViewType?: SecurityAiViewTypeResolvers<ContextType>;
  SecurityAreaType?: SecurityAreaTypeResolvers<ContextType>;
  SecurityBoothType?: SecurityBoothTypeResolvers<ContextType>;
  SecurityCardPersonType?: SecurityCardPersonTypeResolvers<ContextType>;
  SecurityCardType?: SecurityCardTypeResolvers<ContextType>;
  SecurityCardsType?: SecurityCardsTypeResolvers<ContextType>;
  SecurityDrillType?: SecurityDrillTypeResolvers<ContextType>;
  SecurityEventDutyType?: SecurityEventDutyTypeResolvers<ContextType>;
  SecurityEventIncidentReportType?: SecurityEventIncidentReportTypeResolvers<ContextType>;
  SecurityEventKarkunType?: SecurityEventKarkunTypeResolvers<ContextType>;
  SecurityEventLangarDishType?: SecurityEventLangarDishTypeResolvers<ContextType>;
  SecurityEventLangarLocationType?: SecurityEventLangarLocationTypeResolvers<ContextType>;
  SecurityEventReportCountType?: SecurityEventReportCountTypeResolvers<ContextType>;
  SecurityEventReportHourType?: SecurityEventReportHourTypeResolvers<ContextType>;
  SecurityEventRiskAssessmentRiskType?: SecurityEventRiskAssessmentRiskTypeResolvers<ContextType>;
  SecurityEventRiskAssessmentType?: SecurityEventRiskAssessmentTypeResolvers<ContextType>;
  SecurityEventType?: SecurityEventTypeResolvers<ContextType>;
  SecurityFileDownloadType?: SecurityFileDownloadTypeResolvers<ContextType>;
  SecurityFileType?: SecurityFileTypeResolvers<ContextType>;
  SecurityFileUploadType?: SecurityFileUploadTypeResolvers<ContextType>;
  SecurityGroupMember?: SecurityGroupMemberResolvers<ContextType>;
  SecurityIncidentActionType?: SecurityIncidentActionTypeResolvers<ContextType>;
  SecurityIncidentCategoryType?: SecurityIncidentCategoryTypeResolvers<ContextType>;
  SecurityIncidentPersonType?: SecurityIncidentPersonTypeResolvers<ContextType>;
  SecurityIncidentReopeningType?: SecurityIncidentReopeningTypeResolvers<ContextType>;
  SecurityIncidentRiskType?: SecurityIncidentRiskTypeResolvers<ContextType>;
  SecurityIncidentTimelineEntryType?: SecurityIncidentTimelineEntryTypeResolvers<ContextType>;
  SecurityIncidentType?: SecurityIncidentTypeResolvers<ContextType>;
  SecurityIncidentVerificationType?: SecurityIncidentVerificationTypeResolvers<ContextType>;
  SecurityInspectionChecklistItemType?: SecurityInspectionChecklistItemTypeResolvers<ContextType>;
  SecurityInspectionChecklistType?: SecurityInspectionChecklistTypeResolvers<ContextType>;
  SecurityInspectionFindingType?: SecurityInspectionFindingTypeResolvers<ContextType>;
  SecurityInspectionType?: SecurityInspectionTypeResolvers<ContextType>;
  SecurityLogType?: SecurityLogTypeResolvers<ContextType>;
  SecurityLogUserOption?: SecurityLogUserOptionResolvers<ContextType>;
  SecurityLostFoundItemType?: SecurityLostFoundItemTypeResolvers<ContextType>;
  SecurityPermissionAssignment?: SecurityPermissionAssignmentResolvers<ContextType>;
  SecurityPermissionCommitteeHolder?: SecurityPermissionCommitteeHolderResolvers<ContextType>;
  SecurityPermissionGroup?: SecurityPermissionGroupResolvers<ContextType>;
  SecurityPermissionGroupHolder?: SecurityPermissionGroupHolderResolvers<ContextType>;
  SecurityPermissionHolder?: SecurityPermissionHolderResolvers<ContextType>;
  SecurityQmsActionOwnerType?: SecurityQmsActionOwnerTypeResolvers<ContextType>;
  SecurityQmsAlertType?: SecurityQmsAlertTypeResolvers<ContextType>;
  SecurityQmsCountType?: SecurityQmsCountTypeResolvers<ContextType>;
  SecurityQmsDashboardType?: SecurityQmsDashboardTypeResolvers<ContextType>;
  SecurityQmsHeatCellType?: SecurityQmsHeatCellTypeResolvers<ContextType>;
  SecurityQmsIncidentFiguresType?: SecurityQmsIncidentFiguresTypeResolvers<ContextType>;
  SecurityQmsInspectionFiguresType?: SecurityQmsInspectionFiguresTypeResolvers<ContextType>;
  SecurityQmsMonthType?: SecurityQmsMonthTypeResolvers<ContextType>;
  SecurityQmsRepeatPersonType?: SecurityQmsRepeatPersonTypeResolvers<ContextType>;
  SecurityQmsRiskFiguresType?: SecurityQmsRiskFiguresTypeResolvers<ContextType>;
  SecurityQmsSettingsType?: SecurityQmsSettingsTypeResolvers<ContextType>;
  SecurityRestrictionMatchType?: SecurityRestrictionMatchTypeResolvers<ContextType>;
  SecurityRestrictionOverrideType?: SecurityRestrictionOverrideTypeResolvers<ContextType>;
  SecurityRestrictionType?: SecurityRestrictionTypeResolvers<ContextType>;
  SecurityRiskReviewType?: SecurityRiskReviewTypeResolvers<ContextType>;
  SecurityRiskType?: SecurityRiskTypeResolvers<ContextType>;
  SecurityServerAlertGroupType?: SecurityServerAlertGroupTypeResolvers<ContextType>;
  SecurityServerAlertSyncStatusType?: SecurityServerAlertSyncStatusTypeResolvers<ContextType>;
  SecurityServerAlertType?: SecurityServerAlertTypeResolvers<ContextType>;
  SecurityServerChannelConnectionType?: SecurityServerChannelConnectionTypeResolvers<ContextType>;
  SecurityServerChannelType?: SecurityServerChannelTypeResolvers<ContextType>;
  SecurityServerProfileImageType?: SecurityServerProfileImageTypeResolvers<ContextType>;
  SecurityServerProfileType?: SecurityServerProfileTypeResolvers<ContextType>;
  SecurityServerUsageChannelType?: SecurityServerUsageChannelTypeResolvers<ContextType>;
  SecurityServerUsageServerType?: SecurityServerUsageServerTypeResolvers<ContextType>;
  SecurityServerUsageSummaryType?: SecurityServerUsageSummaryTypeResolvers<ContextType>;
  SecurityUserGroup?: SecurityUserGroupResolvers<ContextType>;
  SkillsMatrixRowType?: SkillsMatrixRowTypeResolvers<ContextType>;
  SkillsMatrixType?: SkillsMatrixTypeResolvers<ContextType>;
  StockAdjustment?: StockAdjustmentResolvers<ContextType>;
  StockItem?: StockItemResolvers<ContextType>;
  StoreOrder?: StoreOrderResolvers<ContextType>;
  StoreOrderLine?: StoreOrderLineResolvers<ContextType>;
  StorePermissionGroupHolder?: StorePermissionGroupHolderResolvers<ContextType>;
  StorePermissionHolders?: StorePermissionHoldersResolvers<ContextType>;
  StorePermissionUserHolder?: StorePermissionUserHolderResolvers<ContextType>;
  StoreReceipt?: StoreReceiptResolvers<ContextType>;
  StoreReceiptLine?: StoreReceiptLineResolvers<ContextType>;
  StoreUserGroup?: StoreUserGroupResolvers<ContextType>;
  StoreUserGroupMember?: StoreUserGroupMemberResolvers<ContextType>;
  SyncOrgLocationObserversResult?: SyncOrgLocationObserversResultResolvers<ContextType>;
  TeamAssignmentType?: TeamAssignmentTypeResolvers<ContextType>;
  TeamMemberType?: TeamMemberTypeResolvers<ContextType>;
  TeamType?: TeamTypeResolvers<ContextType>;
  Time?: GraphQLScalarType;
  Timestamp?: GraphQLScalarType;
  TrainingAttendeeType?: TrainingAttendeeTypeResolvers<ContextType>;
  TrainingCourseCompetencyType?: TrainingCourseCompetencyTypeResolvers<ContextType>;
  TrainingCourseType?: TrainingCourseTypeResolvers<ContextType>;
  TrainingEffectivenessType?: TrainingEffectivenessTypeResolvers<ContextType>;
  TrainingNeedPersonType?: TrainingNeedPersonTypeResolvers<ContextType>;
  TrainingNeedType?: TrainingNeedTypeResolvers<ContextType>;
  TrainingSessionType?: TrainingSessionTypeResolvers<ContextType>;
  TrustedDeviceType?: TrustedDeviceTypeResolvers<ContextType>;
  TwoFactorSetupType?: TwoFactorSetupTypeResolvers<ContextType>;
  URL?: GraphQLScalarType;
  UserAccountAvailabilityType?: UserAccountAvailabilityTypeResolvers<ContextType>;
  UserGroupMemberType?: UserGroupMemberTypeResolvers<ContextType>;
  UserGroupType?: UserGroupTypeResolvers<ContextType>;
  UserType?: UserTypeResolvers<ContextType>;
  UtcOffset?: GraphQLScalarType;
  Vendor?: VendorResolvers<ContextType>;
  VisitorCardType?: VisitorCardTypeResolvers<ContextType>;
  VisitorFaceMatchType?: VisitorFaceMatchTypeResolvers<ContextType>;
  VisitorReportRowType?: VisitorReportRowTypeResolvers<ContextType>;
  VisitorStayType?: VisitorStayTypeResolvers<ContextType>;
  WorkspaceCommitteeMemberType?: WorkspaceCommitteeMemberTypeResolvers<ContextType>;
  WorkspaceCommitteeType?: WorkspaceCommitteeTypeResolvers<ContextType>;
  WorkspaceDashboardType?: WorkspaceDashboardTypeResolvers<ContextType>;
  WorkspaceDocumentActivityType?: WorkspaceDocumentActivityTypeResolvers<ContextType>;
  WorkspaceDocumentDownloadType?: WorkspaceDocumentDownloadTypeResolvers<ContextType>;
  WorkspaceDocumentFolderContentsType?: WorkspaceDocumentFolderContentsTypeResolvers<ContextType>;
  WorkspaceDocumentFolderType?: WorkspaceDocumentFolderTypeResolvers<ContextType>;
  WorkspaceDocumentLockType?: WorkspaceDocumentLockTypeResolvers<ContextType>;
  WorkspaceDocumentTrashType?: WorkspaceDocumentTrashTypeResolvers<ContextType>;
  WorkspaceDocumentType?: WorkspaceDocumentTypeResolvers<ContextType>;
  WorkspaceDocumentUploadType?: WorkspaceDocumentUploadTypeResolvers<ContextType>;
  WorkspaceDocumentVersionType?: WorkspaceDocumentVersionTypeResolvers<ContextType>;
  WorkspaceDocumentsInfoType?: WorkspaceDocumentsInfoTypeResolvers<ContextType>;
  WorkspaceLocationType?: WorkspaceLocationTypeResolvers<ContextType>;
  WorkspaceMeetingActionItemType?: WorkspaceMeetingActionItemTypeResolvers<ContextType>;
  WorkspaceMeetingActivityType?: WorkspaceMeetingActivityTypeResolvers<ContextType>;
  WorkspaceMeetingAgendaItemType?: WorkspaceMeetingAgendaItemTypeResolvers<ContextType>;
  WorkspaceMeetingAttachmentType?: WorkspaceMeetingAttachmentTypeResolvers<ContextType>;
  WorkspaceMeetingDownloadType?: WorkspaceMeetingDownloadTypeResolvers<ContextType>;
  WorkspaceMeetingMemberType?: WorkspaceMeetingMemberTypeResolvers<ContextType>;
  WorkspaceMeetingParticipantType?: WorkspaceMeetingParticipantTypeResolvers<ContextType>;
  WorkspaceMeetingType?: WorkspaceMeetingTypeResolvers<ContextType>;
  WorkspaceMeetingUploadType?: WorkspaceMeetingUploadTypeResolvers<ContextType>;
  WorkspaceMeetingVideoCallInfoType?: WorkspaceMeetingVideoCallInfoTypeResolvers<ContextType>;
  WorkspaceMeetingVideoCallType?: WorkspaceMeetingVideoCallTypeResolvers<ContextType>;
  WorkspaceMeetingsInfoType?: WorkspaceMeetingsInfoTypeResolvers<ContextType>;
  WorkspaceMehfilDetailsType?: WorkspaceMehfilDetailsTypeResolvers<ContextType>;
  WorkspaceMonitoringAlertType?: WorkspaceMonitoringAlertTypeResolvers<ContextType>;
  WorkspaceMonitoringProfilePhotoType?: WorkspaceMonitoringProfilePhotoTypeResolvers<ContextType>;
  WorkspaceMonitoringProfileType?: WorkspaceMonitoringProfileTypeResolvers<ContextType>;
  WorkspaceNightStayType?: WorkspaceNightStayTypeResolvers<ContextType>;
  WorkspacePollActivityType?: WorkspacePollActivityTypeResolvers<ContextType>;
  WorkspacePollAnswerType?: WorkspacePollAnswerTypeResolvers<ContextType>;
  WorkspacePollOptionResultType?: WorkspacePollOptionResultTypeResolvers<ContextType>;
  WorkspacePollOptionType?: WorkspacePollOptionTypeResolvers<ContextType>;
  WorkspacePollQuestionResultType?: WorkspacePollQuestionResultTypeResolvers<ContextType>;
  WorkspacePollQuestionType?: WorkspacePollQuestionTypeResolvers<ContextType>;
  WorkspacePollResultsType?: WorkspacePollResultsTypeResolvers<ContextType>;
  WorkspacePollType?: WorkspacePollTypeResolvers<ContextType>;
  WorkspacePollVoterType?: WorkspacePollVoterTypeResolvers<ContextType>;
  WorkspacePollsInfoType?: WorkspacePollsInfoTypeResolvers<ContextType>;
  WorkspaceProjectMemberType?: WorkspaceProjectMemberTypeResolvers<ContextType>;
  WorkspaceProjectParticipantType?: WorkspaceProjectParticipantTypeResolvers<ContextType>;
  WorkspaceProjectType?: WorkspaceProjectTypeResolvers<ContextType>;
  WorkspaceProjectsActivityType?: WorkspaceProjectsActivityTypeResolvers<ContextType>;
  WorkspaceProjectsInfoType?: WorkspaceProjectsInfoTypeResolvers<ContextType>;
  WorkspaceStayHistoryItemType?: WorkspaceStayHistoryItemTypeResolvers<ContextType>;
  WorkspaceTaskCommentType?: WorkspaceTaskCommentTypeResolvers<ContextType>;
  WorkspaceTaskType?: WorkspaceTaskTypeResolvers<ContextType>;
}>;

export type DirectiveResolvers<ContextType = any> = ResolversObject<{
  checkCommitteeAccess?: CheckCommitteeAccessDirectiveResolver<any, any, ContextType>;
  checkDutiesAttendanceAccess?: CheckDutiesAttendanceAccessDirectiveResolver<any, any, ContextType>;
  checkInstanceAccess?: CheckInstanceAccessDirectiveResolver<any, any, ContextType>;
  checkMehfilDetailsAccess?: CheckMehfilDetailsAccessDirectiveResolver<any, any, ContextType>;
  checkMehfilKarkunsAccess?: CheckMehfilKarkunsAccessDirectiveResolver<any, any, ContextType>;
  checkMehfilPermissionsAccess?: CheckMehfilPermissionsAccessDirectiveResolver<any, any, ContextType>;
  checkPermissions?: CheckPermissionsDirectiveResolver<any, any, ContextType>;
  checkStoreAccess?: CheckStoreAccessDirectiveResolver<any, any, ContextType>;
  superAdminOnly?: SuperAdminOnlyDirectiveResolver<any, any, ContextType>;
}>;
