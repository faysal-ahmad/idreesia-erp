import { EntityType } from 'meteor/idreesia-common/constants/audit';
import { searchAuditLogs } from 'meteor/idreesia-common/server/business-logic/common';
import { HR_EMPLOYEE_SELECTOR } from 'meteor/idreesia-common/server/business-logic/hr-common/hr-person-roles';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

// The audit entries of employee management: changes to employees' employee
// data, employment history, leaves, loans, bonuses and quality records.
const ENTITY_TYPES = [
  EntityType.EMPLOYEE,
  EntityType.HR_EMPLOYMENT_EVENT,
  EntityType.HR_LEAVE_TYPE,
  EntityType.HR_LEAVE_REQUEST,
  EntityType.HR_LEAVE_ADJUSTMENT,
  EntityType.HR_LOAN,
  EntityType.HR_LOAN_WRITE_OFF,
  EntityType.HR_BONUS_TYPE,
  EntityType.HR_BONUS_RUN,
  EntityType.HR_BENEFIT_TYPE,
  EntityType.HR_JOB,
  EntityType.HR_COMPETENCY,
  EntityType.HR_EMPLOYEE_COMPETENCE,
  EntityType.HR_TRAINING_COURSE,
  EntityType.HR_TRAINING_SESSION,
  EntityType.HR_FILE,
  EntityType.HR_DOCUMENT,
  EntityType.HR_DOCUMENT_REVISION,
  EntityType.HR_DOCUMENT_ACKNOWLEDGEMENT,
  EntityType.HR_INDUCTION_TEMPLATE,
  EntityType.HR_INDUCTION,
  EntityType.HR_APPRAISAL_TEMPLATE,
  EntityType.HR_APPRAISAL,
  EntityType.HR_NCR,
  EntityType.HR_AUDIT_CHECKLIST,
  EntityType.HR_AUDIT,
  EntityType.HR_SOP_RULE,
  EntityType.HR_SOP_FINDING,
];

const resolvers: ResolverMap = {
  Query: {
    pagedHrEmployeesAuditLogs: async (obj, { filter }) =>
      searchAuditLogs({
        ...filter,
        entityTypes: ENTITY_TYPES,
        // Plus the person entries (shared data changes) of the module's own people.
        personEntitySelector: HR_EMPLOYEE_SELECTOR,
      }),
  },
};

export default resolvers;
