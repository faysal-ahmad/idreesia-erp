import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteHrAiConversationMutation,
  DeleteHrAiConversationMutationVariables,
  HrAiConversationByIdQuery,
  HrAiConversationByIdQueryVariables,
  HrAiConversationsQuery,
  HrAiConversationsQueryVariables,
  HrAiQueryResultQuery,
  HrAiQueryResultQueryVariables,
  HrAiStatusQuery,
  HrAiStatusQueryVariables,
  RerunHrAiQueryResultMutation,
  RerunHrAiQueryResultMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const HR_AI_STATUS: TypedDocumentNode<HrAiStatusQuery, HrAiStatusQueryVariables> = gql`
  query hrAiStatus {
    hrAiStatus {
      configured
      queriesConfigured
    }
  }
`;

export const HR_AI_CONVERSATIONS: TypedDocumentNode<
  HrAiConversationsQuery,
  HrAiConversationsQueryVariables
> = gql`
  query hrAiConversations {
    hrAiConversations {
      _id
      title
      updatedAt
    }
  }
`;

export const HR_AI_CONVERSATION_BY_ID: TypedDocumentNode<
  HrAiConversationByIdQuery,
  HrAiConversationByIdQueryVariables
> = gql`
  query hrAiConversationById($_id: String!) {
    hrAiConversationById(_id: $_id) {
      _id
      title
      messages {
        role
        content
        createdAt
        views {
          type
          resultId
          personIds
          title
          columns {
            field
            label
          }
          stats {
            field
            label
          }
        }
      }
    }
  }
`;

export const DELETE_HR_AI_CONVERSATION: TypedDocumentNode<
  DeleteHrAiConversationMutation,
  DeleteHrAiConversationMutationVariables
> = gql`
  mutation deleteHrAiConversation($_id: String!) {
    deleteHrAiConversation(_id: $_id)
  }
`;

const QUERY_RESULT_FIELDS = gql`
  fragment HrAiQueryResultFields on HrAiQueryResultType {
    _id
    collection
    rows
    rowCount
    truncated
    createdAt
    expiresAt
  }
`;

export const HR_AI_QUERY_RESULT: TypedDocumentNode<HrAiQueryResultQuery, HrAiQueryResultQueryVariables> = gql`
  query hrAiQueryResult($_id: String!) {
    hrAiQueryResult(_id: $_id) {
      ...HrAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;

export const RERUN_HR_AI_QUERY_RESULT: TypedDocumentNode<
  RerunHrAiQueryResultMutation,
  RerunHrAiQueryResultMutationVariables
> = gql`
  mutation rerunHrAiQueryResult($_id: String!) {
    rerunHrAiQueryResult(_id: $_id) {
      ...HrAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;
