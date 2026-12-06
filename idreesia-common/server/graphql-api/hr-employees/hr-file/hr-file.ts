import gql from 'graphql-tag';

export default gql`
type HrFileType {
  _id: String
  # competence, training-session, document-revision, appraisal, ncr, disciplinary or audit
  ownerType: String
  ownerId: String
  name: String
  fileName: String
  mimeType: String
  size: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type HrFileUploadType {
  uploadId: String
  # PUT the file here with the Content-Type below.
  url: String
  contentType: String
}

type HrFileDownloadType {
  url: String
  fileName: String
  mimeType: String
}

extend type Query {
  # The permission of the kind of record is checked in the resolver.
  hrFiles(ownerType: String!, ownerId: String!): [HrFileType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_DOCUMENTS, HR_APPROVE_DOCUMENTS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS, HR_MANAGE_CAPA, HR_MANAGE_DISCIPLINARY])
  hrFileDownload(_id: String!, inline: Boolean): HrFileDownloadType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_DOCUMENTS, HR_APPROVE_DOCUMENTS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS, HR_MANAGE_CAPA, HR_MANAGE_DISCIPLINARY])
}

extend type Mutation {
  # Step 1 of an upload: get a URL, PUT the file to it, then complete.
  createHrFileUpload(
    ownerType: String!
    ownerId: String!
    fileName: String!
    mimeType: String!
    size: Int!
    name: String
  ): HrFileUploadType
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_DOCUMENTS, HR_MANAGE_APPRAISALS, HR_MANAGE_CAPA, HR_MANAGE_DISCIPLINARY])
  completeHrFileUpload(uploadId: String!): HrFileType
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_DOCUMENTS, HR_MANAGE_APPRAISALS, HR_MANAGE_CAPA, HR_MANAGE_DISCIPLINARY])
  abortHrFileUpload(uploadId: String!): Boolean
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_DOCUMENTS, HR_MANAGE_APPRAISALS, HR_MANAGE_CAPA, HR_MANAGE_DISCIPLINARY])
  deleteHrFile(_id: String!): Boolean
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_DOCUMENTS, HR_MANAGE_APPRAISALS, HR_MANAGE_CAPA, HR_MANAGE_DISCIPLINARY])
}
`;
