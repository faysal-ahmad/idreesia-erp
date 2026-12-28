import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceMessageMutation,
  AddCorrespondenceMessageMutationVariables,
  AddCorrespondenceNoteMutation,
  AddCorrespondenceNoteMutationVariables,
  ChangeCorrespondenceThreadCategoryMutation,
  ChangeCorrespondenceThreadCategoryMutationVariables,
  CloseCorrespondenceThreadMutation,
  CloseCorrespondenceThreadMutationVariables,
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
  CorrespondenceQuestionnaireOptionsQuery,
  CorrespondenceQuestionnaireOptionsQueryVariables,
  CorrespondenceRequestedQuestionnairesQuery,
  CorrespondenceRequestedQuestionnairesQueryVariables,
  CorrespondenceThreadTimelineQuery,
  CorrespondenceThreadTimelineQueryVariables,
  CreateCorrespondenceFileUploadMutation,
  CreateCorrespondenceFileUploadMutationVariables,
  DeclineCorrespondenceInformationRequestMutation,
  DeclineCorrespondenceInformationRequestMutationVariables,
  DiscardCorrespondenceFileUploadMutation,
  DiscardCorrespondenceFileUploadMutationVariables,
  ForwardCorrespondenceThreadMutation,
  ForwardCorrespondenceThreadMutationVariables,
  PagedAllCorrespondenceConversationsQuery,
  PagedAllCorrespondenceConversationsQueryVariables,
  PagedCorrespondenceConversationsQuery,
  PagedCorrespondenceConversationsQueryVariables,
  ProvideCorrespondenceInformationMutation,
  ProvideCorrespondenceInformationMutationVariables,
  RecordCorrespondenceFollowUpMutation,
  RecordCorrespondenceFollowUpMutationVariables,
  ReopenCorrespondenceThreadMutation,
  ReopenCorrespondenceThreadMutationVariables,
  RequestCorrespondenceInformationMutation,
  RequestCorrespondenceInformationMutationVariables,
  UpdateCorrespondenceCustomerMutation,
  UpdateCorrespondenceCustomerMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

/** A conversation with its threads, for its page. */
export const CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  CorrespondenceConversationQuery,
  CorrespondenceConversationQueryVariables
> = gql`
  query correspondenceConversation($_id: String!) {
    correspondenceConversationById(_id: $_id) {
      _id
      conversationNumber
      status
      customer {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
      }
      threads {
        _id
        status
        inboxId
        inboxName
        issueCategory {
          _id
          name
        }
        version
        informationRequest {
          _id
          questionnaires {
            _id
            name
          }
          inboxId
          inboxName
          note
        }
      }
      questionnaireAnswers {
        questionnaireId
        text
      }
      startedAt
      closedAt
    }
  }
`;

export const CORRESPONDENCE_THREAD_TIMELINE: TypedDocumentNode<
  CorrespondenceThreadTimelineQuery,
  CorrespondenceThreadTimelineQueryVariables
> = gql`
  query correspondenceThreadTimeline($threadId: String!) {
    correspondenceThreadTimeline(threadId: $threadId) {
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
      categoryName
      fromCategoryName
      toCategoryName
      questionnaireNames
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
        customer {
          _id
          name
          mobileNumber
          landlineNumber
        }
        threads {
          _id
          status
          inboxId
          inboxName
          issueCategory {
            _id
            name
          }
          informationRequest {
            _id
          }
        }
        lastActivityAt
      }
    }
  }
`;

export const PAGED_ALL_CORRESPONDENCE_CONVERSATIONS: TypedDocumentNode<
  PagedAllCorrespondenceConversationsQuery,
  PagedAllCorrespondenceConversationsQueryVariables
> = gql`
  query pagedAllCorrespondenceConversations(
    $filter: CorrespondenceAllConversationsFilter
  ) {
    pagedAllCorrespondenceConversations(
      filter: $filter
    ) {
      totalResults
      data {
        _id
        conversationNumber
        status
        customer {
          _id
          name
          mobileNumber
          landlineNumber
        }
        threads {
          _id
          status
          inboxId
          inboxName
          issueCategory {
            _id
            name
          }
        }
        startedAt
        closedAt
      }
    }
  }
`;

export const CORRESPONDENCE_FORWARD_TARGETS: TypedDocumentNode<
  CorrespondenceForwardTargetsQuery,
  CorrespondenceForwardTargetsQueryVariables
> = gql`
  query correspondenceForwardTargets(
    $threadId: String!
  ) {
    correspondenceForwardTargets(
      threadId: $threadId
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
      threads {
        _id
        status
        inboxId
        inboxName
        issueCategory {
          _id
          name
        }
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
    $threadId: String!
    $message: CorrespondenceMessageInput!
  ) {
    addCorrespondenceMessage(
      threadId: $threadId
      message: $message
    )
  }
`;

export const RECORD_CORRESPONDENCE_FOLLOW_UP: TypedDocumentNode<
  RecordCorrespondenceFollowUpMutation,
  RecordCorrespondenceFollowUpMutationVariables
> = gql`
  mutation recordCorrespondenceFollowUp(
    $threadId: String!
    $text: String
  ) {
    recordCorrespondenceFollowUp(
      threadId: $threadId
      text: $text
    )
  }
`;

export const ADD_CORRESPONDENCE_NOTE: TypedDocumentNode<
  AddCorrespondenceNoteMutation,
  AddCorrespondenceNoteMutationVariables
> = gql`
  mutation addCorrespondenceNote(
    $threadId: String!
    $text: String!
  ) {
    addCorrespondenceNote(
      threadId: $threadId
      text: $text
    )
  }
`;

export const CHANGE_CORRESPONDENCE_THREAD_CATEGORY: TypedDocumentNode<
  ChangeCorrespondenceThreadCategoryMutation,
  ChangeCorrespondenceThreadCategoryMutationVariables
> = gql`
  mutation changeCorrespondenceThreadCategory(
    $threadId: String!
    $issueCategoryId: String!
    $version: Int!
  ) {
    changeCorrespondenceThreadCategory(
      threadId: $threadId
      issueCategoryId: $issueCategoryId
      version: $version
    )
  }
`;

export const FORWARD_CORRESPONDENCE_THREAD: TypedDocumentNode<
  ForwardCorrespondenceThreadMutation,
  ForwardCorrespondenceThreadMutationVariables
> = gql`
  mutation forwardCorrespondenceThread(
    $threadId: String!
    $inboxId: String!
    $note: String
    $version: Int!
  ) {
    forwardCorrespondenceThread(
      threadId: $threadId
      inboxId: $inboxId
      note: $note
      version: $version
    )
  }
`;

export const CORRESPONDENCE_QUESTIONNAIRE_OPTIONS: TypedDocumentNode<
  CorrespondenceQuestionnaireOptionsQuery,
  CorrespondenceQuestionnaireOptionsQueryVariables
> = gql`
  query correspondenceQuestionnaireOptions {
    correspondenceQuestionnaireOptions {
      _id
      name
    }
  }
`;

/** Read it with fetchPolicy "no-cache", as the questions may have changed. */
export const CORRESPONDENCE_REQUESTED_QUESTIONNAIRES: TypedDocumentNode<
  CorrespondenceRequestedQuestionnairesQuery,
  CorrespondenceRequestedQuestionnairesQueryVariables
> = gql`
  query correspondenceRequestedQuestionnaires($threadId: String!) {
    correspondenceRequestedQuestionnaires(threadId: $threadId) {
      _id
      name
      questions {
        _id
        text
        helpText
        type
        isRequired
        options {
          _id
          label
        }
        parentId
        askWhen
      }
    }
  }
`;

export const REQUEST_CORRESPONDENCE_INFORMATION: TypedDocumentNode<
  RequestCorrespondenceInformationMutation,
  RequestCorrespondenceInformationMutationVariables
> = gql`
  mutation requestCorrespondenceInformation(
    $threadId: String!
    $questionnaireIds: [String!]!
    $inboxId: String!
    $note: String
    $version: Int!
  ) {
    requestCorrespondenceInformation(
      threadId: $threadId
      questionnaireIds: $questionnaireIds
      inboxId: $inboxId
      note: $note
      version: $version
    )
  }
`;

export const PROVIDE_CORRESPONDENCE_INFORMATION: TypedDocumentNode<
  ProvideCorrespondenceInformationMutation,
  ProvideCorrespondenceInformationMutationVariables
> = gql`
  mutation provideCorrespondenceInformation(
    $threadId: String!
    $requestId: String!
    $answers: [CorrespondenceQuestionnaireAnswerInput!]!
  ) {
    provideCorrespondenceInformation(
      threadId: $threadId
      requestId: $requestId
      answers: $answers
    )
  }
`;

export const DECLINE_CORRESPONDENCE_INFORMATION_REQUEST: TypedDocumentNode<
  DeclineCorrespondenceInformationRequestMutation,
  DeclineCorrespondenceInformationRequestMutationVariables
> = gql`
  mutation declineCorrespondenceInformationRequest(
    $threadId: String!
    $requestId: String!
    $note: String!
  ) {
    declineCorrespondenceInformationRequest(
      threadId: $threadId
      requestId: $requestId
      note: $note
    )
  }
`;

export const CLOSE_CORRESPONDENCE_THREAD: TypedDocumentNode<
  CloseCorrespondenceThreadMutation,
  CloseCorrespondenceThreadMutationVariables
> = gql`
  mutation closeCorrespondenceThread(
    $threadId: String!
    $note: String
    $version: Int!
  ) {
    closeCorrespondenceThread(
      threadId: $threadId
      note: $note
      version: $version
    )
  }
`;

export const REOPEN_CORRESPONDENCE_THREAD: TypedDocumentNode<
  ReopenCorrespondenceThreadMutation,
  ReopenCorrespondenceThreadMutationVariables
> = gql`
  mutation reopenCorrespondenceThread(
    $threadId: String!
    $note: String
    $version: Int!
  ) {
    reopenCorrespondenceThread(
      threadId: $threadId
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
