import gql from 'graphql-tag';

export default gql`
type HrKarkunFileType {
  _id: String
  # competence, training-session, document-revision, ncr or audit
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

type HrKarkunFileUploadType {
  uploadId: String
  # PUT the file here with the Content-Type below.
  url: String
  contentType: String
}

type HrKarkunFileDownloadType {
  url: String
  fileName: String
  mimeType: String
}

extend type Query {
  # The permission of the kind of record is checked in the resolver.
  hrKarkunFiles(ownerType: String!, ownerId: String!): [HrKarkunFileType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  hrKarkunFileDownload(_id: String!, inline: Boolean): HrKarkunFileDownloadType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
}

extend type Mutation {
  # Step 1 of an upload: get a URL, PUT the file to it, then complete.
  createHrKarkunFileUpload(
    ownerType: String!
    ownerId: String!
    fileName: String!
    mimeType: String!
    size: Int!
    name: String
  ): HrKarkunFileUploadType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  completeHrKarkunFileUpload(uploadId: String!): HrKarkunFileType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  abortHrKarkunFileUpload(uploadId: String!): Boolean
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  deleteHrKarkunFile(_id: String!): Boolean
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
}
`;
