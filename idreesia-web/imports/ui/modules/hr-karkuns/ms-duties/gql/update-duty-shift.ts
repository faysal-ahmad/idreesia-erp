import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateDutyShiftMutation,
  UpdateDutyShiftMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_DUTY_SHIFT: TypedDocumentNode<
  UpdateDutyShiftMutation,
  UpdateDutyShiftMutationVariables
> = gql`
  mutation updateDutyShift(
    $_id: String!
    $name: String!
    $urduName: String
    $dutyId: String!
    $startTime: String
    $endTime: String
  ) {
    updateDutyShift(
      _id: $_id
      name: $name
      urduName: $urduName
      dutyId: $dutyId
      startTime: $startTime
      endTime: $endTime
    ) {
      _id
      name
      urduName
      dutyId
      startTime
      endTime
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export default UPDATE_DUTY_SHIFT;
