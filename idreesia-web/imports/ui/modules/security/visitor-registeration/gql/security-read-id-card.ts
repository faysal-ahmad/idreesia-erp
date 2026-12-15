import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SecurityReadIdCardQuery,
  SecurityReadIdCardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_READ_ID_CARD: TypedDocumentNode<
  SecurityReadIdCardQuery,
  SecurityReadIdCardQueryVariables
> = gql`
  query securityReadIdCard($imageData: String!) {
    securityReadIdCard(imageData: $imageData) {
      status
      textLines
      identityNumber
      name
      fatherName
      husbandName
      gender
      dateOfBirth
      dateOfIssue
      dateOfExpiry
    }
  }
`;

export default SECURITY_READ_ID_CARD;
