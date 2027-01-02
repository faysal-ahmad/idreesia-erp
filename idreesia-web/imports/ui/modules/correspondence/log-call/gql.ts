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
    $urduText: String
    $englishText: String
  ) {
    logCorrespondenceCall(
      personWithIssueId: $personWithIssueId
      personReportingId: $personReportingId
      issueCategoryIds: $issueCategoryIds
      questionnaires: $questionnaires
      reporterQuestionnaires: $reporterQuestionnaires
      urduText: $urduText
      englishText: $englishText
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
    $urduNote: String
    $englishNote: String
  ) {
    addCorrespondenceCallNote(
      conversationId: $conversationId
      personReportingId: $personReportingId
      urduNote: $urduNote
      englishNote: $englishNote
    )
  }
`;
