import gql from 'graphql-tag';

// Mehfil Coordination's own user groups (moduleName 'Mehfil Coordination'),
// managed from its Permissions page.
export default gql`
type MehfilCoordinationGroupMember {
  userId: String!
  personId: String
  username: String
  displayName: String
}

type MehfilCoordinationUserGroup {
  _id: String!
  name: String!
  description: String
  users: [MehfilCoordinationGroupMember]
}

extend type Query {
  mehfilCoordinationUserGroups: [MehfilCoordinationUserGroup]
    @checkPermissions(permissions: [MEHFIL_COORDINATION_VIEW_PERMISSIONS, MEHFIL_COORDINATION_MANAGE_PERMISSIONS])
}

extend type Mutation {
  createMehfilCoordinationUserGroup(name: String!, description: String): MehfilCoordinationUserGroup
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  updateMehfilCoordinationUserGroup(_id: String!, name: String!, description: String): MehfilCoordinationUserGroup
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  deleteMehfilCoordinationUserGroup(_id: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  addMehfilCoordinationGroupMember(groupId: String!, karkunId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  removeMehfilCoordinationGroupMember(groupId: String!, userId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])
}
`;
