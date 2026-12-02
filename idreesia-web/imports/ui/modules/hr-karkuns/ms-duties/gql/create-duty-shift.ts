import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateDutyShiftMutation,
  CreateDutyShiftMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_DUTY_SHIFT: TypedDocumentNode<
  CreateDutyShiftMutation,
  CreateDutyShiftMutationVariables
> = gql`
  mutation createDutyShift(
    $name: String!
    $urduName: String
    $dutyId: String!
    $startTime: String
    $endTime: String
  ) {
    createDutyShift(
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
    }
  }
`;

export default CREATE_DUTY_SHIFT;
