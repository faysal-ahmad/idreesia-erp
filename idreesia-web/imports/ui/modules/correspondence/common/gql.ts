import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceActiveQuestionsQuery,
  CorrespondenceActiveQuestionsQueryVariables,
  CorrespondenceCitiesQuery,
  CorrespondenceCitiesQueryVariables,
  CorrespondenceIssueCategoriesQuery,
  CorrespondenceIssueCategoriesQueryVariables,
  CorrespondenceInboxesQuery,
  CorrespondenceInboxesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_INBOXES: TypedDocumentNode<
  CorrespondenceInboxesQuery,
  CorrespondenceInboxesQueryVariables
> = gql`
  query correspondenceInboxes {
    correspondenceInboxes {
      _id
      name
      isActive
    }
  }
`;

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

/**
 * Read it with fetchPolicy "no-cache": the draft has the same question ids, so
 * Apollo's cache would mix the texts of the two.
 */
export const CORRESPONDENCE_ACTIVE_QUESTIONS: TypedDocumentNode<
  CorrespondenceActiveQuestionsQuery,
  CorrespondenceActiveQuestionsQueryVariables
> = gql`
  query correspondenceActiveQuestions(
    $issueCategoryId: String!
  ) {
    correspondenceActiveQuestions(
      issueCategoryId: $issueCategoryId
    ) {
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
`;
