import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AbortHrKarkunFileUploadMutation,
  AbortHrKarkunFileUploadMutationVariables,
  CompleteHrKarkunFileUploadMutation,
  CompleteHrKarkunFileUploadMutationVariables,
  CreateHrKarkunFileUploadMutation,
  CreateHrKarkunFileUploadMutationVariables,
  DeleteHrKarkunFileMutation,
  DeleteHrKarkunFileMutationVariables,
  HrKarkunFileDownloadQuery,
  HrKarkunFileDownloadQueryVariables,
  HrKarkunFilesQuery,
  HrKarkunFilesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const HR_KARKUN_FILES: TypedDocumentNode<HrKarkunFilesQuery, HrKarkunFilesQueryVariables> = gql`
  query hrKarkunFiles($ownerType: String!, $ownerId: String!) {
    hrKarkunFiles(ownerType: $ownerType, ownerId: $ownerId) {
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

export const HR_KARKUN_FILE_DOWNLOAD: TypedDocumentNode<
  HrKarkunFileDownloadQuery,
  HrKarkunFileDownloadQueryVariables
> = gql`
  query hrKarkunFileDownload($_id: String!, $inline: Boolean) {
    hrKarkunFileDownload(_id: $_id, inline: $inline) {
      url
      fileName
      mimeType
    }
  }
`;

export const CREATE_HR_KARKUN_FILE_UPLOAD: TypedDocumentNode<
  CreateHrKarkunFileUploadMutation,
  CreateHrKarkunFileUploadMutationVariables
> = gql`
  mutation createHrKarkunFileUpload(
    $ownerType: String!
    $ownerId: String!
    $fileName: String!
    $mimeType: String!
    $size: Int!
    $name: String
  ) {
    createHrKarkunFileUpload(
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

export const COMPLETE_HR_KARKUN_FILE_UPLOAD: TypedDocumentNode<
  CompleteHrKarkunFileUploadMutation,
  CompleteHrKarkunFileUploadMutationVariables
> = gql`
  mutation completeHrKarkunFileUpload($uploadId: String!) {
    completeHrKarkunFileUpload(uploadId: $uploadId) {
      _id
    }
  }
`;

export const ABORT_HR_KARKUN_FILE_UPLOAD: TypedDocumentNode<
  AbortHrKarkunFileUploadMutation,
  AbortHrKarkunFileUploadMutationVariables
> = gql`
  mutation abortHrKarkunFileUpload($uploadId: String!) {
    abortHrKarkunFileUpload(uploadId: $uploadId)
  }
`;

export const DELETE_HR_KARKUN_FILE: TypedDocumentNode<
  DeleteHrKarkunFileMutation,
  DeleteHrKarkunFileMutationVariables
> = gql`
  mutation deleteHrKarkunFile($_id: String!) {
    deleteHrKarkunFile(_id: $_id)
  }
`;
