import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceMessageMutation,
  AddCorrespondenceMessageMutationVariables,
  AddCorrespondenceNoteMutation,
  AddCorrespondenceNoteMutationVariables,
  CloseCorrespondenceConversationMutation,
  CloseCorrespondenceConversationMutationVariables,
  CompleteCorrespondenceFileUploadMutation,
  CompleteCorrespondenceFileUploadMutationVariables,
  CorrespondenceConversationQuery,
  CorrespondenceConversationQueryVariables,
  CorrespondenceCustomerConversationsQuery,
  CorrespondenceCustomerConversationsQueryVariables,
  CorrespondenceFileDownloadQuery,
  CorrespondenceFileDownloadQueryVariables,
  CorrespondenceForwardTargetsQuery,
  CorrespondenceForwardTargetsQueryVariables,
  CreateCorrespondenceFileUploadMutation,
  CreateCorrespondenceFileUploadMutationVariables,
  DiscardCorrespondenceFileUploadMutation,
  DiscardCorrespondenceFileUploadMutationVariables,
  ForwardCorrespondenceConversationMutation,
  ForwardCorrespondenceConversationMutationVariables,
  PagedCorrespondenceConversationsQuery,
  PagedCorrespondenceConversationsQueryVariables,
  SetCorrespondenceIssueCategoriesMutation,
  SetCorrespondenceIssueCategoriesMutationVariables,
  UpdateCorrespondenceCustomerMutation,
  UpdateCorrespondenceCustomerMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

/**
 * A conversation with its whole timeline, for its page. The timeline's category
 * ids are left out: with them, Apollo would merge a category's old name in one
 * entry with its newer name in another.
 */
export const CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  CorrespondenceConversationQuery,
  CorrespondenceConversationQueryVariables
> = gql`
  query correspondenceConversation($_id: String!) {
    correspondenceConversationById(_id: $_id) {
      _id
      conversationNumber
      status
      inboxId
      inboxName
      customer {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
      }
      issueCategories {
        _id
        name
      }
      lastActivityAt
      startedAt
      closedAt
      version
    }
    correspondenceConversationTimeline(conversationId: $_id) {
      _id
      sequence
      kind
      actorType
      createdAt
      createdByName
      direction
      text
      messageDate
      files {
        _id
        fileName
        mimeType
        size
      }
      actionType
      note
      inboxName
      fromInboxName
      toInboxName
      categoriesAdded {
        name
      }
      categoriesRemoved {
        name
      }
    }
  }
`;

export const PAGED_CORRESPONDENCE_CONVERSATIONS: TypedDocumentNode<
  PagedCorrespondenceConversationsQuery,
  PagedCorrespondenceConversationsQueryVariables
> = gql`
  query pagedCorrespondenceConversations(
    $inboxId: String!
    $filter: CorrespondenceConversationFilter
  ) {
    pagedCorrespondenceConversations(
      inboxId: $inboxId
      filter: $filter
    ) {
      totalResults
      data {
        _id
        conversationNumber
        status
        inboxId
        inboxName
        customer {
          _id
          name
          mobileNumber
          landlineNumber
        }
        issueCategories {
          _id
          name
        }
        lastActivityAt
      }
    }
  }
`;

export const CORRESPONDENCE_FORWARD_TARGETS: TypedDocumentNode<
  CorrespondenceForwardTargetsQuery,
  CorrespondenceForwardTargetsQueryVariables
> = gql`
  query correspondenceForwardTargets(
    $conversationId: String!
  ) {
    correspondenceForwardTargets(
      conversationId: $conversationId
    ) {
      _id
      name
      description
    }
  }
`;

export const CORRESPONDENCE_CUSTOMER_CONVERSATIONS: TypedDocumentNode<
  CorrespondenceCustomerConversationsQuery,
  CorrespondenceCustomerConversationsQueryVariables
> = gql`
  query correspondenceCustomerConversations(
    $customerId: String!
    $issueCategoryId: String
  ) {
    correspondenceCustomerConversations(
      customerId: $customerId
      issueCategoryId: $issueCategoryId
    ) {
      _id
      conversationNumber
      status
      inboxId
      inboxName
      issueCategories {
        _id
        name
      }
      startedAt
      closedAt
    }
  }
`;

export const UPDATE_CORRESPONDENCE_CUSTOMER: TypedDocumentNode<
  UpdateCorrespondenceCustomerMutation,
  UpdateCorrespondenceCustomerMutationVariables
> = gql`
  mutation updateCorrespondenceCustomer(
    $_id: String!
    $name: String!
    $mobileNumber: String
    $landlineNumber: String
    $cnicNumber: String
    $city: String
    $country: String
  ) {
    updateCorrespondenceCustomer(
      _id: $_id
      name: $name
      mobileNumber: $mobileNumber
      landlineNumber: $landlineNumber
      cnicNumber: $cnicNumber
      city: $city
      country: $country
    ) {
      _id
      name
      mobileNumber
      landlineNumber
      cnicNumber
      city
      country
    }
  }
`;

export const ADD_CORRESPONDENCE_MESSAGE: TypedDocumentNode<
  AddCorrespondenceMessageMutation,
  AddCorrespondenceMessageMutationVariables
> = gql`
  mutation addCorrespondenceMessage(
    $conversationId: String!
    $message: CorrespondenceMessageInput!
  ) {
    addCorrespondenceMessage(
      conversationId: $conversationId
      message: $message
    )
  }
`;

export const ADD_CORRESPONDENCE_NOTE: TypedDocumentNode<
  AddCorrespondenceNoteMutation,
  AddCorrespondenceNoteMutationVariables
> = gql`
  mutation addCorrespondenceNote(
    $conversationId: String!
    $text: String!
  ) {
    addCorrespondenceNote(
      conversationId: $conversationId
      text: $text
    )
  }
`;

export const SET_CORRESPONDENCE_ISSUE_CATEGORIES: TypedDocumentNode<
  SetCorrespondenceIssueCategoriesMutation,
  SetCorrespondenceIssueCategoriesMutationVariables
> = gql`
  mutation setCorrespondenceIssueCategories(
    $conversationId: String!
    $issueCategoryIds: [String!]!
    $version: Int!
  ) {
    setCorrespondenceIssueCategories(
      conversationId: $conversationId
      issueCategoryIds: $issueCategoryIds
      version: $version
    )
  }
`;

export const FORWARD_CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  ForwardCorrespondenceConversationMutation,
  ForwardCorrespondenceConversationMutationVariables
> = gql`
  mutation forwardCorrespondenceConversation(
    $conversationId: String!
    $inboxId: String!
    $note: String
    $version: Int!
  ) {
    forwardCorrespondenceConversation(
      conversationId: $conversationId
      inboxId: $inboxId
      note: $note
      version: $version
    )
  }
`;

export const CLOSE_CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  CloseCorrespondenceConversationMutation,
  CloseCorrespondenceConversationMutationVariables
> = gql`
  mutation closeCorrespondenceConversation(
    $conversationId: String!
    $note: String
    $version: Int!
  ) {
    closeCorrespondenceConversation(
      conversationId: $conversationId
      note: $note
      version: $version
    )
  }
`;

export const CORRESPONDENCE_FILE_DOWNLOAD: TypedDocumentNode<
  CorrespondenceFileDownloadQuery,
  CorrespondenceFileDownloadQueryVariables
> = gql`
  query correspondenceFileDownload(
    $_id: String!
    $inline: Boolean
  ) {
    correspondenceFileDownload(
      _id: $_id
      inline: $inline
    ) {
      url
    }
  }
`;

export const CREATE_CORRESPONDENCE_FILE_UPLOAD: TypedDocumentNode<
  CreateCorrespondenceFileUploadMutation,
  CreateCorrespondenceFileUploadMutationVariables
> = gql`
  mutation createCorrespondenceFileUpload(
    $inboxId: String!
    $fileName: String!
    $mimeType: String!
    $size: Int!
  ) {
    createCorrespondenceFileUpload(
      inboxId: $inboxId
      fileName: $fileName
      mimeType: $mimeType
      size: $size
    ) {
      uploadId
      url
      contentType
    }
  }
`;

export const COMPLETE_CORRESPONDENCE_FILE_UPLOAD: TypedDocumentNode<
  CompleteCorrespondenceFileUploadMutation,
  CompleteCorrespondenceFileUploadMutationVariables
> = gql`
  mutation completeCorrespondenceFileUpload(
    $uploadId: String!
  ) {
    completeCorrespondenceFileUpload(
      uploadId: $uploadId
    ) {
      _id
    }
  }
`;

export const DISCARD_CORRESPONDENCE_FILE_UPLOAD: TypedDocumentNode<
  DiscardCorrespondenceFileUploadMutation,
  DiscardCorrespondenceFileUploadMutationVariables
> = gql`
  mutation discardCorrespondenceFileUpload(
    $uploadId: String!
  ) {
    discardCorrespondenceFileUpload(
      uploadId: $uploadId
    )
  }
`;
