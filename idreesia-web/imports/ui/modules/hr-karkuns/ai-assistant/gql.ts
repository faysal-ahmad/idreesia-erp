import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteHrKarkunAiConversationMutation,
  DeleteHrKarkunAiConversationMutationVariables,
  HrKarkunAiConversationByIdQuery,
  HrKarkunAiConversationByIdQueryVariables,
  HrKarkunAiConversationsQuery,
  HrKarkunAiConversationsQueryVariables,
  HrKarkunAiQueryResultQuery,
  HrKarkunAiQueryResultQueryVariables,
  HrKarkunAiStatusQuery,
  HrKarkunAiStatusQueryVariables,
  RerunHrKarkunAiQueryResultMutation,
  RerunHrKarkunAiQueryResultMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const HR_KARKUN_AI_STATUS: TypedDocumentNode<HrKarkunAiStatusQuery, HrKarkunAiStatusQueryVariables> = gql`
  query hrKarkunAiStatus {
    hrKarkunAiStatus {
      configured
      queriesConfigured
    }
  }
`;

export const HR_KARKUN_AI_CONVERSATIONS: TypedDocumentNode<
  HrKarkunAiConversationsQuery,
  HrKarkunAiConversationsQueryVariables
> = gql`
  query hrKarkunAiConversations {
    hrKarkunAiConversations {
      _id
      title
      updatedAt
    }
  }
`;

export const HR_KARKUN_AI_CONVERSATION_BY_ID: TypedDocumentNode<
  HrKarkunAiConversationByIdQuery,
  HrKarkunAiConversationByIdQueryVariables
> = gql`
  query hrKarkunAiConversationById($_id: String!) {
    hrKarkunAiConversationById(_id: $_id) {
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

export const DELETE_HR_KARKUN_AI_CONVERSATION: TypedDocumentNode<
  DeleteHrKarkunAiConversationMutation,
  DeleteHrKarkunAiConversationMutationVariables
> = gql`
  mutation deleteHrKarkunAiConversation($_id: String!) {
    deleteHrKarkunAiConversation(_id: $_id)
  }
`;

const QUERY_RESULT_FIELDS = gql`
  fragment HrKarkunAiQueryResultFields on HrKarkunAiQueryResultType {
    _id
    collection
    rows
    rowCount
    truncated
    createdAt
    expiresAt
  }
`;

export const HR_KARKUN_AI_QUERY_RESULT: TypedDocumentNode<HrKarkunAiQueryResultQuery, HrKarkunAiQueryResultQueryVariables> = gql`
  query hrKarkunAiQueryResult($_id: String!) {
    hrKarkunAiQueryResult(_id: $_id) {
      ...HrKarkunAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;

export const RERUN_HR_KARKUN_AI_QUERY_RESULT: TypedDocumentNode<
  RerunHrKarkunAiQueryResultMutation,
  RerunHrKarkunAiQueryResultMutationVariables
> = gql`
  mutation rerunHrKarkunAiQueryResult($_id: String!) {
    rerunHrKarkunAiQueryResult(_id: $_id) {
      ...HrKarkunAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;
