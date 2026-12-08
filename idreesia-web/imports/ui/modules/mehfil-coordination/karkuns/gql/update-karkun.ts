import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateMehfilCoordinationKarkunMutation,
  UpdateMehfilCoordinationKarkunMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_KARKUN: TypedDocumentNode<
  UpdateMehfilCoordinationKarkunMutation,
  UpdateMehfilCoordinationKarkunMutationVariables
> = gql`
  mutation updateMehfilCoordinationKarkun(
    $_id: String!
    $name: String!
    $parentName: String
    $cnicNumber: String
    $contactNumber1: String
    $contactNumber2: String
    $emailAddress: String
    $currentAddress: String
    $permanentAddress: String
    $bloodGroup: String
    $cityLocationId: String!
    $mehfilLocationId: String
    $educationalQualification: String
    $meansOfEarning: String
    $ehadDate: String
    $birthDate: String
    $deathDate: String
    $referenceName: String
  ) {
    updateMehfilCoordinationKarkun(
      _id: $_id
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
      deathDate: $deathDate
      referenceName: $referenceName
    ) {
      _id
      updatedAt
      updatedBy
    }
  }
`;

export default UPDATE_KARKUN;
