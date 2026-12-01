import gql from 'graphql-tag';

// Jobs owned by HR - Employees, read by the Security module. HR itself uses
// allJobs. Keep this type free of people and audit fields.
export default gql`
type ReferenceJobType {
  _id: String
  name: String
}

extend type Query {
  # Consumers: Security cards.
  referenceJobs: [ReferenceJobType]
    @checkPermissions(permissions: [SECURITY_VIEW_CARDS, SECURITY_MANAGE_CARDS])
}
`;
