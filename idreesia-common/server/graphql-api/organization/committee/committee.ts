import gql from 'graphql-tag';

export default gql`
type CommitteeMemberType {
  karkunId: String
  # member, coordinator, guest or observer.
  role: String
  isCoordinator: Boolean
  karkun: PersonBasicType
  # The person has an ERP user.
  hasLoginAccount: Boolean
  # That user has a chat account.
  hasChatAccount: Boolean
  # That chat account is in the committee's discussion group. Null when
  # Discussions is not enabled (or chat could not be reached).
  hasDiscussionAccess: Boolean
}

type CommitteeFeatureType {
  key: String
  name: String
  description: String
  category: String
}

type CommitteeMembersPageType {
  totalResults: Int
  data: [CommitteeMemberType]
}

# The minimal view of a committee that other modules' data may expose (e.g. a
# duty's committee). No members or other nested objects.
type CommitteeBasicType {
  _id: String
  name: String
  color: String
  description: String
}

type CommitteeType {
  _id: String
  name: String
  color: String
  description: String
  members: [CommitteeMemberType]
  # Coordinators plus members.
  memberCount: Int
  guestCount: Int
  observerCount: Int
  features: [String]
  # The location this committee belongs to.
  locationId: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  committeeById(id: String!): CommitteeType
    @checkPermissions(permissions: [ADMIN_VIEW_COMMITTEES, ADMIN_MANAGE_COMMITTEES])
  # The committees made under a location.
  committeesByLocationId(locationId: String!): [CommitteeType]
    @checkPermissions(permissions: [ADMIN_VIEW_COMMITTEES, ADMIN_MANAGE_COMMITTEES])
  # One page of the members with any of the given roles, coordinators first
  # and then by name.
  committeeMembers(
    committeeId: String!
    roles: [String!]!
    pageIndex: Int!
    pageSize: Int!
  ): CommitteeMembersPageType
    @checkPermissions(permissions: [ADMIN_VIEW_COMMITTEES, ADMIN_MANAGE_COMMITTEES])
  allCommitteeFeatures: [CommitteeFeatureType]
    @checkPermissions(permissions: [ADMIN_VIEW_COMMITTEES, ADMIN_MANAGE_COMMITTEES])
}

extend type Mutation {
  # locationId is the location the committee belongs to. features are the
  # keys of the features to enable on the new committee; includeSampleData
  # adds sample records for them.
  createCommittee(
    name: String!
    color: String
    description: String
    locationId: String!
    features: [String!]
    includeSampleData: Boolean
  ): CommitteeType
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  updateCommittee(id: String!, name: String!, color: String, description: String): CommitteeType
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  # Changes only the committee's location; nothing else about it changes.
  moveCommittee(committeeId: String!, locationId: String!): CommitteeType
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  removeCommittee(_id: String!): Int
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])

  # role defaults to member.
  addCommitteeMember(committeeId: String!, karkunId: String!, role: String): CommitteeType
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  removeCommitteeMember(committeeId: String!, karkunId: String!): CommitteeType
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  setCommitteeMemberRole(committeeId: String!, karkunId: String!, role: String!): CommitteeType
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])

  enableCommitteeFeature(committeeId: String!, featureKey: String!): Boolean!
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  disableCommitteeFeature(committeeId: String!, featureKey: String!): Boolean!
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
  setCommitteeMemberDiscussionAccess(
    committeeId: String!
    karkunId: String!
    hasAccess: Boolean!
  ): Boolean
    @checkPermissions(permissions: [ADMIN_MANAGE_COMMITTEES])
}`;
