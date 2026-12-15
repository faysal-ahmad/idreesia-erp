import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CheckSecurityRestrictionsQuery,
  CheckSecurityRestrictionsQueryVariables,
  CreateSecurityRestrictionMutation,
  CreateSecurityRestrictionMutationVariables,
  LiftSecurityRestrictionMutation,
  LiftSecurityRestrictionMutationVariables,
  PagedSecurityRestrictionPeopleQuery,
  PagedSecurityRestrictionsQuery,
  PagedSecurityRestrictionsQueryVariables,
  SecurityRestrictionByIdQuery,
  SecurityRestrictionByIdQueryVariables,
  SecurityRestrictionOverridesQuery,
  SecurityRestrictionOverridesQueryVariables,
  UpdateSecurityRestrictionMutation,
  UpdateSecurityRestrictionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const SECURITY_RESTRICTION_FIELDS = gql`
  fragment SecurityRestrictionFields on SecurityRestrictionType {
    _id
    personId
    name
    cnicNumber
    phoneNumber
    type
    reason
    scope
    incidentIds
    effectiveFrom
    effectiveTo
    status
    state
    liftedAt
    liftedBy
    liftedReason
    version
    fileCount
    person {
      _id
      sharedData {
        name
        cnicNumber
        contactNumber1
        imageThumbnailUrl
      }
      isKarkun
      isEmployee
      isVisitor
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

export const PAGED_SECURITY_RESTRICTIONS: TypedDocumentNode<
  PagedSecurityRestrictionsQuery,
  PagedSecurityRestrictionsQueryVariables
> = gql`
  query pagedSecurityRestrictions(
    $text: String
    $type: String
    $state: String
    $personId: String
    $incidentId: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityRestrictions(
      text: $text
      type: $type
      state: $state
      personId: $personId
      incidentId: $incidentId
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...SecurityRestrictionFields
      }
    }
  }
  ${SECURITY_RESTRICTION_FIELDS}
`;

export const SECURITY_RESTRICTION_BY_ID: TypedDocumentNode<
  SecurityRestrictionByIdQuery,
  SecurityRestrictionByIdQueryVariables
> = gql`
  query securityRestrictionById($_id: String!) {
    securityRestrictionById(_id: $_id) {
      ...SecurityRestrictionFields
      incidents {
        _id
        incidentNo
        title
        occurredAt
        severity
        status
        isRestricted
      }
    }
  }
  ${SECURITY_RESTRICTION_FIELDS}
`;

export const SECURITY_RESTRICTION_OVERRIDES: TypedDocumentNode<
  SecurityRestrictionOverridesQuery,
  SecurityRestrictionOverridesQueryVariables
> = gql`
  query securityRestrictionOverrides($restrictionId: String!) {
    securityRestrictionOverrides(restrictionId: $restrictionId) {
      _id
      at
      by
      cardKind
      cardNumber
      boothId
      booth {
        _id
        name
      }
    }
  }
`;

export const CHECK_SECURITY_RESTRICTIONS: TypedDocumentNode<
  CheckSecurityRestrictionsQuery,
  CheckSecurityRestrictionsQueryVariables
> = gql`
  query checkSecurityRestrictions(
    $personId: String
    $cnicNumber: String
    $phoneNumbers: [String]
  ) {
    checkSecurityRestrictions(
      personId: $personId
      cnicNumber: $cnicNumber
      phoneNumbers: $phoneNumbers
    ) {
      _id
      type
      scope
      reason
      effectiveFrom
      effectiveTo
      personId
      name
      matchedBy
      person {
        _id
        sharedData {
          name
        }
      }
    }
  }
`;

export const CREATE_SECURITY_RESTRICTION: TypedDocumentNode<
  CreateSecurityRestrictionMutation,
  CreateSecurityRestrictionMutationVariables
> = gql`
  mutation createSecurityRestriction(
    $personId: String
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $type: String!
    $reason: String!
    $scope: String!
    $incidentIds: [String]
    $effectiveFrom: String
    $effectiveTo: String
  ) {
    createSecurityRestriction(
      personId: $personId
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      type: $type
      reason: $reason
      scope: $scope
      incidentIds: $incidentIds
      effectiveFrom: $effectiveFrom
      effectiveTo: $effectiveTo
    ) {
      ...SecurityRestrictionFields
    }
  }
  ${SECURITY_RESTRICTION_FIELDS}
`;

export const UPDATE_SECURITY_RESTRICTION: TypedDocumentNode<
  UpdateSecurityRestrictionMutation,
  UpdateSecurityRestrictionMutationVariables
> = gql`
  mutation updateSecurityRestriction(
    $_id: String!
    $version: Int!
    $personId: String
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $type: String!
    $reason: String!
    $scope: String!
    $incidentIds: [String]
    $effectiveFrom: String
    $effectiveTo: String
  ) {
    updateSecurityRestriction(
      _id: $_id
      version: $version
      personId: $personId
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      type: $type
      reason: $reason
      scope: $scope
      incidentIds: $incidentIds
      effectiveFrom: $effectiveFrom
      effectiveTo: $effectiveTo
    ) {
      ...SecurityRestrictionFields
    }
  }
  ${SECURITY_RESTRICTION_FIELDS}
`;

export const LIFT_SECURITY_RESTRICTION: TypedDocumentNode<
  LiftSecurityRestrictionMutation,
  LiftSecurityRestrictionMutationVariables
> = gql`
  mutation liftSecurityRestriction($_id: String!, $reason: String!) {
    liftSecurityRestriction(_id: $_id, reason: $reason) {
      ...SecurityRestrictionFields
    }
  }
  ${SECURITY_RESTRICTION_FIELDS}
`;

const PAGED_SECURITY_RESTRICTION_PEOPLE = gql`
  query pagedSecurityRestrictionPeople(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityRestrictionPeople(
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...PickerPersonFields
      }
    }
  }
  ${PICKER_PERSON_FIELDS}
`;

/** Visitors, karkuns and employees, to put on the list. */
export const securityRestrictionPeopleSource: PersonSearchSource<PagedSecurityRestrictionPeopleQuery> =
  {
    query: PAGED_SECURITY_RESTRICTION_PEOPLE,
    select: data => data.pagedSecurityRestrictionPeople,
    description: 'Showing visitors, karkuns and employees.',
  };

/** Queries to refetch after an entry changes. */
export const SECURITY_RESTRICTION_REFETCH_QUERIES = [
  'pagedSecurityRestrictions',
  'securityRestrictionById',
  'checkSecurityRestrictions',
];
