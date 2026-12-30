import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Form, Input, Select } from 'antd';

import type {
  AdminStoresStockLevel,
  AdminStoresTransactionalOption,
} from 'meteor/idreesia-common/types/graphql';

import { ADD_STORES_BASE_DATA, ADD_STORES_TRANSACTIONAL_DATA, ADMIN_SAMPLE_DATA_STORES } from './gql';
import SampleDataPage from './sample-data-page';
import SampleDataSection from './sample-data-section';

const TRANSACTIONAL_OPTIONS = [
  { value: 'PURCHASE_FORMS', label: 'Purchase forms', hint: 'Every few days, for what is running low' },
  { value: 'ISSUANCE_FORMS', label: 'Issuance forms', hint: 'On most days, to the store locations' },
  { value: 'STOCK_ADJUSTMENTS', label: 'Stock adjustments', hint: 'Count corrections in and out' },
];

const STOCK_LEVELS = [
  { value: 'LOW', label: 'Low (half the usual)' },
  { value: 'NORMAL', label: 'Normal' },
  { value: 'HIGH', label: 'High (twice the usual)' },
];

const StoresSampleDataPage = () => {
  const [addBase] = useMutation(ADD_STORES_BASE_DATA, { refetchQueries: ['adminSampleDataStores'] });
  const [addTransactional] = useMutation(ADD_STORES_TRANSACTIONAL_DATA);
  const { data: storesData } = useQuery(ADMIN_SAMPLE_DATA_STORES);
  const stores = (storesData?.allAccessiblePhysicalStores ?? []).filter(Boolean) as Array<{ _id: string; name?: string | null }>;

  return (
    <SampleDataPage
      moduleName="Stores"
      intro="The forms name people from the karkuns, so generate HR - Karkuns base data first."
      base={allowed => (
        <SampleDataSection
          allowed={allowed}
          options={[]}
          initialValues={{ name: 'Sample Store', stockLevel: 'NORMAL' }}
          confirmTitle="Create a new sample store?"
          description="Every run creates a new store. Users and groups with access to other stores get the same access to it. Its stock items get a stock photo where one is available."
          extraFields={
            <>
              <Form.Item name="name" label="Name" extra="A number is added if the name is taken.">
                <Input maxLength={100} />
              </Form.Item>
              <Form.Item name="stockLevel" label="Starting stock">
                <Select options={STOCK_LEVELS} style={{ width: 240 }} />
              </Form.Item>
            </>
          }
          run={async values => {
            const { data } = await addBase({
              variables: {
                input: {
                  name: values.name as string,
                  stockLevel: values.stockLevel as AdminStoresStockLevel,
                },
              },
            });
            return data?.addAdminStoresBaseData;
          }}
        />
      )}
      transactional={allowed => (
        <SampleDataSection
          allowed={allowed}
          withRange
          options={TRANSACTIONAL_OPTIONS}
          confirmTitle="Generate Stores transactional data?"
          description="Forms for one store over the chosen dates. Stock levels move with the forms and never go below zero. Forms older than 10 days are approved."
          extraFields={
            <Form.Item name="physicalStoreId" label="Store" rules={[{ required: true, message: 'Choose a store.' }]}>
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Choose a store"
                options={stores.map(store => ({ value: store._id, label: store.name ?? store._id }))}
                style={{ width: 320 }}
              />
            </Form.Item>
          }
          run={async (values, range) => {
            const { data } = await addTransactional({
              variables: {
                input: {
                  ...range!,
                  physicalStoreId: values.physicalStoreId as string,
                  include: values.include as AdminStoresTransactionalOption[],
                },
              },
            });
            return data?.addAdminStoresTransactionalData;
          }}
        />
      )}
    />
  );
};

export default StoresSampleDataPage;
