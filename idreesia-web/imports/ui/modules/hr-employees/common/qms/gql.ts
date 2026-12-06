import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AbortHrFileUploadMutation,
  AbortHrFileUploadMutationVariables,
  CompleteHrFileUploadMutation,
  CompleteHrFileUploadMutationVariables,
  CreateHrFileUploadMutation,
  CreateHrFileUploadMutationVariables,
  DeleteHrFileMutation,
  DeleteHrFileMutationVariables,
  HrFileDownloadQuery,
  HrFileDownloadQueryVariables,
  HrFilesQuery,
  HrFilesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const HR_FILES: TypedDocumentNode<HrFilesQuery, HrFilesQueryVariables> = gql`
  query hrFiles($ownerType: String!, $ownerId: String!) {
    hrFiles(ownerType: $ownerType, ownerId: $ownerId) {
      _id
      ownerType
      ownerId
      name
      fileName
      mimeType
      size
      createdAt
      createdBy
    }
  }
`;

export const HR_FILE_DOWNLOAD: TypedDocumentNode<
  HrFileDownloadQuery,
  HrFileDownloadQueryVariables
> = gql`
  query hrFileDownload($_id: String!, $inline: Boolean) {
    hrFileDownload(_id: $_id, inline: $inline) {
      url
      fileName
      mimeType
    }
  }
`;

export const CREATE_HR_FILE_UPLOAD: TypedDocumentNode<
  CreateHrFileUploadMutation,
  CreateHrFileUploadMutationVariables
> = gql`
  mutation createHrFileUpload(
    $ownerType: String!
    $ownerId: String!
    $fileName: String!
    $mimeType: String!
    $size: Int!
    $name: String
  ) {
    createHrFileUpload(
      ownerType: $ownerType
      ownerId: $ownerId
      fileName: $fileName
      mimeType: $mimeType
      size: $size
      name: $name
    ) {
      uploadId
      url
      contentType
    }
  }
`;

export const COMPLETE_HR_FILE_UPLOAD: TypedDocumentNode<
  CompleteHrFileUploadMutation,
  CompleteHrFileUploadMutationVariables
> = gql`
  mutation completeHrFileUpload($uploadId: String!) {
    completeHrFileUpload(uploadId: $uploadId) {
      _id
    }
  }
`;

export const ABORT_HR_FILE_UPLOAD: TypedDocumentNode<
  AbortHrFileUploadMutation,
  AbortHrFileUploadMutationVariables
> = gql`
  mutation abortHrFileUpload($uploadId: String!) {
    abortHrFileUpload(uploadId: $uploadId)
  }
`;

export const DELETE_HR_FILE: TypedDocumentNode<
  DeleteHrFileMutation,
  DeleteHrFileMutationVariables
> = gql`
  mutation deleteHrFile($_id: String!) {
    deleteHrFile(_id: $_id)
  }
`;
