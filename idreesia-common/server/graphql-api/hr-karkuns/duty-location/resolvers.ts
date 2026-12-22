import {
  Duties,
  DutyLocations,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  createDutyLocation,
  getDutyLocationUses,
  removeDutyLocation,
  updateDutyLocation,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/duty-setup';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  DutyLocationType: {
    duty: async dutyLocationType =>
      Duties.findOneAsync(dutyLocationType.dutyId),
    canDelete: async dutyLocationType =>
      (await getDutyLocationUses(dutyLocationType._id)).length === 0,
  },

  Query: {
    allDutyLocations: async () =>
      DutyLocations.find({}, { sort: { dutyId: 1, name: 1 } }).fetchAsync(),
  },

  Mutation: {
    createDutyLocation: async (obj, input, { user }) => {
      const dutyLocationId = await createDutyLocation(input, user);
      return DutyLocations.findOneAsync(dutyLocationId);
    },

    updateDutyLocation: async (obj, { id, ...input }, { user }) => {
      await updateDutyLocation(id, input, user);
      return DutyLocations.findOneAsync(id);
    },

    removeDutyLocation: async (obj, { _id }) => removeDutyLocation(_id),
  },
};

export default resolvers;
