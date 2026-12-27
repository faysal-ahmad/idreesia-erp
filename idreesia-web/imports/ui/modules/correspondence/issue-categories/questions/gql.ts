import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ActivateCorrespondenceQuestionDraftMutation,
  ActivateCorrespondenceQuestionDraftMutationVariables,
  CorrespondenceQuestionDraftQuery,
  CorrespondenceQuestionDraftQueryVariables,
  SaveCorrespondenceQuestionDraftMutation,
  SaveCorrespondenceQuestionDraftMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// Use all of these with fetchPolicy "no-cache": the draft has the same question
// ids as the active questions, so Apollo's cache would mix the texts of the two.

export const CORRESPONDENCE_QUESTION_DRAFT: TypedDocumentNode<
  CorrespondenceQuestionDraftQuery,
  CorrespondenceQuestionDraftQueryVariables
> = gql`
  query correspondenceQuestionDraft($issueCategoryId: String!) {
    correspondenceQuestionDraft(issueCategoryId: $issueCategoryId) {
      _id
      revision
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

export const SAVE_CORRESPONDENCE_QUESTION_DRAFT: TypedDocumentNode<
  SaveCorrespondenceQuestionDraftMutation,
  SaveCorrespondenceQuestionDraftMutationVariables
> = gql`
  mutation saveCorrespondenceQuestionDraft(
    $issueCategoryId: String!
    $questions: [CorrespondenceQuestionInput!]!
    $revision: Int!
  ) {
    saveCorrespondenceQuestionDraft(
      issueCategoryId: $issueCategoryId
      questions: $questions
      revision: $revision
    ) {
      _id
      revision
    }
  }
`;

export const ACTIVATE_CORRESPONDENCE_QUESTION_DRAFT: TypedDocumentNode<
  ActivateCorrespondenceQuestionDraftMutation,
  ActivateCorrespondenceQuestionDraftMutationVariables
> = gql`
  mutation activateCorrespondenceQuestionDraft($issueCategoryId: String!, $revision: Int!) {
    activateCorrespondenceQuestionDraft(issueCategoryId: $issueCategoryId, revision: $revision)
  }
`;
