import { BenefitTypes } from 'meteor/idreesia-common/server/collections/hr';
import {
  countBenefitTypeUses,
  createBenefitType,
  removeBenefitType,
  updateBenefitType,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/benefit-types';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  BenefitTypeType: {
    usedCount: async benefitType => countBenefitTypeUses(benefitType._id),
  },

  Query: {
    allBenefitTypes: async () => BenefitTypes.find({}, { sort: { name: 1 } }).fetchAsync(),
  },

  Mutation: {
    createBenefitType: async (obj, values, { user }) => createBenefitType(values, user),
    updateBenefitType: async (obj, { _id, ...values }, { user }) =>
      updateBenefitType(_id, values, user),
    removeBenefitType: async (obj, { _id }, { user }) => removeBenefitType(_id, user),
  },
};

export default resolvers;
