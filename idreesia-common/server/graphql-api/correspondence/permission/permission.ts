import gql from 'graphql-tag';

// Correspondence's Permissions page: its own permissions only. View
// Permissions reads them; Manage Permissions also changes them.
export default gql`
type CorrespondencePermissionHolder {
  userId: String!
  personId: String
  username: String
  displayName: String
}

type CorrespondencePermissionGroupHolder {
  groupId: String!
  name: String!
}

type CorrespondencePermissionCommitteeHolder {
  committeeId: String!
  name: String!
  locationName: String
}

type CorrespondencePermissionAssignment {
  key: String!
  name: String!
  description: String
  users: [CorrespondencePermissionHolder]
  groups: [CorrespondencePermissionGroupHolder]
  # Committees whose members and coordinators hold the permission.
  committees: [CorrespondencePermissionCommitteeHolder]
}

type CorrespondencePermissionGroup {
  featureKey: String!
  featureName: String!
  permissions: [CorrespondencePermissionAssignment]
}

extend type Query {
  correspondencePermissionAssignments: [CorrespondencePermissionGroup]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_PERMISSIONS, CORRESPONDENCE_MANAGE_PERMISSIONS])

  # Karkuns of Multan with an unlocked user account, to choose from when
  # giving a permission or adding to a group.
  pagedCorrespondencePermissionKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])
}

extend type Mutation {
  addCorrespondencePermissionUser(permissionKey: String!, karkunId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  addCorrespondencePermissionGroup(permissionKey: String!, groupId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  removeCorrespondencePermissionGroup(permissionKey: String!, groupId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  addCorrespondencePermissionCommittee(permissionKey: String!, committeeId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  removeCorrespondencePermissionCommittee(permissionKey: String!, committeeId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])

  removeCorrespondencePermissionUser(permissionKey: String!, userId: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PERMISSIONS])
}
`;
