import gql from 'graphql-tag';

export default gql`
# Mehfil Coordination: the karkuns currently on the team, who go on visits.
# Being on the team gives no access to the module; permissions do that.
type MehfilCoordinationTeamMemberType {
  _id: String!
  personId: String!
  person: PersonType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allMehfilCoordinationTeamMembers: [MehfilCoordinationTeamMemberType]
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_SETUP_DATA, MEHFIL_COORDINATION_MANAGE_SETUP_DATA]
    )

  # Karkuns of any city, to put on the team.
  pagedMehfilCoordinationTeamKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_SETUP_DATA])
}

extend type Mutation {
  addMehfilCoordinationTeamMember(personId: String!): MehfilCoordinationTeamMemberType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_SETUP_DATA])

  removeMehfilCoordinationTeamMember(personId: String!): Int
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_SETUP_DATA])
}
`;
