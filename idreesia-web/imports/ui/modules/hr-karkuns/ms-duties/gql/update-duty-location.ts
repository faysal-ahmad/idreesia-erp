import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateDutyLocationMutation,
  UpdateDutyLocationMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_DUTY_LOCATION: TypedDocumentNode<
  UpdateDutyLocationMutation,
  UpdateDutyLocationMutationVariables
> = gql`
  mutation updateDutyLocation(
    $id: String!
    $name: String!
    $dutyId: String!
    $latitude: Float
    $longitude: Float
    $attendanceGeofenceMeters: Int
  ) {
    updateDutyLocation(
      id: $id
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

export default UPDATE_DUTY_LOCATION;
