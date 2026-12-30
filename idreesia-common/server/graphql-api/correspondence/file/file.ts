import gql from 'graphql-tag';

export default gql`
# A file kept with a conversation that has a letter, such as a scan of it.
type CorrespondenceFileType {
  _id: String!
  conversationId: String!
  fileName: String!
  mimeType: String!
  size: Int!
  createdAt: String!
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type CorrespondenceFileUploadType {
  uploadId: String!
  # PUT the file here with the Content-Type below.
  url: String!
  contentType: String!
}

extend type Query {
  correspondenceFiles(conversationId: String!): [CorrespondenceFileType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # A link that works for a few minutes. inline shows the file instead of saving it.
  correspondenceFileLink(_id: String!, inline: Boolean!): String
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
}

extend type Mutation {
  # Step 1 of an upload: get a URL, PUT the file to it, then complete.
  createCorrespondenceFileUpload(conversationId: String!, fileName: String!, mimeType: String!, size: Int!): CorrespondenceFileUploadType
    @checkPermissions(permissions: [CORRESPONDENCE_TRANSCRIBE_LETTERS])
  completeCorrespondenceFileUpload(uploadId: String!): CorrespondenceFileType
    @checkPermissions(permissions: [CORRESPONDENCE_TRANSCRIBE_LETTERS])
  abortCorrespondenceFileUpload(uploadId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_TRANSCRIBE_LETTERS])
  deleteCorrespondenceFile(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_TRANSCRIBE_LETTERS])
}
`;
