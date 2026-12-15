import gql from 'graphql-tag';

export default gql`
type SecurityRestrictionType {
  _id: String
  # A person on record; otherwise name, cnicNumber and phoneNumber.
  personId: String
  name: String
  cnicNumber: String
  phoneNumber: String
  # banned or watch
  type: String
  reason: String
  # all-premises or events-only
  scope: String
  incidentIds: [String]
  effectiveFrom: String
  effectiveTo: String
  # active or lifted, as stored; see state.
  status: String
  liftedAt: String
  liftedBy: String
  liftedReason: String
  version: Int

  # upcoming, active, expired or lifted, today.
  state: String
  person: PersonType
  # The linked incidents the user may see (none without an incident permission).
  incidents: [SecurityIncidentType]
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedSecurityRestrictionType {
  totalResults: Int
  data: [SecurityRestrictionType]
}

# A restriction in force that matches the person being registered or issued a card.
type SecurityRestrictionMatchType {
  _id: String
  type: String
  scope: String
  reason: String
  effectiveFrom: String
  effectiveTo: String
  personId: String
  name: String
  # person, cnic or phone
  matchedBy: String
  person: PersonType
}

# A card issued to someone on the list, despite the warning.
type SecurityRestrictionOverrideType {
  _id: String
  at: String
  by: String
  personId: String
  # night-stay, baggage or parking
  cardKind: String
  cardId: String
  cardNumber: String
  boothId: String
  booth: SecurityBoothType
}

extend type Query {
  pagedSecurityRestrictions(
    text: String
    type: String
    state: String
    personId: String
    incidentId: String
    pageIndex: String
    pageSize: String
  ): PagedSecurityRestrictionType
    @checkPermissions(permissions: [SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS])
  securityRestrictionById(_id: String!): SecurityRestrictionType
    @checkPermissions(permissions: [SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS])
  securityRestrictionOverrides(restrictionId: String!): [SecurityRestrictionOverrideType]
    @checkPermissions(permissions: [SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS])

  # Whoever registers visitors or issues cards is warned about people on the list.
  checkSecurityRestrictions(
    personId: String
    cnicNumber: String
    phoneNumbers: [String]
  ): [SecurityRestrictionMatchType]
    @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS, SECURITY_ADD_NIGHT_STAY, SECURITY_ISSUE_BAGGAGE_CARD, SECURITY_ISSUE_PARKING_CARD, SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS])

  # Visitors, karkuns and employees, to put on the list.
  pagedSecurityRestrictionPeople(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [SECURITY_MANAGE_RESTRICTIONS])
}

extend type Mutation {
  createSecurityRestriction(
    personId: String
    name: String
    cnicNumber: String
    phoneNumber: String
    type: String!
    reason: String!
    scope: String!
    incidentIds: [String]
    effectiveFrom: String
    effectiveTo: String
  ): SecurityRestrictionType
    @checkPermissions(permissions: [SECURITY_MANAGE_RESTRICTIONS])
  updateSecurityRestriction(
    _id: String!
    version: Int!
    personId: String
    name: String
    cnicNumber: String
    phoneNumber: String
    type: String!
    reason: String!
    scope: String!
    incidentIds: [String]
    effectiveFrom: String
    effectiveTo: String
  ): SecurityRestrictionType
    @checkPermissions(permissions: [SECURITY_MANAGE_RESTRICTIONS])
  liftSecurityRestriction(_id: String!, reason: String!): SecurityRestrictionType
    @checkPermissions(permissions: [SECURITY_MANAGE_RESTRICTIONS])
}
`;
