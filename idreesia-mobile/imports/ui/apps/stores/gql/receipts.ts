import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileStoresPagedReceiptsQuery,
  MobileStoresPagedReceiptsQueryVariables,
  MobileStoresPostReceiptMutation,
  MobileStoresPostReceiptMutationVariables,
  MobileStoresReceiptByIdQuery,
  MobileStoresReceiptByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const MOBILE_STORES_PAGED_RECEIPTS: TypedDocumentNode<
  MobileStoresPagedReceiptsQuery,
  MobileStoresPagedReceiptsQueryVariables
> = gql`
  query mobileStoresPagedReceipts(
    $physicalStoreId: String!
    $search: String
    $status: String
    $pageIndex: Int
    $pageSize: Int
  ) {
    pagedStoreReceipts(
      physicalStoreId: $physicalStoreId
      search: $search
      status: $status
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        number
        orderNumber
        receivedDate
        status
      }
    }
  }
`;

export const MOBILE_STORES_RECEIPT_BY_ID: TypedDocumentNode<
  MobileStoresReceiptByIdQuery,
  MobileStoresReceiptByIdQueryVariables
> = gql`
  query mobileStoresReceiptById($physicalStoreId: String!, $_id: String!) {
    storeReceiptById(physicalStoreId: $physicalStoreId, _id: $_id) {
      _id
      number
      orderNumber
      receivedDate
      deliveryNoteNo
      notes
      status
      voidReason
      receivedByPerson {
        _id
        sharedData {
          name
        }
      }
      lines {
        _id
        description
        unit
        receivedQuantity
        rejectedQuantity
        remarks
      }
    }
  }
`;

export const MOBILE_STORES_POST_RECEIPT: TypedDocumentNode<
  MobileStoresPostReceiptMutation,
  MobileStoresPostReceiptMutationVariables
> = gql`
  mutation mobileStoresPostReceipt(
    $physicalStoreId: String!
    $orderId: String!
    $receivedDate: String!
    $receivedBy: String
    $deliveryNoteNo: String
    $notes: String
    $lines: [PurchasingReceiptLineInput!]!
  ) {
    postStoreReceipt(
      physicalStoreId: $physicalStoreId
      orderId: $orderId
      receivedDate: $receivedDate
      receivedBy: $receivedBy
      deliveryNoteNo: $deliveryNoteNo
      notes: $notes
      lines: $lines
    ) {
      _id
      number
    }
  }
`;
