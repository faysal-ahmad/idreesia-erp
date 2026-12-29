import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceCallNoteMutation,
  AddCorrespondenceCallNoteMutationVariables,
  LogCorrespondenceCallMutation,
  LogCorrespondenceCallMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const LOG_CORRESPONDENCE_CALL: TypedDocumentNode<
  LogCorrespondenceCallMutation,
  LogCorrespondenceCallMutationVariables
> = gql`
  mutation logCorrespondenceCall(
    $personWithIssueId: String!
    $personReportingId: String!
    $issueCategoryIds: [String!]!
    $questionnaires: [CorrespondenceFilledQuestionnaireInput!]
    $reporterQuestionnaires: [CorrespondenceFilledQuestionnaireInput!]
    $text: String
  ) {
    logCorrespondenceCall(
      personWithIssueId: $personWithIssueId
      personReportingId: $personReportingId
      issueCategoryIds: $issueCategoryIds
      questionnaires: $questionnaires
      reporterQuestionnaires: $reporterQuestionnaires
      text: $text
    ) {
      _id
    }
  }
`;

export const ADD_CORRESPONDENCE_CALL_NOTE: TypedDocumentNode<
  AddCorrespondenceCallNoteMutation,
  AddCorrespondenceCallNoteMutationVariables
> = gql`
  mutation addCorrespondenceCallNote(
    $conversationId: String!
    $personReportingId: String!
    $text: String!
  ) {
    addCorrespondenceCallNote(
      conversationId: $conversationId
      personReportingId: $personReportingId
      text: $text
    )
  }
`;
