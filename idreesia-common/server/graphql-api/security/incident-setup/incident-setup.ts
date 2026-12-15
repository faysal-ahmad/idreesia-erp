import gql from 'graphql-tag';

export default gql`
type SecurityIncidentCategoryType {
  _id: String
  name: String
  description: String
  # low, medium, high or critical; pre-filled on a new incident.
  defaultSeverity: String
  # Set on categories the system relies on, which can't be deleted.
  systemKey: String
  isActive: Boolean
  # How many incidents use it.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type SecurityAreaType {
  _id: String
  name: String
  description: String
  isActive: Boolean
  # How many incidents happened there.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allSecurityIncidentCategories: [SecurityIncidentCategoryType]
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA, SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS])
  allSecurityAreas: [SecurityAreaType]
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA, SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_MANAGE_LOST_FOUND, SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS, SECURITY_MANAGE_INSPECTIONS])
}

extend type Mutation {
  createSecurityIncidentCategory(
    name: String!
    description: String
    defaultSeverity: String!
    isActive: Boolean!
  ): SecurityIncidentCategoryType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
  updateSecurityIncidentCategory(
    _id: String!
    name: String!
    description: String
    defaultSeverity: String!
    isActive: Boolean!
  ): SecurityIncidentCategoryType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
  removeSecurityIncidentCategory(_id: String!): Int
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])

  createSecurityArea(name: String!, description: String, isActive: Boolean!): SecurityAreaType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
  updateSecurityArea(
    _id: String!
    name: String!
    description: String
    isActive: Boolean!
  ): SecurityAreaType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
  removeSecurityArea(_id: String!): Int
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
}
`;
