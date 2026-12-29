import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ActivateCorrespondenceQuestionnaireDraftMutation,
  ActivateCorrespondenceQuestionnaireDraftMutationVariables,
  CorrespondenceQuestionnaireByIdQuery,
  CorrespondenceQuestionnaireByIdQueryVariables,
  CorrespondenceQuestionnaireQuestionsQuery,
  CorrespondenceQuestionnaireQuestionsQueryVariables,
  CorrespondenceQuestionnairesQuery,
  CorrespondenceQuestionnairesQueryVariables,
  CreateCorrespondenceQuestionnaireMutation,
  CreateCorrespondenceQuestionnaireMutationVariables,
  RemoveCorrespondenceQuestionnaireMutation,
  RemoveCorrespondenceQuestionnaireMutationVariables,
  SaveCorrespondenceQuestionnaireDraftMutation,
  SaveCorrespondenceQuestionnaireDraftMutationVariables,
  UpdateCorrespondenceQuestionnaireMutation,
  UpdateCorrespondenceQuestionnaireMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_QUESTIONNAIRES: TypedDocumentNode<
  CorrespondenceQuestionnairesQuery,
  CorrespondenceQuestionnairesQueryVariables
> = gql`
  query correspondenceQuestionnaires {
    correspondenceQuestionnaires {
      _id
      type
      name
      description
      isActive
      hasDraftChanges
      issueCategoryNames
      activeQuestions {
        _id
      }
    }
  }
`;

export const CORRESPONDENCE_QUESTIONNAIRE_BY_ID: TypedDocumentNode<
  CorrespondenceQuestionnaireByIdQuery,
  CorrespondenceQuestionnaireByIdQueryVariables
> = gql`
  query correspondenceQuestionnaireById($_id: String!) {
    correspondenceQuestionnaireById(_id: $_id) {
      _id
      type
      name
      description
      isActive
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

/**
 * Read it with fetchPolicy "no-cache": the draft has the same question ids as
 * the active questions, so Apollo's cache would mix the texts of the two.
 */
export const CORRESPONDENCE_QUESTIONNAIRE_QUESTIONS: TypedDocumentNode<
  CorrespondenceQuestionnaireQuestionsQuery,
  CorrespondenceQuestionnaireQuestionsQueryVariables
> = gql`
  query correspondenceQuestionnaireQuestions($_id: String!) {
    correspondenceQuestionnaireById(_id: $_id) {
      _id
      draftRevision
      activeQuestions {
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
      draftQuestions {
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

export const CREATE_CORRESPONDENCE_QUESTIONNAIRE: TypedDocumentNode<
  CreateCorrespondenceQuestionnaireMutation,
  CreateCorrespondenceQuestionnaireMutationVariables
> = gql`
  mutation createCorrespondenceQuestionnaire($type: String!, $name: String!, $description: String, $isActive: Boolean!) {
    createCorrespondenceQuestionnaire(type: $type, name: $name, description: $description, isActive: $isActive) {
      _id
    }
  }
`;

export const UPDATE_CORRESPONDENCE_QUESTIONNAIRE: TypedDocumentNode<
  UpdateCorrespondenceQuestionnaireMutation,
  UpdateCorrespondenceQuestionnaireMutationVariables
> = gql`
  mutation updateCorrespondenceQuestionnaire($_id: String!, $name: String!, $description: String, $isActive: Boolean!) {
    updateCorrespondenceQuestionnaire(_id: $_id, name: $name, description: $description, isActive: $isActive) {
      _id
      name
      description
      isActive
    }
  }
`;

export const REMOVE_CORRESPONDENCE_QUESTIONNAIRE: TypedDocumentNode<
  RemoveCorrespondenceQuestionnaireMutation,
  RemoveCorrespondenceQuestionnaireMutationVariables
> = gql`
  mutation removeCorrespondenceQuestionnaire($_id: String!) {
    removeCorrespondenceQuestionnaire(_id: $_id)
  }
`;

export const SAVE_CORRESPONDENCE_QUESTIONNAIRE_DRAFT: TypedDocumentNode<
  SaveCorrespondenceQuestionnaireDraftMutation,
  SaveCorrespondenceQuestionnaireDraftMutationVariables
> = gql`
  mutation saveCorrespondenceQuestionnaireDraft($_id: String!, $questions: [CorrespondenceQuestionInput!]!, $revision: Int!) {
    saveCorrespondenceQuestionnaireDraft(_id: $_id, questions: $questions, revision: $revision) {
      _id
      draftRevision
    }
  }
`;

export const ACTIVATE_CORRESPONDENCE_QUESTIONNAIRE_DRAFT: TypedDocumentNode<
  ActivateCorrespondenceQuestionnaireDraftMutation,
  ActivateCorrespondenceQuestionnaireDraftMutationVariables
> = gql`
  mutation activateCorrespondenceQuestionnaireDraft($_id: String!, $revision: Int!) {
    activateCorrespondenceQuestionnaireDraft(_id: $_id, revision: $revision) {
      _id
    }
  }
`;

/** What to load again after a questionnaire changes. */
export const QUESTIONNAIRE_QUERIES = [
  'correspondenceQuestionnaires',
  'correspondenceQuestionnaireById',
  'managedCorrespondenceIssueCategories',
];
