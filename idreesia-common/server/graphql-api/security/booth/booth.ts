import gql from 'graphql-tag';

export default gql`
type SecurityBoothType {
  _id: String
  name: String
  code: String
  boothType: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  # Incident reporters pick the booth an incident happened at.
  allSecurityBooths: [SecurityBoothType]
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA, SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_ADD_NIGHT_STAY, SECURITY_ISSUE_BAGGAGE_CARD, SECURITY_ISSUE_PARKING_CARD, SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS, SECURITY_MANAGE_INSPECTIONS])
  securityBoothById(_id: String!): SecurityBoothType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA, SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_ADD_NIGHT_STAY, SECURITY_ISSUE_BAGGAGE_CARD, SECURITY_ISSUE_PARKING_CARD])
}

extend type Mutation {
  createSecurityBooth(name: String!, code: String!, boothType: String!): SecurityBoothType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])

  "Changes a booth's name and code. Its type can't be changed."
  updateSecurityBooth(_id: String!, name: String!, code: String!): SecurityBoothType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])

  removeSecurityBooth(_id: String!): Int
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
}`;
