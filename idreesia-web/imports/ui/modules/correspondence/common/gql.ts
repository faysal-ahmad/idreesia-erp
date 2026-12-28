import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceCitiesQuery,
  CorrespondenceCitiesQueryVariables,
  CorrespondenceIssueCategoriesQuery,
  CorrespondenceIssueCategoriesQueryVariables,
  CorrespondenceLibraryResponsesToUseQuery,
  CorrespondenceLibraryResponsesToUseQueryVariables,
  CorrespondenceQuestionnairesToAskQuery,
  CorrespondenceQuestionnairesToAskQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_ISSUE_CATEGORIES: TypedDocumentNode<
  CorrespondenceIssueCategoriesQuery,
  CorrespondenceIssueCategoriesQueryVariables
> = gql`
  query correspondenceIssueCategories {
    correspondenceIssueCategories {
      _id
      name
      isActive
    }
  }
`;

export const CORRESPONDENCE_LIBRARY_RESPONSES_TO_USE: TypedDocumentNode<
  CorrespondenceLibraryResponsesToUseQuery,
  CorrespondenceLibraryResponsesToUseQueryVariables
> = gql`
  query correspondenceLibraryResponsesToUse($issueCategoryId: String!) {
    correspondenceLibraryResponsesToUse(issueCategoryId: $issueCategoryId) {
      _id
      name
      text
      issueCategoryId
    }
  }
`;

export const CORRESPONDENCE_CITIES: TypedDocumentNode<
  CorrespondenceCitiesQuery,
  CorrespondenceCitiesQueryVariables
> = gql`
  query correspondenceCities {
    allCities {
      _id
      name
      country
    }
  }
`;

/** Read it with fetchPolicy "no-cache", as the questions may have changed. */
export const CORRESPONDENCE_QUESTIONNAIRES_TO_ASK: TypedDocumentNode<
  CorrespondenceQuestionnairesToAskQuery,
  CorrespondenceQuestionnairesToAskQueryVariables
> = gql`
  query correspondenceQuestionnairesToAsk($issueCategoryIds: [String!]!) {
    correspondenceQuestionnairesToAsk(issueCategoryIds: $issueCategoryIds) {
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
      issueCategoryIds
    }
  }
`;
