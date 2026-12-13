import gql from 'graphql-tag';

export default gql`
type VisitorTokenType {
  _id: String
  visitorId: String
  # 'bag' | 'parking'
  tokenType: String
  tokenNumber: String
  baggageDetails: String
  # 'bicycle' | 'motorcycle' | 'car' (parking tokens only)
  vehicleType: String
  registrationNumber: String
  # 'issued' | 'returned' | 'cancelled'
  status: String
  issuedAt: String
  issuedBy: String
  returnedAt: String
  returnedBy: String
  cancelledAt: String
  cancelledBy: String

  refVisitor: PersonType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  # The outstanding token with this type and number, with the visitor holding it.
  securityVisitorByToken(tokenType: String!, tokenNumber: String!): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  issuedVisitorTokensByVisitorId(visitorId: String!): [VisitorTokenType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Every outstanding token of one type, the one issued longest ago first.
  outstandingVisitorTokens(tokenType: String!): [VisitorTokenType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Every token the visitor has been issued, returned ones included, newest first.
  visitorTokensByVisitorId(visitorId: String!): [VisitorTokenType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])
}

extend type Mutation {
  issueBagToken(
    visitorId: String!
    tokenNumber: String!
    baggageDetails: String
  ): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_ISSUE_BAGGAGE_TOKEN])

  issueParkingToken(
    visitorId: String!
    tokenNumber: String!
    vehicleType: String!
    registrationNumber: String
  ): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_ISSUE_PARKING_TOKEN])

  returnBagToken(_id: String!): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_ISSUE_BAGGAGE_TOKEN])

  returnParkingToken(_id: String!): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_ISSUE_PARKING_TOKEN])

  # Voids a token issued by mistake; it stays in the history as cancelled.
  cancelBagToken(_id: String!): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_ISSUE_BAGGAGE_TOKEN])

  cancelParkingToken(_id: String!): VisitorTokenType
  @checkPermissions(permissions: [SECURITY_ISSUE_PARKING_TOKEN])
}
`;
