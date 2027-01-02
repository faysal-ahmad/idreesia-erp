import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteSecurityAiChatMutation,
  DeleteSecurityAiChatMutationVariables,
  SecurityAiChatByIdQuery,
  SecurityAiChatByIdQueryVariables,
  SecurityAiChatsQuery,
  SecurityAiChatsQueryVariables,
  SecurityAiQueryResultQuery,
  SecurityAiQueryResultQueryVariables,
  SecurityAiStatusQuery,
  SecurityAiStatusQueryVariables,
  RerunSecurityAiQueryResultMutation,
  RerunSecurityAiQueryResultMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const SECURITY_AI_STATUS: TypedDocumentNode<SecurityAiStatusQuery, SecurityAiStatusQueryVariables> = gql`
  query securityAiStatus {
    securityAiStatus {
      configured
      queriesConfigured
    }
  }
`;

export const SECURITY_AI_CHATS: TypedDocumentNode<
  SecurityAiChatsQuery,
  SecurityAiChatsQueryVariables
> = gql`
  query securityAiChats {
    securityAiChats {
      _id
      title
      updatedAt
    }
  }
`;

export const SECURITY_AI_CHAT_BY_ID: TypedDocumentNode<
  SecurityAiChatByIdQuery,
  SecurityAiChatByIdQueryVariables
> = gql`
  query securityAiChatById($_id: String!) {
    securityAiChatById(_id: $_id) {
      _id
      title
      messages {
        role
        content
        createdAt
        views {
          type
          resultId
          incidentIds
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

export const DELETE_SECURITY_AI_CHAT: TypedDocumentNode<
  DeleteSecurityAiChatMutation,
  DeleteSecurityAiChatMutationVariables
> = gql`
  mutation deleteSecurityAiChat($_id: String!) {
    deleteSecurityAiChat(_id: $_id)
  }
`;

const QUERY_RESULT_FIELDS = gql`
  fragment SecurityAiQueryResultFields on SecurityAiQueryResultType {
    _id
    collection
    rows
    rowCount
    truncated
    createdAt
    expiresAt
  }
`;

export const SECURITY_AI_QUERY_RESULT: TypedDocumentNode<SecurityAiQueryResultQuery, SecurityAiQueryResultQueryVariables> = gql`
  query securityAiQueryResult($_id: String!) {
    securityAiQueryResult(_id: $_id) {
      ...SecurityAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;

export const RERUN_SECURITY_AI_QUERY_RESULT: TypedDocumentNode<
  RerunSecurityAiQueryResultMutation,
  RerunSecurityAiQueryResultMutationVariables
> = gql`
  mutation rerunSecurityAiQueryResult($_id: String!) {
    rerunSecurityAiQueryResult(_id: $_id) {
      ...SecurityAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;
