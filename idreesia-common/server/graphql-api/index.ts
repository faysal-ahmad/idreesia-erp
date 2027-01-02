import { merge } from 'meteor/idreesia-common/utilities/lodash';

/**
 * Custom Directives
 */
import Permission from './_directives/permission';
import CheckPermissionsDirective from './_directives/check-permissions';
import CheckStoreAccessDirective from './_directives/check-store-access';
import CheckCommitteeAccessDirective from './_directives/check-committee-access';
import CheckDutiesAttendanceAccessDirective from './_directives/check-duties-attendance-access';
import CheckMehfilDetailsAccessDirective from './_directives/check-mehfil-details-access';
import CheckMehfilKarkunsAccessDirective from './_directives/check-mehfil-karkuns-access';
import CheckMehfilPermissionsAccessDirective from './_directives/check-mehfil-permissions-access';
import SuperAdminOnlyDirective from './_directives/super-admin-only';

import RootTypes from './_root-types/root-types';
import ExternalTypes from './_external-types/external-types';
import ExternalTypeResolvers from './_external-types/resolvers';

/**
 * Common Schema and Resolvers
 */
import AttachmentSchema from './common/attachment/attachment';
import AttachmentResolvers from './common/attachment/resolvers';

import AuditLogSchema from './common/audit-log/audit-log';
import AuditLogResolvers from './common/audit-log/resolvers';

import SecurityLogSchema from './common/security-log/security-log';
import SecurityLogResolvers from './common/security-log/resolvers';

import PersonSchema from './common/person/person';
import PersonResolvers from './common/person/resolvers';
import KarkunSchema from './common/karkun/karkun';

/**
 * Schema and Resolvers for the Admin module
 */
import UserSchema from './admin/user/user';
import UserResolvers from './admin/user/resolvers';

import TrustedDeviceSchema from './admin/trusted-device/trusted-device';
import TrustedDeviceResolvers from './admin/trusted-device/resolvers';

import UserGroupSchema from './admin/user-group/user-group';
import UserGroupResolvers from './admin/user-group/resolvers';

import ScheduledJobSchema from './admin/scheduled-job/scheduled-job';
import ScheduledJobResolvers from './admin/scheduled-job/resolvers';

import JobDefinitionSchema from './admin/job-definition/job-definition';
import JobDefinitionResolvers from './admin/job-definition/resolvers';

import PeopleTagSchema from './admin/people-tag/people-tag';
import PeopleTagResolvers from './admin/people-tag/resolvers';
import SystemSettingsSchema from './admin/system-settings/system-settings';
import SystemSettingsResolvers from './admin/system-settings/resolvers';
import SampleDataSchema from './admin/sample-data/sample-data';
import SampleDataResolvers from './admin/sample-data/resolvers';
import FreeFormDataSchema from './admin/free-form-data/free-form-data';
import FreeFormDataResolvers from './admin/free-form-data/resolvers';
import OrgLocationSchema from './admin/org-location/org-location';
import OrgLocationResolvers from './admin/org-location/resolvers';
import MehfilTemplateSchema from './admin/mehfil-template/mehfil-template';
import MehfilTemplateResolvers from './admin/mehfil-template/resolvers';

import DeletedPeopleSchema from './admin/deleted-people/deleted-people';
import DeletedPeopleResolvers from './admin/deleted-people/resolvers';
import UserKarkunSchema from './admin/user-karkun/user-karkun';
import UserKarkunResolvers from './admin/user-karkun/resolvers';

import DuplicatePeopleSchema from './admin/duplicate-people/duplicate-people';
import DuplicatePeopleResolvers from './admin/duplicate-people/resolvers';

import AdminSecurityLogSchema from './admin/security-log/security-log';
import AdminSecurityLogResolvers from './admin/security-log/resolvers';


/**
 * Schema and Resolvers for the Security module
 */
import SecurityPermissionSchema from './security/permission/permission';
import SecurityPermissionResolvers from './security/permission/resolvers';
import SecurityUserGroupSchema from './security/user-group/user-group';
import SecurityUserGroupResolvers from './security/user-group/resolvers';
import SecurityAuditLogSchema from './security/audit-log/audit-log';
import SecurityAuditLogResolvers from './security/audit-log/resolvers';

import SecurityEventSchema from './security/event/event';
import SecurityEventResolvers from './security/event/resolvers';

import SecurityEventDutySchema from './security/event-duty/event-duty';
import SecurityEventDutyResolvers from './security/event-duty/resolvers';

import SecurityEventKarkunSchema from './security/event-karkun/event-karkun';
import SecurityEventKarkunResolvers from './security/event-karkun/resolvers';
import SecurityCardSchema from './security/security-card/security-card';
import SecurityCardResolvers from './security/security-card/resolvers';

import SecurityEventLangarDishSchema from './security/event-langar-dish/event-langar-dish';
import SecurityEventLangarDishResolvers from './security/event-langar-dish/resolvers';

import SecurityEventLangarLocationSchema from './security/event-langar-location/event-langar-location';
import SecurityEventLangarLocationResolvers from './security/event-langar-location/resolvers';
import SecurityBoothSchema from './security/booth/booth';
import SecurityBoothResolvers from './security/booth/resolvers';

import SecurityVisitorSchema from './security/visitor/visitor';
import SecurityVisitorResolvers from './security/visitor/resolvers';

import SecurityVisitorStaySchema from './security/visitor-stay/visitor-stay';
import SecurityVisitorStayResolvers from './security/visitor-stay/resolvers';
import SecurityVisitorCardSchema from './security/visitor-card/visitor-card';
import SecurityVisitorCardResolvers from './security/visitor-card/resolvers';
import SecurityVisitorReportSchema from './security/visitor-report/visitor-report';
import SecurityVisitorReportResolvers from './security/visitor-report/resolvers';

import SecurityServerChannelSchema from './security/security-server-channel/security-server-channel';
import SecurityServerChannelResolvers from './security/security-server-channel/resolvers';

import SecurityServerProfileSchema from './security/security-server-profile/security-server-profile';
import SecurityServerProfileResolvers from './security/security-server-profile/resolvers';

import SecurityServerAlertSchema from './security/security-server-alert/security-server-alert';
import SecurityServerAlertResolvers from './security/security-server-alert/resolvers';

import PurchasingVendorSchema from './purchasing/vendor/vendor';
import PurchasingVendorResolvers from './purchasing/vendor/resolvers';
import PurchasingCatalogItemSchema from './purchasing/catalog-item/catalog-item';
import PurchasingCatalogItemResolvers from './purchasing/catalog-item/resolvers';
import PurchasingRequisitionSchema from './purchasing/requisition/requisition';
import PurchasingRequisitionResolvers from './purchasing/requisition/resolvers';
import PurchasingProjectSchema from './purchasing/project/project';
import PurchasingProjectResolvers from './purchasing/project/resolvers';
import PurchasingQuoteSchema from './purchasing/quote/quote';
import PurchasingQuoteResolvers from './purchasing/quote/resolvers';
import PurchasingOrderSchema from './purchasing/order/order';
import PurchasingOrderResolvers from './purchasing/order/resolvers';
import PurchasingReceiptSchema from './purchasing/receipt/receipt';
import PurchasingReceiptResolvers from './purchasing/receipt/resolvers';
import PurchasingInvoiceSchema from './purchasing/invoice/invoice';
import PurchasingInvoiceResolvers from './purchasing/invoice/resolvers';
import PurchasingPaymentSchema from './purchasing/payment/payment';
import PurchasingPaymentResolvers from './purchasing/payment/resolvers';
import PurchasingPettyCashExpenseHeadSchema from './purchasing/petty-cash-expense-head/petty-cash-expense-head';
import PurchasingPettyCashExpenseHeadResolvers from './purchasing/petty-cash-expense-head/resolvers';
import PurchasingPettyCashFundSchema from './purchasing/petty-cash-fund/petty-cash-fund';
import PurchasingPettyCashFundResolvers from './purchasing/petty-cash-fund/resolvers';
import PurchasingPettyCashVoucherSchema from './purchasing/petty-cash-voucher/petty-cash-voucher';
import PurchasingPettyCashVoucherResolvers from './purchasing/petty-cash-voucher/resolvers';
import PurchasingPettyCashReplenishmentSchema from './purchasing/petty-cash-replenishment/petty-cash-replenishment';
import PurchasingPettyCashReplenishmentResolvers from './purchasing/petty-cash-replenishment/resolvers';
import PurchasingReportSchema from './purchasing/report/report';
import PurchasingReportResolvers from './purchasing/report/resolvers';
import PurchasingAttachmentSchema from './purchasing/attachment/attachment';
import PurchasingAttachmentResolvers from './purchasing/attachment/resolvers';
import PurchasingAuditLogSchema from './purchasing/audit-log/audit-log';
import PurchasingAuditLogResolvers from './purchasing/audit-log/resolvers';
import PurchasingPermissionSchema from './purchasing/permission/permission';
import PurchasingKarkunSchema from './purchasing/karkun/karkun';
import PurchasingKarkunResolvers from './purchasing/karkun/resolvers';
import PurchasingPermissionResolvers from './purchasing/permission/resolvers';
import PurchasingUserGroupSchema from './purchasing/user-group/user-group';
import PurchasingUserGroupResolvers from './purchasing/user-group/resolvers';

/**
 * Schema and Resolvers for the Mehfil Coordination module
 */
import MehfilCoordinationKarkunSchema from './mehfil-coordination/karkun/karkun';
import MehfilCoordinationKarkunResolvers from './mehfil-coordination/karkun/resolvers';
import MehfilCoordinationLocationSchema from './mehfil-coordination/location/location';
import MehfilCoordinationLocationResolvers from './mehfil-coordination/location/resolvers';
import MehfilCoordinationPermissionSchema from './mehfil-coordination/permission/permission';
import MehfilCoordinationPermissionResolvers from './mehfil-coordination/permission/resolvers';
import MehfilCoordinationVisitSchema from './mehfil-coordination/visit/visit';
import MehfilCoordinationVisitResolvers from './mehfil-coordination/visit/resolvers';
import MehfilCoordinationVisitActionItemSchema from './mehfil-coordination/visit-action-item/visit-action-item';
import MehfilCoordinationVisitActionItemResolvers from './mehfil-coordination/visit-action-item/resolvers';
import MehfilCoordinationUserGroupSchema from './mehfil-coordination/user-group/user-group';
import MehfilCoordinationUserGroupResolvers from './mehfil-coordination/user-group/resolvers';
import MehfilCoordinationTeamMemberSchema from './mehfil-coordination/team-member/team-member';
import MehfilCoordinationTeamMemberResolvers from './mehfil-coordination/team-member/resolvers';

/**
 * Schema and Resolvers for the Stores module's use of Purchasing
 */
import StoreRequisitionSchema from './stores/purchasing/store-requisition/store-requisition';
import StoreRequisitionResolvers from './stores/purchasing/store-requisition/resolvers';
import StoreOrderSchema from './stores/purchasing/store-order/store-order';
import StoreOrderResolvers from './stores/purchasing/store-order/resolvers';
import StoreReceiptSchema from './stores/purchasing/store-receipt/store-receipt';
import StoreReceiptResolvers from './stores/purchasing/store-receipt/resolvers';
import CorrespondenceIssueCategorySchema from './correspondence/issue-category/issue-category';
import CorrespondenceIssueCategoryResolvers from './correspondence/issue-category/resolvers';
import CorrespondenceQuestionnaireSchema from './correspondence/questionnaire/questionnaire';
import CorrespondenceQuestionnaireResolvers from './correspondence/questionnaire/resolvers';
import CorrespondenceLibraryResponseSchema from './correspondence/library-response/library-response';
import CorrespondenceLibraryResponseResolvers from './correspondence/library-response/resolvers';
import CorrespondencePersonSchema from './correspondence/person/person';
import CorrespondencePersonResolvers from './correspondence/person/resolvers';
import CorrespondenceConversationSchema from './correspondence/conversation/conversation';
import CorrespondenceConversationResolvers from './correspondence/conversation/resolvers';
import SecurityAiSchema from './security/ai/ai';
import SecurityAiResolvers from './security/ai/resolvers';
import CorrespondencePeghamTokenSchema from './correspondence/pegham-token/pegham-token';
import CorrespondencePeghamTokenResolvers from './correspondence/pegham-token/resolvers';
import CorrespondenceAiSchema from './correspondence/ai/ai';
import CorrespondenceAiResolvers from './correspondence/ai/resolvers';
import CorrespondencePermissionSchema from './correspondence/permission/permission';
import CorrespondencePermissionResolvers from './correspondence/permission/resolvers';
import CorrespondenceUserGroupSchema from './correspondence/user-group/user-group';
import CorrespondenceUserGroupResolvers from './correspondence/user-group/resolvers';
import SecurityServerUsageSchema from './security/security-server-usage/security-server-usage';
import SecurityServerUsageResolvers from './security/security-server-usage/resolvers';
import SecurityIncidentSetupSchema from './security/incident-setup/incident-setup';
import SecurityIncidentSetupResolvers from './security/incident-setup/resolvers';
import SecurityIncidentSchema from './security/incident/incident';
import SecurityIncidentResolvers from './security/incident/resolvers';
import SecurityFileSchema from './security/security-file/security-file';
import SecurityFileResolvers from './security/security-file/resolvers';
import SecurityRestrictionSchema from './security/restriction/restriction';
import SecurityRestrictionResolvers from './security/restriction/resolvers';
import SecurityLostFoundSchema from './security/lost-found/lost-found';
import SecurityLostFoundResolvers from './security/lost-found/resolvers';
import SecurityRiskSchema from './security/risk/risk';
import SecurityRiskResolvers from './security/risk/resolvers';
import SecurityInspectionSchema from './security/inspection/inspection';
import SecurityInspectionResolvers from './security/inspection/resolvers';
import SecurityDrillSchema from './security/drill/drill';
import SecurityDrillResolvers from './security/drill/resolvers';
import SecurityQmsDashboardSchema from './security/qms-dashboard/qms-dashboard';
import SecurityQmsDashboardResolvers from './security/qms-dashboard/resolvers';
import SecurityEventIncidentReportSchema from './security/event-incident-report/event-incident-report';
import SecurityEventIncidentReportResolvers from './security/event-incident-report/resolvers';

/**
 * Schema and Resolvers for the HR module
 */
import HrKarkunsAuditLogSchema from './hr-karkuns/audit-log/audit-log';
import HrKarkunsAuditLogResolvers from './hr-karkuns/audit-log/resolvers';
import HrEmployeesAuditLogSchema from './hr-employees/audit-log/audit-log';
import HrEmployeesAuditLogResolvers from './hr-employees/audit-log/resolvers';

import DutyShiftSchema from './hr-karkuns/duty-shift/duty-shift';
import DutyShiftResolvers from './hr-karkuns/duty-shift/resolvers';

import DutySchema from './hr-karkuns/duty/duty';
import DutyResolvers from './hr-karkuns/duty/resolvers';

import DutyLocationSchema from './hr-karkuns/duty-location/duty-location';
import DutyLocationResolvers from './hr-karkuns/duty-location/resolvers';

import TeamSchema from './hr-karkuns/team/team';
import TeamResolvers from './hr-karkuns/team/resolvers';

import DutyPlanSchema from './hr-karkuns/duty-plan/duty-plan';
import DutyPlanResolvers from './hr-karkuns/duty-plan/resolvers';
import HrKarkunCompetenceSchema from './hr-karkuns/karkun-competence/karkun-competence';
import HrKarkunCompetenceResolvers from './hr-karkuns/karkun-competence/resolvers';
import HrKarkunTrainingSchema from './hr-karkuns/karkun-training/karkun-training';
import HrKarkunTrainingResolvers from './hr-karkuns/karkun-training/resolvers';
import HrKarkunFileSchema from './hr-karkuns/karkun-file/karkun-file';
import HrKarkunFileResolvers from './hr-karkuns/karkun-file/resolvers';
import HrKarkunDocumentsSchema from './hr-karkuns/karkun-documents/karkun-documents';
import HrKarkunDocumentsResolvers from './hr-karkuns/karkun-documents/resolvers';
import HrKarkunInductionSchema from './hr-karkuns/karkun-induction/karkun-induction';
import HrKarkunInductionResolvers from './hr-karkuns/karkun-induction/resolvers';
import HrKarkunNcrsSchema from './hr-karkuns/karkun-ncrs/karkun-ncrs';
import HrKarkunNcrsResolvers from './hr-karkuns/karkun-ncrs/resolvers';
import HrKarkunAuditsSchema from './hr-karkuns/karkun-audits/karkun-audits';
import HrKarkunAuditsResolvers from './hr-karkuns/karkun-audits/resolvers';
import HrKarkunQmsDashboardSchema from './hr-karkuns/karkun-qms-dashboard/karkun-qms-dashboard';
import HrKarkunQmsDashboardResolvers from './hr-karkuns/karkun-qms-dashboard/resolvers';
import HrKarkunServiceRecordSchema from './hr-karkuns/karkun-service-record/karkun-service-record';
import HrKarkunServiceRecordResolvers from './hr-karkuns/karkun-service-record/resolvers';

import CommitteeSchema from './organization/committee/committee';
import CommitteeResolvers from './organization/committee/resolvers';

import JobSchema from './hr-employees/job/job';
import JobResolvers from './hr-employees/job/resolvers';
import EmployeeRosterSchema from './hr-employees/employee-roster/employee-roster';
import EmployeeRosterResolvers from './hr-employees/employee-roster/resolvers';
import EmploymentSchema from './hr-employees/employment/employment';
import EmploymentResolvers from './hr-employees/employment/resolvers';
import HrAiSchema from './hr-employees/ai/ai';
import HrAiResolvers from './hr-employees/ai/resolvers';
import HrSopRulesSchema from './hr-employees/sop-rules/sop-rules';
import HrSopRulesResolvers from './hr-employees/sop-rules/resolvers';
import HrKarkunAiSchema from './hr-karkuns/ai/ai';
import HrKarkunAiResolvers from './hr-karkuns/ai/resolvers';
import HrKarkunSopRulesSchema from './hr-karkuns/karkun-sop-rules/karkun-sop-rules';
import HrKarkunSopRulesResolvers from './hr-karkuns/karkun-sop-rules/resolvers';
import HrSelfServiceSchema from './hr-employees/self-service/self-service';
import HrSelfServiceResolvers from './hr-employees/self-service/resolvers';
import LeaveSchema from './hr-employees/leave/leave';
import LeaveResolvers from './hr-employees/leave/resolvers';
import LoanSchema from './hr-employees/loan/loan';
import LoanResolvers from './hr-employees/loan/resolvers';
import BonusSchema from './hr-employees/bonus/bonus';
import BonusResolvers from './hr-employees/bonus/resolvers';
import CompetenceSchema from './hr-employees/competence/competence';
import CompetenceResolvers from './hr-employees/competence/resolvers';
import TrainingSchema from './hr-employees/training/training';
import TrainingResolvers from './hr-employees/training/resolvers';
import HrFileSchema from './hr-employees/hr-file/hr-file';
import HrFileResolvers from './hr-employees/hr-file/resolvers';
import HrDocumentsSchema from './hr-employees/documents/documents';
import HrDocumentsResolvers from './hr-employees/documents/resolvers';
import InductionSchema from './hr-employees/induction/induction';
import InductionResolvers from './hr-employees/induction/resolvers';
import AppraisalsSchema from './hr-employees/appraisals/appraisals';
import AppraisalsResolvers from './hr-employees/appraisals/resolvers';
import NcrsSchema from './hr-employees/ncrs/ncrs';
import NcrsResolvers from './hr-employees/ncrs/resolvers';
import DisciplinarySchema from './hr-employees/disciplinary/disciplinary';
import DisciplinaryResolvers from './hr-employees/disciplinary/resolvers';
import HrAuditsSchema from './hr-employees/audits/audits';
import HrAuditsResolvers from './hr-employees/audits/resolvers';
import QmsDashboardSchema from './hr-employees/qms-dashboard/qms-dashboard';
import QmsDashboardResolvers from './hr-employees/qms-dashboard/resolvers';
import BenefitTypeSchema from './hr-employees/benefit-type/benefit-type';
import BenefitTypeResolvers from './hr-employees/benefit-type/resolvers';

import HrPermissionTypesSchema from './hr-common/permission-types';
import HrKarkunsPermissionSchema from './hr-karkuns/permission/permission';
import HrKarkunsPermissionResolvers from './hr-karkuns/permission/resolvers';
import HrKarkunsUserGroupSchema from './hr-karkuns/user-group/user-group';
import HrKarkunsUserGroupResolvers from './hr-karkuns/user-group/resolvers';
import HrEmployeesPermissionSchema from './hr-employees/permission/permission';
import HrEmployeesPermissionResolvers from './hr-employees/permission/resolvers';
import HrEmployeesUserGroupSchema from './hr-employees/user-group/user-group';
import HrEmployeesUserGroupResolvers from './hr-employees/user-group/resolvers';

import HRKarkunSchema from './hr-karkuns/karkun/karkun';
import HRKarkunResolvers from './hr-karkuns/karkun/resolvers';
import HrEmployeeSchema from './hr-employees/employee/employee';
import HrEmployeeResolvers from './hr-employees/employee/resolvers';

import SalarySchema from './hr-employees/salary/salary';
import SalaryResolvers from './hr-employees/salary/resolvers';

/**
 * Workspaces Schema and Resolvers
 */
// Registers every headless module (side effect).
import 'meteor/idreesia-common/server/headless/modules';
import WorkspaceCommitteeSchema from './workspaces/committee/committee';
import WorkspaceCommitteeResolvers from './workspaces/committee/resolvers';
import WorkspaceDashboardSchema from './workspaces/dashboard/dashboard';
import WorkspaceDashboardResolvers from './workspaces/dashboard/resolvers';
import WorkspaceDiscussionsSchema from './workspaces/discussions/discussions';
import WorkspaceDiscussionsResolvers from './workspaces/discussions/resolvers';
import WorkspaceNotificationsSchema from './workspaces/notifications/notifications';
import WorkspaceNotificationsResolvers from './workspaces/notifications/resolvers';
import WorkspaceDocumentsSchema from './workspaces/documents/documents';
import WorkspaceDocumentsResolvers from './workspaces/documents/resolvers';
import WorkspaceMeetingsSchema from './workspaces/meetings/meetings';
import WorkspaceMeetingsResolvers from './workspaces/meetings/resolvers';
import WorkspacePollsSchema from './workspaces/polls/polls';
import WorkspacePollsResolvers from './workspaces/polls/resolvers';
import WorkspaceDutiesAttendanceSchema from './workspaces/duties-attendance/duties-attendance';
import WorkspaceDutiesAttendanceResolvers from './workspaces/duties-attendance/resolvers';
import WorkspaceMehfilDetailsSchema from './workspaces/mehfil-details/mehfil-details';
import WorkspaceMehfilDetailsResolvers from './workspaces/mehfil-details/resolvers';
import WorkspaceMehfilKarkunsSchema from './workspaces/mehfil-karkuns/mehfil-karkuns';
import WorkspaceMehfilKarkunsResolvers from './workspaces/mehfil-karkuns/resolvers';
import WorkspaceMehfilPermissionsSchema from './workspaces/mehfil-permissions/mehfil-permissions';
import WorkspaceMehfilPermissionsResolvers from './workspaces/mehfil-permissions/resolvers';
import WorkspaceProjectsSchema from './workspaces/projects/projects';
import WorkspaceProjectsResolvers from './workspaces/projects/resolvers';
import WorkspaceNightStayReportSchema from './workspaces/night-stay-report/night-stay-report';
import WorkspaceNightStayReportResolvers from './workspaces/night-stay-report/resolvers';
import WorkspaceMonitoringAlertsSchema from './workspaces/monitoring-alerts/monitoring-alerts';
import WorkspaceMonitoringAlertsResolvers from './workspaces/monitoring-alerts/resolvers';
import WorkspaceMonitoringProfilesSchema from './workspaces/monitoring-profiles/monitoring-profiles';
import WorkspaceMonitoringProfilesResolvers from './workspaces/monitoring-profiles/resolvers';

/**
 * Schema and Resolvers for the Outstation module
 */
import CitySchema from './outstation/city/city';
import CityResolvers from './outstation/city/resolvers';

import CityMehfilSchema from './outstation/city-mehfil/city-mehfil';
import CityMehfilResolvers from './outstation/city-mehfil/resolvers';

/**
 * Schema and Resolvers for the Inventory module
 */
import CommonSchema from './inventory/common/common';
import StoreKarkunSchema from './inventory/karkun/karkun';
import StoreKarkunResolvers from './inventory/karkun/resolvers';
import CommonResolvers from './inventory/common/resolvers';

import ItemCategorySchema from './inventory/item-category/item-category';
import ItemCategoryResolvers from './inventory/item-category/resolvers';

import LocationSchema from './inventory/location/location';
import LocationResolvers from './inventory/location/resolvers';

import VendorSchema from './inventory/vendor/vendor';
import VendorResolvers from './inventory/vendor/resolvers';

import PhysicalStoreSchema from './inventory/physical-store/physical-store';
import PhysicalStoreResolvers from './inventory/physical-store/resolvers';
import StoreUserGroupSchema from './inventory/store-user-group/store-user-group';
import StoreUserGroupResolvers from './inventory/store-user-group/resolvers';

/**
 * Reference data: cross-module reads of data owned by another module
 */
import ReferenceDutySchema from './reference-data/duty/duty';
import ReferenceDutyResolvers from './reference-data/duty/resolvers';

import ReferenceJobSchema from './reference-data/job/job';
import ReferenceJobResolvers from './reference-data/job/resolvers';

import ReferenceOrgLocationSchema from './reference-data/org-location/org-location';
import ReferenceOrgLocationResolvers from './reference-data/org-location/resolvers';

import ReferencePhysicalStoreSchema from './reference-data/physical-store/physical-store';
import ReferencePhysicalStoreResolvers from './reference-data/physical-store/resolvers';
import ReferenceStockItemSchema from './reference-data/stock-item/stock-item';
import ReferenceStockItemResolvers from './reference-data/stock-item/resolvers';

import StockItemSchema from './inventory/stock-item/stock-item';
import StockItemResolvers from './inventory/stock-item/resolvers';

import IssuanceFormSchema from './inventory/issuance-form/issuance-form';
import IssuanceFormResolvers from './inventory/issuance-form/resolvers';

import PurchaseFormSchema from './inventory/purchase-form/purchase-form';
import PurchaseFormResolvers from './inventory/purchase-form/resolvers';

import StockAdjustmentSchema from './inventory/stock-adjustment/stock-adjustment';
import StockAdjustmentResolvers from './inventory/stock-adjustment/resolvers';

const typeDefs = [
  Permission,
  CheckPermissionsDirective,
  CheckStoreAccessDirective,
  CheckCommitteeAccessDirective,
  CheckDutiesAttendanceAccessDirective,
  CheckMehfilDetailsAccessDirective,
  CheckMehfilKarkunsAccessDirective,
  CheckMehfilPermissionsAccessDirective,
  SuperAdminOnlyDirective,
  RootTypes,
  ExternalTypes,

  AttachmentSchema,
  AuditLogSchema,
  SecurityLogSchema,
  KarkunSchema,
  PersonSchema,
  UserSchema,
  TrustedDeviceSchema,
  UserGroupSchema,
  ScheduledJobSchema,
  JobDefinitionSchema,
  PeopleTagSchema,
  SystemSettingsSchema,
  SampleDataSchema,
  FreeFormDataSchema,
  OrgLocationSchema,
  MehfilTemplateSchema,
  DeletedPeopleSchema,
  UserKarkunSchema,
  DuplicatePeopleSchema,
  AdminSecurityLogSchema,

  SecurityAuditLogSchema,
  SecurityEventSchema,
  SecurityEventDutySchema,
  SecurityEventKarkunSchema,
  SecurityCardSchema,
  SecurityEventLangarDishSchema,
  SecurityEventLangarLocationSchema,
  SecurityBoothSchema,
  SecurityPermissionSchema,
  SecurityUserGroupSchema,
  SecurityVisitorSchema,
  SecurityVisitorStaySchema,
  SecurityVisitorCardSchema,
  SecurityVisitorReportSchema,
  SecurityServerChannelSchema,
  SecurityServerProfileSchema,
  SecurityServerAlertSchema,
  SecurityServerUsageSchema,
  SecurityIncidentSetupSchema,
  SecurityIncidentSchema,
  SecurityFileSchema,
  SecurityRestrictionSchema,
  SecurityLostFoundSchema,
  SecurityRiskSchema,
  SecurityInspectionSchema,
  SecurityDrillSchema,
  SecurityQmsDashboardSchema,
  SecurityEventIncidentReportSchema,

  CorrespondenceIssueCategorySchema,
  CorrespondenceQuestionnaireSchema,
  CorrespondenceLibraryResponseSchema,
  CorrespondencePersonSchema,
  CorrespondenceConversationSchema,
  CorrespondencePeghamTokenSchema,
  CorrespondenceAiSchema,
  SecurityAiSchema,
  CorrespondencePermissionSchema,
  CorrespondenceUserGroupSchema,

  HrKarkunsAuditLogSchema,
  HrEmployeesAuditLogSchema,
  DutyShiftSchema,
  DutySchema,
  DutyLocationSchema,
  TeamSchema,
  DutyPlanSchema,
  HrKarkunCompetenceSchema,
  HrKarkunTrainingSchema,
  HrKarkunFileSchema,
  HrKarkunDocumentsSchema,
  HrKarkunInductionSchema,
  HrKarkunNcrsSchema,
  HrKarkunAuditsSchema,
  HrKarkunQmsDashboardSchema,
  HrKarkunServiceRecordSchema,
  CommitteeSchema,
  JobSchema,
  EmployeeRosterSchema,
  EmploymentSchema,
  HrAiSchema,
  HrSopRulesSchema,
  HrKarkunAiSchema,
  HrKarkunSopRulesSchema,
  HrSelfServiceSchema,
  LeaveSchema,
  LoanSchema,
  BonusSchema,
  CompetenceSchema,
  TrainingSchema,
  HrFileSchema,
  HrDocumentsSchema,
  InductionSchema,
  AppraisalsSchema,
  NcrsSchema,
  DisciplinarySchema,
  HrAuditsSchema,
  QmsDashboardSchema,
  BenefitTypeSchema,
  HRKarkunSchema,
  HrEmployeeSchema,
  HrPermissionTypesSchema,
  HrKarkunsPermissionSchema,
  HrKarkunsUserGroupSchema,
  HrEmployeesPermissionSchema,
  HrEmployeesUserGroupSchema,
  SalarySchema,

  WorkspaceCommitteeSchema,
  WorkspaceDashboardSchema,
  WorkspaceDiscussionsSchema,
  WorkspaceNotificationsSchema,
  WorkspaceDocumentsSchema,
  WorkspaceMeetingsSchema,
  WorkspacePollsSchema,
  WorkspaceDutiesAttendanceSchema,
  WorkspaceMehfilDetailsSchema,
  WorkspaceMehfilKarkunsSchema,
  WorkspaceMehfilPermissionsSchema,
  WorkspaceProjectsSchema,
  WorkspaceNightStayReportSchema,
  WorkspaceMonitoringAlertsSchema,
  WorkspaceMonitoringProfilesSchema,

  CitySchema,
  CityMehfilSchema,

  CommonSchema,
  StoreKarkunSchema,
  ItemCategorySchema,
  LocationSchema,
  VendorSchema,
  PurchasingVendorSchema,
  PurchasingCatalogItemSchema,
  PurchasingRequisitionSchema,
  PurchasingProjectSchema,
  PurchasingQuoteSchema,
  PurchasingOrderSchema,
  PurchasingReceiptSchema,
  PurchasingInvoiceSchema,
  PurchasingPaymentSchema,
  PurchasingPettyCashExpenseHeadSchema,
  PurchasingPettyCashFundSchema,
  PurchasingPettyCashVoucherSchema,
  PurchasingPettyCashReplenishmentSchema,
  PurchasingReportSchema,
  PurchasingAuditLogSchema,
  PurchasingPermissionSchema,
  PurchasingKarkunSchema,
  PurchasingUserGroupSchema,
  MehfilCoordinationKarkunSchema,
  MehfilCoordinationLocationSchema,
  MehfilCoordinationPermissionSchema,
  MehfilCoordinationTeamMemberSchema,
  MehfilCoordinationUserGroupSchema,
  MehfilCoordinationVisitSchema,
  MehfilCoordinationVisitActionItemSchema,
  StoreRequisitionSchema,
  StoreOrderSchema,
  StoreReceiptSchema,
  PurchasingAttachmentSchema,
  PhysicalStoreSchema,
  StoreUserGroupSchema,
  ReferenceDutySchema,
  ReferenceJobSchema,
  ReferenceOrgLocationSchema,
  ReferencePhysicalStoreSchema,
  ReferenceStockItemSchema,
  StockItemSchema,
  IssuanceFormSchema,
  PurchaseFormSchema,
  StockAdjustmentSchema,
];

const resolvers = merge(
  ExternalTypeResolvers,

  AttachmentResolvers,
  AuditLogResolvers,
  SecurityLogResolvers,
  PersonResolvers,
  UserResolvers,
  TrustedDeviceResolvers,
  UserGroupResolvers,
  ScheduledJobResolvers,
  JobDefinitionResolvers,
  PeopleTagResolvers,
  SystemSettingsResolvers,
  SampleDataResolvers,
  FreeFormDataResolvers,
  OrgLocationResolvers,
  MehfilTemplateResolvers,
  DeletedPeopleResolvers,
  UserKarkunResolvers,
  DuplicatePeopleResolvers,
  AdminSecurityLogResolvers,

  SecurityAuditLogResolvers,
  SecurityEventResolvers,
  SecurityEventDutyResolvers,
  SecurityEventKarkunResolvers,
  SecurityCardResolvers,
  SecurityEventLangarDishResolvers,
  SecurityEventLangarLocationResolvers,
  SecurityBoothResolvers,
  SecurityPermissionResolvers,
  SecurityUserGroupResolvers,
  SecurityVisitorResolvers,
  SecurityVisitorStayResolvers,
  SecurityVisitorCardResolvers,
  SecurityVisitorReportResolvers,
  SecurityServerChannelResolvers,
  SecurityServerProfileResolvers,
  SecurityServerAlertResolvers,
  SecurityServerUsageResolvers,
  SecurityIncidentSetupResolvers,
  SecurityIncidentResolvers,
  SecurityFileResolvers,
  SecurityRestrictionResolvers,
  SecurityLostFoundResolvers,
  SecurityRiskResolvers,
  SecurityInspectionResolvers,
  SecurityDrillResolvers,
  SecurityQmsDashboardResolvers,
  SecurityEventIncidentReportResolvers,

  CorrespondenceIssueCategoryResolvers,
  CorrespondenceQuestionnaireResolvers,
  CorrespondenceLibraryResponseResolvers,
  CorrespondencePersonResolvers,
  CorrespondenceConversationResolvers,
  CorrespondencePeghamTokenResolvers,
  CorrespondenceAiResolvers,
  SecurityAiResolvers,
  CorrespondencePermissionResolvers,
  CorrespondenceUserGroupResolvers,

  HrKarkunsAuditLogResolvers,
  HrEmployeesAuditLogResolvers,
  DutyShiftResolvers,
  DutyResolvers,
  DutyLocationResolvers,
  TeamResolvers,
  DutyPlanResolvers,
  HrKarkunCompetenceResolvers,
  HrKarkunTrainingResolvers,
  HrKarkunFileResolvers,
  HrKarkunDocumentsResolvers,
  HrKarkunInductionResolvers,
  HrKarkunNcrsResolvers,
  HrKarkunAuditsResolvers,
  HrKarkunQmsDashboardResolvers,
  HrKarkunServiceRecordResolvers,
  CommitteeResolvers,
  JobResolvers,
  EmployeeRosterResolvers,
  EmploymentResolvers,
  HrAiResolvers,
  HrSopRulesResolvers,
  HrKarkunAiResolvers,
  HrKarkunSopRulesResolvers,
  HrSelfServiceResolvers,
  LeaveResolvers,
  LoanResolvers,
  BonusResolvers,
  CompetenceResolvers,
  TrainingResolvers,
  HrFileResolvers,
  HrDocumentsResolvers,
  InductionResolvers,
  AppraisalsResolvers,
  NcrsResolvers,
  DisciplinaryResolvers,
  HrAuditsResolvers,
  QmsDashboardResolvers,
  BenefitTypeResolvers,
  HRKarkunResolvers,
  HrEmployeeResolvers,
  HrKarkunsPermissionResolvers,
  HrKarkunsUserGroupResolvers,
  HrEmployeesPermissionResolvers,
  HrEmployeesUserGroupResolvers,
  SalaryResolvers,

  WorkspaceCommitteeResolvers,
  WorkspaceDashboardResolvers,
  WorkspaceDiscussionsResolvers,
  WorkspaceNotificationsResolvers,
  WorkspaceDocumentsResolvers,
  WorkspaceMeetingsResolvers,
  WorkspacePollsResolvers,
  WorkspaceDutiesAttendanceResolvers,
  WorkspaceMehfilDetailsResolvers,
  WorkspaceMehfilKarkunsResolvers,
  WorkspaceMehfilPermissionsResolvers,
  WorkspaceProjectsResolvers,
  WorkspaceNightStayReportResolvers,
  WorkspaceMonitoringAlertsResolvers,
  WorkspaceMonitoringProfilesResolvers,

  CityResolvers,
  CityMehfilResolvers,

  CommonResolvers,
  StoreKarkunResolvers,
  ItemCategoryResolvers,
  LocationResolvers,
  VendorResolvers,
  PurchasingVendorResolvers,
  PurchasingCatalogItemResolvers,
  PurchasingRequisitionResolvers,
  PurchasingProjectResolvers,
  PurchasingQuoteResolvers,
  PurchasingOrderResolvers,
  PurchasingReceiptResolvers,
  PurchasingInvoiceResolvers,
  PurchasingPaymentResolvers,
  PurchasingPettyCashExpenseHeadResolvers,
  PurchasingPettyCashFundResolvers,
  PurchasingPettyCashVoucherResolvers,
  PurchasingPettyCashReplenishmentResolvers,
  PurchasingReportResolvers,
  PurchasingAuditLogResolvers,
  PurchasingPermissionResolvers,
  PurchasingKarkunResolvers,
  PurchasingUserGroupResolvers,
  MehfilCoordinationKarkunResolvers,
  MehfilCoordinationLocationResolvers,
  MehfilCoordinationPermissionResolvers,
  MehfilCoordinationTeamMemberResolvers,
  MehfilCoordinationUserGroupResolvers,
  MehfilCoordinationVisitResolvers,
  MehfilCoordinationVisitActionItemResolvers,
  StoreRequisitionResolvers,
  StoreOrderResolvers,
  StoreReceiptResolvers,
  PurchasingAttachmentResolvers,
  PhysicalStoreResolvers,
  StoreUserGroupResolvers,
  ReferenceDutyResolvers,
  ReferenceJobResolvers,
  ReferenceOrgLocationResolvers,
  ReferencePhysicalStoreResolvers,
  ReferenceStockItemResolvers,
  StockItemResolvers,
  IssuanceFormResolvers,
  PurchaseFormResolvers,
  StockAdjustmentResolvers
);

export { typeDefs, resolvers };
