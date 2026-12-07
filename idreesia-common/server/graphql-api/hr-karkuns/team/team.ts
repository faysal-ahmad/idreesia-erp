import gql from 'graphql-tag';

export default gql`
type TeamMemberType {
  karkunId: String
  isCoordinator: Boolean
  daysOfWeek: [String]
  karkun: PersonBasicType
}

type TeamAssignmentType {
  dutyId: String
  locationId: String
  shiftId: String
  startDate: String
  location: DutyLocationType
  shift: DutyShiftType
}

type TeamType {
  _id: String
  name: String
  description: String
  dutyId: String
  members: [TeamMemberType]
  duty: DutyType
  assignment: TeamAssignmentType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allTeams: [TeamType]
    @checkPermissions(
      permissions: [
        HR_VIEW_KARKUNS,
        HR_MANAGE_KARKUNS,
        HR_MANAGE_KARKUNS_SETUP_DATA,
        HR_KARKUNS_VIEW_QMS,
        HR_KARKUNS_MANAGE_COMPETENCE,
        HR_KARKUNS_MANAGE_TRAINING,
        HR_KARKUNS_MANAGE_DOCUMENTS,
        HR_KARKUNS_APPROVE_DOCUMENTS,
        HR_KARKUNS_MANAGE_CAPA,
      ]
    )
}

extend type Mutation {
  createTeam(name: String!, description: String, dutyId: String!, locationId: String, shiftId: String): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateTeam(id: String!, name: String!, description: String, dutyId: String!, locationId: String, shiftId: String): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeTeam(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])

  addTeamMember(teamId: String!, karkunId: String!, daysOfWeek: [String!]!): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateTeamMemberDays(teamId: String!, karkunId: String!, daysOfWeek: [String!]!): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeTeamMember(teamId: String!, karkunId: String!): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  addTeamCoordinator(teamId: String!, karkunId: String!): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeTeamCoordinator(teamId: String!, karkunId: String!): TeamType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
}`;
