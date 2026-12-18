import gql from 'graphql-tag';

// Mehfil Coordination's visits: trips to one or more cities and mehfils.
// Calendar dates are YYYY-MM-DD, times HH:mm.
export default gql`
type MehfilCoordinationVisitTravellerType {
  personId: String!
  isLead: Boolean!
  person: PersonType
}

type MehfilCoordinationVisitPersonType {
  personId: String!
  # Empty until it is recorded whether they were met.
  met: Boolean
  person: PersonType
}

type MehfilCoordinationVisitPlaceType {
  _id: String!
  name: String
  # city or mehfil
  type: String
  # The city of a mehfil.
  cityName: String
}

type MehfilCoordinationVisitLocationType {
  _id: String!
  visitId: String!
  locationId: String!
  location: MehfilCoordinationVisitPlaceType
  visitDate: String!
  visitTime: String
  people: [MehfilCoordinationVisitPersonType!]!
  othersMet: String
  remarks: String
  # planned, visited or skipped
  status: String!
  skipReason: String
  notes: String
  notesUpdatedAt: String
  notesUpdatedBy: String
  version: Int!

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type MehfilCoordinationVisitType {
  _id: String!
  title: String!
  purpose: String
  startDate: String!
  endDate: String!
  travelArrangements: String
  travellers: [MehfilCoordinationVisitTravellerType!]!
  # planned, completed or cancelled
  status: String!
  # The status with planned split by today's date: upcoming, in-progress,
  # to-be-completed, completed or cancelled.
  phase: String!
  completedAt: String
  completedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int!

  # In the order they are visited.
  locations: [MehfilCoordinationVisitLocationType!]!
  openActionItemCount: Int!
  actionItems: [MehfilCoordinationVisitActionItemType!]!

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedMehfilCoordinationVisitType {
  totalResults: Int
  data: [MehfilCoordinationVisitType]
}

input MehfilCoordinationVisitFilter {
  text: String
  phases: [String!]
  # A city also finds visits to its mehfils.
  locationId: String
  travellerId: String
  dateFrom: String
  dateTo: String
  pageIndex: String
  pageSize: String
}

input MehfilCoordinationVisitTravellerInput {
  personId: String!
  isLead: Boolean
}

input MehfilCoordinationVisitInput {
  title: String!
  purpose: String
  startDate: String!
  endDate: String!
  travelArrangements: String
  travellers: [MehfilCoordinationVisitTravellerInput!]
}

input MehfilCoordinationVisitLocationInput {
  locationId: String!
  visitDate: String!
  visitTime: String
  personIds: [String!]
  othersMet: String
  remarks: String
}

extend type Query {
  mehfilCoordinationVisitById(_id: String!): MehfilCoordinationVisitType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_VISITS, MEHFIL_COORDINATION_MANAGE_VISITS]
    )

  pagedMehfilCoordinationVisits(filter: MehfilCoordinationVisitFilter): PagedMehfilCoordinationVisitType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_VISITS, MEHFIL_COORDINATION_MANAGE_VISITS]
    )

  # Every visit with a day between the two dates.
  mehfilCoordinationVisitCalendar(dateFrom: String!, dateTo: String!): [MehfilCoordinationVisitType!]
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_VISITS, MEHFIL_COORDINATION_MANAGE_VISITS]
    )

  # Team members who are still karkuns, to pick as travellers.
  pagedMehfilCoordinationVisitTravellerKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_VISITS, MEHFIL_COORDINATION_MANAGE_VISITS]
    )

  # Karkuns to pick as people to meet and assignees; with a location, only
  # those of that city or mehfil.
  pagedMehfilCoordinationVisitKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    locationId: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_VISITS, MEHFIL_COORDINATION_MANAGE_VISITS]
    )
}

extend type Mutation {
  createMehfilCoordinationVisit(values: MehfilCoordinationVisitInput!): MehfilCoordinationVisitType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  updateMehfilCoordinationVisit(
    _id: String!
    version: Int!
    values: MehfilCoordinationVisitInput!
  ): MehfilCoordinationVisitType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  completeMehfilCoordinationVisit(_id: String!): MehfilCoordinationVisitType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  cancelMehfilCoordinationVisit(_id: String!, reason: String!): MehfilCoordinationVisitType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  reopenMehfilCoordinationVisit(_id: String!): MehfilCoordinationVisitType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  deleteMehfilCoordinationVisit(_id: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  addMehfilCoordinationVisitLocation(
    visitId: String!
    values: MehfilCoordinationVisitLocationInput!
  ): MehfilCoordinationVisitLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  updateMehfilCoordinationVisitLocation(
    _id: String!
    version: Int!
    values: MehfilCoordinationVisitLocationInput!
  ): MehfilCoordinationVisitLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  # A reason is needed to skip a location.
  setMehfilCoordinationVisitLocationStatus(
    _id: String!
    status: String!
    reason: String
  ): MehfilCoordinationVisitLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  setMehfilCoordinationVisitPersonMet(
    _id: String!
    personId: String!
    met: Boolean
  ): MehfilCoordinationVisitLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  # previousUpdatedAt is the notesUpdatedAt the writer started from.
  setMehfilCoordinationVisitLocationNotes(
    _id: String!
    notes: String
    previousUpdatedAt: String
  ): MehfilCoordinationVisitLocationType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])

  removeMehfilCoordinationVisitLocation(_id: String!): Boolean
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_VISITS])
}
`;
