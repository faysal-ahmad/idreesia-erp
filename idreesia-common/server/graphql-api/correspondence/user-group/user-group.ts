import gql from 'graphql-tag';

// Correspondence's own user groups (moduleName 'Correspondence'),
// managed from its Permissions page.
export default gql`
type CorrespondenceGroupMember {
  userId: String!
  personId: String
  username: String
  displayName: String
}

type CorrespondenceUserGroup {
  _id: String!
  name: String!
  description: String
  users: [CorrespondenceGroupMember]
}

extend type Query {
  correspondenceUserGroups: [CorrespondenceUserGroup]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_PERMISSIONS, CORRESPONDENCE_MANAGE_PERMISSIONS])
}

extend type Mutation {
  createCorrespondenceUserGroup(name: String!, description: String): CorrespondenceUserGroup
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  updateCorrespondenceUserGroup(_id: String!, name: String!, description: String): CorrespondenceUserGroup
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  deleteCorrespondenceUserGroup(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  addCorrespondenceGroupMember(groupId: String!, karkunId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  removeCorrespondenceGroupMember(groupId: String!, userId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])
}
`;
