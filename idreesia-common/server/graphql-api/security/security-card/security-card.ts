import gql from 'graphql-tag';

// Security cards for Multan karkuns and current employees. Slim types: no
// contact, CNIC or employment details.
export default gql`
type SecurityCardPersonType {
  _id: String
  name: String
  imageUrl: String
  imageThumbnailUrl: String
  bloodGroup: String
  dutyNames: [String]
  jobName: String
  cardBarcodeId: String
  cardBarcodeGeneratedAt: String
}

type PagedSecurityCardPersonType {
  data: [SecurityCardPersonType]
  totalResults: Int
}

input SecurityCardPeopleFilter {
  name: String
  dutyId: String
  dutyShiftId: String
  jobId: String
  # 'with' or 'without' a current card.
  card: String
  pageIndex: String
  pageSize: String
}

type SecurityCardType {
  _id: String
  name: String
  imageUrl: String
  bloodGroup: String
  # The duty (karkuns) or job (employees) shown on the card.
  roleName: String
  shiftNames: [String]
  # Meeting cards only: attendance % in the month before the meeting.
  percentage: Int
  barcodeId: String
}

type SecurityCardsType {
  # Meeting cards only: the coming meeting, as yyyy-MM-dd.
  meetingDate: String
  cards: [SecurityCardType]
}

extend type Query {
  # kind: 'karkun' or 'employee'.
  pagedSecurityCardPeople(
    kind: String!
    filter: SecurityCardPeopleFilter
  ): PagedSecurityCardPersonType
    @checkPermissions(permissions: [SECURITY_VIEW_CARDS, SECURITY_MANAGE_CARDS])

  # cardType: 'meeting' or 'identity' (the karkun or employee card).
  securityCards(
    kind: String!
    cardType: String!
    personIds: [String!]!
    dutyId: String
    dutyShiftId: String
  ): SecurityCardsType
    @checkPermissions(permissions: [SECURITY_VIEW_CARDS, SECURITY_MANAGE_CARDS])
}

extend type Mutation {
  # Replaces the people's card barcodes, so their previous cards stop working.
  generateSecurityCards(
    kind: String!
    personIds: [String!]!
  ): [SecurityCardPersonType]
    @checkPermissions(permissions: [SECURITY_MANAGE_CARDS])
}
`;
