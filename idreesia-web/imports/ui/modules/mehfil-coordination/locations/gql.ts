import gql from 'graphql-tag';
import type { ApolloCache, TypedDocumentNode } from '@apollo/client';
import type {
  AllMehfilCoordinationLocationsQuery,
  AllMehfilCoordinationLocationsQueryVariables,
  CreateMehfilCoordinationLocationMutation,
  CreateMehfilCoordinationLocationMutationVariables,
  MehfilCoordinationLocationByIdQuery,
  MehfilCoordinationLocationByIdQueryVariables,
  UpdateMehfilCoordinationLocationMutation,
  UpdateMehfilCoordinationLocationMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const ALL_LOCATIONS: TypedDocumentNode<
  AllMehfilCoordinationLocationsQuery,
  AllMehfilCoordinationLocationsQueryVariables
> = gql`
  query allMehfilCoordinationLocations {
    allMehfilCoordinationLocations {
      _id
      name
      type
      parentId
      allParentIds
      committees {
        _id
        name
      }
    }
  }
`;

export const LOCATION_BY_ID: TypedDocumentNode<
  MehfilCoordinationLocationByIdQuery,
  MehfilCoordinationLocationByIdQueryVariables
> = gql`
  query mehfilCoordinationLocationById($_id: String!) {
    mehfilCoordinationLocationById(_id: $_id) {
      _id
      name
      type
      parentId
      mehfilDetails {
        address
        mehfilStartYear
        timingDetails
        lcdAvailability
        tabAvailability
        otherMehfilDetails
        latitude
        longitude
        attendanceGeofenceMeters
      }
      committees {
        _id
        name
        color
        memberCount
        guestCount
        observerCount
      }
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const CREATE_LOCATION: TypedDocumentNode<
  CreateMehfilCoordinationLocationMutation,
  CreateMehfilCoordinationLocationMutationVariables
> = gql`
  mutation createMehfilCoordinationLocation(
    $name: String!
    $type: String!
    $parentId: String
  ) {
    createMehfilCoordinationLocation(
      name: $name
      type: $type
      parentId: $parentId
    ) {
      _id
      name
    }
  }
`;

export const UPDATE_LOCATION: TypedDocumentNode<
  UpdateMehfilCoordinationLocationMutation,
  UpdateMehfilCoordinationLocationMutationVariables
> = gql`
  mutation updateMehfilCoordinationLocation(
    $_id: String!
    $name: String!
    $parentId: String
    $mehfilDetails: OrgLocationMehfilDetailsInput
  ) {
    updateMehfilCoordinationLocation(
      _id: $_id
      name: $name
      parentId: $parentId
      mehfilDetails: $mehfilDetails
    ) {
      _id
      name
      updatedAt
      updatedBy
    }
  }
`;

/**
 * Drops the location lists other screens have cached (this module's location
 * pickers, the Admin pages), so they show a change made here without a reload.
 */
export const forgetOtherLocationLists = (cache: ApolloCache) => {
  ['referenceOrgLocations', 'allOrgLocations', 'orgLocationById'].forEach(
    fieldName => cache.evict({ id: 'ROOT_QUERY', fieldName })
  );
};
