import gql from 'graphql-tag';

export default gql`
type MehfilCoordinationVisitActionItemType {
  _id: String!
  visitId: String!
  visitLocationId: String!
  locationId: String!
  title: String!
  description: String
  assigneeId: String
  # YYYY-MM-DD
  dueDate: String
  # open, in-progress, done or cancelled
  status: String!
  isOverdue: Boolean!
  completedAt: String
  completedBy: String

  visit: MehfilCoordinationVisitType
  location: MehfilCoordinationVisitPlaceType
  assignee: PersonType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedMehfilCoordinationVisitActionItemType {
  totalResults: Int
  data: [MehfilCoordinationVisitActionItemType]
}

input MehfilCoordinationVisitActionItemFilter {
  statuses: [String!]
  assigneeId: String
  # A city also finds the items of its mehfils.
  locationId: String
  overdue: Boolean
  pageIndex: String
  pageSize: String
}

input MehfilCoordinationVisitActionItemInput {
  title: String!
  description: String
  assigneeId: String
  dueDate: String
}

extend type Query {
  pagedMehfilCoordinationVisitActionItems(
    filter: MehfilCoordinationVisitActionItemFilter
  ): PagedMehfilCoordinationVisitActionItemType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_VISITS, MEHFIL_COORDINATION_MANAGE_VISITS]
    )
}

extend type Mutation {
  createMehfilCoordinationVisitActionItem(
    visitLocationId: String!
    values: MehfilCoordinationVisitActionItemInput!
  ): MehfilCoordinationVisitActionItemType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  updateMehfilCoordinationVisitActionItem(
    _id: String!
    values: MehfilCoordinationVisitActionItemInput!
  ): MehfilCoordinationVisitActionItemType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  setMehfilCoordinationVisitActionItemStatus(
    _id: String!
    status: String!
  ): MehfilCoordinationVisitActionItemType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  deleteMehfilCoordinationVisitActionItem(_id: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])
}
`;
