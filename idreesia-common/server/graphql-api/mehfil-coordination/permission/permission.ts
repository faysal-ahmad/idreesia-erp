import gql from 'graphql-tag';

// Mehfil Coordination's Permissions page: its own permissions only. View
// Permissions reads them; Manage Permissions also changes them.
export default gql`
type MehfilCoordinationPermissionHolder {
  userId: String!
  personId: String
  username: String
  displayName: String
}

type MehfilCoordinationPermissionGroupHolder {
  groupId: String!
  name: String!
}

type MehfilCoordinationPermissionCommitteeHolder {
  committeeId: String!
  name: String!
  locationName: String
}

type MehfilCoordinationPermissionAssignment {
  key: String!
  name: String!
  description: String
  users: [MehfilCoordinationPermissionHolder]
  groups: [MehfilCoordinationPermissionGroupHolder]
  # Committees whose members and coordinators hold the permission.
  committees: [MehfilCoordinationPermissionCommitteeHolder]
}

type MehfilCoordinationPermissionGroup {
  featureKey: String!
  featureName: String!
  permissions: [MehfilCoordinationPermissionAssignment]
}

extend type Query {
  mehfilCoordinationPermissionAssignments: [MehfilCoordinationPermissionGroup]
    @checkPermissions(permissions: [MEHFIL_COORDINATION_VIEW_PERMISSIONS, MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  # Karkuns of any city with an unlocked user account, to choose from when
  # giving a permission or adding to a group.
  pagedMehfilCoordinationPermissionKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])
}

extend type Mutation {
  addMehfilCoordinationPermissionUser(permissionKey: String!, karkunId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  addMehfilCoordinationPermissionGroup(permissionKey: String!, groupId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  removeMehfilCoordinationPermissionGroup(permissionKey: String!, groupId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  addMehfilCoordinationPermissionCommittee(permissionKey: String!, committeeId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  removeMehfilCoordinationPermissionCommittee(permissionKey: String!, committeeId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])

  removeMehfilCoordinationPermissionUser(permissionKey: String!, userId: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_PERMISSIONS])
}
`;
