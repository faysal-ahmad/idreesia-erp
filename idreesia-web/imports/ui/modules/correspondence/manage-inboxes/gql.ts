import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateCorrespondenceInboxMutation,
  CreateCorrespondenceInboxMutationVariables,
  ManagedCorrespondenceInboxByIdQuery,
  ManagedCorrespondenceInboxByIdQueryVariables,
  ManagedCorrespondenceInboxesQuery,
  ManagedCorrespondenceInboxesQueryVariables,
  RemoveCorrespondenceInboxMutation,
  RemoveCorrespondenceInboxMutationVariables,
  UpdateCorrespondenceInboxMutation,
  UpdateCorrespondenceInboxMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const MANAGED_CORRESPONDENCE_INBOXES: TypedDocumentNode<
  ManagedCorrespondenceInboxesQuery,
  ManagedCorrespondenceInboxesQueryVariables
> = gql`
  query managedCorrespondenceInboxes {
    managedCorrespondenceInboxes {
      _id
      name
      description
      state
    }
  }
`;

export const MANAGED_CORRESPONDENCE_INBOX_BY_ID: TypedDocumentNode<
  ManagedCorrespondenceInboxByIdQuery,
  ManagedCorrespondenceInboxByIdQueryVariables
> = gql`
  query managedCorrespondenceInboxById(
    $_id: String!
  ) {
    managedCorrespondenceInboxById(
      _id: $_id
    ) {
      _id
      name
      description
      state
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const CREATE_CORRESPONDENCE_INBOX: TypedDocumentNode<
  CreateCorrespondenceInboxMutation,
  CreateCorrespondenceInboxMutationVariables
> = gql`
  mutation createCorrespondenceInbox(
    $name: String!
    $description: String
    $state: String!
  ) {
    createCorrespondenceInbox(
      name: $name
      description: $description
      state: $state
    ) {
      _id
    }
  }
`;

export const UPDATE_CORRESPONDENCE_INBOX: TypedDocumentNode<
  UpdateCorrespondenceInboxMutation,
  UpdateCorrespondenceInboxMutationVariables
> = gql`
  mutation updateCorrespondenceInbox(
    $_id: String!
    $name: String!
    $description: String
    $state: String!
  ) {
    updateCorrespondenceInbox(
      _id: $_id
      name: $name
      description: $description
      state: $state
    ) {
      _id
      name
      description
      state
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const REMOVE_CORRESPONDENCE_INBOX: TypedDocumentNode<
  RemoveCorrespondenceInboxMutation,
  RemoveCorrespondenceInboxMutationVariables
> = gql`
  mutation removeCorrespondenceInbox($_id: String!) {
    removeCorrespondenceInbox(_id: $_id)
  }
`;
