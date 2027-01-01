/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type * as Types from './graphql';

export type AdminHrEmployeesBaseDataInput = {
  employeeCount?: number | null | undefined;
  include: Array<AdminHrEmployeesBaseOption>;
};

export type AdminHrEmployeesBaseOption =
  | 'DOCUMENTS'
  | 'EMPLOYEES'
  | 'QUALITY_SETUP'
  | 'SETUP'
  | 'SOP_RULES';

export type AdminHrEmployeesTransactionalDataInput = {
  fromDate: string;
  include: Array<AdminHrEmployeesTransactionalOption>;
  toDate: string;
};

export type AdminHrEmployeesTransactionalOption =
  | 'APPRAISALS'
  | 'ATTENDANCE'
  | 'AUDITS'
  | 'BONUSES'
  | 'INDUCTIONS'
  | 'LEAVES'
  | 'LOANS'
  | 'NCRS'
  | 'SALARIES'
  | 'SOP_FINDINGS'
  | 'TRAINING';

export type AdminHrKarkunsBaseDataInput = {
  include: Array<AdminHrKarkunsBaseOption>;
  karkunCount?: number | null | undefined;
};

export type AdminHrKarkunsBaseOption =
  | 'DOCUMENTS'
  | 'DUTIES'
  | 'KARKUNS'
  | 'QUALITY_SETUP'
  | 'SOP_RULES'
  | 'TEAMS';

export type AdminHrKarkunsTransactionalDataInput = {
  fromDate: string;
  include: Array<AdminHrKarkunsTransactionalOption>;
  toDate: string;
};

export type AdminHrKarkunsTransactionalOption =
  | 'AUDITS'
  | 'COMPETENCES'
  | 'DUTY_ATTENDANCE'
  | 'INDUCTIONS'
  | 'NCRS'
  | 'SOP_FINDINGS'
  | 'TRAINING';

export type AdminPurchasingBaseDataInput = {
  include: Array<AdminPurchasingBaseOption>;
};

export type AdminPurchasingBaseOption =
  | 'CATALOG'
  | 'PETTY_CASH'
  | 'VENDORS';

export type AdminPurchasingTransactionalDataInput = {
  fromDate: string;
  include: Array<AdminPurchasingTransactionalOption>;
  toDate: string;
};

export type AdminPurchasingTransactionalOption =
  | 'PETTY_CASH'
  | 'REQUISITIONS'
  | 'STORE_REQUISITIONS';

export type AdminStoresBaseDataInput = {
  name?: string | null | undefined;
  stockLevel?: AdminStoresStockLevel | null | undefined;
};

export type AdminStoresStockLevel =
  | 'HIGH'
  | 'LOW'
  | 'NORMAL';

export type AdminStoresTransactionalDataInput = {
  fromDate: string;
  include: Array<AdminStoresTransactionalOption>;
  physicalStoreId: string;
  toDate: string;
};

export type AdminStoresTransactionalOption =
  | 'ISSUANCE_FORMS'
  | 'PURCHASE_FORMS'
  | 'STOCK_ADJUSTMENTS';

export type AiAssistantModuleSettingsInput = {
  assistantMaxTokens: number;
  assistantModel: string;
  maxConcurrentQueries: number;
  maxToolCallsPerTurn: number;
  queryRowLimit: number;
  queryTimeoutMs: number;
};

export type AppraisalCriterionInput = {
  _id?: string | null | undefined;
  description?: string | null | undefined;
  title: string;
  weight?: number | null | undefined;
};

export type AppraisalRatingInput = {
  comments?: string | null | undefined;
  criterionId: string;
  rating?: number | null | undefined;
};

export type AuditChecklistItemInput = {
  _id?: string | null | undefined;
  autoCheck?: string | null | undefined;
  guidance?: string | null | undefined;
  title: string;
};

export type AuditLogFilter = {
  entityId?: string | null | undefined;
  operationBy?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
};

export type BenefitLineInput = {
  amount: number;
  benefitTypeId: string;
};

export type CityFilter = {
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  peripheryOf?: string | null | undefined;
  region?: string | null | undefined;
};

export type CorrespondenceConversationFilter = {
  closedFrom?: string | null | undefined;
  closedTo?: string | null | undefined;
  followUpFrom?: string | null | undefined;
  followUpTo?: string | null | undefined;
  issueCategoryIds?: Array<string> | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  searchText?: string | null | undefined;
  startedFrom?: string | null | undefined;
  startedTo?: string | null | undefined;
  states?: Array<string> | null | undefined;
};

export type CorrespondenceFilledAnswerInput = {
  questionId: string;
  type: string;
  value: string;
};

export type CorrespondenceFilledQuestionnaireInput = {
  answers?: Array<CorrespondenceFilledAnswerInput> | null | undefined;
  filledQuestionnaireId?: string | null | undefined;
  questionnaireId: string;
  text?: string | null | undefined;
};

export type CorrespondenceFollowUpAfterInput = {
  count: number;
  unit: string;
};

export type CorrespondenceQuestionInput = {
  _id: string;
  askWhen?: Array<string> | null | undefined;
  helpText?: string | null | undefined;
  isRequired: boolean;
  options?: Array<CorrespondenceQuestionOptionInput> | null | undefined;
  parentId?: string | null | undefined;
  text: string;
  type: string;
};

export type CorrespondenceQuestionOptionInput = {
  _id: string;
  label: string;
};

export type DaGeoLocationInput = {
  accuracy?: number | null | undefined;
  latitude: number;
  longitude: number;
};

export type HrAiModelInput = {
  id: string;
  inputPricePerMillion: number;
  name: string;
  outputPricePerMillion: number;
};

export type HrAiModuleSettingsInput = {
  assistantMaxTokens: number;
  assistantModel: string;
  draftingMaxTokens: number;
  draftingModel: string;
  maxConcurrentQueries: number;
  maxToolCallsPerTurn: number;
  queryRowLimit: number;
  queryTimeoutMs: number;
  sopRulesMaxTokens: number;
  sopRulesModel: string;
};

export type HrAiSettingsInput = {
  budgetWarningPercent: number;
  correspondence: AiAssistantModuleSettingsInput;
  employees: HrAiModuleSettingsInput;
  karkuns: HrAiModuleSettingsInput;
  models: Array<HrAiModelInput>;
  monthlyBudgetUsd: number;
  userMonthlyBudgetUsd: number;
};

export type HrEmployeeFilter = {
  bloodGroup?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  employmentStatus?: string | null | undefined;
  jobId?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  probationEndingWithinDays?: string | null | undefined;
  withoutProbationAppraisal?: boolean | null | undefined;
};

export type HrKarkunAuditChecklistItemInput = {
  _id?: string | null | undefined;
  autoCheck?: string | null | undefined;
  guidance?: string | null | undefined;
  title: string;
};

export type HrKarkunDutyRequirementInput = {
  competencyId: string;
  isMandatory?: boolean | null | undefined;
  requiredLevel: number;
};

export type HrKarkunInductionTemplateItemInput = {
  _id?: string | null | undefined;
  courseId?: string | null | undefined;
  documentId?: string | null | undefined;
  title: string;
};

export type HrKarkunSopRuleInput = {
  checkType?: string | null | undefined;
  clause?: string | null | undefined;
  collection?: string | null | undefined;
  description?: string | null | undefined;
  kind: string;
  params?: HrKarkunSopRuleParamsInput | null | undefined;
  pipeline?: string | null | undefined;
  title: string;
};

export type HrKarkunSopRuleParamsInput = {
  courseId?: string | null | undefined;
  days?: number | null | undefined;
  documentId?: string | null | undefined;
  dutyIds?: Array<string | null | undefined> | null | undefined;
  months?: number | null | undefined;
  severity?: string | null | undefined;
};

export type HrKarkunTrainingAttendeeResultInput = {
  attendance: string;
  personId: string;
  remarks?: string | null | undefined;
  result?: string | null | undefined;
  score?: number | null | undefined;
};

export type HrKarkunTrainingCourseCompetencyInput = {
  competencyId: string;
  level: number;
};

export type HrSopRuleInput = {
  checkType?: string | null | undefined;
  clause?: string | null | undefined;
  collection?: string | null | undefined;
  description?: string | null | undefined;
  kind: string;
  params?: HrSopRuleParamsInput | null | undefined;
  pipeline?: string | null | undefined;
  title: string;
};

export type HrSopRuleParamsInput = {
  courseId?: string | null | undefined;
  days?: number | null | undefined;
  documentId?: string | null | undefined;
  jobIds?: Array<string | null | undefined> | null | undefined;
  months?: number | null | undefined;
  severity?: string | null | undefined;
  withinDays?: number | null | undefined;
};

export type InductionTemplateItemInput = {
  _id?: string | null | undefined;
  courseId?: string | null | undefined;
  documentId?: string | null | undefined;
  title: string;
};

export type ItemWithQuantityAndPriceInput = {
  isInflow?: boolean | null | undefined;
  price?: number | null | undefined;
  quantity?: number | null | undefined;
  stockItemId?: string | null | undefined;
};

export type ItemWithQuantityInput = {
  isInflow?: boolean | null | undefined;
  quantity?: number | null | undefined;
  stockItemId?: string | null | undefined;
};

export type JobLogsFilterType = {
  event?: string | null | undefined;
  jobName?: string | null | undefined;
  level?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
};

export type JobRequirementInput = {
  competencyId: string;
  isMandatory?: boolean | null | undefined;
  requiredLevel: number;
};

export type KarkunFilter = {
  attendance?: string | null | undefined;
  bloodGroup?: string | null | undefined;
  cityLocationId?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  dutyId?: string | null | undefined;
  dutyShiftId?: string | null | undefined;
  ehadKarkun?: string | null | undefined;
  lastTarteeb?: string | null | undefined;
  mehfilLocationId?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  region?: string | null | undefined;
  updatedBetween?: string | null | undefined;
  userAccount?: string | null | undefined;
};

export type MehfilCoordinationKarkunFilter = {
  bloodGroup?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  locationId?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  phoneNumber?: string | null | undefined;
};

export type MehfilCoordinationVisitActionItemFilter = {
  assigneeId?: string | null | undefined;
  locationId?: string | null | undefined;
  overdue?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  statuses?: Array<string> | null | undefined;
};

export type MehfilCoordinationVisitActionItemInput = {
  assigneeId?: string | null | undefined;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  title: string;
};

export type MehfilCoordinationVisitFilter = {
  dateFrom?: string | null | undefined;
  dateTo?: string | null | undefined;
  locationId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  phases?: Array<string> | null | undefined;
  text?: string | null | undefined;
  travellerId?: string | null | undefined;
};

export type MehfilCoordinationVisitInput = {
  endDate: string;
  purpose?: string | null | undefined;
  startDate: string;
  title: string;
  travelArrangements?: string | null | undefined;
  travellers?: Array<MehfilCoordinationVisitTravellerInput> | null | undefined;
};

export type MehfilCoordinationVisitLocationInput = {
  locationId: string;
  othersMet?: string | null | undefined;
  personIds?: Array<string> | null | undefined;
  remarks?: string | null | undefined;
  visitDate: string;
  visitTime?: string | null | undefined;
};

export type MehfilCoordinationVisitTravellerInput = {
  isLead?: boolean | null | undefined;
  personId: string;
};

export type OrgLocationMehfilDetailsInput = {
  address?: string | null | undefined;
  attendanceGeofenceMeters?: number | null | undefined;
  latitude?: number | null | undefined;
  lcdAvailability?: boolean | null | undefined;
  longitude?: number | null | undefined;
  mehfilStartYear?: string | null | undefined;
  otherMehfilDetails?: string | null | undefined;
  tabAvailability?: boolean | null | undefined;
  timingDetails?: string | null | undefined;
};

export type PersonFilter = {
  additionalInfo?: string | null | undefined;
  city?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  dataSource?: string | null | undefined;
  ehadDate?: string | null | undefined;
  ehadDuration?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  tagId?: string | null | undefined;
  updatedBetween?: string | null | undefined;
};

export type PurchasingAuditLogFilter = {
  entityId?: string | null | undefined;
  entityTypes?: Array<string | null | undefined> | null | undefined;
  fromDate?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  toDate?: string | null | undefined;
};

export type PurchasingPaymentAllocationInput = {
  amount: number;
  invoiceId: string;
};

export type PurchasingPettyCashVoucherLineInput = {
  _id?: string | null | undefined;
  description: string;
  externalCatalogId?: string | null | undefined;
  physicalStoreId?: string | null | undefined;
  quantity: number;
  unit?: string | null | undefined;
  unitPrice: number;
};

export type PurchasingPricedLineInput = {
  _id?: string | null | undefined;
  description?: string | null | undefined;
  internalCatalogId?: string | null | undefined;
  orderId?: string | null | undefined;
  orderLineId?: string | null | undefined;
  quantity: number;
  requisitionLineId?: string | null | undefined;
  taxRate?: number | null | undefined;
  unit?: string | null | undefined;
  unitPrice: number;
};

export type PurchasingReceiptLineInput = {
  orderLineId: string;
  receivedQuantity: number;
  rejectedQuantity?: number | null | undefined;
  remarks?: string | null | undefined;
};

export type PurchasingRequisitionLineInput = {
  _id?: string | null | undefined;
  description?: string | null | undefined;
  estimatedUnitPrice?: number | null | undefined;
  internalCatalogId?: string | null | undefined;
  quantity: number;
  unit?: string | null | undefined;
};

export type SalaryLoanDeductionInput = {
  amount: number;
  loanId: string;
};

export type ScheduledJobsFilterType = {
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  status?: string | null | undefined;
};

export type SecurityCardPeopleFilter = {
  card?: string | null | undefined;
  dutyId?: string | null | undefined;
  dutyShiftId?: string | null | undefined;
  jobId?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
};

export type SecurityIncidentPersonInput = {
  cnicNumber?: string | null | undefined;
  name?: string | null | undefined;
  notes?: string | null | undefined;
  personId?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  role: string;
};

export type SecurityInspectionChecklistItemInput = {
  _id?: string | null | undefined;
  guidance?: string | null | undefined;
  title: string;
};

export type SecurityLogFilter = {
  dataSource?: string | null | undefined;
  endTime?: string | null | undefined;
  operationType?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  startTime?: string | null | undefined;
  userId?: string | null | undefined;
};

export type SecurityServerAlertFilter = {
  channelId?: string | null | undefined;
  endDate?: string | null | undefined;
  includeTest?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  profileId?: string | null | undefined;
  review?: string | null | undefined;
  startDate?: string | null | undefined;
};

export type SecurityServerChannelConnectionInput = {
  host: string;
  password?: string | null | undefined;
  path?: string | null | undefined;
  port?: number | null | undefined;
  username?: string | null | undefined;
};

export type SecurityServerProfileFilter = {
  includeDeleted?: string | null | undefined;
  includeTest?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
};

export type TrainingAttendeeResultInput = {
  attendance: string;
  personId: string;
  remarks?: string | null | undefined;
  result?: string | null | undefined;
  score?: number | null | undefined;
};

export type TrainingCourseCompetencyInput = {
  competencyId: string;
  level: number;
};

export type UserFilter = {
  cityLocationId?: string | null | undefined;
  mehfilLocationId?: string | null | undefined;
  moduleAccess?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  serviceAccounts?: string | null | undefined;
  showActive?: string | null | undefined;
  showInactive?: string | null | undefined;
  showLocked?: string | null | undefined;
  showUnlocked?: string | null | undefined;
};

export type VisitorFilter = {
  additionalInfo?: string | null | undefined;
  city?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  dataSource?: string | null | undefined;
  ehadDate?: string | null | undefined;
  ehadDuration?: string | null | undefined;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  tagId?: string | null | undefined;
  updatedBetween?: string | null | undefined;
};

export type WorkspaceMeetingActionItemInput = {
  agendaItemId?: string | null | undefined;
  assigneeId?: string | null | undefined;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  title: string;
};

export type WorkspaceMeetingAgendaItemInput = {
  description?: string | null | undefined;
  durationMinutes?: number | null | undefined;
  presenterId?: string | null | undefined;
  title: string;
};

export type WorkspaceMeetingAttendanceInput = {
  note?: string | null | undefined;
  participantId: string;
  status?: string | null | undefined;
};

export type WorkspaceMeetingInput = {
  description?: string | null | undefined;
  endsAt: string;
  location?: string | null | undefined;
  startsAt: string;
  title: string;
  videoCall?: boolean | null | undefined;
};

export type WorkspacePollAnswerInput = {
  optionIds?: Array<string | null | undefined> | null | undefined;
  questionId: string;
};

export type WorkspacePollInput = {
  anonymous?: boolean | null | undefined;
  closesAt: string;
  description?: string | null | undefined;
  questions?: Array<WorkspacePollQuestionInput | null | undefined> | null | undefined;
  title: string;
};

export type WorkspacePollOptionInput = {
  _id?: string | null | undefined;
  text: string;
};

export type WorkspacePollQuestionInput = {
  _id?: string | null | undefined;
  description?: string | null | undefined;
  maxChoices?: number | null | undefined;
  minChoices?: number | null | undefined;
  options: Array<WorkspacePollOptionInput | null | undefined>;
  required?: boolean | null | undefined;
  text: string;
  type?: string | null | undefined;
};

export type WorkspaceProjectInput = {
  description?: string | null | undefined;
  objective?: string | null | undefined;
  participantIds?: Array<string | null | undefined> | null | undefined;
  startDate?: string | null | undefined;
  tags?: Array<string | null | undefined> | null | undefined;
  targetDate?: string | null | undefined;
  title: string;
};

export type WorkspaceTaskInput = {
  assigneeId?: string | null | undefined;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  priority?: string | null | undefined;
  projectId?: string | null | undefined;
  tags?: Array<string | null | undefined> | null | undefined;
  title: string;
};

export type CommonAllCitiesQueryVariables = Exact<{ [key: string]: never; }>;


export type CommonAllCitiesQuery = { allCities: Array<{ _id: string | null, name: string | null, peripheryOf: string | null, country: string | null } | null> | null };

export type CommonAllCityMehfilLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type CommonAllCityMehfilLocationsQuery = { referenceCityMehfilLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null } | null> | null };

export type CommonAllCityMehfilsQueryVariables = Exact<{ [key: string]: never; }>;


export type CommonAllCityMehfilsQuery = { allCityMehfils: Array<{ _id: string | null, cityId: string | null, name: string | null, address: string | null } | null> | null };

export type CommonCurrentUserQueryVariables = Exact<{ [key: string]: never; }>;


export type CommonCurrentUserQuery = { currentUser: { _id: string | null, username: string | null, displayName: string | null, isSuperAdmin: boolean | null, permissions: Array<string | null> | null, hasStoreAccess: boolean | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null } | null } | null } | null };

export type ReferenceDutyShiftsQueryVariables = Exact<{ [key: string]: never; }>;


export type ReferenceDutyShiftsQuery = { referenceDutyShifts: Array<{ _id: string | null, dutyId: string | null, name: string | null } | null> | null };

export type ReferenceJobsQueryVariables = Exact<{ [key: string]: never; }>;


export type ReferenceJobsQuery = { referenceJobs: Array<{ _id: string | null, name: string | null } | null> | null };

export type ReferenceMsDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type ReferenceMsDutiesQuery = { referenceMsDuties: Array<{ _id: string | null, name: string | null } | null> | null };

export type ReferencePhysicalStoresQueryVariables = Exact<{ [key: string]: never; }>;


export type ReferencePhysicalStoresQuery = { referencePhysicalStores: Array<{ _id: string | null, name: string | null, address: string | null } | null> | null };

export type SecurityDistinctCitiesQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityDistinctCitiesQuery = { distinctCities: Array<string | null> | null };

export type SecurityDistinctCountriesQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityDistinctCountriesQuery = { distinctCountries: Array<string | null> | null };

export type SecurityDistinctStayAllowedByQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityDistinctStayAllowedByQuery = { distinctStayAllowedBy: Array<string | null> | null };

export type MobileHrPersonSummaryFragment = { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null };

export type MobileHrPagedLeaveRequestsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileHrPagedLeaveRequestsQuery = { pagedLeaveRequests: { totalResults: number | null, data: Array<{ _id: string | null, fromDate: string | null, toDate: string | null, days: number | null, halfDay: boolean | null, status: string | null, leaveType: { _id: string | null, name: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null } | null };

export type MobileHrLeaveRequestQueryVariables = Exact<{
  _id: string;
}>;


export type MobileHrLeaveRequestQuery = { leaveRequestById: { _id: string | null, fromDate: string | null, toDate: string | null, days: number | null, halfDay: boolean | null, reason: string | null, status: string | null, confirmedOn: string | null, confirmationRemarks: string | null, rejectionReason: string | null, balanceWarning: string | null, createdAt: string | null, leaveType: { _id: string | null, name: string | null } | null, confirmedWith: { _id: string | null, sharedData: { name: string | null } | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null };

export type MobileHrApproveLeaveRequestMutationVariables = Exact<{
  _id: string;
}>;


export type MobileHrApproveLeaveRequestMutation = { approveLeaveRequest: { _id: string | null, status: string | null } | null };

export type MobileHrRejectLeaveRequestMutationVariables = Exact<{
  _id: string;
  rejectionReason?: string | null | undefined;
}>;


export type MobileHrRejectLeaveRequestMutation = { rejectLeaveRequest: { _id: string | null, status: string | null } | null };

export type MobileHrPagedLoansQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileHrPagedLoansQuery = { pagedHrLoans: { totalResults: number | null, data: Array<{ _id: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, status: string | null, createdAt: string | null, person: { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null } | null };

export type MobileHrLoanQueryVariables = Exact<{
  _id: string;
}>;


export type MobileHrLoanQuery = { hrLoanById: { _id: string | null, personId: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, reason: string | null, status: string | null, rejectionReason: string | null, createdAt: string | null, person: { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null };

export type MobileHrPersonLoanSummaryQueryVariables = Exact<{
  personId: string;
}>;


export type MobileHrPersonLoanSummaryQuery = { hrPersonLoanSummary: { personId: string | null, outstanding: number | null, activeLoans: number | null } | null };

export type MobileHrApproveLoanMutationVariables = Exact<{
  _id: string;
}>;


export type MobileHrApproveLoanMutation = { approveHrLoan: { _id: string | null, status: string | null } | null };

export type MobileHrRejectLoanMutationVariables = Exact<{
  _id: string;
  rejectionReason?: string | null | undefined;
}>;


export type MobileHrRejectLoanMutation = { rejectHrLoan: { _id: string | null, status: string | null } | null };

export type MobileHrPagedWriteOffsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileHrPagedWriteOffsQuery = { pagedHrLoanWriteOffs: { totalResults: number | null, data: Array<{ _id: string | null, amount: number | null, status: string | null, createdAt: string | null, loan: { _id: string | null, loanType: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null } | null };

export type MobileHrWriteOffQueryVariables = Exact<{
  _id: string;
}>;


export type MobileHrWriteOffQuery = { hrLoanWriteOffById: { _id: string | null, amount: number | null, reason: string | null, status: string | null, rejectionReason: string | null, createdAt: string | null, loan: { _id: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, outstanding: number | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null };

export type MobileHrApproveWriteOffMutationVariables = Exact<{
  _id: string;
}>;


export type MobileHrApproveWriteOffMutation = { approveHrLoanWriteOff: { _id: string | null, status: string | null } | null };

export type MobileHrRejectWriteOffMutationVariables = Exact<{
  _id: string;
  rejectionReason?: string | null | undefined;
}>;


export type MobileHrRejectWriteOffMutation = { rejectHrLoanWriteOff: { _id: string | null, status: string | null } | null };

export type MobileHrPagedBonusRunsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileHrPagedBonusRunsQuery = { pagedBonusRuns: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, month: string | null, status: string | null, employees: number | null, total: number | null } | null> | null } | null };

export type MobileHrBonusRunQueryVariables = Exact<{
  _id: string;
}>;


export type MobileHrBonusRunQuery = { bonusRunById: { _id: string | null, name: string | null, month: string | null, paymentMode: string | null, salaryMonth: string | null, remarks: string | null, status: string | null, submittedAt: string | null, employees: number | null, total: number | null, bonusType: { _id: string | null, name: string | null } | null, lines: Array<{ _id: string | null, amount: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type MobileHrApproveBonusRunMutationVariables = Exact<{
  _id: string;
}>;


export type MobileHrApproveBonusRunMutation = { approveBonusRun: { _id: string | null, status: string | null } | null };

export type MobileHrReturnBonusRunMutationVariables = Exact<{
  _id: string;
  returnReason: string;
}>;


export type MobileHrReturnBonusRunMutation = { returnBonusRun: { _id: string | null, status: string | null } | null };

export type MobileHrPendingDocumentCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileHrPendingDocumentCountsQuery = { hrDocumentRevisionsPendingCounts: Array<{ category: string | null, count: number | null } | null> | null };

export type MobileHrPagedPendingDocumentRevisionsQueryVariables = Exact<{
  category?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileHrPagedPendingDocumentRevisionsQuery = { pagedPendingHrDocumentRevisions: { totalResults: number | null, data: Array<{ _id: string | null, revisionNo: number | null, submittedAt: string | null, document: { _id: string | null, documentNo: string | null, title: string | null, category: string | null } | null } | null> | null } | null };

export type MobileHrDocumentRevisionQueryVariables = Exact<{
  _id: string;
}>;


export type MobileHrDocumentRevisionQuery = { hrDocumentRevisionById: { _id: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, englishContent: string | null, urduContent: string | null, document: { _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, status: string | null } | null } | null };

export type MobileHrApproveDocumentRevisionMutationVariables = Exact<{
  _id: string;
}>;


export type MobileHrApproveDocumentRevisionMutation = { approveHrDocumentRevision: { _id: string | null, status: string | null } | null };

export type MobileHrReturnDocumentRevisionMutationVariables = Exact<{
  _id: string;
  returnReason: string;
}>;


export type MobileHrReturnDocumentRevisionMutation = { returnHrDocumentRevision: { _id: string | null, status: string | null } | null };

export type MobileHrPagedEmployeesQueryVariables = Exact<{
  filter?: Types.HrEmployeeFilter | null | undefined;
}>;


export type MobileHrPagedEmployeesQuery = { pagedHrEmployees: { totalResults: number | null, data: Array<{ _id: string | null, employeeData: { employmentStatus: string | null, job: { _id: string | null, name: string | null } | null } | null, sharedData: { name: string | null, imageThumbnailUrl: string | null } | null } | null> | null } | null };

export type MobileHrEmployeeQueryVariables = Exact<{
  _id: string;
}>;


export type MobileHrEmployeeQuery = { hrEmployeeById: { _id: string | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, bloodGroup: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { workingDays: Array<string | null> | null, employmentStatus: string | null, employmentStartDate: string | null, employmentEndDate: string | null, probationEndDate: string | null, confirmationDate: string | null, job: { _id: string | null, name: string | null } | null, reportsTo: { _id: string | null, sharedData: { name: string | null } | null } | null } | null } | null };

export type MobileMyEmploymentDetailsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyEmploymentDetailsQuery = { myEmploymentDetails: { personId: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, employmentStatus: string | null, jobName: string | null, jobStartTime: string | null, jobEndTime: string | null, employmentStartDate: string | null, probationEndDate: string | null, confirmationDate: string | null, reportsToName: string | null, workingDays: Array<string | null> | null } | null, myEmploymentEvents: Array<{ _id: string | null, eventType: string | null, effectiveDate: string | null, jobName: string | null, fromJobName: string | null, exitReason: string | null } | null> | null };

export type MobileMyAttendanceDayQueryVariables = Exact<{
  date: string;
}>;


export type MobileMyAttendanceDayQuery = { myAttendanceDay: { date: string | null, dayOfWeek: string | null, locked: boolean | null, onRoster: boolean | null, jobName: string | null, jobStartTime: string | null, jobEndTime: string | null, leave: string | null, attendance: string | null, checkInAt: string | null } | null };

export type MobileMyLeaveRequestFieldsFragment = { _id: string | null, leaveTypeName: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, createdAt: string | null, approvedAt: string | null, approvedByName: string | null, rejectedAt: string | null, rejectedByName: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledByName: string | null };

export type MobileMyLeaveQueryVariables = Exact<{
  year: number;
}>;


export type MobileMyLeaveQuery = { myLeave: { year: number | null, balances: Array<{ leaveTypeId: string | null, leaveTypeName: string | null, isPaid: boolean | null, isActive: boolean | null, entitlement: number | null, carriedForward: number | null, adjustments: number | null, used: number | null, pending: number | null, remaining: number | null } | null> | null, requests: Array<{ _id: string | null, leaveTypeName: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, createdAt: string | null, approvedAt: string | null, approvedByName: string | null, rejectedAt: string | null, rejectedByName: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledByName: string | null } | null> | null, adjustments: Array<{ _id: string | null, leaveTypeName: string | null, year: number | null, days: number | null, reason: string | null, createdAt: string | null } | null> | null } | null };

export type MobileMyLeaveRequestQueryVariables = Exact<{
  _id: string;
}>;


export type MobileMyLeaveRequestQuery = { myLeaveRequest: { _id: string | null, leaveTypeName: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, createdAt: string | null, approvedAt: string | null, approvedByName: string | null, rejectedAt: string | null, rejectedByName: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledByName: string | null } | null };

export type MobileMyApplyForLeaveMutationVariables = Exact<{
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  halfDay?: boolean | null | undefined;
  reason: string;
}>;


export type MobileMyApplyForLeaveMutation = { applyForMyLeave: { _id: string | null, leaveTypeName: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, createdAt: string | null, approvedAt: string | null, approvedByName: string | null, rejectedAt: string | null, rejectedByName: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledByName: string | null } | null };

export type MobileMyWithdrawLeaveRequestMutationVariables = Exact<{
  _id: string;
}>;


export type MobileMyWithdrawLeaveRequestMutation = { withdrawMyLeaveRequest: { _id: string | null, leaveTypeName: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, createdAt: string | null, approvedAt: string | null, approvedByName: string | null, rejectedAt: string | null, rejectedByName: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledByName: string | null } | null };

export type MobileMySalaryFieldsFragment = { _id: string | null, month: string | null, isCurrentMonth: boolean | null, jobName: string | null, salary: number | null, arrears: number | null, otherDeduction: number | null, loanDeduction: number | null, netPayment: number | null, openingLoan: number | null, newLoan: number | null, closingLoan: number | null, benefits: Array<{ name: string | null, amount: number | null, paidSeparately: boolean | null } | null> | null, bonuses: Array<{ name: string | null, amount: number | null } | null> | null };

export type MobileMyPayQueryVariables = Exact<{
  year: number;
}>;


export type MobileMyPayQuery = { myPay: { year: number | null, currentSalary: number | null, loanOutstanding: number | null, currentBenefits: Array<{ name: string | null, amount: number | null, paidSeparately: boolean | null } | null> | null, salaries: Array<{ _id: string | null, month: string | null, isCurrentMonth: boolean | null, jobName: string | null, salary: number | null, arrears: number | null, otherDeduction: number | null, loanDeduction: number | null, netPayment: number | null, openingLoan: number | null, newLoan: number | null, closingLoan: number | null, benefits: Array<{ name: string | null, amount: number | null, paidSeparately: boolean | null } | null> | null, bonuses: Array<{ name: string | null, amount: number | null } | null> | null } | null> | null, loans: Array<{ _id: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, status: string | null, reason: string | null, rejectionReason: string | null, disbursedOn: string | null, settledOn: string | null, outstanding: number | null, createdAt: string | null } | null> | null } | null };

export type MobileMySalaryQueryVariables = Exact<{
  _id: string;
}>;


export type MobileMySalaryQuery = { mySalary: { _id: string | null, month: string | null, isCurrentMonth: boolean | null, jobName: string | null, salary: number | null, arrears: number | null, otherDeduction: number | null, loanDeduction: number | null, netPayment: number | null, openingLoan: number | null, newLoan: number | null, closingLoan: number | null, benefits: Array<{ name: string | null, amount: number | null, paidSeparately: boolean | null } | null> | null, bonuses: Array<{ name: string | null, amount: number | null } | null> | null } | null };

export type MobileMyHrDocumentFieldsFragment = { documentId: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, revisionNo: number | null, changeSummary: string | null, effectiveDate: string | null, acknowledgedAt: string | null, acknowledgedMethod: string | null };

export type MobileMyHrDocumentsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyHrDocumentsQuery = { myHrDocuments: Array<{ documentId: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, revisionNo: number | null, changeSummary: string | null, effectiveDate: string | null, acknowledgedAt: string | null, acknowledgedMethod: string | null } | null> | null };

export type MobileMyHrDocumentQueryVariables = Exact<{
  documentId: string;
}>;


export type MobileMyHrDocumentQuery = { myHrDocument: { englishContent: string | null, urduContent: string | null, documentId: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, revisionNo: number | null, changeSummary: string | null, effectiveDate: string | null, acknowledgedAt: string | null, acknowledgedMethod: string | null } | null };

export type MobileMyAcknowledgeHrDocumentMutationVariables = Exact<{
  documentId: string;
}>;


export type MobileMyAcknowledgeHrDocumentMutation = { acknowledgeMyHrDocument: { documentId: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, revisionNo: number | null, changeSummary: string | null, effectiveDate: string | null, acknowledgedAt: string | null, acknowledgedMethod: string | null } | null };

export type MobileMyCompetencesQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyCompetencesQuery = { myCompetences: Array<{ competencyId: string | null, competencyName: string | null, category: string | null, isRequired: boolean | null, requiredLevel: number | null, isMandatory: boolean | null, level: number | null, achievedOn: string | null, expiresOn: string | null, status: string | null } | null> | null };

export type MobileMyTrainingSessionsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyTrainingSessionsQuery = { myTrainingSessions: Array<{ _id: string | null, title: string | null, courseTitle: string | null, scheduledOn: string | null, endsOn: string | null, venue: string | null, trainerName: string | null, status: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null } | null> | null };

export type MobileMyAppraisalSummaryFieldsFragment = { _id: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, status: string | null, overallRating: number | null, acknowledgedAt: string | null };

export type MobileMyAppraisalsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyAppraisalsQuery = { myAppraisals: Array<{ _id: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, status: string | null, overallRating: number | null, acknowledgedAt: string | null } | null> | null };

export type MobileMyAppraisalFieldsFragment = { reviewerName: string | null, strengths: string | null, improvements: string | null, reviewerComments: string | null, reviewedAt: string | null, ackMethod: string | null, employeeComments: string | null, _id: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, status: string | null, overallRating: number | null, acknowledgedAt: string | null, ratings: Array<{ title: string | null, description: string | null, weight: number | null, rating: number | null, ratingLabel: string | null, comments: string | null } | null> | null };

export type MobileMyAppraisalQueryVariables = Exact<{
  _id: string;
}>;


export type MobileMyAppraisalQuery = { myAppraisal: { reviewerName: string | null, strengths: string | null, improvements: string | null, reviewerComments: string | null, reviewedAt: string | null, ackMethod: string | null, employeeComments: string | null, _id: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, status: string | null, overallRating: number | null, acknowledgedAt: string | null, ratings: Array<{ title: string | null, description: string | null, weight: number | null, rating: number | null, ratingLabel: string | null, comments: string | null } | null> | null } | null };

export type MobileMyAcknowledgeAppraisalMutationVariables = Exact<{
  _id: string;
  employeeComments?: string | null | undefined;
}>;


export type MobileMyAcknowledgeAppraisalMutation = { acknowledgeMyAppraisal: { reviewerName: string | null, strengths: string | null, improvements: string | null, reviewerComments: string | null, reviewedAt: string | null, ackMethod: string | null, employeeComments: string | null, _id: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, status: string | null, overallRating: number | null, acknowledgedAt: string | null, ratings: Array<{ title: string | null, description: string | null, weight: number | null, rating: number | null, ratingLabel: string | null, comments: string | null } | null> | null } | null };

export type MobilePurchasingAttachmentsQueryVariables = Exact<{
  ownerType: string;
  ownerId: string;
}>;


export type MobilePurchasingAttachmentsQuery = { purchasingAttachments: Array<{ _id: string | null, name: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null } | null> | null };

export type MobilePurchasingAttachmentDownloadQueryVariables = Exact<{
  _id: string;
  inline?: boolean | null | undefined;
}>;


export type MobilePurchasingAttachmentDownloadQuery = { purchasingAttachmentDownload: { url: string | null, fileName: string | null, mimeType: string | null } | null };

export type MobilePurchasingCreateAttachmentUploadMutationVariables = Exact<{
  ownerType: string;
  ownerId: string;
  fileName: string;
  mimeType: string;
  size: number;
  name?: string | null | undefined;
}>;


export type MobilePurchasingCreateAttachmentUploadMutation = { createPurchasingAttachmentUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type MobilePurchasingCompleteAttachmentUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type MobilePurchasingCompleteAttachmentUploadMutation = { completePurchasingAttachmentUpload: { _id: string | null } | null };

export type MobilePurchasingAbortAttachmentUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type MobilePurchasingAbortAttachmentUploadMutation = { abortPurchasingAttachmentUpload: boolean | null };

export type MobilePurchasingDeleteAttachmentMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingDeleteAttachmentMutation = { deletePurchasingAttachment: boolean | null };

export type MobilePurchasingDashboardQueryVariables = Exact<{ [key: string]: never; }>;


export type MobilePurchasingDashboardQuery = { purchasingDashboard: { requisitionsAwaitingApproval: number | null, ordersAwaitingApproval: number | null, openOrders: number | null, overdueInvoices: number | null, totalPayable: number | null, overdueAmount: number | null } | null };

export type MobilePurchasingPayablesAgingQueryVariables = Exact<{ [key: string]: never; }>;


export type MobilePurchasingPayablesAgingQuery = { purchasingPayablesAging: Array<{ vendorId: string | null, current: number | null, days1To30: number | null, days31To60: number | null, days61Plus: number | null, total: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null };

export type MobilePurchasingPagedInvoicesQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  overdue?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedInvoicesQuery = { pagedPurchasingInvoices: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, vendorInvoiceNo: string | null, status: string | null, isDisputed: boolean | null, invoiceDate: string | null, dueDate: string | null, total: number | null, balance: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type MobilePurchasingInvoiceByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingInvoiceByIdQuery = { purchasingInvoiceById: { _id: string | null, number: string | null, vendorInvoiceNo: string | null, status: string | null, isDisputed: boolean | null, invoiceDate: string | null, dueDate: string | null, notes: string | null, subtotal: number | null, taxTotal: number | null, total: number | null, paidAmount: number | null, balance: number | null, vendor: { _id: string | null, name: string | null } | null, orders: Array<{ _id: string | null, number: string | null } | null> | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, quantity: number | null, unitPrice: number | null, taxRate: number | null } | null> | null } | null };

export type MobilePurchasingPagedOrdersQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  vendorId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedOrdersQuery = { pagedPurchasingOrders: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, status: string | null, orderDate: string | null, expectedDeliveryDate: string | null, total: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type MobilePurchasingOrderByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingOrderByIdQuery = { purchasingOrderById: { _id: string | null, number: string | null, status: string | null, source: string | null, version: number | null, orderDate: string | null, expectedDeliveryDate: string | null, deliveryAddress: string | null, paymentTermsDays: number | null, notes: string | null, rejectionReason: string | null, subtotal: number | null, taxTotal: number | null, discount: number | null, shipping: number | null, total: number | null, vendor: { _id: string | null, name: string | null, phone: string | null } | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, quantity: number | null, unitPrice: number | null, taxRate: number | null, receivedQuantity: number | null, invoicedQuantity: number | null } | null> | null } | null };

export type MobilePurchasingApproveOrderMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingApproveOrderMutation = { approvePurchasingOrder: { _id: string | null, status: string | null } | null };

export type MobilePurchasingReturnOrderToDraftMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type MobilePurchasingReturnOrderToDraftMutation = { rejectPurchasingOrder: { _id: string | null, status: string | null } | null };

export type MobilePurchasingPagedPaymentsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedPaymentsQuery = { pagedPurchasingPayments: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, status: string | null, paymentDate: string | null, method: string | null, amount: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type MobilePurchasingPaymentByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingPaymentByIdQuery = { purchasingPaymentById: { _id: string | null, number: string | null, status: string | null, paymentDate: string | null, method: string | null, reference: string | null, notes: string | null, amount: number | null, voidReason: string | null, vendor: { _id: string | null, name: string | null } | null, allocations: Array<{ invoiceId: string | null, amount: number | null, invoice: { _id: string | null, number: string | null, vendorInvoiceNo: string | null } | null } | null> | null } | null };

export type MobilePurchasingPagedReceiptsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedReceiptsQuery = { pagedPurchasingReceipts: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, status: string | null, receivedDate: string | null, deliveryNoteNo: string | null, vendor: { _id: string | null, name: string | null } | null, order: { _id: string | null, number: string | null } | null } | null> | null } | null };

export type MobilePurchasingReceiptByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingReceiptByIdQuery = { purchasingReceiptById: { _id: string | null, number: string | null, status: string | null, receivedDate: string | null, deliveryNoteNo: string | null, notes: string | null, voidReason: string | null, vendor: { _id: string | null, name: string | null } | null, order: { _id: string | null, number: string | null } | null, receivedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, receivedQuantity: number | null, rejectedQuantity: number | null, remarks: string | null } | null> | null } | null };

export type MobilePurchasingPostReceiptMutationVariables = Exact<{
  orderId: string;
  receivedDate: string;
  receivedBy?: string | null | undefined;
  deliveryNoteNo?: string | null | undefined;
  notes?: string | null | undefined;
  lines: Array<Types.PurchasingReceiptLineInput> | Types.PurchasingReceiptLineInput;
}>;


export type MobilePurchasingPostReceiptMutation = { postPurchasingReceipt: { _id: string | null, number: string | null } | null };

export type MobilePurchasingRequisitionFieldsFragment = { _id: string | null, number: string | null, title: string | null, purpose: string | null, neededBy: string | null, estimatedTotal: number | null, status: string | null, version: number | null, rejectionReason: string | null, requestedBy: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, internalCatalogId: string | null, description: string | null, unit: string | null, quantity: number | null, estimatedUnitPrice: number | null } | null> | null };

export type MobilePurchasingPagedRequisitionsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  requestedBy?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedRequisitionsQuery = { pagedPurchasingRequisitions: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, title: string | null, status: string | null, neededBy: string | null, estimatedTotal: number | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type MobilePurchasingRequisitionByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingRequisitionByIdQuery = { purchasingRequisitionById: { _id: string | null, number: string | null, title: string | null, purpose: string | null, neededBy: string | null, estimatedTotal: number | null, status: string | null, version: number | null, rejectionReason: string | null, requestedBy: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, internalCatalogId: string | null, description: string | null, unit: string | null, quantity: number | null, estimatedUnitPrice: number | null } | null> | null } | null };

export type MobilePurchasingCreateRequisitionMutationVariables = Exact<{
  title: string;
  purpose?: string | null | undefined;
  requestedBy?: string | null | undefined;
  neededBy?: string | null | undefined;
  lines: Array<Types.PurchasingRequisitionLineInput> | Types.PurchasingRequisitionLineInput;
}>;


export type MobilePurchasingCreateRequisitionMutation = { createPurchasingRequisition: { _id: string | null } | null };

export type MobilePurchasingUpdateRequisitionMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  purpose?: string | null | undefined;
  requestedBy?: string | null | undefined;
  neededBy?: string | null | undefined;
  lines: Array<Types.PurchasingRequisitionLineInput> | Types.PurchasingRequisitionLineInput;
}>;


export type MobilePurchasingUpdateRequisitionMutation = { updatePurchasingRequisition: { _id: string | null } | null };

export type MobilePurchasingSubmitRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingSubmitRequisitionMutation = { submitPurchasingRequisition: { _id: string | null, status: string | null } | null };

export type MobilePurchasingReopenRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingReopenRequisitionMutation = { reopenPurchasingRequisition: { _id: string | null, status: string | null } | null };

export type MobilePurchasingCancelRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingCancelRequisitionMutation = { cancelPurchasingRequisition: { _id: string | null, status: string | null } | null };

export type MobilePurchasingApprovePurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingApprovePurchasingRequisitionMutation = { approvePurchasingRequisition: { _id: string | null, status: string | null } | null };

export type MobilePurchasingRejectRequisitionMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type MobilePurchasingRejectRequisitionMutation = { rejectPurchasingRequisition: { _id: string | null, status: string | null } | null };

export type MobilePurchasingPagedVendorsQueryVariables = Exact<{
  search?: string | null | undefined;
  isActive?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedVendorsQuery = { pagedPurchasingVendors: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, contactPerson: string | null, phone: string | null, isActive: boolean | null } | null> | null } | null };

export type MobilePurchasingVendorByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingVendorByIdQuery = { purchasingVendorById: { _id: string | null, name: string | null, contactPerson: string | null, phone: string | null, email: string | null, address: string | null, paymentTermsDays: number | null, notes: string | null, isActive: boolean | null } | null };

export type MobilePurchasingPagedCatalogItemsQueryVariables = Exact<{
  search?: string | null | undefined;
  isActive?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobilePurchasingPagedCatalogItemsQuery = { pagedPurchasingCatalogItems: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, unit: string | null, category: string | null, company: string | null, imageUrl: string | null, isActive: boolean | null } | null> | null } | null };

export type MobilePurchasingCatalogItemByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingCatalogItemByIdQuery = { purchasingCatalogItemById: { _id: string | null, name: string | null, unit: string | null, category: string | null, company: string | null, description: string | null, imageUrl: string | null, defaultUnitPrice: number | null, lastUnitPrice: number | null, isActive: boolean | null } | null };

export type MobilePurchasingSetCatalogItemImageMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type MobilePurchasingSetCatalogItemImageMutation = { setPurchasingCatalogItemImage: { _id: string | null, imageUrl: string | null } | null };

export type MobilePurchasingRemoveCatalogItemImageMutationVariables = Exact<{
  _id: string;
}>;


export type MobilePurchasingRemoveCatalogItemImageMutation = { removePurchasingCatalogItemImage: { _id: string | null, imageUrl: string | null } | null };

export type MobilePagedVisitorStaysQueryVariables = Exact<{
  queryString: string;
}>;


export type MobilePagedVisitorStaysQuery = { pagedVisitorStays: { totalResults: number | null, data: Array<{ _id: string | null, visitorId: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, cancelledDate: string | null, refVisitor: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, visitorData: { city: string | null, country: string | null } | null } | null } | null> | null } | null };

export type MobileSecurityFaceVectorFromImageQueryVariables = Exact<{
  imageData: string;
}>;


export type MobileSecurityFaceVectorFromImageQuery = { securityFaceVectorFromImage: { status: string | null, vector: Array<number> | null } | null };

export type MobileSecurityVisitorsByFaceVectorQueryVariables = Exact<{
  vector: Array<number> | number;
  limit?: number | null | undefined;
}>;


export type MobileSecurityVisitorsByFaceVectorQuery = { securityVisitorsByFaceVector: Array<{ score: number | null, person: { _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null } | null } | null } | null> | null };

export type MobilePagedSecurityVisitorsQueryVariables = Exact<{
  filter?: Types.VisitorFilter | null | undefined;
}>;


export type MobilePagedSecurityVisitorsQuery = { pagedSecurityVisitors: { totalResults: number | null, data: Array<{ _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null } | null } | null> | null } | null };

export type MobileSecurityVisitorByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MobileSecurityVisitorByIdQuery = { securityVisitorById: { _id: string | null, deletedAt: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, birthDate: string | null, ehadDate: string | null, referenceName: string | null, contactNumber1: string | null, contactNumber2: string | null, currentAddress: string | null, permanentAddress: string | null, educationalQualification: string | null, meansOfEarning: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null };

export type MobileVisitorListFieldsFragment = { _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null } | null };

export type MobileVisitorStaysByVisitorIdQueryVariables = Exact<{
  visitorId: string;
}>;


export type MobileVisitorStaysByVisitorIdQuery = { pagedVisitorStaysByVisitorId: { totalResults: number | null, data: Array<{ _id: string | null, fromDate: string | null, numOfDays: number | null, cancelledDate: string | null } | null> | null } | null };

export type MobileStoresPagedOrdersQueryVariables = Exact<{
  physicalStoreId: string;
  search?: string | null | undefined;
  requisitionId?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileStoresPagedOrdersQuery = { pagedStoreOrders: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, status: string | null, vendorName: string | null, requisitionNumber: string | null, orderDate: string | null, expectedDeliveryDate: string | null } | null> | null } | null };

export type MobileStoresRequisitionOrdersQueryVariables = Exact<{
  physicalStoreId: string;
  requisitionId: string;
}>;


export type MobileStoresRequisitionOrdersQuery = { storeOrdersByRequisition: Array<{ _id: string | null, number: string | null, status: string | null, vendorName: string | null, expectedDeliveryDate: string | null } | null> | null };

export type MobileStoresOrderByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type MobileStoresOrderByIdQuery = { storeOrderById: { _id: string | null, number: string | null, status: string | null, requisitionId: string | null, requisitionNumber: string | null, vendorName: string | null, orderDate: string | null, expectedDeliveryDate: string | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, quantity: number | null, receivedQuantity: number | null } | null> | null } | null };

export type MobileStoresPagedReceiptsQueryVariables = Exact<{
  physicalStoreId: string;
  search?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileStoresPagedReceiptsQuery = { pagedStoreReceipts: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, orderNumber: string | null, receivedDate: string | null, status: string | null } | null> | null } | null };

export type MobileStoresReceiptByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type MobileStoresReceiptByIdQuery = { storeReceiptById: { _id: string | null, number: string | null, orderNumber: string | null, receivedDate: string | null, deliveryNoteNo: string | null, notes: string | null, status: string | null, voidReason: string | null, receivedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, receivedQuantity: number | null, rejectedQuantity: number | null, remarks: string | null } | null> | null } | null };

export type MobileStoresPostReceiptMutationVariables = Exact<{
  physicalStoreId: string;
  orderId: string;
  receivedDate: string;
  receivedBy?: string | null | undefined;
  deliveryNoteNo?: string | null | undefined;
  notes?: string | null | undefined;
  lines: Array<Types.PurchasingReceiptLineInput> | Types.PurchasingReceiptLineInput;
}>;


export type MobileStoresPostReceiptMutation = { postStoreReceipt: { _id: string | null, number: string | null } | null };

export type MobileStoresPagedRequisitionsQueryVariables = Exact<{
  physicalStoreId: string;
  search?: string | null | undefined;
  status?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileStoresPagedRequisitionsQuery = { pagedStoreRequisitions: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, title: string | null, status: string | null, neededBy: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type MobileStoresRequisitionByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type MobileStoresRequisitionByIdQuery = { storeRequisitionById: { _id: string | null, number: string | null, title: string | null, purpose: string | null, status: string | null, neededBy: string | null, rejectionReason: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, quantity: number | null } | null> | null } | null };

export type MobileCurrentUserQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileCurrentUserQuery = { currentUser: { _id: string | null, username: string | null, displayName: string | null, email: string | null, twoFactorEnabled: boolean | null, permissions: Array<string | null> | null, isCurrentEmployee: boolean | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null } | null } | null } | null, allAccessiblePhysicalStores: Array<{ _id: string | null, name: string | null, permissions: Array<string | null> | null } | null> | null };

export type MobileMyTrustedDevicesQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyTrustedDevicesQuery = { myTrustedDevices: Array<{ _id: string | null, name: string | null, createdAt: string | null, lastUsedAt: string | null } | null> | null };

export type MobileEnrollTrustedDeviceMutationVariables = Exact<{
  pin: string;
  name?: string | null | undefined;
  code?: string | null | undefined;
  replaceDeviceId?: string | null | undefined;
}>;


export type MobileEnrollTrustedDeviceMutation = { enrollTrustedDevice: { deviceId: string, deviceSecret: string } | null };

export type MobileRemoveTrustedDeviceMutationVariables = Exact<{
  deviceId: string;
}>;


export type MobileRemoveTrustedDeviceMutation = { removeTrustedDevice: boolean | null };

export type MobileStartTwoFactorSetupMutationVariables = Exact<{ [key: string]: never; }>;


export type MobileStartTwoFactorSetupMutation = { startTwoFactorSetup: { qrCodeSvg: string | null, secret: string | null } | null };

export type MobileEnableTwoFactorMutationVariables = Exact<{
  code: string;
}>;


export type MobileEnableTwoFactorMutation = { enableTwoFactor: { _id: string | null, twoFactorEnabled: boolean | null } | null };

export type MobileDisableTwoFactorMutationVariables = Exact<{
  code: string;
}>;


export type MobileDisableTwoFactorMutation = { disableTwoFactor: { _id: string | null, twoFactorEnabled: boolean | null } | null };

export type MobileUpdateLoginTimeMutationVariables = Exact<{ [key: string]: never; }>;


export type MobileUpdateLoginTimeMutation = { updateLoginTime: number | null };

export type MobileWorkspaceReactToDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  emoji: string;
  shouldReact: boolean;
}>;


export type MobileWorkspaceReactToDiscussionMessageMutation = { workspaceReactToDiscussionMessage: boolean };

export type MobileWorkspaceSetDiscussionMessageStarredMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  starred: boolean;
}>;


export type MobileWorkspaceSetDiscussionMessageStarredMutation = { workspaceSetDiscussionMessageStarred: boolean };

export type MobileWorkspaceSetDiscussionMessagePinnedMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  pinned: boolean;
}>;


export type MobileWorkspaceSetDiscussionMessagePinnedMutation = { workspaceSetDiscussionMessagePinned: boolean };

export type MobileWorkspaceEditDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  text: string;
}>;


export type MobileWorkspaceEditDiscussionMessageMutation = { workspaceEditDiscussionMessage: boolean };

export type MobileWorkspaceDeleteDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
}>;


export type MobileWorkspaceDeleteDiscussionMessageMutation = { workspaceDeleteDiscussionMessage: boolean };

export type MobileWorkspaceJoinDiscussionVideoCallMutationVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceJoinDiscussionVideoCallMutation = { workspaceJoinDiscussionVideoCall: { url: string } | null };

export type MobileWorkspaceMarkDiscussionReadMutationVariables = Exact<{
  committeeId: string;
  upTo: string;
}>;


export type MobileWorkspaceMarkDiscussionReadMutation = { workspaceMarkDiscussionRead: boolean };

export type MobileWorkspaceDiscussionThreadMessagesQueryVariables = Exact<{
  committeeId: string;
  threadId: string;
}>;


export type MobileWorkspaceDiscussionThreadMessagesQuery = { workspaceDiscussionThreadMessages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null } | null> | null };

export type MobileWorkspaceDiscussionMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDiscussionMembersQuery = { workspaceDiscussionMembers: Array<{ username: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null };

export type MobileWorkspaceDiscussionPinnedMessagesQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDiscussionPinnedMessagesQuery = { workspaceDiscussionPinnedMessages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null } | null> | null };

export type MobileWorkspaceDiscussionStarredMessagesQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDiscussionStarredMessagesQuery = { workspaceDiscussionStarredMessages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null } | null> | null };

export type MobileWorkspaceDiscussionSearchMessagesQueryVariables = Exact<{
  committeeId: string;
  searchText: string;
  offset?: number | null | undefined;
}>;


export type MobileWorkspaceDiscussionSearchMessagesQuery = { workspaceDiscussionSearchMessages: { hasMore: boolean | null, messages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null } | null> | null } | null };

export type MobileDiscussionMessageFieldsFragment = { _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null };

export type MobileWorkspaceDiscussionInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDiscussionInfoQuery = { workspaceCommitteeById: { _id: string | null, name: string | null } | null, workspaceDiscussionInfo: { canPost: boolean | null, canPin: boolean | null, videoCallsEnabled: boolean | null } | null };

export type MobileWorkspaceDiscussionSyncQueryVariables = Exact<{
  committeeId: string;
  since?: string | null | undefined;
}>;


export type MobileWorkspaceDiscussionSyncQuery = { workspaceDiscussionSync: { deletedIds: Array<string | null> | null, syncedAt: string | null, hasOlder: boolean | null, messages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null } | null> | null } | null };

export type MobileWorkspaceDiscussionOlderMessagesQueryVariables = Exact<{
  committeeId: string;
  before: string;
}>;


export type MobileWorkspaceDiscussionOlderMessagesQuery = { workspaceDiscussionOlderMessages: { hasMore: boolean | null, messages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, reactedByMe: boolean | null } | null> | null } | null> | null } | null };

export type MobileWorkspaceSendDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  text: string;
  threadId?: string | null | undefined;
}>;


export type MobileWorkspaceSendDiscussionMessageMutation = { workspaceSendDiscussionMessage: boolean };

export type MobileWorkspaceDiscussionVideoCallInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDiscussionVideoCallInfoQuery = { workspaceDiscussionVideoCallInfo: { participantCount: number | null } | null };

export type MobileWorkspaceDocumentFolderFieldsFragment = { _id: string | null, name: string | null, parentId: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null };

export type MobileWorkspaceDocumentFieldsFragment = { _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null };

export type MobileWorkspaceDocumentsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDocumentsInfoQuery = { workspaceDocumentsInfo: { canManage: boolean | null, maxFileSize: number | null } | null };

export type MobileWorkspaceDocumentFolderContentsQueryVariables = Exact<{
  committeeId: string;
  folderId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceDocumentFolderContentsQuery = { workspaceDocumentFolderContents: { path: Array<{ _id: string | null, name: string | null, parentId: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null, folders: Array<{ _id: string | null, name: string | null, parentId: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null, documents: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null> | null } | null } | null };

export type MobileWorkspaceDocumentFoldersQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDocumentFoldersQuery = { workspaceDocumentFolders: Array<{ _id: string | null, name: string | null, parentId: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null };

export type MobileWorkspaceDocumentSearchQueryVariables = Exact<{
  committeeId: string;
  text: string;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceDocumentSearchQuery = { workspaceDocumentSearch: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null> | null } | null };

export type MobileWorkspaceDocumentByIdQueryVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type MobileWorkspaceDocumentByIdQuery = { workspaceDocumentById: { _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null };

export type MobileWorkspaceDocumentVersionsQueryVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type MobileWorkspaceDocumentVersionsQuery = { workspaceDocumentVersions: Array<{ _id: string | null, versionNumber: number | null, fileName: string | null, mimeType: string | null, size: number | null, comment: string | null, isCurrent: boolean | null, createdAt: string | null, createdByName: string | null } | null> | null };

export type MobileWorkspaceDocumentActivityQueryVariables = Exact<{
  committeeId: string;
  documentId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type MobileWorkspaceDocumentActivityQuery = { workspaceDocumentActivity: Array<{ _id: string | null, action: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type MobileWorkspaceDocumentTrashQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceDocumentTrashQuery = { workspaceDocumentTrash: { folders: Array<{ _id: string | null, name: string | null, parentId: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null, documents: Array<{ _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null> | null } | null };

export type MobileWorkspaceCreateDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  parentId?: string | null | undefined;
  name: string;
}>;


export type MobileWorkspaceCreateDocumentFolderMutation = { workspaceCreateDocumentFolder: boolean | null };

export type MobileWorkspaceRenameDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  folderId: string;
  name: string;
}>;


export type MobileWorkspaceRenameDocumentFolderMutation = { workspaceRenameDocumentFolder: boolean | null };

export type MobileWorkspaceMoveDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  folderId: string;
  parentId?: string | null | undefined;
}>;


export type MobileWorkspaceMoveDocumentFolderMutation = { workspaceMoveDocumentFolder: boolean | null };

export type MobileWorkspaceTrashDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  folderId: string;
}>;


export type MobileWorkspaceTrashDocumentFolderMutation = { workspaceTrashDocumentFolder: boolean | null };

export type MobileWorkspaceCreateDocumentUploadMutationVariables = Exact<{
  committeeId: string;
  folderId?: string | null | undefined;
  documentId?: string | null | undefined;
  fileName: string;
  mimeType?: string | null | undefined;
  size: number;
  comment?: string | null | undefined;
}>;


export type MobileWorkspaceCreateDocumentUploadMutation = { workspaceCreateDocumentUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type MobileWorkspaceCompleteDocumentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type MobileWorkspaceCompleteDocumentUploadMutation = { workspaceCompleteDocumentUpload: { _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null };

export type MobileWorkspaceAbortDocumentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type MobileWorkspaceAbortDocumentUploadMutation = { workspaceAbortDocumentUpload: boolean | null };

export type MobileWorkspaceUpdateDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  name: string;
  description?: string | null | undefined;
  tags?: Array<string | null | undefined> | string | null | undefined;
}>;


export type MobileWorkspaceUpdateDocumentMutation = { workspaceUpdateDocument: boolean | null };

export type MobileWorkspaceMoveDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  folderId?: string | null | undefined;
}>;


export type MobileWorkspaceMoveDocumentMutation = { workspaceMoveDocument: boolean | null };

export type MobileWorkspaceTrashDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type MobileWorkspaceTrashDocumentMutation = { workspaceTrashDocument: boolean | null };

export type MobileWorkspaceDocumentDownloadUrlMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  versionId?: string | null | undefined;
  inline?: boolean | null | undefined;
}>;


export type MobileWorkspaceDocumentDownloadUrlMutation = { workspaceDocumentDownloadUrl: { url: string | null, fileName: string | null } | null };

export type MobileWorkspaceRestoreDocumentVersionMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  versionId: string;
}>;


export type MobileWorkspaceRestoreDocumentVersionMutation = { workspaceRestoreDocumentVersion: boolean | null };

export type MobileWorkspaceDeleteDocumentVersionMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  versionId: string;
}>;


export type MobileWorkspaceDeleteDocumentVersionMutation = { workspaceDeleteDocumentVersion: boolean | null };

export type MobileWorkspaceCheckOutDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  durationMinutes: number;
  note?: string | null | undefined;
}>;


export type MobileWorkspaceCheckOutDocumentMutation = { workspaceCheckOutDocument: boolean | null };

export type MobileWorkspaceCheckInDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type MobileWorkspaceCheckInDocumentMutation = { workspaceCheckInDocument: boolean | null };

export type MobileWorkspaceForceUnlockDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type MobileWorkspaceForceUnlockDocumentMutation = { workspaceForceUnlockDocument: boolean | null };

export type MobileWorkspaceRestoreDocumentTrashItemMutationVariables = Exact<{
  committeeId: string;
  itemId: string;
  newName?: string | null | undefined;
  toRoot?: boolean | null | undefined;
}>;


export type MobileWorkspaceRestoreDocumentTrashItemMutation = { workspaceRestoreDocumentTrashItem: boolean | null };

export type MobileWorkspacePurgeDocumentTrashItemMutationVariables = Exact<{
  committeeId: string;
  itemId: string;
}>;


export type MobileWorkspacePurgeDocumentTrashItemMutation = { workspacePurgeDocumentTrashItem: boolean | null };

export type MobileWorkspaceEmptyDocumentTrashMutationVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceEmptyDocumentTrashMutation = { workspaceEmptyDocumentTrash: number | null };

export type MobileCommitteeDocumentNotificationsQueryVariables = Exact<{
  committeeId: string;
  limit: number;
  offset?: number | null | undefined;
}>;


export type MobileCommitteeDocumentNotificationsQuery = { myNotifications: Array<{ _id: string | null, entityId: string | null, eventType: string | null, eventDetails: string | null, createdAt: string | null, isRead: boolean | null } | null> | null };

export type MobileDaAccessQueryVariables = Exact<{
  locationId: string;
}>;


export type MobileDaAccessQuery = { workspaceDaAccess: { locationId: string, permissions: Array<string> } | null };

export type MobileDaMyDutiesQueryVariables = Exact<{
  date: string;
}>;


export type MobileDaMyDutiesQuery = { myDuties: Array<{ locationId: string, locationName: string, dutyId: string, dutyName: string, date: string, attendance: string | null, attendanceSource: string | null, canMarkOwnAttendance: boolean } | null> };

export type MobileDaDutiesQueryVariables = Exact<{
  locationId: string;
}>;


export type MobileDaDutiesQuery = { workspaceDaDuties: Array<{ _id: string, mehfilDutyId: string | null, name: string, description: string | null, isActive: boolean, members: Array<{ karkunId: string, isCoordinator: boolean | null, daysOfWeek: Array<string | null> | null, karkun: { _id: string | null, sharedData: { name: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null } | null> } | null> | null };

export type MobileDaMehfilDutiesQueryVariables = Exact<{
  locationId: string;
}>;


export type MobileDaMehfilDutiesQuery = { workspaceDaMehfilDuties: Array<{ _id: string, name: string, description: string | null } | null> | null };

export type MobileDaPlanDaysQueryVariables = Exact<{
  locationId: string;
  dutyId: string;
  startDate: string;
}>;


export type MobileDaPlanDaysQuery = { workspaceDaPlanDays: { startDate: string, days: Array<{ date: string, dayOfWeek: string, locked: boolean, addedKarkunIds: Array<string | null>, absentKarkunIds: Array<string | null>, karkuns: Array<{ karkunId: string, name: string | null, off: boolean, addedForDay: boolean, imageUrl: string | null, imageThumbnailUrl: string | null, contactNumber1: string | null, contactNumber2: string | null, attendance: string | null } | null> } | null> } | null };

export type MobileDaAttendanceSheetQueryVariables = Exact<{
  locationId: string;
  month: string;
  dutyId?: string | null | undefined;
}>;


export type MobileDaAttendanceSheetQuery = { workspaceDaAttendanceSheet: Array<{ _id: string, karkunId: string, name: string | null, dutyId: string, dutyName: string | null, daysOnDuty: number, presentCount: number, lateCount: number, absentCount: number, unmarkedCount: number, percentage: number } | null> | null };

export type MobileDaKarkunSearchQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileDaKarkunSearchQuery = { pagedWorkspaceDaKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type MobileDaAddDutiesMutationVariables = Exact<{
  locationId: string;
  mehfilDutyIds: Array<string> | string;
}>;


export type MobileDaAddDutiesMutation = { workspaceDaAddDuties: Array<{ _id: string } | null> | null };

export type MobileDaUpdateDutyMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  isActive?: boolean | null | undefined;
}>;


export type MobileDaUpdateDutyMutation = { workspaceDaUpdateDuty: { _id: string } | null };

export type MobileDaRemoveDutyMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
}>;


export type MobileDaRemoveDutyMutation = { workspaceDaRemoveDuty: boolean | null };

export type MobileDaAddDutyMemberMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  karkunId: string;
}>;


export type MobileDaAddDutyMemberMutation = { workspaceDaAddDutyMember: { _id: string } | null };

export type MobileDaUpdateDutyMemberMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  karkunId: string;
  isCoordinator?: boolean | null | undefined;
  daysOfWeek?: Array<string | null | undefined> | string | null | undefined;
}>;


export type MobileDaUpdateDutyMemberMutation = { workspaceDaUpdateDutyMember: { _id: string } | null };

export type MobileDaRemoveDutyMemberMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  karkunId: string;
}>;


export type MobileDaRemoveDutyMemberMutation = { workspaceDaRemoveDutyMember: { _id: string } | null };

export type MobileDaSetDayOverrideMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  date: string;
  addedKarkunIds?: Array<string | null | undefined> | string | null | undefined;
  absentKarkunIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type MobileDaSetDayOverrideMutation = { workspaceDaSetDayOverride: boolean | null };

export type MobileDaSetAttendanceMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  date: string;
  karkunId: string;
  status?: string | null | undefined;
  geo?: Types.DaGeoLocationInput | null | undefined;
}>;


export type MobileDaSetAttendanceMutation = { workspaceDaSetAttendance: boolean | null };

export type MobileMyCommitteesQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyCommitteesQuery = { myCommittees: Array<{ _id: string | null, name: string | null, description: string | null, features: Array<string | null> | null, locationId: string | null } | null> | null };

export type MobileMyDiscussionUnreadCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyDiscussionUnreadCountsQuery = { myDiscussionUnreadCounts: Array<{ committeeId: string | null, unreadCount: number | null } | null> | null };

export type MobileMyCommitteeLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyCommitteeLocationsQuery = { myCommitteeLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null } | null> | null };

export type MobileMyDutiesAttendanceLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyDutiesAttendanceLocationsQuery = { myDutiesAttendanceLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean } | null> };

export type MobileMyMehfilDetailsLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyMehfilDetailsLocationsQuery = { myMehfilDetailsLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean } | null> };

export type MobileMyMehfilPermissionsLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyMehfilPermissionsLocationsQuery = { myMehfilPermissionsLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean } | null> };

export type MobileMyNotificationCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMyNotificationCountsQuery = { myNotificationCounts: Array<{ committeeId: string | null, module: string | null, unreadCount: number | null } | null> | null };

export type MobileWorkspaceCreateMeetingMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspaceMeetingInput;
  participantIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type MobileWorkspaceCreateMeetingMutation = { workspaceCreateMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceUpdateMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  input: Types.WorkspaceMeetingInput;
}>;


export type MobileWorkspaceUpdateMeetingMutation = { workspaceUpdateMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceCancelMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  reason?: string | null | undefined;
}>;


export type MobileWorkspaceCancelMeetingMutation = { workspaceCancelMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceCompleteMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceCompleteMeetingMutation = { workspaceCompleteMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceReopenMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceReopenMeetingMutation = { workspaceReopenMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceDeleteMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceDeleteMeetingMutation = { workspaceDeleteMeeting: boolean | null };

export type MobileWorkspaceSetMeetingParticipantsMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  participantIds: Array<string | null | undefined> | string;
}>;


export type MobileWorkspaceSetMeetingParticipantsMutation = { workspaceSetMeetingParticipants: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceSetMeetingParticipantRoleMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  participantId: string;
  role: string;
}>;


export type MobileWorkspaceSetMeetingParticipantRoleMutation = { workspaceSetMeetingParticipantRole: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceRespondToMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  status: string;
}>;


export type MobileWorkspaceRespondToMeetingMutation = { workspaceRespondToMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceMarkMeetingAttendanceMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  entries: Array<Types.WorkspaceMeetingAttendanceInput | null | undefined> | Types.WorkspaceMeetingAttendanceInput;
}>;


export type MobileWorkspaceMarkMeetingAttendanceMutation = { workspaceMarkMeetingAttendance: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceAddMeetingAgendaItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  input: Types.WorkspaceMeetingAgendaItemInput;
}>;


export type MobileWorkspaceAddMeetingAgendaItemMutation = { workspaceAddMeetingAgendaItem: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceUpdateMeetingAgendaItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  agendaItemId: string;
  input: Types.WorkspaceMeetingAgendaItemInput;
}>;


export type MobileWorkspaceUpdateMeetingAgendaItemMutation = { workspaceUpdateMeetingAgendaItem: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceRemoveMeetingAgendaItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  agendaItemId: string;
}>;


export type MobileWorkspaceRemoveMeetingAgendaItemMutation = { workspaceRemoveMeetingAgendaItem: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceReorderMeetingAgendaMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  agendaItemIds: Array<string | null | undefined> | string;
}>;


export type MobileWorkspaceReorderMeetingAgendaMutation = { workspaceReorderMeetingAgenda: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceSetMeetingMinutesMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  text?: string | null | undefined;
}>;


export type MobileWorkspaceSetMeetingMinutesMutation = { workspaceSetMeetingMinutes: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceCreateMeetingAttachmentUploadMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  fileName: string;
  mimeType?: string | null | undefined;
  size: number;
}>;


export type MobileWorkspaceCreateMeetingAttachmentUploadMutation = { workspaceCreateMeetingAttachmentUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type MobileWorkspaceCompleteMeetingAttachmentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type MobileWorkspaceCompleteMeetingAttachmentUploadMutation = { workspaceCompleteMeetingAttachmentUpload: { _id: string | null } | null };

export type MobileWorkspaceAbortMeetingAttachmentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type MobileWorkspaceAbortMeetingAttachmentUploadMutation = { workspaceAbortMeetingAttachmentUpload: boolean | null };

export type MobileWorkspaceMeetingAttachmentDownloadUrlMutationVariables = Exact<{
  committeeId: string;
  attachmentId: string;
  inline?: boolean | null | undefined;
}>;


export type MobileWorkspaceMeetingAttachmentDownloadUrlMutation = { workspaceMeetingAttachmentDownloadUrl: { url: string | null, fileName: string | null } | null };

export type MobileWorkspaceDeleteMeetingAttachmentMutationVariables = Exact<{
  committeeId: string;
  attachmentId: string;
}>;


export type MobileWorkspaceDeleteMeetingAttachmentMutation = { workspaceDeleteMeetingAttachment: boolean | null };

export type MobileWorkspaceCreateMeetingActionItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  input: Types.WorkspaceMeetingActionItemInput;
}>;


export type MobileWorkspaceCreateMeetingActionItemMutation = { workspaceCreateMeetingActionItem: { _id: string | null, meetingId: string | null, meetingTitle: string | null, meetingEndsAt: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, canChangeStatus: boolean | null } | null };

export type MobileWorkspaceUpdateMeetingActionItemMutationVariables = Exact<{
  committeeId: string;
  actionItemId: string;
  input: Types.WorkspaceMeetingActionItemInput;
}>;


export type MobileWorkspaceUpdateMeetingActionItemMutation = { workspaceUpdateMeetingActionItem: { _id: string | null, meetingId: string | null, meetingTitle: string | null, meetingEndsAt: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, canChangeStatus: boolean | null } | null };

export type MobileWorkspaceSetMeetingActionItemStatusMutationVariables = Exact<{
  committeeId: string;
  actionItemId: string;
  status: string;
}>;


export type MobileWorkspaceSetMeetingActionItemStatusMutation = { workspaceSetMeetingActionItemStatus: { _id: string | null, meetingId: string | null, meetingTitle: string | null, meetingEndsAt: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, canChangeStatus: boolean | null } | null };

export type MobileWorkspaceDeleteMeetingActionItemMutationVariables = Exact<{
  committeeId: string;
  actionItemId: string;
}>;


export type MobileWorkspaceDeleteMeetingActionItemMutation = { workspaceDeleteMeetingActionItem: boolean | null };

export type MobileWorkspaceJoinMeetingVideoCallMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceJoinMeetingVideoCallMutation = { workspaceJoinMeetingVideoCall: { url: string } | null };

export type MobileWorkspaceMeetingFieldsFragment = { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null };

export type MobileWorkspaceMeetingActionItemFieldsFragment = { _id: string | null, meetingId: string | null, meetingTitle: string | null, meetingEndsAt: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, canChangeStatus: boolean | null };

export type MobileCommitteeMeetingNotificationsQueryVariables = Exact<{
  committeeId: string;
  limit: number;
  offset?: number | null | undefined;
}>;


export type MobileCommitteeMeetingNotificationsQuery = { myNotifications: Array<{ _id: string | null, entityId: string | null, eventType: string | null, eventDetails: string | null, createdAt: string | null, isRead: boolean | null } | null> | null };

export type MobileWorkspaceMeetingsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceMeetingsInfoQuery = { workspaceMeetingsInfo: { canManage: boolean | null, canJoinVideoCall: boolean | null, videoCallsEnabled: boolean | null, myParticipantId: string | null, maxFileSize: number | null } | null };

export type MobileWorkspaceMeetingMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceMeetingMembersQuery = { workspaceMeetingMembers: Array<{ participantId: string | null, name: string | null, isCoordinator: boolean | null } | null> | null };

export type MobileWorkspaceMeetingsQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceMeetingsQuery = { workspaceMeetings: { totalResults: number | null, data: Array<{ _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null> | null } | null };

export type MobileWorkspaceMeetingByIdQueryVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceMeetingByIdQuery = { workspaceMeetingById: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, updatedAt: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type MobileWorkspaceMeetingAttachmentsQueryVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceMeetingAttachmentsQuery = { workspaceMeetingAttachments: Array<{ _id: string | null, name: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdByName: string | null, canDelete: boolean | null } | null> | null };

export type MobileWorkspaceMeetingActionItemsQueryVariables = Exact<{
  committeeId: string;
  meetingId?: string | null | undefined;
  assigneeId?: string | null | undefined;
  status?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceMeetingActionItemsQuery = { workspaceMeetingActionItems: { totalResults: number | null, data: Array<{ _id: string | null, meetingId: string | null, meetingTitle: string | null, meetingEndsAt: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, canChangeStatus: boolean | null } | null> | null } | null };

export type MobileWorkspaceMeetingActivityQueryVariables = Exact<{
  committeeId: string;
  meetingId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type MobileWorkspaceMeetingActivityQuery = { workspaceMeetingActivity: Array<{ _id: string | null, action: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type MobileWorkspaceMeetingVideoCallInfoQueryVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type MobileWorkspaceMeetingVideoCallInfoQuery = { workspaceMeetingVideoCallInfo: { participantCount: number | null } | null };

export type MobileMehfilDetailsQueryVariables = Exact<{
  locationId: string;
}>;


export type MobileMehfilDetailsQuery = { workspaceMehfilDetails: { locationId: string, name: string, permissions: Array<string>, mehfilDetails: { address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, latitude: number | null, longitude: number | null } | null } | null };

export type MobileUpdateMehfilDetailsMutationVariables = Exact<{
  locationId: string;
  mehfilDetails: Types.OrgLocationMehfilDetailsInput;
}>;


export type MobileUpdateMehfilDetailsMutation = { workspaceUpdateMehfilDetails: { locationId: string, permissions: Array<string>, mehfilDetails: { address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, latitude: number | null, longitude: number | null } | null } | null };

export type MobileMehfilPermissionsQueryVariables = Exact<{
  locationId: string;
}>;


export type MobileMehfilPermissionsQuery = { workspaceMehfilPermissions: { locationId: string, permissions: Array<string>, groups: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> } | null> } | null> } | null };

export type MobileMehfilPermissionsKarkunSearchQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileMehfilPermissionsKarkunSearchQuery = { pagedWorkspaceMehfilPermissionsKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type MobileAddMehfilPermissionUserMutationVariables = Exact<{
  locationId: string;
  featureKey: string;
  permissionKey: string;
  karkunId: string;
}>;


export type MobileAddMehfilPermissionUserMutation = { workspaceAddMehfilPermissionUser: boolean | null };

export type MobileRemoveMehfilPermissionUserMutationVariables = Exact<{
  locationId: string;
  featureKey: string;
  permissionKey: string;
  userId: string;
}>;


export type MobileRemoveMehfilPermissionUserMutation = { workspaceRemoveMehfilPermissionUser: boolean | null };

export type MobileWorkspaceCommitteeMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceCommitteeMembersQuery = { workspaceCommitteeById: { _id: string | null, name: string | null, canManageMembers: boolean | null, memberCount: number | null, guestCount: number | null, members: Array<{ karkunId: string | null, role: string | null, isCoordinator: boolean | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, contactNumber1: string | null, contactNumber2: string | null } | null> | null } | null };

export type MobileSetCommitteeMemberCoordinatorMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
  isCoordinator: boolean;
}>;


export type MobileSetCommitteeMemberCoordinatorMutation = { workspaceSetCommitteeMemberCoordinator: boolean | null };

export type MobileCommitteeMemberNotificationsQueryVariables = Exact<{
  committeeId: string;
  limit: number;
  offset?: number | null | undefined;
}>;


export type MobileCommitteeMemberNotificationsQuery = { myNotifications: Array<{ _id: string | null, eventType: string | null, eventDetails: string | null, createdAt: string | null, isRead: boolean | null } | null> | null };

export type MobileMarkNotificationsReadMutationVariables = Exact<{
  ids: Array<string | null | undefined> | string;
}>;


export type MobileMarkNotificationsReadMutation = { markNotificationsRead: boolean };

export type MobileWorkspaceMonitoringAlertsQueryVariables = Exact<{
  committeeId: string;
  date: string;
  includeTest?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileWorkspaceMonitoringAlertsQuery = { workspaceMonitoringAlerts: { totalResults: number | null, data: Array<{ _id: string | null, timestamp: string | null, profileName: string | null, profileIsTest: boolean | null, channelName: string | null, similarityScore: number | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null };

export type MobileWorkspaceMonitoringProfileFieldsFragment = { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null };

export type MobileWorkspaceMonitoringProfileByIdQueryVariables = Exact<{
  committeeId: string;
  profileId: string;
}>;


export type MobileWorkspaceMonitoringProfileByIdQuery = { workspaceMonitoringProfileById: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null };

export type UpdateMobileWorkspaceMonitoringProfileMutationVariables = Exact<{
  committeeId: string;
  profileId: string;
  name: string;
  isTest: boolean;
}>;


export type UpdateMobileWorkspaceMonitoringProfileMutation = { updateWorkspaceMonitoringProfile: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null };

export type AddMobileWorkspaceMonitoringProfilePhotoMutationVariables = Exact<{
  committeeId: string;
  profileId: string;
  imageData: string;
}>;


export type AddMobileWorkspaceMonitoringProfilePhotoMutation = { addWorkspaceMonitoringProfilePhoto: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null };

export type RemoveMobileWorkspaceMonitoringProfilePhotoMutationVariables = Exact<{
  committeeId: string;
  profileId: string;
  photoId: string;
}>;


export type RemoveMobileWorkspaceMonitoringProfilePhotoMutation = { removeWorkspaceMonitoringProfilePhoto: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null };

export type MobileWorkspaceMonitoringProfilesQueryVariables = Exact<{
  committeeId: string;
  name?: string | null | undefined;
  includeTest?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileWorkspaceMonitoringProfilesQuery = { workspaceMonitoringProfiles: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null> | null } | null };

export type MobileWorkspaceNightStayByIdQueryVariables = Exact<{
  committeeId: string;
  stayId: string;
}>;


export type MobileWorkspaceNightStayByIdQuery = { workspaceNightStayById: { _id: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, visitorName: string | null, visitorImageUrl: string | null, visitorImageThumbnailUrl: string | null, city: string | null, country: string | null, stayHistory: Array<{ _id: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null } | null> | null } | null };

export type MobileWorkspaceNightStaysQueryVariables = Exact<{
  committeeId: string;
  stayDate: string;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type MobileWorkspaceNightStaysQuery = { workspaceNightStays: { totalResults: number | null, data: Array<{ _id: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, visitorName: string | null, visitorImageUrl: string | null, visitorImageThumbnailUrl: string | null, city: string | null, country: string | null } | null> | null } | null };

export type MobileWorkspacePollFieldsFragment = { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null };

export type MobileWorkspacePollsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspacePollsInfoQuery = { workspacePollsInfo: { canManage: boolean | null, myVoterId: string | null } | null };

export type MobileWorkspacePollsQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspacePollsQuery = { workspacePolls: { totalResults: number | null, data: Array<{ _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null> | null } | null };

export type MobileWorkspacePollByIdQueryVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type MobileWorkspacePollByIdQuery = { workspacePollById: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspacePollResultsQueryVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type MobileWorkspacePollResultsQuery = { workspacePollResults: { pollId: string | null, status: string | null, anonymous: boolean | null, closedAt: string | null, totalVoters: number | null, questions: Array<{ questionId: string | null, text: string | null, type: string | null, answeredCount: number | null, options: Array<{ optionId: string | null, text: string | null, count: number | null, percentage: number | null, voters: Array<{ voterId: string | null, name: string | null } | null> | null } | null> | null } | null> | null } | null };

export type MobileWorkspacePollActivityQueryVariables = Exact<{
  committeeId: string;
  pollId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type MobileWorkspacePollActivityQuery = { workspacePollActivity: Array<{ _id: string | null, action: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type MobileWorkspaceCreatePollMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspacePollInput;
}>;


export type MobileWorkspaceCreatePollMutation = { workspaceCreatePoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceUpdatePollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  input: Types.WorkspacePollInput;
}>;


export type MobileWorkspaceUpdatePollMutation = { workspaceUpdatePoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceOpenPollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  closesAt?: string | null | undefined;
}>;


export type MobileWorkspaceOpenPollMutation = { workspaceOpenPoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceClosePollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type MobileWorkspaceClosePollMutation = { workspaceClosePoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceReopenPollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  closesAt: string;
}>;


export type MobileWorkspaceReopenPollMutation = { workspaceReopenPoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceCancelPollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  reason?: string | null | undefined;
}>;


export type MobileWorkspaceCancelPollMutation = { workspaceCancelPoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceDeletePollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type MobileWorkspaceDeletePollMutation = { workspaceDeletePoll: boolean | null };

export type MobileWorkspaceCastPollVoteMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  answers: Array<Types.WorkspacePollAnswerInput | null | undefined> | Types.WorkspacePollAnswerInput;
}>;


export type MobileWorkspaceCastPollVoteMutation = { workspaceCastPollVote: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileWorkspaceWithdrawPollVoteMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type MobileWorkspaceWithdrawPollVoteMutation = { workspaceWithdrawPollVote: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type MobileCommitteePollNotificationsQueryVariables = Exact<{
  committeeId: string;
  limit: number;
  offset?: number | null | undefined;
}>;


export type MobileCommitteePollNotificationsQuery = { myNotifications: Array<{ _id: string | null, entityId: string | null, eventType: string | null, eventDetails: string | null, createdAt: string | null, isRead: boolean | null } | null> | null };

export type MobileWorkspaceProjectFieldsFragment = { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null };

export type MobileWorkspaceTaskFieldsFragment = { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null };

export type MobileWorkspaceProjectsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceProjectsInfoQuery = { workspaceProjectsInfo: { canManage: boolean | null, myPersonId: string | null } | null };

export type MobileWorkspaceProjectMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type MobileWorkspaceProjectMembersQuery = { workspaceProjectMembers: Array<{ personId: string | null, name: string | null, isCoordinator: boolean | null } | null> | null };

export type MobileWorkspaceProjectsQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceProjectsQuery = { workspaceProjects: { totalResults: number | null, data: Array<{ _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null> | null } | null };

export type MobileWorkspaceProjectByIdQueryVariables = Exact<{
  committeeId: string;
  projectId: string;
}>;


export type MobileWorkspaceProjectByIdQuery = { workspaceProjectById: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type MobileWorkspaceTasksQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  projectId?: string | null | undefined;
  standalone?: boolean | null | undefined;
  assigneeId?: string | null | undefined;
  priority?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceTasksQuery = { workspaceTasks: { totalResults: number | null, data: Array<{ _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null } | null> | null } | null };

export type MobileWorkspaceTaskByIdQueryVariables = Exact<{
  committeeId: string;
  taskId: string;
}>;


export type MobileWorkspaceTaskByIdQuery = { workspaceTaskById: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null } | null };

export type MobileWorkspaceTaskCommentsQueryVariables = Exact<{
  committeeId: string;
  taskId: string;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type MobileWorkspaceTaskCommentsQuery = { workspaceTaskComments: { totalResults: number | null, data: Array<{ _id: string | null, taskId: string | null, text: string | null, authorName: string | null, isOwn: boolean | null, canDelete: boolean | null, createdAt: string | null } | null> | null } | null };

export type MobileWorkspaceProjectsActivityQueryVariables = Exact<{
  committeeId: string;
  projectId?: string | null | undefined;
  taskId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type MobileWorkspaceProjectsActivityQuery = { workspaceProjectsActivity: Array<{ _id: string | null, action: string | null, entityType: string | null, entityId: string | null, projectId: string | null, taskId: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type MobileWorkspaceCreateProjectMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspaceProjectInput;
}>;


export type MobileWorkspaceCreateProjectMutation = { workspaceCreateProject: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type MobileWorkspaceUpdateProjectMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  input: Types.WorkspaceProjectInput;
}>;


export type MobileWorkspaceUpdateProjectMutation = { workspaceUpdateProject: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type MobileWorkspaceSetProjectStatusMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  status: string;
  force?: boolean | null | undefined;
}>;


export type MobileWorkspaceSetProjectStatusMutation = { workspaceSetProjectStatus: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type MobileWorkspaceAddProjectParticipantsMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  personIds: Array<string | null | undefined> | string;
}>;


export type MobileWorkspaceAddProjectParticipantsMutation = { workspaceAddProjectParticipants: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type MobileWorkspaceRemoveProjectParticipantMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  personId: string;
  unassignTasks?: boolean | null | undefined;
}>;


export type MobileWorkspaceRemoveProjectParticipantMutation = { workspaceRemoveProjectParticipant: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type MobileWorkspaceDeleteProjectMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  deleteTasks?: boolean | null | undefined;
}>;


export type MobileWorkspaceDeleteProjectMutation = { workspaceDeleteProject: boolean | null };

export type MobileWorkspaceCreateTaskMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspaceTaskInput;
}>;


export type MobileWorkspaceCreateTaskMutation = { workspaceCreateTask: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null } | null };

export type MobileWorkspaceUpdateTaskMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  input: Types.WorkspaceTaskInput;
}>;


export type MobileWorkspaceUpdateTaskMutation = { workspaceUpdateTask: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null } | null };

export type MobileWorkspaceDeleteTaskMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
}>;


export type MobileWorkspaceDeleteTaskMutation = { workspaceDeleteTask: boolean | null };

export type MobileWorkspaceSetTaskStatusMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  status: string;
}>;


export type MobileWorkspaceSetTaskStatusMutation = { workspaceSetTaskStatus: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null } | null };

export type MobileWorkspaceSetTaskProgressMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  progress: number;
}>;


export type MobileWorkspaceSetTaskProgressMutation = { workspaceSetTaskProgress: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null } | null };

export type MobileWorkspaceAddTaskCommentMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  text: string;
}>;


export type MobileWorkspaceAddTaskCommentMutation = { workspaceAddTaskComment: { _id: string | null } | null };

export type MobileWorkspaceDeleteTaskCommentMutationVariables = Exact<{
  committeeId: string;
  commentId: string;
}>;


export type MobileWorkspaceDeleteTaskCommentMutation = { workspaceDeleteTaskComment: boolean | null };

export type MobileCommitteeProjectNotificationsQueryVariables = Exact<{
  committeeId: string;
  limit: number;
  offset?: number | null | undefined;
}>;


export type MobileCommitteeProjectNotificationsQuery = { myNotifications: Array<{ _id: string | null, entityType: string | null, entityId: string | null, eventType: string | null, eventDetails: string | null, createdAt: string | null, isRead: boolean | null } | null> | null };

export type RegisterUserMutationVariables = Exact<{
  displayName: string;
  email: string;
}>;


export type RegisterUserMutation = { registerUser: number | null };

export type TwoFactorStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type TwoFactorStatusQuery = { currentUser: { _id: string | null, twoFactorEnabled: boolean | null } | null };

export type StartTwoFactorSetupMutationVariables = Exact<{ [key: string]: never; }>;


export type StartTwoFactorSetupMutation = { startTwoFactorSetup: { qrCodeSvg: string | null, secret: string | null } | null };

export type EnableTwoFactorMutationVariables = Exact<{
  code: string;
}>;


export type EnableTwoFactorMutation = { enableTwoFactor: { _id: string | null, twoFactorEnabled: boolean | null } | null };

export type DisableTwoFactorMutationVariables = Exact<{
  code: string;
}>;


export type DisableTwoFactorMutation = { disableTwoFactor: { _id: string | null, twoFactorEnabled: boolean | null } | null };

export type UpdateLastActiveTimeMutationVariables = Exact<{ [key: string]: never; }>;


export type UpdateLastActiveTimeMutation = { updateLastActiveTime: number | null };

export type UpdateLoginTimeMutationVariables = Exact<{ [key: string]: never; }>;


export type UpdateLoginTimeMutation = { updateLoginTime: number | null };

export type HrAiModuleSettingsFieldsFragment = { assistantModel: string | null, draftingModel: string | null, sopRulesModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null, draftingMaxTokens: number | null, sopRulesMaxTokens: number | null };

export type AiAssistantModuleSettingsFieldsFragment = { assistantModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null };

export type HrAiSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrAiSettingsQuery = { hrAiSettings: { monthlyBudgetUsd: number | null, userMonthlyBudgetUsd: number | null, budgetWarningPercent: number | null, updatedAt: string | null, updatedBy: string | null, models: Array<{ id: string | null, name: string | null, inputPricePerMillion: number | null, outputPricePerMillion: number | null } | null> | null, employees: { assistantModel: string | null, draftingModel: string | null, sopRulesModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null, draftingMaxTokens: number | null, sopRulesMaxTokens: number | null } | null, karkuns: { assistantModel: string | null, draftingModel: string | null, sopRulesModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null, draftingMaxTokens: number | null, sopRulesMaxTokens: number | null } | null, correspondence: { assistantModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null } | null } | null };

export type UpdateHrAiSettingsMutationVariables = Exact<{
  values: Types.HrAiSettingsInput;
}>;


export type UpdateHrAiSettingsMutation = { updateHrAiSettings: { monthlyBudgetUsd: number | null, userMonthlyBudgetUsd: number | null, budgetWarningPercent: number | null, updatedAt: string | null, updatedBy: string | null, models: Array<{ id: string | null, name: string | null, inputPricePerMillion: number | null, outputPricePerMillion: number | null } | null> | null, employees: { assistantModel: string | null, draftingModel: string | null, sopRulesModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null, draftingMaxTokens: number | null, sopRulesMaxTokens: number | null } | null, karkuns: { assistantModel: string | null, draftingModel: string | null, sopRulesModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null, draftingMaxTokens: number | null, sopRulesMaxTokens: number | null } | null, correspondence: { assistantModel: string | null, maxToolCallsPerTurn: number | null, queryTimeoutMs: number | null, queryRowLimit: number | null, maxConcurrentQueries: number | null, assistantMaxTokens: number | null } | null } | null };

export type HrAiUsageSummaryQueryVariables = Exact<{
  month: string;
}>;


export type HrAiUsageSummaryQuery = { hrAiUsageSummary: { month: string | null, totalCostUsd: number | null, totalRequests: number | null, byUser: Array<{ key: string | null, requests: number | null, inputTokens: number | null, outputTokens: number | null, costUsd: number | null } | null> | null, byFeature: Array<{ key: string | null, requests: number | null, inputTokens: number | null, outputTokens: number | null, costUsd: number | null } | null> | null } | null };

export type HrAiUsageUserNamesQueryVariables = Exact<{
  ids?: Array<string | null | undefined> | string | null | undefined;
}>;


export type HrAiUsageUserNamesQuery = { userNames: Array<string | null> | null };

export type CityByIdQueryVariables = Exact<{
  _id: string;
}>;


export type CityByIdQuery = { cityById: { _id: string | null, name: string | null, peripheryOf: string | null, country: string | null, region: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type CityMehfilsByCityIdQueryVariables = Exact<{
  cityId: string;
}>;


export type CityMehfilsByCityIdQuery = { cityMehfilsByCityId: Array<{ _id: string | null, cityId: string | null, name: string | null, address: string | null, karkunCount: number | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null } | null> | null };

export type CreateCityMehfilMutationVariables = Exact<{
  name: string;
  cityId: string;
  address?: string | null | undefined;
  mehfilStartYear?: string | null | undefined;
  timingDetails?: string | null | undefined;
  lcdAvailability?: boolean | null | undefined;
  tabAvailability?: boolean | null | undefined;
  otherMehfilDetails?: string | null | undefined;
}>;


export type CreateCityMehfilMutation = { createCityMehfil: { _id: string | null, name: string | null, cityId: string | null, address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null } | null };

export type CreateCityMutationVariables = Exact<{
  name: string;
  peripheryOf?: string | null | undefined;
  country: string;
  region?: string | null | undefined;
}>;


export type CreateCityMutation = { createCity: { _id: string | null, name: string | null, peripheryOf: string | null, region: string | null, country: string | null } | null };

export type PagedCitiesQueryVariables = Exact<{
  filter?: Types.CityFilter | null | undefined;
}>;


export type PagedCitiesQuery = { pagedCities: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, peripheryOf: string | null, country: string | null, region: string | null, karkunCount: number | null, memberCount: number | null, peripheryOfCity: { _id: string | null, name: string | null } | null, mehfils: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null } | null };

export type RemoveCityMehfilMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCityMehfilMutation = { removeCityMehfil: number | null };

export type RemoveCityMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCityMutation = { removeCity: number | null };

export type UpdateCityMehfilMutationVariables = Exact<{
  _id: string;
  name: string;
  cityId: string;
  address?: string | null | undefined;
  mehfilStartYear?: string | null | undefined;
  timingDetails?: string | null | undefined;
  lcdAvailability?: boolean | null | undefined;
  tabAvailability?: boolean | null | undefined;
  otherMehfilDetails?: string | null | undefined;
}>;


export type UpdateCityMehfilMutation = { updateCityMehfil: { _id: string | null, name: string | null, cityId: string | null, address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateCityMutationVariables = Exact<{
  _id: string;
  name: string;
  peripheryOf?: string | null | undefined;
  country: string;
  region?: string | null | undefined;
}>;


export type UpdateCityMutation = { updateCity: { _id: string | null, name: string | null, peripheryOf: string | null, region: string | null, country: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type DistinctRegionsQueryVariables = Exact<{ [key: string]: never; }>;


export type DistinctRegionsQuery = { distinctRegions: Array<string | null> | null };

export type CommitteeLocationKarkunsQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type CommitteeLocationKarkunsQuery = { pagedOrgLocationKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AddCommitteeMemberMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
  role?: string | null | undefined;
}>;


export type AddCommitteeMemberMutation = { addCommitteeMember: { _id: string | null } | null };

export type CommitteeByIdQueryVariables = Exact<{
  id: string;
}>;


export type CommitteeByIdQuery = { committeeById: { _id: string | null, name: string | null, color: string | null, description: string | null, locationId: string | null, features: Array<string | null> | null, memberCount: number | null, guestCount: number | null, observerCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, members: Array<{ karkunId: string | null } | null> | null } | null };

export type AllCommitteeFeaturesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllCommitteeFeaturesQuery = { allCommitteeFeatures: Array<{ key: string | null, name: string | null, description: string | null, category: string | null } | null> | null };

export type EnableCommitteeFeatureMutationVariables = Exact<{
  committeeId: string;
  featureKey: string;
}>;


export type EnableCommitteeFeatureMutation = { enableCommitteeFeature: boolean };

export type DisableCommitteeFeatureMutationVariables = Exact<{
  committeeId: string;
  featureKey: string;
}>;


export type DisableCommitteeFeatureMutation = { disableCommitteeFeature: boolean };

export type UpdateCommitteeMutationVariables = Exact<{
  id: string;
  name: string;
  color?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type UpdateCommitteeMutation = { updateCommittee: { _id: string | null, name: string | null } | null };

export type RemoveCommitteeMemberMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
}>;


export type RemoveCommitteeMemberMutation = { removeCommitteeMember: { _id: string | null } | null };

export type SetCommitteeMemberRoleMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
  role: string;
}>;


export type SetCommitteeMemberRoleMutation = { setCommitteeMemberRole: { _id: string | null } | null };

export type CommitteeMembersQueryVariables = Exact<{
  committeeId: string;
  roles: Array<string> | string;
  pageIndex: number;
  pageSize: number;
}>;


export type CommitteeMembersQuery = { committeeMembers: { totalResults: number | null, data: Array<{ karkunId: string | null, role: string | null, hasLoginAccount: boolean | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, contactNumber1: string | null, contactNumber2: string | null } | null } | null } | null> | null } | null };

export type MoveCommitteeMutationVariables = Exact<{
  committeeId: string;
  locationId: string;
}>;


export type MoveCommitteeMutation = { moveCommittee: { _id: string | null, locationId: string | null } | null };

export type DeletedPersonByIdQueryVariables = Exact<{
  _id: string;
}>;


export type DeletedPersonByIdQuery = { deletedPersonById: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, deletedAt: string | null, deletedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, ehadDate: string | null, birthDate: string | null, referenceName: string | null, contactNumber1: string | null, contactNumber2: string | null, currentAddress: string | null, permanentAddress: string | null, educationalQualification: string | null, meansOfEarning: string | null, imageUrl: string | null, tagIds: Array<string | null> | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null };

export type DeletedPersonRelationCountsQueryVariables = Exact<{
  ids: Array<string> | string;
}>;


export type DeletedPersonRelationCountsQuery = { deletedPersonRelationCounts: Array<{ personId: string, total: number, counts: Array<{ name: string, count: number }> }> | null };

export type HardDeletePeopleMutationVariables = Exact<{
  _ids: Array<string> | string;
}>;


export type HardDeletePeopleMutation = { hardDeletePeople: number | null };

export type PagedDeletedPeopleQueryVariables = Exact<{
  filter?: Types.PersonFilter | null | undefined;
}>;


export type PagedDeletedPeopleQuery = { pagedDeletedPeople: { totalResults: number | null, data: Array<{ _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null> | null } | null };

export type RestorePersonMutationVariables = Exact<{
  _id: string;
}>;


export type RestorePersonMutation = { restorePerson: number | null };

export type DeleteDuplicatePeopleMutationVariables = Exact<{
  _ids: Array<string | null | undefined> | string;
}>;


export type DeleteDuplicatePeopleMutation = { deleteDuplicatePeople: number | null };

export type DuplicateCnicsQueryVariables = Exact<{ [key: string]: never; }>;


export type DuplicateCnicsQuery = { duplicateCnics: Array<{ value: string | null, count: number | null, people: Array<{ _id: string | null, name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, updatedAt: string | null } | null> | null } | null> | null };

export type DuplicatePersonByIdQueryVariables = Exact<{
  _id: string;
}>;


export type DuplicatePersonByIdQuery = { duplicatePersonById: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, deletedAt: string | null, deletedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, ehadDate: string | null, birthDate: string | null, referenceName: string | null, contactNumber1: string | null, contactNumber2: string | null, currentAddress: string | null, permanentAddress: string | null, educationalQualification: string | null, meansOfEarning: string | null, imageUrl: string | null, tagIds: Array<string | null> | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null };

export type DuplicatePersonRelationCountsQueryVariables = Exact<{
  ids: Array<string> | string;
}>;


export type DuplicatePersonRelationCountsQuery = { duplicatePersonRelationCounts: Array<{ personId: string, total: number, counts: Array<{ name: string, count: number }> }> | null };

export type DuplicatePhoneNumbersQueryVariables = Exact<{ [key: string]: never; }>;


export type DuplicatePhoneNumbersQuery = { duplicatePhoneNumbers: Array<{ value: string | null, count: number | null, people: Array<{ _id: string | null, name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, updatedAt: string | null } | null> | null } | null> | null };

export type AdminFaceRecognitionSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminFaceRecognitionSettingsQuery = { adminFaceRecognitionSettings: { matchThreshold: number | null, minMatchMargin: number | null, minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null, updatedAt: unknown, updatedBy: string | null, defaults: { matchThreshold: number | null, minMatchMargin: number | null, minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null } | null } | null };

export type AdminPeopleRegistrationImageSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminPeopleRegistrationImageSettingsQuery = { adminPeopleRegistrationImageSettings: { minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null, updatedAt: unknown, updatedBy: string | null, defaults: { minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null } | null } | null };

export type AdminPeopleSearchFaceSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminPeopleSearchFaceSettingsQuery = { adminPeopleSearchFaceSettings: { matchThreshold: number | null, minMatchMargin: number | null, minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null, updatedAt: unknown, updatedBy: string | null, defaults: { matchThreshold: number | null, minMatchMargin: number | null, minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null } | null } | null };

export type UpdateAdminFaceRecognitionSettingsMutationVariables = Exact<{
  matchThreshold: number;
  minMatchMargin: number;
  minDetectionScore: number;
  minFacePixels: number;
  minSharpness: number;
  minFacePose: number;
}>;


export type UpdateAdminFaceRecognitionSettingsMutation = { updateAdminFaceRecognitionSettings: { matchThreshold: number | null, minMatchMargin: number | null, minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null, updatedAt: unknown, updatedBy: string | null } | null };

export type UpdateAdminPeopleRegistrationImageSettingsMutationVariables = Exact<{
  minDetectionScore: number;
  minFacePixels: number;
  minSharpness: number;
  minFacePose: number;
}>;


export type UpdateAdminPeopleRegistrationImageSettingsMutation = { updateAdminPeopleRegistrationImageSettings: { minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null, updatedAt: unknown, updatedBy: string | null } | null };

export type UpdateAdminPeopleSearchFaceSettingsMutationVariables = Exact<{
  matchThreshold: number;
  minMatchMargin: number;
  minDetectionScore: number;
  minFacePixels: number;
  minSharpness: number;
  minFacePose: number;
}>;


export type UpdateAdminPeopleSearchFaceSettingsMutation = { updateAdminPeopleSearchFaceSettings: { matchThreshold: number | null, minMatchMargin: number | null, minDetectionScore: number | null, minFacePixels: number | null, minSharpness: number | null, minFacePose: number | null, updatedAt: unknown, updatedBy: string | null } | null };

export type PagedFreeFormCitiesQueryVariables = Exact<{
  pageIndex: number;
  pageSize: number;
}>;


export type PagedFreeFormCitiesQuery = { pagedFreeFormCities: { totalResults: number | null, data: Array<{ name: string | null, count: number | null, locationId: string | null, locationName: string | null } | null> | null } | null };

export type PagedFreeFormCountriesQueryVariables = Exact<{
  pageIndex: number;
  pageSize: number;
}>;


export type PagedFreeFormCountriesQuery = { pagedFreeFormCountries: { totalResults: number | null, data: Array<{ name: string | null, count: number | null } | null> | null } | null };

export type RenameFreeFormCityMutationVariables = Exact<{
  existingSpelling: string;
  newSpelling: string;
}>;


export type RenameFreeFormCityMutation = { renameFreeFormCity: number | null };

export type RenameFreeFormCountryMutationVariables = Exact<{
  existingSpelling: string;
  newSpelling: string;
}>;


export type RenameFreeFormCountryMutation = { renameFreeFormCountry: number | null };

export type UpdateCityLocationMappingsMutationVariables = Exact<{ [key: string]: never; }>;


export type UpdateCityLocationMappingsMutation = { updateCityLocationMappings: number | null };

export type AllJobDefinitionsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllJobDefinitionsQuery = { allJobDefinitions: Array<{ _id: string | null, name: string | null, displayName: string | null, defaultSchedule: string | null, schedule: string | null, enabled: boolean | null, createdAt: unknown, updatedAt: unknown } | null> | null };

export type ClearJobDefinitionScheduleMutationVariables = Exact<{
  _id: string;
}>;


export type ClearJobDefinitionScheduleMutation = { clearJobDefinitionSchedule: { _id: string | null, schedule: string | null, updatedAt: unknown } | null };

export type IsJobProcessorActiveQueryVariables = Exact<{ [key: string]: never; }>;


export type IsJobProcessorActiveQuery = { isJobProcessorActive: boolean | null };

export type PagedJobLogsQueryVariables = Exact<{
  filter?: Types.JobLogsFilterType | null | undefined;
}>;


export type PagedJobLogsQuery = { pagedJobLogs: { totalResults: number | null, data: Array<{ _id: string | null, timestamp: unknown, level: string | null, event: string | null, jobId: string | null, jobName: string | null, message: string | null, duration: number | null, error: string | null, failCount: number | null, retryDelay: number | null, retryAttempt: number | null } | null> | null } | null };

export type PagedScheduledJobsQueryVariables = Exact<{
  filter?: Types.ScheduledJobsFilterType | null | undefined;
}>;


export type PagedScheduledJobsQuery = { pagedScheduledJobs: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, status: string | null, progress: number | null, nextRunAt: unknown, lastRunAt: unknown, lastFinishedAt: unknown, failedAt: unknown, failReason: string | null, failCount: number | null, repeatInterval: string | null, disabled: boolean | null } | null> | null } | null };

export type ResetJobDefinitionScheduleMutationVariables = Exact<{
  _id: string;
}>;


export type ResetJobDefinitionScheduleMutation = { resetJobDefinitionSchedule: { _id: string | null, schedule: string | null, updatedAt: unknown } | null };

export type RetryFailedJobMutationVariables = Exact<{
  _id: string;
}>;


export type RetryFailedJobMutation = { retryFailedJob: boolean | null };

export type RunScheduledJobNowMutationVariables = Exact<{
  name: string;
}>;


export type RunScheduledJobNowMutation = { runScheduledJobNow: boolean | null };

export type SetJobDefinitionEnabledMutationVariables = Exact<{
  _id: string;
  enabled: boolean;
}>;


export type SetJobDefinitionEnabledMutation = { setJobDefinitionEnabled: { _id: string | null, enabled: boolean | null, updatedAt: unknown } | null };

export type SetScheduledJobEnabledMutationVariables = Exact<{
  _id: string;
  enabled: boolean;
}>;


export type SetScheduledJobEnabledMutation = { setScheduledJobEnabled: boolean | null };

export type UpdateJobDefinitionScheduleMutationVariables = Exact<{
  _id: string;
  schedule: string;
}>;


export type UpdateJobDefinitionScheduleMutation = { updateJobDefinitionSchedule: { _id: string | null, schedule: string | null, updatedAt: unknown } | null };

export type AllMehfilDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllMehfilDutiesQuery = { allMehfilDuties: Array<{ _id: string, name: string, description: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null> | null };

export type CreateMehfilDutyMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateMehfilDutyMutation = { createMehfilDuty: { _id: string } | null };

export type DeleteMehfilDutyMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteMehfilDutyMutation = { deleteMehfilDuty: boolean | null };

export type UpdateMehfilDutyMutationVariables = Exact<{
  _id: string;
  name?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type UpdateMehfilDutyMutation = { updateMehfilDuty: { _id: string } | null };

export type AllOrgLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllOrgLocationsQuery = { allOrgLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null, allParentIds: Array<string | null> | null, observerKarkunIds: Array<string | null> | null, committees: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null };

export type CreateOrgLocationMutationVariables = Exact<{
  name: string;
  type: string;
  parentId?: string | null | undefined;
  mehfilDetails?: Types.OrgLocationMehfilDetailsInput | null | undefined;
}>;


export type CreateOrgLocationMutation = { createOrgLocation: { _id: string | null, name: string | null } | null };

export type OrgLocationByIdQueryVariables = Exact<{
  _id: string;
}>;


export type OrgLocationByIdQuery = { orgLocationById: { _id: string | null, name: string | null, type: string | null, parentId: string | null, allParentIds: Array<string | null> | null, observerKarkunIds: Array<string | null> | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, committees: Array<{ _id: string | null } | null> | null, mehfilDetails: { address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, latitude: number | null, longitude: number | null, attendanceGeofenceMeters: number | null } | null } | null };

export type UpdateOrgLocationMutationVariables = Exact<{
  _id: string;
  name: string;
  parentId?: string | null | undefined;
  mehfilDetails?: Types.OrgLocationMehfilDetailsInput | null | undefined;
}>;


export type UpdateOrgLocationMutation = { updateOrgLocation: { _id: string | null, name: string | null } | null };

export type LocationKarkunsQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type LocationKarkunsQuery = { pagedOrgLocationKarkuns: { totalResults: number | null, data: Array<{ hasUserAccount: boolean | null, _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type UserAccountAvailabilityQueryVariables = Exact<{
  userName?: string | null | undefined;
  email?: string | null | undefined;
}>;


export type UserAccountAvailabilityQuery = { userAccountAvailability: { userNameMessage: string | null, emailMessage: string | null } };

export type LinkableUsersQueryVariables = Exact<{
  search?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type LinkableUsersQuery = { pagedLinkableUsers: { totalResults: number | null, data: Array<{ _id: string | null, username: string | null, email: string | null, displayName: string | null } | null> | null } | null };

export type LinkOrgLocationUserMutationVariables = Exact<{
  locationId: string;
  karkunId: string;
  userId: string;
}>;


export type LinkOrgLocationUserMutation = { linkOrgLocationUser: { _id: string | null } | null };

export type LocationCommitteesQueryVariables = Exact<{
  locationId: string;
}>;


export type LocationCommitteesQuery = { committeesByLocationId: Array<{ _id: string | null, name: string | null, color: string | null, memberCount: number | null, guestCount: number | null, observerCount: number | null } | null> | null };

export type CreateLocationCommitteeMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
  locationId: string;
  features?: Array<string> | string | null | undefined;
  includeSampleData?: boolean | null | undefined;
}>;


export type CreateLocationCommitteeMutation = { createCommittee: { _id: string | null, name: string | null } | null };

export type RemoveLocationCommitteeMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveLocationCommitteeMutation = { removeCommittee: number | null };

export type OrgLocationFeaturePermissionsQueryVariables = Exact<{
  locationId: string;
}>;


export type OrgLocationFeaturePermissionsQuery = { orgLocationFeaturePermissions: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> } | null> } | null> | null };

export type HrFeatureUserKarkunSearchQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type HrFeatureUserKarkunSearchQuery = { pagedOrgLocationKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AddOrgLocationFeatureUserMutationVariables = Exact<{
  locationId: string;
  featureKey: string;
  permissionKey: string;
  karkunId: string;
}>;


export type AddOrgLocationFeatureUserMutation = { addOrgLocationFeatureUser: boolean | null };

export type RemoveOrgLocationFeatureUserMutationVariables = Exact<{
  locationId: string;
  featureKey: string;
  permissionKey: string;
  userId: string;
}>;


export type RemoveOrgLocationFeatureUserMutation = { removeOrgLocationFeatureUser: boolean | null };

export type LocationObserversQueryVariables = Exact<{
  _id: string;
}>;


export type LocationObserversQuery = { orgLocationById: { _id: string | null, observerStats: Array<{ karkunId: string | null, observedCommitteeCount: number | null, observedCommitteeIds: Array<string | null> | null } | null> | null, observers: Array<{ _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, contactNumber1: string | null, contactNumber2: string | null } | null } | null> | null } | null };

export type AddOrgLocationObserverMutationVariables = Exact<{
  locationId: string;
  karkunId: string;
}>;


export type AddOrgLocationObserverMutation = { addOrgLocationObserver: { _id: string | null } | null };

export type RemoveOrgLocationObserverMutationVariables = Exact<{
  locationId: string;
  karkunId: string;
}>;


export type RemoveOrgLocationObserverMutation = { removeOrgLocationObserver: { _id: string | null } | null };

export type PagedOrgLocationObserverKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedOrgLocationObserverKarkunsQuery = { pagedOrgLocationObserverKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type SyncOrgLocationObserversMutationVariables = Exact<{
  locationId: string;
}>;


export type SyncOrgLocationObserversMutation = { syncOrgLocationObservers: { committeesChecked: number | null, addedCount: number | null, removedCount: number | null } | null };

export type LocationUsersQueryVariables = Exact<{
  locationId: string;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type LocationUsersQuery = { pagedOrgLocationUsers: { totalResults: number | null, data: Array<{ _id: string | null, username: string | null, email: string | null, locked: boolean | null, lastActiveAt: string | null, twoFactorEnabled: boolean | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null } | null };

export type ResetOrgLocationUserPasswordMutationVariables = Exact<{
  locationId: string;
  userId: string;
  password: string;
}>;


export type ResetOrgLocationUserPasswordMutation = { resetOrgLocationUserPassword: { _id: string | null } | null };

export type SetOrgLocationUserLockedMutationVariables = Exact<{
  locationId: string;
  userId: string;
  locked: boolean;
}>;


export type SetOrgLocationUserLockedMutation = { setOrgLocationUserLocked: { _id: string | null, locked: boolean | null } | null };

export type AllPeopleTagsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllPeopleTagsQuery = { allPeopleTags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null, moduleNames: Array<string | null> | null } | null> | null };

export type CreatePeopleTagMutationVariables = Exact<{
  name: string;
  color: string;
  textColor: string;
  moduleNames: Array<string | null | undefined> | string;
}>;


export type CreatePeopleTagMutation = { createPeopleTag: { _id: string | null, name: string | null, color: string | null, textColor: string | null, moduleNames: Array<string | null> | null } | null };

export type DeletePeopleTagMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePeopleTagMutation = { deletePeopleTag: number | null };

export type UpdatePeopleTagMutationVariables = Exact<{
  _id: string;
  name: string;
  color: string;
  textColor: string;
  moduleNames: Array<string | null | undefined> | string;
}>;


export type UpdatePeopleTagMutation = { updatePeopleTag: { _id: string | null, name: string | null, color: string | null, textColor: string | null, moduleNames: Array<string | null> | null } | null };

export type AdminSampleDataStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminSampleDataStatusQuery = { adminSampleDataStatus: { environment: string | null, allowed: boolean } | null };

export type AdminSampleDataStoresQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminSampleDataStoresQuery = { allAccessiblePhysicalStores: Array<{ _id: string | null, name: string | null } | null> | null };

export type AdminSampleDataResultFieldsFragment = { messages: Array<string>, summary: Array<{ label: string, count: number }> };

export type AddAdminHrKarkunsBaseDataMutationVariables = Exact<{
  input: Types.AdminHrKarkunsBaseDataInput;
}>;


export type AddAdminHrKarkunsBaseDataMutation = { addAdminHrKarkunsBaseData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminHrKarkunsTransactionalDataMutationVariables = Exact<{
  input: Types.AdminHrKarkunsTransactionalDataInput;
}>;


export type AddAdminHrKarkunsTransactionalDataMutation = { addAdminHrKarkunsTransactionalData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminHrEmployeesBaseDataMutationVariables = Exact<{
  input: Types.AdminHrEmployeesBaseDataInput;
}>;


export type AddAdminHrEmployeesBaseDataMutation = { addAdminHrEmployeesBaseData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminHrEmployeesTransactionalDataMutationVariables = Exact<{
  input: Types.AdminHrEmployeesTransactionalDataInput;
}>;


export type AddAdminHrEmployeesTransactionalDataMutation = { addAdminHrEmployeesTransactionalData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminStoresBaseDataMutationVariables = Exact<{
  input: Types.AdminStoresBaseDataInput;
}>;


export type AddAdminStoresBaseDataMutation = { addAdminStoresBaseData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminStoresTransactionalDataMutationVariables = Exact<{
  input: Types.AdminStoresTransactionalDataInput;
}>;


export type AddAdminStoresTransactionalDataMutation = { addAdminStoresTransactionalData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminPurchasingBaseDataMutationVariables = Exact<{
  input: Types.AdminPurchasingBaseDataInput;
}>;


export type AddAdminPurchasingBaseDataMutation = { addAdminPurchasingBaseData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type AddAdminPurchasingTransactionalDataMutationVariables = Exact<{
  input: Types.AdminPurchasingTransactionalDataInput;
}>;


export type AddAdminPurchasingTransactionalDataMutation = { addAdminPurchasingTransactionalData: { messages: Array<string>, summary: Array<{ label: string, count: number }> } | null };

export type PagedSecurityLogsQueryVariables = Exact<{
  filter?: Types.SecurityLogFilter | null | undefined;
}>;


export type PagedSecurityLogsQuery = { pagedSecurityLogs: { totalResults: number | null, data: Array<{ _id: string | null, userId: string | null, operationType: string | null, operationDetails: unknown, operationTime: string | null, operationBy: string | null, dataSource: string | null, dataSourceDetail: string | null, userName: string | null, userImageUrl: string | null, userImageThumbnailUrl: string | null, operationByName: string | null, operationByImageUrl: string | null, operationByImageThumbnailUrl: string | null } | null> | null } | null };

export type SecurityLogUsersQueryVariables = Exact<{
  search?: string | null | undefined;
  ids?: Array<string> | string | null | undefined;
}>;


export type SecurityLogUsersQuery = { securityLogUsers: Array<{ _id: string, name: string }> };

export type CreateUserGroupMutationVariables = Exact<{
  name: string;
  moduleName?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type CreateUserGroupMutation = { createUserGroup: { _id: string | null, name: string | null, moduleName: string | null, description: string | null } | null };

export type DeleteUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteUserGroupMutation = { deleteUserGroup: number | null };

export type PagedUserGroupsQueryVariables = Exact<{
  queryString?: string | null | undefined;
}>;


export type PagedUserGroupsQuery = { pagedUserGroups: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, moduleName: string | null, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null } | null } | null } | null> | null } | null> | null } | null };

export type SetUserGroupPermissionsMutationVariables = Exact<{
  _id: string;
  permissions: Array<string | null | undefined> | string;
}>;


export type SetUserGroupPermissionsMutation = { setUserGroupPermissions: { _id: string | null, permissions: Array<string | null> | null } | null };

export type UpdateUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  moduleName?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type UpdateUserGroupMutation = { updateUserGroup: { _id: string | null, name: string | null, moduleName: string | null, description: string | null } | null };

export type UserGroupGeneralInfoByIdQueryVariables = Exact<{
  _id: string;
}>;


export type UserGroupGeneralInfoByIdQuery = { userGroupById: { _id: string | null, name: string | null, moduleName: string | null, description: string | null } | null };

export type UserGroupPermissionsByIdQueryVariables = Exact<{
  _id: string;
}>;


export type UserGroupPermissionsByIdQuery = { userGroupById: { _id: string | null, permissions: Array<string | null> | null } | null };

export type HelperAdminKarkunLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type HelperAdminKarkunLocationsQuery = { adminKarkunLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null } | null> | null };

export type ClearLoginBlocksMutationVariables = Exact<{
  userId: string;
}>;


export type ClearLoginBlocksMutation = { clearLoginBlocks: { _id: string | null, loginBlockedAddresses: number | null, untrustedLoginAddressesBlocked: boolean | null } | null };

export type CreateServiceAccountMutationVariables = Exact<{
  userName: string;
  displayName?: string | null | undefined;
}>;


export type CreateServiceAccountMutation = { createServiceAccount: { _id: string | null } | null };

export type CreateUserMutationVariables = Exact<{
  userName?: string | null | undefined;
  password?: string | null | undefined;
  email?: string | null | undefined;
  displayName?: string | null | undefined;
  personId?: string | null | undefined;
}>;


export type CreateUserMutation = { createUser: { _id: string | null } | null };

export type PagedAdminUserKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedAdminUserKarkunsQuery = { pagedAdminUserKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedUsersQueryVariables = Exact<{
  filter?: Types.UserFilter | null | undefined;
}>;


export type PagedUsersQuery = { pagedUsers: { totalResults: number | null, data: Array<{ _id: string | null, username: string | null, email: string | null, displayName: string | null, locked: boolean | null, lastActiveAt: string | null, twoFactorEnabled: boolean | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null } | null };

export type ResetTwoFactorMutationVariables = Exact<{
  userId: string;
}>;


export type ResetTwoFactorMutation = { resetTwoFactor: { _id: string | null, twoFactorEnabled: boolean | null } | null };

export type ResetUserPasswordMutationVariables = Exact<{
  userId: string;
  password: string;
}>;


export type ResetUserPasswordMutation = { resetUserPassword: { _id: string | null } | null };

export type RevokeUserTrustedDevicesMutationVariables = Exact<{
  userId: string;
}>;


export type RevokeUserTrustedDevicesMutation = { revokeUserTrustedDevices: number | null };

export type SetPermissionsMutationVariables = Exact<{
  userId: string;
  permissions: Array<string | null | undefined> | string;
}>;


export type SetPermissionsMutation = { setPermissions: { _id: string | null, permissions: Array<string | null> | null } | null };

export type SetSuperAdminMutationVariables = Exact<{
  userId: string;
  isSuperAdmin: boolean;
}>;


export type SetSuperAdminMutation = { setSuperAdmin: { _id: string | null, isSuperAdmin: boolean | null, permissions: Array<string | null> | null } | null };

export type UpdateUserMutationVariables = Exact<{
  userId: string;
  userName?: string | null | undefined;
  email?: string | null | undefined;
  displayName?: string | null | undefined;
  locked?: boolean | null | undefined;
  appEnvironment?: string | null | undefined;
}>;


export type UpdateUserMutation = { updateUser: { _id: string | null, username: string | null, email: string | null, displayName: string | null, locked: boolean | null, appEnvironment: string | null, personId: string | null, karkun: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type AdminUserByIdQueryVariables = Exact<{
  _id: string;
}>;


export type AdminUserByIdQuery = { userById: { _id: string | null, username: string | null, email: string | null, displayName: string | null, locked: boolean | null, twoFactorEnabled: boolean | null, isSuperAdmin: boolean | null, isServiceAccount: boolean | null, loginBlockedAddresses: number | null, untrustedLoginAddressesBlocked: boolean | null, appEnvironment: string | null, permissions: Array<string | null> | null, personId: string | null, karkun: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type UserTrustedDevicesQueryVariables = Exact<{
  userId: string;
}>;


export type UserTrustedDevicesQuery = { userTrustedDevices: Array<{ _id: string | null, name: string | null, createdAt: string | null, lastUsedAt: string | null } | null> | null };

export type UserNamesQueryVariables = Exact<{
  ids?: Array<string | null | undefined> | string | null | undefined;
}>;


export type UserNamesQuery = { userNames: Array<string | null> | null };

export type CorrespondenceAiConversationCardQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceAiConversationCardQuery = { correspondenceConversationById: { _id: string, conversationNumber: string, state: string, callerFollowedUpAt: string | null, followUpDate: string | null, issueCategories: Array<{ _id: string, name: string }>, personWithIssue: { _id: string, name: string } | null, personReporting: { _id: string, name: string } | null } | null };

export type CorrespondenceAiStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceAiStatusQuery = { correspondenceAiStatus: { configured: boolean | null, queriesConfigured: boolean | null } | null };

export type CorrespondenceAiChatsQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceAiChatsQuery = { correspondenceAiChats: Array<{ _id: string | null, title: string | null, updatedAt: string | null }> | null };

export type CorrespondenceAiChatByIdQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceAiChatByIdQuery = { correspondenceAiChatById: { _id: string | null, title: string | null, messages: Array<{ role: string | null, content: string | null, createdAt: string | null, views: Array<{ type: string | null, resultId: string | null, conversationIds: Array<string> | null, title: string | null, columns: Array<{ field: string | null, label: string | null }> | null, stats: Array<{ field: string | null, label: string | null }> | null }> | null }> | null } | null };

export type DeleteCorrespondenceAiChatMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteCorrespondenceAiChatMutation = { deleteCorrespondenceAiChat: boolean | null };

export type CorrespondenceAiQueryResultFieldsFragment = { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null };

export type CorrespondenceAiQueryResultQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceAiQueryResultQuery = { correspondenceAiQueryResult: { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null } | null };

export type RerunCorrespondenceAiQueryResultMutationVariables = Exact<{
  _id: string;
}>;


export type RerunCorrespondenceAiQueryResultMutation = { rerunCorrespondenceAiQueryResult: { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null } | null };

export type CorrespondenceIssueCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceIssueCategoriesQuery = { correspondenceIssueCategories: Array<{ _id: string, name: string, isActive: boolean }> | null };

export type CorrespondenceLibraryResponsesToUseQueryVariables = Exact<{
  issueCategoryIds: Array<string> | string;
}>;


export type CorrespondenceLibraryResponsesToUseQuery = { correspondenceLibraryResponsesToUse: Array<{ _id: string, name: string, text: string, issueCategoryId: string | null }> | null };

export type CorrespondenceCitiesQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceCitiesQuery = { allCities: Array<{ _id: string | null, name: string | null, country: string | null } | null> | null };

export type CorrespondenceQuestionnairesToAskQueryVariables = Exact<{
  issueCategoryIds: Array<string> | string;
  onBehalf: boolean;
}>;


export type CorrespondenceQuestionnairesToAskQuery = { correspondenceQuestionnairesToAsk: Array<{ _id: string, type: string, isAboutReporter: boolean, name: string, issueCategoryIds: Array<string>, questions: Array<{ _id: string, text: string, helpText: string | null, type: string, isRequired: boolean, parentId: string | null, askWhen: Array<string>, options: Array<{ _id: string, label: string }> }> }> | null };

export type CorrespondencePersonLookupQueryVariables = Exact<{
  mobileNumber?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  landlineNumber?: string | null | undefined;
}>;


export type CorrespondencePersonLookupQuery = { correspondencePersonLookup: Array<{ _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null }> | null };

export type CreateCorrespondencePersonMutationVariables = Exact<{
  name: string;
  mobileNumber?: string | null | undefined;
  landlineNumber?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  city?: string | null | undefined;
  country?: string | null | undefined;
}>;


export type CreateCorrespondencePersonMutation = { createCorrespondencePerson: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null } | null };

export type UpdateCorrespondencePersonMutationVariables = Exact<{
  _id: string;
  name: string;
  mobileNumber?: string | null | undefined;
  landlineNumber?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  city?: string | null | undefined;
  country?: string | null | undefined;
}>;


export type UpdateCorrespondencePersonMutation = { updateCorrespondencePerson: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null } | null };

export type CorrespondenceFilledQuestionnairesQueryVariables = Exact<{
  personId: string;
}>;


export type CorrespondenceFilledQuestionnairesQuery = { correspondenceFilledQuestionnaires: Array<{ _id: string, questionnaireId: string, questionnaireName: string, text: string, conversationId: string, conversationNumber: string | null, answeredAt: string, answeredByName: string | null, answers: Array<{ questionId: string, type: string, value: string }> }> | null };

export type CorrespondenceRelationshipsQueryVariables = Exact<{
  personId: string;
}>;


export type CorrespondenceRelationshipsQuery = { correspondenceRelationships: Array<{ _id: string, relationship: string, description: string | null, relatedPersonId: string, relatedPerson: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null } | null }> | null };

export type SetCorrespondenceRelationshipMutationVariables = Exact<{
  personId: string;
  relatedPersonId: string;
  relationship: string;
  description?: string | null | undefined;
}>;


export type SetCorrespondenceRelationshipMutation = { setCorrespondenceRelationship: { relationship: string, description: string | null } | null };

export type RemoveCorrespondenceRelationshipMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCorrespondenceRelationshipMutation = { removeCorrespondenceRelationship: boolean | null };

export type TranslateCorrespondenceTextMutationVariables = Exact<{
  text: string;
  targetLanguage: string;
}>;


export type TranslateCorrespondenceTextMutation = { translateCorrespondenceText: string | null };

export type CorrespondenceConversationQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceConversationQuery = { correspondenceConversationById: { _id: string, conversationNumber: string, state: string, callerFollowedUpAt: string | null, followUpDate: string | null, version: number, hasLetter: boolean, followUpAfter: { count: number, unit: string } | null, informationRequest: { _id: string, note: string | null, questionnaires: Array<{ _id: string, name: string }> } | null, issueCategories: Array<{ _id: string, name: string }>, personWithIssue: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null } | null, personReporting: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null } | null, relationship: { relationship: string, description: string | null } | null } | null };

export type CorrespondencePersonConversationsQueryVariables = Exact<{
  personId: string;
}>;


export type CorrespondencePersonConversationsQuery = { correspondencePersonConversations: Array<{ _id: string, conversationNumber: string, state: string, startedAt: string, lastActivityAt: string, callerFollowedUpAt: string | null, personWithIssue: { _id: string, name: string } | null, personReporting: { _id: string, name: string } | null, issueCategories: Array<{ _id: string, name: string }> }> | null };

export type CorrespondenceActiveConversationsQueryVariables = Exact<{
  personWithIssueId: string;
}>;


export type CorrespondenceActiveConversationsQuery = { correspondenceActiveConversations: Array<{ _id: string, conversationNumber: string, state: string, lastActivityAt: string, personReportingId: string, personWithIssueId: string, personReporting: { _id: string, name: string } | null, issueCategories: Array<{ _id: string, name: string }> }> | null };

export type PagedCorrespondenceConversationsQueryVariables = Exact<{
  filter?: Types.CorrespondenceConversationFilter | null | undefined;
}>;


export type PagedCorrespondenceConversationsQuery = { pagedCorrespondenceConversations: { totalResults: number | null, data: Array<{ _id: string, conversationNumber: string, state: string, stateSince: string, lastActivityAt: string, callerFollowedUpAt: string | null, followUpDate: string | null, personWithIssue: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null } | null, personReporting: { _id: string, name: string } | null, issueCategories: Array<{ _id: string, name: string }> }> | null } | null };

export type PagedCorrespondenceConversationsInStateQueryVariables = Exact<{
  state: string;
  filter?: Types.CorrespondenceConversationFilter | null | undefined;
}>;


export type PagedCorrespondenceConversationsInStateQuery = { pagedCorrespondenceConversationsInState: { totalResults: number | null, data: Array<{ _id: string, conversationNumber: string, state: string, stateSince: string, lastActivityAt: string, callerFollowedUpAt: string | null, followUpDate: string | null, personWithIssue: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null } | null, personReporting: { _id: string, name: string } | null, issueCategories: Array<{ _id: string, name: string }> }> | null } | null };

export type RecordCorrespondenceCallerFollowUpMutationVariables = Exact<{
  conversationId: string;
  text?: string | null | undefined;
}>;


export type RecordCorrespondenceCallerFollowUpMutation = { recordCorrespondenceCallerFollowUp: boolean | null };

export type AddCorrespondenceNotesMutationVariables = Exact<{
  conversationId: string;
  notes: string;
}>;


export type AddCorrespondenceNotesMutation = { addCorrespondenceNotes: boolean | null };

export type AddCorrespondenceResponseMutationVariables = Exact<{
  conversationId: string;
  text: string;
  followUpAfter?: Types.CorrespondenceFollowUpAfterInput | null | undefined;
  version: number;
}>;


export type AddCorrespondenceResponseMutation = { addCorrespondenceResponse: boolean | null };

export type ChangeCorrespondenceResponseMutationVariables = Exact<{
  conversationId: string;
  text: string;
  followUpAfter?: Types.CorrespondenceFollowUpAfterInput | null | undefined;
  version: number;
}>;


export type ChangeCorrespondenceResponseMutation = { changeCorrespondenceResponse: boolean | null };

export type DeliverCorrespondenceResponseMutationVariables = Exact<{
  conversationId: string;
  note?: string | null | undefined;
  version: number;
}>;


export type DeliverCorrespondenceResponseMutation = { deliverCorrespondenceResponse: boolean | null };

export type CompleteCorrespondenceFollowUpMutationVariables = Exact<{
  conversationId: string;
  note?: string | null | undefined;
  followUpAfter?: Types.CorrespondenceFollowUpAfterInput | null | undefined;
  version: number;
}>;


export type CompleteCorrespondenceFollowUpMutation = { completeCorrespondenceFollowUp: boolean | null };

export type CorrespondenceConversationTimelineQueryVariables = Exact<{
  conversationId: string;
}>;


export type CorrespondenceConversationTimelineQuery = { correspondenceConversationTimeline: Array<{ _id: string, sequence: number, kind: string, actorType: string, createdAt: string, createdByName: string | null, direction: string | null, text: string | null, messageDate: string | null, actionType: string | null, note: string | null, fromState: string | null, toState: string | null, categoryNames: Array<string> | null, source: string | null, personReportingName: string | null, questionnaireName: string | null, questionnaireType: string | null, aboutPersonName: string | null, answeredAt: string | null, fileName: string | null, questionnaireNames: Array<string> | null, followUpDate: string | null, followUpAfter: { count: number, unit: string } | null }> | null };

export type CorrespondenceQuestionnaireOptionsQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceQuestionnaireOptionsQuery = { correspondenceQuestionnaireOptions: Array<{ _id: string, name: string }> | null };

export type CorrespondenceRequestedQuestionnairesQueryVariables = Exact<{
  conversationId: string;
}>;


export type CorrespondenceRequestedQuestionnairesQuery = { correspondenceRequestedQuestionnaires: Array<{ _id: string, name: string, questions: Array<{ _id: string, text: string, helpText: string | null, type: string, isRequired: boolean, parentId: string | null, askWhen: Array<string>, options: Array<{ _id: string, label: string }> }> }> | null };

export type RequestCorrespondenceInformationMutationVariables = Exact<{
  conversationId: string;
  questionnaireIds: Array<string> | string;
  note?: string | null | undefined;
  version: number;
}>;


export type RequestCorrespondenceInformationMutation = { requestCorrespondenceInformation: boolean | null };

export type ProvideCorrespondenceInformationMutationVariables = Exact<{
  conversationId: string;
  requestId: string;
  questionnaires: Array<Types.CorrespondenceFilledQuestionnaireInput> | Types.CorrespondenceFilledQuestionnaireInput;
}>;


export type ProvideCorrespondenceInformationMutation = { provideCorrespondenceInformation: boolean | null };

export type DeclineCorrespondenceInformationRequestMutationVariables = Exact<{
  conversationId: string;
  requestId: string;
  note: string;
}>;


export type DeclineCorrespondenceInformationRequestMutation = { declineCorrespondenceInformationRequest: boolean | null };

export type CloseCorrespondenceConversationMutationVariables = Exact<{
  conversationId: string;
  note?: string | null | undefined;
  version: number;
}>;


export type CloseCorrespondenceConversationMutation = { closeCorrespondenceConversation: boolean | null };

export type CorrespondenceFilesQueryVariables = Exact<{
  conversationId: string;
}>;


export type CorrespondenceFilesQuery = { correspondenceFiles: Array<{ _id: string, fileName: string, size: number, createdAt: string }> | null };

export type CorrespondenceFileLinkQueryVariables = Exact<{
  _id: string;
  inline: boolean;
}>;


export type CorrespondenceFileLinkQuery = { correspondenceFileLink: string | null };

export type CreateCorrespondenceFileUploadMutationVariables = Exact<{
  conversationId: string;
  fileName: string;
  mimeType: string;
  size: number;
}>;


export type CreateCorrespondenceFileUploadMutation = { createCorrespondenceFileUpload: { uploadId: string, url: string, contentType: string } | null };

export type CompleteCorrespondenceFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type CompleteCorrespondenceFileUploadMutation = { completeCorrespondenceFileUpload: { _id: string } | null };

export type AbortCorrespondenceFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type AbortCorrespondenceFileUploadMutation = { abortCorrespondenceFileUpload: boolean | null };

export type DeleteCorrespondenceFileMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteCorrespondenceFileMutation = { deleteCorrespondenceFile: boolean | null };

export type ManagedCorrespondenceIssueCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type ManagedCorrespondenceIssueCategoriesQuery = { managedCorrespondenceIssueCategories: Array<{ _id: string, name: string, description: string | null, isActive: boolean, ownIssueProfileId: string | null, personWithIssueProfileId: string | null, personReportingProfileId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, questionnaires: Array<{ _id: string, name: string, isActive: boolean }> | null }> | null };

export type CreateCorrespondenceIssueCategoryMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
  isActive: boolean;
  questionnaireIds?: Array<string> | string | null | undefined;
  ownIssueProfileId?: string | null | undefined;
  personWithIssueProfileId?: string | null | undefined;
  personReportingProfileId?: string | null | undefined;
}>;


export type CreateCorrespondenceIssueCategoryMutation = { createCorrespondenceIssueCategory: { _id: string } | null };

export type UpdateCorrespondenceIssueCategoryMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
  isActive: boolean;
  questionnaireIds?: Array<string> | string | null | undefined;
  ownIssueProfileId?: string | null | undefined;
  personWithIssueProfileId?: string | null | undefined;
  personReportingProfileId?: string | null | undefined;
}>;


export type UpdateCorrespondenceIssueCategoryMutation = { updateCorrespondenceIssueCategory: { _id: string, name: string, description: string | null, isActive: boolean } | null };

export type RemoveCorrespondenceIssueCategoryMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCorrespondenceIssueCategoryMutation = { removeCorrespondenceIssueCategory: boolean | null };

export type LogCorrespondenceCallMutationVariables = Exact<{
  personWithIssueId: string;
  personReportingId: string;
  issueCategoryIds: Array<string> | string;
  questionnaires?: Array<Types.CorrespondenceFilledQuestionnaireInput> | Types.CorrespondenceFilledQuestionnaireInput | null | undefined;
  reporterQuestionnaires?: Array<Types.CorrespondenceFilledQuestionnaireInput> | Types.CorrespondenceFilledQuestionnaireInput | null | undefined;
  text?: string | null | undefined;
}>;


export type LogCorrespondenceCallMutation = { logCorrespondenceCall: { _id: string } | null };

export type AddCorrespondenceCallNoteMutationVariables = Exact<{
  conversationId: string;
  personReportingId: string;
  text: string;
}>;


export type AddCorrespondenceCallNoteMutation = { addCorrespondenceCallNote: boolean | null };

export type CreateCorrespondenceConversationFromLetterMutationVariables = Exact<{
  personId: string;
  issueCategoryIds?: Array<string> | string | null | undefined;
  text: string;
}>;


export type CreateCorrespondenceConversationFromLetterMutation = { createCorrespondenceConversationFromLetter: { _id: string } | null };

export type AddCorrespondenceLetterNoteMutationVariables = Exact<{
  conversationId: string;
  text: string;
}>;


export type AddCorrespondenceLetterNoteMutation = { addCorrespondenceLetterNote: boolean | null };

export type PagedCorrespondencePeopleQueryVariables = Exact<{
  searchText?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedCorrespondencePeopleQuery = { pagedCorrespondencePeople: { totalResults: number | null, data: Array<{ _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null, conversationCount: number }> | null } | null };

export type CorrespondencePersonByIdQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondencePersonByIdQuery = { correspondencePersonById: { _id: string, name: string, mobileNumber: string | null, landlineNumber: string | null, cnicNumber: string | null, city: string | null, country: string | null } | null };

export type AddCorrespondenceGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddCorrespondenceGroupMemberMutation = { addCorrespondenceGroupMember: boolean | null };

export type AddCorrespondencePermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type AddCorrespondencePermissionCommitteeMutation = { addCorrespondencePermissionCommittee: boolean | null };

export type AddCorrespondencePermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type AddCorrespondencePermissionGroupMutation = { addCorrespondencePermissionGroup: boolean | null };

export type AddCorrespondencePermissionUserMutationVariables = Exact<{
  permissionKey: string;
  karkunId: string;
}>;


export type AddCorrespondencePermissionUserMutation = { addCorrespondencePermissionUser: boolean | null };

export type CreateCorrespondenceUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateCorrespondenceUserGroupMutation = { createCorrespondenceUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeleteCorrespondenceUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteCorrespondenceUserGroupMutation = { deleteCorrespondenceUserGroup: boolean | null };

export type PagedCorrespondencePermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedCorrespondencePermissionKarkunsQuery = { pagedCorrespondencePermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type CorrespondencePermissionAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondencePermissionAssignmentsQuery = { correspondencePermissionAssignments: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string, name: string } | null> | null, committees: Array<{ committeeId: string, name: string, locationName: string | null } | null> | null } | null> | null } | null> | null };

export type RemoveCorrespondenceGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemoveCorrespondenceGroupMemberMutation = { removeCorrespondenceGroupMember: boolean | null };

export type RemoveCorrespondencePermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type RemoveCorrespondencePermissionCommitteeMutation = { removeCorrespondencePermissionCommittee: boolean | null };

export type RemoveCorrespondencePermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type RemoveCorrespondencePermissionGroupMutation = { removeCorrespondencePermissionGroup: boolean | null };

export type RemoveCorrespondencePermissionUserMutationVariables = Exact<{
  permissionKey: string;
  userId: string;
}>;


export type RemoveCorrespondencePermissionUserMutation = { removeCorrespondencePermissionUser: boolean | null };

export type UpdateCorrespondenceUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdateCorrespondenceUserGroupMutation = { updateCorrespondenceUserGroup: { _id: string, name: string, description: string | null } | null };

export type CorrespondenceUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceUserGroupsQuery = { correspondenceUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type CorrespondenceQuestionnairesQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceQuestionnairesQuery = { correspondenceQuestionnaires: Array<{ _id: string, type: string, name: string, description: string | null, isActive: boolean, hasDraftChanges: boolean, issueCategoryNames: Array<string> | null, activeQuestions: Array<{ _id: string }> }> | null };

export type CorrespondenceQuestionnaireByIdQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceQuestionnaireByIdQuery = { correspondenceQuestionnaireById: { _id: string, type: string, name: string, description: string | null, isActive: boolean, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type CorrespondenceQuestionnaireQuestionsQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceQuestionnaireQuestionsQuery = { correspondenceQuestionnaireById: { _id: string, draftRevision: number, activeQuestions: Array<{ _id: string, text: string, helpText: string | null, type: string, isRequired: boolean, parentId: string | null, askWhen: Array<string>, options: Array<{ _id: string, label: string }> }>, draftQuestions: Array<{ _id: string, text: string, helpText: string | null, type: string, isRequired: boolean, parentId: string | null, askWhen: Array<string>, options: Array<{ _id: string, label: string }> }> } | null };

export type CreateCorrespondenceQuestionnaireMutationVariables = Exact<{
  type: string;
  name: string;
  description?: string | null | undefined;
  isActive: boolean;
}>;


export type CreateCorrespondenceQuestionnaireMutation = { createCorrespondenceQuestionnaire: { _id: string } | null };

export type UpdateCorrespondenceQuestionnaireMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
  isActive: boolean;
}>;


export type UpdateCorrespondenceQuestionnaireMutation = { updateCorrespondenceQuestionnaire: { _id: string, name: string, description: string | null, isActive: boolean } | null };

export type RemoveCorrespondenceQuestionnaireMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCorrespondenceQuestionnaireMutation = { removeCorrespondenceQuestionnaire: boolean | null };

export type SaveCorrespondenceQuestionnaireDraftMutationVariables = Exact<{
  _id: string;
  questions: Array<Types.CorrespondenceQuestionInput> | Types.CorrespondenceQuestionInput;
  revision: number;
}>;


export type SaveCorrespondenceQuestionnaireDraftMutation = { saveCorrespondenceQuestionnaireDraft: { _id: string, draftRevision: number } | null };

export type ActivateCorrespondenceQuestionnaireDraftMutationVariables = Exact<{
  _id: string;
  revision: number;
}>;


export type ActivateCorrespondenceQuestionnaireDraftMutation = { activateCorrespondenceQuestionnaireDraft: { _id: string } | null };

export type CorrespondenceLibraryResponsesQueryVariables = Exact<{ [key: string]: never; }>;


export type CorrespondenceLibraryResponsesQuery = { correspondenceLibraryResponses: Array<{ _id: string, name: string, issueCategoryId: string | null, isActive: boolean, issueCategory: { _id: string, name: string } | null }> | null };

export type CorrespondenceLibraryResponseByIdQueryVariables = Exact<{
  _id: string;
}>;


export type CorrespondenceLibraryResponseByIdQuery = { correspondenceLibraryResponseById: { _id: string, name: string, issueCategoryId: string | null, isActive: boolean, text: string, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, issueCategory: { _id: string, name: string } | null } | null };

export type CreateCorrespondenceLibraryResponseMutationVariables = Exact<{
  name: string;
  text: string;
  issueCategoryId?: string | null | undefined;
  isActive: boolean;
}>;


export type CreateCorrespondenceLibraryResponseMutation = { createCorrespondenceLibraryResponse: { _id: string } | null };

export type UpdateCorrespondenceLibraryResponseMutationVariables = Exact<{
  _id: string;
  name: string;
  text: string;
  issueCategoryId?: string | null | undefined;
  isActive: boolean;
}>;


export type UpdateCorrespondenceLibraryResponseMutation = { updateCorrespondenceLibraryResponse: { _id: string, name: string, issueCategoryId: string | null, isActive: boolean, text: string, updatedAt: string | null, updatedBy: string | null, issueCategory: { _id: string, name: string } | null } | null };

export type RemoveCorrespondenceLibraryResponseMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCorrespondenceLibraryResponseMutation = { removeCorrespondenceLibraryResponse: boolean | null };

export type UpdateAttachmentMutationVariables = Exact<{
  _id: string;
  name?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type UpdateAttachmentMutation = { updateAttachment: { _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null };

export type ReferenceCommitteesByLocationQueryVariables = Exact<{
  locationId: string;
}>;


export type ReferenceCommitteesByLocationQuery = { referenceCommitteesByLocation: Array<{ _id: string, name: string, color: string | null, memberCount: number } | null> | null };

export type ReferenceOrgLocationsQueryVariables = Exact<{
  types?: Array<string> | string | null | undefined;
}>;


export type ReferenceOrgLocationsQuery = { referenceOrgLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null } | null> | null };

export type PickerPersonFieldsFragment = { _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null };

export type HrAiEmployeeCardQueryVariables = Exact<{
  _id: string;
}>;


export type HrAiEmployeeCardQuery = { hrEmployeeById: { _id: string | null, sharedData: { name: string | null, parentName: string | null, imageUrl: string | null } | null, employeeData: { employmentStatus: string | null, employmentStartDate: string | null, job: { _id: string | null, name: string | null } | null } | null } | null };

export type HrAiStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type HrAiStatusQuery = { hrAiStatus: { configured: boolean | null, queriesConfigured: boolean | null } | null };

export type HrAiConversationsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrAiConversationsQuery = { hrAiConversations: Array<{ _id: string | null, title: string | null, updatedAt: string | null } | null> | null };

export type HrAiConversationByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrAiConversationByIdQuery = { hrAiConversationById: { _id: string | null, title: string | null, messages: Array<{ role: string | null, content: string | null, createdAt: string | null, views: Array<{ type: string | null, resultId: string | null, personIds: Array<string | null> | null, title: string | null, columns: Array<{ field: string | null, label: string | null } | null> | null, stats: Array<{ field: string | null, label: string | null } | null> | null } | null> | null } | null> | null } | null };

export type DeleteHrAiConversationMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrAiConversationMutation = { deleteHrAiConversation: boolean | null };

export type HrAiQueryResultFieldsFragment = { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null };

export type HrAiQueryResultQueryVariables = Exact<{
  _id: string;
}>;


export type HrAiQueryResultQuery = { hrAiQueryResult: { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null } | null };

export type RerunHrAiQueryResultMutationVariables = Exact<{
  _id: string;
}>;


export type RerunHrAiQueryResultMutation = { rerunHrAiQueryResult: { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null } | null };

export type AppraisalTemplateFieldsFragment = { _id: string | null, name: string | null, type: string | null, ratingLabels: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, criteria: Array<{ _id: string | null, title: string | null, description: string | null, weight: number | null } | null> | null };

export type HrAppraisalSummaryFieldsFragment = { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type HrAppraisalFieldsFragment = { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type AllAppraisalTemplatesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllAppraisalTemplatesQuery = { allAppraisalTemplates: Array<{ _id: string | null, name: string | null, type: string | null, ratingLabels: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, criteria: Array<{ _id: string | null, title: string | null, description: string | null, weight: number | null } | null> | null } | null> | null };

export type CreateAppraisalTemplateMutationVariables = Exact<{
  name: string;
  type: string;
  ratingLabels?: Array<string | null | undefined> | string | null | undefined;
  criteria: Array<Types.AppraisalCriterionInput | null | undefined> | Types.AppraisalCriterionInput;
  isActive: boolean;
}>;


export type CreateAppraisalTemplateMutation = { createAppraisalTemplate: { _id: string | null, name: string | null, type: string | null, ratingLabels: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, criteria: Array<{ _id: string | null, title: string | null, description: string | null, weight: number | null } | null> | null } | null };

export type UpdateAppraisalTemplateMutationVariables = Exact<{
  _id: string;
  name: string;
  type: string;
  ratingLabels?: Array<string | null | undefined> | string | null | undefined;
  criteria: Array<Types.AppraisalCriterionInput | null | undefined> | Types.AppraisalCriterionInput;
  isActive: boolean;
}>;


export type UpdateAppraisalTemplateMutation = { updateAppraisalTemplate: { _id: string | null, name: string | null, type: string | null, ratingLabels: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, criteria: Array<{ _id: string | null, title: string | null, description: string | null, weight: number | null } | null> | null } | null };

export type RemoveAppraisalTemplateMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveAppraisalTemplateMutation = { removeAppraisalTemplate: number | null };

export type PagedAppraisalsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  type?: string | null | undefined;
  personId?: string | null | undefined;
  jobId?: string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedAppraisalsQuery = { pagedAppraisals: { totalResults: number | null, data: Array<{ _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type AppraisalByIdQueryVariables = Exact<{
  _id: string;
}>;


export type AppraisalByIdQuery = { appraisalById: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type AppraisalsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type AppraisalsByPersonIdQuery = { appraisalsByPersonId: Array<{ _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type CreateAppraisalMutationVariables = Exact<{
  personId: string;
  templateId: string;
  periodFrom: string;
  periodTo: string;
  reviewerPersonId?: string | null | undefined;
}>;


export type CreateAppraisalMutation = { createAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type UpdateAppraisalMutationVariables = Exact<{
  _id: string;
  version: number;
  periodFrom: string;
  periodTo: string;
  reviewerPersonId?: string | null | undefined;
  ratings?: Array<Types.AppraisalRatingInput | null | undefined> | Types.AppraisalRatingInput | null | undefined;
  strengths?: string | null | undefined;
  improvements?: string | null | undefined;
  recommendedCourseIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type UpdateAppraisalMutation = { updateAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type SubmitAppraisalMutationVariables = Exact<{
  _id: string;
}>;


export type SubmitAppraisalMutation = { submitAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type ReturnAppraisalMutationVariables = Exact<{
  _id: string;
  returnReason: string;
}>;


export type ReturnAppraisalMutation = { returnAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type ReviewAppraisalMutationVariables = Exact<{
  _id: string;
  reviewerComments?: string | null | undefined;
}>;


export type ReviewAppraisalMutation = { reviewAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type RecordAppraisalAcknowledgementMutationVariables = Exact<{
  _id: string;
  acknowledgedOn?: string | null | undefined;
  employeeComments?: string | null | undefined;
}>;


export type RecordAppraisalAcknowledgementMutation = { recordAppraisalAcknowledgement: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CloseAppraisalMutationVariables = Exact<{
  _id: string;
}>;


export type CloseAppraisalMutation = { closeAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CancelAppraisalMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelAppraisalMutation = { cancelAppraisal: { ratingLabels: Array<string | null> | null, strengths: string | null, improvements: string | null, recommendedCourseIds: Array<string | null> | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, reviewedAt: string | null, reviewedBy: string | null, reviewerComments: string | null, acknowledgedAt: string | null, ackMethod: string | null, ackRecordedBy: string | null, employeeComments: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, type: string | null, periodFrom: string | null, periodTo: string | null, reviewerPersonId: string | null, overallRating: number | null, status: string | null, version: number | null, ratings: Array<{ criterionId: string | null, title: string | null, description: string | null, weight: number | null, rating: number | null, comments: string | null } | null> | null, recommendedCourses: Array<{ _id: string | null, title: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, reviewer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type PagedAppraisalEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedAppraisalEmployeesQuery = { pagedAppraisalEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedAppraisalReviewersQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedAppraisalReviewersQuery = { pagedAppraisalReviewers: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type EmployeeAttendanceSheetQueryVariables = Exact<{
  month: string;
  jobId?: string | null | undefined;
}>;


export type EmployeeAttendanceSheetQuery = { employeeAttendanceSheet: Array<{ _id: string | null, month: string | null, employeeId: string | null, name: string | null, cnicNumber: string | null, contactNumber: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, jobId: string | null, jobName: string | null, daysOnRoster: number | null, presentCount: number | null, lateCount: number | null, absentCount: number | null, unmarkedCount: number | null, leaveDays: number | null, percentage: number | null } | null> | null };

export type PagedHrEmployeesAuditLogsQueryVariables = Exact<{
  filter?: Types.AuditLogFilter | null | undefined;
}>;


export type PagedHrEmployeesAuditLogsQuery = { pagedHrEmployeesAuditLogs: { totalResults: number | null, data: Array<{ _id: string | null, entityId: string | null, entityType: string | null, operationType: string | null, auditValues: Array<string | null> | null, operationTime: string | null, operationBy: string | null, operationByName: string | null, operationByImageUrl: string | null, operationByImageThumbnailUrl: string | null } | null> | null } | null };

export type AuditChecklistFieldsFragment = { _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null };

export type HrAuditSummaryFieldsFragment = { _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null };

export type HrAuditFieldsFragment = { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null };

export type AllAuditChecklistsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllAuditChecklistsQuery = { allAuditChecklists: Array<{ _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null } | null> | null };

export type CreateAuditChecklistMutationVariables = Exact<{
  name: string;
  items: Array<Types.AuditChecklistItemInput | null | undefined> | Types.AuditChecklistItemInput;
  isActive: boolean;
}>;


export type CreateAuditChecklistMutation = { createAuditChecklist: { _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null } | null };

export type UpdateAuditChecklistMutationVariables = Exact<{
  _id: string;
  name: string;
  items: Array<Types.AuditChecklistItemInput | null | undefined> | Types.AuditChecklistItemInput;
  isActive: boolean;
}>;


export type UpdateAuditChecklistMutation = { updateAuditChecklist: { _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null } | null };

export type RemoveAuditChecklistMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveAuditChecklistMutation = { removeAuditChecklist: number | null };

export type PagedHrAuditsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  checklistId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrAuditsQuery = { pagedHrAudits: { totalResults: number | null, data: Array<{ _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null } | null };

export type HrAuditByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrAuditByIdQuery = { hrAuditById: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type CreateHrAuditMutationVariables = Exact<{
  checklistId: string;
  title: string;
  auditDate: string;
  auditorPersonId?: string | null | undefined;
  jobIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type CreateHrAuditMutation = { createHrAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type UpdateHrAuditMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  auditDate: string;
  auditorPersonId?: string | null | undefined;
  jobIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type UpdateHrAuditMutation = { updateHrAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type StartHrAuditMutationVariables = Exact<{
  _id: string;
}>;


export type StartHrAuditMutation = { startHrAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type RecordAuditFindingMutationVariables = Exact<{
  auditId: string;
  findingId: string;
  result?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type RecordAuditFindingMutation = { recordAuditFinding: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type RunAuditAutoChecksMutationVariables = Exact<{
  _id: string;
}>;


export type RunAuditAutoChecksMutation = { runAuditAutoChecks: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type RaiseNcrFromAuditFindingMutationVariables = Exact<{
  auditId: string;
  findingId: string;
  severity: string;
  description?: string | null | undefined;
}>;


export type RaiseNcrFromAuditFindingMutation = { raiseNcrFromAuditFinding: { _id: string | null, ncrNo: string | null } | null };

export type CompleteHrAuditMutationVariables = Exact<{
  _id: string;
}>;


export type CompleteHrAuditMutation = { completeHrAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type CancelHrAuditMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelHrAuditMutation = { cancelHrAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, jobIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type PagedHrAuditorsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrAuditorsQuery = { pagedHrAuditors: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AllBenefitTypesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllBenefitTypesQuery = { allBenefitTypes: Array<{ _id: string | null, name: string | null, payment: string | null, isActive: boolean | null, usedCount: number | null } | null> | null };

export type CreateBenefitTypeMutationVariables = Exact<{
  name: string;
  payment: string;
  isActive: boolean;
}>;


export type CreateBenefitTypeMutation = { createBenefitType: { _id: string | null } | null };

export type UpdateBenefitTypeMutationVariables = Exact<{
  _id: string;
  name: string;
  payment: string;
  isActive: boolean;
}>;


export type UpdateBenefitTypeMutation = { updateBenefitType: { _id: string | null } | null };

export type RemoveBenefitTypeMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveBenefitTypeMutation = { removeBenefitType: number | null };

export type AllBonusTypesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllBonusTypesQuery = { allBonusTypes: Array<{ _id: string | null, name: string | null, defaultBasis: string | null, defaultValue: number | null, isActive: boolean | null, usedCount: number | null } | null> | null };

export type CreateBonusTypeMutationVariables = Exact<{
  name: string;
  defaultBasis: string;
  defaultValue: number;
  isActive: boolean;
}>;


export type CreateBonusTypeMutation = { createBonusType: { _id: string | null } | null };

export type UpdateBonusTypeMutationVariables = Exact<{
  _id: string;
  name: string;
  defaultBasis: string;
  defaultValue: number;
  isActive: boolean;
}>;


export type UpdateBonusTypeMutation = { updateBonusType: { _id: string | null } | null };

export type RemoveBonusTypeMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveBonusTypeMutation = { removeBonusType: number | null };

export type BonusRunFieldsFragment = { _id: string | null, name: string | null, bonusTypeId: string | null, month: string | null, basis: string | null, value: number | null, paymentMode: string | null, salaryMonth: string | null, remarks: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, paidOn: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, employees: number | null, total: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, bonusType: { _id: string | null, name: string | null } | null };

export type PagedBonusRunsQueryVariables = Exact<{
  bonusTypeId?: string | null | undefined;
  year?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedBonusRunsQuery = { pagedBonusRuns: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, bonusTypeId: string | null, month: string | null, basis: string | null, value: number | null, paymentMode: string | null, salaryMonth: string | null, remarks: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, paidOn: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, employees: number | null, total: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, bonusType: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type BonusRunByIdQueryVariables = Exact<{
  _id: string;
}>;


export type BonusRunByIdQuery = { bonusRunById: { _id: string | null, name: string | null, bonusTypeId: string | null, month: string | null, basis: string | null, value: number | null, paymentMode: string | null, salaryMonth: string | null, remarks: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, paidOn: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, employees: number | null, total: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, lines: Array<{ _id: string | null, personId: string | null, amount: number | null, basisSalary: number | null, remarks: string | null, salaryId: string | null, paidOn: string | null, person: { _id: string | null, sharedData: { name: string | null, parentName: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, cnicNumber: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null> | null, bonusType: { _id: string | null, name: string | null } | null } | null };

export type BonusLinesByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type BonusLinesByPersonIdQuery = { bonusLinesByPersonId: Array<{ _id: string | null, amount: number | null, remarks: string | null, salaryId: string | null, paidOn: string | null, run: { _id: string | null, name: string | null, month: string | null, paymentMode: string | null, salaryMonth: string | null, status: string | null } | null } | null> | null };

export type CreateBonusRunMutationVariables = Exact<{
  name: string;
  bonusTypeId: string;
  month: string;
  paymentMode: string;
  salaryMonth?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type CreateBonusRunMutation = { createBonusRun: { _id: string | null } | null };

export type UpdateBonusRunMutationVariables = Exact<{
  _id: string;
  version: number;
  name: string;
  paymentMode: string;
  salaryMonth?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type UpdateBonusRunMutation = { updateBonusRun: { _id: string | null } | null };

export type RegenerateBonusRunMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type RegenerateBonusRunMutation = { regenerateBonusRun: { _id: string | null } | null };

export type AddBonusLineMutationVariables = Exact<{
  runId: string;
  personId: string;
  amount?: number | null | undefined;
  remarks?: string | null | undefined;
}>;


export type AddBonusLineMutation = { addBonusLine: { _id: string | null } | null };

export type UpdateBonusLineMutationVariables = Exact<{
  _id: string;
  amount: number;
  remarks?: string | null | undefined;
}>;


export type UpdateBonusLineMutation = { updateBonusLine: { _id: string | null } | null };

export type RemoveBonusLineMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveBonusLineMutation = { removeBonusLine: boolean | null };

export type SubmitBonusRunMutationVariables = Exact<{
  _id: string;
}>;


export type SubmitBonusRunMutation = { submitBonusRun: { _id: string | null } | null };

export type WithdrawBonusRunMutationVariables = Exact<{
  _id: string;
}>;


export type WithdrawBonusRunMutation = { withdrawBonusRun: { _id: string | null } | null };

export type ReturnBonusRunMutationVariables = Exact<{
  _id: string;
  returnReason: string;
}>;


export type ReturnBonusRunMutation = { returnBonusRun: { _id: string | null } | null };

export type ApproveBonusRunMutationVariables = Exact<{
  _id: string;
}>;


export type ApproveBonusRunMutation = { approveBonusRun: { _id: string | null } | null };

export type MarkBonusRunPaidMutationVariables = Exact<{
  _id: string;
  paidOn?: string | null | undefined;
}>;


export type MarkBonusRunPaidMutation = { markBonusRunPaid: { _id: string | null } | null };

export type PayBonusLineSeparatelyMutationVariables = Exact<{
  _id: string;
  paidOn?: string | null | undefined;
}>;


export type PayBonusLineSeparatelyMutation = { payBonusLineSeparately: { _id: string | null } | null };

export type CancelBonusRunMutationVariables = Exact<{
  _id: string;
}>;


export type CancelBonusRunMutation = { cancelBonusRun: { _id: string | null } | null };

export type PagedHrBonusEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrBonusEmployeesQuery = { pagedHrBonusEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AllJobsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllJobsQuery = { allJobs: Array<{ _id: string | null, name: string | null, urduName: string | null, description: string | null, startTime: string | null, endTime: string | null, usedCount: number | null, responsibilities: string | null, requirements: Array<{ competencyId: string | null, requiredLevel: number | null, isMandatory: boolean | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null> | null };

export type HrFilesQueryVariables = Exact<{
  ownerType: string;
  ownerId: string;
}>;


export type HrFilesQuery = { hrFiles: Array<{ _id: string | null, ownerType: string | null, ownerId: string | null, name: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdBy: string | null } | null> | null };

export type HrFileDownloadQueryVariables = Exact<{
  _id: string;
  inline?: boolean | null | undefined;
}>;


export type HrFileDownloadQuery = { hrFileDownload: { url: string | null, fileName: string | null, mimeType: string | null } | null };

export type CreateHrFileUploadMutationVariables = Exact<{
  ownerType: string;
  ownerId: string;
  fileName: string;
  mimeType: string;
  size: number;
  name?: string | null | undefined;
}>;


export type CreateHrFileUploadMutation = { createHrFileUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type CompleteHrFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type CompleteHrFileUploadMutation = { completeHrFileUpload: { _id: string | null } | null };

export type AbortHrFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type AbortHrFileUploadMutation = { abortHrFileUpload: boolean | null };

export type DeleteHrFileMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrFileMutation = { deleteHrFile: boolean | null };

export type AllCompetenciesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllCompetenciesQuery = { allCompetencies: Array<{ _id: string | null, name: string | null, category: string | null, description: string | null, validityMonths: number | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null> | null };

export type CreateCompetencyMutationVariables = Exact<{
  name: string;
  category: string;
  description?: string | null | undefined;
  validityMonths?: number | null | undefined;
  isActive: boolean;
}>;


export type CreateCompetencyMutation = { createCompetency: { _id: string | null } | null };

export type UpdateCompetencyMutationVariables = Exact<{
  _id: string;
  name: string;
  category: string;
  description?: string | null | undefined;
  validityMonths?: number | null | undefined;
  isActive: boolean;
}>;


export type UpdateCompetencyMutation = { updateCompetency: { _id: string | null } | null };

export type RemoveCompetencyMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCompetencyMutation = { removeCompetency: number | null };

export type SetJobRequirementsMutationVariables = Exact<{
  jobId: string;
  requirements: Array<Types.JobRequirementInput | null | undefined> | Types.JobRequirementInput;
  responsibilities?: string | null | undefined;
}>;


export type SetJobRequirementsMutation = { setJobRequirements: { _id: string | null } | null };

export type HrQmsSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrQmsSettingsQuery = { hrQmsSettings: { expiryWarningDays: number | null, trainingEffectivenessDays: number | null } | null };

export type UpdateHrQmsSettingsMutationVariables = Exact<{
  expiryWarningDays: number;
  trainingEffectivenessDays: number;
}>;


export type UpdateHrQmsSettingsMutation = { updateHrQmsSettings: { expiryWarningDays: number | null, trainingEffectivenessDays: number | null } | null };

export type EmployeeCompetencesByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type EmployeeCompetencesByPersonIdQuery = { employeeCompetencesByPersonId: Array<{ _id: string | null, personId: string | null, competencyId: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, source: string | null, trainingSessionId: string | null, remarks: string | null, verifiedAt: string | null, verifiedBy: string | null, isCurrent: boolean | null, status: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competency: { _id: string | null, name: string | null, category: string | null, validityMonths: number | null } | null } | null> | null };

export type CompetenceGapsQueryVariables = Exact<{
  personId: string;
}>;


export type CompetenceGapsQuery = { competenceGaps: Array<{ competencyId: string | null, isRequired: boolean | null, requiredLevel: number | null, isMandatory: boolean | null, recordId: string | null, level: number | null, expiresOn: string | null, status: string | null, competency: { _id: string | null, name: string | null, category: string | null } | null } | null> | null };

export type EmployeeCompetenceRecordFieldsFragment = { _id: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, remarks: string | null, isCurrent: boolean | null };

export type RecordCompetenceMutationVariables = Exact<{
  personId: string;
  competencyId: string;
  level: number;
  achievedOn: string;
  expiresOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type RecordCompetenceMutation = { recordCompetence: { _id: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, remarks: string | null, isCurrent: boolean | null } | null };

export type UpdateCompetenceMutationVariables = Exact<{
  _id: string;
  level: number;
  achievedOn: string;
  expiresOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type UpdateCompetenceMutation = { updateCompetence: { _id: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, remarks: string | null, isCurrent: boolean | null } | null };

export type VerifyCompetenceMutationVariables = Exact<{
  _id: string;
}>;


export type VerifyCompetenceMutation = { verifyCompetence: { _id: string | null, verifiedAt: string | null, verifiedBy: string | null } | null };

export type RemoveCompetenceMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveCompetenceMutation = { removeCompetence: boolean | null };

export type SkillsMatrixQueryVariables = Exact<{
  jobIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type SkillsMatrixQuery = { skillsMatrix: { competencies: Array<{ _id: string | null, name: string | null, category: string | null } | null> | null, rows: Array<{ personId: string | null, jobId: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null, cells: Array<{ competencyId: string | null, isRequired: boolean | null, requiredLevel: number | null, isMandatory: boolean | null, level: number | null, expiresOn: string | null, status: string | null } | null> | null } | null> | null } | null };

export type PagedExpiringCompetencesQueryVariables = Exact<{
  withinDays?: number | null | undefined;
  jobId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedExpiringCompetencesQuery = { pagedExpiringCompetences: { totalResults: number | null, data: Array<{ _id: string | null, personId: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, status: string | null, competency: { _id: string | null, name: string | null, category: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null } | null };

export type DisciplinaryActionFieldsFragment = { _id: string | null, personId: string | null, type: string | null, issuedOn: string | null, reason: string | null, outcome: string | null, ncrId: string | null, status: string | null, closedOn: string | null, closedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, ncr: { _id: string | null, ncrNo: string | null, title: string | null } | null };

export type DisciplinaryActionsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type DisciplinaryActionsByPersonIdQuery = { disciplinaryActionsByPersonId: Array<{ _id: string | null, personId: string | null, type: string | null, issuedOn: string | null, reason: string | null, outcome: string | null, ncrId: string | null, status: string | null, closedOn: string | null, closedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, ncr: { _id: string | null, ncrNo: string | null, title: string | null } | null } | null> | null };

export type CreateDisciplinaryActionMutationVariables = Exact<{
  personId: string;
  type: string;
  issuedOn?: string | null | undefined;
  reason: string;
  ncrId?: string | null | undefined;
}>;


export type CreateDisciplinaryActionMutation = { createDisciplinaryAction: { _id: string | null, personId: string | null, type: string | null, issuedOn: string | null, reason: string | null, outcome: string | null, ncrId: string | null, status: string | null, closedOn: string | null, closedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, ncr: { _id: string | null, ncrNo: string | null, title: string | null } | null } | null };

export type UpdateDisciplinaryActionMutationVariables = Exact<{
  _id: string;
  type: string;
  issuedOn?: string | null | undefined;
  reason: string;
  ncrId?: string | null | undefined;
}>;


export type UpdateDisciplinaryActionMutation = { updateDisciplinaryAction: { _id: string | null, personId: string | null, type: string | null, issuedOn: string | null, reason: string | null, outcome: string | null, ncrId: string | null, status: string | null, closedOn: string | null, closedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, ncr: { _id: string | null, ncrNo: string | null, title: string | null } | null } | null };

export type CloseDisciplinaryActionMutationVariables = Exact<{
  _id: string;
  outcome: string;
  closedOn?: string | null | undefined;
}>;


export type CloseDisciplinaryActionMutation = { closeDisciplinaryAction: { _id: string | null, personId: string | null, type: string | null, issuedOn: string | null, reason: string | null, outcome: string | null, ncrId: string | null, status: string | null, closedOn: string | null, closedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, ncr: { _id: string | null, ncrNo: string | null, title: string | null } | null } | null };

export type RemoveDisciplinaryActionMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveDisciplinaryActionMutation = { removeDisciplinaryAction: number | null };

export type HrDocumentRevisionFieldsFragment = { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null };

export type HrDocumentSummaryFieldsFragment = { _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, ownerPersonId: string | null, reviewIntervalMonths: number | null, currentRevisionId: string | null, effectiveDate: string | null, reviewDueDate: string | null, lastReviewedAt: string | null, status: string | null, version: number | null, isReviewDue: boolean | null, audienceCount: number | null, acknowledgedCount: number | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null, currentRevision: { _id: string | null, revisionNo: number | null, hasContent: boolean | null } | null };

export type PagedHrDocumentsQueryVariables = Exact<{
  text?: string | null | undefined;
  category?: string | null | undefined;
  status?: string | null | undefined;
  reviewDue?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrDocumentsQuery = { pagedHrDocuments: { totalResults: number | null, data: Array<{ _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, ownerPersonId: string | null, reviewIntervalMonths: number | null, currentRevisionId: string | null, effectiveDate: string | null, reviewDueDate: string | null, lastReviewedAt: string | null, status: string | null, version: number | null, isReviewDue: boolean | null, audienceCount: number | null, acknowledgedCount: number | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null, currentRevision: { _id: string | null, revisionNo: number | null, hasContent: boolean | null } | null } | null> | null } | null };

export type AllHrDocumentsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrDocumentsQuery = { allHrDocuments: Array<{ _id: string | null, documentNo: string | null, title: string | null } | null> | null };

export type HrDocumentByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrDocumentByIdQuery = { hrDocumentById: { lastReviewedBy: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, ownerPersonId: string | null, reviewIntervalMonths: number | null, currentRevisionId: string | null, effectiveDate: string | null, reviewDueDate: string | null, lastReviewedAt: string | null, status: string | null, version: number | null, isReviewDue: boolean | null, audienceCount: number | null, acknowledgedCount: number | null, revisions: Array<{ _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null> | null, assignedJobs: Array<{ _id: string | null, name: string | null } | null> | null, assignedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null, currentRevision: { _id: string | null, revisionNo: number | null, hasContent: boolean | null } | null } | null };

export type HrDocumentAcknowledgementStatusQueryVariables = Exact<{
  documentId: string;
}>;


export type HrDocumentAcknowledgementStatusQuery = { hrDocumentAcknowledgementStatus: Array<{ personId: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, acknowledgement: { _id: string | null, acknowledgedAt: string | null, method: string | null } | null } | null> | null };

export type HrDocumentsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type HrDocumentsByPersonIdQuery = { hrDocumentsByPersonId: Array<{ documentId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null, category: string | null, effectiveDate: string | null, currentRevision: { _id: string | null, revisionNo: number | null } | null } | null, acknowledgement: { _id: string | null, acknowledgedAt: string | null } | null } | null> | null };

export type CreateHrDocumentMutationVariables = Exact<{
  documentNo: string;
  title: string;
  category: string;
  description?: string | null | undefined;
  ownerPersonId?: string | null | undefined;
  reviewIntervalMonths: number;
}>;


export type CreateHrDocumentMutation = { createHrDocument: { _id: string | null } | null };

export type UpdateHrDocumentMutationVariables = Exact<{
  _id: string;
  version: number;
  documentNo: string;
  title: string;
  category: string;
  description?: string | null | undefined;
  ownerPersonId?: string | null | undefined;
  reviewIntervalMonths: number;
}>;


export type UpdateHrDocumentMutation = { updateHrDocument: { _id: string | null } | null };

export type MarkHrDocumentObsoleteMutationVariables = Exact<{
  _id: string;
}>;


export type MarkHrDocumentObsoleteMutation = { markHrDocumentObsolete: { _id: string | null } | null };

export type ReactivateHrDocumentMutationVariables = Exact<{
  _id: string;
}>;


export type ReactivateHrDocumentMutation = { reactivateHrDocument: { _id: string | null } | null };

export type RecordHrDocumentReviewMutationVariables = Exact<{
  _id: string;
  reviewedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type RecordHrDocumentReviewMutation = { recordHrDocumentReview: { _id: string | null } | null };

export type CreateHrDocumentRevisionMutationVariables = Exact<{
  documentId: string;
  changeSummary?: string | null | undefined;
}>;


export type CreateHrDocumentRevisionMutation = { createHrDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateHrDocumentRevisionMutationVariables = Exact<{
  _id: string;
  changeSummary?: string | null | undefined;
}>;


export type UpdateHrDocumentRevisionMutation = { updateHrDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SubmitHrDocumentRevisionMutationVariables = Exact<{
  _id: string;
  changeSummary?: string | null | undefined;
}>;


export type SubmitHrDocumentRevisionMutation = { submitHrDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type WithdrawHrDocumentRevisionMutationVariables = Exact<{
  _id: string;
}>;


export type WithdrawHrDocumentRevisionMutation = { withdrawHrDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ReturnHrDocumentRevisionMutationVariables = Exact<{
  _id: string;
  returnReason: string;
}>;


export type ReturnHrDocumentRevisionMutation = { returnHrDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ApproveHrDocumentRevisionMutationVariables = Exact<{
  _id: string;
  effectiveDate?: string | null | undefined;
}>;


export type ApproveHrDocumentRevisionMutation = { approveHrDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SetHrDocumentAssignmentsMutationVariables = Exact<{
  documentId: string;
  jobIds: Array<string | null | undefined> | string;
  personIds: Array<string | null | undefined> | string;
}>;


export type SetHrDocumentAssignmentsMutation = { setHrDocumentAssignments: { _id: string | null } | null };

export type RecordHrDocumentAcknowledgementsMutationVariables = Exact<{
  documentId: string;
  personIds: Array<string | null | undefined> | string;
  acknowledgedOn?: string | null | undefined;
}>;


export type RecordHrDocumentAcknowledgementsMutation = { recordHrDocumentAcknowledgements: number | null };

export type RemoveHrDocumentAcknowledgementMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrDocumentAcknowledgementMutation = { removeHrDocumentAcknowledgement: number | null };

export type PagedHrDocumentEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrDocumentEmployeesQuery = { pagedHrDocumentEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedHrDocumentOwnersQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrDocumentOwnersQuery = { pagedHrDocumentOwners: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type HrDocumentRevisionContentQueryVariables = Exact<{
  _id: string;
}>;


export type HrDocumentRevisionContentQuery = { hrDocumentRevisionById: { englishContent: string | null, urduContent: string | null, englishUpdatedAt: string | null, urduUpdatedAt: string | null, _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null, category: string | null, status: string | null, currentRevisionId: string | null } | null } | null };

export type SaveHrDocumentRevisionContentMutationVariables = Exact<{
  _id: string;
  version: number;
  englishContent?: string | null | undefined;
  urduContent?: string | null | undefined;
  inSync?: boolean | null | undefined;
}>;


export type SaveHrDocumentRevisionContentMutation = { saveHrDocumentRevisionContent: { englishContent: string | null, urduContent: string | null, englishUpdatedAt: string | null, urduUpdatedAt: string | null, _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ReviewHrDocumentContentMutationVariables = Exact<{
  documentId: string;
  content: string;
  language?: string | null | undefined;
}>;


export type ReviewHrDocumentContentMutation = { reviewHrDocumentContent: { review: string | null, warning: string | null } | null };

export type AddHrEmployeeAttachmentMutationVariables = Exact<{
  _id: string;
  attachmentId: string;
}>;


export type AddHrEmployeeAttachmentMutation = { addHrEmployeeAttachment: { _id: string | null, karkunData: { attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null } | null };

export type HireEmployeeMutationVariables = Exact<{
  personId: string;
  jobId: string;
  startDate: string;
  onProbation: boolean;
  probationEndDate?: string | null | undefined;
  salary: number;
  benefits?: Array<Types.BenefitLineInput | null | undefined> | Types.BenefitLineInput | null | undefined;
  remarks?: string | null | undefined;
}>;


export type HireEmployeeMutation = { hireEmployee: { _id: string | null } | null };

export type RejoinEmployeeMutationVariables = Exact<{
  personId: string;
  jobId: string;
  startDate: string;
  onProbation: boolean;
  probationEndDate?: string | null | undefined;
  salary: number;
  benefits?: Array<Types.BenefitLineInput | null | undefined> | Types.BenefitLineInput | null | undefined;
  remarks?: string | null | undefined;
}>;


export type RejoinEmployeeMutation = { rejoinEmployee: { _id: string | null } | null };

export type ConfirmEmployeeMutationVariables = Exact<{
  personId: string;
  confirmationDate: string;
  remarks?: string | null | undefined;
}>;


export type ConfirmEmployeeMutation = { confirmEmployee: { _id: string | null } | null };

export type ChangeEmployeeJobMutationVariables = Exact<{
  personId: string;
  jobId: string;
  effectiveDate: string;
  remarks?: string | null | undefined;
}>;


export type ChangeEmployeeJobMutation = { changeEmployeeJob: { _id: string | null } | null };

export type ExitEmployeeMutationVariables = Exact<{
  personId: string;
  endDate: string;
  exitReason: string;
  remarks?: string | null | undefined;
}>;


export type ExitEmployeeMutation = { exitEmployee: { _id: string | null } | null };

export type ChangeEmployeePayMutationVariables = Exact<{
  personId: string;
  salary: number;
  benefits?: Array<Types.BenefitLineInput | null | undefined> | Types.BenefitLineInput | null | undefined;
  effectiveMonth: string;
  remarks?: string | null | undefined;
}>;


export type ChangeEmployeePayMutation = { changeEmployeePay: { skippedApprovedMonths: Array<string | null> | null, employee: { _id: string | null } | null } | null };

export type EmploymentEventsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type EmploymentEventsByPersonIdQuery = { employmentEventsByPersonId: Array<{ _id: string | null, eventType: string | null, effectiveDate: string | null, exitReason: string | null, details: unknown, remarks: string | null, createdAt: string | null, createdBy: string | null } | null> | null };

export type HrEmployeeExitInfoQueryVariables = Exact<{
  personId: string;
}>;


export type HrEmployeeExitInfoQuery = { hrEmployeeExitInfo: { personId: string | null, loanOutstanding: number | null } | null };

export type HrEmployeeConfirmationInfoQueryVariables = Exact<{
  personId: string;
}>;


export type HrEmployeeConfirmationInfoQuery = { hrEmployeeConfirmationInfo: { personId: string | null, openInductionItems: number | null, probationAppraisal: { periodFrom: string | null, periodTo: string | null, status: string | null, overallRating: number | null, ratingLabel: string | null } | null } | null };

export type HrEmployeeByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrEmployeeByIdQuery = { hrEmployeeById: { _id: string | null, isEmployee: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, imageUrl: string | null, contactNumber1: string | null, contactNumber2: string | null, emailAddress: string | null, currentAddress: string | null, permanentAddress: string | null, bloodGroup: string | null, educationalQualification: string | null, meansOfEarning: string | null, ehadDate: string | null, birthDate: string | null, deathDate: string | null, referenceName: string | null } | null, karkunData: { cityLocationId: string | null, mehfilLocationId: string | null, ehadKarkun: boolean | null, ehadPermissionDate: string | null, lastTarteebDate: string | null, mehfilRaabta: string | null, msRaabta: string | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null, employeeData: { jobId: string | null, workingDays: Array<string | null> | null, reportsToPersonId: string | null, employmentStatus: string | null, employmentStartDate: string | null, employmentEndDate: string | null, probationEndDate: string | null, confirmationDate: string | null, bankAccountDetails: string | null, salary: number | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null, job: { _id: string | null, name: string | null } | null, reportsTo: { _id: string | null, sharedData: { name: string | null, contactNumber1: string | null, contactNumber2: string | null } | null } | null } | null } | null };

export type HrEmployeesByIdQueryVariables = Exact<{
  _ids: string;
}>;


export type HrEmployeesByIdQuery = { hrEmployeesById: Array<{ _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, imageUrl: string | null, contactNumber1: string | null, contactNumber2: string | null, imageThumbnailUrl: string | null } | null, employeeData: { employmentStatus: string | null, employmentStartDate: string | null, probationEndDate: string | null, job: { _id: string | null, name: string | null } | null } | null } | null> | null };

export type PagedHrEmployeeCandidateKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrEmployeeCandidateKarkunsQuery = { pagedHrEmployeeCandidateKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedHrEmployeesQueryVariables = Exact<{
  filter?: Types.HrEmployeeFilter | null | undefined;
}>;


export type PagedHrEmployeesQuery = { pagedHrEmployees: { totalResults: number | null, data: Array<{ _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { lastTarteebDate: string | null } | null, employeeData: { jobId: string | null, employmentStatus: string | null, employmentStartDate: string | null, employmentEndDate: string | null, probationEndDate: string | null, job: { _id: string | null, name: string | null } | null, reportsTo: { _id: string | null, sharedData: { name: string | null } | null } | null } | null } | null> | null } | null };

export type PagedHrReportsToKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrReportsToKarkunsQuery = { pagedHrReportsToKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedSalariesByKarkunQueryVariables = Exact<{
  queryString?: string | null | undefined;
}>;


export type PagedSalariesByKarkunQuery = { pagedSalariesByKarkun: { totalResults: number | null, salaries: Array<{ _id: string | null, month: string | null, salary: number | null, openingLoan: number | null, loanDeduction: number | null, newLoan: number | null, closingLoan: number | null, otherDeduction: number | null, arrears: number | null, netPayment: number | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null } | null> | null } | null };

export type RemoveHrEmployeeAttachmentMutationVariables = Exact<{
  _id: string;
  attachmentId: string;
}>;


export type RemoveHrEmployeeAttachmentMutation = { removeHrEmployeeAttachment: { _id: string | null, karkunData: { attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null } | null };

export type SetHrEmployeeEmploymentInfoMutationVariables = Exact<{
  _id: string;
  employmentStartDate?: string | null | undefined;
  employmentEndDate?: string | null | undefined;
  probationEndDate?: string | null | undefined;
  confirmationDate?: string | null | undefined;
  bankAccountDetails?: string | null | undefined;
  workingDays?: Array<string | null | undefined> | string | null | undefined;
  reportsToPersonId?: string | null | undefined;
}>;


export type SetHrEmployeeEmploymentInfoMutation = { setHrEmployeeEmploymentInfo: { _id: string | null } | null };

export type SetHrEmployeeProfileImageMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type SetHrEmployeeProfileImageMutation = { setHrEmployeeProfileImage: { _id: string | null, sharedData: { imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null };

export type UpdateHrEmployeeMutationVariables = Exact<{
  _id: string;
  name: string;
  parentName?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  emailAddress?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  bloodGroup?: string | null | undefined;
  cityLocationId?: string | null | undefined;
  mehfilLocationId?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  ehadDate?: string | null | undefined;
  birthDate?: string | null | undefined;
  deathDate?: string | null | undefined;
  referenceName?: string | null | undefined;
}>;


export type UpdateHrEmployeeMutation = { updateHrEmployee: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, emailAddress: string | null, currentAddress: string | null, permanentAddress: string | null, bloodGroup: string | null, educationalQualification: string | null, meansOfEarning: string | null, ehadDate: string | null, birthDate: string | null, deathDate: string | null, referenceName: string | null } | null, karkunData: { cityLocationId: string | null, mehfilLocationId: string | null, lastTarteebDate: string | null, mehfilRaabta: string | null, msRaabta: string | null } | null } | null };

export type InductionTemplateFieldsFragment = { _id: string | null, name: string | null, jobIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null };

export type AllInductionTemplatesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllInductionTemplatesQuery = { allInductionTemplates: Array<{ _id: string | null, name: string | null, jobIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null> | null };

export type CreateInductionTemplateMutationVariables = Exact<{
  name: string;
  jobIds?: Array<string | null | undefined> | string | null | undefined;
  items: Array<Types.InductionTemplateItemInput | null | undefined> | Types.InductionTemplateItemInput;
  isActive: boolean;
}>;


export type CreateInductionTemplateMutation = { createInductionTemplate: { _id: string | null, name: string | null, jobIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type UpdateInductionTemplateMutationVariables = Exact<{
  _id: string;
  name: string;
  jobIds?: Array<string | null | undefined> | string | null | undefined;
  items: Array<Types.InductionTemplateItemInput | null | undefined> | Types.InductionTemplateItemInput;
  isActive: boolean;
}>;


export type UpdateInductionTemplateMutation = { updateInductionTemplate: { _id: string | null, name: string | null, jobIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, jobs: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type RemoveInductionTemplateMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveInductionTemplateMutation = { removeInductionTemplate: number | null };

export type InductionFieldsFragment = { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null };

export type EmployeeInductionQueryVariables = Exact<{
  personId: string;
}>;


export type EmployeeInductionQuery = { employeeInduction: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type StartInductionMutationVariables = Exact<{
  personId: string;
  templateId?: string | null | undefined;
  startedOn?: string | null | undefined;
}>;


export type StartInductionMutation = { startInduction: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type CompleteInductionItemMutationVariables = Exact<{
  _id: string;
  itemId: string;
  completedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type CompleteInductionItemMutation = { completeInductionItem: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type ReopenInductionItemMutationVariables = Exact<{
  _id: string;
  itemId: string;
}>;


export type ReopenInductionItemMutation = { reopenInductionItem: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type JobEmployeesQueryVariables = Exact<{
  jobId: string;
}>;


export type JobEmployeesQuery = { hrJobEmployees: Array<{ _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { employmentStatus: string | null, employmentStartDate: string | null, probationEndDate: string | null } | null } | null> | null };

export type HrEmploymentSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrEmploymentSettingsQuery = { hrEmploymentSettings: { defaultProbationMonths: number | null } | null };

export type UpdateHrEmploymentSettingsMutationVariables = Exact<{
  defaultProbationMonths: number;
}>;


export type UpdateHrEmploymentSettingsMutation = { updateHrEmploymentSettings: { defaultProbationMonths: number | null } | null };

export type CreateJobMutationVariables = Exact<{
  name: string;
  urduName?: string | null | undefined;
  description?: string | null | undefined;
  startTime?: string | null | undefined;
  endTime?: string | null | undefined;
}>;


export type CreateJobMutation = { createJob: { _id: string | null, name: string | null, urduName: string | null, description: string | null, startTime: string | null, endTime: string | null } | null };

export type UpdateJobMutationVariables = Exact<{
  id: string;
  name: string;
  urduName?: string | null | undefined;
  description?: string | null | undefined;
  startTime?: string | null | undefined;
  endTime?: string | null | undefined;
}>;


export type UpdateJobMutation = { updateJob: { _id: string | null } | null };

export type RemoveJobMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveJobMutation = { removeJob: number | null };

export type LeaveTypeFieldsFragment = { _id: string | null, name: string | null, annualEntitlementDays: number | null, isPaid: boolean | null, allowCarryForward: boolean | null, maxCarryForwardDays: number | null, isActive: boolean | null };

export type AllLeaveTypesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllLeaveTypesQuery = { allLeaveTypes: Array<{ usedCount: number | null, _id: string | null, name: string | null, annualEntitlementDays: number | null, isPaid: boolean | null, allowCarryForward: boolean | null, maxCarryForwardDays: number | null, isActive: boolean | null } | null> | null };

export type CreateLeaveTypeMutationVariables = Exact<{
  name: string;
  annualEntitlementDays: number;
  isPaid: boolean;
  allowCarryForward: boolean;
  maxCarryForwardDays?: number | null | undefined;
  isActive: boolean;
}>;


export type CreateLeaveTypeMutation = { createLeaveType: { _id: string | null } | null };

export type UpdateLeaveTypeMutationVariables = Exact<{
  _id: string;
  name: string;
  annualEntitlementDays: number;
  isPaid: boolean;
  allowCarryForward: boolean;
  maxCarryForwardDays?: number | null | undefined;
  isActive: boolean;
}>;


export type UpdateLeaveTypeMutation = { updateLeaveType: { _id: string | null } | null };

export type RemoveLeaveTypeMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveLeaveTypeMutation = { removeLeaveType: number | null };

export type LeaveRequestFieldsFragment = { _id: string | null, personId: string | null, leaveTypeId: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, confirmedWithPersonId: string | null, confirmedOn: string | null, confirmationRemarks: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, balanceWarning: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, leaveType: { _id: string | null, name: string | null, isPaid: boolean | null } | null, confirmedWith: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type PagedLeaveRequestsQueryVariables = Exact<{
  personId?: string | null | undefined;
  leaveTypeId?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedLeaveRequestsQuery = { pagedLeaveRequests: { totalResults: number | null, data: Array<{ _id: string | null, personId: string | null, leaveTypeId: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, confirmedWithPersonId: string | null, confirmedOn: string | null, confirmationRemarks: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, balanceWarning: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, leaveType: { _id: string | null, name: string | null, isPaid: boolean | null } | null, confirmedWith: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type LeaveRequestByIdQueryVariables = Exact<{
  _id: string;
}>;


export type LeaveRequestByIdQuery = { leaveRequestById: { _id: string | null, personId: string | null, leaveTypeId: string | null, fromDate: string | null, toDate: string | null, halfDay: boolean | null, days: number | null, reason: string | null, status: string | null, confirmedWithPersonId: string | null, confirmedOn: string | null, confirmationRemarks: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, balanceWarning: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null, reportsTo: { _id: string | null, sharedData: { name: string | null, contactNumber1: string | null, contactNumber2: string | null } | null } | null } | null } | null, leaveType: { _id: string | null, name: string | null, isPaid: boolean | null } | null, confirmedWith: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type LeaveDaysCountQueryVariables = Exact<{
  personId: string;
  fromDate: string;
  toDate: string;
  halfDay?: boolean | null | undefined;
}>;


export type LeaveDaysCountQuery = { leaveDaysCount: number | null };

export type CreateLeaveRequestMutationVariables = Exact<{
  personId: string;
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  halfDay?: boolean | null | undefined;
  reason?: string | null | undefined;
}>;


export type CreateLeaveRequestMutation = { createLeaveRequest: { _id: string | null, balanceWarning: string | null } | null };

export type RecordLeaveConfirmationMutationVariables = Exact<{
  _id: string;
  version: number;
  confirmedWithPersonId: string;
  confirmedOn?: string | null | undefined;
  confirmationRemarks?: string | null | undefined;
}>;


export type RecordLeaveConfirmationMutation = { recordLeaveConfirmation: { _id: string | null } | null };

export type ApproveLeaveRequestMutationVariables = Exact<{
  _id: string;
}>;


export type ApproveLeaveRequestMutation = { approveLeaveRequest: { _id: string | null } | null };

export type RejectLeaveRequestMutationVariables = Exact<{
  _id: string;
  rejectionReason?: string | null | undefined;
}>;


export type RejectLeaveRequestMutation = { rejectLeaveRequest: { _id: string | null } | null };

export type CancelLeaveRequestMutationVariables = Exact<{
  _id: string;
}>;


export type CancelLeaveRequestMutation = { cancelLeaveRequest: { _id: string | null } | null };

export type LeaveBalancesQueryVariables = Exact<{
  personId: string;
  year: number;
}>;


export type LeaveBalancesQuery = { leaveBalances: Array<{ leaveTypeId: string | null, leaveTypeName: string | null, isPaid: boolean | null, year: number | null, entitlement: number | null, carriedForward: number | null, adjustments: number | null, used: number | null, pending: number | null, remaining: number | null } | null> | null };

export type LeaveAdjustmentsByPersonIdQueryVariables = Exact<{
  personId: string;
  year?: number | null | undefined;
}>;


export type LeaveAdjustmentsByPersonIdQuery = { leaveAdjustmentsByPersonId: Array<{ _id: string | null, leaveTypeId: string | null, year: number | null, days: number | null, reason: string | null, createdAt: string | null, createdBy: string | null, leaveType: { _id: string | null, name: string | null } | null } | null> | null };

export type CreateLeaveAdjustmentMutationVariables = Exact<{
  personId: string;
  leaveTypeId: string;
  year: number;
  days: number;
  reason: string;
}>;


export type CreateLeaveAdjustmentMutation = { createLeaveAdjustment: { _id: string | null } | null };

export type RemoveLeaveAdjustmentMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveLeaveAdjustmentMutation = { removeLeaveAdjustment: number | null };

export type PagedHrLeaveEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrLeaveEmployeesQuery = { pagedHrLeaveEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedHrLeaveConfirmationKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrLeaveConfirmationKarkunsQuery = { pagedHrLeaveConfirmationKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type HrLoanPersonFieldsFragment = { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null };

export type HrLoanFieldsFragment = { _id: string | null, personId: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, disbursedOn: string | null, disbursedBy: string | null, settledOn: string | null, writtenOffAt: string | null, writtenOffBy: string | null, isLegacy: boolean | null, version: number | null, outstanding: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null };

export type HrLoanWriteOffFieldsFragment = { _id: string | null, loanId: string | null, personId: string | null, amount: number | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null };

export type PagedHrLoansQueryVariables = Exact<{
  personId?: string | null | undefined;
  loanType?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrLoansQuery = { pagedHrLoans: { totalResults: number | null, data: Array<{ _id: string | null, personId: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, disbursedOn: string | null, disbursedBy: string | null, settledOn: string | null, writtenOffAt: string | null, writtenOffBy: string | null, isLegacy: boolean | null, version: number | null, outstanding: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null } | null };

export type HrLoanByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrLoanByIdQuery = { hrLoanById: { _id: string | null, personId: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, disbursedOn: string | null, disbursedBy: string | null, settledOn: string | null, writtenOffAt: string | null, writtenOffBy: string | null, isLegacy: boolean | null, version: number | null, outstanding: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, transactions: Array<{ _id: string | null, month: string | null, date: string | null, type: string | null, amount: number | null, source: string | null, salaryId: string | null, remarks: string | null } | null> | null, writeOffs: Array<{ _id: string | null, loanId: string | null, personId: string | null, amount: number | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null };

export type HrLoansByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type HrLoansByPersonIdQuery = { hrLoansByPersonId: Array<{ _id: string | null, personId: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, disbursedOn: string | null, disbursedBy: string | null, settledOn: string | null, writtenOffAt: string | null, writtenOffBy: string | null, isLegacy: boolean | null, version: number | null, outstanding: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null };

export type HrPersonLoanSummaryQueryVariables = Exact<{
  personId: string;
}>;


export type HrPersonLoanSummaryQuery = { hrPersonLoanSummary: { personId: string | null, outstanding: number | null, activeLoans: number | null } | null };

export type RequestHrLoanMutationVariables = Exact<{
  personId: string;
  loanType: string;
  amount: number;
  installmentAmount?: number | null | undefined;
  startMonth?: string | null | undefined;
  reason?: string | null | undefined;
}>;


export type RequestHrLoanMutation = { requestHrLoan: { _id: string | null } | null };

export type UpdateHrLoanRequestMutationVariables = Exact<{
  _id: string;
  version: number;
  loanType: string;
  amount: number;
  installmentAmount?: number | null | undefined;
  startMonth?: string | null | undefined;
  reason?: string | null | undefined;
}>;


export type UpdateHrLoanRequestMutation = { updateHrLoanRequest: { _id: string | null } | null };

export type ApproveHrLoanMutationVariables = Exact<{
  _id: string;
}>;


export type ApproveHrLoanMutation = { approveHrLoan: { _id: string | null } | null };

export type RejectHrLoanMutationVariables = Exact<{
  _id: string;
  rejectionReason?: string | null | undefined;
}>;


export type RejectHrLoanMutation = { rejectHrLoan: { _id: string | null } | null };

export type CancelHrLoanMutationVariables = Exact<{
  _id: string;
}>;


export type CancelHrLoanMutation = { cancelHrLoan: { _id: string | null } | null };

export type DisburseHrLoanMutationVariables = Exact<{
  _id: string;
  disbursedOn: string;
  startMonth?: string | null | undefined;
}>;


export type DisburseHrLoanMutation = { disburseHrLoan: { _id: string | null } | null };

export type RecordHrLoanRepaymentMutationVariables = Exact<{
  _id: string;
  amount: number;
  date: string;
  remarks?: string | null | undefined;
}>;


export type RecordHrLoanRepaymentMutation = { recordHrLoanRepayment: { _id: string | null } | null };

export type RescheduleHrLoanMutationVariables = Exact<{
  _id: string;
  version: number;
  installmentAmount: number;
  startMonth: string;
}>;


export type RescheduleHrLoanMutation = { rescheduleHrLoan: { _id: string | null } | null };

export type PagedHrLoanWriteOffsQueryVariables = Exact<{
  personId?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrLoanWriteOffsQuery = { pagedHrLoanWriteOffs: { totalResults: number | null, data: Array<{ _id: string | null, loanId: string | null, personId: string | null, amount: number | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, loan: { _id: string | null, loanType: string | null, amount: number | null, outstanding: number | null } | null } | null> | null } | null };

export type HrLoanWriteOffByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrLoanWriteOffByIdQuery = { hrLoanWriteOffById: { _id: string | null, loanId: string | null, personId: string | null, amount: number | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, loan: { _id: string | null, personId: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, startMonth: string | null, reason: string | null, status: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectedBy: string | null, rejectionReason: string | null, cancelledAt: string | null, cancelledBy: string | null, disbursedOn: string | null, disbursedBy: string | null, settledOn: string | null, writtenOffAt: string | null, writtenOffBy: string | null, isLegacy: boolean | null, version: number | null, outstanding: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, transactions: Array<{ _id: string | null, month: string | null, date: string | null, type: string | null, amount: number | null, source: string | null, salaryId: string | null, remarks: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null } | null };

export type RequestHrLoanWriteOffMutationVariables = Exact<{
  loanId: string;
  amount: number;
  reason: string;
}>;


export type RequestHrLoanWriteOffMutation = { requestHrLoanWriteOff: { _id: string | null } | null };

export type UpdateHrLoanWriteOffMutationVariables = Exact<{
  _id: string;
  version: number;
  amount: number;
  reason: string;
}>;


export type UpdateHrLoanWriteOffMutation = { updateHrLoanWriteOff: { _id: string | null } | null };

export type ApproveHrLoanWriteOffMutationVariables = Exact<{
  _id: string;
}>;


export type ApproveHrLoanWriteOffMutation = { approveHrLoanWriteOff: { _id: string | null } | null };

export type RejectHrLoanWriteOffMutationVariables = Exact<{
  _id: string;
  rejectionReason?: string | null | undefined;
}>;


export type RejectHrLoanWriteOffMutation = { rejectHrLoanWriteOff: { _id: string | null } | null };

export type CancelHrLoanWriteOffMutationVariables = Exact<{
  _id: string;
}>;


export type CancelHrLoanWriteOffMutation = { cancelHrLoanWriteOff: { _id: string | null } | null };

export type PagedHrLoanEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrLoanEmployeesQuery = { pagedHrLoanEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type NcrSummaryFieldsFragment = { _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null };

export type NcrFieldsFragment = { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null };

export type PagedNcrsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  severity?: string | null | undefined;
  source?: string | null | undefined;
  personId?: string | null | undefined;
  overdueActions?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedNcrsQuery = { pagedNcrs: { totalResults: number | null, data: Array<{ _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type NcrByIdQueryVariables = Exact<{
  _id: string;
}>;


export type NcrByIdQuery = { ncrById: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type CreateNcrMutationVariables = Exact<{
  title: string;
  raisedOn?: string | null | undefined;
  personId?: string | null | undefined;
  jobId?: string | null | undefined;
  source: string;
  severity: string;
  description: string;
  isRestricted?: boolean | null | undefined;
}>;


export type CreateNcrMutation = { createNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type UpdateNcrMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  raisedOn?: string | null | undefined;
  personId?: string | null | undefined;
  jobId?: string | null | undefined;
  source: string;
  severity: string;
  description: string;
  rootCause?: string | null | undefined;
  isRestricted?: boolean | null | undefined;
}>;


export type UpdateNcrMutation = { updateNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type AddNcrActionMutationVariables = Exact<{
  ncrId: string;
  description: string;
  ownerPersonId?: string | null | undefined;
  dueDate: string;
}>;


export type AddNcrActionMutation = { addNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type UpdateNcrActionMutationVariables = Exact<{
  ncrId: string;
  actionId: string;
  description: string;
  ownerPersonId?: string | null | undefined;
  dueDate: string;
}>;


export type UpdateNcrActionMutation = { updateNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type RemoveNcrActionMutationVariables = Exact<{
  ncrId: string;
  actionId: string;
}>;


export type RemoveNcrActionMutation = { removeNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type CompleteNcrActionMutationVariables = Exact<{
  ncrId: string;
  actionId: string;
  completedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type CompleteNcrActionMutation = { completeNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type StartNcrInvestigationMutationVariables = Exact<{
  _id: string;
}>;


export type StartNcrInvestigationMutation = { startNcrInvestigation: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type PlanNcrActionsMutationVariables = Exact<{
  _id: string;
}>;


export type PlanNcrActionsMutation = { planNcrActions: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type MarkNcrImplementedMutationVariables = Exact<{
  _id: string;
}>;


export type MarkNcrImplementedMutation = { markNcrImplemented: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type VerifyNcrMutationVariables = Exact<{
  _id: string;
  effective: boolean;
  verifiedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type VerifyNcrMutation = { verifyNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type CloseNcrMutationVariables = Exact<{
  _id: string;
}>;


export type CloseNcrMutation = { closeNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type CancelNcrMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelNcrMutation = { cancelNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, personId: string | null, jobId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null };

export type PagedNcrEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedNcrEmployeesQuery = { pagedNcrEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AddHrEmployeesGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddHrEmployeesGroupMemberMutation = { addHrEmployeesGroupMember: boolean | null };

export type AddHrEmployeesPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type AddHrEmployeesPermissionCommitteeMutation = { addHrEmployeesPermissionCommittee: boolean | null };

export type AddHrEmployeesPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type AddHrEmployeesPermissionGroupMutation = { addHrEmployeesPermissionGroup: boolean | null };

export type AddHrEmployeesPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  karkunId: string;
}>;


export type AddHrEmployeesPermissionUserMutation = { addHrEmployeesPermissionUser: boolean | null };

export type CreateHrEmployeesUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateHrEmployeesUserGroupMutation = { createHrEmployeesUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeleteHrEmployeesUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrEmployeesUserGroupMutation = { deleteHrEmployeesUserGroup: boolean | null };

export type HrEmployeesPermissionAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrEmployeesPermissionAssignmentsQuery = { hrEmployeesPermissionAssignments: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string, name: string } | null> | null, committees: Array<{ committeeId: string, name: string, locationName: string | null } | null> | null } | null> | null } | null> | null };

export type HrEmployeesUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrEmployeesUserGroupsQuery = { hrEmployeesUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type PagedHrEmployeesPermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrEmployeesPermissionKarkunsQuery = { pagedHrEmployeesPermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type RemoveHrEmployeesGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemoveHrEmployeesGroupMemberMutation = { removeHrEmployeesGroupMember: boolean | null };

export type RemoveHrEmployeesPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type RemoveHrEmployeesPermissionCommitteeMutation = { removeHrEmployeesPermissionCommittee: boolean | null };

export type RemoveHrEmployeesPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type RemoveHrEmployeesPermissionGroupMutation = { removeHrEmployeesPermissionGroup: boolean | null };

export type RemoveHrEmployeesPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  userId: string;
}>;


export type RemoveHrEmployeesPermissionUserMutation = { removeHrEmployeesPermissionUser: boolean | null };

export type UpdateHrEmployeesUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdateHrEmployeesUserGroupMutation = { updateHrEmployeesUserGroup: { _id: string, name: string, description: string | null } | null };

export type QmsDashboardQueryVariables = Exact<{
  jobId?: string | null | undefined;
}>;


export type QmsDashboardQuery = { qmsDashboard: { asOf: string | null, headcount: number | null, competence: { required: number | null, met: number | null, coveragePercent: number | null, expiring: number | null, expired: number | null, missing: number | null } | null, perJob: Array<{ jobId: string | null, employees: number | null, required: number | null, met: number | null, coveragePercent: number | null, expired: number | null, missing: number | null, job: { _id: string | null, name: string | null } | null } | null> | null, training: { sessionsCompleted: number | null, peopleTrained: number | null, effectivenessDue: number | null } | null, appraisals: { appraised: number | null, coveragePercent: number | null, probationWithoutAppraisal: number | null } | null, documents: { active: number | null, audience: number | null, acknowledged: number | null, acknowledgementPercent: number | null, reviewDue: number | null } | null, capa: { openNcrs: number | null, awaitingClosure: number | null, overdueActions: number | null } | null, people: { exits: number | null, turnoverPercent: number | null, probationConfirmed: number | null, probationExited: number | null, probationPassPercent: number | null } | null, alerts: Array<{ key: string | null, count: number | null, message: string | null } | null> | null } | null };

export type JobRosterDaysQueryVariables = Exact<{
  jobId: string;
  startDate: string;
  dayCount?: number | null | undefined;
}>;


export type JobRosterDaysQuery = { jobRosterDays: { jobId: string | null, startDate: string | null, days: Array<{ date: string | null, dayOfWeek: string | null, locked: boolean | null, employees: Array<{ employeeId: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, off: boolean | null, leave: string | null, attendance: string | null } | null> | null } | null> | null } | null };

export type CreateSalariesMutationVariables = Exact<{
  month: string;
}>;


export type CreateSalariesMutation = { createSalaries: number | null };

export type CurrentMonthSalariesQueryVariables = Exact<{
  month: string;
  jobId?: string | null | undefined;
}>;


export type CurrentMonthSalariesQuery = { salariesByMonth: Array<{ _id: string | null, karkunId: string | null, month: string | null, jobId: string | null, salary: number | null, openingLoan: number | null, loanDeduction: number | null, newLoan: number | null, closingLoan: number | null, otherDeduction: number | null, arrears: number | null, netPayment: number | null, approvedOn: string | null, approvedBy: string | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null, loanDeductions: Array<{ loanId: string | null, amount: number | null } | null> | null, bonuses: Array<{ bonusId: string | null, runId: string | null, name: string | null, amount: number | null } | null> | null, deductibleLoans: Array<{ _id: string | null, loanType: string | null, amount: number | null, installmentAmount: number | null, outstanding: number | null, status: string | null, reason: string | null } | null> | null, approver: { _id: string | null, sharedData: { name: string | null } | null } | null, karkun: { _id: string | null, sharedData: { name: string | null, parentName: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, cnicNumber: string | null, contactNumber1: string | null } | null, employeeData: { bankAccountDetails: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null> | null };

export type DeleteAllSalariesMutationVariables = Exact<{
  month: string;
}>;


export type DeleteAllSalariesMutation = { deleteAllSalaries: number | null };

export type DeleteSalariesMutationVariables = Exact<{
  month: string;
  ids: Array<string | null | undefined> | string;
}>;


export type DeleteSalariesMutation = { deleteSalaries: number | null };

export type PreviousMonthSalariesQueryVariables = Exact<{
  month: string;
  jobId?: string | null | undefined;
}>;


export type PreviousMonthSalariesQuery = { salariesByMonth: Array<{ _id: string | null, karkunId: string | null, month: string | null, jobId: string | null, salary: number | null, otherDeduction: number | null, arrears: number | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null } | null> | null };

export type UpdateSalaryMutationVariables = Exact<{
  _id: string;
  salary?: number | null | undefined;
  otherDeduction?: number | null | undefined;
  arrears?: number | null | undefined;
  benefits?: Array<Types.BenefitLineInput | null | undefined> | Types.BenefitLineInput | null | undefined;
  loanDeductions?: Array<Types.SalaryLoanDeductionInput | null | undefined> | Types.SalaryLoanDeductionInput | null | undefined;
}>;


export type UpdateSalaryMutation = { updateSalary: { _id: string | null, karkunId: string | null, jobId: string | null, month: string | null, salary: number | null, openingLoan: number | null, loanDeduction: number | null, newLoan: number | null, closingLoan: number | null, otherDeduction: number | null, arrears: number | null, netPayment: number | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null, loanDeductions: Array<{ loanId: string | null, amount: number | null } | null> | null, bonuses: Array<{ bonusId: string | null, runId: string | null, name: string | null, amount: number | null } | null> | null } | null };

export type BenefitReceiptSalariesByIdsQueryVariables = Exact<{
  ids: string;
}>;


export type BenefitReceiptSalariesByIdsQuery = { salariesByIds: Array<{ _id: string | null, karkunId: string | null, month: string | null, jobId: string | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null, karkun: { _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null> | null };

export type SalaryReceiptSalariesByIdsQueryVariables = Exact<{
  ids: string;
}>;


export type SalaryReceiptSalariesByIdsQuery = { salariesByIds: Array<{ _id: string | null, karkunId: string | null, month: string | null, jobId: string | null, salary: number | null, openingLoan: number | null, loanDeduction: number | null, newLoan: number | null, closingLoan: number | null, otherDeduction: number | null, arrears: number | null, netPayment: number | null, benefits: Array<{ benefitTypeId: string | null, amount: number | null } | null> | null, bonuses: Array<{ bonusId: string | null, name: string | null, amount: number | null } | null> | null, karkun: { _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null } | null } | null, job: { _id: string | null, name: string | null } | null } | null> | null };

export type HrSopRuleParamsFieldsFragment = { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null };

export type HrSopRuleFieldsFragment = { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null };

export type HrSopRulesQueryVariables = Exact<{
  documentId?: string | null | undefined;
  status?: string | null | undefined;
}>;


export type HrSopRulesQuery = { hrSopRules: Array<{ _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null> | null };

export type PagedHrSopFindingsQueryVariables = Exact<{
  documentId?: string | null | undefined;
  ruleId?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrSopFindingsQuery = { pagedHrSopFindings: { totalResults: number | null, data: Array<{ _id: string | null, ruleId: string | null, ruleTitle: string | null, documentId: string | null, refType: string | null, refId: string | null, label: string | null, details: string | null, status: string | null, firstFoundAt: string | null, lastFoundAt: string | null, dismissedAt: string | null, dismissedBy: string | null, dismissReason: string | null, ncrId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null } | null };

export type ExtractHrSopRulesMutationVariables = Exact<{
  documentId: string;
}>;


export type ExtractHrSopRulesMutation = { extractHrSopRules: { warning: string | null, proposals: Array<{ title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, error: string | null, testCount: number | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null> | null } | null };

export type CreateHrSopRulesMutationVariables = Exact<{
  documentId: string;
  rules: Array<Types.HrSopRuleInput> | Types.HrSopRuleInput;
  fromAi?: boolean | null | undefined;
}>;


export type CreateHrSopRulesMutation = { createHrSopRules: Array<{ _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null> | null };

export type UpdateHrSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
  values: Types.HrSopRuleInput;
}>;


export type UpdateHrSopRuleMutation = { updateHrSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null };

export type TestHrSopRuleMutationVariables = Exact<{
  documentId: string;
  values: Types.HrSopRuleInput;
}>;


export type TestHrSopRuleMutation = { testHrSopRule: { count: number | null, sample: Array<string | null> | null } | null };

export type ApproveHrSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type ApproveHrSopRuleMutation = { approveHrSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null };

export type RetireHrSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type RetireHrSopRuleMutation = { retireHrSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null };

export type RestoreHrSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type RestoreHrSopRuleMutation = { restoreHrSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null };

export type DeleteHrSopRuleMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrSopRuleMutation = { deleteHrSopRule: boolean | null };

export type MarkHrSopRuleReviewedMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type MarkHrSopRuleReviewedMutation = { markHrSopRuleReviewed: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { jobIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, withinDays: number | null, severity: string | null } | null } | null };

export type CheckHrSopRulesMutationVariables = Exact<{
  ruleId?: string | null | undefined;
}>;


export type CheckHrSopRulesMutation = { checkHrSopRules: { rules: number | null, findings: number | null, failed: number | null } | null };

export type DismissHrSopFindingMutationVariables = Exact<{
  _id: string;
  reason?: string | null | undefined;
}>;


export type DismissHrSopFindingMutation = { dismissHrSopFinding: { _id: string | null, status: string | null } | null };

export type ReopenHrSopFindingMutationVariables = Exact<{
  _id: string;
}>;


export type ReopenHrSopFindingMutation = { reopenHrSopFinding: { _id: string | null, status: string | null } | null };

export type RaiseNcrFromSopFindingMutationVariables = Exact<{
  _id: string;
  severity: string;
  description?: string | null | undefined;
}>;


export type RaiseNcrFromSopFindingMutation = { raiseNcrFromSopFinding: { _id: string | null, ncrNo: string | null } | null };

export type TrainingCourseFieldsFragment = { _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null };

export type AllTrainingCoursesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllTrainingCoursesQuery = { allTrainingCourses: Array<{ _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null } | null> | null };

export type CreateTrainingCourseMutationVariables = Exact<{
  title: string;
  description?: string | null | undefined;
  competencies: Array<Types.TrainingCourseCompetencyInput | null | undefined> | Types.TrainingCourseCompetencyInput;
  durationHours?: number | null | undefined;
  deliveryType: string;
  isActive: boolean;
}>;


export type CreateTrainingCourseMutation = { createTrainingCourse: { _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null } | null };

export type UpdateTrainingCourseMutationVariables = Exact<{
  _id: string;
  title: string;
  description?: string | null | undefined;
  competencies: Array<Types.TrainingCourseCompetencyInput | null | undefined> | Types.TrainingCourseCompetencyInput;
  durationHours?: number | null | undefined;
  deliveryType: string;
  isActive: boolean;
}>;


export type UpdateTrainingCourseMutation = { updateTrainingCourse: { _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null } | null };

export type RemoveTrainingCourseMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveTrainingCourseMutation = { removeTrainingCourse: number | null };

export type TrainingSessionSummaryFieldsFragment = { _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type PagedTrainingSessionsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  courseId?: string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  effectivenessDue?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedTrainingSessionsQuery = { pagedTrainingSessions: { totalResults: number | null, data: Array<{ _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type TrainingSessionFieldsFragment = { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type TrainingSessionByIdQueryVariables = Exact<{
  _id: string;
}>;


export type TrainingSessionByIdQuery = { trainingSessionById: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type TrainingSessionsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type TrainingSessionsByPersonIdQuery = { trainingSessionsByPersonId: Array<{ _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null } | null> | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type CreateTrainingSessionMutationVariables = Exact<{
  courseId: string;
  title?: string | null | undefined;
  scheduledOn: string;
  endsOn?: string | null | undefined;
  trainerPersonId?: string | null | undefined;
  trainerName?: string | null | undefined;
  venue?: string | null | undefined;
  remarks?: string | null | undefined;
  attendeePersonIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type CreateTrainingSessionMutation = { createTrainingSession: { _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type UpdateTrainingSessionMutationVariables = Exact<{
  _id: string;
  version: number;
  title?: string | null | undefined;
  scheduledOn: string;
  endsOn?: string | null | undefined;
  trainerPersonId?: string | null | undefined;
  trainerName?: string | null | undefined;
  venue?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type UpdateTrainingSessionMutation = { updateTrainingSession: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type AddTrainingAttendeesMutationVariables = Exact<{
  _id: string;
  personIds: Array<string | null | undefined> | string;
}>;


export type AddTrainingAttendeesMutation = { addTrainingAttendees: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type RemoveTrainingAttendeeMutationVariables = Exact<{
  _id: string;
  personId: string;
}>;


export type RemoveTrainingAttendeeMutation = { removeTrainingAttendee: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CompleteTrainingSessionMutationVariables = Exact<{
  _id: string;
  version: number;
  results: Array<Types.TrainingAttendeeResultInput | null | undefined> | Types.TrainingAttendeeResultInput;
}>;


export type CompleteTrainingSessionMutation = { completeTrainingSession: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CancelTrainingSessionMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelTrainingSessionMutation = { cancelTrainingSession: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type RecordTrainingEffectivenessMutationVariables = Exact<{
  _id: string;
  personId: string;
  rating: number;
  remarks?: string | null | undefined;
  evaluatedOn?: string | null | undefined;
}>;


export type RecordTrainingEffectivenessMutation = { recordTrainingEffectiveness: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, effectivenessDueDate: string | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, effectiveness: { rating: number | null, remarks: string | null, evaluatedOn: string | null, evaluatedBy: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type TrainingNeedsQueryVariables = Exact<{
  jobId?: string | null | undefined;
}>;


export type TrainingNeedsQuery = { trainingNeeds: Array<{ courseId: string | null, course: { _id: string | null, title: string | null } | null, people: Array<{ personId: string | null, competencyIds: Array<string | null> | null, appraisalId: string | null, person: { _id: string | null, sharedData: { name: string | null } | null, employeeData: { job: { _id: string | null, name: string | null } | null } | null } | null, competencies: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null } | null> | null };

export type PagedHrTrainingEmployeesQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrTrainingEmployeesQuery = { pagedHrTrainingEmployees: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedHrTrainingTrainersQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrTrainingTrainersQuery = { pagedHrTrainingTrainers: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type HrKarkunAiStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunAiStatusQuery = { hrKarkunAiStatus: { configured: boolean | null, queriesConfigured: boolean | null } | null };

export type HrKarkunAiConversationsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunAiConversationsQuery = { hrKarkunAiConversations: Array<{ _id: string | null, title: string | null, updatedAt: string | null } | null> | null };

export type HrKarkunAiConversationByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunAiConversationByIdQuery = { hrKarkunAiConversationById: { _id: string | null, title: string | null, messages: Array<{ role: string | null, content: string | null, createdAt: string | null, views: Array<{ type: string | null, resultId: string | null, personIds: Array<string | null> | null, title: string | null, columns: Array<{ field: string | null, label: string | null } | null> | null, stats: Array<{ field: string | null, label: string | null } | null> | null } | null> | null } | null> | null } | null };

export type DeleteHrKarkunAiConversationMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrKarkunAiConversationMutation = { deleteHrKarkunAiConversation: boolean | null };

export type HrKarkunAiQueryResultFieldsFragment = { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null };

export type HrKarkunAiQueryResultQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunAiQueryResultQuery = { hrKarkunAiQueryResult: { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null } | null };

export type RerunHrKarkunAiQueryResultMutationVariables = Exact<{
  _id: string;
}>;


export type RerunHrKarkunAiQueryResultMutation = { rerunHrKarkunAiQueryResult: { _id: string | null, collection: string | null, rows: string | null, rowCount: number | null, truncated: boolean | null, createdAt: string | null, expiresAt: string | null } | null };

export type HrKarkunAiKarkunCardQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunAiKarkunCardQuery = { hrKarkunById: { _id: string | null, sharedData: { name: string | null, parentName: string | null, ehadDate: string | null, imageUrl: string | null } | null, karkunData: { mehfilLocation: { _id: string | null, name: string | null } | null, teams: Array<{ _id: string | null, name: string | null } | null> | null } | null } | null };

export type DutyAttendanceSheetQueryVariables = Exact<{
  month: string;
  dutyId: string;
  locationId?: string | null | undefined;
  shiftId?: string | null | undefined;
}>;


export type DutyAttendanceSheetQuery = { dutyAttendanceSheet: Array<{ _id: string | null, month: string | null, karkunId: string | null, name: string | null, dutyId: string | null, locationId: string | null, shiftId: string | null, shiftName: string | null, daysOnDuty: number | null, presentCount: number | null, lateCount: number | null, absentCount: number | null, unmarkedCount: number | null, percentage: number | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, cnicNumber: string | null, contactNumber1: string | null, bloodGroup: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null> | null };

export type PagedHrKarkunsAuditLogsQueryVariables = Exact<{
  filter?: Types.AuditLogFilter | null | undefined;
}>;


export type PagedHrKarkunsAuditLogsQuery = { pagedHrKarkunsAuditLogs: { totalResults: number | null, data: Array<{ _id: string | null, entityId: string | null, entityType: string | null, operationType: string | null, auditValues: Array<string | null> | null, operationTime: string | null, operationBy: string | null, operationByName: string | null, operationByImageUrl: string | null, operationByImageThumbnailUrl: string | null } | null> | null } | null };

export type HrKarkunAuditChecklistFieldsFragment = { _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null };

export type HrKarkunAuditSummaryFieldsFragment = { _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null };

export type HrKarkunAuditFieldsFragment = { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null };

export type AllHrKarkunAuditChecklistsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunAuditChecklistsQuery = { allHrKarkunAuditChecklists: Array<{ _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null } | null> | null };

export type CreateHrKarkunAuditChecklistMutationVariables = Exact<{
  name: string;
  items: Array<Types.HrKarkunAuditChecklistItemInput | null | undefined> | Types.HrKarkunAuditChecklistItemInput;
  isActive: boolean;
}>;


export type CreateHrKarkunAuditChecklistMutation = { createHrKarkunAuditChecklist: { _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null } | null };

export type UpdateHrKarkunAuditChecklistMutationVariables = Exact<{
  _id: string;
  name: string;
  items: Array<Types.HrKarkunAuditChecklistItemInput | null | undefined> | Types.HrKarkunAuditChecklistItemInput;
  isActive: boolean;
}>;


export type UpdateHrKarkunAuditChecklistMutation = { updateHrKarkunAuditChecklist: { _id: string | null, name: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null, autoCheck: string | null } | null> | null } | null };

export type RemoveHrKarkunAuditChecklistMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrKarkunAuditChecklistMutation = { removeHrKarkunAuditChecklist: number | null };

export type PagedHrKarkunAuditsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  checklistId?: string | null | undefined;
  dutyId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunAuditsQuery = { pagedHrKarkunAudits: { totalResults: number | null, data: Array<{ _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null } | null };

export type HrKarkunAuditByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunAuditByIdQuery = { hrKarkunAuditById: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type CreateHrKarkunAuditMutationVariables = Exact<{
  checklistId: string;
  title: string;
  auditDate: string;
  auditorPersonId?: string | null | undefined;
  dutyIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type CreateHrKarkunAuditMutation = { createHrKarkunAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type UpdateHrKarkunAuditMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  auditDate: string;
  auditorPersonId?: string | null | undefined;
  dutyIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type UpdateHrKarkunAuditMutation = { updateHrKarkunAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type StartHrKarkunAuditMutationVariables = Exact<{
  _id: string;
}>;


export type StartHrKarkunAuditMutation = { startHrKarkunAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type RecordHrKarkunAuditFindingMutationVariables = Exact<{
  auditId: string;
  findingId: string;
  result?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type RecordHrKarkunAuditFindingMutation = { recordHrKarkunAuditFinding: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type RunHrKarkunAuditAutoChecksMutationVariables = Exact<{
  _id: string;
}>;


export type RunHrKarkunAuditAutoChecksMutation = { runHrKarkunAuditAutoChecks: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type RaiseHrKarkunNcrFromAuditFindingMutationVariables = Exact<{
  auditId: string;
  findingId: string;
  severity: string;
  description?: string | null | undefined;
}>;


export type RaiseHrKarkunNcrFromAuditFindingMutation = { raiseHrKarkunNcrFromAuditFinding: { _id: string | null, ncrNo: string | null } | null };

export type CompleteHrKarkunAuditMutationVariables = Exact<{
  _id: string;
}>;


export type CompleteHrKarkunAuditMutation = { completeHrKarkunAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type CancelHrKarkunAuditMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelHrKarkunAuditMutation = { cancelHrKarkunAudit: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, auditNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, auditDate: string | null, auditorPersonId: string | null, dutyIds: Array<string | null> | null, status: string | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, autoCheck: string | null, result: string | null, notes: string | null, affectedPersonIds: Array<string | null> | null, ncrId: string | null, affectedPeople: Array<{ _id: string | null, sharedData: { name: string | null } | null } | null> | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null, auditor: { _id: string | null, sharedData: { name: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null };

export type PagedHrKarkunAuditorsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunAuditorsQuery = { pagedHrKarkunAuditors: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type ComposerAllDutyLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type ComposerAllDutyLocationsQuery = { allDutyLocations: Array<{ _id: string | null, dutyId: string | null, name: string | null } | null> | null };

export type AllDutyShiftsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllDutyShiftsQuery = { allDutyShifts: Array<{ _id: string | null, dutyId: string | null, name: string | null, startTime: string | null, endTime: string | null } | null> | null };

export type ComposerAllMsDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type ComposerAllMsDutiesQuery = { allMSDuties: Array<{ _id: string | null, name: string | null } | null> | null };

export type HrKarkunFilesQueryVariables = Exact<{
  ownerType: string;
  ownerId: string;
}>;


export type HrKarkunFilesQuery = { hrKarkunFiles: Array<{ _id: string | null, ownerType: string | null, ownerId: string | null, name: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdBy: string | null } | null> | null };

export type HrKarkunFileDownloadQueryVariables = Exact<{
  _id: string;
  inline?: boolean | null | undefined;
}>;


export type HrKarkunFileDownloadQuery = { hrKarkunFileDownload: { url: string | null, fileName: string | null, mimeType: string | null } | null };

export type CreateHrKarkunFileUploadMutationVariables = Exact<{
  ownerType: string;
  ownerId: string;
  fileName: string;
  mimeType: string;
  size: number;
  name?: string | null | undefined;
}>;


export type CreateHrKarkunFileUploadMutation = { createHrKarkunFileUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type CompleteHrKarkunFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type CompleteHrKarkunFileUploadMutation = { completeHrKarkunFileUpload: { _id: string | null } | null };

export type AbortHrKarkunFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type AbortHrKarkunFileUploadMutation = { abortHrKarkunFileUpload: boolean | null };

export type DeleteHrKarkunFileMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrKarkunFileMutation = { deleteHrKarkunFile: boolean | null };

export type AllHrKarkunCompetenciesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunCompetenciesQuery = { allHrKarkunCompetencies: Array<{ _id: string | null, name: string | null, category: string | null, description: string | null, validityMonths: number | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null> | null };

export type CreateHrKarkunCompetencyMutationVariables = Exact<{
  name: string;
  category: string;
  description?: string | null | undefined;
  validityMonths?: number | null | undefined;
  isActive: boolean;
}>;


export type CreateHrKarkunCompetencyMutation = { createHrKarkunCompetency: { _id: string | null } | null };

export type UpdateHrKarkunCompetencyMutationVariables = Exact<{
  _id: string;
  name: string;
  category: string;
  description?: string | null | undefined;
  validityMonths?: number | null | undefined;
  isActive: boolean;
}>;


export type UpdateHrKarkunCompetencyMutation = { updateHrKarkunCompetency: { _id: string | null } | null };

export type RemoveHrKarkunCompetencyMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrKarkunCompetencyMutation = { removeHrKarkunCompetency: number | null };

export type SetHrKarkunDutyRequirementsMutationVariables = Exact<{
  dutyId: string;
  requirements: Array<Types.HrKarkunDutyRequirementInput | null | undefined> | Types.HrKarkunDutyRequirementInput;
}>;


export type SetHrKarkunDutyRequirementsMutation = { setHrKarkunDutyRequirements: { _id: string | null } | null };

export type HrKarkunQmsDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunQmsDutiesQuery = { allMSDuties: Array<{ _id: string | null, name: string | null, requirements: Array<{ competencyId: string | null } | null> | null } | null> | null };

export type HrKarkunQmsTeamsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunQmsTeamsQuery = { allTeams: Array<{ _id: string | null, name: string | null, dutyId: string | null } | null> | null };

export type HrKarkunQmsSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunQmsSettingsQuery = { hrKarkunQmsSettings: { expiryWarningDays: number | null } | null };

export type UpdateHrKarkunQmsSettingsMutationVariables = Exact<{
  expiryWarningDays: number;
}>;


export type UpdateHrKarkunQmsSettingsMutation = { updateHrKarkunQmsSettings: { expiryWarningDays: number | null } | null };

export type HrKarkunCompetencesByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type HrKarkunCompetencesByPersonIdQuery = { hrKarkunCompetencesByPersonId: Array<{ _id: string | null, personId: string | null, competencyId: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, source: string | null, trainingSessionId: string | null, remarks: string | null, verifiedAt: string | null, verifiedBy: string | null, isCurrent: boolean | null, status: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competency: { _id: string | null, name: string | null, category: string | null, validityMonths: number | null } | null } | null> | null };

export type HrKarkunCompetenceGapsQueryVariables = Exact<{
  personId: string;
}>;


export type HrKarkunCompetenceGapsQuery = { hrKarkunCompetenceGaps: Array<{ competencyId: string | null, isRequired: boolean | null, requiredLevel: number | null, isMandatory: boolean | null, dutyIds: Array<string | null> | null, recordId: string | null, level: number | null, expiresOn: string | null, status: string | null, competency: { _id: string | null, name: string | null, category: string | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null };

export type HrKarkunCompetenceRecordFieldsFragment = { _id: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, remarks: string | null, isCurrent: boolean | null };

export type RecordHrKarkunCompetenceMutationVariables = Exact<{
  personId: string;
  competencyId: string;
  level: number;
  achievedOn: string;
  expiresOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type RecordHrKarkunCompetenceMutation = { recordHrKarkunCompetence: { _id: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, remarks: string | null, isCurrent: boolean | null } | null };

export type UpdateHrKarkunCompetenceMutationVariables = Exact<{
  _id: string;
  level: number;
  achievedOn: string;
  expiresOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type UpdateHrKarkunCompetenceMutation = { updateHrKarkunCompetence: { _id: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, remarks: string | null, isCurrent: boolean | null } | null };

export type VerifyHrKarkunCompetenceMutationVariables = Exact<{
  _id: string;
}>;


export type VerifyHrKarkunCompetenceMutation = { verifyHrKarkunCompetence: { _id: string | null, verifiedAt: string | null, verifiedBy: string | null } | null };

export type RemoveHrKarkunCompetenceMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrKarkunCompetenceMutation = { removeHrKarkunCompetence: boolean | null };

export type HrKarkunSkillsMatrixQueryVariables = Exact<{
  dutyIds?: Array<string | null | undefined> | string | null | undefined;
  teamId?: string | null | undefined;
}>;


export type HrKarkunSkillsMatrixQuery = { hrKarkunSkillsMatrix: { competencies: Array<{ _id: string | null, name: string | null, category: string | null } | null> | null, rows: Array<{ personId: string | null, dutyIds: Array<string | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duties: Array<{ _id: string | null, name: string | null } | null> | null, cells: Array<{ competencyId: string | null, isRequired: boolean | null, requiredLevel: number | null, isMandatory: boolean | null, level: number | null, expiresOn: string | null, status: string | null, duties: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null } | null> | null } | null };

export type PagedHrKarkunExpiringCompetencesQueryVariables = Exact<{
  withinDays?: number | null | undefined;
  dutyId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunExpiringCompetencesQuery = { pagedHrKarkunExpiringCompetences: { totalResults: number | null, data: Array<{ _id: string | null, personId: string | null, level: number | null, achievedOn: string | null, expiresOn: string | null, status: string | null, competency: { _id: string | null, name: string | null, category: string | null } | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null } | null };

export type HrKarkunDocumentRevisionFieldsFragment = { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null };

export type HrKarkunDocumentSummaryFieldsFragment = { _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, ownerPersonId: string | null, reviewIntervalMonths: number | null, currentRevisionId: string | null, effectiveDate: string | null, reviewDueDate: string | null, lastReviewedAt: string | null, status: string | null, version: number | null, isReviewDue: boolean | null, audienceCount: number | null, acknowledgedCount: number | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null, currentRevision: { _id: string | null, revisionNo: number | null, hasContent: boolean | null } | null };

export type PagedHrKarkunDocumentsQueryVariables = Exact<{
  text?: string | null | undefined;
  category?: string | null | undefined;
  status?: string | null | undefined;
  reviewDue?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunDocumentsQuery = { pagedHrKarkunDocuments: { totalResults: number | null, data: Array<{ _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, ownerPersonId: string | null, reviewIntervalMonths: number | null, currentRevisionId: string | null, effectiveDate: string | null, reviewDueDate: string | null, lastReviewedAt: string | null, status: string | null, version: number | null, isReviewDue: boolean | null, audienceCount: number | null, acknowledgedCount: number | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null, currentRevision: { _id: string | null, revisionNo: number | null, hasContent: boolean | null } | null } | null> | null } | null };

export type AllHrKarkunDocumentsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunDocumentsQuery = { allHrKarkunDocuments: Array<{ _id: string | null, documentNo: string | null, title: string | null } | null> | null };

export type HrKarkunDocumentByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunDocumentByIdQuery = { hrKarkunDocumentById: { lastReviewedBy: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, documentNo: string | null, title: string | null, category: string | null, description: string | null, ownerPersonId: string | null, reviewIntervalMonths: number | null, currentRevisionId: string | null, effectiveDate: string | null, reviewDueDate: string | null, lastReviewedAt: string | null, status: string | null, version: number | null, isReviewDue: boolean | null, audienceCount: number | null, acknowledgedCount: number | null, revisions: Array<{ _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null> | null, assignments: Array<{ _id: string | null, targetType: string | null, targetId: string | null, targetName: string | null } | null> | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null, currentRevision: { _id: string | null, revisionNo: number | null, hasContent: boolean | null } | null } | null };

export type HrKarkunDocumentAcknowledgementStatusQueryVariables = Exact<{
  documentId: string;
}>;


export type HrKarkunDocumentAcknowledgementStatusQuery = { hrKarkunDocumentAcknowledgementStatus: Array<{ personId: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null, acknowledgement: { _id: string | null, acknowledgedAt: string | null, method: string | null } | null } | null> | null };

export type HrKarkunDocumentsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type HrKarkunDocumentsByPersonIdQuery = { hrKarkunDocumentsByPersonId: Array<{ documentId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null, category: string | null, effectiveDate: string | null, currentRevision: { _id: string | null, revisionNo: number | null } | null } | null, acknowledgement: { _id: string | null, acknowledgedAt: string | null } | null } | null> | null };

export type AllHrKarkunDocumentDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunDocumentDutiesQuery = { allHrKarkunDocumentDuties: Array<{ _id: string | null, name: string | null } | null> | null };

export type AllHrKarkunDocumentTeamsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunDocumentTeamsQuery = { allHrKarkunDocumentTeams: Array<{ _id: string | null, name: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null };

export type CreateHrKarkunDocumentMutationVariables = Exact<{
  documentNo: string;
  title: string;
  category: string;
  description?: string | null | undefined;
  ownerPersonId?: string | null | undefined;
  reviewIntervalMonths: number;
}>;


export type CreateHrKarkunDocumentMutation = { createHrKarkunDocument: { _id: string | null } | null };

export type UpdateHrKarkunDocumentMutationVariables = Exact<{
  _id: string;
  version: number;
  documentNo: string;
  title: string;
  category: string;
  description?: string | null | undefined;
  ownerPersonId?: string | null | undefined;
  reviewIntervalMonths: number;
}>;


export type UpdateHrKarkunDocumentMutation = { updateHrKarkunDocument: { _id: string | null } | null };

export type MarkHrKarkunDocumentObsoleteMutationVariables = Exact<{
  _id: string;
}>;


export type MarkHrKarkunDocumentObsoleteMutation = { markHrKarkunDocumentObsolete: { _id: string | null } | null };

export type ReactivateHrKarkunDocumentMutationVariables = Exact<{
  _id: string;
}>;


export type ReactivateHrKarkunDocumentMutation = { reactivateHrKarkunDocument: { _id: string | null } | null };

export type RecordHrKarkunDocumentReviewMutationVariables = Exact<{
  _id: string;
  reviewedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type RecordHrKarkunDocumentReviewMutation = { recordHrKarkunDocumentReview: { _id: string | null } | null };

export type CreateHrKarkunDocumentRevisionMutationVariables = Exact<{
  documentId: string;
  changeSummary?: string | null | undefined;
}>;


export type CreateHrKarkunDocumentRevisionMutation = { createHrKarkunDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateHrKarkunDocumentRevisionMutationVariables = Exact<{
  _id: string;
  changeSummary?: string | null | undefined;
}>;


export type UpdateHrKarkunDocumentRevisionMutation = { updateHrKarkunDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SubmitHrKarkunDocumentRevisionMutationVariables = Exact<{
  _id: string;
  changeSummary?: string | null | undefined;
}>;


export type SubmitHrKarkunDocumentRevisionMutation = { submitHrKarkunDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type WithdrawHrKarkunDocumentRevisionMutationVariables = Exact<{
  _id: string;
}>;


export type WithdrawHrKarkunDocumentRevisionMutation = { withdrawHrKarkunDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ReturnHrKarkunDocumentRevisionMutationVariables = Exact<{
  _id: string;
  returnReason: string;
}>;


export type ReturnHrKarkunDocumentRevisionMutation = { returnHrKarkunDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ApproveHrKarkunDocumentRevisionMutationVariables = Exact<{
  _id: string;
  effectiveDate?: string | null | undefined;
}>;


export type ApproveHrKarkunDocumentRevisionMutation = { approveHrKarkunDocumentRevision: { _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SetHrKarkunDocumentAssignmentsMutationVariables = Exact<{
  documentId: string;
  dutyIds: Array<string | null | undefined> | string;
  teamIds: Array<string | null | undefined> | string;
  personIds: Array<string | null | undefined> | string;
}>;


export type SetHrKarkunDocumentAssignmentsMutation = { setHrKarkunDocumentAssignments: { _id: string | null } | null };

export type RecordHrKarkunDocumentAcknowledgementsMutationVariables = Exact<{
  documentId: string;
  personIds: Array<string | null | undefined> | string;
  acknowledgedOn?: string | null | undefined;
}>;


export type RecordHrKarkunDocumentAcknowledgementsMutation = { recordHrKarkunDocumentAcknowledgements: number | null };

export type RemoveHrKarkunDocumentAcknowledgementMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrKarkunDocumentAcknowledgementMutation = { removeHrKarkunDocumentAcknowledgement: number | null };

export type PagedHrKarkunDocumentKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunDocumentKarkunsQuery = { pagedHrKarkunDocumentKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedHrKarkunDocumentOwnersQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunDocumentOwnersQuery = { pagedHrKarkunDocumentOwners: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type HrKarkunDocumentRevisionContentQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunDocumentRevisionContentQuery = { hrKarkunDocumentRevisionById: { englishContent: string | null, urduContent: string | null, englishUpdatedAt: string | null, urduUpdatedAt: string | null, _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null, category: string | null, status: string | null, currentRevisionId: string | null } | null } | null };

export type SaveHrKarkunDocumentRevisionContentMutationVariables = Exact<{
  _id: string;
  version: number;
  englishContent?: string | null | undefined;
  urduContent?: string | null | undefined;
  inSync?: boolean | null | undefined;
}>;


export type SaveHrKarkunDocumentRevisionContentMutation = { saveHrKarkunDocumentRevisionContent: { englishContent: string | null, urduContent: string | null, englishUpdatedAt: string | null, urduUpdatedAt: string | null, _id: string | null, documentId: string | null, revisionNo: number | null, changeSummary: string | null, status: string | null, submittedAt: string | null, submittedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnReason: string | null, approvedAt: string | null, approvedBy: string | null, effectiveDate: string | null, supersededAt: string | null, withdrawnAt: string | null, withdrawnBy: string | null, version: number | null, hasContent: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ReviewHrKarkunDocumentContentMutationVariables = Exact<{
  documentId: string;
  content: string;
  language?: string | null | undefined;
}>;


export type ReviewHrKarkunDocumentContentMutation = { reviewHrKarkunDocumentContent: { review: string | null, warning: string | null } | null };

export type DutyPlanWeekQueryVariables = Exact<{
  dutyId: string;
  locationId: string;
}>;


export type DutyPlanWeekQuery = { dutyPlanWeek: { shifts: Array<{ _id: string | null, name: string | null, startTime: string | null, endTime: string | null } | null> | null, slots: Array<{ shiftId: string | null, teamId: string | null, teamName: string | null, startDate: string | null } | null> | null } | null };

export type DutyPlanDaysQueryVariables = Exact<{
  dutyId: string;
  locationId: string;
  startDate: string;
}>;


export type DutyPlanDaysQuery = { dutyPlanDays: { startDate: string | null, days: Array<{ date: string | null, dayOfWeek: string | null, locked: boolean | null, slots: Array<{ shiftId: string | null, shiftName: string | null, teamName: string | null, addedKarkunIds: Array<string | null> | null, absentKarkunIds: Array<string | null> | null, teamKarkuns: Array<{ karkunId: string | null, name: string | null, off: boolean | null, imageUrl: string | null, imageThumbnailUrl: string | null, attendance: string | null } | null> | null, addedKarkuns: Array<{ karkunId: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, attendance: string | null } | null> | null } | null> | null } | null> | null } | null };

export type SetDutyDayOverrideMutationVariables = Exact<{
  dutyId: string;
  locationId: string;
  shiftId: string;
  date: string;
  addedKarkunIds?: Array<string> | string | null | undefined;
  absentKarkunIds?: Array<string> | string | null | undefined;
}>;


export type SetDutyDayOverrideMutation = { setDutyDayOverride: boolean | null };

export type HrKarkunDutyCompetenceWarningsQueryVariables = Exact<{
  dutyId: string;
  karkunIds: Array<string | null | undefined> | string;
}>;


export type HrKarkunDutyCompetenceWarningsQuery = { hrKarkunDutyCompetenceWarnings: Array<{ karkunId: string | null, issues: Array<{ competencyId: string | null, requiredLevel: number | null, level: number | null, expiresOn: string | null, status: string | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null> | null };

export type HrKarkunInductionTemplateFieldsFragment = { _id: string | null, name: string | null, dutyIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, duties: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null };

export type AllHrKarkunInductionTemplatesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunInductionTemplatesQuery = { allHrKarkunInductionTemplates: Array<{ _id: string | null, name: string | null, dutyIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, duties: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null> | null };

export type CreateHrKarkunInductionTemplateMutationVariables = Exact<{
  name: string;
  dutyIds?: Array<string | null | undefined> | string | null | undefined;
  items: Array<Types.HrKarkunInductionTemplateItemInput | null | undefined> | Types.HrKarkunInductionTemplateItemInput;
  isActive: boolean;
}>;


export type CreateHrKarkunInductionTemplateMutation = { createHrKarkunInductionTemplate: { _id: string | null, name: string | null, dutyIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, duties: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type UpdateHrKarkunInductionTemplateMutationVariables = Exact<{
  _id: string;
  name: string;
  dutyIds?: Array<string | null | undefined> | string | null | undefined;
  items: Array<Types.HrKarkunInductionTemplateItemInput | null | undefined> | Types.HrKarkunInductionTemplateItemInput;
  isActive: boolean;
}>;


export type UpdateHrKarkunInductionTemplateMutation = { updateHrKarkunInductionTemplate: { _id: string | null, name: string | null, dutyIds: Array<string | null> | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, duties: Array<{ _id: string | null, name: string | null } | null> | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type RemoveHrKarkunInductionTemplateMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrKarkunInductionTemplateMutation = { removeHrKarkunInductionTemplate: number | null };

export type HrKarkunInductionFieldsFragment = { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null };

export type HrKarkunInductionQueryVariables = Exact<{
  personId: string;
}>;


export type HrKarkunInductionQuery = { hrKarkunInduction: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type StartHrKarkunInductionMutationVariables = Exact<{
  personId: string;
  templateId?: string | null | undefined;
  startedOn?: string | null | undefined;
}>;


export type StartHrKarkunInductionMutation = { startHrKarkunInduction: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type CompleteHrKarkunInductionItemMutationVariables = Exact<{
  _id: string;
  version: number;
  itemId: string;
  completedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type CompleteHrKarkunInductionItemMutation = { completeHrKarkunInductionItem: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type ReopenHrKarkunInductionItemMutationVariables = Exact<{
  _id: string;
  version: number;
  itemId: string;
}>;


export type ReopenHrKarkunInductionItemMutation = { reopenHrKarkunInductionItem: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type CancelHrKarkunInductionMutationVariables = Exact<{
  _id: string;
}>;


export type CancelHrKarkunInductionMutation = { cancelHrKarkunInduction: { _id: string | null, personId: string | null, templateId: string | null, templateName: string | null, startedOn: string | null, status: string | null, completedAt: string | null, version: number | null, items: Array<{ _id: string | null, title: string | null, documentId: string | null, courseId: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, course: { _id: string | null, title: string | null } | null } | null> | null } | null };

export type AddHrKarkunAttachmentMutationVariables = Exact<{
  _id: string;
  attachmentId: string;
}>;


export type AddHrKarkunAttachmentMutation = { addHrKarkunAttachment: { _id: string | null, karkunData: { attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null } | null };

export type CreateHrKarkunMutationVariables = Exact<{
  name: string;
  parentName?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  emailAddress?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  bloodGroup?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  ehadDate?: string | null | undefined;
  birthDate?: string | null | undefined;
  referenceName?: string | null | undefined;
}>;


export type CreateHrKarkunMutation = { createHrKarkun: { _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, emailAddress: string | null, currentAddress: string | null, permanentAddress: string | null, bloodGroup: string | null, educationalQualification: string | null, meansOfEarning: string | null, ehadDate: string | null, birthDate: string | null, referenceName: string | null } | null, karkunData: { lastTarteebDate: string | null, mehfilRaabta: string | null, msRaabta: string | null } | null } | null };

export type DeleteHrKarkunMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrKarkunMutation = { deleteHrKarkun: number | null };

export type HrKarkunByIdForKarkunsQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunByIdForKarkunsQuery = { hrKarkunById: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, imageUrl: string | null, contactNumber1: string | null, contactNumber2: string | null, emailAddress: string | null, currentAddress: string | null, permanentAddress: string | null, bloodGroup: string | null, educationalQualification: string | null, meansOfEarning: string | null, ehadDate: string | null, birthDate: string | null, deathDate: string | null, referenceName: string | null } | null, karkunData: { cityLocationId: string | null, mehfilLocationId: string | null, ehadKarkun: boolean | null, ehadPermissionDate: string | null, lastTarteebDate: string | null, mehfilRaabta: string | null, msRaabta: string | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null, teams: Array<{ _id: string | null, name: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null };

export type HrKarkunsByIdQueryVariables = Exact<{
  _ids: string;
}>;


export type HrKarkunsByIdQuery = { hrKarkunsById: Array<{ _id: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, imageUrl: string | null, contactNumber1: string | null, contactNumber2: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, name: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null> | null };

export type KarkunDutyAttendanceSheetQueryVariables = Exact<{
  karkunId: string;
}>;


export type KarkunDutyAttendanceSheetQuery = { karkunDutyAttendanceSheet: Array<{ _id: string | null, month: string | null, shiftName: string | null, daysOnDuty: number | null, presentCount: number | null, lateCount: number | null, absentCount: number | null, unmarkedCount: number | null, percentage: number | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null> | null };

export type PagedHrKarkunCandidatePeopleQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunCandidatePeopleQuery = { pagedHrKarkunCandidatePeople: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type HrKarkunsPagedHrKarkunsQueryVariables = Exact<{
  filter?: Types.KarkunFilter | null | undefined;
}>;


export type HrKarkunsPagedHrKarkunsQuery = { pagedHrKarkuns: { totalResults: number | null, data: Array<{ _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { lastTarteebDate: string | null, teams: Array<{ _id: string | null, name: string | null, duty: { _id: string | null, name: string | null } | null, members: Array<{ karkunId: string | null, isCoordinator: boolean | null } | null> | null } | null> | null } | null } | null> | null } | null };

export type PagedHrPickerKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrPickerKarkunsQuery = { pagedHrPickerKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PromoteHrKarkunMutationVariables = Exact<{
  _id: string;
  cityLocationId: string;
  mehfilLocationId?: string | null | undefined;
}>;


export type PromoteHrKarkunMutation = { promoteHrKarkun: { _id: string | null, isKarkun: boolean | null } | null };

export type RemoveHrKarkunAttachmentMutationVariables = Exact<{
  _id: string;
  attachmentId: string;
}>;


export type RemoveHrKarkunAttachmentMutation = { removeHrKarkunAttachment: { _id: string | null, karkunData: { attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null } | null };

export type SetHrKarkunProfileImageMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type SetHrKarkunProfileImageMutation = { setHrKarkunProfileImage: { _id: string | null, sharedData: { imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null };

export type UpdateHrKarkunMutationVariables = Exact<{
  _id: string;
  name: string;
  parentName?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  emailAddress?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  bloodGroup?: string | null | undefined;
  cityLocationId?: string | null | undefined;
  mehfilLocationId?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  ehadDate?: string | null | undefined;
  birthDate?: string | null | undefined;
  deathDate?: string | null | undefined;
  referenceName?: string | null | undefined;
}>;


export type UpdateHrKarkunMutation = { updateHrKarkun: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, emailAddress: string | null, currentAddress: string | null, permanentAddress: string | null, bloodGroup: string | null, educationalQualification: string | null, meansOfEarning: string | null, ehadDate: string | null, birthDate: string | null, deathDate: string | null, referenceName: string | null } | null, karkunData: { cityLocationId: string | null, mehfilLocationId: string | null, lastTarteebDate: string | null, mehfilRaabta: string | null, msRaabta: string | null } | null } | null };

export type CreateDutyLocationMutationVariables = Exact<{
  name: string;
  dutyId: string;
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
  attendanceGeofenceMeters?: number | null | undefined;
}>;


export type CreateDutyLocationMutation = { createDutyLocation: { _id: string | null, name: string | null, dutyId: string | null, latitude: number | null, longitude: number | null, attendanceGeofenceMeters: number | null } | null };

export type CreateDutyShiftMutationVariables = Exact<{
  name: string;
  urduName?: string | null | undefined;
  dutyId: string;
  startTime?: string | null | undefined;
  endTime?: string | null | undefined;
}>;


export type CreateDutyShiftMutation = { createDutyShift: { _id: string | null, name: string | null, urduName: string | null, dutyId: string | null, startTime: string | null, endTime: string | null } | null };

export type RemoveDutyLocationMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveDutyLocationMutation = { removeDutyLocation: number | null };

export type RemoveDutyShiftMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveDutyShiftMutation = { removeDutyShift: number | null };

export type UpdateDutyLocationMutationVariables = Exact<{
  id: string;
  name: string;
  dutyId: string;
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
  attendanceGeofenceMeters?: number | null | undefined;
}>;


export type UpdateDutyLocationMutation = { updateDutyLocation: { _id: string | null, name: string | null, dutyId: string | null, latitude: number | null, longitude: number | null, attendanceGeofenceMeters: number | null } | null };

export type UpdateDutyShiftMutationVariables = Exact<{
  _id: string;
  name: string;
  urduName?: string | null | undefined;
  dutyId: string;
  startTime?: string | null | undefined;
  endTime?: string | null | undefined;
}>;


export type UpdateDutyShiftMutation = { updateDutyShift: { _id: string | null, name: string | null, urduName: string | null, dutyId: string | null, startTime: string | null, endTime: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ListAllMsDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type ListAllMsDutiesQuery = { allMSDuties: Array<{ _id: string | null, name: string | null, urduName: string | null, description: string | null, canDelete: boolean | null, shifts: Array<{ _id: string | null, dutyId: string | null, name: string | null, urduName: string | null, startTime: string | null, endTime: string | null, canDelete: boolean | null } | null> | null, locations: Array<{ _id: string | null, dutyId: string | null, name: string | null, latitude: number | null, longitude: number | null, attendanceGeofenceMeters: number | null, canDelete: boolean | null } | null> | null, requirements: Array<{ competencyId: string | null, requiredLevel: number | null, isMandatory: boolean | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null> | null };

export type CreateDutyMutationVariables = Exact<{
  name: string;
  urduName?: string | null | undefined;
  isMehfilDuty: boolean;
  description?: string | null | undefined;
}>;


export type CreateDutyMutation = { createDuty: { _id: string | null, name: string | null, isMehfilDuty: boolean | null, description: string | null } | null };

export type UpdateDutyMutationVariables = Exact<{
  id: string;
  name: string;
  urduName?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type UpdateDutyMutation = { updateDuty: { _id: string | null } | null };

export type RemoveDutyMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveDutyMutation = { removeDuty: number | null };

export type HrKarkunNcrSummaryFieldsFragment = { _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null };

export type HrKarkunNcrFieldsFragment = { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null };

export type PagedHrKarkunNcrsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  severity?: string | null | undefined;
  source?: string | null | undefined;
  dutyId?: string | null | undefined;
  personId?: string | null | undefined;
  overdueActions?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunNcrsQuery = { pagedHrKarkunNcrs: { totalResults: number | null, data: Array<{ _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type HrKarkunNcrByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunNcrByIdQuery = { hrKarkunNcrById: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type CreateHrKarkunNcrMutationVariables = Exact<{
  title: string;
  raisedOn?: string | null | undefined;
  dutyId?: string | null | undefined;
  locationId?: string | null | undefined;
  personId?: string | null | undefined;
  source: string;
  severity: string;
  description: string;
  isRestricted?: boolean | null | undefined;
}>;


export type CreateHrKarkunNcrMutation = { createHrKarkunNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type UpdateHrKarkunNcrMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  raisedOn?: string | null | undefined;
  dutyId?: string | null | undefined;
  locationId?: string | null | undefined;
  personId?: string | null | undefined;
  source: string;
  severity: string;
  description: string;
  rootCause?: string | null | undefined;
  isRestricted?: boolean | null | undefined;
}>;


export type UpdateHrKarkunNcrMutation = { updateHrKarkunNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type AddHrKarkunNcrActionMutationVariables = Exact<{
  ncrId: string;
  description: string;
  ownerPersonId?: string | null | undefined;
  dueDate: string;
}>;


export type AddHrKarkunNcrActionMutation = { addHrKarkunNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type UpdateHrKarkunNcrActionMutationVariables = Exact<{
  ncrId: string;
  actionId: string;
  description: string;
  ownerPersonId?: string | null | undefined;
  dueDate: string;
}>;


export type UpdateHrKarkunNcrActionMutation = { updateHrKarkunNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type RemoveHrKarkunNcrActionMutationVariables = Exact<{
  ncrId: string;
  actionId: string;
}>;


export type RemoveHrKarkunNcrActionMutation = { removeHrKarkunNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type CompleteHrKarkunNcrActionMutationVariables = Exact<{
  ncrId: string;
  actionId: string;
  completedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type CompleteHrKarkunNcrActionMutation = { completeHrKarkunNcrAction: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type StartHrKarkunNcrInvestigationMutationVariables = Exact<{
  _id: string;
}>;


export type StartHrKarkunNcrInvestigationMutation = { startHrKarkunNcrInvestigation: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type PlanHrKarkunNcrActionsMutationVariables = Exact<{
  _id: string;
}>;


export type PlanHrKarkunNcrActionsMutation = { planHrKarkunNcrActions: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type MarkHrKarkunNcrImplementedMutationVariables = Exact<{
  _id: string;
}>;


export type MarkHrKarkunNcrImplementedMutation = { markHrKarkunNcrImplemented: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type VerifyHrKarkunNcrMutationVariables = Exact<{
  _id: string;
  effective: boolean;
  verifiedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type VerifyHrKarkunNcrMutation = { verifyHrKarkunNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type CloseHrKarkunNcrMutationVariables = Exact<{
  _id: string;
}>;


export type CloseHrKarkunNcrMutation = { closeHrKarkunNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type CancelHrKarkunNcrMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelHrKarkunNcrMutation = { cancelHrKarkunNcr: { description: string | null, rootCause: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, ncrNo: string | null, title: string | null, raisedOn: string | null, dutyId: string | null, locationId: string | null, personId: string | null, source: string | null, sourceRefId: string | null, severity: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, actions: Array<{ _id: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null } | null };

export type PagedHrKarkunNcrKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunNcrKarkunsQuery = { pagedHrKarkunNcrKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AddHrKarkunsGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddHrKarkunsGroupMemberMutation = { addHrKarkunsGroupMember: boolean | null };

export type AddHrKarkunsPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type AddHrKarkunsPermissionCommitteeMutation = { addHrKarkunsPermissionCommittee: boolean | null };

export type AddHrKarkunsPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type AddHrKarkunsPermissionGroupMutation = { addHrKarkunsPermissionGroup: boolean | null };

export type AddHrKarkunsPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  karkunId: string;
}>;


export type AddHrKarkunsPermissionUserMutation = { addHrKarkunsPermissionUser: boolean | null };

export type CreateHrKarkunsUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateHrKarkunsUserGroupMutation = { createHrKarkunsUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeleteHrKarkunsUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrKarkunsUserGroupMutation = { deleteHrKarkunsUserGroup: boolean | null };

export type HrKarkunsPermissionAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunsPermissionAssignmentsQuery = { hrKarkunsPermissionAssignments: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string, name: string } | null> | null, committees: Array<{ committeeId: string, name: string, locationName: string | null } | null> | null } | null> | null } | null> | null };

export type HrKarkunsUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type HrKarkunsUserGroupsQuery = { hrKarkunsUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type PagedHrKarkunsPermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunsPermissionKarkunsQuery = { pagedHrKarkunsPermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type RemoveHrKarkunsGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemoveHrKarkunsGroupMemberMutation = { removeHrKarkunsGroupMember: boolean | null };

export type RemoveHrKarkunsPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type RemoveHrKarkunsPermissionCommitteeMutation = { removeHrKarkunsPermissionCommittee: boolean | null };

export type RemoveHrKarkunsPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type RemoveHrKarkunsPermissionGroupMutation = { removeHrKarkunsPermissionGroup: boolean | null };

export type RemoveHrKarkunsPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  userId: string;
}>;


export type RemoveHrKarkunsPermissionUserMutation = { removeHrKarkunsPermissionUser: boolean | null };

export type UpdateHrKarkunsUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdateHrKarkunsUserGroupMutation = { updateHrKarkunsUserGroup: { _id: string, name: string, description: string | null } | null };

export type HrKarkunQmsDashboardQueryVariables = Exact<{
  dutyId?: string | null | undefined;
}>;


export type HrKarkunQmsDashboardQuery = { hrKarkunQmsDashboard: { asOf: string | null, activeKarkuns: number | null, competence: { required: number | null, met: number | null, coveragePercent: number | null, expiring: number | null, expired: number | null, missing: number | null } | null, perDuty: Array<{ dutyId: string | null, karkuns: number | null, required: number | null, met: number | null, coveragePercent: number | null, missing: number | null, expiring: number | null, expired: number | null, attendance: { marked: number | null, presentPercent: number | null, latePercent: number | null, absentPercent: number | null } | null, duty: { _id: string | null, name: string | null } | null } | null> | null, training: { sessionsCompleted: number | null, karkunsTrained: number | null } | null, documents: { active: number | null, audience: number | null, acknowledged: number | null, acknowledgementPercent: number | null, reviewDue: number | null } | null, inductions: { open: number | null, overdue: number | null } | null, capa: { openNcrs: number | null, awaitingClosure: number | null, overdueActions: number | null } | null, attendance: { fromDate: string | null, toDate: string | null, marked: number | null, present: number | null, late: number | null, absent: number | null, presentPercent: number | null, latePercent: number | null, absentPercent: number | null, karkunsWithoutDuty: number | null } | null, alerts: Array<{ key: string | null, count: number | null, message: string | null } | null> | null } | null };

export type HrKarkunServiceAttendanceFieldsFragment = { daysOnDuty: number | null, shifts: number | null, present: number | null, late: number | null, absent: number | null, unmarked: number | null, reliabilityPercent: number | null };

export type HrKarkunServiceRecordQueryVariables = Exact<{
  personId: string;
}>;


export type HrKarkunServiceRecordQuery = { hrKarkunServiceRecord: { personId: string | null, currentCompetences: number | null, inductionsCompleted: number | null, teams: Array<{ teamId: string | null, teamName: string | null, dutyId: string | null, locationId: string | null, shiftId: string | null, isCoordinator: boolean | null, duty: { _id: string | null, name: string | null } | null, location: { _id: string | null, name: string | null } | null, shift: { _id: string | null, name: string | null } | null } | null> | null, attendance: { firstDutyDate: string | null, lastDutyDate: string | null, allTime: { daysOnDuty: number | null, shifts: number | null, present: number | null, late: number | null, absent: number | null, unmarked: number | null, reliabilityPercent: number | null } | null, lastTwelveMonths: { daysOnDuty: number | null, shifts: number | null, present: number | null, late: number | null, absent: number | null, unmarked: number | null, reliabilityPercent: number | null } | null } | null, training: { sessionsAttended: number | null, sessionsPassed: number | null, sessions: Array<{ sessionId: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, attendance: string | null, result: string | null } | null> | null } | null, documents: { applicable: number | null, acknowledged: number | null } | null } | null };

export type HrKarkunSopRuleParamsFieldsFragment = { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null };

export type HrKarkunSopRuleFieldsFragment = { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null };

export type HrKarkunSopRulesQueryVariables = Exact<{
  documentId?: string | null | undefined;
  status?: string | null | undefined;
}>;


export type HrKarkunSopRulesQuery = { hrKarkunSopRules: Array<{ _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null> | null };

export type PagedHrKarkunSopFindingsQueryVariables = Exact<{
  documentId?: string | null | undefined;
  ruleId?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunSopFindingsQuery = { pagedHrKarkunSopFindings: { totalResults: number | null, data: Array<{ _id: string | null, ruleId: string | null, ruleTitle: string | null, documentId: string | null, refType: string | null, refId: string | null, label: string | null, details: string | null, status: string | null, firstFoundAt: string | null, lastFoundAt: string | null, dismissedAt: string | null, dismissedBy: string | null, dismissReason: string | null, ncrId: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, ncr: { _id: string | null, ncrNo: string | null, status: string | null } | null } | null> | null } | null };

export type ExtractHrKarkunSopRulesMutationVariables = Exact<{
  documentId: string;
}>;


export type ExtractHrKarkunSopRulesMutation = { extractHrKarkunSopRules: { warning: string | null, proposals: Array<{ title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, error: string | null, testCount: number | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null> | null } | null };

export type CreateHrKarkunSopRulesMutationVariables = Exact<{
  documentId: string;
  rules: Array<Types.HrKarkunSopRuleInput> | Types.HrKarkunSopRuleInput;
  fromAi?: boolean | null | undefined;
}>;


export type CreateHrKarkunSopRulesMutation = { createHrKarkunSopRules: Array<{ _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null> | null };

export type UpdateHrKarkunSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
  values: Types.HrKarkunSopRuleInput;
}>;


export type UpdateHrKarkunSopRuleMutation = { updateHrKarkunSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null };

export type TestHrKarkunSopRuleMutationVariables = Exact<{
  documentId: string;
  values: Types.HrKarkunSopRuleInput;
}>;


export type TestHrKarkunSopRuleMutation = { testHrKarkunSopRule: { count: number | null, sample: Array<string | null> | null } | null };

export type ApproveHrKarkunSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type ApproveHrKarkunSopRuleMutation = { approveHrKarkunSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null };

export type RetireHrKarkunSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type RetireHrKarkunSopRuleMutation = { retireHrKarkunSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null };

export type RestoreHrKarkunSopRuleMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type RestoreHrKarkunSopRuleMutation = { restoreHrKarkunSopRule: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null };

export type DeleteHrKarkunSopRuleMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteHrKarkunSopRuleMutation = { deleteHrKarkunSopRule: boolean | null };

export type MarkHrKarkunSopRuleReviewedMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type MarkHrKarkunSopRuleReviewedMutation = { markHrKarkunSopRuleReviewed: { _id: string | null, documentId: string | null, revisionId: string | null, needsReview: boolean | null, title: string | null, clause: string | null, description: string | null, kind: string | null, checkType: string | null, collection: string | null, pipeline: string | null, status: string | null, fromAi: boolean | null, approvedAt: string | null, approvedBy: string | null, lastRunAt: string | null, lastFindingCount: number | null, lastError: string | null, openFindingCount: number | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, document: { _id: string | null, documentNo: string | null, title: string | null } | null, params: { dutyIds: Array<string | null> | null, documentId: string | null, courseId: string | null, months: number | null, days: number | null, severity: string | null } | null } | null };

export type CheckHrKarkunSopRulesMutationVariables = Exact<{
  ruleId?: string | null | undefined;
}>;


export type CheckHrKarkunSopRulesMutation = { checkHrKarkunSopRules: { rules: number | null, findings: number | null, failed: number | null } | null };

export type DismissHrKarkunSopFindingMutationVariables = Exact<{
  _id: string;
  reason?: string | null | undefined;
}>;


export type DismissHrKarkunSopFindingMutation = { dismissHrKarkunSopFinding: { _id: string | null, status: string | null } | null };

export type ReopenHrKarkunSopFindingMutationVariables = Exact<{
  _id: string;
}>;


export type ReopenHrKarkunSopFindingMutation = { reopenHrKarkunSopFinding: { _id: string | null, status: string | null } | null };

export type RaiseKarkunNcrFromSopFindingMutationVariables = Exact<{
  _id: string;
  severity: string;
  description?: string | null | undefined;
}>;


export type RaiseKarkunNcrFromSopFindingMutation = { raiseKarkunNcrFromSopFinding: { _id: string | null, ncrNo: string | null } | null };

export type ListAllTeamsQueryVariables = Exact<{ [key: string]: never; }>;


export type ListAllTeamsQuery = { allTeams: Array<{ _id: string | null, name: string | null, description: string | null, dutyId: string | null, members: Array<{ karkunId: string | null, isCoordinator: boolean | null, daysOfWeek: Array<string | null> | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null } | null } | null } | null> | null, duty: { _id: string | null, name: string | null } | null, assignment: { locationId: string | null, shiftId: string | null, startDate: string | null, location: { _id: string | null, name: string | null } | null, shift: { _id: string | null, name: string | null } | null } | null } | null> | null };

export type CreateTeamMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
  dutyId: string;
  locationId?: string | null | undefined;
  shiftId?: string | null | undefined;
}>;


export type CreateTeamMutation = { createTeam: { _id: string | null, name: string | null } | null };

export type UpdateTeamMutationVariables = Exact<{
  id: string;
  name: string;
  description?: string | null | undefined;
  dutyId: string;
  locationId?: string | null | undefined;
  shiftId?: string | null | undefined;
}>;


export type UpdateTeamMutation = { updateTeam: { _id: string | null, name: string | null } | null };

export type RemoveTeamMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveTeamMutation = { removeTeam: number | null };

export type AddTeamMemberMutationVariables = Exact<{
  teamId: string;
  karkunId: string;
  daysOfWeek: Array<string> | string;
}>;


export type AddTeamMemberMutation = { addTeamMember: { _id: string | null } | null };

export type RemoveTeamMemberMutationVariables = Exact<{
  teamId: string;
  karkunId: string;
}>;


export type RemoveTeamMemberMutation = { removeTeamMember: { _id: string | null } | null };

export type AddTeamCoordinatorMutationVariables = Exact<{
  teamId: string;
  karkunId: string;
}>;


export type AddTeamCoordinatorMutation = { addTeamCoordinator: { _id: string | null } | null };

export type RemoveTeamCoordinatorMutationVariables = Exact<{
  teamId: string;
  karkunId: string;
}>;


export type RemoveTeamCoordinatorMutation = { removeTeamCoordinator: { _id: string | null } | null };

export type UpdateTeamMemberDaysMutationVariables = Exact<{
  teamId: string;
  karkunId: string;
  daysOfWeek: Array<string> | string;
}>;


export type UpdateTeamMemberDaysMutation = { updateTeamMemberDays: { _id: string | null } | null };

export type HrKarkunTrainingCourseFieldsFragment = { _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null };

export type AllHrKarkunTrainingCoursesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllHrKarkunTrainingCoursesQuery = { allHrKarkunTrainingCourses: Array<{ _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null } | null> | null };

export type CreateHrKarkunTrainingCourseMutationVariables = Exact<{
  title: string;
  description?: string | null | undefined;
  competencies: Array<Types.HrKarkunTrainingCourseCompetencyInput | null | undefined> | Types.HrKarkunTrainingCourseCompetencyInput;
  durationHours?: number | null | undefined;
  deliveryType: string;
  isActive: boolean;
}>;


export type CreateHrKarkunTrainingCourseMutation = { createHrKarkunTrainingCourse: { _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null } | null };

export type UpdateHrKarkunTrainingCourseMutationVariables = Exact<{
  _id: string;
  title: string;
  description?: string | null | undefined;
  competencies: Array<Types.HrKarkunTrainingCourseCompetencyInput | null | undefined> | Types.HrKarkunTrainingCourseCompetencyInput;
  durationHours?: number | null | undefined;
  deliveryType: string;
  isActive: boolean;
}>;


export type UpdateHrKarkunTrainingCourseMutation = { updateHrKarkunTrainingCourse: { _id: string | null, title: string | null, description: string | null, durationHours: number | null, deliveryType: string | null, isActive: boolean | null, usedCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null, isActive: boolean | null } | null } | null> | null } | null };

export type RemoveHrKarkunTrainingCourseMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveHrKarkunTrainingCourseMutation = { removeHrKarkunTrainingCourse: number | null };

export type HrKarkunTrainingSessionSummaryFieldsFragment = { _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type PagedHrKarkunTrainingSessionsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  courseId?: string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunTrainingSessionsQuery = { pagedHrKarkunTrainingSessions: { totalResults: number | null, data: Array<{ _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type HrKarkunTrainingSessionFieldsFragment = { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type HrKarkunTrainingSessionByIdQueryVariables = Exact<{
  _id: string;
}>;


export type HrKarkunTrainingSessionByIdQuery = { hrKarkunTrainingSessionById: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type HrKarkunTrainingSessionsByPersonIdQueryVariables = Exact<{
  personId: string;
}>;


export type HrKarkunTrainingSessionsByPersonIdQuery = { hrKarkunTrainingSessionsByPersonId: Array<{ _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null } | null> | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type CreateHrKarkunTrainingSessionMutationVariables = Exact<{
  courseId: string;
  title?: string | null | undefined;
  scheduledOn: string;
  endsOn?: string | null | undefined;
  trainerPersonId?: string | null | undefined;
  trainerName?: string | null | undefined;
  venue?: string | null | undefined;
  remarks?: string | null | undefined;
  attendeePersonIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type CreateHrKarkunTrainingSessionMutation = { createHrKarkunTrainingSession: { _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null } | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type UpdateHrKarkunTrainingSessionMutationVariables = Exact<{
  _id: string;
  version: number;
  title?: string | null | undefined;
  scheduledOn: string;
  endsOn?: string | null | undefined;
  trainerPersonId?: string | null | undefined;
  trainerName?: string | null | undefined;
  venue?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type UpdateHrKarkunTrainingSessionMutation = { updateHrKarkunTrainingSession: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type AddHrKarkunTrainingAttendeesMutationVariables = Exact<{
  _id: string;
  personIds: Array<string | null | undefined> | string;
}>;


export type AddHrKarkunTrainingAttendeesMutation = { addHrKarkunTrainingAttendees: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type RemoveHrKarkunTrainingAttendeeMutationVariables = Exact<{
  _id: string;
  personId: string;
}>;


export type RemoveHrKarkunTrainingAttendeeMutation = { removeHrKarkunTrainingAttendee: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CompleteHrKarkunTrainingSessionMutationVariables = Exact<{
  _id: string;
  version: number;
  results: Array<Types.HrKarkunTrainingAttendeeResultInput | null | undefined> | Types.HrKarkunTrainingAttendeeResultInput;
}>;


export type CompleteHrKarkunTrainingSessionMutation = { completeHrKarkunTrainingSession: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CancelHrKarkunTrainingSessionMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelHrKarkunTrainingSessionMutation = { cancelHrKarkunTrainingSession: { remarks: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, courseId: string | null, title: string | null, scheduledOn: string | null, endsOn: string | null, trainerPersonId: string | null, trainerName: string | null, venue: string | null, status: string | null, attendeeCount: number | null, version: number | null, course: { _id: string | null, title: string | null, competencies: Array<{ competencyId: string | null, level: number | null, competency: { _id: string | null, name: string | null } | null } | null> | null } | null, attendees: Array<{ personId: string | null, attendance: string | null, result: string | null, score: number | null, remarks: string | null, person: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null } | null> | null, trainer: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type HrKarkunTrainingNeedsQueryVariables = Exact<{
  dutyId?: string | null | undefined;
}>;


export type HrKarkunTrainingNeedsQuery = { hrKarkunTrainingNeeds: Array<{ courseId: string | null, course: { _id: string | null, title: string | null } | null, people: Array<{ personId: string | null, competencyIds: Array<string | null> | null, person: { _id: string | null, sharedData: { name: string | null } | null, karkunData: { teams: Array<{ _id: string | null, duty: { _id: string | null, name: string | null } | null } | null> | null } | null } | null, competencies: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null } | null> | null };

export type PagedHrKarkunTrainingKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunTrainingKarkunsQuery = { pagedHrKarkunTrainingKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PagedHrKarkunTrainingTrainersQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedHrKarkunTrainingTrainersQuery = { pagedHrKarkunTrainingTrainers: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type CreateMehfilCoordinationKarkunMutationVariables = Exact<{
  name: string;
  parentName?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  emailAddress?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  cityLocationId: string;
  mehfilLocationId?: string | null | undefined;
  bloodGroup?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  ehadDate?: string | null | undefined;
  birthDate?: string | null | undefined;
  referenceName?: string | null | undefined;
}>;


export type CreateMehfilCoordinationKarkunMutation = { createMehfilCoordinationKarkun: { _id: string | null } | null };

export type DeleteMehfilCoordinationKarkunMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteMehfilCoordinationKarkunMutation = { deleteMehfilCoordinationKarkun: number | null };

export type MehfilCoordinationKarkunByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MehfilCoordinationKarkunByIdQuery = { mehfilCoordinationKarkunById: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, imageUrl: string | null, contactNumber1: string | null, contactNumber2: string | null, emailAddress: string | null, currentAddress: string | null, permanentAddress: string | null, bloodGroup: string | null, educationalQualification: string | null, meansOfEarning: string | null, ehadDate: string | null, birthDate: string | null, deathDate: string | null, referenceName: string | null } | null, karkunData: { cityLocationId: string | null, mehfilLocationId: string | null, ehadKarkun: boolean | null, ehadPermissionDate: string | null, lastTarteebDate: string | null, mehfilRaabta: string | null, msRaabta: string | null, cityLocation: { _id: string | null, name: string | null } | null, mehfilLocation: { _id: string | null, name: string | null } | null } | null } | null };

export type PagedMehfilCoordinationKarkunCandidatePeopleQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedMehfilCoordinationKarkunCandidatePeopleQuery = { pagedMehfilCoordinationKarkunCandidatePeople: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type MehfilCoordinationPagedKarkunsQueryVariables = Exact<{
  filter?: Types.MehfilCoordinationKarkunFilter | null | undefined;
}>;


export type MehfilCoordinationPagedKarkunsQuery = { pagedMehfilCoordinationKarkuns: { totalResults: number | null, data: Array<{ _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { cityLocation: { _id: string | null, name: string | null } | null, mehfilLocation: { _id: string | null, name: string | null } | null } | null } | null> | null } | null };

export type PromoteMehfilCoordinationKarkunMutationVariables = Exact<{
  _id: string;
  cityLocationId: string;
  mehfilLocationId?: string | null | undefined;
}>;


export type PromoteMehfilCoordinationKarkunMutation = { promoteMehfilCoordinationKarkun: { _id: string | null, isKarkun: boolean | null } | null };

export type SetMehfilCoordinationKarkunProfileImageMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type SetMehfilCoordinationKarkunProfileImageMutation = { setMehfilCoordinationKarkunProfileImage: { _id: string | null, sharedData: { imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null };

export type UpdateMehfilCoordinationKarkunMutationVariables = Exact<{
  _id: string;
  name: string;
  parentName?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  emailAddress?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  bloodGroup?: string | null | undefined;
  cityLocationId: string;
  mehfilLocationId?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  ehadDate?: string | null | undefined;
  birthDate?: string | null | undefined;
  deathDate?: string | null | undefined;
  referenceName?: string | null | undefined;
}>;


export type UpdateMehfilCoordinationKarkunMutation = { updateMehfilCoordinationKarkun: { _id: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AllMehfilCoordinationLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllMehfilCoordinationLocationsQuery = { allMehfilCoordinationLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null, allParentIds: Array<string | null> | null, committees: Array<{ _id: string | null, name: string | null } | null> | null } | null> | null };

export type MehfilCoordinationLocationByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MehfilCoordinationLocationByIdQuery = { mehfilCoordinationLocationById: { _id: string | null, name: string | null, type: string | null, parentId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, mehfilDetails: { address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, latitude: number | null, longitude: number | null, attendanceGeofenceMeters: number | null } | null, committees: Array<{ _id: string | null, name: string | null, color: string | null, memberCount: number | null, guestCount: number | null, observerCount: number | null } | null> | null } | null };

export type CreateMehfilCoordinationLocationMutationVariables = Exact<{
  name: string;
  type: string;
  parentId?: string | null | undefined;
}>;


export type CreateMehfilCoordinationLocationMutation = { createMehfilCoordinationLocation: { _id: string | null, name: string | null } | null };

export type UpdateMehfilCoordinationLocationMutationVariables = Exact<{
  _id: string;
  name: string;
  parentId?: string | null | undefined;
  mehfilDetails?: Types.OrgLocationMehfilDetailsInput | null | undefined;
}>;


export type UpdateMehfilCoordinationLocationMutation = { updateMehfilCoordinationLocation: { _id: string | null, name: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AddMehfilCoordinationGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddMehfilCoordinationGroupMemberMutation = { addMehfilCoordinationGroupMember: boolean | null };

export type AddMehfilCoordinationPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type AddMehfilCoordinationPermissionCommitteeMutation = { addMehfilCoordinationPermissionCommittee: boolean | null };

export type AddMehfilCoordinationPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type AddMehfilCoordinationPermissionGroupMutation = { addMehfilCoordinationPermissionGroup: boolean | null };

export type AddMehfilCoordinationPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  karkunId: string;
}>;


export type AddMehfilCoordinationPermissionUserMutation = { addMehfilCoordinationPermissionUser: boolean | null };

export type CreateMehfilCoordinationUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateMehfilCoordinationUserGroupMutation = { createMehfilCoordinationUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeleteMehfilCoordinationUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteMehfilCoordinationUserGroupMutation = { deleteMehfilCoordinationUserGroup: boolean | null };

export type PagedMehfilCoordinationPermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedMehfilCoordinationPermissionKarkunsQuery = { pagedMehfilCoordinationPermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type MehfilCoordinationPermissionAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type MehfilCoordinationPermissionAssignmentsQuery = { mehfilCoordinationPermissionAssignments: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string, name: string } | null> | null, committees: Array<{ committeeId: string, name: string, locationName: string | null } | null> | null } | null> | null } | null> | null };

export type RemoveMehfilCoordinationGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemoveMehfilCoordinationGroupMemberMutation = { removeMehfilCoordinationGroupMember: boolean | null };

export type RemoveMehfilCoordinationPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type RemoveMehfilCoordinationPermissionCommitteeMutation = { removeMehfilCoordinationPermissionCommittee: boolean | null };

export type RemoveMehfilCoordinationPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type RemoveMehfilCoordinationPermissionGroupMutation = { removeMehfilCoordinationPermissionGroup: boolean | null };

export type RemoveMehfilCoordinationPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  userId: string;
}>;


export type RemoveMehfilCoordinationPermissionUserMutation = { removeMehfilCoordinationPermissionUser: boolean | null };

export type UpdateMehfilCoordinationUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdateMehfilCoordinationUserGroupMutation = { updateMehfilCoordinationUserGroup: { _id: string, name: string, description: string | null } | null };

export type MehfilCoordinationUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type MehfilCoordinationUserGroupsQuery = { mehfilCoordinationUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type AllMehfilCoordinationTeamMembersQueryVariables = Exact<{ [key: string]: never; }>;


export type AllMehfilCoordinationTeamMembersQuery = { allMehfilCoordinationTeamMembers: Array<{ _id: string, personId: string, createdAt: string | null, person: { _id: string | null, isKarkun: boolean | null, deletedAt: string | null, sharedData: { name: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, karkunData: { cityLocation: { _id: string | null, name: string | null } | null, mehfilLocation: { _id: string | null, name: string | null } | null } | null } | null } | null> | null };

export type PagedMehfilCoordinationTeamKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedMehfilCoordinationTeamKarkunsQuery = { pagedMehfilCoordinationTeamKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AddMehfilCoordinationTeamMemberMutationVariables = Exact<{
  personId: string;
}>;


export type AddMehfilCoordinationTeamMemberMutation = { addMehfilCoordinationTeamMember: { _id: string, personId: string } | null };

export type RemoveMehfilCoordinationTeamMemberMutationVariables = Exact<{
  personId: string;
}>;


export type RemoveMehfilCoordinationTeamMemberMutation = { removeMehfilCoordinationTeamMember: number | null };

export type MehfilCoordinationVisitActionItemFieldsFragment = { _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null };

export type MehfilCoordinationVisitLocationFieldsFragment = { _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> };

export type MehfilCoordinationVisitSummaryFieldsFragment = { _id: string, title: string, startDate: string, endDate: string, status: string, phase: string, openActionItemCount: number, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, locationId: string, visitDate: string, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> };

export type MehfilCoordinationVisitFieldsFragment = { _id: string, title: string, purpose: string | null, startDate: string, endDate: string, travelArrangements: string | null, status: string, phase: string, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, version: number, openActionItemCount: number, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> }>, actionItems: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> };

export type MehfilCoordinationVisitByIdQueryVariables = Exact<{
  _id: string;
}>;


export type MehfilCoordinationVisitByIdQuery = { mehfilCoordinationVisitById: { _id: string, title: string, purpose: string | null, startDate: string, endDate: string, travelArrangements: string | null, status: string, phase: string, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, version: number, openActionItemCount: number, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> }>, actionItems: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> } | null };

export type PagedMehfilCoordinationVisitsQueryVariables = Exact<{
  filter?: Types.MehfilCoordinationVisitFilter | null | undefined;
}>;


export type PagedMehfilCoordinationVisitsQuery = { pagedMehfilCoordinationVisits: { totalResults: number | null, data: Array<{ _id: string, title: string, startDate: string, endDate: string, status: string, phase: string, openActionItemCount: number, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, locationId: string, visitDate: string, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> } | null> | null } | null };

export type MehfilCoordinationVisitCalendarQueryVariables = Exact<{
  dateFrom: string;
  dateTo: string;
}>;


export type MehfilCoordinationVisitCalendarQuery = { mehfilCoordinationVisitCalendar: Array<{ _id: string, title: string, startDate: string, endDate: string, status: string, phase: string, openActionItemCount: number, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, locationId: string, visitDate: string, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> }> | null };

export type PagedMehfilCoordinationVisitActionItemsQueryVariables = Exact<{
  filter?: Types.MehfilCoordinationVisitActionItemFilter | null | undefined;
}>;


export type PagedMehfilCoordinationVisitActionItemsQuery = { pagedMehfilCoordinationVisitActionItems: { totalResults: number | null, data: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, visit: { _id: string, title: string, startDate: string, endDate: string, status: string } | null, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null } | null> | null } | null };

export type PagedMehfilCoordinationVisitKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  locationId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedMehfilCoordinationVisitKarkunsQuery = { pagedMehfilCoordinationVisitKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type CreateMehfilCoordinationVisitMutationVariables = Exact<{
  values: Types.MehfilCoordinationVisitInput;
}>;


export type CreateMehfilCoordinationVisitMutation = { createMehfilCoordinationVisit: { _id: string } | null };

export type UpdateMehfilCoordinationVisitMutationVariables = Exact<{
  _id: string;
  version: number;
  values: Types.MehfilCoordinationVisitInput;
}>;


export type UpdateMehfilCoordinationVisitMutation = { updateMehfilCoordinationVisit: { _id: string, title: string, purpose: string | null, startDate: string, endDate: string, travelArrangements: string | null, status: string, phase: string, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, version: number, openActionItemCount: number, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> }>, actionItems: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> } | null };

export type CompleteMehfilCoordinationVisitMutationVariables = Exact<{
  _id: string;
}>;


export type CompleteMehfilCoordinationVisitMutation = { completeMehfilCoordinationVisit: { _id: string, title: string, purpose: string | null, startDate: string, endDate: string, travelArrangements: string | null, status: string, phase: string, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, version: number, openActionItemCount: number, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> }>, actionItems: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> } | null };

export type CancelMehfilCoordinationVisitMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type CancelMehfilCoordinationVisitMutation = { cancelMehfilCoordinationVisit: { _id: string, title: string, purpose: string | null, startDate: string, endDate: string, travelArrangements: string | null, status: string, phase: string, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, version: number, openActionItemCount: number, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> }>, actionItems: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> } | null };

export type ReopenMehfilCoordinationVisitMutationVariables = Exact<{
  _id: string;
}>;


export type ReopenMehfilCoordinationVisitMutation = { reopenMehfilCoordinationVisit: { _id: string, title: string, purpose: string | null, startDate: string, endDate: string, travelArrangements: string | null, status: string, phase: string, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, version: number, openActionItemCount: number, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, travellers: Array<{ personId: string, isLead: boolean, person: { _id: string | null, sharedData: { name: string | null } | null } | null }>, locations: Array<{ _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> }>, actionItems: Array<{ _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null }> } | null };

export type DeleteMehfilCoordinationVisitMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteMehfilCoordinationVisitMutation = { deleteMehfilCoordinationVisit: boolean | null };

export type AddMehfilCoordinationVisitLocationMutationVariables = Exact<{
  visitId: string;
  values: Types.MehfilCoordinationVisitLocationInput;
}>;


export type AddMehfilCoordinationVisitLocationMutation = { addMehfilCoordinationVisitLocation: { _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> } | null };

export type UpdateMehfilCoordinationVisitLocationMutationVariables = Exact<{
  _id: string;
  version: number;
  values: Types.MehfilCoordinationVisitLocationInput;
}>;


export type UpdateMehfilCoordinationVisitLocationMutation = { updateMehfilCoordinationVisitLocation: { _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> } | null };

export type SetMehfilCoordinationVisitLocationStatusMutationVariables = Exact<{
  _id: string;
  status: string;
  reason?: string | null | undefined;
}>;


export type SetMehfilCoordinationVisitLocationStatusMutation = { setMehfilCoordinationVisitLocationStatus: { _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> } | null };

export type SetMehfilCoordinationVisitPersonMetMutationVariables = Exact<{
  _id: string;
  personId: string;
  met?: boolean | null | undefined;
}>;


export type SetMehfilCoordinationVisitPersonMetMutation = { setMehfilCoordinationVisitPersonMet: { _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> } | null };

export type SetMehfilCoordinationVisitLocationNotesMutationVariables = Exact<{
  _id: string;
  notes?: string | null | undefined;
  previousUpdatedAt?: string | null | undefined;
}>;


export type SetMehfilCoordinationVisitLocationNotesMutation = { setMehfilCoordinationVisitLocationNotes: { _id: string, visitId: string, locationId: string, visitDate: string, visitTime: string | null, othersMet: string | null, remarks: string | null, status: string, skipReason: string | null, notes: string | null, notesUpdatedAt: string | null, notesUpdatedBy: string | null, version: number, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null, people: Array<{ personId: string, met: boolean | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null }> } | null };

export type RemoveMehfilCoordinationVisitLocationMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveMehfilCoordinationVisitLocationMutation = { removeMehfilCoordinationVisitLocation: boolean | null };

export type CreateMehfilCoordinationVisitActionItemMutationVariables = Exact<{
  visitLocationId: string;
  values: Types.MehfilCoordinationVisitActionItemInput;
}>;


export type CreateMehfilCoordinationVisitActionItemMutation = { createMehfilCoordinationVisitActionItem: { _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null } | null };

export type UpdateMehfilCoordinationVisitActionItemMutationVariables = Exact<{
  _id: string;
  values: Types.MehfilCoordinationVisitActionItemInput;
}>;


export type UpdateMehfilCoordinationVisitActionItemMutation = { updateMehfilCoordinationVisitActionItem: { _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null } | null };

export type SetMehfilCoordinationVisitActionItemStatusMutationVariables = Exact<{
  _id: string;
  status: string;
}>;


export type SetMehfilCoordinationVisitActionItemStatusMutation = { setMehfilCoordinationVisitActionItemStatus: { _id: string, visitId: string, visitLocationId: string, locationId: string, title: string, description: string | null, assigneeId: string | null, dueDate: string | null, status: string, isOverdue: boolean, assignee: { _id: string | null, sharedData: { name: string | null } | null } | null, location: { _id: string, name: string | null, type: string | null, cityName: string | null } | null } | null };

export type DeleteMehfilCoordinationVisitActionItemMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteMehfilCoordinationVisitActionItemMutation = { deleteMehfilCoordinationVisitActionItem: boolean | null };

export type PagedMehfilCoordinationVisitTravellerKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedMehfilCoordinationVisitTravellerKarkunsQuery = { pagedMehfilCoordinationVisitTravellerKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type CreatePurchasingCatalogItemMutationVariables = Exact<{
  name: string;
  unit: string;
  category?: string | null | undefined;
  company?: string | null | undefined;
  description?: string | null | undefined;
  defaultUnitPrice?: number | null | undefined;
}>;


export type CreatePurchasingCatalogItemMutation = { createPurchasingCatalogItem: { _id: string | null } | null };

export type PagedPurchasingCatalogItemsQueryVariables = Exact<{
  search?: string | null | undefined;
  isActive?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingCatalogItemsQuery = { pagedPurchasingCatalogItems: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, unit: string | null, category: string | null, company: string | null, imageUrl: string | null, defaultUnitPrice: number | null, lastUnitPrice: number | null, isActive: boolean | null } | null> | null } | null };

export type PurchasingCatalogItemByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingCatalogItemByIdQuery = { purchasingCatalogItemById: { _id: string | null, name: string | null, unit: string | null, category: string | null, company: string | null, imageUrl: string | null, description: string | null, defaultUnitPrice: number | null, lastUnitPrice: number | null, isActive: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type RemovePurchasingCatalogItemImageMutationVariables = Exact<{
  _id: string;
}>;


export type RemovePurchasingCatalogItemImageMutation = { removePurchasingCatalogItemImage: { _id: string | null, imageUrl: string | null } | null };

export type RemovePurchasingCatalogItemMutationVariables = Exact<{
  _id: string;
}>;


export type RemovePurchasingCatalogItemMutation = { removePurchasingCatalogItem: boolean | null };

export type SetPurchasingCatalogItemActiveMutationVariables = Exact<{
  _id: string;
  isActive: boolean;
}>;


export type SetPurchasingCatalogItemActiveMutation = { setPurchasingCatalogItemActive: { _id: string | null, isActive: boolean | null } | null };

export type SetPurchasingCatalogItemImageMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type SetPurchasingCatalogItemImageMutation = { setPurchasingCatalogItemImage: { _id: string | null, imageUrl: string | null } | null };

export type UpdatePurchasingCatalogItemMutationVariables = Exact<{
  _id: string;
  name: string;
  unit: string;
  category?: string | null | undefined;
  company?: string | null | undefined;
  description?: string | null | undefined;
  defaultUnitPrice?: number | null | undefined;
}>;


export type UpdatePurchasingCatalogItemMutation = { updatePurchasingCatalogItem: { _id: string | null, name: string | null, unit: string | null, category: string | null, company: string | null, imageUrl: string | null, description: string | null, defaultUnitPrice: number | null, lastUnitPrice: number | null, isActive: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AbortPurchasingAttachmentUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type AbortPurchasingAttachmentUploadMutation = { abortPurchasingAttachmentUpload: boolean | null };

export type CompletePurchasingAttachmentUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type CompletePurchasingAttachmentUploadMutation = { completePurchasingAttachmentUpload: { _id: string | null } | null };

export type CreatePurchasingAttachmentUploadMutationVariables = Exact<{
  ownerType: string;
  ownerId: string;
  fileName: string;
  mimeType: string;
  size: number;
  name?: string | null | undefined;
}>;


export type CreatePurchasingAttachmentUploadMutation = { createPurchasingAttachmentUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type DeletePurchasingAttachmentMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingAttachmentMutation = { deletePurchasingAttachment: boolean | null };

export type PagedPurchasingAuditLogsQueryVariables = Exact<{
  filter?: Types.PurchasingAuditLogFilter | null | undefined;
}>;


export type PagedPurchasingAuditLogsQuery = { pagedPurchasingAuditLogs: { totalResults: number | null, data: Array<{ _id: string | null, entityId: string | null, entityType: string | null, operationType: string | null, auditValues: Array<string | null> | null, operationTime: string | null, operationBy: string | null, operationByName: string | null, operationByImageUrl: string | null, operationByImageThumbnailUrl: string | null } | null> | null } | null };

export type PagedPurchasingKarkunsQueryVariables = Exact<{
  withUserAccount?: boolean | null | undefined;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedPurchasingKarkunsQuery = { pagedPurchasingKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PurchasingAttachmentDownloadQueryVariables = Exact<{
  _id: string;
  inline?: boolean | null | undefined;
}>;


export type PurchasingAttachmentDownloadQuery = { purchasingAttachmentDownload: { url: string | null, fileName: string | null, mimeType: string | null } | null };

export type PurchasingAttachmentsQueryVariables = Exact<{
  ownerType: string;
  ownerId: string;
}>;


export type PurchasingAttachmentsQuery = { purchasingAttachments: Array<{ _id: string | null, name: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdBy: string | null } | null> | null };

export type CreatePurchasingInvoiceMutationVariables = Exact<{
  vendorId: string;
  vendorInvoiceNo: string;
  invoiceDate: string;
  dueDate?: string | null | undefined;
  notes?: string | null | undefined;
  allowOverBilling?: boolean | null | undefined;
  lines: Array<Types.PurchasingPricedLineInput> | Types.PurchasingPricedLineInput;
}>;


export type CreatePurchasingInvoiceMutation = { createPurchasingInvoice: { _id: string | null } | null };

export type PagedPurchasingInvoicesQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  vendorId?: string | null | undefined;
  orderId?: string | null | undefined;
  isDisputed?: boolean | null | undefined;
  overdue?: boolean | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingInvoicesQuery = { pagedPurchasingInvoices: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, vendorInvoiceNo: string | null, vendorId: string | null, invoiceDate: string | null, dueDate: string | null, total: number | null, paidAmount: number | null, balance: number | null, status: string | null, isDisputed: boolean | null, vendor: { _id: string | null, name: string | null } | null, orders: Array<{ _id: string | null, number: string | null, requisitionId: string | null } | null> | null } | null> | null } | null };

export type PurchasingInvoiceByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingInvoiceByIdQuery = { purchasingInvoiceById: { _id: string | null, number: string | null, vendorInvoiceNo: string | null, vendorId: string | null, invoiceDate: string | null, dueDate: string | null, total: number | null, paidAmount: number | null, balance: number | null, status: string | null, isDisputed: boolean | null, notes: string | null, subtotal: number | null, taxTotal: number | null, voidedAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, vendor: { _id: string | null, name: string | null } | null, orders: Array<{ _id: string | null, number: string | null, requisitionId: string | null, lines: Array<{ _id: string | null, unitPrice: number | null, taxRate: number | null } | null> | null } | null> | null, lines: Array<{ _id: string | null, internalCatalogId: string | null, orderId: string | null, orderLineId: string | null, description: string | null, unit: string | null, quantity: number | null, unitPrice: number | null, taxRate: number | null } | null> | null } | null };

export type SetPurchasingInvoiceDisputedMutationVariables = Exact<{
  _id: string;
  isDisputed: boolean;
}>;


export type SetPurchasingInvoiceDisputedMutation = { setPurchasingInvoiceDisputed: { _id: string | null, isDisputed: boolean | null } | null };

export type UpdatePurchasingInvoiceMutationVariables = Exact<{
  _id: string;
  vendorInvoiceNo: string;
  dueDate: string;
  notes?: string | null | undefined;
}>;


export type UpdatePurchasingInvoiceMutation = { updatePurchasingInvoice: { _id: string | null } | null };

export type VoidPurchasingInvoiceMutationVariables = Exact<{
  _id: string;
}>;


export type VoidPurchasingInvoiceMutation = { voidPurchasingInvoice: { _id: string | null, status: string | null } | null };

export type ApprovePurchasingOrderMutationVariables = Exact<{
  _id: string;
}>;


export type ApprovePurchasingOrderMutation = { approvePurchasingOrder: { _id: string | null, status: string | null, version: number | null } | null };

export type CancelPurchasingOrderMutationVariables = Exact<{
  _id: string;
}>;


export type CancelPurchasingOrderMutation = { cancelPurchasingOrder: { _id: string | null, status: string | null, version: number | null } | null };

export type ClosePurchasingOrderMutationVariables = Exact<{
  _id: string;
}>;


export type ClosePurchasingOrderMutation = { closePurchasingOrder: { _id: string | null, status: string | null, version: number | null } | null };

export type CreatePurchasingOrderFromQuoteMutationVariables = Exact<{
  quoteId: string;
}>;


export type CreatePurchasingOrderFromQuoteMutation = { createPurchasingOrderFromQuote: { _id: string | null } | null };

export type CreatePurchasingOrderFromRequisitionMutationVariables = Exact<{
  requisitionId: string;
  vendorId: string;
}>;


export type CreatePurchasingOrderFromRequisitionMutation = { createPurchasingOrderFromRequisition: { _id: string | null } | null };

export type DeletePurchasingOrderMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingOrderMutation = { deletePurchasingOrder: boolean | null };

export type MarkPurchasingOrderSentMutationVariables = Exact<{
  _id: string;
}>;


export type MarkPurchasingOrderSentMutation = { markPurchasingOrderSent: { _id: string | null, status: string | null, version: number | null } | null };

export type PagedPurchasingOrdersQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  vendorId?: string | null | undefined;
  requisitionId?: string | null | undefined;
  source?: string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingOrdersQuery = { pagedPurchasingOrders: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, vendorId: string | null, orderDate: string | null, expectedDeliveryDate: string | null, total: number | null, status: string | null, requisitionId: string | null, source: string | null, externalSourceId: string | null, version: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type PurchasingOrderByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingOrderByIdQuery = { purchasingOrderById: { _id: string | null, number: string | null, vendorId: string | null, orderDate: string | null, expectedDeliveryDate: string | null, total: number | null, status: string | null, requisitionId: string | null, source: string | null, externalSourceId: string | null, version: number | null, quoteId: string | null, deliveryAddress: string | null, paymentTermsDays: number | null, notes: string | null, discount: number | null, shipping: number | null, subtotal: number | null, taxTotal: number | null, submittedAt: string | null, approvedAt: string | null, rejectionReason: string | null, sentAt: string | null, closedAt: string | null, cancelledAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, vendor: { _id: string | null, name: string | null } | null, lines: Array<{ _id: string | null, internalCatalogId: string | null, externalCatalogId: string | null, requisitionLineId: string | null, description: string | null, unit: string | null, quantity: number | null, unitPrice: number | null, taxRate: number | null, receivedQuantity: number | null, invoicedQuantity: number | null } | null> | null } | null };

export type RejectPurchasingOrderMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type RejectPurchasingOrderMutation = { rejectPurchasingOrder: { _id: string | null, status: string | null, version: number | null } | null };

export type SubmitPurchasingOrderMutationVariables = Exact<{
  _id: string;
}>;


export type SubmitPurchasingOrderMutation = { submitPurchasingOrder: { _id: string | null, status: string | null, version: number | null } | null };

export type UpdatePurchasingOrderMutationVariables = Exact<{
  _id: string;
  version: number;
  vendorId: string;
  orderDate: string;
  expectedDeliveryDate?: string | null | undefined;
  deliveryAddress?: string | null | undefined;
  paymentTermsDays?: number | null | undefined;
  notes?: string | null | undefined;
  discount?: number | null | undefined;
  shipping?: number | null | undefined;
  lines: Array<Types.PurchasingPricedLineInput> | Types.PurchasingPricedLineInput;
}>;


export type UpdatePurchasingOrderMutation = { updatePurchasingOrder: { _id: string | null, version: number | null } | null };

export type PagedPurchasingPaymentsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  vendorId?: string | null | undefined;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingPaymentsQuery = { pagedPurchasingPayments: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, vendorId: string | null, paymentDate: string | null, method: string | null, reference: string | null, amount: number | null, status: string | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type PostPurchasingPaymentMutationVariables = Exact<{
  vendorId: string;
  paymentDate: string;
  method: string;
  reference?: string | null | undefined;
  notes?: string | null | undefined;
  allocations: Array<Types.PurchasingPaymentAllocationInput> | Types.PurchasingPaymentAllocationInput;
}>;


export type PostPurchasingPaymentMutation = { postPurchasingPayment: { _id: string | null } | null };

export type PurchasingPaymentByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingPaymentByIdQuery = { purchasingPaymentById: { _id: string | null, number: string | null, vendorId: string | null, paymentDate: string | null, method: string | null, reference: string | null, amount: number | null, status: string | null, notes: string | null, voidedAt: string | null, voidReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, vendor: { _id: string | null, name: string | null } | null, allocations: Array<{ invoiceId: string | null, amount: number | null, invoice: { _id: string | null, number: string | null, vendorInvoiceNo: string | null, total: number | null } | null } | null> | null } | null };

export type VoidPurchasingPaymentMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type VoidPurchasingPaymentMutation = { voidPurchasingPayment: { _id: string | null, status: string | null } | null };

export type AddPurchasingGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddPurchasingGroupMemberMutation = { addPurchasingGroupMember: boolean | null };

export type AddPurchasingPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type AddPurchasingPermissionCommitteeMutation = { addPurchasingPermissionCommittee: boolean | null };

export type AddPurchasingPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type AddPurchasingPermissionGroupMutation = { addPurchasingPermissionGroup: boolean | null };

export type AddPurchasingPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  karkunId: string;
}>;


export type AddPurchasingPermissionUserMutation = { addPurchasingPermissionUser: boolean | null };

export type CreatePurchasingUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreatePurchasingUserGroupMutation = { createPurchasingUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeletePurchasingUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingUserGroupMutation = { deletePurchasingUserGroup: boolean | null };

export type PagedPurchasingPermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedPurchasingPermissionKarkunsQuery = { pagedPurchasingPermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PurchasingPermissionAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type PurchasingPermissionAssignmentsQuery = { purchasingPermissionAssignments: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string, name: string } | null> | null, committees: Array<{ committeeId: string, name: string, locationName: string | null } | null> | null } | null> | null } | null> | null };

export type PurchasingUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type PurchasingUserGroupsQuery = { purchasingUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type RemovePurchasingGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemovePurchasingGroupMemberMutation = { removePurchasingGroupMember: boolean | null };

export type RemovePurchasingPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type RemovePurchasingPermissionCommitteeMutation = { removePurchasingPermissionCommittee: boolean | null };

export type RemovePurchasingPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type RemovePurchasingPermissionGroupMutation = { removePurchasingPermissionGroup: boolean | null };

export type RemovePurchasingPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  userId: string;
}>;


export type RemovePurchasingPermissionUserMutation = { removePurchasingPermissionUser: boolean | null };

export type UpdatePurchasingUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdatePurchasingUserGroupMutation = { updatePurchasingUserGroup: { _id: string, name: string, description: string | null } | null };

export type PagedPurchasingPettyCashExpenseHeadsQueryVariables = Exact<{
  search?: string | null | undefined;
  isActive?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingPettyCashExpenseHeadsQuery = { pagedPurchasingPettyCashExpenseHeads: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, description: string | null, isActive: boolean | null, inUse: boolean | null } | null> | null } | null };

export type CreatePurchasingPettyCashExpenseHeadMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreatePurchasingPettyCashExpenseHeadMutation = { createPurchasingPettyCashExpenseHead: { _id: string | null } | null };

export type UpdatePurchasingPettyCashExpenseHeadMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdatePurchasingPettyCashExpenseHeadMutation = { updatePurchasingPettyCashExpenseHead: { _id: string | null } | null };

export type SetPurchasingPettyCashExpenseHeadActiveMutationVariables = Exact<{
  _id: string;
  isActive: boolean;
}>;


export type SetPurchasingPettyCashExpenseHeadActiveMutation = { setPurchasingPettyCashExpenseHeadActive: { _id: string | null, isActive: boolean | null } | null };

export type DeletePurchasingPettyCashExpenseHeadMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingPettyCashExpenseHeadMutation = { deletePurchasingPettyCashExpenseHead: boolean | null };

export type PagedPurchasingPettyCashFundsQueryVariables = Exact<{
  search?: string | null | undefined;
  isActive?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingPettyCashFundsQuery = { pagedPurchasingPettyCashFunds: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, custodianPersonId: string | null, floatAmount: number | null, perTransactionLimit: number | null, balance: number | null, isActive: boolean | null, notes: string | null, custodian: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type CreatePurchasingPettyCashFundMutationVariables = Exact<{
  name: string;
  custodianPersonId: string;
  floatAmount: number;
  openingBalance?: number | null | undefined;
  perTransactionLimit?: number | null | undefined;
  notes?: string | null | undefined;
}>;


export type CreatePurchasingPettyCashFundMutation = { createPurchasingPettyCashFund: { _id: string | null } | null };

export type UpdatePurchasingPettyCashFundMutationVariables = Exact<{
  _id: string;
  name: string;
  custodianPersonId: string;
  floatAmount: number;
  perTransactionLimit?: number | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdatePurchasingPettyCashFundMutation = { updatePurchasingPettyCashFund: { _id: string | null } | null };

export type SetPurchasingPettyCashFundActiveMutationVariables = Exact<{
  _id: string;
  isActive: boolean;
}>;


export type SetPurchasingPettyCashFundActiveMutation = { setPurchasingPettyCashFundActive: { _id: string | null, isActive: boolean | null } | null };

export type PagedPurchasingCustodianKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedPurchasingCustodianKarkunsQuery = { pagedPurchasingCustodianKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PurchasingPettyCashLedgerQueryVariables = Exact<{
  fundId: string;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
}>;


export type PurchasingPettyCashLedgerQuery = { purchasingPettyCashLedger: { openingBalance: number | null, replenishmentTotal: number | null, voucherTotal: number | null, closingBalance: number | null, heads: Array<{ _id: string | null, name: string | null, total: number | null } | null> | null } | null };

export type PagedPurchasingPettyCashReplenishmentsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  fundId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingPettyCashReplenishmentsQuery = { pagedPurchasingPettyCashReplenishments: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, fundId: string | null, amount: number | null, countedCash: number | null, variance: number | null, status: string | null, createdAt: string | null, fund: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type PurchasingPettyCashReplenishmentByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingPettyCashReplenishmentByIdQuery = { purchasingPettyCashReplenishmentById: { _id: string | null, number: string | null, fundId: string | null, voucherIds: Array<string | null> | null, amount: number | null, countedCash: number | null, variance: number | null, notes: string | null, status: string | null, approvedAt: string | null, rejectedAt: string | null, rejectionReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, fund: { _id: string | null, name: string | null, balance: number | null, floatAmount: number | null } | null } | null };

export type RequestPurchasingPettyCashReplenishmentMutationVariables = Exact<{
  fundId: string;
  voucherIds?: Array<string | null | undefined> | string | null | undefined;
  countedCash?: number | null | undefined;
  notes?: string | null | undefined;
}>;


export type RequestPurchasingPettyCashReplenishmentMutation = { requestPurchasingPettyCashReplenishment: { _id: string | null } | null };

export type ApprovePurchasingPettyCashReplenishmentMutationVariables = Exact<{
  _id: string;
}>;


export type ApprovePurchasingPettyCashReplenishmentMutation = { approvePurchasingPettyCashReplenishment: { _id: string | null, status: string | null } | null };

export type RejectPurchasingPettyCashReplenishmentMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type RejectPurchasingPettyCashReplenishmentMutation = { rejectPurchasingPettyCashReplenishment: { _id: string | null, status: string | null } | null };

export type PagedPurchasingPettyCashVouchersQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  fundId?: string | null | undefined;
  expenseHeadId?: string | null | undefined;
  replenishmentId?: string | null | undefined;
  unreplenishedOnly?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingPettyCashVouchersQuery = { pagedPurchasingPettyCashVouchers: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, fundId: string | null, voucherDate: string | null, payee: string | null, purpose: string | null, total: number | null, status: string | null, replenishmentId: string | null, fund: { _id: string | null, name: string | null } | null, expenseHead: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type PurchasingPettyCashVoucherByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingPettyCashVoucherByIdQuery = { purchasingPettyCashVoucherById: { _id: string | null, number: string | null, fundId: string | null, expenseHeadId: string | null, voucherDate: string | null, payee: string | null, vendorId: string | null, purpose: string | null, total: number | null, status: string | null, version: number | null, submittedAt: string | null, approvedAt: string | null, rejectedAt: string | null, rejectionReason: string | null, voidedAt: string | null, voidReason: string | null, replenishmentId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, fund: { _id: string | null, name: string | null, balance: number | null, perTransactionLimit: number | null } | null, expenseHead: { _id: string | null, name: string | null } | null, vendor: { _id: string | null, name: string | null } | null, lines: Array<{ _id: string | null, description: string | null, unit: string | null, quantity: number | null, unitPrice: number | null, amount: number | null, physicalStoreId: string | null, physicalStoreName: string | null, externalCatalogId: string | null, stockItemName: string | null } | null> | null } | null };

export type CreatePurchasingPettyCashVoucherMutationVariables = Exact<{
  fundId: string;
  expenseHeadId: string;
  voucherDate: string;
  payee?: string | null | undefined;
  vendorId?: string | null | undefined;
  purpose?: string | null | undefined;
  lines: Array<Types.PurchasingPettyCashVoucherLineInput> | Types.PurchasingPettyCashVoucherLineInput;
}>;


export type CreatePurchasingPettyCashVoucherMutation = { createPurchasingPettyCashVoucher: { _id: string | null } | null };

export type UpdatePurchasingPettyCashVoucherMutationVariables = Exact<{
  _id: string;
  expenseHeadId: string;
  voucherDate: string;
  payee?: string | null | undefined;
  vendorId?: string | null | undefined;
  purpose?: string | null | undefined;
  lines: Array<Types.PurchasingPettyCashVoucherLineInput> | Types.PurchasingPettyCashVoucherLineInput;
}>;


export type UpdatePurchasingPettyCashVoucherMutation = { updatePurchasingPettyCashVoucher: { _id: string | null } | null };

export type SubmitPurchasingPettyCashVoucherMutationVariables = Exact<{
  _id: string;
}>;


export type SubmitPurchasingPettyCashVoucherMutation = { submitPurchasingPettyCashVoucher: { _id: string | null, status: string | null } | null };

export type DeletePurchasingPettyCashVoucherMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingPettyCashVoucherMutation = { deletePurchasingPettyCashVoucher: boolean | null };

export type ApprovePurchasingPettyCashVoucherMutationVariables = Exact<{
  _id: string;
}>;


export type ApprovePurchasingPettyCashVoucherMutation = { approvePurchasingPettyCashVoucher: { _id: string | null, status: string | null } | null };

export type RejectPurchasingPettyCashVoucherMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type RejectPurchasingPettyCashVoucherMutation = { rejectPurchasingPettyCashVoucher: { _id: string | null, status: string | null } | null };

export type VoidPurchasingPettyCashVoucherMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type VoidPurchasingPettyCashVoucherMutation = { voidPurchasingPettyCashVoucher: { _id: string | null, status: string | null } | null };

export type ReferenceStockItemsQueryVariables = Exact<{
  physicalStoreId: string;
  name?: string | null | undefined;
}>;


export type ReferenceStockItemsQuery = { referenceStockItems: Array<{ _id: string | null, name: string | null, unitOfMeasurement: string | null } | null> | null };

export type CreatePurchasingProjectMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
  budget?: number | null | undefined;
  startDate?: string | null | undefined;
  endDate?: string | null | undefined;
}>;


export type CreatePurchasingProjectMutation = { createPurchasingProject: { _id: string | null } | null };

export type DeletePurchasingProjectMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingProjectMutation = { deletePurchasingProject: boolean | null };

export type PagedPurchasingProjectsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingProjectsQuery = { pagedPurchasingProjects: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, status: string | null, budget: number | null, startDate: string | null, endDate: string | null, summary: { requisitionCount: number | null, ordered: number | null, invoiced: number | null, paid: number | null } | null } | null> | null } | null };

export type PurchasingProjectByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingProjectByIdQuery = { purchasingProjectById: { _id: string | null, name: string | null, status: string | null } | null };

export type PurchasingProjectDashboardQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingProjectDashboardQuery = { purchasingProjectDashboard: { project: { _id: string | null, name: string | null, description: string | null, budget: number | null, startDate: string | null, endDate: string | null, status: string | null, version: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null, summary: { requisitionCount: number | null, orderCount: number | null, estimated: number | null, ordered: number | null, received: number | null, invoiced: number | null, paid: number | null, outstanding: number | null, budget: number | null, budgetRemaining: number | null } | null, vendorSpending: Array<{ vendorId: string | null, ordered: number | null, invoiced: number | null, paid: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null, requisitions: Array<{ _id: string | null, number: string | null, title: string | null, status: string | null, estimatedTotal: number | null, neededBy: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, quotes: Array<{ _id: string | null, requisitionId: string | null, quoteDate: string | null, total: number | null, status: string | null, vendor: { _id: string | null, name: string | null } | null } | null> | null, orders: Array<{ _id: string | null, number: string | null, orderDate: string | null, total: number | null, status: string | null, vendor: { _id: string | null, name: string | null } | null } | null> | null, receipts: Array<{ _id: string | null, number: string | null, receivedDate: string | null, status: string | null, order: { _id: string | null, number: string | null } | null, vendor: { _id: string | null, name: string | null } | null } | null> | null, invoices: Array<{ projectTotal: number | null, projectPaid: number | null, invoice: { _id: string | null, number: string | null, vendorInvoiceNo: string | null, invoiceDate: string | null, dueDate: string | null, total: number | null, status: string | null, vendor: { _id: string | null, name: string | null } | null } | null } | null> | null, payments: Array<{ projectAmount: number | null, payment: { _id: string | null, number: string | null, paymentDate: string | null, method: string | null, amount: number | null, status: string | null, vendor: { _id: string | null, name: string | null } | null } | null } | null> | null } | null };

export type PurchasingProjectOptionsQueryVariables = Exact<{
  includeClosed?: boolean | null | undefined;
}>;


export type PurchasingProjectOptionsQuery = { purchasingProjectOptions: Array<{ _id: string | null, name: string | null, status: string | null } | null> | null };

export type SetPurchasingProjectStatusMutationVariables = Exact<{
  _id: string;
  status: string;
}>;


export type SetPurchasingProjectStatusMutation = { setPurchasingProjectStatus: { _id: string | null, status: string | null, version: number | null } | null };

export type SetPurchasingRequisitionProjectMutationVariables = Exact<{
  _id: string;
  projectId?: string | null | undefined;
}>;


export type SetPurchasingRequisitionProjectMutation = { setPurchasingRequisitionProject: { _id: string | null, projectId: string | null, version: number | null, project: { _id: string | null, name: string | null } | null } | null };

export type UpdatePurchasingProjectMutationVariables = Exact<{
  _id: string;
  version: number;
  name: string;
  description?: string | null | undefined;
  budget?: number | null | undefined;
  startDate?: string | null | undefined;
  endDate?: string | null | undefined;
}>;


export type UpdatePurchasingProjectMutation = { updatePurchasingProject: { _id: string | null, version: number | null } | null };

export type CreatePurchasingQuoteMutationVariables = Exact<{
  requisitionId: string;
  vendorId: string;
  reference?: string | null | undefined;
  quoteDate: string;
  validUntil?: string | null | undefined;
  notes?: string | null | undefined;
  lines: Array<Types.PurchasingPricedLineInput> | Types.PurchasingPricedLineInput;
}>;


export type CreatePurchasingQuoteMutation = { createPurchasingQuote: { _id: string | null } | null };

export type DeletePurchasingQuoteMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingQuoteMutation = { deletePurchasingQuote: boolean | null };

export type PagedPurchasingQuotesQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  vendorId?: string | null | undefined;
  requisitionId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingQuotesQuery = { pagedPurchasingQuotes: { totalResults: number | null, data: Array<{ _id: string | null, requisitionId: string | null, vendorId: string | null, reference: string | null, quoteDate: string | null, validUntil: string | null, total: number | null, status: string | null, version: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type PurchasingQuoteByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingQuoteByIdQuery = { purchasingQuoteById: { _id: string | null, requisitionId: string | null, vendorId: string | null, reference: string | null, quoteDate: string | null, validUntil: string | null, total: number | null, status: string | null, version: number | null, notes: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, vendor: { _id: string | null, name: string | null } | null, lines: Array<{ _id: string | null, requisitionLineId: string | null, internalCatalogId: string | null, description: string | null, unit: string | null, quantity: number | null, unitPrice: number | null } | null> | null } | null };

export type RejectPurchasingQuoteMutationVariables = Exact<{
  _id: string;
}>;


export type RejectPurchasingQuoteMutation = { rejectPurchasingQuote: { _id: string | null, status: string | null, version: number | null } | null };

export type SelectPurchasingQuoteMutationVariables = Exact<{
  _id: string;
}>;


export type SelectPurchasingQuoteMutation = { selectPurchasingQuote: { _id: string | null, status: string | null, version: number | null } | null };

export type UpdatePurchasingQuoteMutationVariables = Exact<{
  _id: string;
  version: number;
  requisitionId: string;
  vendorId: string;
  reference?: string | null | undefined;
  quoteDate: string;
  validUntil?: string | null | undefined;
  notes?: string | null | undefined;
  lines: Array<Types.PurchasingPricedLineInput> | Types.PurchasingPricedLineInput;
}>;


export type UpdatePurchasingQuoteMutation = { updatePurchasingQuote: { _id: string | null, version: number | null } | null };

export type PagedPurchasingReceiptsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  vendorId?: string | null | undefined;
  orderId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingReceiptsQuery = { pagedPurchasingReceipts: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, orderId: string | null, vendorId: string | null, receivedDate: string | null, deliveryNoteNo: string | null, status: string | null, order: { _id: string | null, number: string | null } | null, vendor: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type PostPurchasingReceiptMutationVariables = Exact<{
  orderId: string;
  receivedDate: string;
  receivedBy?: string | null | undefined;
  deliveryNoteNo?: string | null | undefined;
  notes?: string | null | undefined;
  lines: Array<Types.PurchasingReceiptLineInput> | Types.PurchasingReceiptLineInput;
}>;


export type PostPurchasingReceiptMutation = { postPurchasingReceipt: { _id: string | null } | null };

export type PurchasingReceiptByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingReceiptByIdQuery = { purchasingReceiptById: { _id: string | null, number: string | null, orderId: string | null, vendorId: string | null, receivedDate: string | null, deliveryNoteNo: string | null, status: string | null, receivedBy: string | null, notes: string | null, voidedAt: string | null, voidReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, order: { _id: string | null, number: string | null } | null, vendor: { _id: string | null, name: string | null } | null, receivedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, orderLineId: string | null, description: string | null, unit: string | null, receivedQuantity: number | null, rejectedQuantity: number | null, remarks: string | null } | null> | null } | null };

export type VoidPurchasingReceiptMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type VoidPurchasingReceiptMutation = { voidPurchasingReceipt: { _id: string | null, status: string | null } | null };

export type PurchasingDashboardQueryVariables = Exact<{ [key: string]: never; }>;


export type PurchasingDashboardQuery = { purchasingDashboard: { requisitionsAwaitingApproval: number | null, ordersAwaitingApproval: number | null, openOrders: number | null, overdueInvoices: number | null, totalPayable: number | null, overdueAmount: number | null } | null };

export type PurchasingOpenOrdersQueryVariables = Exact<{ [key: string]: never; }>;


export type PurchasingOpenOrdersQuery = { purchasingOpenOrders: Array<{ orderId: string | null, number: string | null, vendorId: string | null, status: string | null, orderDate: string | null, expectedDeliveryDate: string | null, total: number | null, outstandingValue: number | null, isOverdue: boolean | null, vendor: { _id: string | null, name: string | null } | null } | null> | null };

export type PurchasingPayablesAgingQueryVariables = Exact<{ [key: string]: never; }>;


export type PurchasingPayablesAgingQuery = { purchasingPayablesAging: Array<{ vendorId: string | null, current: number | null, days1To30: number | null, days31To60: number | null, days61Plus: number | null, total: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null };

export type PurchasingSpendingByMonthQueryVariables = Exact<{
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
}>;


export type PurchasingSpendingByMonthQuery = { purchasingSpendingByMonth: Array<{ month: string | null, invoiceCount: number | null, total: number | null } | null> | null };

export type PurchasingSpendingByVendorQueryVariables = Exact<{
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
}>;


export type PurchasingSpendingByVendorQuery = { purchasingSpendingByVendor: Array<{ vendorId: string | null, invoiceCount: number | null, total: number | null, paidAmount: number | null, vendor: { _id: string | null, name: string | null } | null } | null> | null };

export type PurchasingVendorLedgerQueryVariables = Exact<{
  vendorId: string;
  fromDate?: string | null | undefined;
  toDate?: string | null | undefined;
}>;


export type PurchasingVendorLedgerQuery = { purchasingVendorLedger: { openingBalance: number | null, closingBalance: number | null, entries: Array<{ date: string | null, type: string | null, documentId: string | null, number: string | null, reference: string | null, amount: number | null, balance: number | null } | null> | null } | null };

export type ApprovePurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type ApprovePurchasingRequisitionMutation = { approvePurchasingRequisition: { _id: string | null, status: string | null, version: number | null } | null };

export type CancelPurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type CancelPurchasingRequisitionMutation = { cancelPurchasingRequisition: { _id: string | null, status: string | null, version: number | null } | null };

export type ClosePurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type ClosePurchasingRequisitionMutation = { closePurchasingRequisition: { _id: string | null, status: string | null, version: number | null } | null };

export type CreatePurchasingRequisitionMutationVariables = Exact<{
  title: string;
  purpose?: string | null | undefined;
  requestedBy?: string | null | undefined;
  requestedFor?: string | null | undefined;
  neededBy?: string | null | undefined;
  projectId?: string | null | undefined;
  lines: Array<Types.PurchasingRequisitionLineInput> | Types.PurchasingRequisitionLineInput;
}>;


export type CreatePurchasingRequisitionMutation = { createPurchasingRequisition: { _id: string | null } | null };

export type DeletePurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type DeletePurchasingRequisitionMutation = { deletePurchasingRequisition: boolean | null };

export type DistinctPurchasingRequisitionRequestedForQueryVariables = Exact<{ [key: string]: never; }>;


export type DistinctPurchasingRequisitionRequestedForQuery = { distinctPurchasingRequisitionRequestedFor: Array<string | null> | null };

export type PagedPurchasingRequisitionsQueryVariables = Exact<{
  search?: string | null | undefined;
  status?: string | null | undefined;
  requestedBy?: string | null | undefined;
  source?: string | null | undefined;
  projectId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingRequisitionsQuery = { pagedPurchasingRequisitions: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, title: string | null, status: string | null, estimatedTotal: number | null, neededBy: string | null, requestedBy: string | null, version: number | null, createdAt: string | null, project: { _id: string | null, name: string | null } | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type PurchasingRequisitionByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingRequisitionByIdQuery = { purchasingRequisitionById: { _id: string | null, number: string | null, title: string | null, purpose: string | null, status: string | null, source: string | null, externalSourceId: string | null, estimatedTotal: number | null, neededBy: string | null, projectId: string | null, requestedBy: string | null, requestedFor: string | null, version: number | null, submittedAt: string | null, approvedAt: string | null, approvedBy: string | null, rejectedAt: string | null, rejectionReason: string | null, cancelledAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, project: { _id: string | null, name: string | null, status: string | null } | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, internalCatalogId: string | null, description: string | null, unit: string | null, quantity: number | null, estimatedUnitPrice: number | null } | null> | null } | null };

export type RejectPurchasingRequisitionMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type RejectPurchasingRequisitionMutation = { rejectPurchasingRequisition: { _id: string | null, status: string | null, version: number | null } | null };

export type ReopenPurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type ReopenPurchasingRequisitionMutation = { reopenPurchasingRequisition: { _id: string | null, status: string | null, version: number | null } | null };

export type SubmitPurchasingRequisitionMutationVariables = Exact<{
  _id: string;
}>;


export type SubmitPurchasingRequisitionMutation = { submitPurchasingRequisition: { _id: string | null, status: string | null, version: number | null } | null };

export type UpdatePurchasingRequisitionMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  purpose?: string | null | undefined;
  requestedBy?: string | null | undefined;
  requestedFor?: string | null | undefined;
  neededBy?: string | null | undefined;
  projectId?: string | null | undefined;
  lines: Array<Types.PurchasingRequisitionLineInput> | Types.PurchasingRequisitionLineInput;
}>;


export type UpdatePurchasingRequisitionMutation = { updatePurchasingRequisition: { _id: string | null, version: number | null } | null };

export type CreatePurchasingVendorMutationVariables = Exact<{
  name: string;
  contactPerson?: string | null | undefined;
  phone?: string | null | undefined;
  email?: string | null | undefined;
  address?: string | null | undefined;
  taxId?: string | null | undefined;
  paymentTermsDays?: number | null | undefined;
  bankName?: string | null | undefined;
  bankAccountTitle?: string | null | undefined;
  bankAccountNumber?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type CreatePurchasingVendorMutation = { createPurchasingVendor: { _id: string | null } | null };

export type PagedPurchasingVendorsQueryVariables = Exact<{
  search?: string | null | undefined;
  isActive?: boolean | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedPurchasingVendorsQuery = { pagedPurchasingVendors: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, contactPerson: string | null, phone: string | null, paymentTermsDays: number | null, isActive: boolean | null } | null> | null } | null };

export type PurchasingVendorByIdQueryVariables = Exact<{
  _id: string;
}>;


export type PurchasingVendorByIdQuery = { purchasingVendorById: { _id: string | null, name: string | null, contactPerson: string | null, phone: string | null, email: string | null, address: string | null, taxId: string | null, paymentTermsDays: number | null, bankName: string | null, bankAccountTitle: string | null, bankAccountNumber: string | null, notes: string | null, isActive: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type RemovePurchasingVendorMutationVariables = Exact<{
  _id: string;
}>;


export type RemovePurchasingVendorMutation = { removePurchasingVendor: boolean | null };

export type SetPurchasingVendorActiveMutationVariables = Exact<{
  _id: string;
  isActive: boolean;
}>;


export type SetPurchasingVendorActiveMutation = { setPurchasingVendorActive: { _id: string | null, isActive: boolean | null } | null };

export type UpdatePurchasingVendorMutationVariables = Exact<{
  _id: string;
  name: string;
  contactPerson?: string | null | undefined;
  phone?: string | null | undefined;
  email?: string | null | undefined;
  address?: string | null | undefined;
  taxId?: string | null | undefined;
  paymentTermsDays?: number | null | undefined;
  bankName?: string | null | undefined;
  bankAccountTitle?: string | null | undefined;
  bankAccountNumber?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdatePurchasingVendorMutation = { updatePurchasingVendor: { _id: string | null, name: string | null, contactPerson: string | null, phone: string | null, email: string | null, address: string | null, taxId: string | null, paymentTermsDays: number | null, bankName: string | null, bankAccountTitle: string | null, bankAccountNumber: string | null, notes: string | null, isActive: boolean | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type PagedSecurityAuditLogsQueryVariables = Exact<{
  filter?: Types.AuditLogFilter | null | undefined;
}>;


export type PagedSecurityAuditLogsQuery = { pagedSecurityAuditLogs: { totalResults: number | null, data: Array<{ _id: string | null, entityId: string | null, entityType: string | null, operationType: string | null, auditValues: Array<string | null> | null, operationTime: string | null, operationBy: string | null, operationByName: string | null, operationByImageUrl: string | null, operationByImageThumbnailUrl: string | null } | null> | null } | null };

export type RecentVisitorCardsByBoothIdQueryVariables = Exact<{
  boothId: string;
}>;


export type RecentVisitorCardsByBoothIdQuery = { recentVisitorCardsByBoothId: Array<{ _id: string | null, visitorId: string | null, cardType: string | null, boothName: string | null, cardNumber: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, refVisitor: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null } | null } | null } | null> | null };

export type RecentVisitorStaysByBoothIdQueryVariables = Exact<{
  boothId: string;
}>;


export type RecentVisitorStaysByBoothIdQuery = { recentVisitorStaysByBoothId: Array<{ _id: string | null, visitorId: string | null, cardNumber: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, dutyName: string | null, shiftName: string | null, cancelledDate: string | null, isExpired: boolean | null, createdAt: string | null, createdBy: string | null, refVisitor: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null } | null } | null } | null> | null };

export type OutstandingBaggageCardsQueryVariables = Exact<{ [key: string]: never; }>;


export type OutstandingBaggageCardsQuery = { outstandingBaggageCards: Array<{ _id: string | null, visitorId: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, issuedAt: string | null, issuedBy: string | null, refVisitor: { _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null } | null } | null } | null> | null };

export type OutstandingParkingCardsQueryVariables = Exact<{ [key: string]: never; }>;


export type OutstandingParkingCardsQuery = { outstandingParkingCards: Array<{ _id: string | null, visitorId: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, issuedAt: string | null, issuedBy: string | null, refVisitor: { _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null } | null } | null } | null> | null };

export type PagedSecurityEventPeopleQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityEventPeopleQuery = { pagedSecurityEventPeople: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type ComposerAllSecurityEventDutiesQueryVariables = Exact<{
  eventId?: string | null | undefined;
}>;


export type ComposerAllSecurityEventDutiesQuery = { allSecurityEventDuties: Array<{ _id: string | null, name: string | null, urduName: string | null, overallUsedCount: number | null, eventUsedCount: number | null } | null> | null };

export type ComposerSecurityEventDutyByIdQueryVariables = Exact<{
  id: string;
}>;


export type ComposerSecurityEventDutyByIdQuery = { securityEventDutyById: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SecurityEventByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityEventByIdQuery = { securityEventById: { _id: string | null, name: string | null, eventDate: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SecurityUserNamesQueryVariables = Exact<{
  ids?: Array<string | null | undefined> | string | null | undefined;
}>;


export type SecurityUserNamesQuery = { userNames: Array<string | null> | null };

export type SecurityDrillSummaryFieldsFragment = { _id: string | null, drillNo: string | null, drillType: string | null, title: string | null, eventId: string | null, areaId: string | null, conductedAt: string | null, coordinatorPersonId: string | null, participants: number | null, durationMinutes: number | null, outcome: string | null, incidentIds: Array<string | null> | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, coordinator: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type SecurityDrillFieldsFragment = { observations: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, drillNo: string | null, drillType: string | null, title: string | null, eventId: string | null, areaId: string | null, conductedAt: string | null, coordinatorPersonId: string | null, participants: number | null, durationMinutes: number | null, outcome: string | null, incidentIds: Array<string | null> | null, version: number | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, coordinator: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type PagedSecurityDrillsQueryVariables = Exact<{
  drillType?: string | null | undefined;
  outcome?: string | null | undefined;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  text?: string | null | undefined;
  dateFrom?: string | null | undefined;
  dateTo?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityDrillsQuery = { pagedSecurityDrills: { totalResults: number | null, data: Array<{ _id: string | null, drillNo: string | null, drillType: string | null, title: string | null, eventId: string | null, areaId: string | null, conductedAt: string | null, coordinatorPersonId: string | null, participants: number | null, durationMinutes: number | null, outcome: string | null, incidentIds: Array<string | null> | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, coordinator: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type SecurityDrillByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityDrillByIdQuery = { securityDrillById: { observations: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, drillNo: string | null, drillType: string | null, title: string | null, eventId: string | null, areaId: string | null, conductedAt: string | null, coordinatorPersonId: string | null, participants: number | null, durationMinutes: number | null, outcome: string | null, incidentIds: Array<string | null> | null, version: number | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, coordinator: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CreateSecurityDrillMutationVariables = Exact<{
  drillType: string;
  title: string;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  conductedAt: string;
  coordinatorPersonId?: string | null | undefined;
  participants?: number | null | undefined;
  durationMinutes?: number | null | undefined;
  observations?: string | null | undefined;
  outcome: string;
}>;


export type CreateSecurityDrillMutation = { createSecurityDrill: { observations: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, drillNo: string | null, drillType: string | null, title: string | null, eventId: string | null, areaId: string | null, conductedAt: string | null, coordinatorPersonId: string | null, participants: number | null, durationMinutes: number | null, outcome: string | null, incidentIds: Array<string | null> | null, version: number | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, coordinator: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type UpdateSecurityDrillMutationVariables = Exact<{
  _id: string;
  version: number;
  drillType: string;
  title: string;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  conductedAt: string;
  coordinatorPersonId?: string | null | undefined;
  participants?: number | null | undefined;
  durationMinutes?: number | null | undefined;
  observations?: string | null | undefined;
  outcome: string;
}>;


export type UpdateSecurityDrillMutation = { updateSecurityDrill: { observations: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, drillNo: string | null, drillType: string | null, title: string | null, eventId: string | null, areaId: string | null, conductedAt: string | null, coordinatorPersonId: string | null, participants: number | null, durationMinutes: number | null, outcome: string | null, incidentIds: Array<string | null> | null, version: number | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, coordinator: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type RaiseSecurityIncidentFromDrillMutationVariables = Exact<{
  drillId: string;
  title: string;
  severity: string;
  description?: string | null | undefined;
}>;


export type RaiseSecurityIncidentFromDrillMutation = { raiseSecurityIncidentFromDrill: { _id: string | null, incidentNo: string | null } | null };

export type SecurityEventKarkunByBarcodeIdQueryVariables = Exact<{
  barcode: string;
}>;


export type SecurityEventKarkunByBarcodeIdQuery = { securityEventKarkunByBarcodeId: { _id: string | null, eventId: string | null, karkunId: string | null, dutyId: string | null, dutyDetail: string | null, dutyCardBarcodeId: string | null, event: { _id: string | null, name: string | null, eventDate: string | null } | null, karkun: { _id: string | null, sharedData: { name: string | null, imageUrl: string | null } | null } | null } | null };

export type SecurityEventIncidentReportFieldsFragment = { eventId: string | null, total: number | null, open: number | null, closed: number | null, cancelled: number | null, averageHoursToClose: number | null, lessonsLearned: string | null, lessonsUpdatedAt: string | null, lessonsUpdatedBy: string | null, byCategory: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, bySeverity: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byArea: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byBooth: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byHour: Array<{ hour: number | null, count: number | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null, isRestricted: boolean | null, locationText: string | null, category: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null> | null };

export type SecurityEventIncidentReportQueryVariables = Exact<{
  eventId: string;
}>;


export type SecurityEventIncidentReportQuery = { securityEventIncidentReport: { eventId: string | null, total: number | null, open: number | null, closed: number | null, cancelled: number | null, averageHoursToClose: number | null, lessonsLearned: string | null, lessonsUpdatedAt: string | null, lessonsUpdatedBy: string | null, byCategory: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, bySeverity: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byArea: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byBooth: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byHour: Array<{ hour: number | null, count: number | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null, isRestricted: boolean | null, locationText: string | null, category: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type UpdateSecurityEventLessonsLearnedMutationVariables = Exact<{
  eventId: string;
  lessonsLearned?: string | null | undefined;
}>;


export type UpdateSecurityEventLessonsLearnedMutation = { updateSecurityEventLessonsLearned: { eventId: string | null, total: number | null, open: number | null, closed: number | null, cancelled: number | null, averageHoursToClose: number | null, lessonsLearned: string | null, lessonsUpdatedAt: string | null, lessonsUpdatedBy: string | null, byCategory: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, bySeverity: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byArea: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byBooth: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byHour: Array<{ hour: number | null, count: number | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null, isRestricted: boolean | null, locationText: string | null, category: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type AddSecurityEventKarkunMutationVariables = Exact<{
  eventId: string;
  karkunId: string;
  dutyId: string;
}>;


export type AddSecurityEventKarkunMutation = { addSecurityEventKarkun: { _id: string | null, eventId: string | null, karkunId: string | null, dutyId: string | null, dutyDetail: string | null, dutyCardBarcodeId: string | null } | null };

export type RemoveSecurityEventKarkunMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityEventKarkunMutation = { removeSecurityEventKarkun: number | null };

export type SecurityEventKarkunsByEventIdQueryVariables = Exact<{
  eventId: string;
  dutyId?: string | null | undefined;
}>;


export type SecurityEventKarkunsByEventIdQuery = { securityEventKarkunsByEventId: Array<{ _id: string | null, eventId: string | null, karkunId: string | null, dutyId: string | null, dutyDetail: string | null, dutyCardBarcodeId: string | null, karkun: { _id: string | null, isKarkun: boolean | null, sharedData: { name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null } | null, visitorData: { city: string | null, country: string | null } | null, karkunData: { cityLocation: { _id: string | null, name: string | null } | null } | null } | null } | null> | null };

export type SecurityEventKarkunsByIdsQueryVariables = Exact<{
  ids: string;
}>;


export type SecurityEventKarkunsByIdsQuery = { securityEventKarkunsByIds: Array<{ _id: string | null, eventId: string | null, karkunId: string | null, dutyId: string | null, dutyDetail: string | null, dutyCardBarcodeId: string | null, duty: { _id: string | null, name: string | null, urduName: string | null } | null, karkun: { _id: string | null, isKarkun: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null, visitorData: { city: string | null, country: string | null } | null, karkunData: { cityLocation: { _id: string | null, name: string | null } | null } | null } | null } | null> | null };

export type SetDutyDetailMutationVariables = Exact<{
  ids: Array<string | null | undefined> | string;
  dutyDetail: string;
}>;


export type SetDutyDetailMutation = { setDutyDetail: Array<{ _id: string | null, eventId: string | null, karkunId: string | null, dutyId: string | null, dutyDetail: string | null, dutyCardBarcodeId: string | null } | null> | null };

export type AllSecurityEventsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityEventsQuery = { allSecurityEvents: Array<{ _id: string | null, name: string | null, eventDate: string | null, karkunCount: number | null } | null> | null };

export type CreateSecurityEventMutationVariables = Exact<{
  name: string;
  eventDate: string;
}>;


export type CreateSecurityEventMutation = { createSecurityEvent: { _id: string | null, name: string | null, eventDate: string | null } | null };

export type RemoveSecurityEventMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityEventMutation = { removeSecurityEvent: number | null };

export type UpdateSecurityEventMutationVariables = Exact<{
  _id: string;
  name: string;
  eventDate: string;
}>;


export type UpdateSecurityEventMutation = { updateSecurityEvent: { _id: string | null, name: string | null, eventDate: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SecurityFilesQueryVariables = Exact<{
  ownerType: string;
  ownerId: string;
}>;


export type SecurityFilesQuery = { securityFiles: Array<{ _id: string | null, ownerType: string | null, ownerId: string | null, name: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdBy: string | null } | null> | null };

export type SecurityFileDownloadQueryVariables = Exact<{
  _id: string;
  inline?: boolean | null | undefined;
}>;


export type SecurityFileDownloadQuery = { securityFileDownload: { url: string | null, fileName: string | null, mimeType: string | null } | null };

export type CreateSecurityFileUploadMutationVariables = Exact<{
  ownerType: string;
  ownerId: string;
  fileName: string;
  mimeType: string;
  size: number;
  name?: string | null | undefined;
}>;


export type CreateSecurityFileUploadMutation = { createSecurityFileUpload: { uploadId: string | null, url: string | null, contentType: string | null } | null };

export type CompleteSecurityFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type CompleteSecurityFileUploadMutation = { completeSecurityFileUpload: { _id: string | null } | null };

export type AbortSecurityFileUploadMutationVariables = Exact<{
  uploadId: string;
}>;


export type AbortSecurityFileUploadMutation = { abortSecurityFileUpload: boolean | null };

export type DeleteSecurityFileMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteSecurityFileMutation = { deleteSecurityFile: boolean | null };

export type SecurityIncidentSummaryFieldsFragment = { _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null };

export type SecurityIncidentFieldsFragment = { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null };

export type PagedSecurityIncidentsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  categoryId?: string | null | undefined;
  severity?: string | null | undefined;
  eventId?: string | null | undefined;
  boothId?: string | null | undefined;
  areaId?: string | null | undefined;
  riskId?: string | null | undefined;
  source?: string | null | undefined;
  personId?: string | null | undefined;
  text?: string | null | undefined;
  occurredFrom?: string | null | undefined;
  occurredTo?: string | null | undefined;
  overdueActions?: boolean | null | undefined;
  onlyRestricted?: boolean | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityIncidentsQuery = { pagedSecurityIncidents: { totalResults: number | null, data: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type SecurityIncidentByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityIncidentByIdQuery = { securityIncidentById: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type CreateSecurityIncidentMutationVariables = Exact<{
  title: string;
  occurredAt: string;
  categoryId: string;
  severity: string;
  eventId?: string | null | undefined;
  boothId?: string | null | undefined;
  areaId?: string | null | undefined;
  locationText?: string | null | undefined;
  riskId?: string | null | undefined;
  description: string;
  immediateActionTaken?: string | null | undefined;
  isRestricted?: boolean | null | undefined;
  people?: Array<Types.SecurityIncidentPersonInput | null | undefined> | Types.SecurityIncidentPersonInput | null | undefined;
}>;


export type CreateSecurityIncidentMutation = { createSecurityIncident: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type UpdateSecurityIncidentMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  occurredAt: string;
  categoryId: string;
  severity: string;
  eventId?: string | null | undefined;
  boothId?: string | null | undefined;
  areaId?: string | null | undefined;
  locationText?: string | null | undefined;
  riskId?: string | null | undefined;
  description: string;
  immediateActionTaken?: string | null | undefined;
  isRestricted?: boolean | null | undefined;
}>;


export type UpdateSecurityIncidentMutation = { updateSecurityIncident: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type AddSecurityIncidentTimelineEntryMutationVariables = Exact<{
  incidentId: string;
  text: string;
  at?: string | null | undefined;
}>;


export type AddSecurityIncidentTimelineEntryMutation = { addSecurityIncidentTimelineEntry: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type AddSecurityIncidentPersonMutationVariables = Exact<{
  incidentId: string;
  role: string;
  personId?: string | null | undefined;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type AddSecurityIncidentPersonMutation = { addSecurityIncidentPerson: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type UpdateSecurityIncidentPersonMutationVariables = Exact<{
  incidentId: string;
  entryId: string;
  role: string;
  personId?: string | null | undefined;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdateSecurityIncidentPersonMutation = { updateSecurityIncidentPerson: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type RemoveSecurityIncidentPersonMutationVariables = Exact<{
  incidentId: string;
  entryId: string;
}>;


export type RemoveSecurityIncidentPersonMutation = { removeSecurityIncidentPerson: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type UpdateSecurityIncidentInvestigationMutationVariables = Exact<{
  _id: string;
  version: number;
  investigatorPersonId?: string | null | undefined;
  findings?: string | null | undefined;
  rootCause?: string | null | undefined;
  rootCauseCategory?: string | null | undefined;
  contributingFactors?: Array<string | null | undefined> | string | null | undefined;
}>;


export type UpdateSecurityIncidentInvestigationMutation = { updateSecurityIncidentInvestigation: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type AddSecurityIncidentActionMutationVariables = Exact<{
  incidentId: string;
  type: string;
  description: string;
  ownerPersonId?: string | null | undefined;
  dueDate: string;
}>;


export type AddSecurityIncidentActionMutation = { addSecurityIncidentAction: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type UpdateSecurityIncidentActionMutationVariables = Exact<{
  incidentId: string;
  actionId: string;
  type: string;
  description: string;
  ownerPersonId?: string | null | undefined;
  dueDate: string;
}>;


export type UpdateSecurityIncidentActionMutation = { updateSecurityIncidentAction: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type RemoveSecurityIncidentActionMutationVariables = Exact<{
  incidentId: string;
  actionId: string;
}>;


export type RemoveSecurityIncidentActionMutation = { removeSecurityIncidentAction: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type CompleteSecurityIncidentActionMutationVariables = Exact<{
  incidentId: string;
  actionId: string;
  completedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type CompleteSecurityIncidentActionMutation = { completeSecurityIncidentAction: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type StartSecurityIncidentInvestigationMutationVariables = Exact<{
  _id: string;
}>;


export type StartSecurityIncidentInvestigationMutation = { startSecurityIncidentInvestigation: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type PlanSecurityIncidentActionsMutationVariables = Exact<{
  _id: string;
}>;


export type PlanSecurityIncidentActionsMutation = { planSecurityIncidentActions: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type MarkSecurityIncidentImplementedMutationVariables = Exact<{
  _id: string;
}>;


export type MarkSecurityIncidentImplementedMutation = { markSecurityIncidentImplemented: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type CloseSecurityIncidentMutationVariables = Exact<{
  _id: string;
}>;


export type CloseSecurityIncidentMutation = { closeSecurityIncident: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type VerifySecurityIncidentMutationVariables = Exact<{
  _id: string;
  effective: boolean;
  verifiedOn?: string | null | undefined;
  remarks?: string | null | undefined;
}>;


export type VerifySecurityIncidentMutation = { verifySecurityIncident: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type CloseSecurityIncidentWithoutActionMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type CloseSecurityIncidentWithoutActionMutation = { closeSecurityIncidentWithoutAction: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type CancelSecurityIncidentMutationVariables = Exact<{
  _id: string;
  cancellationReason?: string | null | undefined;
}>;


export type CancelSecurityIncidentMutation = { cancelSecurityIncident: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type ReopenSecurityIncidentMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type ReopenSecurityIncidentMutation = { reopenSecurityIncident: { reportedAt: string | null, reportedBy: string | null, sourceRefId: string | null, riskId: string | null, description: string | null, immediateActionTaken: string | null, investigatorPersonId: string | null, findings: string | null, rootCause: string | null, rootCauseCategory: string | null, contributingFactors: Array<string | null> | null, implementedAt: string | null, noActionReason: string | null, closedAt: string | null, closedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, categoryId: string | null, severity: string | null, source: string | null, eventId: string | null, boothId: string | null, areaId: string | null, locationText: string | null, isRestricted: boolean | null, status: string | null, version: number | null, overdueActionCount: number | null, risk: { _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null, people: Array<{ _id: string | null, role: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, notes: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null, timeline: Array<{ _id: string | null, at: string | null, text: string | null, by: string | null } | null> | null, investigator: { _id: string | null, sharedData: { name: string | null } | null } | null, actions: Array<{ _id: string | null, type: string | null, description: string | null, ownerPersonId: string | null, dueDate: string | null, completedOn: string | null, completedBy: string | null, remarks: string | null, isOverdue: boolean | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null, verifications: Array<{ effective: boolean | null, remarks: string | null, verifiedOn: string | null, verifiedBy: string | null } | null> | null, reopenings: Array<{ reason: string | null, at: string | null, by: string | null } | null> | null, category: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type PagedSecurityIncidentPeopleQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityIncidentPeopleQuery = { pagedSecurityIncidentPeople: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type AllSecurityIncidentCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityIncidentCategoriesQuery = { allSecurityIncidentCategories: Array<{ _id: string | null, name: string | null, description: string | null, defaultSeverity: string | null, systemKey: string | null, isActive: boolean | null, usedCount: number | null } | null> | null };

export type CreateSecurityIncidentCategoryMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
  defaultSeverity: string;
  isActive: boolean;
}>;


export type CreateSecurityIncidentCategoryMutation = { createSecurityIncidentCategory: { _id: string | null } | null };

export type UpdateSecurityIncidentCategoryMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
  defaultSeverity: string;
  isActive: boolean;
}>;


export type UpdateSecurityIncidentCategoryMutation = { updateSecurityIncidentCategory: { _id: string | null } | null };

export type RemoveSecurityIncidentCategoryMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityIncidentCategoryMutation = { removeSecurityIncidentCategory: number | null };

export type AllSecurityAreasQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityAreasQuery = { allSecurityAreas: Array<{ _id: string | null, name: string | null, description: string | null, isActive: boolean | null, usedCount: number | null } | null> | null };

export type CreateSecurityAreaMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
  isActive: boolean;
}>;


export type CreateSecurityAreaMutation = { createSecurityArea: { _id: string | null } | null };

export type UpdateSecurityAreaMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
  isActive: boolean;
}>;


export type UpdateSecurityAreaMutation = { updateSecurityArea: { _id: string | null } | null };

export type RemoveSecurityAreaMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityAreaMutation = { removeSecurityArea: number | null };

export type SecurityInspectionChecklistFieldsFragment = { _id: string | null, name: string | null, isActive: boolean | null, usageCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null } | null> | null };

export type SecurityInspectionSummaryFieldsFragment = { _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null };

export type SecurityInspectionFieldsFragment = { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null };

export type AllSecurityInspectionChecklistsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityInspectionChecklistsQuery = { allSecurityInspectionChecklists: Array<{ _id: string | null, name: string | null, isActive: boolean | null, usageCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null } | null> | null } | null> | null };

export type CreateSecurityInspectionChecklistMutationVariables = Exact<{
  name: string;
  items: Array<Types.SecurityInspectionChecklistItemInput | null | undefined> | Types.SecurityInspectionChecklistItemInput;
  isActive: boolean;
}>;


export type CreateSecurityInspectionChecklistMutation = { createSecurityInspectionChecklist: { _id: string | null, name: string | null, isActive: boolean | null, usageCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null } | null> | null } | null };

export type UpdateSecurityInspectionChecklistMutationVariables = Exact<{
  _id: string;
  name: string;
  items: Array<Types.SecurityInspectionChecklistItemInput | null | undefined> | Types.SecurityInspectionChecklistItemInput;
  isActive: boolean;
}>;


export type UpdateSecurityInspectionChecklistMutation = { updateSecurityInspectionChecklist: { _id: string | null, name: string | null, isActive: boolean | null, usageCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, items: Array<{ _id: string | null, title: string | null, guidance: string | null } | null> | null } | null };

export type RemoveSecurityInspectionChecklistMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityInspectionChecklistMutation = { removeSecurityInspectionChecklist: number | null };

export type PagedSecurityInspectionsQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  checklistId?: string | null | undefined;
  boothId?: string | null | undefined;
  areaId?: string | null | undefined;
  eventId?: string | null | undefined;
  withFailures?: boolean | null | undefined;
  text?: string | null | undefined;
  dateFrom?: string | null | undefined;
  dateTo?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityInspectionsQuery = { pagedSecurityInspections: { totalResults: number | null, data: Array<{ _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type SecurityInspectionByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityInspectionByIdQuery = { securityInspectionById: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type CreateSecurityInspectionMutationVariables = Exact<{
  checklistId: string;
  title: string;
  inspectionDate: string;
  inspectorPersonId?: string | null | undefined;
  boothId?: string | null | undefined;
  areaId?: string | null | undefined;
  eventId?: string | null | undefined;
}>;


export type CreateSecurityInspectionMutation = { createSecurityInspection: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type UpdateSecurityInspectionMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  inspectionDate: string;
  inspectorPersonId?: string | null | undefined;
  boothId?: string | null | undefined;
  areaId?: string | null | undefined;
  eventId?: string | null | undefined;
}>;


export type UpdateSecurityInspectionMutation = { updateSecurityInspection: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type StartSecurityInspectionMutationVariables = Exact<{
  _id: string;
}>;


export type StartSecurityInspectionMutation = { startSecurityInspection: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type RecordSecurityInspectionFindingMutationVariables = Exact<{
  inspectionId: string;
  findingId: string;
  result?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type RecordSecurityInspectionFindingMutation = { recordSecurityInspectionFinding: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type CompleteSecurityInspectionMutationVariables = Exact<{
  _id: string;
}>;


export type CompleteSecurityInspectionMutation = { completeSecurityInspection: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type CancelSecurityInspectionMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type CancelSecurityInspectionMutation = { cancelSecurityInspection: { startedAt: string | null, startedBy: string | null, completedAt: string | null, completedBy: string | null, cancelledAt: string | null, cancelledBy: string | null, cancellationReason: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, inspectionNo: string | null, title: string | null, checklistId: string | null, checklistName: string | null, inspectionDate: string | null, inspectorPersonId: string | null, boothId: string | null, areaId: string | null, eventId: string | null, status: string | null, failedCount: number | null, version: number | null, findings: Array<{ _id: string | null, itemId: string | null, title: string | null, guidance: string | null, result: string | null, notes: string | null, incidentId: string | null, incident: { _id: string | null, incidentNo: string | null, status: string | null } | null } | null> | null, inspector: { _id: string | null, sharedData: { name: string | null } | null } | null, booth: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, event: { _id: string | null, name: string | null } | null } | null };

export type RaiseSecurityIncidentFromInspectionFindingMutationVariables = Exact<{
  inspectionId: string;
  findingId: string;
  severity: string;
  description?: string | null | undefined;
}>;


export type RaiseSecurityIncidentFromInspectionFindingMutation = { raiseSecurityIncidentFromInspectionFinding: { _id: string | null, incidentNo: string | null } | null };

export type SecurityLostFoundSummaryFieldsFragment = { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null };

export type SecurityLostFoundFieldsFragment = { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null };

export type PagedSecurityLostFoundItemsQueryVariables = Exact<{
  kind?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  text?: string | null | undefined;
  occurredFrom?: string | null | undefined;
  occurredTo?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityLostFoundItemsQuery = { pagedSecurityLostFoundItems: { totalResults: number | null, data: Array<{ _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type SecurityLostFoundItemByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityLostFoundItemByIdQuery = { securityLostFoundItemById: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type SecurityLostFoundMatchCandidatesQueryVariables = Exact<{
  _id: string;
  text?: string | null | undefined;
}>;


export type SecurityLostFoundMatchCandidatesQuery = { securityLostFoundMatchCandidates: Array<{ _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null> | null };

export type CreateSecurityLostFoundItemMutationVariables = Exact<{
  kind: string;
  description: string;
  occurredAt: string;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  locationText?: string | null | undefined;
  contactName?: string | null | undefined;
  contactPhone?: string | null | undefined;
  contactCnic?: string | null | undefined;
  storedAt?: string | null | undefined;
}>;


export type CreateSecurityLostFoundItemMutation = { createSecurityLostFoundItem: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type UpdateSecurityLostFoundItemMutationVariables = Exact<{
  _id: string;
  version: number;
  description: string;
  occurredAt: string;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  locationText?: string | null | undefined;
  contactName?: string | null | undefined;
  contactPhone?: string | null | undefined;
  contactCnic?: string | null | undefined;
  storedAt?: string | null | undefined;
}>;


export type UpdateSecurityLostFoundItemMutation = { updateSecurityLostFoundItem: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type MatchSecurityLostFoundItemsMutationVariables = Exact<{
  _id: string;
  otherId: string;
}>;


export type MatchSecurityLostFoundItemsMutation = { matchSecurityLostFoundItems: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type UnmatchSecurityLostFoundItemMutationVariables = Exact<{
  _id: string;
}>;


export type UnmatchSecurityLostFoundItemMutation = { unmatchSecurityLostFoundItem: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type ReturnSecurityLostFoundItemMutationVariables = Exact<{
  _id: string;
  returnedToName: string;
  returnedToCnic?: string | null | undefined;
  returnedToPhone?: string | null | undefined;
  returnNote?: string | null | undefined;
  returnedAt?: string | null | undefined;
}>;


export type ReturnSecurityLostFoundItemMutation = { returnSecurityLostFoundItem: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type DisposeSecurityLostFoundItemMutationVariables = Exact<{
  _id: string;
  note: string;
}>;


export type DisposeSecurityLostFoundItemMutation = { disposeSecurityLostFoundItem: { reportedAt: string | null, reportedBy: string | null, contactCnic: string | null, matchedAt: string | null, matchedBy: string | null, returnedToName: string | null, returnedToCnic: string | null, returnedToPhone: string | null, returnNote: string | null, returnedAt: string | null, returnedBy: string | null, disposalNote: string | null, disposedAt: string | null, disposedBy: string | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, matchedItem: { _id: string | null, itemNo: string | null, kind: string | null, description: string | null, occurredAt: string | null, eventId: string | null, areaId: string | null, locationText: string | null, contactName: string | null, contactPhone: string | null, storedAt: string | null, status: string | null, matchedItemId: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null } | null };

export type AddSecurityGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddSecurityGroupMemberMutation = { addSecurityGroupMember: boolean | null };

export type AddSecurityPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type AddSecurityPermissionCommitteeMutation = { addSecurityPermissionCommittee: boolean | null };

export type AddSecurityPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type AddSecurityPermissionGroupMutation = { addSecurityPermissionGroup: boolean | null };

export type AddSecurityPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  karkunId: string;
}>;


export type AddSecurityPermissionUserMutation = { addSecurityPermissionUser: boolean | null };

export type CreateSecurityUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateSecurityUserGroupMutation = { createSecurityUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeleteSecurityUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteSecurityUserGroupMutation = { deleteSecurityUserGroup: boolean | null };

export type PagedSecurityPermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityPermissionKarkunsQuery = { pagedSecurityPermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type RemoveSecurityGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemoveSecurityGroupMemberMutation = { removeSecurityGroupMember: boolean | null };

export type RemoveSecurityPermissionCommitteeMutationVariables = Exact<{
  permissionKey: string;
  committeeId: string;
}>;


export type RemoveSecurityPermissionCommitteeMutation = { removeSecurityPermissionCommittee: boolean | null };

export type RemoveSecurityPermissionGroupMutationVariables = Exact<{
  permissionKey: string;
  groupId: string;
}>;


export type RemoveSecurityPermissionGroupMutation = { removeSecurityPermissionGroup: boolean | null };

export type RemoveSecurityPermissionUserMutationVariables = Exact<{
  permissionKey: string;
  userId: string;
}>;


export type RemoveSecurityPermissionUserMutation = { removeSecurityPermissionUser: boolean | null };

export type SecurityPermissionAssignmentsQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityPermissionAssignmentsQuery = { securityPermissionAssignments: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string, name: string } | null> | null, committees: Array<{ committeeId: string, name: string, locationName: string | null } | null> | null } | null> | null } | null> | null };

export type SecurityUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityUserGroupsQuery = { securityUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type UpdateSecurityUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdateSecurityUserGroupMutation = { updateSecurityUserGroup: { _id: string, name: string, description: string | null } | null };

export type SecurityQmsDashboardQueryVariables = Exact<{
  dateFrom?: string | null | undefined;
  dateTo?: string | null | undefined;
  eventId?: string | null | undefined;
}>;


export type SecurityQmsDashboardQuery = { securityQmsDashboard: { dateFrom: string | null, dateTo: string | null, eventId: string | null, incidents: { total: number | null, open: number | null, closed: number | null, cancelled: number | null, meanHoursToAcknowledge: number | null, meanHoursToClose: number | null, byCategory: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, bySeverity: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byArea: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, byBooth: Array<{ key: string | null, label: string | null, count: number | null } | null> | null, heatmap: Array<{ day: number | null, hour: number | null, count: number | null } | null> | null, monthly: Array<{ month: string | null, reported: number | null, closed: number | null } | null> | null } | null, actionsByOwner: Array<{ personId: string | null, name: string | null, open: number | null, overdue: number | null } | null> | null, repeatPeople: Array<{ personId: string | null, name: string | null, count: number | null } | null> | null, risks: { active: number | null, reviewOverdue: number | null, byLevel: Array<{ key: string | null, label: string | null, count: number | null } | null> | null } | null, inspections: { completed: number | null, withFailures: number | null, drills: number | null } | null, alerts: Array<{ key: string | null, count: number | null, message: string | null } | null> | null } | null };

export type SecurityQmsSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityQmsSettingsQuery = { securityQmsSettings: { restrictionExpiryWarningDays: number | null, drillIntervalDays: number | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityQmsSettingsMutationVariables = Exact<{
  restrictionExpiryWarningDays: number;
  drillIntervalDays: number;
}>;


export type UpdateSecurityQmsSettingsMutation = { updateSecurityQmsSettings: { restrictionExpiryWarningDays: number | null, drillIntervalDays: number | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SecurityRestrictionFieldsFragment = { _id: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, type: string | null, reason: string | null, scope: string | null, incidentIds: Array<string | null> | null, effectiveFrom: string | null, effectiveTo: string | null, status: string | null, state: string | null, liftedAt: string | null, liftedBy: string | null, liftedReason: string | null, version: number | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, isVisitor: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null };

export type PagedSecurityRestrictionsQueryVariables = Exact<{
  text?: string | null | undefined;
  type?: string | null | undefined;
  state?: string | null | undefined;
  personId?: string | null | undefined;
  incidentId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityRestrictionsQuery = { pagedSecurityRestrictions: { totalResults: number | null, data: Array<{ _id: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, type: string | null, reason: string | null, scope: string | null, incidentIds: Array<string | null> | null, effectiveFrom: string | null, effectiveTo: string | null, status: string | null, state: string | null, liftedAt: string | null, liftedBy: string | null, liftedReason: string | null, version: number | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, isVisitor: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null> | null } | null };

export type SecurityRestrictionByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityRestrictionByIdQuery = { securityRestrictionById: { _id: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, type: string | null, reason: string | null, scope: string | null, incidentIds: Array<string | null> | null, effectiveFrom: string | null, effectiveTo: string | null, status: string | null, state: string | null, liftedAt: string | null, liftedBy: string | null, liftedReason: string | null, version: number | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null, isRestricted: boolean | null } | null> | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, isVisitor: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null };

export type SecurityRestrictionOverridesQueryVariables = Exact<{
  restrictionId: string;
}>;


export type SecurityRestrictionOverridesQuery = { securityRestrictionOverrides: Array<{ _id: string | null, at: string | null, by: string | null, cardKind: string | null, cardNumber: string | null, boothId: string | null, booth: { _id: string | null, name: string | null } | null } | null> | null };

export type CheckSecurityRestrictionsQueryVariables = Exact<{
  personId?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumbers?: Array<string | null | undefined> | string | null | undefined;
}>;


export type CheckSecurityRestrictionsQuery = { checkSecurityRestrictions: Array<{ _id: string | null, type: string | null, scope: string | null, reason: string | null, effectiveFrom: string | null, effectiveTo: string | null, personId: string | null, name: string | null, matchedBy: string | null, person: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type CreateSecurityRestrictionMutationVariables = Exact<{
  personId?: string | null | undefined;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  type: string;
  reason: string;
  scope: string;
  incidentIds?: Array<string | null | undefined> | string | null | undefined;
  effectiveFrom?: string | null | undefined;
  effectiveTo?: string | null | undefined;
}>;


export type CreateSecurityRestrictionMutation = { createSecurityRestriction: { _id: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, type: string | null, reason: string | null, scope: string | null, incidentIds: Array<string | null> | null, effectiveFrom: string | null, effectiveTo: string | null, status: string | null, state: string | null, liftedAt: string | null, liftedBy: string | null, liftedReason: string | null, version: number | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, isVisitor: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null };

export type UpdateSecurityRestrictionMutationVariables = Exact<{
  _id: string;
  version: number;
  personId?: string | null | undefined;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  type: string;
  reason: string;
  scope: string;
  incidentIds?: Array<string | null | undefined> | string | null | undefined;
  effectiveFrom?: string | null | undefined;
  effectiveTo?: string | null | undefined;
}>;


export type UpdateSecurityRestrictionMutation = { updateSecurityRestriction: { _id: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, type: string | null, reason: string | null, scope: string | null, incidentIds: Array<string | null> | null, effectiveFrom: string | null, effectiveTo: string | null, status: string | null, state: string | null, liftedAt: string | null, liftedBy: string | null, liftedReason: string | null, version: number | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, isVisitor: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null };

export type LiftSecurityRestrictionMutationVariables = Exact<{
  _id: string;
  reason: string;
}>;


export type LiftSecurityRestrictionMutation = { liftSecurityRestriction: { _id: string | null, personId: string | null, name: string | null, cnicNumber: string | null, phoneNumber: string | null, type: string | null, reason: string | null, scope: string | null, incidentIds: Array<string | null> | null, effectiveFrom: string | null, effectiveTo: string | null, status: string | null, state: string | null, liftedAt: string | null, liftedBy: string | null, liftedReason: string | null, version: number | null, fileCount: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, isVisitor: boolean | null, sharedData: { name: string | null, cnicNumber: string | null, contactNumber1: string | null, imageThumbnailUrl: string | null } | null } | null } | null };

export type PagedSecurityRestrictionPeopleQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityRestrictionPeopleQuery = { pagedSecurityRestrictionPeople: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type SecurityRiskSummaryFieldsFragment = { _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type SecurityRiskFieldsFragment = { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null };

export type PagedSecurityRisksQueryVariables = Exact<{
  statuses?: Array<string | null | undefined> | string | null | undefined;
  level?: string | null | undefined;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  reviewOverdue?: boolean | null | undefined;
  text?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityRisksQuery = { pagedSecurityRisks: { totalResults: number | null, data: Array<{ _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type SecurityRiskByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityRiskByIdQuery = { securityRiskById: { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type SecurityEventRiskAssessmentQueryVariables = Exact<{
  eventId: string;
}>;


export type SecurityEventRiskAssessmentQuery = { securityEventRiskAssessment: { eventId: string | null, totalIncidents: number | null, linkedToEventRisks: number | null, linkedToOtherRisks: number | null, unforeseenIncidents: number | null, risks: Array<{ incidentCount: number | null, risk: { controls: Array<string | null> | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null } | null> | null } | null };

export type SecurityIncidentRiskOptionsQueryVariables = Exact<{
  eventId?: string | null | undefined;
  text?: string | null | undefined;
}>;


export type SecurityIncidentRiskOptionsQuery = { securityIncidentRiskOptions: Array<{ _id: string | null, riskNo: string | null, title: string | null, status: string | null } | null> | null };

export type CreateSecurityRiskMutationVariables = Exact<{
  title: string;
  description?: string | null | undefined;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  likelihood: number;
  impact: number;
  controls?: Array<string | null | undefined> | string | null | undefined;
  residualLikelihood?: number | null | undefined;
  residualImpact?: number | null | undefined;
  ownerPersonId?: string | null | undefined;
  reviewDate?: string | null | undefined;
}>;


export type CreateSecurityRiskMutation = { createSecurityRisk: { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type UpdateSecurityRiskMutationVariables = Exact<{
  _id: string;
  version: number;
  title: string;
  description?: string | null | undefined;
  eventId?: string | null | undefined;
  areaId?: string | null | undefined;
  likelihood: number;
  impact: number;
  controls?: Array<string | null | undefined> | string | null | undefined;
  residualLikelihood?: number | null | undefined;
  residualImpact?: number | null | undefined;
  ownerPersonId?: string | null | undefined;
  reviewDate?: string | null | undefined;
}>;


export type UpdateSecurityRiskMutation = { updateSecurityRisk: { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type ReviewSecurityRiskMutationVariables = Exact<{
  _id: string;
  version: number;
  notes?: string | null | undefined;
  nextReviewDate?: string | null | undefined;
}>;


export type ReviewSecurityRiskMutation = { reviewSecurityRisk: { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CloseSecurityRiskMutationVariables = Exact<{
  _id: string;
  version: number;
  reason: string;
}>;


export type CloseSecurityRiskMutation = { closeSecurityRisk: { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type ReopenSecurityRiskMutationVariables = Exact<{
  _id: string;
  version: number;
}>;


export type ReopenSecurityRiskMutation = { reopenSecurityRisk: { description: string | null, controls: Array<string | null> | null, closedAt: string | null, closedBy: string | null, closureReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, _id: string | null, riskNo: string | null, title: string | null, eventId: string | null, areaId: string | null, likelihood: number | null, impact: number | null, score: number | null, level: string | null, residualLikelihood: number | null, residualImpact: number | null, residualScore: number | null, residualLevel: string | null, ownerPersonId: string | null, reviewDate: string | null, reviewOverdue: boolean | null, status: string | null, version: number | null, reviews: Array<{ at: string | null, by: string | null, notes: string | null } | null> | null, incidents: Array<{ _id: string | null, incidentNo: string | null, title: string | null, occurredAt: string | null, severity: string | null, status: string | null } | null> | null, event: { _id: string | null, name: string | null } | null, area: { _id: string | null, name: string | null } | null, owner: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type CopySecurityEventRisksMutationVariables = Exact<{
  fromEventId: string;
  toEventId: string;
}>;


export type CopySecurityEventRisksMutation = { copySecurityEventRisks: number | null };

export type PagedSecurityQmsPeopleQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedSecurityQmsPeopleQuery = { pagedSecurityQmsPeople: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type SecurityCardPersonFieldsFragment = { _id: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, bloodGroup: string | null, dutyNames: Array<string | null> | null, jobName: string | null, cardBarcodeId: string | null, cardBarcodeGeneratedAt: string | null };

export type PagedSecurityCardPeopleQueryVariables = Exact<{
  kind: string;
  filter?: Types.SecurityCardPeopleFilter | null | undefined;
}>;


export type PagedSecurityCardPeopleQuery = { pagedSecurityCardPeople: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, bloodGroup: string | null, dutyNames: Array<string | null> | null, jobName: string | null, cardBarcodeId: string | null, cardBarcodeGeneratedAt: string | null } | null> | null } | null };

export type GenerateSecurityCardsMutationVariables = Exact<{
  kind: string;
  personIds: Array<string> | string;
}>;


export type GenerateSecurityCardsMutation = { generateSecurityCards: Array<{ _id: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, bloodGroup: string | null, dutyNames: Array<string | null> | null, jobName: string | null, cardBarcodeId: string | null, cardBarcodeGeneratedAt: string | null } | null> | null };

export type SecurityCardsQueryVariables = Exact<{
  kind: string;
  cardType: string;
  personIds: Array<string> | string;
  dutyId?: string | null | undefined;
  dutyShiftId?: string | null | undefined;
}>;


export type SecurityCardsQuery = { securityCards: { meetingDate: string | null, cards: Array<{ _id: string | null, name: string | null, imageUrl: string | null, bloodGroup: string | null, roleName: string | null, shiftNames: Array<string | null> | null, percentage: number | null, barcodeId: string | null } | null> | null } | null };

export type AddSecurityServerProfileImageMutationVariables = Exact<{
  profileId: string;
  imageData: string;
}>;


export type AddSecurityServerProfileImageMutation = { addSecurityServerProfileImage: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, deletedAt: string | null, defaultImageId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, images: Array<{ _id: string | null, imageUrl: string | null, uploadedAt: string | null } | null> | null } | null };

export type AllSecurityServerChannelsQueryVariables = Exact<{
  includeDeleted?: boolean | null | undefined;
}>;


export type AllSecurityServerChannelsQuery = { allSecurityServerChannels: Array<{ _id: string | null, name: string | null, enabled: boolean | null, similarityThreshold: number | null, recognitionFps: number | null, minFaceSizePx: number | null, minFaceQuality: number | null, alertsCount: number | null, deletedAt: string | null, connection: { host: string | null, port: number | null, path: string | null, username: string | null, hasPassword: boolean | null } | null } | null> | null };

export type CreateMissingSecurityServerAlertThumbnailsMutationVariables = Exact<{ [key: string]: never; }>;


export type CreateMissingSecurityServerAlertThumbnailsMutation = { createMissingSecurityServerAlertThumbnails: number | null };

export type CreateMissingSecurityServerProfileThumbnailsMutationVariables = Exact<{ [key: string]: never; }>;


export type CreateMissingSecurityServerProfileThumbnailsMutation = { createMissingSecurityServerProfileThumbnails: number | null };

export type CreateSecurityServerChannelMutationVariables = Exact<{
  name: string;
  enabled: boolean;
  similarityThreshold?: number | null | undefined;
  recognitionFps: number;
  minFaceSizePx?: number | null | undefined;
  minFaceQuality?: number | null | undefined;
  connection: Types.SecurityServerChannelConnectionInput;
}>;


export type CreateSecurityServerChannelMutation = { createSecurityServerChannel: { _id: string | null } | null };

export type CreateSecurityServerProfileMutationVariables = Exact<{
  name: string;
  isTest: boolean;
}>;


export type CreateSecurityServerProfileMutation = { createSecurityServerProfile: { _id: string | null } | null };

export type DeleteSecurityServerChannelMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteSecurityServerChannelMutation = { deleteSecurityServerChannel: number | null };

export type DeleteSecurityServerProfileMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteSecurityServerProfileMutation = { deleteSecurityServerProfile: number | null };

export type PagedSecurityServerAlertGroupsQueryVariables = Exact<{
  filter?: Types.SecurityServerAlertFilter | null | undefined;
}>;


export type PagedSecurityServerAlertGroupsQuery = { pagedSecurityServerAlertGroups: { totalResults: number | null, data: Array<{ profileId: string | null, profileName: string | null, profileIsTest: boolean | null, alertCount: number | null, notReviewedCount: number | null, firstTimestamp: string | null, lastTimestamp: string | null, latestImageUrl: string | null, latestThumbnailUrl: string | null } | null> | null } | null };

export type PagedSecurityServerAlertsQueryVariables = Exact<{
  filter?: Types.SecurityServerAlertFilter | null | undefined;
}>;


export type PagedSecurityServerAlertsQuery = { pagedSecurityServerAlerts: { totalResults: number | null, data: Array<{ _id: string | null, profileId: string | null, profileName: string | null, profileIsTest: boolean | null, channelId: string | null, channelName: string | null, timestamp: string | null, similarityScore: number | null, imageUrl: string | null, thumbnailUrl: string | null, review: string | null } | null> | null } | null };

export type PagedSecurityServerProfilesQueryVariables = Exact<{
  filter?: Types.SecurityServerProfileFilter | null | undefined;
}>;


export type PagedSecurityServerProfilesQuery = { pagedSecurityServerProfiles: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, updatedAt: string | null, deletedAt: string | null, defaultImageId: string | null, images: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null> | null } | null };

export type RemoveSecurityServerProfileImageMutationVariables = Exact<{
  profileId: string;
  imageId: string;
}>;


export type RemoveSecurityServerProfileImageMutation = { removeSecurityServerProfileImage: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, deletedAt: string | null, defaultImageId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, images: Array<{ _id: string | null, imageUrl: string | null, uploadedAt: string | null } | null> | null } | null };

export type SecurityServerAlertByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityServerAlertByIdQuery = { securityServerAlertById: { _id: string | null, profileId: string | null, profileName: string | null, profileIsTest: boolean | null, channelId: string | null, channelName: string | null, timestamp: string | null, similarityScore: number | null, faceSizePx: number | null, faceQualityScore: number | null, faceQualityReasons: Array<string | null> | null, imageUrl: string | null, review: string | null, reviewedAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SecurityServerAlertSyncStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type SecurityServerAlertSyncStatusQuery = { securityServerAlertSyncStatus: { lastSyncedAt: string | null } | null };

export type SecurityServerChannelByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityServerChannelByIdQuery = { securityServerChannelById: { _id: string | null, name: string | null, enabled: boolean | null, similarityThreshold: number | null, recognitionFps: number | null, minFaceSizePx: number | null, minFaceQuality: number | null, alertsCount: number | null, deletedAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, connection: { host: string | null, port: number | null, path: string | null, username: string | null, hasPassword: boolean | null } | null } | null };

export type SecurityServerProfileByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityServerProfileByIdQuery = { securityServerProfileById: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, deletedAt: string | null, defaultImageId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, images: Array<{ _id: string | null, imageUrl: string | null, uploadedAt: string | null } | null> | null } | null };

export type SecurityServerUsageStatsQueryVariables = Exact<{
  minutes: number;
}>;


export type SecurityServerUsageStatsQuery = { securityServerUsageStats: { minutes: number | null, coveredSeconds: number | null, lastBucketAt: string | null, server: { windowCount: number | null, activeChannels: number | null, dnnTarget: string | null, inferenceBusyAvgPct: number | null, inferenceBusyMaxPct: number | null, gpuUtilAvgPct: number | null, gpuUtilMaxPct: number | null, gpuMemUsedMb: number | null, gpuMemTotalMb: number | null, cpuAvgPct: number | null, cpuCores: number | null, eventLoopLagP95Ms: number | null, eventLoopLagMaxMs: number | null } | null, channels: Array<{ channelId: string | null, name: string | null, recognitionFps: number | null, frameWidth: number | null, frameHeight: number | null, readFps: number | null, processedFps: number | null, busySkipPct: number | null, inferenceSharePct: number | null, faces: number | null, skippedFaceSize: number | null, skippedFaceQuality: number | null, faceSkipPct: number | null, readFailures: number | null, reconnects: number | null } | null> | null } | null };

export type SetSecurityServerAlertReviewMutationVariables = Exact<{
  _id: string;
  review?: string | null | undefined;
}>;


export type SetSecurityServerAlertReviewMutation = { setSecurityServerAlertReview: { _id: string | null, review: string | null, reviewedAt: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type SetSecurityServerProfileDefaultImageMutationVariables = Exact<{
  profileId: string;
  imageId: string;
}>;


export type SetSecurityServerProfileDefaultImageMutation = { setSecurityServerProfileDefaultImage: { _id: string | null, defaultImageId: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityServerChannelMutationVariables = Exact<{
  _id: string;
  name: string;
  enabled: boolean;
  similarityThreshold?: number | null | undefined;
  recognitionFps: number;
  minFaceSizePx?: number | null | undefined;
  minFaceQuality?: number | null | undefined;
  connection: Types.SecurityServerChannelConnectionInput;
}>;


export type UpdateSecurityServerChannelMutation = { updateSecurityServerChannel: { _id: string | null, name: string | null, enabled: boolean | null, similarityThreshold: number | null, recognitionFps: number | null, minFaceSizePx: number | null, minFaceQuality: number | null, updatedAt: string | null, updatedBy: string | null, connection: { host: string | null, port: number | null, path: string | null, username: string | null, hasPassword: boolean | null } | null } | null };

export type UpdateSecurityServerProfileMutationVariables = Exact<{
  _id: string;
  name: string;
  isTest: boolean;
}>;


export type UpdateSecurityServerProfileMutation = { updateSecurityServerProfile: { _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, deletedAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, images: Array<{ _id: string | null, imageUrl: string | null, uploadedAt: string | null } | null> | null } | null };

export type CreateSecurityEventDutyMutationVariables = Exact<{
  name: string;
  urduName: string;
}>;


export type CreateSecurityEventDutyMutation = { createSecurityEventDuty: { _id: string | null, name: string | null, urduName: string | null } | null };

export type RemoveSecurityEventDutyMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityEventDutyMutation = { removeSecurityEventDuty: number | null };

export type SetupAllSecurityEventDutiesQueryVariables = Exact<{ [key: string]: never; }>;


export type SetupAllSecurityEventDutiesQuery = { allSecurityEventDuties: Array<{ _id: string | null, name: string | null, urduName: string | null, overallUsedCount: number | null } | null> | null };

export type SetupSecurityEventDutyByIdQueryVariables = Exact<{
  id: string;
}>;


export type SetupSecurityEventDutyByIdQuery = { securityEventDutyById: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityEventDutyMutationVariables = Exact<{
  id: string;
  name: string;
  urduName: string;
}>;


export type UpdateSecurityEventDutyMutation = { updateSecurityEventDuty: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AllSecurityEventLangarDishesQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityEventLangarDishesQuery = { allSecurityEventLangarDishes: Array<{ _id: string | null, name: string | null, urduName: string | null, overallUsedCount: number | null } | null> | null };

export type CreateSecurityEventLangarDishMutationVariables = Exact<{
  name: string;
  urduName: string;
}>;


export type CreateSecurityEventLangarDishMutation = { createSecurityEventLangarDish: { _id: string | null, name: string | null, urduName: string | null } | null };

export type RemoveSecurityEventLangarDishMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityEventLangarDishMutation = { removeSecurityEventLangarDish: number | null };

export type SecurityEventLangarDishByIdQueryVariables = Exact<{
  id: string;
}>;


export type SecurityEventLangarDishByIdQuery = { securityEventLangarDishById: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityEventLangarDishMutationVariables = Exact<{
  id: string;
  name: string;
  urduName: string;
}>;


export type UpdateSecurityEventLangarDishMutation = { updateSecurityEventLangarDish: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AllSecurityEventLangarLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityEventLangarLocationsQuery = { allSecurityEventLangarLocations: Array<{ _id: string | null, name: string | null, urduName: string | null, overallUsedCount: number | null } | null> | null };

export type CreateSecurityEventLangarLocationMutationVariables = Exact<{
  name: string;
  urduName: string;
}>;


export type CreateSecurityEventLangarLocationMutation = { createSecurityEventLangarLocation: { _id: string | null, name: string | null, urduName: string | null } | null };

export type RemoveSecurityEventLangarLocationMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityEventLangarLocationMutation = { removeSecurityEventLangarLocation: number | null };

export type SecurityEventLangarLocationByIdQueryVariables = Exact<{
  id: string;
}>;


export type SecurityEventLangarLocationByIdQuery = { securityEventLangarLocationById: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityEventLangarLocationMutationVariables = Exact<{
  id: string;
  name: string;
  urduName: string;
}>;


export type UpdateSecurityEventLangarLocationMutation = { updateSecurityEventLangarLocation: { _id: string | null, name: string | null, urduName: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AllSecurityBoothsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllSecurityBoothsQuery = { allSecurityBooths: Array<{ _id: string | null, name: string | null, code: string | null, boothType: string | null } | null> | null };

export type CreateSecurityBoothMutationVariables = Exact<{
  name: string;
  code: string;
  boothType: string;
}>;


export type CreateSecurityBoothMutation = { createSecurityBooth: { _id: string | null, name: string | null, code: string | null, boothType: string | null } | null };

export type RemoveSecurityBoothMutationVariables = Exact<{
  _id: string;
}>;


export type RemoveSecurityBoothMutation = { removeSecurityBooth: number | null };

export type SecurityBoothByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityBoothByIdQuery = { securityBoothById: { _id: string | null, name: string | null, code: string | null, boothType: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityBoothMutationVariables = Exact<{
  _id: string;
  name: string;
  code: string;
}>;


export type UpdateSecurityBoothMutation = { updateSecurityBooth: { _id: string | null, name: string | null, code: string | null, boothType: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type CancelBaggageCardMutationVariables = Exact<{
  _id: string;
}>;


export type CancelBaggageCardMutation = { cancelBaggageCard: { _id: string | null, status: string | null, cancelledAt: string | null, cancelledBy: string | null } | null };

export type CancelParkingCardMutationVariables = Exact<{
  _id: string;
}>;


export type CancelParkingCardMutation = { cancelParkingCard: { _id: string | null, status: string | null, cancelledAt: string | null, cancelledBy: string | null } | null };

export type CreateSecurityVisitorMutationVariables = Exact<{
  name: string;
  parentName: string;
  cnicNumber?: string | null | undefined;
  ehadDate: string;
  birthDate?: string | null | undefined;
  referenceName: string;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  city?: string | null | undefined;
  country?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  tagIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type CreateSecurityVisitorMutation = { createSecurityVisitor: { _id: string | null } | null };

export type DeleteSecurityVisitorMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteSecurityVisitorMutation = { deleteSecurityVisitor: number | null };

export type IssueBaggageCardMutationVariables = Exact<{
  visitorId: string;
  boothId: string;
  baggageDetails?: string | null | undefined;
  bagLocation: string;
  imageData?: string | null | undefined;
}>;


export type IssueBaggageCardMutation = { issueBaggageCard: { _id: string | null, visitorId: string | null, cardType: string | null, boothName: string | null, cardNumber: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, refVisitor: { _id: string | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null } | null, visitorData: { city: string | null, criminalRecord: string | null } | null } | null } | null };

export type IssueParkingCardMutationVariables = Exact<{
  visitorId: string;
  boothId: string;
  vehicleType: string;
  registrationNumber?: string | null | undefined;
  imageData?: string | null | undefined;
}>;


export type IssueParkingCardMutation = { issueParkingCard: { _id: string | null, visitorId: string | null, cardType: string | null, boothName: string | null, cardNumber: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, refVisitor: { _id: string | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null } | null, visitorData: { city: string | null, criminalRecord: string | null } | null } | null } | null };

export type IssuedVisitorCardsByVisitorIdQueryVariables = Exact<{
  visitorId: string;
}>;


export type IssuedVisitorCardsByVisitorIdQuery = { issuedVisitorCardsByVisitorId: Array<{ _id: string | null, visitorId: string | null, cardType: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null } | null> | null };

export type PagedSecurityVisitorsQueryVariables = Exact<{
  filter?: Types.VisitorFilter | null | undefined;
}>;


export type PagedSecurityVisitorsQuery = { pagedSecurityVisitors: { totalResults: number | null, data: Array<{ _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, imageVectorData: { status: string | null } | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null> | null } | null };

export type PagedVisitorCardsByVisitorIdQueryVariables = Exact<{
  visitorId: string;
  cardType: string;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedVisitorCardsByVisitorIdQuery = { pagedVisitorCardsByVisitorId: { totalResults: number | null, data: Array<{ _id: string | null, visitorId: string | null, cardType: string | null, boothName: string | null, cardNumber: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnedToName: string | null, returnedToCnicNumber: string | null, returnedToImageUrl: string | null, cancelledAt: string | null, cancelledBy: string | null, refVisitor: { _id: string | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null } | null, visitorData: { city: string | null, criminalRecord: string | null } | null } | null } | null> | null } | null };

export type ReturnBaggageCardMutationVariables = Exact<{
  _id: string;
  returnedToName?: string | null | undefined;
  returnedToCnicNumber?: string | null | undefined;
  returnedToImageData?: string | null | undefined;
}>;


export type ReturnBaggageCardMutation = { returnBaggageCard: { _id: string | null, status: string | null, returnedAt: string | null, returnedBy: string | null, returnedToName: string | null, returnedToCnicNumber: string | null, returnedToImageUrl: string | null } | null };

export type ReturnParkingCardMutationVariables = Exact<{
  _id: string;
  returnedToName?: string | null | undefined;
  returnedToCnicNumber?: string | null | undefined;
  returnedToImageData?: string | null | undefined;
}>;


export type ReturnParkingCardMutation = { returnParkingCard: { _id: string | null, status: string | null, returnedAt: string | null, returnedBy: string | null, returnedToName: string | null, returnedToCnicNumber: string | null, returnedToImageUrl: string | null } | null };

export type SearchVisitorStayByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SearchVisitorStayByIdQuery = { visitorStayById: { _id: string | null, visitorId: string | null, cardNumber: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, dutyName: string | null, shiftName: string | null, cancelledDate: string | null, isExpired: boolean | null, createdAt: string | null, createdBy: string | null, refVisitor: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null } | null } | null } | null };

export type SecurityFaceVectorFromImageQueryVariables = Exact<{
  imageData: string;
}>;


export type SecurityFaceVectorFromImageQuery = { securityFaceVectorFromImage: { status: string | null, vector: Array<number> | null } | null };

export type SecurityReadCardBarcodeQueryVariables = Exact<{
  imageData: string;
}>;


export type SecurityReadCardBarcodeQuery = { securityReadCardBarcode: string | null };

export type SecurityReadIdCardQueryVariables = Exact<{
  imageData: string;
}>;


export type SecurityReadIdCardQuery = { securityReadIdCard: { status: string | null, textLines: Array<string | null> | null, identityNumber: string | null, name: string | null, fatherName: string | null, husbandName: string | null, gender: string | null, dateOfBirth: string | null, dateOfIssue: string | null, dateOfExpiry: string | null } | null };

export type SecurityVisitorByCnicQueryVariables = Exact<{
  cnicNumbers: Array<string | null | undefined> | string;
}>;


export type SecurityVisitorByCnicQuery = { securityVisitorByCnic: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null } | null } | null };

export type SecurityRegistrationVisitorByIdQueryVariables = Exact<{
  _id: string;
}>;


export type SecurityRegistrationVisitorByIdQuery = { securityVisitorById: { _id: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, ehadDate: string | null, birthDate: string | null, referenceName: string | null, contactNumber1: string | null, contactNumber2: string | null, currentAddress: string | null, permanentAddress: string | null, educationalQualification: string | null, meansOfEarning: string | null, imageUrl: string | null, tagIds: Array<string | null> | null, tags: Array<{ _id: string | null, name: string | null, color: string | null, textColor: string | null } | null> | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null };

export type SecurityVisitorsByFaceVectorQueryVariables = Exact<{
  vector: Array<number> | number;
  limit?: number | null | undefined;
}>;


export type SecurityVisitorsByFaceVectorQuery = { securityVisitorsByFaceVector: Array<{ score: number | null, person: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null } | null } | null } | null> | null };

export type SetSecurityVisitorImageMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type SetSecurityVisitorImageMutation = { setSecurityVisitorImage: { _id: string | null, sharedData: { imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null };

export type UpdateBaggageCardMutationVariables = Exact<{
  _id: string;
  bagLocation?: string | null | undefined;
  imageData?: string | null | undefined;
}>;


export type UpdateBaggageCardMutation = { updateBaggageCard: { _id: string | null, bagLocation: string | null, imageUrl: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateParkingCardMutationVariables = Exact<{
  _id: string;
  imageData: string;
}>;


export type UpdateParkingCardMutation = { updateParkingCard: { _id: string | null, bagLocation: string | null, imageUrl: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateSecurityVisitorNotesMutationVariables = Exact<{
  _id: string;
  criminalRecord?: string | null | undefined;
  otherNotes?: string | null | undefined;
}>;


export type UpdateSecurityVisitorNotesMutation = { updateSecurityVisitorNotes: { _id: string | null } | null };

export type UpdateSecurityVisitorMutationVariables = Exact<{
  _id: string;
  name: string;
  parentName: string;
  cnicNumber?: string | null | undefined;
  ehadDate: string;
  birthDate?: string | null | undefined;
  referenceName: string;
  contactNumber1?: string | null | undefined;
  contactNumber2?: string | null | undefined;
  city?: string | null | undefined;
  country?: string | null | undefined;
  currentAddress?: string | null | undefined;
  permanentAddress?: string | null | undefined;
  educationalQualification?: string | null | undefined;
  meansOfEarning?: string | null | undefined;
  tagIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type UpdateSecurityVisitorMutation = { updateSecurityVisitor: { _id: string | null } | null };

export type VisitorCardByBagLocationQueryVariables = Exact<{
  boothId: string;
  bagLocation: string;
}>;


export type VisitorCardByBagLocationQuery = { visitorCardByBagLocation: { _id: string | null } | null };

export type VisitorCardByIdQueryVariables = Exact<{
  _id: string;
}>;


export type VisitorCardByIdQuery = { visitorCardById: { _id: string | null, visitorId: string | null, cardType: string | null, boothName: string | null, cardNumber: string | null, baggageDetails: string | null, bagLocation: string | null, vehicleType: string | null, registrationNumber: string | null, imageUrl: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, returnedAt: string | null, returnedBy: string | null, returnedToName: string | null, returnedToCnicNumber: string | null, returnedToImageUrl: string | null, cancelledAt: string | null, cancelledBy: string | null, refVisitor: { _id: string | null, isKarkun: boolean | null, isEmployee: boolean | null, sharedData: { name: string | null, parentName: string | null, referenceName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null } | null } | null } | null };

export type VisitorCardByNumberQueryVariables = Exact<{
  cardNumber: string;
}>;


export type VisitorCardByNumberQuery = { visitorCardByNumber: { _id: string | null } | null };

export type VisitorStayByNumberQueryVariables = Exact<{
  cardNumber: string;
}>;


export type VisitorStayByNumberQuery = { visitorStayByNumber: { _id: string | null } | null };

export type FixNameSpellingMutationVariables = Exact<{
  existingSpelling: string;
  newSpelling: string;
}>;


export type FixNameSpellingMutation = { fixNameSpelling: number | null };

export type PagedVisitorReportQueryVariables = Exact<{
  queryString: string;
}>;


export type PagedVisitorReportQuery = { pagedVisitorReport: { totalResults: number | null, data: Array<{ _id: string | null, latestActivityDate: string | null, visitor: { _id: string | null, sharedData: { name: string | null, cnicNumber: string | null, imageUrl: string | null } | null, visitorData: { city: string | null, country: string | null, criminalRecord: string | null, otherNotes: string | null } | null } | null, stays: Array<{ _id: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null } | null> | null, baggageCards: Array<{ _id: string | null, baggageDetails: string | null, bagLocation: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, returnedAt: string | null } | null> | null, parkingCards: Array<{ _id: string | null, vehicleType: string | null, registrationNumber: string | null, status: string | null, issuedAt: string | null, issuedBy: string | null, returnedAt: string | null } | null> | null } | null> | null } | null };

export type CancelVisitorStayMutationVariables = Exact<{
  _id: string;
}>;


export type CancelVisitorStayMutation = { cancelVisitorStay: { _id: string | null, visitorId: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, cancelledDate: string | null } | null };

export type CreateVisitorStayMutationVariables = Exact<{
  visitorId: string;
  boothId: string;
  numOfDays: number;
  stayReason?: string | null | undefined;
  stayAllowedBy?: string | null | undefined;
  dutyId?: string | null | undefined;
  shiftId?: string | null | undefined;
}>;


export type CreateVisitorStayMutation = { createVisitorStay: { _id: string | null, visitorId: string | null, cardNumber: string | null, fromDate: string | null, toDate: string | null, stayReason: string | null, stayAllowedBy: string | null, dutyId: string | null, shiftId: string | null } | null };

export type EditVisitorStayByIdQueryVariables = Exact<{
  _id: string;
}>;


export type EditVisitorStayByIdQuery = { visitorStayById: { _id: string | null, visitorId: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, dutyId: string | null, shiftId: string | null } | null };

export type VisitorStaysPagedVisitorStaysQueryVariables = Exact<{
  queryString: string;
}>;


export type VisitorStaysPagedVisitorStaysQuery = { pagedVisitorStays: { totalResults: number | null, data: Array<{ _id: string | null, visitorId: string | null, cardNumber: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, dutyName: string | null, shiftName: string | null, dutyShiftName: string | null, cancelledDate: string | null } | null> | null } | null };

export type UpdateVisitorStayMutationVariables = Exact<{
  _id: string;
  fromDate: string;
  toDate: string;
  stayReason?: string | null | undefined;
  stayAllowedBy?: string | null | undefined;
  dutyId?: string | null | undefined;
  shiftId?: string | null | undefined;
}>;


export type UpdateVisitorStayMutation = { updateVisitorStay: { _id: string | null, visitorId: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, dutyId: string | null, shiftId: string | null } | null };

export type ViewVisitorStayByIdQueryVariables = Exact<{
  _id: string;
}>;


export type ViewVisitorStayByIdQuery = { visitorStayById: { _id: string | null, visitorId: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, dutyShiftName: string | null } | null };

export type PagedStoreKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  predefinedFilterName?: string | null | undefined;
  predefinedFilterStoreId?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedStoreKarkunsQuery = { pagedStoreKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type ItemCategoriesByPhysicalStoreIdQueryVariables = Exact<{
  physicalStoreId: string;
}>;


export type ItemCategoriesByPhysicalStoreIdQuery = { itemCategoriesByPhysicalStoreId: Array<{ _id: string | null, name: string | null, physicalStoreId: string | null, stockItemCount: number | null } | null> | null };

export type LocationsByPhysicalStoreIdQueryVariables = Exact<{
  physicalStoreId: string;
}>;


export type LocationsByPhysicalStoreIdQuery = { locationsByPhysicalStoreId: Array<{ _id: string | null, name: string | null, physicalStoreId: string | null, parentId: string | null, description: string | null, isInUse: boolean | null, refParent: { _id: string | null, name: string | null } | null } | null> | null };

export type VendorsByPhysicalStoreIdQueryVariables = Exact<{
  physicalStoreId: string;
}>;


export type VendorsByPhysicalStoreIdQuery = { vendorsByPhysicalStoreId: Array<{ _id: string | null, name: string | null, physicalStoreId: string | null, contactPerson: string | null, contactNumber: string | null, address: string | null, notes: string | null, usageCount: number | null } | null> | null };

export type UseInventoryPhysicalStoreByIdQueryVariables = Exact<{
  id: string;
}>;


export type UseInventoryPhysicalStoreByIdQuery = { physicalStoreById: { _id: string | null, name: string | null } | null };

export type StorePermissionsQueryVariables = Exact<{ [key: string]: never; }>;


export type StorePermissionsQuery = { allAccessiblePhysicalStores: Array<{ _id: string | null, permissions: Array<string | null> | null } | null> | null };

export type StockItemsByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type StockItemsByIdQuery = { stockItemsById: Array<{ _id: string | null, name: string | null, formattedName: string | null, unitOfMeasurement: string | null } | null> | null };

export type PagedStoreOrdersQueryVariables = Exact<{
  physicalStoreId: string;
  search?: string | null | undefined;
  statuses?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedStoreOrdersQuery = { pagedStoreOrders: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, requisitionId: string | null, requisitionNumber: string | null, vendorName: string | null, orderDate: string | null, expectedDeliveryDate: string | null, status: string | null, lines: Array<{ _id: string | null, quantity: number | null, receivedQuantity: number | null } | null> | null } | null> | null } | null };

export type StoreOrderByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type StoreOrderByIdQuery = { storeOrderById: { _id: string | null, number: string | null, requisitionId: string | null, requisitionNumber: string | null, vendorName: string | null, orderDate: string | null, expectedDeliveryDate: string | null, status: string | null, lines: Array<{ _id: string | null, externalCatalogId: string | null, description: string | null, unit: string | null, quantity: number | null, receivedQuantity: number | null } | null> | null } | null };

export type AddIssuanceFormAttachmentMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  attachmentId: string;
}>;


export type AddIssuanceFormAttachmentMutation = { addIssuanceFormAttachment: { _id: string | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null };

export type ApproveIssuanceFormsMutationVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type ApproveIssuanceFormsMutation = { approveIssuanceForms: Array<{ _id: string | null, issueDate: string | null, issuedBy: string | null, issuedTo: string | null, locationId: string | null, physicalStoreId: string | null, approvedOn: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null } | null> | null, refIssuedTo: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type CreateIssuanceFormMutationVariables = Exact<{
  issueDate: string;
  issuedBy: string;
  issuedTo: string;
  handedOverTo?: string | null | undefined;
  physicalStoreId: string;
  locationId?: string | null | undefined;
  items?: Array<Types.ItemWithQuantityInput | null | undefined> | Types.ItemWithQuantityInput | null | undefined;
  notes?: string | null | undefined;
}>;


export type CreateIssuanceFormMutation = { createIssuanceForm: { _id: string | null, issueDate: string | null, physicalStoreId: string | null, locationId: string | null, notes: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null } | null> | null } | null };

export type IssuanceFormByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type IssuanceFormByIdQuery = { issuanceFormById: { _id: string | null, issueDate: string | null, issuedBy: string | null, issuedTo: string | null, handedOverTo: string | null, locationId: string | null, physicalStoreId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, approvedOn: string | null, approvedBy: string | null, notes: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, refStockItem: { _id: string | null, name: string | null, unitOfMeasurement: string | null } | null } | null> | null, refLocation: { _id: string | null, name: string | null } | null, refIssuedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refIssuedTo: { _id: string | null, sharedData: { name: string | null } | null } | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null };

export type PagedIssuanceFormsQueryVariables = Exact<{
  physicalStoreId: string;
  queryString?: string | null | undefined;
}>;


export type PagedIssuanceFormsQuery = { pagedIssuanceForms: { totalResults: number | null, data: Array<{ _id: string | null, issueDate: string | null, issuedBy: string | null, issuedTo: string | null, handedOverTo: string | null, locationId: string | null, physicalStoreId: string | null, approvedOn: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, refStockItem: { _id: string | null, name: string | null, unitOfMeasurement: string | null } | null } | null> | null, attachments: Array<{ _id: string | null, name: string | null } | null> | null, refIssuedTo: { _id: string | null, sharedData: { name: string | null } | null } | null, refLocation: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type RemoveIssuanceFormAttachmentMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  attachmentId: string;
}>;


export type RemoveIssuanceFormAttachmentMutation = { removeIssuanceFormAttachment: { _id: string | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null };

export type RemoveIssuanceFormsMutationVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type RemoveIssuanceFormsMutation = { removeIssuanceForms: number | null };

export type UpdateIssuanceFormMutationVariables = Exact<{
  _id: string;
  issueDate: string;
  issuedBy: string;
  issuedTo: string;
  handedOverTo?: string | null | undefined;
  locationId?: string | null | undefined;
  physicalStoreId: string;
  items?: Array<Types.ItemWithQuantityInput | null | undefined> | Types.ItemWithQuantityInput | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdateIssuanceFormMutation = { updateIssuanceForm: { _id: string | null, issueDate: string | null, locationId: string | null, physicalStoreId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, notes: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null } | null> | null, refIssuedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refIssuedTo: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type IssuanceFormsByMonthQueryVariables = Exact<{
  physicalStoreId: string;
  month: string;
}>;


export type IssuanceFormsByMonthQuery = { issuanceFormsByMonth: Array<{ _id: string | null, issueDate: string | null, locationId: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, refStockItem: { _id: string | null, name: string | null, imageUrl: string | null, categoryName: string | null, unitOfMeasurement: string | null } | null } | null> | null } | null> | null };

export type CreateItemCategoryMutationVariables = Exact<{
  name: string;
  physicalStoreId: string;
}>;


export type CreateItemCategoryMutation = { createItemCategory: { _id: string | null, name: string | null, physicalStoreId: string | null } | null };

export type ItemCategoryByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type ItemCategoryByIdQuery = { itemCategoryById: { _id: string | null, name: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type RemoveItemCategoryMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type RemoveItemCategoryMutation = { removeItemCategory: number | null };

export type UpdateItemCategoryMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  name: string;
}>;


export type UpdateItemCategoryMutation = { updateItemCategory: { _id: string | null, name: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type CreateLocationMutationVariables = Exact<{
  name: string;
  physicalStoreId: string;
  parentId?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type CreateLocationMutation = { createLocation: { _id: string | null, name: string | null, parentId: string | null, description: string | null } | null };

export type LocationByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type LocationByIdQuery = { locationById: { _id: string | null, name: string | null, parentId: string | null, description: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type RemoveLocationMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type RemoveLocationMutation = { removeLocation: number | null };

export type UpdateLocationMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  name: string;
  parentId?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type UpdateLocationMutation = { updateLocation: { _id: string | null, name: string | null, parentId: string | null, description: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type AddPhysicalStoreAccessGroupMutationVariables = Exact<{
  physicalStoreId: string;
  permission: string;
  groupId: string;
}>;


export type AddPhysicalStoreAccessGroupMutation = { addPhysicalStoreAccessGroup: boolean | null };

export type AddPhysicalStoreAccessUserMutationVariables = Exact<{
  physicalStoreId: string;
  permission: string;
  karkunId: string;
}>;


export type AddPhysicalStoreAccessUserMutation = { addPhysicalStoreAccessUser: boolean | null };

export type AddStoreUserGroupMemberMutationVariables = Exact<{
  groupId: string;
  karkunId: string;
}>;


export type AddStoreUserGroupMemberMutation = { addStoreUserGroupMember: boolean | null };

export type CreatePhysicalStoreMutationVariables = Exact<{
  name: string;
  address?: string | null | undefined;
}>;


export type CreatePhysicalStoreMutation = { createPhysicalStore: { _id: string | null, name: string | null, address: string | null } | null };

export type CreateStoreUserGroupMutationVariables = Exact<{
  name: string;
  description?: string | null | undefined;
}>;


export type CreateStoreUserGroupMutation = { createStoreUserGroup: { _id: string, name: string, description: string | null } | null };

export type DeleteStoreUserGroupMutationVariables = Exact<{
  _id: string;
}>;


export type DeleteStoreUserGroupMutation = { deleteStoreUserGroup: boolean | null };

export type ManagedPhysicalStoreByIdQueryVariables = Exact<{
  id: string;
}>;


export type ManagedPhysicalStoreByIdQuery = { managedPhysicalStoreById: { _id: string | null, name: string | null, address: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type ManagedPhysicalStoresQueryVariables = Exact<{ [key: string]: never; }>;


export type ManagedPhysicalStoresQuery = { managedPhysicalStores: Array<{ _id: string | null, name: string | null, address: string | null } | null> | null };

export type PagedStorePermissionKarkunsQueryVariables = Exact<{
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedStorePermissionKarkunsQuery = { pagedStorePermissionKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type PhysicalStoreAccessQueryVariables = Exact<{
  physicalStoreId: string;
}>;


export type PhysicalStoreAccessQuery = { physicalStoreAccess: Array<{ key: string | null, name: string | null, groupName: string | null, users: Array<{ userId: string | null, personId: string | null, username: string | null, displayName: string | null } | null> | null, groups: Array<{ groupId: string | null, name: string | null } | null> | null } | null> | null };

export type RemovePhysicalStoreAccessGroupMutationVariables = Exact<{
  physicalStoreId: string;
  permission: string;
  groupId: string;
}>;


export type RemovePhysicalStoreAccessGroupMutation = { removePhysicalStoreAccessGroup: boolean | null };

export type RemovePhysicalStoreAccessUserMutationVariables = Exact<{
  physicalStoreId: string;
  permission: string;
  userId: string;
}>;


export type RemovePhysicalStoreAccessUserMutation = { removePhysicalStoreAccessUser: boolean | null };

export type RemoveStoreUserGroupMemberMutationVariables = Exact<{
  groupId: string;
  userId: string;
}>;


export type RemoveStoreUserGroupMemberMutation = { removeStoreUserGroupMember: boolean | null };

export type StoreUserGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type StoreUserGroupsQuery = { storeUserGroups: Array<{ _id: string, name: string, description: string | null, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> | null } | null> | null };

export type UpdatePhysicalStoreMutationVariables = Exact<{
  id: string;
  name: string;
  address: string;
}>;


export type UpdatePhysicalStoreMutation = { updatePhysicalStore: { _id: string | null, name: string | null, address: string | null } | null };

export type UpdateStoreUserGroupMutationVariables = Exact<{
  _id: string;
  name: string;
  description?: string | null | undefined;
}>;


export type UpdateStoreUserGroupMutation = { updateStoreUserGroup: { _id: string, name: string, description: string | null } | null };

export type AddPurchaseFormAttachmentMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  attachmentId: string;
}>;


export type AddPurchaseFormAttachmentMutation = { addPurchaseFormAttachment: { _id: string | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null };

export type ApprovePurchaseFormsMutationVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type ApprovePurchaseFormsMutation = { approvePurchaseForms: Array<{ _id: string | null, purchaseDate: string | null, receivedBy: string | null, purchasedBy: string | null, physicalStoreId: string | null, approvedOn: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null } | null> | null } | null> | null };

export type CreatePurchaseFormMutationVariables = Exact<{
  purchaseDate: string;
  receivedBy: string;
  purchasedBy: string;
  physicalStoreId: string;
  locationId?: string | null | undefined;
  vendorId?: string | null | undefined;
  items?: Array<Types.ItemWithQuantityAndPriceInput | null | undefined> | Types.ItemWithQuantityAndPriceInput | null | undefined;
  notes?: string | null | undefined;
}>;


export type CreatePurchaseFormMutation = { createPurchaseForm: { _id: string | null, purchaseDate: string | null, physicalStoreId: string | null, locationId: string | null, vendorId: string | null, notes: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, price: number | null } | null> | null, refReceivedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refPurchasedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type PagedPurchaseFormsQueryVariables = Exact<{
  physicalStoreId: string;
  queryString?: string | null | undefined;
}>;


export type PagedPurchaseFormsQuery = { pagedPurchaseForms: { totalResults: number | null, data: Array<{ _id: string | null, purchaseDate: string | null, receivedBy: string | null, purchasedBy: string | null, physicalStoreId: string | null, approvedOn: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, refStockItem: { _id: string | null, name: string | null, unitOfMeasurement: string | null } | null } | null> | null, attachments: Array<{ _id: string | null, name: string | null } | null> | null, refReceivedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refPurchasedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refLocation: { _id: string | null, name: string | null } | null } | null> | null } | null };

export type InventoryPurchaseFormByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type InventoryPurchaseFormByIdQuery = { purchaseFormById: { _id: string | null, purchaseDate: string | null, receivedBy: string | null, purchasedBy: string | null, physicalStoreId: string | null, locationId: string | null, vendorId: string | null, approvedOn: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, notes: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, price: number | null, refStockItem: { _id: string | null, name: string | null, unitOfMeasurement: string | null } | null } | null> | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null, refReceivedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refPurchasedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refVendor: { _id: string | null, name: string | null } | null, refLocation: { _id: string | null, name: string | null } | null } | null };

export type RemovePurchaseFormAttachmentMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  attachmentId: string;
}>;


export type RemovePurchaseFormAttachmentMutation = { removePurchaseFormAttachment: { _id: string | null, attachments: Array<{ _id: string | null, name: string | null, description: string | null, mimeType: string | null } | null> | null } | null };

export type RemovePurchaseFormsMutationVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type RemovePurchaseFormsMutation = { removePurchaseForms: number | null };

export type UpdatePurchaseFormMutationVariables = Exact<{
  _id: string;
  purchaseDate: string;
  receivedBy: string;
  purchasedBy: string;
  physicalStoreId: string;
  locationId?: string | null | undefined;
  vendorId?: string | null | undefined;
  items?: Array<Types.ItemWithQuantityAndPriceInput | null | undefined> | Types.ItemWithQuantityAndPriceInput | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdatePurchaseFormMutation = { updatePurchaseForm: { _id: string | null, purchaseDate: string | null, physicalStoreId: string | null, locationId: string | null, vendorId: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, notes: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, price: number | null } | null> | null, refReceivedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refPurchasedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type PurchaseFormsByMonthQueryVariables = Exact<{
  physicalStoreId: string;
  month: string;
}>;


export type PurchaseFormsByMonthQuery = { purchaseFormsByMonth: Array<{ _id: string | null, purchaseDate: string | null, locationId: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, price: number | null, refStockItem: { _id: string | null, name: string | null, imageUrl: string | null, categoryName: string | null, unitOfMeasurement: string | null } | null } | null> | null } | null> | null };

export type PagedStoreReceiptsQueryVariables = Exact<{
  physicalStoreId: string;
  search?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedStoreReceiptsQuery = { pagedStoreReceipts: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, orderId: string | null, orderNumber: string | null, receivedDate: string | null, deliveryNoteNo: string | null, status: string | null, receivedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type PostStoreReceiptMutationVariables = Exact<{
  physicalStoreId: string;
  orderId: string;
  receivedDate: string;
  receivedBy?: string | null | undefined;
  deliveryNoteNo?: string | null | undefined;
  notes?: string | null | undefined;
  lines: Array<Types.PurchasingReceiptLineInput> | Types.PurchasingReceiptLineInput;
}>;


export type PostStoreReceiptMutation = { postStoreReceipt: { _id: string | null } | null };

export type StoreReceiptByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type StoreReceiptByIdQuery = { storeReceiptById: { _id: string | null, number: string | null, orderId: string | null, orderNumber: string | null, receivedDate: string | null, receivedBy: string | null, deliveryNoteNo: string | null, notes: string | null, status: string | null, voidedAt: string | null, voidReason: string | null, createdAt: string | null, receivedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, orderLineId: string | null, externalCatalogId: string | null, description: string | null, unit: string | null, receivedQuantity: number | null, rejectedQuantity: number | null, remarks: string | null } | null> | null } | null };

export type VoidStoreReceiptMutationVariables = Exact<{
  physicalStoreId: string;
  _id: string;
  reason: string;
}>;


export type VoidStoreReceiptMutation = { voidStoreReceipt: { _id: string | null } | null };

export type CancelStoreRequisitionMutationVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type CancelStoreRequisitionMutation = { cancelStoreRequisition: { _id: string | null } | null };

export type CreateStoreRequisitionMutationVariables = Exact<{
  physicalStoreId: string;
  title: string;
  purpose?: string | null | undefined;
  requestedBy?: string | null | undefined;
  neededBy?: string | null | undefined;
  lines: Array<Types.PurchasingRequisitionLineInput> | Types.PurchasingRequisitionLineInput;
}>;


export type CreateStoreRequisitionMutation = { createStoreRequisition: { _id: string | null } | null };

export type DeleteStoreRequisitionMutationVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type DeleteStoreRequisitionMutation = { deleteStoreRequisition: boolean | null };

export type PagedStoreRequisitionsQueryVariables = Exact<{
  physicalStoreId: string;
  search?: string | null | undefined;
  status?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type PagedStoreRequisitionsQuery = { pagedStoreRequisitions: { totalResults: number | null, data: Array<{ _id: string | null, number: string | null, title: string | null, neededBy: string | null, status: string | null, createdAt: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null } | null> | null } | null> | null } | null };

export type ReopenStoreRequisitionMutationVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type ReopenStoreRequisitionMutation = { reopenStoreRequisition: { _id: string | null } | null };

export type StoreRequisitionByIdQueryVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type StoreRequisitionByIdQuery = { storeRequisitionById: { _id: string | null, number: string | null, title: string | null, purpose: string | null, requestedBy: string | null, neededBy: string | null, status: string | null, version: number | null, rejectionReason: string | null, submittedAt: string | null, approvedAt: string | null, rejectedAt: string | null, cancelledAt: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, requestedByPerson: { _id: string | null, sharedData: { name: string | null } | null } | null, lines: Array<{ _id: string | null, externalCatalogId: string | null, description: string | null, unit: string | null, quantity: number | null } | null> | null } | null };

export type SubmitStoreRequisitionMutationVariables = Exact<{
  physicalStoreId: string;
  _id: string;
}>;


export type SubmitStoreRequisitionMutation = { submitStoreRequisition: { _id: string | null } | null };

export type UpdateStoreRequisitionMutationVariables = Exact<{
  physicalStoreId: string;
  _id: string;
  version: number;
  title: string;
  purpose?: string | null | undefined;
  requestedBy?: string | null | undefined;
  neededBy?: string | null | undefined;
  lines: Array<Types.PurchasingRequisitionLineInput> | Types.PurchasingRequisitionLineInput;
}>;


export type UpdateStoreRequisitionMutation = { updateStoreRequisition: { _id: string | null, version: number | null } | null };

export type AllAccessiblePhysicalStoresQueryVariables = Exact<{ [key: string]: never; }>;


export type AllAccessiblePhysicalStoresQuery = { allAccessiblePhysicalStores: Array<{ _id: string | null, name: string | null, permissions: Array<string | null> | null } | null> | null };

export type ApproveStockAdjustmentsMutationVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type ApproveStockAdjustmentsMutation = { approveStockAdjustments: Array<{ _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null, approvedOn: string | null, approvedBy: string | null } | null> | null };

export type CreateStockAdjustmentMutationVariables = Exact<{
  physicalStoreId: string;
  stockItemId: string;
  adjustmentDate: string;
  adjustedBy: string;
  quantity: number;
  isInflow: boolean;
  adjustmentReason?: string | null | undefined;
}>;


export type CreateStockAdjustmentMutation = { createStockAdjustment: { _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null } | null };

export type EditStockAdjustmentByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type EditStockAdjustmentByIdQuery = { stockAdjustmentById: { _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, refStockItem: { _id: string | null, name: string | null, formattedName: string | null } | null, refAdjustedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type PagedStockAdjustmentsQueryVariables = Exact<{
  physicalStoreId: string;
  queryString?: string | null | undefined;
}>;


export type PagedStockAdjustmentsQuery = { pagedStockAdjustments: { totalResults: number | null, data: Array<{ _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null, approvedOn: string | null, refStockItem: { _id: string | null, formattedName: string | null, imageUrl: string | null } | null, refAdjustedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null } | null };

export type RemoveStockAdjustmentsMutationVariables = Exact<{
  physicalStoreId: string;
  _ids: Array<string | null | undefined> | string;
}>;


export type RemoveStockAdjustmentsMutation = { removeStockAdjustments: number | null };

export type UpdateStockAdjustmentMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  adjustmentDate: string;
  adjustedBy: string;
  quantity: number;
  isInflow: boolean;
  adjustmentReason?: string | null | undefined;
}>;


export type UpdateStockAdjustmentMutation = { updateStockAdjustment: { _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, refStockItem: { _id: string | null, name: string | null, formattedName: string | null } | null, refAdjustedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type ViewStockAdjustmentByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type ViewStockAdjustmentByIdQuery = { stockAdjustmentById: { _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, approvedOn: string | null, approvedBy: string | null, refStockItem: { _id: string | null, name: string | null, formattedName: string | null } | null, refAdjustedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null };

export type StockAdjustmentsByStockItemQueryVariables = Exact<{
  physicalStoreId: string;
  stockItemId: string;
}>;


export type StockAdjustmentsByStockItemQuery = { stockAdjustmentsByStockItem: Array<{ _id: string | null, physicalStoreId: string | null, stockItemId: string | null, adjustmentDate: string | null, adjustedBy: string | null, quantity: number | null, isInflow: boolean | null, adjustmentReason: string | null, approvedOn: string | null, refAdjustedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type IssuanceFormsByStockItemQueryVariables = Exact<{
  physicalStoreId: string;
  stockItemId: string;
}>;


export type IssuanceFormsByStockItemQuery = { issuanceFormsByStockItem: Array<{ _id: string | null, issueDate: string | null, issuedBy: string | null, issuedTo: string | null, physicalStoreId: string | null, approvedOn: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, refStockItem: { _id: string | null, name: string | null } | null } | null> | null, refIssuedTo: { _id: string | null, sharedData: { name: string | null } | null } | null, refLocation: { _id: string | null, name: string | null } | null } | null> | null };

export type PurchaseFormsByStockItemQueryVariables = Exact<{
  physicalStoreId: string;
  stockItemId: string;
}>;


export type PurchaseFormsByStockItemQuery = { purchaseFormsByStockItem: Array<{ _id: string | null, purchaseDate: string | null, receivedBy: string | null, purchasedBy: string | null, physicalStoreId: string | null, approvedOn: string | null, items: Array<{ stockItemId: string | null, quantity: number | null, isInflow: boolean | null, price: number | null, refStockItem: { _id: string | null, name: string | null } | null } | null> | null, refReceivedBy: { _id: string | null, sharedData: { name: string | null } | null } | null, refPurchasedBy: { _id: string | null, sharedData: { name: string | null } | null } | null } | null> | null };

export type CreateStockItemMutationVariables = Exact<{
  name: string;
  company?: string | null | undefined;
  details?: string | null | undefined;
  unitOfMeasurement: string;
  categoryId: string;
  physicalStoreId: string;
  minStockLevel?: number | null | undefined;
  currentStockLevel?: number | null | undefined;
}>;


export type CreateStockItemMutation = { createStockItem: { _id: string | null, name: string | null, company: string | null, details: string | null, unitOfMeasurement: string | null, categoryId: string | null, physicalStoreId: string | null, minStockLevel: number | null, currentStockLevel: number | null } | null };

export type MergeStockItemsMutationVariables = Exact<{
  _idToKeep: string;
  _idsToMerge: Array<string | null | undefined> | string;
  physicalStoreId: string;
}>;


export type MergeStockItemsMutation = { mergeStockItems: { _id: string | null, currentStockLevel: number | null, purchaseFormsCount: number | null, issuanceFormsCount: number | null, stockAdjustmentsCount: number | null } | null };

export type PagedStockItemsQueryVariables = Exact<{
  physicalStoreId: string;
  queryString?: string | null | undefined;
}>;


export type PagedStockItemsQuery = { pagedStockItems: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, formattedName: string | null, company: string | null, details: string | null, imageUrl: string | null, categoryName: string | null, unitOfMeasurement: string | null, minStockLevel: number | null, currentStockLevel: number | null, totalStockLevel: number | null, verifiedOn: string | null, purchaseFormsCount: number | null, issuanceFormsCount: number | null, stockAdjustmentsCount: number | null } | null> | null } | null };

export type RecalculateStockLevelsMutationVariables = Exact<{
  _ids: Array<string | null | undefined> | string;
  physicalStoreId: string;
}>;


export type RecalculateStockLevelsMutation = { recalculateStockLevels: Array<{ _id: string | null, currentStockLevel: number | null, purchaseFormsCount: number | null, issuanceFormsCount: number | null, stockAdjustmentsCount: number | null } | null> | null };

export type RemoveStockItemMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type RemoveStockItemMutation = { removeStockItem: number | null };

export type SetStockItemImageMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  imageData: string;
}>;


export type SetStockItemImageMutation = { setStockItemImage: { _id: string | null, imageUrl: string | null } | null };

export type StockItemByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type StockItemByIdQuery = { stockItemById: { _id: string | null, physicalStoreId: string | null, name: string | null, company: string | null, details: string | null, imageUrl: string | null, categoryId: string | null, unitOfMeasurement: string | null, startingStockLevel: number | null, currentStockLevel: number | null, minStockLevel: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type UpdateStockItemMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  name: string;
  company?: string | null | undefined;
  details?: string | null | undefined;
  unitOfMeasurement: string;
  categoryId: string;
  minStockLevel?: number | null | undefined;
}>;


export type UpdateStockItemMutation = { updateStockItem: { _id: string | null, physicalStoreId: string | null, name: string | null, company: string | null, details: string | null, categoryId: string | null, unitOfMeasurement: string | null, minStockLevel: number | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type VerifyStockItemLevelMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type VerifyStockItemLevelMutation = { verifyStockItemLevel: { _id: string | null, verifiedOn: string | null } | null };

export type CreateVendorMutationVariables = Exact<{
  name: string;
  physicalStoreId: string;
  contactPerson?: string | null | undefined;
  contactNumber?: string | null | undefined;
  address?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type CreateVendorMutation = { createVendor: { _id: string | null, name: string | null, physicalStoreId: string | null, contactPerson: string | null, contactNumber: string | null, address: string | null, notes: string | null } | null };

export type RemoveVendorMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type RemoveVendorMutation = { removeVendor: number | null };

export type UpdateVendorMutationVariables = Exact<{
  _id: string;
  physicalStoreId: string;
  name: string;
  contactPerson?: string | null | undefined;
  contactNumber?: string | null | undefined;
  address?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdateVendorMutation = { updateVendor: { _id: string | null, physicalStoreId: string | null, name: string | null, contactPerson: string | null, contactNumber: string | null, address: string | null, notes: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type VendorByIdQueryVariables = Exact<{
  _id: string;
  physicalStoreId: string;
}>;


export type VendorByIdQuery = { vendorById: { _id: string | null, physicalStoreId: string | null, name: string | null, contactPerson: string | null, contactNumber: string | null, address: string | null, notes: string | null, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null } | null };

export type WorkspaceDashboardQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDashboardQuery = { workspaceDashboard: { features: Array<string | null> | null, memberCount: number | null, upcomingMeetingCount: number | null, pendingInvitationCount: number | null, openActionItemCount: number | null, activeProjectCount: number | null, openTaskCount: number | null, overdueTaskCount: number | null, myOverdueTaskCount: number | null, openPollCount: number | null, pendingVoteCount: number | null } | null };

export type WorkspaceDashboardMeetingsQueryVariables = Exact<{
  committeeId: string;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceDashboardMeetingsQuery = { workspaceMeetings: { data: Array<{ _id: string | null, title: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, myRsvpStatus: string | null } | null> | null } | null };

export type WorkspaceDashboardActionItemsQueryVariables = Exact<{
  committeeId: string;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceDashboardActionItemsQuery = { workspaceMeetingActionItems: { data: Array<{ _id: string | null, title: string | null, meetingId: string | null, meetingTitle: string | null, dueDate: string | null, status: string | null } | null> | null } | null };

export type WorkspaceDashboardProjectsQueryVariables = Exact<{
  committeeId: string;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceDashboardProjectsQuery = { workspaceProjects: { data: Array<{ _id: string | null, title: string | null, status: string | null, progress: number | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null } | null> | null } | null, workspaceTasks: { data: Array<{ _id: string | null, title: string | null, projectId: string | null, projectTitle: string | null, assigneeName: string | null, dueDate: string | null, isOverdue: boolean | null, status: string | null } | null> | null } | null };

export type WorkspaceDashboardPollsQueryVariables = Exact<{
  committeeId: string;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceDashboardPollsQuery = { workspacePolls: { data: Array<{ _id: string | null, title: string | null, closesAt: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null } | null> | null } | null };

export type WorkspaceDashboardUpdatesQueryVariables = Exact<{
  committeeId: string;
  limit?: number | null | undefined;
}>;


export type WorkspaceDashboardUpdatesQuery = { myNotifications: Array<{ _id: string | null, module: string | null, entityType: string | null, entityId: string | null, eventType: string | null, eventDetails: string | null, updatedAt: string | null, data: string | null } | null> | null };

export type WorkspaceDashboardAlertsQueryVariables = Exact<{
  committeeId: string;
  date: string;
}>;


export type WorkspaceDashboardAlertsQuery = { workspaceMonitoringAlerts: { totalResults: number | null } | null };

export type WorkspaceDashboardNightStaysQueryVariables = Exact<{
  committeeId: string;
  stayDate: string;
}>;


export type WorkspaceDashboardNightStaysQuery = { workspaceNightStays: { totalResults: number | null } | null };

export type WorkspaceDiscussionMessageFieldsFragment = { _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null };

export type WorkspaceDiscussionInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDiscussionInfoQuery = { workspaceDiscussionInfo: { canPost: boolean | null, canPin: boolean | null, videoCallsEnabled: boolean | null } | null };

export type WorkspaceDiscussionVideoCallInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDiscussionVideoCallInfoQuery = { workspaceDiscussionVideoCallInfo: { participantCount: number | null } | null };

export type WorkspaceDiscussionMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDiscussionMembersQuery = { workspaceDiscussionMembers: Array<{ username: string | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null };

export type WorkspaceDiscussionSyncQueryVariables = Exact<{
  committeeId: string;
  since?: string | null | undefined;
}>;


export type WorkspaceDiscussionSyncQuery = { workspaceDiscussionSync: { deletedIds: Array<string | null> | null, syncedAt: string | null, hasOlder: boolean | null, messages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null } | null> | null } | null };

export type WorkspaceDiscussionThreadMessagesQueryVariables = Exact<{
  committeeId: string;
  threadId: string;
}>;


export type WorkspaceDiscussionThreadMessagesQuery = { workspaceDiscussionThreadMessages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null } | null> | null };

export type WorkspaceDiscussionPinnedMessagesQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDiscussionPinnedMessagesQuery = { workspaceDiscussionPinnedMessages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null } | null> | null };

export type WorkspaceDiscussionStarredMessagesQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDiscussionStarredMessagesQuery = { workspaceDiscussionStarredMessages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null } | null> | null };

export type WorkspaceDiscussionSearchMessagesQueryVariables = Exact<{
  committeeId: string;
  searchText: string;
  offset?: number | null | undefined;
}>;


export type WorkspaceDiscussionSearchMessagesQuery = { workspaceDiscussionSearchMessages: { hasMore: boolean | null, messages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null } | null> | null } | null };

export type WorkspaceDiscussionOlderMessagesQueryVariables = Exact<{
  committeeId: string;
  before: string;
}>;


export type WorkspaceDiscussionOlderMessagesQuery = { workspaceDiscussionOlderMessages: { hasMore: boolean | null, messages: Array<{ _id: string | null, text: string | null, sentAt: string | null, senderName: string | null, senderId: string | null, senderImageUrl: string | null, senderImageThumbnailUrl: string | null, isOwn: boolean | null, isSystem: boolean | null, editedAt: string | null, isPinned: boolean | null, isStarred: boolean | null, threadId: string | null, showInMainList: boolean | null, threadReplyCount: number | null, threadLastReplyAt: string | null, attachments: Array<{ kind: string | null, title: string | null, mimeType: string | null, size: number | null, url: string | null } | null> | null, reactions: Array<{ emoji: string | null, count: number | null, usernames: Array<string | null> | null, reactedByMe: boolean | null } | null> | null } | null> | null } | null };

export type WorkspaceSendDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  text: string;
  threadId?: string | null | undefined;
}>;


export type WorkspaceSendDiscussionMessageMutation = { workspaceSendDiscussionMessage: boolean };

export type WorkspaceReactToDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  emoji: string;
  shouldReact: boolean;
}>;


export type WorkspaceReactToDiscussionMessageMutation = { workspaceReactToDiscussionMessage: boolean };

export type WorkspaceSetDiscussionMessageStarredMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  starred: boolean;
}>;


export type WorkspaceSetDiscussionMessageStarredMutation = { workspaceSetDiscussionMessageStarred: boolean };

export type WorkspaceSetDiscussionMessagePinnedMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  pinned: boolean;
}>;


export type WorkspaceSetDiscussionMessagePinnedMutation = { workspaceSetDiscussionMessagePinned: boolean };

export type WorkspaceEditDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
  text: string;
}>;


export type WorkspaceEditDiscussionMessageMutation = { workspaceEditDiscussionMessage: boolean };

export type WorkspaceDeleteDiscussionMessageMutationVariables = Exact<{
  committeeId: string;
  messageId: string;
}>;


export type WorkspaceDeleteDiscussionMessageMutation = { workspaceDeleteDiscussionMessage: boolean };

export type WorkspaceJoinDiscussionVideoCallMutationVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceJoinDiscussionVideoCallMutation = { workspaceJoinDiscussionVideoCall: { url: string } | null };

export type WorkspaceMarkDiscussionReadMutationVariables = Exact<{
  committeeId: string;
  upTo: string;
}>;


export type WorkspaceMarkDiscussionReadMutation = { workspaceMarkDiscussionRead: boolean };

export type MyDiscussionUnreadCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyDiscussionUnreadCountsQuery = { myDiscussionUnreadCounts: Array<{ committeeId: string | null, unreadCount: number | null } | null> | null };

export type WorkspaceDocumentFolderFieldsFragment = { _id: string | null, name: string | null, parentId: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null };

export type WorkspaceDocumentFieldsFragment = { _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null };

export type WorkspaceDocumentsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDocumentsInfoQuery = { workspaceDocumentsInfo: { canManage: boolean | null, maxFileSize: number | null } | null };

export type WorkspaceDocumentFolderContentsQueryVariables = Exact<{
  committeeId: string;
  folderId?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceDocumentFolderContentsQuery = { workspaceDocumentFolderContents: { path: Array<{ _id: string | null, name: string | null, parentId: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null, folders: Array<{ _id: string | null, name: string | null, parentId: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null, documents: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null> | null } | null } | null };

export type WorkspaceDocumentFoldersQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDocumentFoldersQuery = { workspaceDocumentFolders: Array<{ _id: string | null, name: string | null, parentId: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null };

export type WorkspaceDocumentSearchQueryVariables = Exact<{
  committeeId: string;
  text: string;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceDocumentSearchQuery = { workspaceDocumentSearch: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null> | null } | null };

export type WorkspaceDocumentByIdQueryVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type WorkspaceDocumentByIdQuery = { workspaceDocumentById: { _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null };

export type WorkspaceDocumentVersionsQueryVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type WorkspaceDocumentVersionsQuery = { workspaceDocumentVersions: Array<{ _id: string | null, versionNumber: number | null, fileName: string | null, mimeType: string | null, size: number | null, comment: string | null, isCurrent: boolean | null, createdAt: string | null, createdByName: string | null } | null> | null };

export type WorkspaceDocumentActivityQueryVariables = Exact<{
  committeeId: string;
  documentId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type WorkspaceDocumentActivityQuery = { workspaceDocumentActivity: Array<{ _id: string | null, action: string | null, entityType: string | null, entityId: string | null, documentId: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type WorkspaceDocumentTrashQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceDocumentTrashQuery = { workspaceDocumentTrash: { folders: Array<{ _id: string | null, name: string | null, parentId: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null } | null> | null, documents: Array<{ _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null> | null } | null };

export type WorkspaceCreateDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  parentId?: string | null | undefined;
  name: string;
}>;


export type WorkspaceCreateDocumentFolderMutation = { workspaceCreateDocumentFolder: boolean | null };

export type WorkspaceRenameDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  folderId: string;
  name: string;
}>;


export type WorkspaceRenameDocumentFolderMutation = { workspaceRenameDocumentFolder: boolean | null };

export type WorkspaceMoveDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  folderId: string;
  parentId?: string | null | undefined;
}>;


export type WorkspaceMoveDocumentFolderMutation = { workspaceMoveDocumentFolder: boolean | null };

export type WorkspaceTrashDocumentFolderMutationVariables = Exact<{
  committeeId: string;
  folderId: string;
}>;


export type WorkspaceTrashDocumentFolderMutation = { workspaceTrashDocumentFolder: boolean | null };

export type WorkspaceCreateDocumentUploadMutationVariables = Exact<{
  committeeId: string;
  folderId?: string | null | undefined;
  documentId?: string | null | undefined;
  fileName: string;
  mimeType?: string | null | undefined;
  size: number;
  comment?: string | null | undefined;
}>;


export type WorkspaceCreateDocumentUploadMutation = { workspaceCreateDocumentUpload: { uploadId: string | null, documentId: string | null, url: string | null, contentType: string | null, expiresAt: string | null } | null };

export type WorkspaceCompleteDocumentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type WorkspaceCompleteDocumentUploadMutation = { workspaceCompleteDocumentUpload: { _id: string | null, name: string | null, folderId: string | null, folderName: string | null, description: string | null, tags: Array<string | null> | null, fileName: string | null, mimeType: string | null, size: number | null, currentVersionNumber: number | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, deletedAt: string | null, deletedByName: string | null, lock: { userName: string | null, lockedAt: string | null, expiresAt: string | null, note: string | null, isMine: boolean | null } | null } | null };

export type WorkspaceAbortDocumentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type WorkspaceAbortDocumentUploadMutation = { workspaceAbortDocumentUpload: boolean | null };

export type WorkspaceUpdateDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  name: string;
  description?: string | null | undefined;
  tags?: Array<string | null | undefined> | string | null | undefined;
}>;


export type WorkspaceUpdateDocumentMutation = { workspaceUpdateDocument: boolean | null };

export type WorkspaceMoveDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  folderId?: string | null | undefined;
}>;


export type WorkspaceMoveDocumentMutation = { workspaceMoveDocument: boolean | null };

export type WorkspaceTrashDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type WorkspaceTrashDocumentMutation = { workspaceTrashDocument: boolean | null };

export type WorkspaceDocumentDownloadUrlMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  versionId?: string | null | undefined;
  inline?: boolean | null | undefined;
}>;


export type WorkspaceDocumentDownloadUrlMutation = { workspaceDocumentDownloadUrl: { url: string | null, fileName: string | null } | null };

export type WorkspaceRestoreDocumentVersionMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  versionId: string;
}>;


export type WorkspaceRestoreDocumentVersionMutation = { workspaceRestoreDocumentVersion: boolean | null };

export type WorkspaceDeleteDocumentVersionMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  versionId: string;
}>;


export type WorkspaceDeleteDocumentVersionMutation = { workspaceDeleteDocumentVersion: boolean | null };

export type WorkspaceCheckOutDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
  durationMinutes: number;
  note?: string | null | undefined;
}>;


export type WorkspaceCheckOutDocumentMutation = { workspaceCheckOutDocument: boolean | null };

export type WorkspaceCheckInDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type WorkspaceCheckInDocumentMutation = { workspaceCheckInDocument: boolean | null };

export type WorkspaceForceUnlockDocumentMutationVariables = Exact<{
  committeeId: string;
  documentId: string;
}>;


export type WorkspaceForceUnlockDocumentMutation = { workspaceForceUnlockDocument: boolean | null };

export type WorkspaceRestoreDocumentTrashItemMutationVariables = Exact<{
  committeeId: string;
  itemId: string;
  newName?: string | null | undefined;
  toRoot?: boolean | null | undefined;
}>;


export type WorkspaceRestoreDocumentTrashItemMutation = { workspaceRestoreDocumentTrashItem: boolean | null };

export type WorkspacePurgeDocumentTrashItemMutationVariables = Exact<{
  committeeId: string;
  itemId: string;
}>;


export type WorkspacePurgeDocumentTrashItemMutation = { workspacePurgeDocumentTrashItem: boolean | null };

export type WorkspaceEmptyDocumentTrashMutationVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceEmptyDocumentTrashMutation = { workspaceEmptyDocumentTrash: number | null };

export type MyDutiesAttendanceLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyDutiesAttendanceLocationsQuery = { myDutiesAttendanceLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean, permissions: Array<string> } | null> };

export type WorkspaceDaAccessQueryVariables = Exact<{
  locationId: string;
}>;


export type WorkspaceDaAccessQuery = { workspaceDaAccess: { locationId: string, permissions: Array<string> } | null };

export type WorkspaceDaDutiesQueryVariables = Exact<{
  locationId: string;
}>;


export type WorkspaceDaDutiesQuery = { workspaceDaDuties: Array<{ _id: string, mehfilDutyId: string | null, name: string, description: string | null, isActive: boolean, createdAt: string | null, createdBy: string | null, updatedAt: string | null, updatedBy: string | null, members: Array<{ karkunId: string, isCoordinator: boolean | null, canMarkOwnAttendance: boolean | null, daysOfWeek: Array<string | null> | null, karkun: { _id: string | null, sharedData: { name: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null } | null } | null> } | null> | null };

export type WorkspaceDaMehfilDutiesQueryVariables = Exact<{
  locationId: string;
}>;


export type WorkspaceDaMehfilDutiesQuery = { workspaceDaMehfilDuties: Array<{ _id: string, name: string, description: string | null } | null> | null };

export type WorkspaceDaPlanDaysQueryVariables = Exact<{
  locationId: string;
  dutyId: string;
  startDate: string;
}>;


export type WorkspaceDaPlanDaysQuery = { workspaceDaPlanDays: { startDate: string, days: Array<{ date: string, dayOfWeek: string, locked: boolean, addedKarkunIds: Array<string | null>, absentKarkunIds: Array<string | null>, karkuns: Array<{ karkunId: string, name: string | null, off: boolean, addedForDay: boolean, imageUrl: string | null, imageThumbnailUrl: string | null, attendance: string | null } | null> } | null> } | null };

export type WorkspaceDaAttendanceSheetQueryVariables = Exact<{
  locationId: string;
  month: string;
  dutyId?: string | null | undefined;
}>;


export type WorkspaceDaAttendanceSheetQuery = { workspaceDaAttendanceSheet: Array<{ _id: string, month: string, karkunId: string, name: string | null, dutyId: string, dutyName: string | null, daysOnDuty: number, presentCount: number, lateCount: number, absentCount: number, unmarkedCount: number, percentage: number } | null> | null };

export type PagedWorkspaceDaKarkunsQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedWorkspaceDaKarkunsQuery = { pagedWorkspaceDaKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type WorkspaceDaAddDutiesMutationVariables = Exact<{
  locationId: string;
  mehfilDutyIds: Array<string> | string;
}>;


export type WorkspaceDaAddDutiesMutation = { workspaceDaAddDuties: Array<{ _id: string } | null> | null };

export type WorkspaceDaUpdateDutyMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  isActive?: boolean | null | undefined;
}>;


export type WorkspaceDaUpdateDutyMutation = { workspaceDaUpdateDuty: { _id: string } | null };

export type WorkspaceDaRemoveDutyMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
}>;


export type WorkspaceDaRemoveDutyMutation = { workspaceDaRemoveDuty: boolean | null };

export type WorkspaceDaAddDutyMemberMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  karkunId: string;
  isCoordinator?: boolean | null | undefined;
  canMarkOwnAttendance?: boolean | null | undefined;
  daysOfWeek?: Array<string | null | undefined> | string | null | undefined;
}>;


export type WorkspaceDaAddDutyMemberMutation = { workspaceDaAddDutyMember: { _id: string } | null };

export type WorkspaceDaUpdateDutyMemberMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  karkunId: string;
  isCoordinator?: boolean | null | undefined;
  canMarkOwnAttendance?: boolean | null | undefined;
  daysOfWeek?: Array<string | null | undefined> | string | null | undefined;
}>;


export type WorkspaceDaUpdateDutyMemberMutation = { workspaceDaUpdateDutyMember: { _id: string } | null };

export type WorkspaceDaRemoveDutyMemberMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  karkunId: string;
}>;


export type WorkspaceDaRemoveDutyMemberMutation = { workspaceDaRemoveDutyMember: { _id: string } | null };

export type WorkspaceDaSetDayOverrideMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  date: string;
  addedKarkunIds?: Array<string | null | undefined> | string | null | undefined;
  absentKarkunIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type WorkspaceDaSetDayOverrideMutation = { workspaceDaSetDayOverride: boolean | null };

export type WorkspaceDaSetAttendanceMutationVariables = Exact<{
  locationId: string;
  dutyId: string;
  date: string;
  karkunId: string;
  status?: string | null | undefined;
}>;


export type WorkspaceDaSetAttendanceMutation = { workspaceDaSetAttendance: boolean | null };

export type MyCommitteeLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyCommitteeLocationsQuery = { myCommitteeLocations: Array<{ _id: string | null, name: string | null, type: string | null, parentId: string | null } | null> | null };

export type MyCommitteesQueryVariables = Exact<{ [key: string]: never; }>;


export type MyCommitteesQuery = { myCommittees: Array<{ _id: string | null, name: string | null, color: string | null, locationId: string | null, features: Array<string | null> | null } | null> | null };

export type WorkspaceMeetingFieldsFragment = { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null };

export type WorkspaceMeetingAttachmentFieldsFragment = { _id: string | null, name: string | null, description: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdByName: string | null, canDelete: boolean | null };

export type WorkspaceMeetingActionItemFieldsFragment = { _id: string | null, meetingId: string | null, meetingTitle: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, canChangeStatus: boolean | null };

export type WorkspaceMeetingsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceMeetingsInfoQuery = { workspaceMeetingsInfo: { canManage: boolean | null, canJoinVideoCall: boolean | null, videoCallsEnabled: boolean | null, myParticipantId: string | null, maxFileSize: number | null, timeZone: string | null } | null };

export type WorkspaceMeetingMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceMeetingMembersQuery = { workspaceMeetingMembers: Array<{ participantId: string | null, name: string | null, isCoordinator: boolean | null } | null> | null };

export type WorkspaceMeetingsQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  from?: string | null | undefined;
  to?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceMeetingsQuery = { workspaceMeetings: { totalResults: number | null, data: Array<{ _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null> | null } | null };

export type WorkspaceMeetingByIdQueryVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceMeetingByIdQuery = { workspaceMeetingById: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceMeetingAttachmentsQueryVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceMeetingAttachmentsQuery = { workspaceMeetingAttachments: Array<{ _id: string | null, name: string | null, description: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdByName: string | null, canDelete: boolean | null } | null> | null };

export type WorkspaceMeetingActionItemsQueryVariables = Exact<{
  committeeId: string;
  meetingId?: string | null | undefined;
  assigneeId?: string | null | undefined;
  status?: Array<string | null | undefined> | string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceMeetingActionItemsQuery = { workspaceMeetingActionItems: { totalResults: number | null, data: Array<{ _id: string | null, meetingId: string | null, meetingTitle: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, canChangeStatus: boolean | null } | null> | null } | null };

export type WorkspaceMeetingActivityQueryVariables = Exact<{
  committeeId: string;
  meetingId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type WorkspaceMeetingActivityQuery = { workspaceMeetingActivity: Array<{ _id: string | null, action: string | null, entityType: string | null, entityId: string | null, meetingId: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type WorkspaceCreateMeetingMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspaceMeetingInput;
  participantIds?: Array<string | null | undefined> | string | null | undefined;
}>;


export type WorkspaceCreateMeetingMutation = { workspaceCreateMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceUpdateMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  input: Types.WorkspaceMeetingInput;
}>;


export type WorkspaceUpdateMeetingMutation = { workspaceUpdateMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceCancelMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  reason?: string | null | undefined;
}>;


export type WorkspaceCancelMeetingMutation = { workspaceCancelMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceCompleteMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceCompleteMeetingMutation = { workspaceCompleteMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceReopenMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceReopenMeetingMutation = { workspaceReopenMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceDeleteMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceDeleteMeetingMutation = { workspaceDeleteMeeting: boolean | null };

export type WorkspaceSetMeetingParticipantsMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  participantIds: Array<string | null | undefined> | string;
}>;


export type WorkspaceSetMeetingParticipantsMutation = { workspaceSetMeetingParticipants: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceSetMeetingParticipantRoleMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  participantId: string;
  role: string;
}>;


export type WorkspaceSetMeetingParticipantRoleMutation = { workspaceSetMeetingParticipantRole: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceRespondToMeetingMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  participantId?: string | null | undefined;
  status: string;
  comment?: string | null | undefined;
}>;


export type WorkspaceRespondToMeetingMutation = { workspaceRespondToMeeting: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceMarkMeetingAttendanceMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  entries: Array<Types.WorkspaceMeetingAttendanceInput | null | undefined> | Types.WorkspaceMeetingAttendanceInput;
}>;


export type WorkspaceMarkMeetingAttendanceMutation = { workspaceMarkMeetingAttendance: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceAddMeetingAgendaItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  input: Types.WorkspaceMeetingAgendaItemInput;
}>;


export type WorkspaceAddMeetingAgendaItemMutation = { workspaceAddMeetingAgendaItem: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceUpdateMeetingAgendaItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  agendaItemId: string;
  input: Types.WorkspaceMeetingAgendaItemInput;
}>;


export type WorkspaceUpdateMeetingAgendaItemMutation = { workspaceUpdateMeetingAgendaItem: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceRemoveMeetingAgendaItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  agendaItemId: string;
}>;


export type WorkspaceRemoveMeetingAgendaItemMutation = { workspaceRemoveMeetingAgendaItem: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceReorderMeetingAgendaMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  agendaItemIds: Array<string | null | undefined> | string;
}>;


export type WorkspaceReorderMeetingAgendaMutation = { workspaceReorderMeetingAgenda: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceSetMeetingMinutesMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  text?: string | null | undefined;
}>;


export type WorkspaceSetMeetingMinutesMutation = { workspaceSetMeetingMinutes: { _id: string | null, title: string | null, description: string | null, location: string | null, videoCall: boolean | null, startsAt: string | null, endsAt: string | null, status: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, completedAt: string | null, completedByName: string | null, minutes: string | null, minutesUpdatedAt: string | null, minutesUpdatedByName: string | null, attachmentCount: number | null, openActionItemCount: number | null, myRsvpStatus: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ participantId: string | null, name: string | null, role: string | null, rsvpStatus: string | null, rsvpRespondedAt: string | null, rsvpComment: string | null, attendanceStatus: string | null, attendanceNote: string | null, attendanceMarkedAt: string | null, attendanceMarkedByName: string | null, isMe: boolean | null } | null> | null, agenda: Array<{ _id: string | null, title: string | null, description: string | null, durationMinutes: number | null, presenterId: string | null, presenterName: string | null } | null> | null } | null };

export type WorkspaceCreateMeetingAttachmentUploadMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  fileName: string;
  mimeType?: string | null | undefined;
  size: number;
}>;


export type WorkspaceCreateMeetingAttachmentUploadMutation = { workspaceCreateMeetingAttachmentUpload: { uploadId: string | null, url: string | null, contentType: string | null, expiresAt: string | null } | null };

export type WorkspaceCompleteMeetingAttachmentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type WorkspaceCompleteMeetingAttachmentUploadMutation = { workspaceCompleteMeetingAttachmentUpload: { _id: string | null, name: string | null, description: string | null, fileName: string | null, mimeType: string | null, size: number | null, createdAt: string | null, createdByName: string | null, canDelete: boolean | null } | null };

export type WorkspaceAbortMeetingAttachmentUploadMutationVariables = Exact<{
  committeeId: string;
  uploadId: string;
}>;


export type WorkspaceAbortMeetingAttachmentUploadMutation = { workspaceAbortMeetingAttachmentUpload: boolean | null };

export type WorkspaceMeetingAttachmentDownloadUrlMutationVariables = Exact<{
  committeeId: string;
  attachmentId: string;
  inline?: boolean | null | undefined;
}>;


export type WorkspaceMeetingAttachmentDownloadUrlMutation = { workspaceMeetingAttachmentDownloadUrl: { url: string | null, fileName: string | null } | null };

export type WorkspaceDeleteMeetingAttachmentMutationVariables = Exact<{
  committeeId: string;
  attachmentId: string;
}>;


export type WorkspaceDeleteMeetingAttachmentMutation = { workspaceDeleteMeetingAttachment: boolean | null };

export type WorkspaceCreateMeetingActionItemMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
  input: Types.WorkspaceMeetingActionItemInput;
}>;


export type WorkspaceCreateMeetingActionItemMutation = { workspaceCreateMeetingActionItem: { _id: string | null, meetingId: string | null, meetingTitle: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, canChangeStatus: boolean | null } | null };

export type WorkspaceUpdateMeetingActionItemMutationVariables = Exact<{
  committeeId: string;
  actionItemId: string;
  input: Types.WorkspaceMeetingActionItemInput;
}>;


export type WorkspaceUpdateMeetingActionItemMutation = { workspaceUpdateMeetingActionItem: { _id: string | null, meetingId: string | null, meetingTitle: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, canChangeStatus: boolean | null } | null };

export type WorkspaceSetMeetingActionItemStatusMutationVariables = Exact<{
  committeeId: string;
  actionItemId: string;
  status: string;
}>;


export type WorkspaceSetMeetingActionItemStatusMutation = { workspaceSetMeetingActionItemStatus: { _id: string | null, meetingId: string | null, meetingTitle: string | null, agendaItemId: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, canChangeStatus: boolean | null } | null };

export type WorkspaceDeleteMeetingActionItemMutationVariables = Exact<{
  committeeId: string;
  actionItemId: string;
}>;


export type WorkspaceDeleteMeetingActionItemMutation = { workspaceDeleteMeetingActionItem: boolean | null };

export type WorkspaceMeetingVideoCallInfoQueryVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceMeetingVideoCallInfoQuery = { workspaceMeetingVideoCallInfo: { participantCount: number | null } | null };

export type WorkspaceJoinMeetingVideoCallMutationVariables = Exact<{
  committeeId: string;
  meetingId: string;
}>;


export type WorkspaceJoinMeetingVideoCallMutation = { workspaceJoinMeetingVideoCall: { url: string } | null };

export type MyMehfilDetailsLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyMehfilDetailsLocationsQuery = { myMehfilDetailsLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean, permissions: Array<string> } | null> };

export type WorkspaceMehfilDetailsQueryVariables = Exact<{
  locationId: string;
}>;


export type WorkspaceMehfilDetailsQuery = { workspaceMehfilDetails: { locationId: string, name: string, permissions: Array<string>, mehfilDetails: { address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, latitude: number | null, longitude: number | null } | null } | null };

export type WorkspaceUpdateMehfilDetailsMutationVariables = Exact<{
  locationId: string;
  mehfilDetails: Types.OrgLocationMehfilDetailsInput;
}>;


export type WorkspaceUpdateMehfilDetailsMutation = { workspaceUpdateMehfilDetails: { locationId: string, permissions: Array<string>, mehfilDetails: { address: string | null, mehfilStartYear: string | null, timingDetails: string | null, lcdAvailability: boolean | null, tabAvailability: boolean | null, otherMehfilDetails: string | null, latitude: number | null, longitude: number | null } | null } | null };

export type MyMehfilKarkunsLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyMehfilKarkunsLocationsQuery = { myMehfilKarkunsLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean, permissions: Array<string> } | null> };

export type PagedMehfilKarkunsQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedMehfilKarkunsQuery = { pagedMehfilKarkuns: { totalResults: number, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, contactNumber2: string | null, imageUrl: string | null, imageThumbnailUrl: string | null }> } };

export type MyMehfilPermissionsLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyMehfilPermissionsLocationsQuery = { myMehfilPermissionsLocations: Array<{ locationId: string, name: string, type: string, parentId: string | null, hasWorkspace: boolean, permissions: Array<string> } | null> };

export type WorkspaceMehfilPermissionsQueryVariables = Exact<{
  locationId: string;
}>;


export type WorkspaceMehfilPermissionsQuery = { workspaceMehfilPermissions: { locationId: string, permissions: Array<string>, groups: Array<{ featureKey: string, featureName: string, permissions: Array<{ key: string, name: string, description: string, users: Array<{ userId: string, personId: string | null, username: string | null, displayName: string | null } | null> } | null> } | null> } | null };

export type PagedWorkspaceMehfilPermissionsKarkunsQueryVariables = Exact<{
  locationId: string;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedWorkspaceMehfilPermissionsKarkunsQuery = { pagedWorkspaceMehfilPermissionsKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type WorkspaceAddMehfilPermissionUserMutationVariables = Exact<{
  locationId: string;
  featureKey: string;
  permissionKey: string;
  karkunId: string;
}>;


export type WorkspaceAddMehfilPermissionUserMutation = { workspaceAddMehfilPermissionUser: boolean | null };

export type WorkspaceRemoveMehfilPermissionUserMutationVariables = Exact<{
  locationId: string;
  featureKey: string;
  permissionKey: string;
  userId: string;
}>;


export type WorkspaceRemoveMehfilPermissionUserMutation = { workspaceRemoveMehfilPermissionUser: boolean | null };

export type WorkspaceCommitteeMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceCommitteeMembersQuery = { workspaceCommitteeById: { _id: string | null, canManageMembers: boolean | null, features: Array<string | null> | null, memberCount: number | null, guestCount: number | null, observerCount: number | null, members: Array<{ karkunId: string | null, role: string | null, isCoordinator: boolean | null, name: string | null, imageUrl: string | null, imageThumbnailUrl: string | null, contactNumber1: string | null, contactNumber2: string | null } | null> | null } | null };

export type PagedWorkspaceCommitteeKarkunsQueryVariables = Exact<{
  committeeId: string;
  name?: string | null | undefined;
  cnicNumber?: string | null | undefined;
  phoneNumber?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type PagedWorkspaceCommitteeKarkunsQuery = { pagedWorkspaceCommitteeKarkuns: { totalResults: number | null, data: Array<{ _id: string, name: string | null, parentName: string | null, cnicNumber: string | null, contactNumber1: string | null, imageUrl: string | null, imageThumbnailUrl: string | null } | null> | null } | null };

export type WorkspaceAddCommitteeMemberMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
  role?: string | null | undefined;
}>;


export type WorkspaceAddCommitteeMemberMutation = { workspaceAddCommitteeMember: { _id: string | null } | null };

export type WorkspaceRemoveCommitteeMemberMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
}>;


export type WorkspaceRemoveCommitteeMemberMutation = { workspaceRemoveCommitteeMember: { _id: string | null } | null };

export type WorkspaceSetCommitteeMemberCoordinatorMutationVariables = Exact<{
  committeeId: string;
  karkunId: string;
  isCoordinator: boolean;
}>;


export type WorkspaceSetCommitteeMemberCoordinatorMutation = { workspaceSetCommitteeMemberCoordinator: boolean | null };

export type WorkspaceMonitoringAlertsQueryVariables = Exact<{
  committeeId: string;
  date: string;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type WorkspaceMonitoringAlertsQuery = { workspaceMonitoringAlerts: { totalResults: number | null, data: Array<{ _id: string | null, timestamp: string | null, profileName: string | null, profileIsTest: boolean | null, channelName: string | null, similarityScore: number | null, review: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null };

export type WorkspaceMonitoringProfilesQueryVariables = Exact<{
  committeeId: string;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type WorkspaceMonitoringProfilesQuery = { workspaceMonitoringProfiles: { totalResults: number | null, data: Array<{ _id: string | null, name: string | null, isTest: boolean | null, alertsCount: number | null, photos: Array<{ _id: string | null, imageUrl: string | null, thumbnailUrl: string | null } | null> | null } | null> | null } | null };

export type WorkspaceNightStaysQueryVariables = Exact<{
  committeeId: string;
  stayDate: string;
  name?: string | null | undefined;
  city?: string | null | undefined;
  stayReason?: string | null | undefined;
  sortBy?: string | null | undefined;
  sortOrder?: string | null | undefined;
  pageIndex?: string | null | undefined;
  pageSize?: string | null | undefined;
}>;


export type WorkspaceNightStaysQuery = { workspaceNightStays: { totalResults: number | null, data: Array<{ _id: string | null, visitorId: string | null, fromDate: string | null, toDate: string | null, numOfDays: number | null, stayReason: string | null, stayAllowedBy: string | null, visitorName: string | null, visitorImageUrl: string | null, visitorImageThumbnailUrl: string | null, city: string | null, country: string | null } | null> | null } | null };

export type WorkspacePollFieldsFragment = { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null };

export type WorkspacePollsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspacePollsInfoQuery = { workspacePollsInfo: { canManage: boolean | null, myVoterId: string | null } | null };

export type WorkspacePollsQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspacePollsQuery = { workspacePolls: { totalResults: number | null, data: Array<{ _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null> | null } | null };

export type WorkspacePollByIdQueryVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type WorkspacePollByIdQuery = { workspacePollById: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspacePollResultsQueryVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type WorkspacePollResultsQuery = { workspacePollResults: { pollId: string | null, status: string | null, anonymous: boolean | null, closedAt: string | null, totalVoters: number | null, questions: Array<{ questionId: string | null, text: string | null, type: string | null, answeredCount: number | null, options: Array<{ optionId: string | null, text: string | null, count: number | null, percentage: number | null, voters: Array<{ voterId: string | null, name: string | null } | null> | null } | null> | null } | null> | null } | null };

export type WorkspacePollActivityQueryVariables = Exact<{
  committeeId: string;
  pollId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type WorkspacePollActivityQuery = { workspacePollActivity: Array<{ _id: string | null, action: string | null, entityType: string | null, entityId: string | null, pollId: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type WorkspaceCreatePollMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspacePollInput;
}>;


export type WorkspaceCreatePollMutation = { workspaceCreatePoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceUpdatePollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  input: Types.WorkspacePollInput;
}>;


export type WorkspaceUpdatePollMutation = { workspaceUpdatePoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceOpenPollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  closesAt?: string | null | undefined;
}>;


export type WorkspaceOpenPollMutation = { workspaceOpenPoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceClosePollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type WorkspaceClosePollMutation = { workspaceClosePoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceReopenPollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  closesAt: string;
}>;


export type WorkspaceReopenPollMutation = { workspaceReopenPoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceCancelPollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  reason?: string | null | undefined;
}>;


export type WorkspaceCancelPollMutation = { workspaceCancelPoll: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceDeletePollMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type WorkspaceDeletePollMutation = { workspaceDeletePoll: boolean | null };

export type WorkspaceCastPollVoteMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
  answers: Array<Types.WorkspacePollAnswerInput | null | undefined> | Types.WorkspacePollAnswerInput;
}>;


export type WorkspaceCastPollVoteMutation = { workspaceCastPollVote: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceWithdrawPollVoteMutationVariables = Exact<{
  committeeId: string;
  pollId: string;
}>;


export type WorkspaceWithdrawPollVoteMutation = { workspaceWithdrawPollVote: { _id: string | null, title: string | null, description: string | null, status: string | null, anonymous: boolean | null, closesAt: string | null, openedAt: string | null, closedAt: string | null, closedByName: string | null, cancelledAt: string | null, cancelledByName: string | null, cancellationReason: string | null, voteCount: number | null, isEligible: boolean | null, hasVoted: boolean | null, canSeeResults: boolean | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, questions: Array<{ _id: string | null, text: string | null, description: string | null, type: string | null, required: boolean | null, minChoices: number | null, maxChoices: number | null, options: Array<{ _id: string | null, text: string | null } | null> | null } | null> | null, myAnswers: Array<{ questionId: string | null, optionIds: Array<string | null> | null } | null> | null } | null };

export type WorkspaceProjectFieldsFragment = { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null };

export type WorkspaceTaskFieldsFragment = { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null };

export type WorkspaceTaskCommentFieldsFragment = { _id: string | null, taskId: string | null, text: string | null, authorName: string | null, isOwn: boolean | null, canDelete: boolean | null, createdAt: string | null };

export type WorkspaceProjectsInfoQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceProjectsInfoQuery = { workspaceProjectsInfo: { canManage: boolean | null, myPersonId: string | null } | null };

export type WorkspaceProjectMembersQueryVariables = Exact<{
  committeeId: string;
}>;


export type WorkspaceProjectMembersQuery = { workspaceProjectMembers: Array<{ personId: string | null, name: string | null, isCoordinator: boolean | null } | null> | null };

export type WorkspaceProjectsQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceProjectsQuery = { workspaceProjects: { totalResults: number | null, data: Array<{ _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null> | null } | null };

export type WorkspaceProjectByIdQueryVariables = Exact<{
  committeeId: string;
  projectId: string;
}>;


export type WorkspaceProjectByIdQuery = { workspaceProjectById: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type WorkspaceTasksQueryVariables = Exact<{
  committeeId: string;
  view?: string | null | undefined;
  projectId?: string | null | undefined;
  standalone?: boolean | null | undefined;
  assigneeId?: string | null | undefined;
  priority?: string | null | undefined;
  text?: string | null | undefined;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceTasksQuery = { workspaceTasks: { totalResults: number | null, data: Array<{ _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null } | null> | null } | null };

export type WorkspaceTaskByIdQueryVariables = Exact<{
  committeeId: string;
  taskId: string;
}>;


export type WorkspaceTaskByIdQuery = { workspaceTaskById: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null } | null };

export type WorkspaceTaskCommentsQueryVariables = Exact<{
  committeeId: string;
  taskId: string;
  pageIndex?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type WorkspaceTaskCommentsQuery = { workspaceTaskComments: { totalResults: number | null, data: Array<{ _id: string | null, taskId: string | null, text: string | null, authorName: string | null, isOwn: boolean | null, canDelete: boolean | null, createdAt: string | null } | null> | null } | null };

export type WorkspaceProjectsActivityQueryVariables = Exact<{
  committeeId: string;
  projectId?: string | null | undefined;
  taskId?: string | null | undefined;
  before?: string | null | undefined;
  limit?: number | null | undefined;
}>;


export type WorkspaceProjectsActivityQuery = { workspaceProjectsActivity: Array<{ _id: string | null, action: string | null, entityType: string | null, entityId: string | null, projectId: string | null, taskId: string | null, userName: string | null, at: string | null, details: string | null } | null> | null };

export type WorkspaceCreateProjectMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspaceProjectInput;
}>;


export type WorkspaceCreateProjectMutation = { workspaceCreateProject: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type WorkspaceUpdateProjectMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  input: Types.WorkspaceProjectInput;
}>;


export type WorkspaceUpdateProjectMutation = { workspaceUpdateProject: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type WorkspaceSetProjectStatusMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  status: string;
  force?: boolean | null | undefined;
}>;


export type WorkspaceSetProjectStatusMutation = { workspaceSetProjectStatus: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type WorkspaceAddProjectParticipantsMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  personIds: Array<string | null | undefined> | string;
}>;


export type WorkspaceAddProjectParticipantsMutation = { workspaceAddProjectParticipants: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type WorkspaceRemoveProjectParticipantMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  personId: string;
  unassignTasks?: boolean | null | undefined;
}>;


export type WorkspaceRemoveProjectParticipantMutation = { workspaceRemoveProjectParticipant: { _id: string | null, title: string | null, objective: string | null, description: string | null, status: string | null, participantCount: number | null, isParticipant: boolean | null, canManage: boolean | null, startDate: string | null, targetDate: string | null, isOverdue: boolean | null, taskCount: number | null, doneCount: number | null, openTaskCount: number | null, progress: number | null, tags: Array<string | null> | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null, participants: Array<{ personId: string | null, name: string | null } | null> | null } | null };

export type WorkspaceDeleteProjectMutationVariables = Exact<{
  committeeId: string;
  projectId: string;
  deleteTasks?: boolean | null | undefined;
}>;


export type WorkspaceDeleteProjectMutation = { workspaceDeleteProject: boolean | null };

export type WorkspaceCreateTaskMutationVariables = Exact<{
  committeeId: string;
  input: Types.WorkspaceTaskInput;
}>;


export type WorkspaceCreateTaskMutation = { workspaceCreateTask: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null } | null };

export type WorkspaceUpdateTaskMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  input: Types.WorkspaceTaskInput;
}>;


export type WorkspaceUpdateTaskMutation = { workspaceUpdateTask: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null } | null };

export type WorkspaceDeleteTaskMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
}>;


export type WorkspaceDeleteTaskMutation = { workspaceDeleteTask: boolean | null };

export type WorkspaceSetTaskStatusMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  status: string;
}>;


export type WorkspaceSetTaskStatusMutation = { workspaceSetTaskStatus: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null } | null };

export type WorkspaceSetTaskProgressMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  progress: number;
}>;


export type WorkspaceSetTaskProgressMutation = { workspaceSetTaskProgress: { _id: string | null, projectId: string | null, projectTitle: string | null, title: string | null, description: string | null, assigneeId: string | null, assigneeName: string | null, dueDate: string | null, status: string | null, priority: string | null, progress: number | null, isOverdue: boolean | null, tags: Array<string | null> | null, commentCount: number | null, canManage: boolean | null, canUpdate: boolean | null, completedAt: string | null, completedByName: string | null, createdAt: string | null, createdByName: string | null, updatedAt: string | null, updatedByName: string | null } | null };

export type WorkspaceAddTaskCommentMutationVariables = Exact<{
  committeeId: string;
  taskId: string;
  text: string;
}>;


export type WorkspaceAddTaskCommentMutation = { workspaceAddTaskComment: { _id: string | null, taskId: string | null, text: string | null, authorName: string | null, isOwn: boolean | null, canDelete: boolean | null, createdAt: string | null } | null };

export type WorkspaceDeleteTaskCommentMutationVariables = Exact<{
  committeeId: string;
  commentId: string;
}>;


export type WorkspaceDeleteTaskCommentMutation = { workspaceDeleteTaskComment: boolean | null };
