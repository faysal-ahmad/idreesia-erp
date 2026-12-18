import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateSecurityLostFoundItemMutation,
  CreateSecurityLostFoundItemMutationVariables,
  DisposeSecurityLostFoundItemMutation,
  DisposeSecurityLostFoundItemMutationVariables,
  MatchSecurityLostFoundItemsMutation,
  MatchSecurityLostFoundItemsMutationVariables,
  PagedSecurityLostFoundItemsQuery,
  PagedSecurityLostFoundItemsQueryVariables,
  ReturnSecurityLostFoundItemMutation,
  ReturnSecurityLostFoundItemMutationVariables,
  SecurityLostFoundItemByIdQuery,
  SecurityLostFoundItemByIdQueryVariables,
  SecurityLostFoundMatchCandidatesQuery,
  SecurityLostFoundMatchCandidatesQueryVariables,
  UnmatchSecurityLostFoundItemMutation,
  UnmatchSecurityLostFoundItemMutationVariables,
  UpdateSecurityLostFoundItemMutation,
  UpdateSecurityLostFoundItemMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_LOST_FOUND_SUMMARY_FIELDS = gql`
  fragment SecurityLostFoundSummaryFields on SecurityLostFoundItemType {
    _id
    itemNo
    kind
    description
    occurredAt
    eventId
    areaId
    locationText
    contactName
    contactPhone
    storedAt
    status
    matchedItemId
    version
    event {
      _id
      name
    }
    area {
      _id
      name
    }
  }
`;

const SECURITY_LOST_FOUND_FIELDS = gql`
  fragment SecurityLostFoundFields on SecurityLostFoundItemType {
    ...SecurityLostFoundSummaryFields
    reportedAt
    reportedBy
    contactCnic
    matchedAt
    matchedBy
    returnedToName
    returnedToCnic
    returnedToPhone
    returnNote
    returnedAt
    returnedBy
    disposalNote
    disposedAt
    disposedBy
    fileCount
    matchedItem {
      ...SecurityLostFoundSummaryFields
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${SECURITY_LOST_FOUND_SUMMARY_FIELDS}
`;

export const PAGED_SECURITY_LOST_FOUND_ITEMS: TypedDocumentNode<
  PagedSecurityLostFoundItemsQuery,
  PagedSecurityLostFoundItemsQueryVariables
> = gql`
  query pagedSecurityLostFoundItems(
    $kind: String
    $statuses: [String]
    $eventId: String
    $areaId: String
    $text: String
    $occurredFrom: String
    $occurredTo: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityLostFoundItems(
      kind: $kind
      statuses: $statuses
      eventId: $eventId
      areaId: $areaId
      text: $text
      occurredFrom: $occurredFrom
      occurredTo: $occurredTo
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...SecurityLostFoundSummaryFields
      }
    }
  }
  ${SECURITY_LOST_FOUND_SUMMARY_FIELDS}
`;

export const SECURITY_LOST_FOUND_ITEM_BY_ID: TypedDocumentNode<
  SecurityLostFoundItemByIdQuery,
  SecurityLostFoundItemByIdQueryVariables
> = gql`
  query securityLostFoundItemById($_id: String!) {
    securityLostFoundItemById(_id: $_id) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

export const SECURITY_LOST_FOUND_MATCH_CANDIDATES: TypedDocumentNode<
  SecurityLostFoundMatchCandidatesQuery,
  SecurityLostFoundMatchCandidatesQueryVariables
> = gql`
  query securityLostFoundMatchCandidates($_id: String!, $text: String) {
    securityLostFoundMatchCandidates(_id: $_id, text: $text) {
      ...SecurityLostFoundSummaryFields
    }
  }
  ${SECURITY_LOST_FOUND_SUMMARY_FIELDS}
`;

export const CREATE_SECURITY_LOST_FOUND_ITEM: TypedDocumentNode<
  CreateSecurityLostFoundItemMutation,
  CreateSecurityLostFoundItemMutationVariables
> = gql`
  mutation createSecurityLostFoundItem(
    $kind: String!
    $description: String!
    $occurredAt: String!
    $eventId: String
    $areaId: String
    $locationText: String
    $contactName: String
    $contactPhone: String
    $contactCnic: String
    $storedAt: String
  ) {
    createSecurityLostFoundItem(
      kind: $kind
      description: $description
      occurredAt: $occurredAt
      eventId: $eventId
      areaId: $areaId
      locationText: $locationText
      contactName: $contactName
      contactPhone: $contactPhone
      contactCnic: $contactCnic
      storedAt: $storedAt
    ) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

export const UPDATE_SECURITY_LOST_FOUND_ITEM: TypedDocumentNode<
  UpdateSecurityLostFoundItemMutation,
  UpdateSecurityLostFoundItemMutationVariables
> = gql`
  mutation updateSecurityLostFoundItem(
    $_id: String!
    $version: Int!
    $description: String!
    $occurredAt: String!
    $eventId: String
    $areaId: String
    $locationText: String
    $contactName: String
    $contactPhone: String
    $contactCnic: String
    $storedAt: String
  ) {
    updateSecurityLostFoundItem(
      _id: $_id
      version: $version
      description: $description
      occurredAt: $occurredAt
      eventId: $eventId
      areaId: $areaId
      locationText: $locationText
      contactName: $contactName
      contactPhone: $contactPhone
      contactCnic: $contactCnic
      storedAt: $storedAt
    ) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

export const MATCH_SECURITY_LOST_FOUND_ITEMS: TypedDocumentNode<
  MatchSecurityLostFoundItemsMutation,
  MatchSecurityLostFoundItemsMutationVariables
> = gql`
  mutation matchSecurityLostFoundItems($_id: String!, $otherId: String!) {
    matchSecurityLostFoundItems(_id: $_id, otherId: $otherId) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

export const UNMATCH_SECURITY_LOST_FOUND_ITEM: TypedDocumentNode<
  UnmatchSecurityLostFoundItemMutation,
  UnmatchSecurityLostFoundItemMutationVariables
> = gql`
  mutation unmatchSecurityLostFoundItem($_id: String!) {
    unmatchSecurityLostFoundItem(_id: $_id) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

export const RETURN_SECURITY_LOST_FOUND_ITEM: TypedDocumentNode<
  ReturnSecurityLostFoundItemMutation,
  ReturnSecurityLostFoundItemMutationVariables
> = gql`
  mutation returnSecurityLostFoundItem(
    $_id: String!
    $returnedToName: String!
    $returnedToCnic: String
    $returnedToPhone: String
    $returnNote: String
    $returnedAt: String
  ) {
    returnSecurityLostFoundItem(
      _id: $_id
      returnedToName: $returnedToName
      returnedToCnic: $returnedToCnic
      returnedToPhone: $returnedToPhone
      returnNote: $returnNote
      returnedAt: $returnedAt
    ) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

export const DISPOSE_SECURITY_LOST_FOUND_ITEM: TypedDocumentNode<
  DisposeSecurityLostFoundItemMutation,
  DisposeSecurityLostFoundItemMutationVariables
> = gql`
  mutation disposeSecurityLostFoundItem($_id: String!, $note: String!) {
    disposeSecurityLostFoundItem(_id: $_id, note: $note) {
      ...SecurityLostFoundFields
    }
  }
  ${SECURITY_LOST_FOUND_FIELDS}
`;

/** Queries to refetch after an item changes. */
export const SECURITY_LOST_FOUND_REFETCH_QUERIES = [
  'pagedSecurityLostFoundItems',
  'securityLostFoundItemById',
  'securityLostFoundMatchCandidates',
];
