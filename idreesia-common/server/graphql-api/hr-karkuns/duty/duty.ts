import gql from 'graphql-tag';

export default gql`
type DutyType {
  _id: String
  name: String
  urduName: String
  isMehfilDuty: Boolean
  description: String
  # The competencies karkuns on this duty need (karkun quality records).
  requirements: [HrKarkunDutyRequirementType]

  shifts: [DutyShiftType]
  locations: [DutyLocationType]
  canDelete: Boolean

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allMSDuties: [DutyType]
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
  createDuty(name: String!, urduName: String, isMehfilDuty: Boolean!, description: String): DutyType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateDuty(id: String!, name: String!, urduName: String, description: String): DutyType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeDuty(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
}
`;
