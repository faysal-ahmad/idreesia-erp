import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateMehfilCoordinationKarkunMutation,
  CreateMehfilCoordinationKarkunMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_KARKUN: TypedDocumentNode<
  CreateMehfilCoordinationKarkunMutation,
  CreateMehfilCoordinationKarkunMutationVariables
> = gql`
  mutation createMehfilCoordinationKarkun(
    $name: String!
    $parentName: String
    $cnicNumber: String
    $contactNumber1: String
    $contactNumber2: String
    $emailAddress: String
    $currentAddress: String
    $permanentAddress: String
    $cityLocationId: String!
    $mehfilLocationId: String
    $bloodGroup: String
    $educationalQualification: String
    $meansOfEarning: String
    $ehadDate: String
    $birthDate: String
    $referenceName: String
  ) {
    createMehfilCoordinationKarkun(
      name: $name
      parentName: $parentName
      cnicNumber: $cnicNumber
      contactNumber1: $contactNumber1
      contactNumber2: $contactNumber2
      emailAddress: $emailAddress
      currentAddress: $currentAddress
      permanentAddress: $permanentAddress
      cityLocationId: $cityLocationId
      mehfilLocationId: $mehfilLocationId
      bloodGroup: $bloodGroup
      educationalQualification: $educationalQualification
      meansOfEarning: $meansOfEarning
      ehadDate: $ehadDate
      birthDate: $birthDate
      referenceName: $referenceName
    ) {
      _id
    }
  }
`;

export default CREATE_KARKUN;
