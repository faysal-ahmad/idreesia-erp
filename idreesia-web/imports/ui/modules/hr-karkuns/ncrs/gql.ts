import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddHrKarkunNcrActionMutation,
  AddHrKarkunNcrActionMutationVariables,
  CancelHrKarkunNcrMutation,
  CancelHrKarkunNcrMutationVariables,
  CloseHrKarkunNcrMutation,
  CloseHrKarkunNcrMutationVariables,
  CompleteHrKarkunNcrActionMutation,
  CompleteHrKarkunNcrActionMutationVariables,
  CreateHrKarkunNcrMutation,
  CreateHrKarkunNcrMutationVariables,
  MarkHrKarkunNcrImplementedMutation,
  MarkHrKarkunNcrImplementedMutationVariables,
  HrKarkunNcrByIdQuery,
  HrKarkunNcrByIdQueryVariables,
  PagedHrKarkunNcrKarkunsQuery,
  PagedHrKarkunNcrsQuery,
  PagedHrKarkunNcrsQueryVariables,
  PlanHrKarkunNcrActionsMutation,
  PlanHrKarkunNcrActionsMutationVariables,
  RemoveHrKarkunNcrActionMutation,
  RemoveHrKarkunNcrActionMutationVariables,
  StartHrKarkunNcrInvestigationMutation,
  StartHrKarkunNcrInvestigationMutationVariables,
  UpdateHrKarkunNcrActionMutation,
  UpdateHrKarkunNcrActionMutationVariables,
  UpdateHrKarkunNcrMutation,
  UpdateHrKarkunNcrMutationVariables,
  VerifyHrKarkunNcrMutation,
  VerifyHrKarkunNcrMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const KARKUN_NCR_SUMMARY_FIELDS = gql`
  fragment HrKarkunNcrSummaryFields on HrKarkunNcrType {
    _id
    ncrNo
    title
    raisedOn
    dutyId
    locationId
    personId
    source
    sourceRefId
    severity
    isRestricted
    status
    version
    overdueActionCount
    person {
      _id
      sharedData {
        name
        imageUrl
        imageThumbnailUrl
      }
    }
    duty {
      _id
      name
    }
    location {
      _id
      name
    }
  }
`;

const KARKUN_NCR_FIELDS = gql`
  fragment HrKarkunNcrFields on HrKarkunNcrType {
    ...HrKarkunNcrSummaryFields
    description
    rootCause
    actions {
      _id
      description
      ownerPersonId
      dueDate
      completedOn
      completedBy
      remarks
      isOverdue
      owner {
        _id
        sharedData {
          name
        }
      }
    }
    verifications {
      effective
      remarks
      verifiedOn
      verifiedBy
    }
    closedAt
    closedBy
    cancelledAt
    cancelledBy
    cancellationReason
    fileCount
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${KARKUN_NCR_SUMMARY_FIELDS}
`;

export const PAGED_HR_KARKUN_NCRS: TypedDocumentNode<PagedHrKarkunNcrsQuery, PagedHrKarkunNcrsQueryVariables> = gql`
  query pagedHrKarkunNcrs(
    $statuses: [String]
    $severity: String
    $source: String
    $dutyId: String
    $personId: String
    $overdueActions: Boolean
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunNcrs(
      statuses: $statuses
      severity: $severity
      source: $source
      dutyId: $dutyId
      personId: $personId
      overdueActions: $overdueActions
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrKarkunNcrSummaryFields
      }
    }
  }
  ${KARKUN_NCR_SUMMARY_FIELDS}
`;

export const HR_KARKUN_NCR_BY_ID: TypedDocumentNode<HrKarkunNcrByIdQuery, HrKarkunNcrByIdQueryVariables> = gql`
  query hrKarkunNcrById($_id: String!) {
    hrKarkunNcrById(_id: $_id) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const CREATE_HR_KARKUN_NCR: TypedDocumentNode<CreateHrKarkunNcrMutation, CreateHrKarkunNcrMutationVariables> = gql`
  mutation createHrKarkunNcr(
    $title: String!
    $raisedOn: String
    $dutyId: String
    $locationId: String
    $personId: String
    $source: String!
    $severity: String!
    $description: String!
    $isRestricted: Boolean
  ) {
    createHrKarkunNcr(
      title: $title
      raisedOn: $raisedOn
      dutyId: $dutyId
      locationId: $locationId
      personId: $personId
      source: $source
      severity: $severity
      description: $description
      isRestricted: $isRestricted
    ) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const UPDATE_HR_KARKUN_NCR: TypedDocumentNode<UpdateHrKarkunNcrMutation, UpdateHrKarkunNcrMutationVariables> = gql`
  mutation updateHrKarkunNcr(
    $_id: String!
    $version: Int!
    $title: String!
    $raisedOn: String
    $dutyId: String
    $locationId: String
    $personId: String
    $source: String!
    $severity: String!
    $description: String!
    $rootCause: String
    $isRestricted: Boolean
  ) {
    updateHrKarkunNcr(
      _id: $_id
      version: $version
      title: $title
      raisedOn: $raisedOn
      dutyId: $dutyId
      locationId: $locationId
      personId: $personId
      source: $source
      severity: $severity
      description: $description
      rootCause: $rootCause
      isRestricted: $isRestricted
    ) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const ADD_HR_KARKUN_NCR_ACTION: TypedDocumentNode<
  AddHrKarkunNcrActionMutation,
  AddHrKarkunNcrActionMutationVariables
> = gql`
  mutation addHrKarkunNcrAction(
    $ncrId: String!
    $description: String!
    $ownerPersonId: String
    $dueDate: String!
  ) {
    addHrKarkunNcrAction(
      ncrId: $ncrId
      description: $description
      ownerPersonId: $ownerPersonId
      dueDate: $dueDate
    ) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const UPDATE_HR_KARKUN_NCR_ACTION: TypedDocumentNode<
  UpdateHrKarkunNcrActionMutation,
  UpdateHrKarkunNcrActionMutationVariables
> = gql`
  mutation updateHrKarkunNcrAction(
    $ncrId: String!
    $actionId: String!
    $description: String!
    $ownerPersonId: String
    $dueDate: String!
  ) {
    updateHrKarkunNcrAction(
      ncrId: $ncrId
      actionId: $actionId
      description: $description
      ownerPersonId: $ownerPersonId
      dueDate: $dueDate
    ) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const REMOVE_HR_KARKUN_NCR_ACTION: TypedDocumentNode<
  RemoveHrKarkunNcrActionMutation,
  RemoveHrKarkunNcrActionMutationVariables
> = gql`
  mutation removeHrKarkunNcrAction($ncrId: String!, $actionId: String!) {
    removeHrKarkunNcrAction(ncrId: $ncrId, actionId: $actionId) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const COMPLETE_HR_KARKUN_NCR_ACTION: TypedDocumentNode<
  CompleteHrKarkunNcrActionMutation,
  CompleteHrKarkunNcrActionMutationVariables
> = gql`
  mutation completeHrKarkunNcrAction(
    $ncrId: String!
    $actionId: String!
    $completedOn: String
    $remarks: String
  ) {
    completeHrKarkunNcrAction(
      ncrId: $ncrId
      actionId: $actionId
      completedOn: $completedOn
      remarks: $remarks
    ) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const START_HR_KARKUN_NCR_INVESTIGATION: TypedDocumentNode<
  StartHrKarkunNcrInvestigationMutation,
  StartHrKarkunNcrInvestigationMutationVariables
> = gql`
  mutation startHrKarkunNcrInvestigation($_id: String!) {
    startHrKarkunNcrInvestigation(_id: $_id) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const PLAN_HR_KARKUN_NCR_ACTIONS: TypedDocumentNode<
  PlanHrKarkunNcrActionsMutation,
  PlanHrKarkunNcrActionsMutationVariables
> = gql`
  mutation planHrKarkunNcrActions($_id: String!) {
    planHrKarkunNcrActions(_id: $_id) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const MARK_HR_KARKUN_NCR_IMPLEMENTED: TypedDocumentNode<
  MarkHrKarkunNcrImplementedMutation,
  MarkHrKarkunNcrImplementedMutationVariables
> = gql`
  mutation markHrKarkunNcrImplemented($_id: String!) {
    markHrKarkunNcrImplemented(_id: $_id) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const VERIFY_HR_KARKUN_NCR: TypedDocumentNode<VerifyHrKarkunNcrMutation, VerifyHrKarkunNcrMutationVariables> = gql`
  mutation verifyHrKarkunNcr(
    $_id: String!
    $effective: Boolean!
    $verifiedOn: String
    $remarks: String
  ) {
    verifyHrKarkunNcr(
      _id: $_id
      effective: $effective
      verifiedOn: $verifiedOn
      remarks: $remarks
    ) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const CLOSE_HR_KARKUN_NCR: TypedDocumentNode<CloseHrKarkunNcrMutation, CloseHrKarkunNcrMutationVariables> = gql`
  mutation closeHrKarkunNcr($_id: String!) {
    closeHrKarkunNcr(_id: $_id) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

export const CANCEL_HR_KARKUN_NCR: TypedDocumentNode<CancelHrKarkunNcrMutation, CancelHrKarkunNcrMutationVariables> = gql`
  mutation cancelHrKarkunNcr($_id: String!, $cancellationReason: String) {
    cancelHrKarkunNcr(_id: $_id, cancellationReason: $cancellationReason) {
      ...HrKarkunNcrFields
    }
  }
  ${KARKUN_NCR_FIELDS}
`;

const PAGED_HR_KARKUN_NCR_KARKUNS = gql`
  query pagedHrKarkunNcrKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunNcrKarkuns(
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

/** Karkuns of Multan: who an NCR is about, or who owns an action. */
export const karkunNcrKarkunSource: PersonSearchSource<PagedHrKarkunNcrKarkunsQuery> = {
  query: PAGED_HR_KARKUN_NCR_KARKUNS,
  select: data => data.pagedHrKarkunNcrKarkuns,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after an NCR changes. */
export const KARKUN_NCR_REFETCH_QUERIES = [
  'pagedHrKarkunNcrs',
  'hrKarkunNcrById',
  'hrKarkunAuditById',
  'hrKarkunQmsDashboard',
];
