import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CancelCorrespondencePeghamTokenMutation,
  CancelCorrespondencePeghamTokenMutationVariables,
  CloseCorrespondencePeghamTokenMutation,
  CloseCorrespondencePeghamTokenMutationVariables,
  CorrespondencePersonPeghamTokensQuery,
  CorrespondencePersonPeghamTokensQueryVariables,
  PagedCorrespondencePeghamTokensQuery,
  PagedCorrespondencePeghamTokensQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const PAGED_CORRESPONDENCE_PEGHAM_TOKENS: TypedDocumentNode<
  PagedCorrespondencePeghamTokensQuery,
  PagedCorrespondencePeghamTokensQueryVariables
> = gql`
  query pagedCorrespondencePeghamTokens(
    $showPending: Boolean!
    $showEnded: Boolean!
    $searchText: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedCorrespondencePeghamTokens(
      showPending: $showPending
      showEnded: $showEnded
      searchText: $searchText
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        tokenNumber
        status
        createdAt
        createdByName
        endedAt
        endedByName
        conversationId
        conversationNumber
        personId
        personName
      }
    }
  }
`;

export const CORRESPONDENCE_PERSON_PEGHAM_TOKENS: TypedDocumentNode<
  CorrespondencePersonPeghamTokensQuery,
  CorrespondencePersonPeghamTokensQueryVariables
> = gql`
  query correspondencePersonPeghamTokens($personId: String!) {
    correspondencePersonPeghamTokens(personId: $personId) {
      _id
      tokenNumber
      status
      createdAt
      createdByName
      endedAt
      endedByName
      conversationId
      conversationNumber
    }
  }
`;

export const CLOSE_CORRESPONDENCE_PEGHAM_TOKEN: TypedDocumentNode<
  CloseCorrespondencePeghamTokenMutation,
  CloseCorrespondencePeghamTokenMutationVariables
> = gql`
  mutation closeCorrespondencePeghamToken($_id: String!) {
    closeCorrespondencePeghamToken(_id: $_id)
  }
`;

export const CANCEL_CORRESPONDENCE_PEGHAM_TOKEN: TypedDocumentNode<
  CancelCorrespondencePeghamTokenMutation,
  CancelCorrespondencePeghamTokenMutationVariables
> = gql`
  mutation cancelCorrespondencePeghamToken($_id: String!) {
    cancelCorrespondencePeghamToken(_id: $_id)
  }
`;
