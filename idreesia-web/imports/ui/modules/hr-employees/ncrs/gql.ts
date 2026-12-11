import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddNcrActionMutation,
  AddNcrActionMutationVariables,
  CancelNcrMutation,
  CancelNcrMutationVariables,
  CloseNcrMutation,
  CloseNcrMutationVariables,
  CompleteNcrActionMutation,
  CompleteNcrActionMutationVariables,
  CreateNcrMutation,
  DraftHrNcrMutation,
  DraftHrNcrMutationVariables,
  CreateNcrMutationVariables,
  MarkNcrImplementedMutation,
  MarkNcrImplementedMutationVariables,
  NcrByIdQuery,
  NcrByIdQueryVariables,
  PagedNcrEmployeesQuery,
  PagedNcrsQuery,
  PagedNcrsQueryVariables,
  PlanNcrActionsMutation,
  PlanNcrActionsMutationVariables,
  RemoveNcrActionMutation,
  RemoveNcrActionMutationVariables,
  StartNcrInvestigationMutation,
  StartNcrInvestigationMutationVariables,
  UpdateNcrActionMutation,
  UpdateNcrActionMutationVariables,
  UpdateNcrMutation,
  UpdateNcrMutationVariables,
  VerifyNcrMutation,
  VerifyNcrMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const NCR_SUMMARY_FIELDS = gql`
  fragment NcrSummaryFields on NcrType {
    _id
    ncrNo
    title
    raisedOn
    personId
    jobId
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
    job {
      _id
      name
    }
  }
`;

const NCR_FIELDS = gql`
  fragment NcrFields on NcrType {
    ...NcrSummaryFields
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
  ${NCR_SUMMARY_FIELDS}
`;

export const PAGED_NCRS: TypedDocumentNode<PagedNcrsQuery, PagedNcrsQueryVariables> = gql`
  query pagedNcrs(
    $statuses: [String]
    $severity: String
    $source: String
    $personId: String
    $overdueActions: Boolean
    $pageIndex: String
    $pageSize: String
  ) {
    pagedNcrs(
      statuses: $statuses
      severity: $severity
      source: $source
      personId: $personId
      overdueActions: $overdueActions
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...NcrSummaryFields
      }
    }
  }
  ${NCR_SUMMARY_FIELDS}
`;

export const NCR_BY_ID: TypedDocumentNode<NcrByIdQuery, NcrByIdQueryVariables> = gql`
  query ncrById($_id: String!) {
    ncrById(_id: $_id) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

// Fills in a new NCR's fields from an account of what happened (AI). Saves nothing.
export const DRAFT_HR_NCR: TypedDocumentNode<DraftHrNcrMutation, DraftHrNcrMutationVariables> = gql`
  mutation draftHrNcr($text: String!) {
    draftHrNcr(text: $text) {
      title
      source
      severity
      description
      jobId
      warning
    }
  }
`;

export const CREATE_NCR: TypedDocumentNode<CreateNcrMutation, CreateNcrMutationVariables> = gql`
  mutation createNcr(
    $title: String!
    $raisedOn: String
    $personId: String
    $jobId: String
    $source: String!
    $severity: String!
    $description: String!
    $isRestricted: Boolean
  ) {
    createNcr(
      title: $title
      raisedOn: $raisedOn
      personId: $personId
      jobId: $jobId
      source: $source
      severity: $severity
      description: $description
      isRestricted: $isRestricted
    ) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const UPDATE_NCR: TypedDocumentNode<UpdateNcrMutation, UpdateNcrMutationVariables> = gql`
  mutation updateNcr(
    $_id: String!
    $version: Int!
    $title: String!
    $raisedOn: String
    $personId: String
    $jobId: String
    $source: String!
    $severity: String!
    $description: String!
    $rootCause: String
    $isRestricted: Boolean
  ) {
    updateNcr(
      _id: $_id
      version: $version
      title: $title
      raisedOn: $raisedOn
      personId: $personId
      jobId: $jobId
      source: $source
      severity: $severity
      description: $description
      rootCause: $rootCause
      isRestricted: $isRestricted
    ) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const ADD_NCR_ACTION: TypedDocumentNode<
  AddNcrActionMutation,
  AddNcrActionMutationVariables
> = gql`
  mutation addNcrAction(
    $ncrId: String!
    $description: String!
    $ownerPersonId: String
    $dueDate: String!
  ) {
    addNcrAction(
      ncrId: $ncrId
      description: $description
      ownerPersonId: $ownerPersonId
      dueDate: $dueDate
    ) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const UPDATE_NCR_ACTION: TypedDocumentNode<
  UpdateNcrActionMutation,
  UpdateNcrActionMutationVariables
> = gql`
  mutation updateNcrAction(
    $ncrId: String!
    $actionId: String!
    $description: String!
    $ownerPersonId: String
    $dueDate: String!
  ) {
    updateNcrAction(
      ncrId: $ncrId
      actionId: $actionId
      description: $description
      ownerPersonId: $ownerPersonId
      dueDate: $dueDate
    ) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const REMOVE_NCR_ACTION: TypedDocumentNode<
  RemoveNcrActionMutation,
  RemoveNcrActionMutationVariables
> = gql`
  mutation removeNcrAction($ncrId: String!, $actionId: String!) {
    removeNcrAction(ncrId: $ncrId, actionId: $actionId) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const COMPLETE_NCR_ACTION: TypedDocumentNode<
  CompleteNcrActionMutation,
  CompleteNcrActionMutationVariables
> = gql`
  mutation completeNcrAction(
    $ncrId: String!
    $actionId: String!
    $completedOn: String
    $remarks: String
  ) {
    completeNcrAction(
      ncrId: $ncrId
      actionId: $actionId
      completedOn: $completedOn
      remarks: $remarks
    ) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const START_NCR_INVESTIGATION: TypedDocumentNode<
  StartNcrInvestigationMutation,
  StartNcrInvestigationMutationVariables
> = gql`
  mutation startNcrInvestigation($_id: String!) {
    startNcrInvestigation(_id: $_id) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const PLAN_NCR_ACTIONS: TypedDocumentNode<
  PlanNcrActionsMutation,
  PlanNcrActionsMutationVariables
> = gql`
  mutation planNcrActions($_id: String!) {
    planNcrActions(_id: $_id) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const MARK_NCR_IMPLEMENTED: TypedDocumentNode<
  MarkNcrImplementedMutation,
  MarkNcrImplementedMutationVariables
> = gql`
  mutation markNcrImplemented($_id: String!) {
    markNcrImplemented(_id: $_id) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const VERIFY_NCR: TypedDocumentNode<VerifyNcrMutation, VerifyNcrMutationVariables> = gql`
  mutation verifyNcr($_id: String!, $effective: Boolean!, $verifiedOn: String, $remarks: String) {
    verifyNcr(_id: $_id, effective: $effective, verifiedOn: $verifiedOn, remarks: $remarks) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const CLOSE_NCR: TypedDocumentNode<CloseNcrMutation, CloseNcrMutationVariables> = gql`
  mutation closeNcr($_id: String!) {
    closeNcr(_id: $_id) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

export const CANCEL_NCR: TypedDocumentNode<CancelNcrMutation, CancelNcrMutationVariables> = gql`
  mutation cancelNcr($_id: String!, $cancellationReason: String) {
    cancelNcr(_id: $_id, cancellationReason: $cancellationReason) {
      ...NcrFields
    }
  }
  ${NCR_FIELDS}
`;

const PAGED_NCR_EMPLOYEES = gql`
  query pagedNcrEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedNcrEmployees(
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

/** Current employees: who an NCR is about, or who owns an action. */
export const ncrEmployeeSource: PersonSearchSource<PagedNcrEmployeesQuery> = {
  query: PAGED_NCR_EMPLOYEES,
  select: data => data.pagedNcrEmployees,
  description: 'Showing current employees.',
};

/** Queries to refetch after an NCR changes. */
export const NCR_REFETCH_QUERIES = [
  'pagedNcrs',
  'ncrById',
  'hrAuditById',
  'disciplinaryActionsByPersonId',
  'qmsDashboard',
];
