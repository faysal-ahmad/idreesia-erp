import { EntityType } from 'meteor/idreesia-common/constants/audit';
import { searchAuditLogs } from 'meteor/idreesia-common/server/business-logic/common';
import { HR_KARKUN_SELECTOR } from 'meteor/idreesia-common/server/business-logic/hr-common/hr-person-roles';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

// The audit entries of karkun management.
const ENTITY_TYPES = [
  EntityType.KARKUN,
  EntityType.HR_DUTY,
  EntityType.HR_KARKUN_COMPETENCY,
  EntityType.HR_KARKUN_COMPETENCE,
  EntityType.HR_KARKUN_TRAINING_COURSE,
  EntityType.HR_KARKUN_TRAINING_SESSION,
  EntityType.HR_KARKUN_FILE,
  EntityType.HR_KARKUN_DOCUMENT,
  EntityType.HR_KARKUN_DOCUMENT_REVISION,
  EntityType.HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT,
  EntityType.HR_KARKUN_INDUCTION_TEMPLATE,
  EntityType.HR_KARKUN_INDUCTION,
  EntityType.HR_KARKUN_NCR,
  EntityType.HR_KARKUN_AUDIT_CHECKLIST,
  EntityType.HR_KARKUN_AUDIT,
  EntityType.HR_KARKUN_SOP_RULE,
  EntityType.HR_KARKUN_SOP_FINDING,
];

const resolvers: ResolverMap = {
  Query: {
    pagedHrKarkunsAuditLogs: async (obj, { filter }) =>
      searchAuditLogs({
        ...filter,
        entityTypes: ENTITY_TYPES,
        // Plus the person entries (shared data changes) of the module's own people.
        personEntitySelector: HR_KARKUN_SELECTOR,
      }),
  },
};

export default resolvers;
