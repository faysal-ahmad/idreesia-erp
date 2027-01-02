import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceLetterNoteMutation,
  AddCorrespondenceLetterNoteMutationVariables,
  CreateCorrespondenceConversationFromLetterMutation,
  CreateCorrespondenceConversationFromLetterMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER: TypedDocumentNode<
  CreateCorrespondenceConversationFromLetterMutation,
  CreateCorrespondenceConversationFromLetterMutationVariables
> = gql`
  mutation createCorrespondenceConversationFromLetter(
    $personId: String!
    $issueCategoryIds: [String!]
    $urduText: String
    $englishText: String
  ) {
    createCorrespondenceConversationFromLetter(
      personId: $personId
      issueCategoryIds: $issueCategoryIds
      urduText: $urduText
      englishText: $englishText
    ) {
      _id
    }
  }
`;

export const ADD_CORRESPONDENCE_LETTER_NOTE: TypedDocumentNode<
  AddCorrespondenceLetterNoteMutation,
  AddCorrespondenceLetterNoteMutationVariables
> = gql`
  mutation addCorrespondenceLetterNote(
    $conversationId: String!
    $urduNote: String
    $englishNote: String
  ) {
    addCorrespondenceLetterNote(
      conversationId: $conversationId
      urduNote: $urduNote
      englishNote: $englishNote
    )
  }
`;
