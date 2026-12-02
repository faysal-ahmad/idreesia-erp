import { Duties, DutyLocations, DutyShifts, Teams } from 'meteor/idreesia-common/server/collections/hr';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  DutyType: {
    shifts: async dutyType =>
      DutyShifts.find({
        dutyId: { $eq: dutyType._id },
      }).fetchAsync(),
    locations: async dutyType =>
      DutyLocations.find(
        { dutyId: { $eq: dutyType._id } },
        { sort: { name: 1 } }
      ).fetchAsync(),
    canDelete: async dutyType => {
      const shiftCount = await DutyShifts.find({
        dutyId: { $eq: dutyType._id },
      }).countAsync();
      if (shiftCount > 0) return false;

      const locationCount = await DutyLocations.find({
        dutyId: { $eq: dutyType._id },
      }).countAsync();
      if (locationCount > 0) return false;

      const teamCount = await Teams.find({
        dutyId: { $eq: dutyType._id },
      }).countAsync();
      if (teamCount > 0) return false;

      return true;
    },
  },

  Query: {
    allMSDuties: async () =>
      Duties.find(
        { isMehfilDuty: { $eq: false } },
        { sort: { name: 1 } }
      ).fetchAsync(),
  },

  Mutation: {
    createDuty: async (
      obj,
      { name, urduName, isMehfilDuty, description },
      { user }
    ) => {
      const date = new Date();
      const dutyId = await Duties.insertAsync({
        name,
        ...(urduName ? { urduName } : {}),
        isMehfilDuty,
        description,
        createdAt: date,
        createdBy: user._id,
        updatedAt: date,
        updatedBy: user._id,
      });

      return Duties.findOneAsync(dutyId);
    },

    updateDuty: async (obj, { id, name, urduName, description }, { user }) => {
      await Duties.updateAsync(id, {
        $set: {
          name,
          description,
          updatedAt: new Date(),
          updatedBy: user._id,
          ...(urduName ? { urduName } : {}),
        },
        // Mehfil duty screens don't send urduName; leave it untouched then.
        ...(urduName === undefined || urduName ? {} : { $unset: { urduName: '' } }),
      });

      return Duties.findOneAsync(id);
    },

    removeDuty: async (obj, { _id }) => Duties.removeAsync(_id),
  },
};

export default resolvers;
