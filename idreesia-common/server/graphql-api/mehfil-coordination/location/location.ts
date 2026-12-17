import gql from 'graphql-tag';

export default gql`
# Mehfil Coordination: the organization locations, owned by Admin. This module
# may change the hierarchy (add, rename and move locations), edit the details of
# a mehfil, and see which committees each location has. Users, observers and
# everything about committees other than these counts stay with Admin.
type MehfilCoordinationLocationCommitteeType {
  _id: String
  name: String
  color: String
  # Coordinators plus members.
  memberCount: Int
  guestCount: Int
  observerCount: Int
}

type MehfilCoordinationLocationType {
  _id: String
  name: String
  type: String
  parentId: String
  allParentIds: [String]
  mehfilDetails: OrgLocationMehfilDetailsType
  # The committees made under this location.
  committees: [MehfilCoordinationLocationCommitteeType]

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allMehfilCoordinationLocations: [MehfilCoordinationLocationType]
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_SETUP_DATA, MEHFIL_COORDINATION_MANAGE_SETUP_DATA]
    )

  mehfilCoordinationLocationById(_id: String!): MehfilCoordinationLocationType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_SETUP_DATA, MEHFIL_COORDINATION_MANAGE_SETUP_DATA]
    )
}

extend type Mutation {
  createMehfilCoordinationLocation(
    name: String!
    type: String!
    parentId: String
  ): MehfilCoordinationLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_SETUP_DATA])

  # Renames the location or moves it, with everything inside it, under another
  # parent. A mehfil's details change only when mehfilDetails is given.
  updateMehfilCoordinationLocation(
    _id: String!
    name: String!
    parentId: String
    mehfilDetails: OrgLocationMehfilDetailsInput
  ): MehfilCoordinationLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_SETUP_DATA])
}
`;
