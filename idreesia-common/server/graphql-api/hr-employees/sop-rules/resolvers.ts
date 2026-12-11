import { Permissions } from 'meteor/idreesia-common/constants';
import {
  approveSopRule,
  checkSopRules,
  createSopRules,
  deleteSopRule,
  dismissSopFinding,
  extractSopRules,
  getSopRule,
  listSopRules,
  markSopRuleReviewed,
  raiseNcrFromSopFinding,
  reopenSopFinding,
  restoreSopRule,
  retireSopRule,
  searchSopFindings,
  testSopRule,
  updateSopRule,
} from 'meteor/idreesia-common/server/business-logic/hr-employees-ai';
import { getNcr, type NcrAccess } from 'meteor/idreesia-common/server/business-logic/hr-employees/ncrs';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const accessOf = (user: Parameters<typeof hasOnePermission>[0]): NcrAccess => ({
  canSeeRestricted: hasOnePermission(user, [Permissions.HR_VIEW_RESTRICTED_CAPA]),
});

const resolvers: ResolverMap = {
  HrSopRuleType: {
    document: async (rule, args, { loaders }) => loaders.hr.hrDocuments.load(rule.documentId),
    needsReview: async (rule, args, { loaders }) => {
      const document = await loaders.hr.hrDocuments.load(rule.documentId);
      return !!document?.currentRevisionId && document.currentRevisionId !== rule.revisionId;
    },
  },

  HrSopFindingType: {
    document: async (finding, args, { loaders }) => loaders.hr.hrDocuments.load(finding.documentId),
    ncr: async (finding, args, { user }) => (finding.ncrId ? getNcr(finding.ncrId, accessOf(user)) : null),
  },

  Query: {
    hrSopRules: async (obj, { documentId, status }) => listSopRules({ documentId, status }),
    hrSopRuleById: async (obj, { _id }) => getSopRule(_id),
    pagedHrSopFindings: async (obj, filter) => searchSopFindings(filter),
  },

  Mutation: {
    extractHrSopRules: async (obj, { documentId }, { user }) => extractSopRules(documentId, user),
    createHrSopRules: async (obj, { documentId, rules, fromAi }, { user }) =>
      createSopRules(documentId, rules, !!fromAi, user),
    updateHrSopRule: async (obj, { _id, version, values }, { user }) =>
      updateSopRule(_id, version, values, user),
    testHrSopRule: async (obj, { documentId, values }, { user }) => testSopRule(documentId, values, user),
    approveHrSopRule: async (obj, { _id, version }, { user }) => approveSopRule(_id, version, user),
    retireHrSopRule: async (obj, { _id, version }, { user }) => retireSopRule(_id, version, user),
    restoreHrSopRule: async (obj, { _id, version }, { user }) => restoreSopRule(_id, version, user),
    deleteHrSopRule: async (obj, { _id }, { user }) => deleteSopRule(_id, user),
    markHrSopRuleReviewed: async (obj, { _id, version }, { user }) =>
      markSopRuleReviewed(_id, version, user),
    checkHrSopRules: async (obj, { ruleId }, { user }) => checkSopRules(user, ruleId),
    dismissHrSopFinding: async (obj, { _id, reason }, { user }) => dismissSopFinding(_id, reason, user),
    reopenHrSopFinding: async (obj, { _id }, { user }) => reopenSopFinding(_id, user),
    raiseNcrFromSopFinding: async (obj, { _id, severity, description }, { user }) =>
      raiseNcrFromSopFinding(_id, { severity, description }, accessOf(user), user),
  },
};

export default resolvers;
