import {
  addHrEmployeesBaseData,
  addHrEmployeesTransactionalData,
  addHrKarkunsBaseData,
  addHrKarkunsTransactionalData,
  addPurchasingBaseData,
  addPurchasingTransactionalData,
  addStoresBaseData,
  addStoresTransactionalData,
  getSampleDataStatus,
  type HrEmployeesBaseInput,
  type HrEmployeesTransactionalOption,
  type HrKarkunsBaseInput,
  type HrKarkunsTransactionalOption,
  type PurchasingBaseOption,
  type PurchasingTransactionalOption,
  type StoresBaseInput,
  type StoresTransactionalInput,
  type TransactionalRangeInput,
  type BaseInput,
} from 'meteor/idreesia-common/server/business-logic/admin/sample-data';

interface ResolverContext {
  user: { _id: string };
}

type Args<T> = { input: T };

export default {
  Query: {
    adminSampleDataStatus: () => getSampleDataStatus(),
  },

  Mutation: {
    addAdminHrKarkunsBaseData: (_obj: unknown, { input }: Args<HrKarkunsBaseInput>, { user }: ResolverContext) =>
      addHrKarkunsBaseData(input, user),
    addAdminHrKarkunsTransactionalData: (
      _obj: unknown,
      { input }: Args<TransactionalRangeInput<HrKarkunsTransactionalOption>>,
      { user }: ResolverContext
    ) => addHrKarkunsTransactionalData(input, user),
    addAdminHrEmployeesBaseData: (_obj: unknown, { input }: Args<HrEmployeesBaseInput>, { user }: ResolverContext) =>
      addHrEmployeesBaseData(input, user),
    addAdminHrEmployeesTransactionalData: (
      _obj: unknown,
      { input }: Args<TransactionalRangeInput<HrEmployeesTransactionalOption>>,
      { user }: ResolverContext
    ) => addHrEmployeesTransactionalData(input, user),
    addAdminStoresBaseData: (_obj: unknown, { input }: Args<StoresBaseInput>, { user }: ResolverContext) =>
      addStoresBaseData(input, user),
    addAdminStoresTransactionalData: (_obj: unknown, { input }: Args<StoresTransactionalInput>, { user }: ResolverContext) =>
      addStoresTransactionalData(input, user),
    addAdminPurchasingBaseData: (_obj: unknown, { input }: Args<BaseInput<PurchasingBaseOption>>, { user }: ResolverContext) =>
      addPurchasingBaseData(input, user),
    addAdminPurchasingTransactionalData: (
      _obj: unknown,
      { input }: Args<TransactionalRangeInput<PurchasingTransactionalOption>>,
      { user }: ResolverContext
    ) => addPurchasingTransactionalData(input, user),
  },
};
