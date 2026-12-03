import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileStoresPagedRequisitionsQuery,
  MobileStoresPagedRequisitionsQueryVariables,
  MobileStoresRequisitionByIdQuery,
  MobileStoresRequisitionByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const MOBILE_STORES_PAGED_REQUISITIONS: TypedDocumentNode<
  MobileStoresPagedRequisitionsQuery,
  MobileStoresPagedRequisitionsQueryVariables
> = gql`
  query mobileStoresPagedRequisitions(
    $physicalStoreId: String!
    $search: String
    $status: String
    $statuses: [String]
    $pageIndex: Int
    $pageSize: Int
  ) {
    pagedStoreRequisitions(
      physicalStoreId: $physicalStoreId
      search: $search
      status: $status
      statuses: $statuses
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        number
        title
        status
        neededBy
        requestedByPerson {
          _id
          sharedData {
            name
          }
        }
      }
    }
  }
`;

export const MOBILE_STORES_REQUISITION_BY_ID: TypedDocumentNode<
  MobileStoresRequisitionByIdQuery,
  MobileStoresRequisitionByIdQueryVariables
> = gql`
  query mobileStoresRequisitionById($physicalStoreId: String!, $_id: String!) {
    storeRequisitionById(physicalStoreId: $physicalStoreId, _id: $_id) {
      _id
      number
      title
      purpose
      status
      neededBy
      rejectionReason
      requestedByPerson {
        _id
        sharedData {
          name
        }
      }
      lines {
        _id
        description
        unit
        quantity
      }
    }
  }
`;
