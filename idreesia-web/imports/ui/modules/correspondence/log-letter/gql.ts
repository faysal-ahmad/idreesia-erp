import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceLetterNoteMutation,
  AddCorrespondenceLetterNoteMutationVariables,
  CreateCorrespondenceConversationFromLetterMutation,
  CreateCorrespondenceConversationFromLetterMutationVariables,
  CreateCorrespondenceTranscriptionTokenMutation,
  CreateCorrespondenceTranscriptionTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER: TypedDocumentNode<
  CreateCorrespondenceConversationFromLetterMutation,
  CreateCorrespondenceConversationFromLetterMutationVariables
> = gql`
  mutation createCorrespondenceConversationFromLetter(
    $personId: String!
    $issueCategoryIds: [String!]
    $text: String!
  ) {
    createCorrespondenceConversationFromLetter(
      personId: $personId
      issueCategoryIds: $issueCategoryIds
      text: $text
    ) {
      _id
    }
  }
`;

export const ADD_CORRESPONDENCE_LETTER_NOTE: TypedDocumentNode<
  AddCorrespondenceLetterNoteMutation,
  AddCorrespondenceLetterNoteMutationVariables
> = gql`
  mutation addCorrespondenceLetterNote($conversationId: String!, $text: String!) {
    addCorrespondenceLetterNote(conversationId: $conversationId, text: $text)
  }
`;

export const CREATE_CORRESPONDENCE_TRANSCRIPTION_TOKEN: TypedDocumentNode<
  CreateCorrespondenceTranscriptionTokenMutation,
  CreateCorrespondenceTranscriptionTokenMutationVariables
> = gql`
  mutation createCorrespondenceTranscriptionToken {
    createCorrespondenceTranscriptionToken
  }
`;
