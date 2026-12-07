import {
  Duties,
  DutyShifts,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  createDutyShift,
  getDutyShiftUses,
  removeDutyShift,
  updateDutyShift,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/duty-setup';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  DutyShiftType: {
    duty: async dutyShiftType => Duties.findOneAsync(dutyShiftType.dutyId),
    canDelete: async dutyShiftType =>
      (await getDutyShiftUses(dutyShiftType._id)).length === 0,
  },

  Query: {
    allDutyShifts: async () =>
      DutyShifts.find({}, { sort: { dutyId: 1 } }).fetchAsync(),
  },

  Mutation: {
    createDutyShift: async (
      obj,
      { name, urduName, dutyId, startTime, endTime },
      { user }
    ) => {
      const dutyShiftId = await createDutyShift(
        { name, urduName, dutyId, startTime, endTime },
        user
      );
      return DutyShifts.findOneAsync(dutyShiftId);
    },

    updateDutyShift: async (
      obj,
      { _id, name, urduName, dutyId, startTime, endTime },
      { user }
    ) => {
      await updateDutyShift(_id, { name, urduName, dutyId, startTime, endTime }, user);
      return DutyShifts.findOneAsync(_id);
    },

    removeDutyShift: async (obj, { _id }) => removeDutyShift(_id),
  },
};

export default resolvers;
