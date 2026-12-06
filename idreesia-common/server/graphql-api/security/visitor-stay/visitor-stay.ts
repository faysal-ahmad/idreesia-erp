import gql from 'graphql-tag';

export default gql`
type VisitorStayType {
  _id: String
  visitorId: String
  fromDate: String
  toDate: String
  numOfDays: Float
  stayReason: String
  stayAllowedBy: String
  dutyId: String
  shiftId: String
  cancelledDate: String

  isValid: Boolean
  isExpired: Boolean
  refVisitor: PersonType
  dutyName: String
  shiftName: String
  dutyShiftName: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedVisitorStayType {
  totalResults: Int
  data: [VisitorStayType]
}

extend type Query {
  pagedVisitorStays(queryString: String!): PagedVisitorStayType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  pagedVisitorStaysByVisitorId(visitorId: String!): PagedVisitorStayType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  visitorStayById(_id: String!): VisitorStayType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  distinctStayAllowedBy: [String]
    @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])
}

extend type Mutation {
  createVisitorStay(
    visitorId: String!
    numOfDays: Float!
    stayReason: String
    stayAllowedBy: String
    dutyId: String
    shiftId: String
  ): VisitorStayType
  @checkPermissions(permissions: [SECURITY_ADD_NIGHT_STAY])

  updateVisitorStay(
    _id: String!
    fromDate: String!
    toDate: String!
    stayReason: String
    stayAllowedBy: String
    dutyId: String
    shiftId: String
  ): VisitorStayType
  @checkPermissions(permissions: [SECURITY_EDIT_VISITORS])

  fixNameSpelling(existingSpelling: String!, newSpelling: String!): Int
  @checkPermissions(permissions: [SECURITY_EDIT_VISITORS])

  cancelVisitorStay(_id: String!): VisitorStayType
  @checkPermissions(permissions: [SECURITY_EDIT_VISITORS])
}
`;
