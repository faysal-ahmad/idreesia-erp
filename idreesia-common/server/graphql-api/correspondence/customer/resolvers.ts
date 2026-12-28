import {
  createCustomer,
  findCustomers,
  updateCustomer,
  type CustomerNumbers,
  type CustomerValues,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

export default {
  Query: {
    correspondenceCustomerLookup: async (
      _obj: unknown,
      numbers: CustomerNumbers
    ) => findCustomers(numbers),
  },

  Mutation: {
    createCorrespondenceCustomer: async (
      _obj: unknown,
      values: CustomerValues,
      { user }: ResolverContext
    ) => createCustomer(values, user),
    updateCorrespondenceCustomer: async (
      _obj: unknown,
      args: CustomerValues & { _id: string },
      { user }: ResolverContext
    ) => updateCustomer(args, user),
  },
};
