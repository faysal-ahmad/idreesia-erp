import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceNotesMutation,
  AddCorrespondenceNotesMutationVariables,
  AddCorrespondenceResponseMutation,
  AddCorrespondenceResponseMutationVariables,
  ChangeCorrespondenceResponseMutation,
  ChangeCorrespondenceResponseMutationVariables,
  CloseCorrespondenceConversationMutation,
  CloseCorrespondenceConversationMutationVariables,
  CompleteCorrespondenceFollowUpMutation,
  CompleteCorrespondenceFollowUpMutationVariables,
  CorrespondenceActiveConversationsQuery,
  CorrespondenceActiveConversationsQueryVariables,
  CorrespondencePersonConversationsQuery,
  CorrespondencePersonConversationsQueryVariables,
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
  RequestCorrespondenceInformationMutation,
  RequestCorrespondenceInformationMutationVariables,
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
      peghamTokens {
        _id
        tokenNumber
        status
      }
      version
      informationRequest {
        _id
        questionnaires {
          _id
          name
        }
        urduNote
        englishNote
      }
      issueCategories {
        _id
        name
      }
      personWithIssue {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
      }
      personReporting {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
      }
      relationship {
        relationship
        description
      }
    }
  }
`;

export const CORRESPONDENCE_PERSON_CONVERSATIONS: TypedDocumentNode<
  CorrespondencePersonConversationsQuery,
  CorrespondencePersonConversationsQueryVariables
> = gql`
  query correspondencePersonConversations($personId: String!) {
    correspondencePersonConversations(personId: $personId) {
      _id
      conversationNumber
      state
      startedAt
      lastActivityAt
      callerFollowedUpAt
      personWithIssue {
        _id
        name
      }
      personReporting {
        _id
        name
      }
      issueCategories {
        _id
        name
      }
    }
  }
`;

export const CORRESPONDENCE_ACTIVE_CONVERSATIONS: TypedDocumentNode<
  CorrespondenceActiveConversationsQuery,
  CorrespondenceActiveConversationsQueryVariables
> = gql`
  query correspondenceActiveConversations($personWithIssueId: String!) {
    correspondenceActiveConversations(personWithIssueId: $personWithIssueId) {
      _id
      conversationNumber
      state
      lastActivityAt
      personReportingId
      personWithIssueId
      personReporting {
        _id
        name
      }
      issueCategories {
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
        personWithIssue {
          _id
          name
          mobileNumber
          landlineNumber
        }
        personReporting {
          _id
          name
        }
        issueCategories {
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
        personWithIssue {
          _id
          name
          mobileNumber
          landlineNumber
        }
        personReporting {
          _id
          name
        }
        issueCategories {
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
    $urduText: String
    $englishText: String
  ) {
    recordCorrespondenceCallerFollowUp(
      conversationId: $conversationId
      urduText: $urduText
      englishText: $englishText
    )
  }
`;

export const ADD_CORRESPONDENCE_NOTES: TypedDocumentNode<
  AddCorrespondenceNotesMutation,
  AddCorrespondenceNotesMutationVariables
> = gql`
  mutation addCorrespondenceNotes($conversationId: String!, $urduNote: String, $englishNote: String) {
    addCorrespondenceNotes(conversationId: $conversationId, urduNote: $urduNote, englishNote: $englishNote)
  }
`;

export const ADD_CORRESPONDENCE_RESPONSE: TypedDocumentNode<
  AddCorrespondenceResponseMutation,
  AddCorrespondenceResponseMutationVariables
> = gql`
  mutation addCorrespondenceResponse(
    $conversationId: String!
    $urduText: String
    $englishText: String
    $followUpAfter: CorrespondenceFollowUpAfterInput
    $assignPeghamToken: Boolean
    $version: Int!
  ) {
    addCorrespondenceResponse(
      conversationId: $conversationId
      urduText: $urduText
      englishText: $englishText
      followUpAfter: $followUpAfter
      assignPeghamToken: $assignPeghamToken
      version: $version
    )
  }
`;

export const CHANGE_CORRESPONDENCE_RESPONSE: TypedDocumentNode<
  ChangeCorrespondenceResponseMutation,
  ChangeCorrespondenceResponseMutationVariables
> = gql`
  mutation changeCorrespondenceResponse(
    $conversationId: String!
    $urduText: String
    $englishText: String
    $followUpAfter: CorrespondenceFollowUpAfterInput
    $assignPeghamToken: Boolean
    $version: Int!
  ) {
    changeCorrespondenceResponse(
      conversationId: $conversationId
      urduText: $urduText
      englishText: $englishText
      followUpAfter: $followUpAfter
      assignPeghamToken: $assignPeghamToken
      version: $version
    )
  }
`;

export const DELIVER_CORRESPONDENCE_RESPONSE: TypedDocumentNode<
  DeliverCorrespondenceResponseMutation,
  DeliverCorrespondenceResponseMutationVariables
> = gql`
  mutation deliverCorrespondenceResponse($conversationId: String!, $urduNote: String, $englishNote: String, $version: Int!) {
    deliverCorrespondenceResponse(conversationId: $conversationId, urduNote: $urduNote, englishNote: $englishNote, version: $version)
  }
`;

export const COMPLETE_CORRESPONDENCE_FOLLOW_UP: TypedDocumentNode<
  CompleteCorrespondenceFollowUpMutation,
  CompleteCorrespondenceFollowUpMutationVariables
> = gql`
  mutation completeCorrespondenceFollowUp(
    $conversationId: String!
    $urduNote: String
    $englishNote: String
    $followUpAfter: CorrespondenceFollowUpAfterInput
    $version: Int!
  ) {
    completeCorrespondenceFollowUp(
      conversationId: $conversationId
      urduNote: $urduNote
      englishNote: $englishNote
      followUpAfter: $followUpAfter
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
      urduText
      englishText
      urduNote
      englishNote
      fromState
      toState
      categoryNames
      source
      personReportingName
      questionnaireName
      questionnaireType
      aboutPersonName
      answeredAt
      questionnaireNames
      followUpAfter {
        count
        unit
      }
      followUpDate
      tokenNumber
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
    $urduNote: String
    $englishNote: String
    $version: Int!
  ) {
    requestCorrespondenceInformation(
      conversationId: $conversationId
      questionnaireIds: $questionnaireIds
      urduNote: $urduNote
      englishNote: $englishNote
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
    $questionnaires: [CorrespondenceFilledQuestionnaireInput!]!
  ) {
    provideCorrespondenceInformation(
      conversationId: $conversationId
      requestId: $requestId
      questionnaires: $questionnaires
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
    $urduNote: String
    $englishNote: String
  ) {
    declineCorrespondenceInformationRequest(
      conversationId: $conversationId
      requestId: $requestId
      urduNote: $urduNote
      englishNote: $englishNote
    )
  }
`;

export const CLOSE_CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  CloseCorrespondenceConversationMutation,
  CloseCorrespondenceConversationMutationVariables
> = gql`
  mutation closeCorrespondenceConversation(
    $conversationId: String!
    $urduNote: String
    $englishNote: String
    $version: Int!
  ) {
    closeCorrespondenceConversation(conversationId: $conversationId, urduNote: $urduNote, englishNote: $englishNote, version: $version)
  }
`;
