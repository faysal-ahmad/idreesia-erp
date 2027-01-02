import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceLibraryResponseByIdQuery,
  CorrespondenceLibraryResponseByIdQueryVariables,
  CorrespondenceLibraryResponsesQuery,
  CorrespondenceLibraryResponsesQueryVariables,
  CreateCorrespondenceLibraryResponseMutation,
  CreateCorrespondenceLibraryResponseMutationVariables,
  RemoveCorrespondenceLibraryResponseMutation,
  RemoveCorrespondenceLibraryResponseMutationVariables,
  UpdateCorrespondenceLibraryResponseMutation,
  UpdateCorrespondenceLibraryResponseMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_LIBRARY_RESPONSES: TypedDocumentNode<
  CorrespondenceLibraryResponsesQuery,
  CorrespondenceLibraryResponsesQueryVariables
> = gql`
  query correspondenceLibraryResponses {
    correspondenceLibraryResponses {
      _id
      name
      issueCategoryId
      issueCategory {
        _id
        name
      }
      isActive
    }
  }
`;

export const CORRESPONDENCE_LIBRARY_RESPONSE: TypedDocumentNode<
  CorrespondenceLibraryResponseByIdQuery,
  CorrespondenceLibraryResponseByIdQueryVariables
> = gql`
  query correspondenceLibraryResponseById($_id: String!) {
    correspondenceLibraryResponseById(_id: $_id) {
      _id
      name
      issueCategoryId
      issueCategory {
        _id
        name
      }
      isActive
      urduText
      englishText
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const CREATE_CORRESPONDENCE_LIBRARY_RESPONSE: TypedDocumentNode<
  CreateCorrespondenceLibraryResponseMutation,
  CreateCorrespondenceLibraryResponseMutationVariables
> = gql`
  mutation createCorrespondenceLibraryResponse(
    $name: String!
    $urduText: String
    $englishText: String
    $issueCategoryId: String
    $isActive: Boolean!
  ) {
    createCorrespondenceLibraryResponse(
      name: $name
      urduText: $urduText
      englishText: $englishText
      issueCategoryId: $issueCategoryId
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const UPDATE_CORRESPONDENCE_LIBRARY_RESPONSE: TypedDocumentNode<
  UpdateCorrespondenceLibraryResponseMutation,
  UpdateCorrespondenceLibraryResponseMutationVariables
> = gql`
  mutation updateCorrespondenceLibraryResponse(
    $_id: String!
    $name: String!
    $urduText: String
    $englishText: String
    $issueCategoryId: String
    $isActive: Boolean!
  ) {
    updateCorrespondenceLibraryResponse(
      _id: $_id
      name: $name
      urduText: $urduText
      englishText: $englishText
      issueCategoryId: $issueCategoryId
      isActive: $isActive
    ) {
      _id
      name
      issueCategoryId
      issueCategory {
        _id
        name
      }
      isActive
      urduText
      englishText
      updatedAt
      updatedBy
    }
  }
`;

export const REMOVE_CORRESPONDENCE_LIBRARY_RESPONSE: TypedDocumentNode<
  RemoveCorrespondenceLibraryResponseMutation,
  RemoveCorrespondenceLibraryResponseMutationVariables
> = gql`
  mutation removeCorrespondenceLibraryResponse($_id: String!) {
    removeCorrespondenceLibraryResponse(_id: $_id)
  }
`;
