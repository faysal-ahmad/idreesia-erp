import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SecurityReadCardBarcodeQuery,
  SecurityReadCardBarcodeQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The _id in the QR code (or barcode, on older cards) of a photographed visitor card or night stay card.
const SECURITY_READ_CARD_BARCODE: TypedDocumentNode<
  SecurityReadCardBarcodeQuery,
  SecurityReadCardBarcodeQueryVariables
> = gql`
  query securityReadCardBarcode($imageData: String!) {
    securityReadCardBarcode(imageData: $imageData)
  }
`;

export default SECURITY_READ_CARD_BARCODE;
