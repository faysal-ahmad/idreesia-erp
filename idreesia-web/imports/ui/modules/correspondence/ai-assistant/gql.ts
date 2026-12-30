import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteCorrespondenceAiChatMutation,
  DeleteCorrespondenceAiChatMutationVariables,
  CorrespondenceAiChatByIdQuery,
  CorrespondenceAiChatByIdQueryVariables,
  CorrespondenceAiChatsQuery,
  CorrespondenceAiChatsQueryVariables,
  CorrespondenceAiQueryResultQuery,
  CorrespondenceAiQueryResultQueryVariables,
  CorrespondenceAiStatusQuery,
  CorrespondenceAiStatusQueryVariables,
  RerunCorrespondenceAiQueryResultMutation,
  RerunCorrespondenceAiQueryResultMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_AI_STATUS: TypedDocumentNode<CorrespondenceAiStatusQuery, CorrespondenceAiStatusQueryVariables> = gql`
  query correspondenceAiStatus {
    correspondenceAiStatus {
      configured
      queriesConfigured
    }
  }
`;

export const CORRESPONDENCE_AI_CHATS: TypedDocumentNode<
  CorrespondenceAiChatsQuery,
  CorrespondenceAiChatsQueryVariables
> = gql`
  query correspondenceAiChats {
    correspondenceAiChats {
      _id
      title
      updatedAt
    }
  }
`;

export const CORRESPONDENCE_AI_CHAT_BY_ID: TypedDocumentNode<
  CorrespondenceAiChatByIdQuery,
  CorrespondenceAiChatByIdQueryVariables
> = gql`
  query correspondenceAiChatById($_id: String!) {
    correspondenceAiChatById(_id: $_id) {
      _id
      title
      messages {
        role
        content
        createdAt
        views {
          type
          resultId
          conversationIds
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

export const DELETE_CORRESPONDENCE_AI_CHAT: TypedDocumentNode<
  DeleteCorrespondenceAiChatMutation,
  DeleteCorrespondenceAiChatMutationVariables
> = gql`
  mutation deleteCorrespondenceAiChat($_id: String!) {
    deleteCorrespondenceAiChat(_id: $_id)
  }
`;

const QUERY_RESULT_FIELDS = gql`
  fragment CorrespondenceAiQueryResultFields on CorrespondenceAiQueryResultType {
    _id
    collection
    rows
    rowCount
    truncated
    createdAt
    expiresAt
  }
`;

export const CORRESPONDENCE_AI_QUERY_RESULT: TypedDocumentNode<CorrespondenceAiQueryResultQuery, CorrespondenceAiQueryResultQueryVariables> = gql`
  query correspondenceAiQueryResult($_id: String!) {
    correspondenceAiQueryResult(_id: $_id) {
      ...CorrespondenceAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;

export const RERUN_CORRESPONDENCE_AI_QUERY_RESULT: TypedDocumentNode<
  RerunCorrespondenceAiQueryResultMutation,
  RerunCorrespondenceAiQueryResultMutationVariables
> = gql`
  mutation rerunCorrespondenceAiQueryResult($_id: String!) {
    rerunCorrespondenceAiQueryResult(_id: $_id) {
      ...CorrespondenceAiQueryResultFields
    }
  }
  ${QUERY_RESULT_FIELDS}
`;
