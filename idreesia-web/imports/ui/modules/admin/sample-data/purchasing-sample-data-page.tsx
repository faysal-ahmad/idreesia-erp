import React from 'react';
import { useMutation } from '@apollo/client/react';

import type {
  AdminPurchasingBaseOption,
  AdminPurchasingTransactionalOption,
} from 'meteor/idreesia-common/types/graphql';

import { ADD_PURCHASING_BASE_DATA, ADD_PURCHASING_TRANSACTIONAL_DATA } from './gql';
import SampleDataPage from './sample-data-page';
import SampleDataSection from './sample-data-section';

const BASE_OPTIONS = [
  { value: 'VENDORS', label: 'Vendors', hint: 'Suppliers with contacts, bank details and payment terms' },
  { value: 'CATALOG', label: 'Catalog items', hint: 'Items with units, categories and default prices' },
  { value: 'PETTY_CASH', label: 'Petty cash', hint: 'Expense heads and funds with custodians' },
];

const TRANSACTIONAL_OPTIONS = [
  { value: 'REQUISITIONS', label: 'Requisitions to payments', hint: 'Requisitions, quotes, orders, receipts, invoices and payments in every status' },
  { value: 'STORE_REQUISITIONS', label: 'Store requisitions', hint: 'Requisitions and orders from stores, with receipts that add stock' },
  { value: 'PETTY_CASH', label: 'Petty cash', hint: 'Vouchers and replenishments in every status' },
];

const PurchasingSampleDataPage = () => {
  const [addBase] = useMutation(ADD_PURCHASING_BASE_DATA);
  const [addTransactional] = useMutation(ADD_PURCHASING_TRANSACTIONAL_DATA);

  return (
    <SampleDataPage
      moduleName="Purchasing"
      intro="Store requisitions need stores with stock items, so generate Stores base data first."
      base={allowed => (
        <SampleDataSection
          allowed={allowed}
          options={BASE_OPTIONS}
          confirmTitle="Generate Purchasing base data?"
          description="Base data is meant to be generated once. Anything that already exists by name is left as it is. New catalog items get a stock photo where one is available."
          run={async values => {
            const { data } = await addBase({
              variables: { input: { include: values.include as AdminPurchasingBaseOption[] } },
            });
            return data?.addAdminPurchasingBaseData;
          }}
        />
      )}
      transactional={allowed => (
        <SampleDataSection
          allowed={allowed}
          withRange
          options={TRANSACTIONAL_OPTIONS}
          confirmTitle="Generate Purchasing transactional data?"
          description="Documents for the base data's vendors, catalog items and funds over the chosen dates: one full set of scenarios for each 30 days. Numbers continue from the module's counters."
          run={async (values, range) => {
            const { data } = await addTransactional({
              variables: {
                input: { ...range!, include: values.include as AdminPurchasingTransactionalOption[] },
              },
            });
            return data?.addAdminPurchasingTransactionalData;
          }}
        />
      )}
    />
  );
};

export default PurchasingSampleDataPage;
