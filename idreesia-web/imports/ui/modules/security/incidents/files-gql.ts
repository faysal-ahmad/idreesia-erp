import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AbortSecurityFileUploadMutation,
  AbortSecurityFileUploadMutationVariables,
  CompleteSecurityFileUploadMutation,
  CompleteSecurityFileUploadMutationVariables,
  CreateSecurityFileUploadMutation,
  CreateSecurityFileUploadMutationVariables,
  DeleteSecurityFileMutation,
  DeleteSecurityFileMutationVariables,
  SecurityFileDownloadQuery,
  SecurityFileDownloadQueryVariables,
  SecurityFilesQuery,
  SecurityFilesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const SECURITY_FILES: TypedDocumentNode<SecurityFilesQuery, SecurityFilesQueryVariables> = gql`
  query securityFiles($ownerType: String!, $ownerId: String!) {
    securityFiles(ownerType: $ownerType, ownerId: $ownerId) {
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

export const SECURITY_FILE_DOWNLOAD: TypedDocumentNode<
  SecurityFileDownloadQuery,
  SecurityFileDownloadQueryVariables
> = gql`
  query securityFileDownload($_id: String!, $inline: Boolean) {
    securityFileDownload(_id: $_id, inline: $inline) {
      url
      fileName
      mimeType
    }
  }
`;

export const CREATE_SECURITY_FILE_UPLOAD: TypedDocumentNode<
  CreateSecurityFileUploadMutation,
  CreateSecurityFileUploadMutationVariables
> = gql`
  mutation createSecurityFileUpload(
    $ownerType: String!
    $ownerId: String!
    $fileName: String!
    $mimeType: String!
    $size: Int!
    $name: String
  ) {
    createSecurityFileUpload(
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

export const COMPLETE_SECURITY_FILE_UPLOAD: TypedDocumentNode<
  CompleteSecurityFileUploadMutation,
  CompleteSecurityFileUploadMutationVariables
> = gql`
  mutation completeSecurityFileUpload($uploadId: String!) {
    completeSecurityFileUpload(uploadId: $uploadId) {
      _id
    }
  }
`;

export const ABORT_SECURITY_FILE_UPLOAD: TypedDocumentNode<
  AbortSecurityFileUploadMutation,
  AbortSecurityFileUploadMutationVariables
> = gql`
  mutation abortSecurityFileUpload($uploadId: String!) {
    abortSecurityFileUpload(uploadId: $uploadId)
  }
`;

export const DELETE_SECURITY_FILE: TypedDocumentNode<
  DeleteSecurityFileMutation,
  DeleteSecurityFileMutationVariables
> = gql`
  mutation deleteSecurityFile($_id: String!) {
    deleteSecurityFile(_id: $_id)
  }
`;
