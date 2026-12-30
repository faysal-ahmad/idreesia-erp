import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateDutyLocationMutation,
  CreateDutyLocationMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_DUTY_LOCATION: TypedDocumentNode<
  CreateDutyLocationMutation,
  CreateDutyLocationMutationVariables
> = gql`
  mutation createDutyLocation(
    $name: String!
    $dutyId: String!
    $latitude: Float
    $longitude: Float
    $attendanceGeofenceMeters: Int
  ) {
    createDutyLocation(
      name: $name
      dutyId: $dutyId
      latitude: $latitude
      longitude: $longitude
      attendanceGeofenceMeters: $attendanceGeofenceMeters
    ) {
      _id
      name
      dutyId
      latitude
      longitude
      attendanceGeofenceMeters
    }
  }
`;

export default CREATE_DUTY_LOCATION;
