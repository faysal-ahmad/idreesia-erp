import gql from 'graphql-tag';

export default gql`
enum ChatGroupStatus {
  ACTIVE
  DISCUSSIONS_OFF
  NOT_IN_ENVIRONMENT
  MISSING_IN_CHAT
}

"A private group on the shared chat server, and the committee here that uses it."
type ChatGroupUsageType {
  chatGroupId: String!
  name: String!
  status: ChatGroupStatus!
  archived: Boolean!
  committeeId: String
  committeeName: String
  locationName: String
  memberCount: Int
  createdAt: String
  "Total size of the group's files, in bytes. Null when this ERP's chat account can't read them."
  fileBytes: Float
}

extend type Query {
  chatGroupsUsage: [ChatGroupUsageType!]
    @checkPermissions(permissions: [ADMIN_VIEW_CHAT_GROUPS])
}
`;
