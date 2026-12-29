import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  LogCorrespondenceCallMutation,
  LogCorrespondenceCallMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const LOG_CORRESPONDENCE_CALL: TypedDocumentNode<
  LogCorrespondenceCallMutation,
  LogCorrespondenceCallMutationVariables
> = gql`
  mutation logCorrespondenceCall(
    $customerId: String!
    $conversations: [CorrespondenceCallConversationInput!]!
    $questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]
  ) {
    logCorrespondenceCall(
      customerId: $customerId
      conversations: $conversations
      questionnaireAnswers: $questionnaireAnswers
    ) {
      _id
    }
  }
`;
