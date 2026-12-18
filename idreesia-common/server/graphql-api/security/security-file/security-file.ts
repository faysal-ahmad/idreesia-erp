import gql from 'graphql-tag';

export default gql`
type SecurityFileType {
  _id: String
  # incident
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

type SecurityFileUploadType {
  uploadId: String
  # PUT the file here with the Content-Type below.
  url: String
  contentType: String
}

type SecurityFileDownloadType {
  url: String
  fileName: String
  mimeType: String
}

extend type Query {
  # The permission of the kind of record is checked in the resolver.
  securityFiles(ownerType: String!, ownerId: String!): [SecurityFileType]
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  securityFileDownload(_id: String!, inline: Boolean): SecurityFileDownloadType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
}

extend type Mutation {
  # Step 1 of an upload: get a URL, PUT the file to it, then complete.
  createSecurityFileUpload(
    ownerType: String!
    ownerId: String!
    fileName: String!
    mimeType: String!
    size: Int!
    name: String
  ): SecurityFileUploadType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  completeSecurityFileUpload(uploadId: String!): SecurityFileType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  abortSecurityFileUpload(uploadId: String!): Boolean
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  deleteSecurityFile(_id: String!): Boolean
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
}
`;
