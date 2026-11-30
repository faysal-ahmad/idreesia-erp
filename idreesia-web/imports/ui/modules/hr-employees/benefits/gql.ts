import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';

import type {
  AllBenefitTypesQuery,
  AllBenefitTypesQueryVariables,
  CreateBenefitTypeMutation,
  CreateBenefitTypeMutationVariables,
  RemoveBenefitTypeMutation,
  RemoveBenefitTypeMutationVariables,
  UpdateBenefitTypeMutation,
  UpdateBenefitTypeMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const ALL_BENEFIT_TYPES: TypedDocumentNode<
  AllBenefitTypesQuery,
  AllBenefitTypesQueryVariables
> = gql`
  query allBenefitTypes {
    allBenefitTypes {
      _id
      name
      payment
      isActive
      usedCount
    }
  }
`;

export const CREATE_BENEFIT_TYPE: TypedDocumentNode<
  CreateBenefitTypeMutation,
  CreateBenefitTypeMutationVariables
> = gql`
  mutation createBenefitType($name: String!, $payment: String!, $isActive: Boolean!) {
    createBenefitType(name: $name, payment: $payment, isActive: $isActive) {
      _id
    }
  }
`;

export const UPDATE_BENEFIT_TYPE: TypedDocumentNode<
  UpdateBenefitTypeMutation,
  UpdateBenefitTypeMutationVariables
> = gql`
  mutation updateBenefitType(
    $_id: String!
    $name: String!
    $payment: String!
    $isActive: Boolean!
  ) {
    updateBenefitType(_id: $_id, name: $name, payment: $payment, isActive: $isActive) {
      _id
    }
  }
`;

export const REMOVE_BENEFIT_TYPE: TypedDocumentNode<
  RemoveBenefitTypeMutation,
  RemoveBenefitTypeMutationVariables
> = gql`
  mutation removeBenefitType($_id: String!) {
    removeBenefitType(_id: $_id)
  }
`;
