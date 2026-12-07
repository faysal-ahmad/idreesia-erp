import { People } from 'meteor/idreesia-common/server/collections/common';
import { searchPeople } from 'meteor/idreesia-common/server/business-logic/common';
import { findMultanCityLocation } from 'meteor/idreesia-common/server/business-logic/common/people/picker-people';

import { promoteToKarkun } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/promote-karkun';
import {
  createHrKarkun,
  deleteHrKarkun,
  updateHrKarkun,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/hr-karkun-mutations';
import {
  HR_KARKUN_SELECTOR,
  addHrPersonAttachment,
  removeHrPersonAttachment,
  setHrPersonImage,
} from 'meteor/idreesia-common/server/business-logic/hr-common/hr-people';
import {
  searchHrKarkunCandidatePeople,
  searchHrPickerKarkuns,
} from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

// Karkuns of this module, leaving out deleted ones (as its list and every
// change to a karkun do).
const CURRENT_HR_KARKUN_SELECTOR = {
  ...HR_KARKUN_SELECTOR,
  deletedAt: { $exists: false },
};

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  Query: {
    hrKarkunById: async (obj, { _id }) =>
      People.findOneAsync({ _id: { $eq: _id }, ...CURRENT_HR_KARKUN_SELECTOR }),

    hrKarkunsById: async (obj, { _ids }) => {
      const idsArray = _ids.split(',');
      return People.find({
        _id: { $in: idsArray },
        ...CURRENT_HR_KARKUN_SELECTOR,
      }).fetchAsync();
    },

    pagedHrPickerKarkuns: async (obj, args) => searchHrPickerKarkuns(args),

    pagedHrKarkunCandidatePeople: async (obj, args) =>
      searchHrKarkunCandidatePeople(args),

    pagedHrKarkuns: async (obj, { filter }) => {
      const multanCity = await findMultanCityLocation();

      if (!multanCity) {
        return {
          data: [],
          totalResults: 0,
        };
      }

      // Karkuns only, whatever the caller asks for.
      return searchPeople(
        {
          ...filter,
          cityLocationId: multanCity._id,
        },
        { includeKarkuns: true }
      ).then(result => {
        const pagedResult = result as {
          data: unknown[];
          totalResults: number;
        };
        return {
          data: pagedResult.data,
          totalResults: pagedResult.totalResults,
        };
      });
    },
  },

  Mutation: {
    createHrKarkun: async (obj, values, { user }) => createHrKarkun(values, user),

    promoteHrKarkun: async (
      obj,
      { _id, cityLocationId, mehfilLocationId },
      { user }
    ) => promoteToKarkun(_id, { cityLocationId, mehfilLocationId }, user),

    updateHrKarkun: async (obj, values, { user }) => updateHrKarkun(values, user),

    deleteHrKarkun: async (obj, { _id }, { user }) => deleteHrKarkun(_id, user),

    setHrKarkunProfileImage: async (obj, { _id, imageData }, { user }) =>
      setHrPersonImage('karkun', _id, imageData, user),

    addHrKarkunAttachment: async (obj, { _id, attachmentId }, { user }) =>
      addHrPersonAttachment('karkun', { _id, attachmentId }, user),

    removeHrKarkunAttachment: async (obj, { _id, attachmentId }, { user }) =>
      removeHrPersonAttachment('karkun', { _id, attachmentId }, user),
  },
};

export default resolvers;
