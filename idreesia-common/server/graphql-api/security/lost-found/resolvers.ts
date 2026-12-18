import { SecurityFileOwnerType } from 'meteor/idreesia-common/constants/security';
import {
  createSecurityLostFoundItem,
  disposeSecurityLostFoundItem,
  getSecurityLostFoundItem,
  matchSecurityLostFoundItems,
  returnSecurityLostFoundItem,
  searchSecurityLostFoundItems,
  searchSecurityLostFoundMatchCandidates,
  unmatchSecurityLostFoundItem,
  updateSecurityLostFoundItem,
} from 'meteor/idreesia-common/server/business-logic/security/lost-found';
import { countSecurityFiles } from 'meteor/idreesia-common/server/business-logic/security/security-files';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityLostFoundItemType: {
    event: async (item, args, { loaders }) =>
      item.eventId ? loaders.security.events.load(item.eventId) : null,
    area: async (item, args, { loaders }) =>
      item.areaId ? loaders.security.areas.load(item.areaId) : null,
    matchedItem: async item =>
      item.matchedItemId ? getSecurityLostFoundItem(item.matchedItemId) : null,
    fileCount: async item =>
      (await countSecurityFiles(SecurityFileOwnerType.LOST_FOUND_ITEM, [item._id])).get(
        item._id
      ) ?? 0,
  },

  Query: {
    pagedSecurityLostFoundItems: async (obj, filter) => searchSecurityLostFoundItems(filter),
    securityLostFoundItemById: async (obj, { _id }) => getSecurityLostFoundItem(_id),
    securityLostFoundMatchCandidates: async (obj, { _id, text }) =>
      searchSecurityLostFoundMatchCandidates(_id, text),
  },

  Mutation: {
    createSecurityLostFoundItem: async (obj, { kind, ...values }, { user }) =>
      createSecurityLostFoundItem(kind, values, user),
    updateSecurityLostFoundItem: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityLostFoundItem(_id, version, values, user),
    matchSecurityLostFoundItems: async (obj, { _id, otherId }, { user }) =>
      matchSecurityLostFoundItems(_id, otherId, user),
    unmatchSecurityLostFoundItem: async (obj, { _id }, { user }) =>
      unmatchSecurityLostFoundItem(_id, user),
    returnSecurityLostFoundItem: async (obj, { _id, ...values }, { user }) =>
      returnSecurityLostFoundItem(_id, values, user),
    disposeSecurityLostFoundItem: async (obj, { _id, note }, { user }) =>
      disposeSecurityLostFoundItem(_id, note, user),
  },
};

export default resolvers;
