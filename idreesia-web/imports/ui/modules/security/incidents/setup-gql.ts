import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllSecurityAreasQuery,
  AllSecurityAreasQueryVariables,
  AllSecurityIncidentCategoriesQuery,
  AllSecurityIncidentCategoriesQueryVariables,
  CreateSecurityAreaMutation,
  CreateSecurityAreaMutationVariables,
  CreateSecurityIncidentCategoryMutation,
  CreateSecurityIncidentCategoryMutationVariables,
  RemoveSecurityAreaMutation,
  RemoveSecurityAreaMutationVariables,
  RemoveSecurityIncidentCategoryMutation,
  RemoveSecurityIncidentCategoryMutationVariables,
  UpdateSecurityAreaMutation,
  UpdateSecurityAreaMutationVariables,
  UpdateSecurityIncidentCategoryMutation,
  UpdateSecurityIncidentCategoryMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const ALL_SECURITY_INCIDENT_CATEGORIES: TypedDocumentNode<
  AllSecurityIncidentCategoriesQuery,
  AllSecurityIncidentCategoriesQueryVariables
> = gql`
  query allSecurityIncidentCategories {
    allSecurityIncidentCategories {
      _id
      name
      description
      defaultSeverity
      systemKey
      isActive
      usedCount
    }
  }
`;

export const CREATE_SECURITY_INCIDENT_CATEGORY: TypedDocumentNode<
  CreateSecurityIncidentCategoryMutation,
  CreateSecurityIncidentCategoryMutationVariables
> = gql`
  mutation createSecurityIncidentCategory(
    $name: String!
    $description: String
    $defaultSeverity: String!
    $isActive: Boolean!
  ) {
    createSecurityIncidentCategory(
      name: $name
      description: $description
      defaultSeverity: $defaultSeverity
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const UPDATE_SECURITY_INCIDENT_CATEGORY: TypedDocumentNode<
  UpdateSecurityIncidentCategoryMutation,
  UpdateSecurityIncidentCategoryMutationVariables
> = gql`
  mutation updateSecurityIncidentCategory(
    $_id: String!
    $name: String!
    $description: String
    $defaultSeverity: String!
    $isActive: Boolean!
  ) {
    updateSecurityIncidentCategory(
      _id: $_id
      name: $name
      description: $description
      defaultSeverity: $defaultSeverity
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const REMOVE_SECURITY_INCIDENT_CATEGORY: TypedDocumentNode<
  RemoveSecurityIncidentCategoryMutation,
  RemoveSecurityIncidentCategoryMutationVariables
> = gql`
  mutation removeSecurityIncidentCategory($_id: String!) {
    removeSecurityIncidentCategory(_id: $_id)
  }
`;

export const ALL_SECURITY_AREAS: TypedDocumentNode<
  AllSecurityAreasQuery,
  AllSecurityAreasQueryVariables
> = gql`
  query allSecurityAreas {
    allSecurityAreas {
      _id
      name
      description
      isActive
      usedCount
    }
  }
`;

export const CREATE_SECURITY_AREA: TypedDocumentNode<
  CreateSecurityAreaMutation,
  CreateSecurityAreaMutationVariables
> = gql`
  mutation createSecurityArea($name: String!, $description: String, $isActive: Boolean!) {
    createSecurityArea(name: $name, description: $description, isActive: $isActive) {
      _id
    }
  }
`;

export const UPDATE_SECURITY_AREA: TypedDocumentNode<
  UpdateSecurityAreaMutation,
  UpdateSecurityAreaMutationVariables
> = gql`
  mutation updateSecurityArea(
    $_id: String!
    $name: String!
    $description: String
    $isActive: Boolean!
  ) {
    updateSecurityArea(_id: $_id, name: $name, description: $description, isActive: $isActive) {
      _id
    }
  }
`;

export const REMOVE_SECURITY_AREA: TypedDocumentNode<
  RemoveSecurityAreaMutation,
  RemoveSecurityAreaMutationVariables
> = gql`
  mutation removeSecurityArea($_id: String!) {
    removeSecurityArea(_id: $_id)
  }
`;
