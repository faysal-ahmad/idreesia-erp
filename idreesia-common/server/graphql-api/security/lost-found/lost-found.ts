import gql from 'graphql-tag';

export default gql`
type SecurityLostFoundItemType {
  _id: String
  itemNo: String
  # lost or found
  kind: String
  description: String
  occurredAt: String
  reportedAt: String
  reportedBy: String
  eventId: String
  areaId: String
  locationText: String
  contactName: String
  contactPhone: String
  contactCnic: String
  storedAt: String
  # open, matched, returned or disposed
  status: String
  matchedItemId: String
  matchedAt: String
  matchedBy: String
  returnedToName: String
  returnedToCnic: String
  returnedToPhone: String
  returnNote: String
  returnedAt: String
  returnedBy: String
  disposalNote: String
  disposedAt: String
  disposedBy: String
  version: Int

  event: SecurityEventType
  area: SecurityAreaType
  matchedItem: SecurityLostFoundItemType
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedSecurityLostFoundItemType {
  totalResults: Int
  data: [SecurityLostFoundItemType]
}

extend type Query {
  pagedSecurityLostFoundItems(
    kind: String
    statuses: [String]
    eventId: String
    areaId: String
    text: String
    occurredFrom: String
    occurredTo: String
    pageIndex: String
    pageSize: String
  ): PagedSecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  securityLostFoundItemById(_id: String!): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  # Open items of the other kind that could be the same item.
  securityLostFoundMatchCandidates(_id: String!, text: String): [SecurityLostFoundItemType]
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
}

extend type Mutation {
  createSecurityLostFoundItem(
    kind: String!
    description: String!
    occurredAt: String!
    eventId: String
    areaId: String
    locationText: String
    contactName: String
    contactPhone: String
    contactCnic: String
    storedAt: String
  ): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  updateSecurityLostFoundItem(
    _id: String!
    version: Int!
    description: String!
    occurredAt: String!
    eventId: String
    areaId: String
    locationText: String
    contactName: String
    contactPhone: String
    contactCnic: String
    storedAt: String
  ): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  matchSecurityLostFoundItems(_id: String!, otherId: String!): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  unmatchSecurityLostFoundItem(_id: String!): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  returnSecurityLostFoundItem(
    _id: String!
    returnedToName: String!
    returnedToCnic: String
    returnedToPhone: String
    returnNote: String
    returnedAt: String
  ): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
  disposeSecurityLostFoundItem(_id: String!, note: String!): SecurityLostFoundItemType
    @checkPermissions(permissions: [SECURITY_MANAGE_LOST_FOUND])
}
`;
