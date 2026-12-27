import gql from 'graphql-tag';

export default gql`
type CorrespondenceFileType {
  _id: String!
  fileName: String!
  mimeType: String!
  size: Int!
}

type CorrespondenceFileUploadType {
  uploadId: String!
  # PUT the file here with the Content-Type below.
  url: String!
  contentType: String!
}

type CorrespondenceFileDownloadType {
  url: String!
  fileName: String!
  mimeType: String!
}

extend type Query {
  correspondenceFileDownload(_id: String!, inline: Boolean): CorrespondenceFileDownloadType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
}

extend type Mutation {
  # Files are uploaded before the message is sent: get a URL, PUT the file to
  # it, complete, then pass the upload's id with the message.
  createCorrespondenceFileUpload(inboxId: String!, fileName: String!, mimeType: String!, size: Int!): CorrespondenceFileUploadType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Only the uploader's own unsent files (checked in business logic).
  completeCorrespondenceFileUpload(uploadId: String!): CorrespondenceFileType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  discardCorrespondenceFileUpload(uploadId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}
`;
