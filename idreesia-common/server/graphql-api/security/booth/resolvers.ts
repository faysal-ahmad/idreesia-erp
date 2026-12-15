import type { SecurityBoothTypeValue } from 'meteor/idreesia-common/constants/security';
import { SecurityBooths } from 'meteor/idreesia-common/server/collections/security';
import {
  createSecurityBooth,
  removeSecurityBooth,
  updateSecurityBooth,
} from 'meteor/idreesia-common/server/business-logic/security/booths';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  Query: {
    allSecurityBooths: async () =>
      SecurityBooths.find({}, { sort: { name: 1 } }).fetchAsync(),
    securityBoothById: async (obj, { _id }) => SecurityBooths.findOneAsync(_id),
  },

  Mutation: {
    createSecurityBooth: async (
      obj,
      {
        name,
        code,
        boothType,
      }: { name: string; code: string; boothType: SecurityBoothTypeValue },
      { user }
    ) => createSecurityBooth({ name, code, boothType }, user),

    updateSecurityBooth: async (obj, { _id, name, code }, { user }) =>
      updateSecurityBooth(_id, { name, code }, user),

    removeSecurityBooth: async (obj, { _id }) => removeSecurityBooth(_id),
  },
};

export default resolvers;
