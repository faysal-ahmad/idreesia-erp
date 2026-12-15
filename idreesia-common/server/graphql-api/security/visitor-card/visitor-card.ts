import gql from 'graphql-tag';

export default gql`
type VisitorCardType {
  _id: String
  visitorId: String
  # 'baggage' | 'parking'
  cardType: String
  # The booth it was issued at, if any.
  boothId: String
  boothName: String
  # e.g. 'BAG-2612-0042'
  cardNumber: String
  baggageDetails: String
  # 'bicycle' | 'motorcycle' | 'car' (parking cards only)
  vehicleType: String
  registrationNumber: String
  # Photo of the bags or the vehicle, when one was taken.
  imageUrl: String
  # 'issued' | 'returned' | 'cancelled'
  status: String
  issuedAt: String
  issuedBy: String
  returnedAt: String
  returnedBy: String
  # Who collected it, when not the visitor (each optional).
  returnedToName: String
  returnedToCnicNumber: String
  returnedToImageUrl: String
  cancelledAt: String
  cancelledBy: String

  refVisitor: PersonType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedVisitorCardType {
  totalResults: Int
  data: [VisitorCardType]
}

extend type Query {
  # A card by its _id - what its barcode holds - with the visitor it was issued to.
  visitorCardById(_id: String!): VisitorCardType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # A card by its card number, e.g. 'BAG-2612-0042', in any case.
  visitorCardByNumber(cardNumber: String!): VisitorCardType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  issuedVisitorCardsByVisitorId(visitorId: String!): [VisitorCardType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Baggage Report: every outstanding baggage card, the one issued longest ago first.
  outstandingBaggageCards: [VisitorCardType]
  @checkPermissions(permissions: [SECURITY_VIEW_BAGGAGE_REPORT])

  # Parking Report: every outstanding parking card, the one issued longest ago first.
  outstandingParkingCards: [VisitorCardType]
  @checkPermissions(permissions: [SECURITY_VIEW_PARKING_REPORT])

  # The last 10 cards issued at a booth, whatever became of them since, newest first.
  recentVisitorCardsByBoothId(boothId: String!): [VisitorCardType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # The cards of one type the visitor has been issued, returned ones included:
  # outstanding first, then newest first.
  pagedVisitorCardsByVisitorId(
    visitorId: String!
    cardType: String!
    pageIndex: Int
    pageSize: Int
  ): PagedVisitorCardType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])
}

extend type Mutation {
  # imageData: optional base64 JPEG of the baggage.
  issueBaggageCard(
    visitorId: String!
    boothId: String!
    baggageDetails: String
    imageData: String
  ): VisitorCardType
  @checkPermissions(permissions: [SECURITY_ISSUE_BAGGAGE_CARD])

  issueParkingCard(
    visitorId: String!
    boothId: String!
    vehicleType: String!
    registrationNumber: String
    # Optional base64 JPEG of the vehicle.
    imageData: String
  ): VisitorCardType
  @checkPermissions(permissions: [SECURITY_ISSUE_PARKING_CARD])

  # returnedTo*: optional details of whoever collected it, when not the
  # visitor; returnedToImageData is a base64 JPEG.
  returnBaggageCard(
    _id: String!
    returnedToName: String
    returnedToCnicNumber: String
    returnedToImageData: String
  ): VisitorCardType
  @checkPermissions(permissions: [SECURITY_ISSUE_BAGGAGE_CARD])

  returnParkingCard(
    _id: String!
    returnedToName: String
    returnedToCnicNumber: String
    returnedToImageData: String
  ): VisitorCardType
  @checkPermissions(permissions: [SECURITY_ISSUE_PARKING_CARD])

  # Voids a card issued by mistake; it stays in the history as cancelled.
  cancelBaggageCard(_id: String!): VisitorCardType
  @checkPermissions(permissions: [SECURITY_ISSUE_BAGGAGE_CARD])

  cancelParkingCard(_id: String!): VisitorCardType
  @checkPermissions(permissions: [SECURITY_ISSUE_PARKING_CARD])
}
`;
