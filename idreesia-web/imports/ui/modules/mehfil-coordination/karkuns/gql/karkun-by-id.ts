import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MehfilCoordinationKarkunByIdQuery,
  MehfilCoordinationKarkunByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const KARKUN_BY_ID: TypedDocumentNode<
  MehfilCoordinationKarkunByIdQuery,
  MehfilCoordinationKarkunByIdQueryVariables
> = gql`
  query mehfilCoordinationKarkunById($_id: String!) {
    mehfilCoordinationKarkunById(_id: $_id) {
      _id
      createdAt
      createdBy
      updatedAt
      updatedBy
      sharedData {
        name
        parentName
        cnicNumber
        imageUrl
        contactNumber1
        contactNumber2
        emailAddress
        currentAddress
        permanentAddress
        bloodGroup
        educationalQualification
        meansOfEarning
        ehadDate
        birthDate
        deathDate
        referenceName
      }
      karkunData {
        cityLocationId
        mehfilLocationId
        cityLocation {
          _id
          name
        }
        mehfilLocation {
          _id
          name
        }
        ehadKarkun
        ehadPermissionDate
        lastTarteebDate
        mehfilRaabta
        msRaabta
      }
    }
  }
`;

export default KARKUN_BY_ID;
