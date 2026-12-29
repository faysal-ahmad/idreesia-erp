import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateCorrespondenceIssueCategoryMutation,
  CreateCorrespondenceIssueCategoryMutationVariables,
  ManagedCorrespondenceIssueCategoriesQuery,
  ManagedCorrespondenceIssueCategoriesQueryVariables,
  RemoveCorrespondenceIssueCategoryMutation,
  RemoveCorrespondenceIssueCategoryMutationVariables,
  UpdateCorrespondenceIssueCategoryMutation,
  UpdateCorrespondenceIssueCategoryMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES: TypedDocumentNode<
  ManagedCorrespondenceIssueCategoriesQuery,
  ManagedCorrespondenceIssueCategoriesQueryVariables
> = gql`
  query managedCorrespondenceIssueCategories {
    managedCorrespondenceIssueCategories {
      _id
      name
      description
      isActive
      questionnaires {
        _id
        name
        isActive
      }
      ownIssueProfileId
      personWithIssueProfileId
      personReportingProfileId
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const CREATE_CORRESPONDENCE_ISSUE_CATEGORY: TypedDocumentNode<
  CreateCorrespondenceIssueCategoryMutation,
  CreateCorrespondenceIssueCategoryMutationVariables
> = gql`
  mutation createCorrespondenceIssueCategory(
    $name: String!
    $description: String
    $isActive: Boolean!
    $questionnaireIds: [String!]
    $ownIssueProfileId: String
    $personWithIssueProfileId: String
    $personReportingProfileId: String
  ) {
    createCorrespondenceIssueCategory(
      name: $name
      description: $description
      isActive: $isActive
      questionnaireIds: $questionnaireIds
      ownIssueProfileId: $ownIssueProfileId
      personWithIssueProfileId: $personWithIssueProfileId
      personReportingProfileId: $personReportingProfileId
    ) {
      _id
    }
  }
`;

export const UPDATE_CORRESPONDENCE_ISSUE_CATEGORY: TypedDocumentNode<
  UpdateCorrespondenceIssueCategoryMutation,
  UpdateCorrespondenceIssueCategoryMutationVariables
> = gql`
  mutation updateCorrespondenceIssueCategory(
    $_id: String!
    $name: String!
    $description: String
    $isActive: Boolean!
    $questionnaireIds: [String!]
    $ownIssueProfileId: String
    $personWithIssueProfileId: String
    $personReportingProfileId: String
  ) {
    updateCorrespondenceIssueCategory(
      _id: $_id
      name: $name
      description: $description
      isActive: $isActive
      questionnaireIds: $questionnaireIds
      ownIssueProfileId: $ownIssueProfileId
      personWithIssueProfileId: $personWithIssueProfileId
      personReportingProfileId: $personReportingProfileId
    ) {
      _id
      name
      description
      isActive
    }
  }
`;

export const REMOVE_CORRESPONDENCE_ISSUE_CATEGORY: TypedDocumentNode<
  RemoveCorrespondenceIssueCategoryMutation,
  RemoveCorrespondenceIssueCategoryMutationVariables
> = gql`
  mutation removeCorrespondenceIssueCategory($_id: String!) {
    removeCorrespondenceIssueCategory(_id: $_id)
  }
`;
