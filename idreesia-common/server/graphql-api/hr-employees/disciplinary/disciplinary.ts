import gql from 'graphql-tag';

export default gql`
type DisciplinaryActionType {
  _id: String
  personId: String
  # verbal-warning, written-warning, show-cause, final-warning, suspension or other
  type: String
  issuedOn: String
  reason: String
  outcome: String
  ncrId: String
  # open or closed
  status: String
  closedOn: String
  closedBy: String

  ncr: NcrType
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# Sensitive: reading needs the same permission as writing.
extend type Query {
  disciplinaryActionsByPersonId(personId: String!): [DisciplinaryActionType]
    @checkPermissions(permissions: [HR_MANAGE_DISCIPLINARY])
}

extend type Mutation {
  createDisciplinaryAction(
    personId: String!
    type: String!
    issuedOn: String
    reason: String!
    ncrId: String
  ): DisciplinaryActionType
    @checkPermissions(permissions: [HR_MANAGE_DISCIPLINARY])
  updateDisciplinaryAction(
    _id: String!
    type: String!
    issuedOn: String
    reason: String!
    ncrId: String
  ): DisciplinaryActionType
    @checkPermissions(permissions: [HR_MANAGE_DISCIPLINARY])
  closeDisciplinaryAction(_id: String!, outcome: String!, closedOn: String): DisciplinaryActionType
    @checkPermissions(permissions: [HR_MANAGE_DISCIPLINARY])
  removeDisciplinaryAction(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_DISCIPLINARY])
}
`;
