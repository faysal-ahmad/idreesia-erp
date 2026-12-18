import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddMehfilCoordinationVisitLocationMutation,
  AddMehfilCoordinationVisitLocationMutationVariables,
  CancelMehfilCoordinationVisitMutation,
  CancelMehfilCoordinationVisitMutationVariables,
  CompleteMehfilCoordinationVisitMutation,
  CompleteMehfilCoordinationVisitMutationVariables,
  CreateMehfilCoordinationVisitActionItemMutation,
  CreateMehfilCoordinationVisitActionItemMutationVariables,
  CreateMehfilCoordinationVisitMutation,
  CreateMehfilCoordinationVisitMutationVariables,
  DeleteMehfilCoordinationVisitActionItemMutation,
  DeleteMehfilCoordinationVisitActionItemMutationVariables,
  DeleteMehfilCoordinationVisitMutation,
  DeleteMehfilCoordinationVisitMutationVariables,
  MehfilCoordinationVisitByIdQuery,
  MehfilCoordinationVisitByIdQueryVariables,
  MehfilCoordinationVisitCalendarQuery,
  MehfilCoordinationVisitCalendarQueryVariables,
  PagedMehfilCoordinationVisitActionItemsQuery,
  PagedMehfilCoordinationVisitActionItemsQueryVariables,
  PagedMehfilCoordinationVisitKarkunsQuery,
  PagedMehfilCoordinationVisitKarkunsQueryVariables,
  PagedMehfilCoordinationVisitTravellerKarkunsQuery,
  PagedMehfilCoordinationVisitTravellerKarkunsQueryVariables,
  PagedMehfilCoordinationVisitsQuery,
  PagedMehfilCoordinationVisitsQueryVariables,
  RemoveMehfilCoordinationVisitLocationMutation,
  RemoveMehfilCoordinationVisitLocationMutationVariables,
  ReopenMehfilCoordinationVisitMutation,
  ReopenMehfilCoordinationVisitMutationVariables,
  SetMehfilCoordinationVisitActionItemStatusMutation,
  SetMehfilCoordinationVisitActionItemStatusMutationVariables,
  SetMehfilCoordinationVisitLocationNotesMutation,
  SetMehfilCoordinationVisitLocationNotesMutationVariables,
  SetMehfilCoordinationVisitLocationStatusMutation,
  SetMehfilCoordinationVisitLocationStatusMutationVariables,
  SetMehfilCoordinationVisitPersonMetMutation,
  SetMehfilCoordinationVisitPersonMetMutationVariables,
  UpdateMehfilCoordinationVisitActionItemMutation,
  UpdateMehfilCoordinationVisitActionItemMutationVariables,
  UpdateMehfilCoordinationVisitLocationMutation,
  UpdateMehfilCoordinationVisitLocationMutationVariables,
  UpdateMehfilCoordinationVisitMutation,
  UpdateMehfilCoordinationVisitMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const VISIT_ACTION_ITEM_FIELDS = gql`
  fragment MehfilCoordinationVisitActionItemFields on MehfilCoordinationVisitActionItemType {
    _id
    visitId
    visitLocationId
    locationId
    title
    description
    assigneeId
    dueDate
    status
    isOverdue
    assignee {
      _id
      sharedData {
        name
      }
    }
    location {
      _id
      name
      type
      cityName
    }
  }
`;

const VISIT_LOCATION_FIELDS = gql`
  fragment MehfilCoordinationVisitLocationFields on MehfilCoordinationVisitLocationType {
    _id
    visitId
    locationId
    visitDate
    visitTime
    othersMet
    remarks
    status
    skipReason
    notes
    notesUpdatedAt
    notesUpdatedBy
    version
    location {
      _id
      name
      type
      cityName
    }
    people {
      personId
      met
      person {
        _id
        sharedData {
          name
        }
      }
    }
  }
`;

const VISIT_SUMMARY_FIELDS = gql`
  fragment MehfilCoordinationVisitSummaryFields on MehfilCoordinationVisitType {
    _id
    title
    startDate
    endDate
    status
    phase
    openActionItemCount
    travellers {
      personId
      isLead
      person {
        _id
        sharedData {
          name
        }
      }
    }
    locations {
      _id
      locationId
      visitDate
      location {
        _id
        name
        type
        cityName
      }
    }
  }
`;

const VISIT_FIELDS = gql`
  fragment MehfilCoordinationVisitFields on MehfilCoordinationVisitType {
    _id
    title
    purpose
    startDate
    endDate
    travelArrangements
    status
    phase
    completedAt
    completedBy
    cancelledAt
    cancelledBy
    cancellationReason
    version
    openActionItemCount
    createdAt
    createdBy
    updatedAt
    updatedBy
    travellers {
      personId
      isLead
      person {
        _id
        sharedData {
          name
        }
      }
    }
    locations {
      ...MehfilCoordinationVisitLocationFields
    }
    actionItems {
      ...MehfilCoordinationVisitActionItemFields
    }
  }
  ${VISIT_LOCATION_FIELDS}
  ${VISIT_ACTION_ITEM_FIELDS}
`;

export const VISIT_BY_ID: TypedDocumentNode<
  MehfilCoordinationVisitByIdQuery,
  MehfilCoordinationVisitByIdQueryVariables
> = gql`
  query mehfilCoordinationVisitById(
    $_id: String!
  ) {
    mehfilCoordinationVisitById(
      _id: $_id
    ) {
      ...MehfilCoordinationVisitFields
    }
  }
  ${VISIT_FIELDS}
`;

export const PAGED_VISITS: TypedDocumentNode<
  PagedMehfilCoordinationVisitsQuery,
  PagedMehfilCoordinationVisitsQueryVariables
> = gql`
  query pagedMehfilCoordinationVisits(
    $filter: MehfilCoordinationVisitFilter
  ) {
    pagedMehfilCoordinationVisits(
      filter: $filter
    ) {
      totalResults
      data {
        ...MehfilCoordinationVisitSummaryFields
      }
    }
  }
  ${VISIT_SUMMARY_FIELDS}
`;

export const VISIT_CALENDAR: TypedDocumentNode<
  MehfilCoordinationVisitCalendarQuery,
  MehfilCoordinationVisitCalendarQueryVariables
> = gql`
  query mehfilCoordinationVisitCalendar(
    $dateFrom: String!
    $dateTo: String!
  ) {
    mehfilCoordinationVisitCalendar(
      dateFrom: $dateFrom
      dateTo: $dateTo
    ) {
      ...MehfilCoordinationVisitSummaryFields
    }
  }
  ${VISIT_SUMMARY_FIELDS}
`;

export const PAGED_VISIT_ACTION_ITEMS: TypedDocumentNode<
  PagedMehfilCoordinationVisitActionItemsQuery,
  PagedMehfilCoordinationVisitActionItemsQueryVariables
> = gql`
  query pagedMehfilCoordinationVisitActionItems(
    $filter: MehfilCoordinationVisitActionItemFilter
  ) {
    pagedMehfilCoordinationVisitActionItems(
      filter: $filter
    ) {
      totalResults
      data {
        ...MehfilCoordinationVisitActionItemFields
        visit {
          _id
          title
          startDate
          endDate
          status
        }
      }
    }
  }
  ${VISIT_ACTION_ITEM_FIELDS}
`;

export const PAGED_VISIT_KARKUNS: TypedDocumentNode<
  PagedMehfilCoordinationVisitKarkunsQuery,
  PagedMehfilCoordinationVisitKarkunsQueryVariables
> = gql`
  query pagedMehfilCoordinationVisitKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $locationId: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedMehfilCoordinationVisitKarkuns(
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      locationId: $locationId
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

export const CREATE_VISIT: TypedDocumentNode<
  CreateMehfilCoordinationVisitMutation,
  CreateMehfilCoordinationVisitMutationVariables
> = gql`
  mutation createMehfilCoordinationVisit(
    $values: MehfilCoordinationVisitInput!
  ) {
    createMehfilCoordinationVisit(
      values: $values
    ) {
      _id
    }
  }
`;

export const UPDATE_VISIT: TypedDocumentNode<
  UpdateMehfilCoordinationVisitMutation,
  UpdateMehfilCoordinationVisitMutationVariables
> = gql`
  mutation updateMehfilCoordinationVisit(
    $_id: String!
    $version: Int!
    $values: MehfilCoordinationVisitInput!
  ) {
    updateMehfilCoordinationVisit(
      _id: $_id
      version: $version
      values: $values
    ) {
      ...MehfilCoordinationVisitFields
    }
  }
  ${VISIT_FIELDS}
`;

export const COMPLETE_VISIT: TypedDocumentNode<
  CompleteMehfilCoordinationVisitMutation,
  CompleteMehfilCoordinationVisitMutationVariables
> = gql`
  mutation completeMehfilCoordinationVisit(
    $_id: String!
  ) {
    completeMehfilCoordinationVisit(
      _id: $_id
    ) {
      ...MehfilCoordinationVisitFields
    }
  }
  ${VISIT_FIELDS}
`;

export const CANCEL_VISIT: TypedDocumentNode<
  CancelMehfilCoordinationVisitMutation,
  CancelMehfilCoordinationVisitMutationVariables
> = gql`
  mutation cancelMehfilCoordinationVisit(
    $_id: String!
    $reason: String!
  ) {
    cancelMehfilCoordinationVisit(
      _id: $_id
      reason: $reason
    ) {
      ...MehfilCoordinationVisitFields
    }
  }
  ${VISIT_FIELDS}
`;

export const REOPEN_VISIT: TypedDocumentNode<
  ReopenMehfilCoordinationVisitMutation,
  ReopenMehfilCoordinationVisitMutationVariables
> = gql`
  mutation reopenMehfilCoordinationVisit(
    $_id: String!
  ) {
    reopenMehfilCoordinationVisit(
      _id: $_id
    ) {
      ...MehfilCoordinationVisitFields
    }
  }
  ${VISIT_FIELDS}
`;

export const DELETE_VISIT: TypedDocumentNode<
  DeleteMehfilCoordinationVisitMutation,
  DeleteMehfilCoordinationVisitMutationVariables
> = gql`
  mutation deleteMehfilCoordinationVisit(
    $_id: String!
  ) {
    deleteMehfilCoordinationVisit(
      _id: $_id
    )
  }
`;

export const ADD_VISIT_LOCATION: TypedDocumentNode<
  AddMehfilCoordinationVisitLocationMutation,
  AddMehfilCoordinationVisitLocationMutationVariables
> = gql`
  mutation addMehfilCoordinationVisitLocation(
    $visitId: String!
    $values: MehfilCoordinationVisitLocationInput!
  ) {
    addMehfilCoordinationVisitLocation(
      visitId: $visitId
      values: $values
    ) {
      ...MehfilCoordinationVisitLocationFields
    }
  }
  ${VISIT_LOCATION_FIELDS}
`;

export const UPDATE_VISIT_LOCATION: TypedDocumentNode<
  UpdateMehfilCoordinationVisitLocationMutation,
  UpdateMehfilCoordinationVisitLocationMutationVariables
> = gql`
  mutation updateMehfilCoordinationVisitLocation(
    $_id: String!
    $version: Int!
    $values: MehfilCoordinationVisitLocationInput!
  ) {
    updateMehfilCoordinationVisitLocation(
      _id: $_id
      version: $version
      values: $values
    ) {
      ...MehfilCoordinationVisitLocationFields
    }
  }
  ${VISIT_LOCATION_FIELDS}
`;

export const SET_VISIT_LOCATION_STATUS: TypedDocumentNode<
  SetMehfilCoordinationVisitLocationStatusMutation,
  SetMehfilCoordinationVisitLocationStatusMutationVariables
> = gql`
  mutation setMehfilCoordinationVisitLocationStatus(
    $_id: String!
    $status: String!
    $reason: String
  ) {
    setMehfilCoordinationVisitLocationStatus(
      _id: $_id
      status: $status
      reason: $reason
    ) {
      ...MehfilCoordinationVisitLocationFields
    }
  }
  ${VISIT_LOCATION_FIELDS}
`;

export const SET_VISIT_PERSON_MET: TypedDocumentNode<
  SetMehfilCoordinationVisitPersonMetMutation,
  SetMehfilCoordinationVisitPersonMetMutationVariables
> = gql`
  mutation setMehfilCoordinationVisitPersonMet(
    $_id: String!
    $personId: String!
    $met: Boolean
  ) {
    setMehfilCoordinationVisitPersonMet(
      _id: $_id
      personId: $personId
      met: $met
    ) {
      ...MehfilCoordinationVisitLocationFields
    }
  }
  ${VISIT_LOCATION_FIELDS}
`;

export const SET_VISIT_LOCATION_NOTES: TypedDocumentNode<
  SetMehfilCoordinationVisitLocationNotesMutation,
  SetMehfilCoordinationVisitLocationNotesMutationVariables
> = gql`
  mutation setMehfilCoordinationVisitLocationNotes(
    $_id: String!
    $notes: String
    $previousUpdatedAt: String
  ) {
    setMehfilCoordinationVisitLocationNotes(
      _id: $_id
      notes: $notes
      previousUpdatedAt: $previousUpdatedAt
    ) {
      ...MehfilCoordinationVisitLocationFields
    }
  }
  ${VISIT_LOCATION_FIELDS}
`;

export const REMOVE_VISIT_LOCATION: TypedDocumentNode<
  RemoveMehfilCoordinationVisitLocationMutation,
  RemoveMehfilCoordinationVisitLocationMutationVariables
> = gql`
  mutation removeMehfilCoordinationVisitLocation(
    $_id: String!
  ) {
    removeMehfilCoordinationVisitLocation(
      _id: $_id
    )
  }
`;

export const CREATE_VISIT_ACTION_ITEM: TypedDocumentNode<
  CreateMehfilCoordinationVisitActionItemMutation,
  CreateMehfilCoordinationVisitActionItemMutationVariables
> = gql`
  mutation createMehfilCoordinationVisitActionItem(
    $visitLocationId: String!
    $values: MehfilCoordinationVisitActionItemInput!
  ) {
    createMehfilCoordinationVisitActionItem(
      visitLocationId: $visitLocationId
      values: $values
    ) {
      ...MehfilCoordinationVisitActionItemFields
    }
  }
  ${VISIT_ACTION_ITEM_FIELDS}
`;

export const UPDATE_VISIT_ACTION_ITEM: TypedDocumentNode<
  UpdateMehfilCoordinationVisitActionItemMutation,
  UpdateMehfilCoordinationVisitActionItemMutationVariables
> = gql`
  mutation updateMehfilCoordinationVisitActionItem(
    $_id: String!
    $values: MehfilCoordinationVisitActionItemInput!
  ) {
    updateMehfilCoordinationVisitActionItem(
      _id: $_id
      values: $values
    ) {
      ...MehfilCoordinationVisitActionItemFields
    }
  }
  ${VISIT_ACTION_ITEM_FIELDS}
`;

export const SET_VISIT_ACTION_ITEM_STATUS: TypedDocumentNode<
  SetMehfilCoordinationVisitActionItemStatusMutation,
  SetMehfilCoordinationVisitActionItemStatusMutationVariables
> = gql`
  mutation setMehfilCoordinationVisitActionItemStatus(
    $_id: String!
    $status: String!
  ) {
    setMehfilCoordinationVisitActionItemStatus(
      _id: $_id
      status: $status
    ) {
      ...MehfilCoordinationVisitActionItemFields
    }
  }
  ${VISIT_ACTION_ITEM_FIELDS}
`;

export const DELETE_VISIT_ACTION_ITEM: TypedDocumentNode<
  DeleteMehfilCoordinationVisitActionItemMutation,
  DeleteMehfilCoordinationVisitActionItemMutationVariables
> = gql`
  mutation deleteMehfilCoordinationVisitActionItem(
    $_id: String!
  ) {
    deleteMehfilCoordinationVisitActionItem(
      _id: $_id
    )
  }
`;

/** Any karkun, to add to a visit. */
export const visitKarkunSource: PersonSearchSource<PagedMehfilCoordinationVisitKarkunsQuery> = {
  query: PAGED_VISIT_KARKUNS,
  select: data => data.pagedMehfilCoordinationVisitKarkuns,
  description: 'Karkuns of every city.',
};

const PAGED_VISIT_TRAVELLER_KARKUNS: TypedDocumentNode<
  PagedMehfilCoordinationVisitTravellerKarkunsQuery,
  PagedMehfilCoordinationVisitTravellerKarkunsQueryVariables
> = gql`
  query pagedMehfilCoordinationVisitTravellerKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedMehfilCoordinationVisitTravellerKarkuns(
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

/** The travellers a visit can have: the team members. */
export const visitTravellerSource: PersonSearchSource<PagedMehfilCoordinationVisitTravellerKarkunsQuery> =
  {
    query: PAGED_VISIT_TRAVELLER_KARKUNS,
    select: data => data.pagedMehfilCoordinationVisitTravellerKarkuns,
    description: 'Team members (Setup > Team Members).',
  };

/** The karkuns of one city or mehfil. */
export const visitLocationKarkunSource = (
  locationId: string
): PersonSearchSource<PagedMehfilCoordinationVisitKarkunsQuery> => ({
  ...visitKarkunSource,
  variables: { locationId },
  description: 'Karkuns who belong to the location being visited.',
});

/** What a change to a visit's locations or action items makes out of date. */
export const VISIT_REFETCH_QUERIES = ['mehfilCoordinationVisitById'];
