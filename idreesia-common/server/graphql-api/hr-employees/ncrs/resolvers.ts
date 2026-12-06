import { startOfDay } from 'date-fns';

import { Permissions } from 'meteor/idreesia-common/constants';
import { HrFileOwnerType } from 'meteor/idreesia-common/constants/hr/qms';
import {
  addNcrAction,
  cancelNcr,
  closeNcr,
  completeNcrAction,
  countOverdueActions,
  createNcr,
  getNcr,
  markNcrImplemented,
  planNcrActions,
  removeNcrAction,
  searchNcrs,
  startNcrInvestigation,
  updateNcr,
  updateNcrAction,
  verifyNcr,
  type NcrAccess,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/ncrs';
import { countHrFiles } from 'meteor/idreesia-common/server/business-logic/hr-employees/hr-files';
import { searchHrCurrentEmployees } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

/** Whether the user may see restricted NCRs. */
const accessOf = (user: Parameters<typeof hasOnePermission>[0]): NcrAccess => ({
  canSeeRestricted: hasOnePermission(user, [Permissions.HR_VIEW_RESTRICTED_CAPA]),
});

const resolvers: ResolverMap = {
  NcrType: {
    person: async (ncr, args, { loaders }) =>
      ncr.personId ? loaders.common.people.load(ncr.personId) : null,
    job: async (ncr, args, { loaders }) => (ncr.jobId ? loaders.hr.jobs.load(ncr.jobId) : null),
    overdueActionCount: async ncr => countOverdueActions(ncr),
    fileCount: async ncr => (await countHrFiles(HrFileOwnerType.NCR, [ncr._id])).get(ncr._id) ?? 0,
  },

  NcrActionType: {
    owner: async (action, args, { loaders }) =>
      action.ownerPersonId ? loaders.common.people.load(action.ownerPersonId) : null,
    isOverdue: async action => !action.completedOn && action.dueDate < startOfDay(new Date()),
  },

  Query: {
    pagedNcrs: async (obj, filter, { user }) => searchNcrs(filter, accessOf(user)),
    ncrById: async (obj, { _id }, { user }) => getNcr(_id, accessOf(user)),
    pagedNcrEmployees: async (obj, args) => searchHrCurrentEmployees(args),
  },

  Mutation: {
    createNcr: async (obj, values, { user }) => createNcr(values, accessOf(user), user),
    updateNcr: async (obj, { _id, version, ...values }, { user }) =>
      updateNcr(_id, version, values, accessOf(user), user),
    addNcrAction: async (obj, { ncrId, ...values }, { user }) =>
      addNcrAction(ncrId, values, accessOf(user), user),
    updateNcrAction: async (obj, { ncrId, actionId, ...values }, { user }) =>
      updateNcrAction(ncrId, actionId, values, accessOf(user), user),
    removeNcrAction: async (obj, { ncrId, actionId }, { user }) =>
      removeNcrAction(ncrId, actionId, accessOf(user), user),
    completeNcrAction: async (obj, { ncrId, actionId, completedOn, remarks }, { user }) =>
      completeNcrAction(ncrId, actionId, completedOn, remarks, accessOf(user), user),
    startNcrInvestigation: async (obj, { _id }, { user }) =>
      startNcrInvestigation(_id, accessOf(user), user),
    planNcrActions: async (obj, { _id }, { user }) => planNcrActions(_id, accessOf(user), user),
    markNcrImplemented: async (obj, { _id }, { user }) =>
      markNcrImplemented(_id, accessOf(user), user),
    verifyNcr: async (obj, { _id, effective, verifiedOn, remarks }, { user }) =>
      verifyNcr(_id, effective, verifiedOn, remarks, accessOf(user), user),
    closeNcr: async (obj, { _id }, { user }) => closeNcr(_id, accessOf(user), user),
    cancelNcr: async (obj, { _id, cancellationReason }, { user }) =>
      cancelNcr(_id, cancellationReason, accessOf(user), user),
  },
};

export default resolvers;
