import { startOfDay } from 'date-fns';

import { Permissions } from 'meteor/idreesia-common/constants';
import { KarkunFileOwnerType } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  addKarkunNcrAction,
  cancelKarkunNcr,
  closeKarkunNcr,
  completeKarkunNcrAction,
  countKarkunOverdueActions,
  createKarkunNcr,
  getKarkunNcr,
  markKarkunNcrImplemented,
  planKarkunNcrActions,
  removeKarkunNcrAction,
  searchKarkunNcrs,
  startKarkunNcrInvestigation,
  updateKarkunNcr,
  updateKarkunNcrAction,
  verifyKarkunNcr,
  type KarkunNcrAccess,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-ncrs';
import { countKarkunFiles } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-files';
import { searchHrPickerKarkuns } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

/** Whether the user may see restricted karkun NCRs. */
const accessOf = (user: Parameters<typeof hasOnePermission>[0]): KarkunNcrAccess => ({
  canSeeRestricted: hasOnePermission(user, [Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA]),
});

const resolvers: ResolverMap = {
  HrKarkunNcrType: {
    duty: async (ncr, args, { loaders }) => (ncr.dutyId ? loaders.hr.duties.load(ncr.dutyId) : null),
    location: async (ncr, args, { loaders }) =>
      ncr.locationId ? loaders.hr.dutyLocations.load(ncr.locationId) : null,
    person: async (ncr, args, { loaders }) =>
      ncr.personId ? loaders.common.people.load(ncr.personId) : null,
    overdueActionCount: async ncr => countKarkunOverdueActions(ncr),
    fileCount: async ncr =>
      (await countKarkunFiles(KarkunFileOwnerType.NCR, [ncr._id])).get(ncr._id) ?? 0,
  },

  HrKarkunNcrActionType: {
    owner: async (action, args, { loaders }) =>
      action.ownerPersonId ? loaders.common.people.load(action.ownerPersonId) : null,
    isOverdue: async action => !action.completedOn && action.dueDate < startOfDay(new Date()),
  },

  Query: {
    pagedHrKarkunNcrs: async (obj, filter, { user }) => searchKarkunNcrs(filter, accessOf(user)),
    hrKarkunNcrById: async (obj, { _id }, { user }) => getKarkunNcr(_id, accessOf(user)),
    pagedHrKarkunNcrKarkuns: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createHrKarkunNcr: async (obj, values, { user }) => createKarkunNcr(values, accessOf(user), user),
    updateHrKarkunNcr: async (obj, { _id, version, ...values }, { user }) =>
      updateKarkunNcr(_id, version, values, accessOf(user), user),
    addHrKarkunNcrAction: async (obj, { ncrId, ...values }, { user }) =>
      addKarkunNcrAction(ncrId, values, accessOf(user), user),
    updateHrKarkunNcrAction: async (obj, { ncrId, actionId, ...values }, { user }) =>
      updateKarkunNcrAction(ncrId, actionId, values, accessOf(user), user),
    removeHrKarkunNcrAction: async (obj, { ncrId, actionId }, { user }) =>
      removeKarkunNcrAction(ncrId, actionId, accessOf(user), user),
    completeHrKarkunNcrAction: async (obj, { ncrId, actionId, completedOn, remarks }, { user }) =>
      completeKarkunNcrAction(ncrId, actionId, completedOn, remarks, accessOf(user), user),
    startHrKarkunNcrInvestigation: async (obj, { _id }, { user }) =>
      startKarkunNcrInvestigation(_id, accessOf(user), user),
    planHrKarkunNcrActions: async (obj, { _id }, { user }) =>
      planKarkunNcrActions(_id, accessOf(user), user),
    markHrKarkunNcrImplemented: async (obj, { _id }, { user }) =>
      markKarkunNcrImplemented(_id, accessOf(user), user),
    verifyHrKarkunNcr: async (obj, { _id, effective, verifiedOn, remarks }, { user }) =>
      verifyKarkunNcr(_id, effective, verifiedOn, remarks, accessOf(user), user),
    closeHrKarkunNcr: async (obj, { _id }, { user }) => closeKarkunNcr(_id, accessOf(user), user),
    cancelHrKarkunNcr: async (obj, { _id, cancellationReason }, { user }) =>
      cancelKarkunNcr(_id, cancellationReason, accessOf(user), user),
  },
};

export default resolvers;
