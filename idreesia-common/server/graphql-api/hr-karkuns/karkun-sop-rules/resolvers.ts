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
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns-ai';
import {
  getKarkunNcr,
  type KarkunNcrAccess,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-ncrs';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const accessOf = (user: Parameters<typeof hasOnePermission>[0]): KarkunNcrAccess => ({
  canSeeRestricted: hasOnePermission(user, [Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA]),
});

const resolvers: ResolverMap = {
  HrKarkunSopRuleType: {
    document: async (rule, args, { loaders }) => loaders.hr.karkunDocuments.load(rule.documentId),
    needsReview: async (rule, args, { loaders }) => {
      const document = await loaders.hr.karkunDocuments.load(rule.documentId);
      return !!document?.currentRevisionId && document.currentRevisionId !== rule.revisionId;
    },
  },

  HrKarkunSopFindingType: {
    document: async (finding, args, { loaders }) => loaders.hr.karkunDocuments.load(finding.documentId),
    ncr: async (finding, args, { user }) => (finding.ncrId ? getKarkunNcr(finding.ncrId, accessOf(user)) : null),
  },

  Query: {
    hrKarkunSopRules: async (obj, { documentId, status }) => listSopRules({ documentId, status }),
    hrKarkunSopRuleById: async (obj, { _id }) => getSopRule(_id),
    pagedHrKarkunSopFindings: async (obj, filter) => searchSopFindings(filter),
  },

  Mutation: {
    extractHrKarkunSopRules: async (obj, { documentId }, { user }) => extractSopRules(documentId, user),
    createHrKarkunSopRules: async (obj, { documentId, rules, fromAi }, { user }) =>
      createSopRules(documentId, rules, !!fromAi, user),
    updateHrKarkunSopRule: async (obj, { _id, version, values }, { user }) =>
      updateSopRule(_id, version, values, user),
    testHrKarkunSopRule: async (obj, { documentId, values }, { user }) => testSopRule(documentId, values, user),
    approveHrKarkunSopRule: async (obj, { _id, version }, { user }) => approveSopRule(_id, version, user),
    retireHrKarkunSopRule: async (obj, { _id, version }, { user }) => retireSopRule(_id, version, user),
    restoreHrKarkunSopRule: async (obj, { _id, version }, { user }) => restoreSopRule(_id, version, user),
    deleteHrKarkunSopRule: async (obj, { _id }, { user }) => deleteSopRule(_id, user),
    markHrKarkunSopRuleReviewed: async (obj, { _id, version }, { user }) =>
      markSopRuleReviewed(_id, version, user),
    checkHrKarkunSopRules: async (obj, { ruleId }, { user }) => checkSopRules(user, ruleId),
    dismissHrKarkunSopFinding: async (obj, { _id, reason }, { user }) => dismissSopFinding(_id, reason, user),
    reopenHrKarkunSopFinding: async (obj, { _id }, { user }) => reopenSopFinding(_id, user),
    raiseKarkunNcrFromSopFinding: async (obj, { _id, severity, description }, { user }) =>
      raiseNcrFromSopFinding(_id, { severity, description }, accessOf(user), user),
  },
};

export default resolvers;
