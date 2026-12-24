import gql from 'graphql-tag';

export default gql`
type DutyLocationType {
  _id: String
  dutyId: String
  name: String
  latitude: Float
  longitude: Float
  attendanceGeofenceMeters: Int

  duty: DutyType
  canDelete: Boolean

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allDutyLocations: [DutyLocationType]
    @checkPermissions(permissions: [HR_VIEW_KARKUNS, HR_MANAGE_KARKUNS, HR_VIEW_KARKUNS_SETUP_DATA, HR_MANAGE_KARKUNS_SETUP_DATA, HR_KARKUNS_VIEW_TIME_ATTENDANCE])
}

extend type Mutation {
  createDutyLocation(
    name: String!
    dutyId: String!
    latitude: Float
    longitude: Float
    attendanceGeofenceMeters: Int
  ): DutyLocationType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateDutyLocation(
    id: String!
    name: String!
    dutyId: String!
    latitude: Float
    longitude: Float
    attendanceGeofenceMeters: Int
  ): DutyLocationType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeDutyLocation(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
}
`;
