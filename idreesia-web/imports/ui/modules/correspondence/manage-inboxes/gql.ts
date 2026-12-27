import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateCorrespondenceInboxMutation,
  CreateCorrespondenceInboxMutationVariables,
  ManagedCorrespondenceInboxByIdQuery,
  ManagedCorrespondenceInboxByIdQueryVariables,
  ManagedCorrespondenceInboxesQuery,
  ManagedCorrespondenceInboxesQueryVariables,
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
      isActive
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
      isActive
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
    $isActive: Boolean!
  ) {
    createCorrespondenceInbox(
      name: $name
      description: $description
      isActive: $isActive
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
    $isActive: Boolean!
  ) {
    updateCorrespondenceInbox(
      _id: $_id
      name: $name
      description: $description
      isActive: $isActive
    ) {
      _id
      name
      description
      isActive
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;
