import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateCorrespondenceConversationFromLetterMutation,
  CreateCorrespondenceConversationFromLetterMutationVariables,
  CreateCorrespondenceTranscriptionTokenMutation,
  CreateCorrespondenceTranscriptionTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER: TypedDocumentNode<
  CreateCorrespondenceConversationFromLetterMutation,
  CreateCorrespondenceConversationFromLetterMutationVariables
> = gql`
  mutation createCorrespondenceConversationFromLetter($customerId: String!, $text: String!) {
    createCorrespondenceConversationFromLetter(customerId: $customerId, text: $text) {
      _id
    }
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
