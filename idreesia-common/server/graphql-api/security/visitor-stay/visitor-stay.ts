import gql from 'graphql-tag';

export default gql`
type VisitorStayType {
  _id: String
  visitorId: String
  # The booth that issued its card, and the card's number, e.g. 'NS-2612-0042'.
  boothId: String
  cardNumber: String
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

  # The last 10 stays added at a booth, cancelled ones included, newest first.
  recentVisitorStaysByBoothId(boothId: String!): [VisitorStayType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Also opened from the Visitor Report, to see a stay's details.
  visitorStayById(_id: String!): VisitorStayType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS, SECURITY_VIEW_VISITOR_REPORT])

  # A stay by its card's number, e.g. 'NS-2612-0042', in any case.
  visitorStayByNumber(cardNumber: String!): VisitorStayType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  distinctStayAllowedBy: [String]
    @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])
}

extend type Mutation {
  createVisitorStay(
    visitorId: String!
    boothId: String!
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
