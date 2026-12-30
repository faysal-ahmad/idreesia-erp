import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddAdminHrEmployeesBaseDataMutation,
  AddAdminHrEmployeesBaseDataMutationVariables,
  AddAdminHrEmployeesTransactionalDataMutation,
  AddAdminHrEmployeesTransactionalDataMutationVariables,
  AddAdminHrKarkunsBaseDataMutation,
  AddAdminHrKarkunsBaseDataMutationVariables,
  AddAdminHrKarkunsTransactionalDataMutation,
  AddAdminHrKarkunsTransactionalDataMutationVariables,
  AddAdminPurchasingBaseDataMutation,
  AddAdminPurchasingBaseDataMutationVariables,
  AddAdminPurchasingTransactionalDataMutation,
  AddAdminPurchasingTransactionalDataMutationVariables,
  AddAdminStoresBaseDataMutation,
  AddAdminStoresBaseDataMutationVariables,
  AddAdminStoresTransactionalDataMutation,
  AddAdminStoresTransactionalDataMutationVariables,
  AdminSampleDataStatusQuery,
  AdminSampleDataStatusQueryVariables,
  AdminSampleDataStoresQuery,
  AdminSampleDataStoresQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const ADMIN_SAMPLE_DATA_STATUS: TypedDocumentNode<
  AdminSampleDataStatusQuery,
  AdminSampleDataStatusQueryVariables
> = gql`
  query adminSampleDataStatus {
    adminSampleDataStatus {
      environment
      allowed
    }
  }
`;

export const ADMIN_SAMPLE_DATA_STORES: TypedDocumentNode<
  AdminSampleDataStoresQuery,
  AdminSampleDataStoresQueryVariables
> = gql`
  query adminSampleDataStores {
    allAccessiblePhysicalStores {
      _id
      name
    }
  }
`;

const RESULT_FIELDS = gql`
  fragment AdminSampleDataResultFields on AdminSampleDataResult {
    summary {
      label
      count
    }
    messages
  }
`;

export const ADD_HR_KARKUNS_BASE_DATA: TypedDocumentNode<
  AddAdminHrKarkunsBaseDataMutation,
  AddAdminHrKarkunsBaseDataMutationVariables
> = gql`
  mutation addAdminHrKarkunsBaseData($input: AdminHrKarkunsBaseDataInput!) {
    addAdminHrKarkunsBaseData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_HR_KARKUNS_TRANSACTIONAL_DATA: TypedDocumentNode<
  AddAdminHrKarkunsTransactionalDataMutation,
  AddAdminHrKarkunsTransactionalDataMutationVariables
> = gql`
  mutation addAdminHrKarkunsTransactionalData($input: AdminHrKarkunsTransactionalDataInput!) {
    addAdminHrKarkunsTransactionalData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_HR_EMPLOYEES_BASE_DATA: TypedDocumentNode<
  AddAdminHrEmployeesBaseDataMutation,
  AddAdminHrEmployeesBaseDataMutationVariables
> = gql`
  mutation addAdminHrEmployeesBaseData($input: AdminHrEmployeesBaseDataInput!) {
    addAdminHrEmployeesBaseData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_HR_EMPLOYEES_TRANSACTIONAL_DATA: TypedDocumentNode<
  AddAdminHrEmployeesTransactionalDataMutation,
  AddAdminHrEmployeesTransactionalDataMutationVariables
> = gql`
  mutation addAdminHrEmployeesTransactionalData($input: AdminHrEmployeesTransactionalDataInput!) {
    addAdminHrEmployeesTransactionalData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_STORES_BASE_DATA: TypedDocumentNode<
  AddAdminStoresBaseDataMutation,
  AddAdminStoresBaseDataMutationVariables
> = gql`
  mutation addAdminStoresBaseData($input: AdminStoresBaseDataInput!) {
    addAdminStoresBaseData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_STORES_TRANSACTIONAL_DATA: TypedDocumentNode<
  AddAdminStoresTransactionalDataMutation,
  AddAdminStoresTransactionalDataMutationVariables
> = gql`
  mutation addAdminStoresTransactionalData($input: AdminStoresTransactionalDataInput!) {
    addAdminStoresTransactionalData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_PURCHASING_BASE_DATA: TypedDocumentNode<
  AddAdminPurchasingBaseDataMutation,
  AddAdminPurchasingBaseDataMutationVariables
> = gql`
  mutation addAdminPurchasingBaseData($input: AdminPurchasingBaseDataInput!) {
    addAdminPurchasingBaseData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;

export const ADD_PURCHASING_TRANSACTIONAL_DATA: TypedDocumentNode<
  AddAdminPurchasingTransactionalDataMutation,
  AddAdminPurchasingTransactionalDataMutationVariables
> = gql`
  mutation addAdminPurchasingTransactionalData($input: AdminPurchasingTransactionalDataInput!) {
    addAdminPurchasingTransactionalData(input: $input) {
      ...AdminSampleDataResultFields
    }
  }
  ${RESULT_FIELDS}
`;
