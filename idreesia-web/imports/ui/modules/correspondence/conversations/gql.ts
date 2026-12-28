import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceNotesMutation,
  AddCorrespondenceNotesMutationVariables,
  AddCorrespondenceResponseMutation,
  AddCorrespondenceResponseMutationVariables,
  CloseCorrespondenceConversationMutation,
  CloseCorrespondenceConversationMutationVariables,
  CompleteCorrespondenceFollowUpMutation,
  CompleteCorrespondenceFollowUpMutationVariables,
  CorrespondenceCustomerConversationsQuery,
  CorrespondenceCustomerConversationsQueryVariables,
  CorrespondenceQuestionnaireOptionsQuery,
  CorrespondenceQuestionnaireOptionsQueryVariables,
  CorrespondenceRequestedQuestionnairesQuery,
  CorrespondenceRequestedQuestionnairesQueryVariables,
  CorrespondenceConversationQuery,
  CorrespondenceConversationQueryVariables,
  CorrespondenceConversationTimelineQuery,
  CorrespondenceConversationTimelineQueryVariables,
  DeclineCorrespondenceInformationRequestMutation,
  DeclineCorrespondenceInformationRequestMutationVariables,
  DeliverCorrespondenceResponseMutation,
  DeliverCorrespondenceResponseMutationVariables,
  PagedCorrespondenceConversationsInStateQuery,
  PagedCorrespondenceConversationsInStateQueryVariables,
  PagedCorrespondenceConversationsQuery,
  PagedCorrespondenceConversationsQueryVariables,
  ProvideCorrespondenceInformationMutation,
  ProvideCorrespondenceInformationMutationVariables,
  RecordCorrespondenceCallerFollowUpMutation,
  RecordCorrespondenceCallerFollowUpMutationVariables,
  ReopenCorrespondenceConversationMutation,
  ReopenCorrespondenceConversationMutationVariables,
  RequestCorrespondenceInformationMutation,
  RequestCorrespondenceInformationMutationVariables,
  ReturnCorrespondenceResponseMutation,
  ReturnCorrespondenceResponseMutationVariables,
  UpdateCorrespondenceCustomerMutation,
  UpdateCorrespondenceCustomerMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  CorrespondenceConversationQuery,
  CorrespondenceConversationQueryVariables
> = gql`
  query correspondenceConversation($_id: String!) {
    correspondenceConversationById(_id: $_id) {
      _id
      conversationNumber
      state
      callerFollowedUpAt
      followUpAfter {
        count
        unit
      }
      followUpDate
      version
      informationRequest {
        _id
        questionnaires {
          _id
          name
        }
        note
      }
      issueCategory {
        _id
        name
      }
      customer {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
        questionnaireAnswers {
          questionnaireId
          text
          answeredAt
        }
      }
    }
  }
`;

export const CORRESPONDENCE_CUSTOMER_CONVERSATIONS: TypedDocumentNode<
  CorrespondenceCustomerConversationsQuery,
  CorrespondenceCustomerConversationsQueryVariables
> = gql`
  query correspondenceCustomerConversations($customerId: String!) {
    correspondenceCustomerConversations(customerId: $customerId) {
      _id
      conversationNumber
      state
      startedAt
      lastActivityAt
      callerFollowedUpAt
      issueCategoryId
      issueCategory {
        _id
        name
      }
    }
  }
`;

export const PAGED_CORRESPONDENCE_CONVERSATIONS: TypedDocumentNode<
  PagedCorrespondenceConversationsQuery,
  PagedCorrespondenceConversationsQueryVariables
> = gql`
  query pagedCorrespondenceConversations($filter: CorrespondenceConversationFilter) {
    pagedCorrespondenceConversations(filter: $filter) {
      totalResults
      data {
        _id
        conversationNumber
        state
        stateSince
        lastActivityAt
        callerFollowedUpAt
        followUpDate
        otherConversationCount
        customer {
          _id
          name
          mobileNumber
          landlineNumber
        }
        issueCategory {
          _id
          name
        }
      }
    }
  }
`;

export const PAGED_CORRESPONDENCE_CONVERSATIONS_IN_STATE: TypedDocumentNode<
  PagedCorrespondenceConversationsInStateQuery,
  PagedCorrespondenceConversationsInStateQueryVariables
> = gql`
  query pagedCorrespondenceConversationsInState(
    $state: String!
    $filter: CorrespondenceConversationFilter
  ) {
    pagedCorrespondenceConversationsInState(state: $state, filter: $filter) {
      totalResults
      data {
        _id
        conversationNumber
        state
        stateSince
        lastActivityAt
        callerFollowedUpAt
        followUpDate
        customer {
          _id
          name
          mobileNumber
          landlineNumber
        }
        issueCategory {
          _id
          name
        }
      }
    }
  }
`;

export const RECORD_CORRESPONDENCE_CALLER_FOLLOW_UP: TypedDocumentNode<
  RecordCorrespondenceCallerFollowUpMutation,
  RecordCorrespondenceCallerFollowUpMutationVariables
> = gql`
  mutation recordCorrespondenceCallerFollowUp(
    $conversationId: String!
    $text: String
  ) {
    recordCorrespondenceCallerFollowUp(
      conversationId: $conversationId
      text: $text
    )
  }
`;

export const ADD_CORRESPONDENCE_NOTES: TypedDocumentNode<
  AddCorrespondenceNotesMutation,
  AddCorrespondenceNotesMutationVariables
> = gql`
  mutation addCorrespondenceNotes(
    $conversationId: String!
    $notes: String!
  ) {
    addCorrespondenceNotes(
      conversationId: $conversationId
      notes: $notes
    )
  }
`;

export const ADD_CORRESPONDENCE_RESPONSE: TypedDocumentNode<
  AddCorrespondenceResponseMutation,
  AddCorrespondenceResponseMutationVariables
> = gql`
  mutation addCorrespondenceResponse(
    $conversationId: String!
    $text: String!
    $followUpAfter: CorrespondenceFollowUpAfterInput
    $version: Int!
  ) {
    addCorrespondenceResponse(
      conversationId: $conversationId
      text: $text
      followUpAfter: $followUpAfter
      version: $version
    )
  }
`;

export const RETURN_CORRESPONDENCE_RESPONSE: TypedDocumentNode<
  ReturnCorrespondenceResponseMutation,
  ReturnCorrespondenceResponseMutationVariables
> = gql`
  mutation returnCorrespondenceResponse(
    $conversationId: String!
    $note: String!
    $version: Int!
  ) {
    returnCorrespondenceResponse(
      conversationId: $conversationId
      note: $note
      version: $version
    )
  }
`;

export const DELIVER_CORRESPONDENCE_RESPONSE: TypedDocumentNode<
  DeliverCorrespondenceResponseMutation,
  DeliverCorrespondenceResponseMutationVariables
> = gql`
  mutation deliverCorrespondenceResponse(
    $conversationId: String!
    $note: String
    $version: Int!
  ) {
    deliverCorrespondenceResponse(
      conversationId: $conversationId
      note: $note
      version: $version
    )
  }
`;

export const COMPLETE_CORRESPONDENCE_FOLLOW_UP: TypedDocumentNode<
  CompleteCorrespondenceFollowUpMutation,
  CompleteCorrespondenceFollowUpMutationVariables
> = gql`
  mutation completeCorrespondenceFollowUp(
    $conversationId: String!
    $note: String!
    $nextDate: String
    $version: Int!
  ) {
    completeCorrespondenceFollowUp(
      conversationId: $conversationId
      note: $note
      nextDate: $nextDate
      version: $version
    )
  }
`;

export const CORRESPONDENCE_CONVERSATION_TIMELINE: TypedDocumentNode<
  CorrespondenceConversationTimelineQuery,
  CorrespondenceConversationTimelineQueryVariables
> = gql`
  query correspondenceConversationTimeline($conversationId: String!) {
    correspondenceConversationTimeline(conversationId: $conversationId) {
      _id
      sequence
      kind
      actorType
      createdAt
      createdByName
      direction
      text
      messageDate
      actionType
      note
      fromState
      toState
      categoryName
      questionnaireNames
      followUpAfter {
        count
        unit
      }
      followUpDate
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
      questionnaireAnswers {
        questionnaireId
        text
        answeredAt
      }
    }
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
  query correspondenceRequestedQuestionnaires($conversationId: String!) {
    correspondenceRequestedQuestionnaires(conversationId: $conversationId) {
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
    $conversationId: String!
    $questionnaireIds: [String!]!
    $note: String
    $version: Int!
  ) {
    requestCorrespondenceInformation(
      conversationId: $conversationId
      questionnaireIds: $questionnaireIds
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
    $conversationId: String!
    $requestId: String!
    $answers: [CorrespondenceQuestionnaireAnswerInput!]!
  ) {
    provideCorrespondenceInformation(
      conversationId: $conversationId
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
    $conversationId: String!
    $requestId: String!
    $note: String!
  ) {
    declineCorrespondenceInformationRequest(
      conversationId: $conversationId
      requestId: $requestId
      note: $note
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

export const REOPEN_CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  ReopenCorrespondenceConversationMutation,
  ReopenCorrespondenceConversationMutationVariables
> = gql`
  mutation reopenCorrespondenceConversation(
    $conversationId: String!
    $note: String
    $version: Int!
  ) {
    reopenCorrespondenceConversation(
      conversationId: $conversationId
      note: $note
      version: $version
    )
  }
`;
