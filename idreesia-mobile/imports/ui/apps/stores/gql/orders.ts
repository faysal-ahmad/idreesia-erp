import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileStoresOrderByIdQuery,
  MobileStoresOrderByIdQueryVariables,
  MobileStoresPagedOrdersQuery,
  MobileStoresPagedOrdersQueryVariables,
  MobileStoresRequisitionOrdersQuery,
  MobileStoresRequisitionOrdersQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const MOBILE_STORES_PAGED_ORDERS: TypedDocumentNode<
  MobileStoresPagedOrdersQuery,
  MobileStoresPagedOrdersQueryVariables
> = gql`
  query mobileStoresPagedOrders(
    $physicalStoreId: String!
    $search: String
    $requisitionId: String
    $statuses: [String]
    $pageIndex: Int
    $pageSize: Int
  ) {
    pagedStoreOrders(
      physicalStoreId: $physicalStoreId
      search: $search
      requisitionId: $requisitionId
      statuses: $statuses
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        number
        status
        vendorName
        requisitionNumber
        orderDate
        expectedDeliveryDate
      }
    }
  }
`;

export const MOBILE_STORES_REQUISITION_ORDERS: TypedDocumentNode<
  MobileStoresRequisitionOrdersQuery,
  MobileStoresRequisitionOrdersQueryVariables
> = gql`
  query mobileStoresRequisitionOrders($physicalStoreId: String!, $requisitionId: String!) {
    storeOrdersByRequisition(physicalStoreId: $physicalStoreId, requisitionId: $requisitionId) {
      _id
      number
      status
      vendorName
      expectedDeliveryDate
    }
  }
`;

export const MOBILE_STORES_ORDER_BY_ID: TypedDocumentNode<
  MobileStoresOrderByIdQuery,
  MobileStoresOrderByIdQueryVariables
> = gql`
  query mobileStoresOrderById($physicalStoreId: String!, $_id: String!) {
    storeOrderById(physicalStoreId: $physicalStoreId, _id: $_id) {
      _id
      number
      status
      requisitionId
      requisitionNumber
      vendorName
      orderDate
      expectedDeliveryDate
      lines {
        _id
        description
        unit
        quantity
        receivedQuantity
      }
    }
  }
`;
