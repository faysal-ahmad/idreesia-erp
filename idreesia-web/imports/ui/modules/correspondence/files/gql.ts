import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AbortCorrespondenceFileUploadMutation,
  AbortCorrespondenceFileUploadMutationVariables,
  CompleteCorrespondenceFileUploadMutation,
  CompleteCorrespondenceFileUploadMutationVariables,
  CorrespondenceFileLinkQuery,
  CorrespondenceFileLinkQueryVariables,
  CorrespondenceFilesQuery,
  CorrespondenceFilesQueryVariables,
  CreateCorrespondenceFileUploadMutation,
  CreateCorrespondenceFileUploadMutationVariables,
  DeleteCorrespondenceFileMutation,
  DeleteCorrespondenceFileMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_FILES: TypedDocumentNode<
  CorrespondenceFilesQuery,
  CorrespondenceFilesQueryVariables
> = gql`
  query correspondenceFiles($conversationId: String!) {
    correspondenceFiles(conversationId: $conversationId) {
      _id
      fileName
      size
      createdAt
    }
  }
`;

export const CORRESPONDENCE_FILE_LINK: TypedDocumentNode<
  CorrespondenceFileLinkQuery,
  CorrespondenceFileLinkQueryVariables
> = gql`
  query correspondenceFileLink($_id: String!, $inline: Boolean!) {
    correspondenceFileLink(_id: $_id, inline: $inline)
  }
`;

export const CREATE_CORRESPONDENCE_FILE_UPLOAD: TypedDocumentNode<
  CreateCorrespondenceFileUploadMutation,
  CreateCorrespondenceFileUploadMutationVariables
> = gql`
  mutation createCorrespondenceFileUpload(
    $conversationId: String!
    $fileName: String!
    $mimeType: String!
    $size: Int!
  ) {
    createCorrespondenceFileUpload(
      conversationId: $conversationId
      fileName: $fileName
      mimeType: $mimeType
      size: $size
    ) {
      uploadId
      url
      contentType
    }
  }
`;

export const COMPLETE_CORRESPONDENCE_FILE_UPLOAD: TypedDocumentNode<
  CompleteCorrespondenceFileUploadMutation,
  CompleteCorrespondenceFileUploadMutationVariables
> = gql`
  mutation completeCorrespondenceFileUpload($uploadId: String!) {
    completeCorrespondenceFileUpload(uploadId: $uploadId) {
      _id
    }
  }
`;

export const ABORT_CORRESPONDENCE_FILE_UPLOAD: TypedDocumentNode<
  AbortCorrespondenceFileUploadMutation,
  AbortCorrespondenceFileUploadMutationVariables
> = gql`
  mutation abortCorrespondenceFileUpload($uploadId: String!) {
    abortCorrespondenceFileUpload(uploadId: $uploadId)
  }
`;

export const DELETE_CORRESPONDENCE_FILE: TypedDocumentNode<
  DeleteCorrespondenceFileMutation,
  DeleteCorrespondenceFileMutationVariables
> = gql`
  mutation deleteCorrespondenceFile($_id: String!) {
    deleteCorrespondenceFile(_id: $_id)
  }
`;
