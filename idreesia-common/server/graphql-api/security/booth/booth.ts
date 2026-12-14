import gql from 'graphql-tag';

export default gql`
type SecurityBoothType {
  _id: String
  name: String
  boothType: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allSecurityBooths: [SecurityBoothType]
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA, SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_ADD_NIGHT_STAY, SECURITY_ISSUE_BAGGAGE_TOKEN, SECURITY_ISSUE_PARKING_TOKEN])
  securityBoothById(_id: String!): SecurityBoothType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA, SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_ADD_NIGHT_STAY, SECURITY_ISSUE_BAGGAGE_TOKEN, SECURITY_ISSUE_PARKING_TOKEN])
}

extend type Mutation {
  createSecurityBooth(name: String!, boothType: String!): SecurityBoothType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])

  "Renames a booth. A booth's type can't be changed."
  updateSecurityBooth(_id: String!, name: String!): SecurityBoothType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])

  removeSecurityBooth(_id: String!): Int
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
}`;
