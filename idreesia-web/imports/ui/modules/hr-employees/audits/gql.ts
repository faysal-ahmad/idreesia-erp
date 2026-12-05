import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllAuditChecklistsQuery,
  AllAuditChecklistsQueryVariables,
  CancelHrAuditMutation,
  CancelHrAuditMutationVariables,
  CompleteHrAuditMutation,
  CompleteHrAuditMutationVariables,
  CreateAuditChecklistMutation,
  CreateAuditChecklistMutationVariables,
  CreateHrAuditMutation,
  CreateHrAuditMutationVariables,
  HrAuditByIdQuery,
  HrAuditByIdQueryVariables,
  PagedHrAuditorsQuery,
  PagedHrAuditsQuery,
  PagedHrAuditsQueryVariables,
  RaiseNcrFromAuditFindingMutation,
  RaiseNcrFromAuditFindingMutationVariables,
  RecordAuditFindingMutation,
  RecordAuditFindingMutationVariables,
  RemoveAuditChecklistMutation,
  RemoveAuditChecklistMutationVariables,
  RunAuditAutoChecksMutation,
  RunAuditAutoChecksMutationVariables,
  StartHrAuditMutation,
  StartHrAuditMutationVariables,
  UpdateAuditChecklistMutation,
  UpdateAuditChecklistMutationVariables,
  UpdateHrAuditMutation,
  UpdateHrAuditMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const CHECKLIST_FIELDS = gql`
  fragment AuditChecklistFields on AuditChecklistType {
    _id
    name
    isActive
    usedCount
    items {
      _id
      title
      guidance
      autoCheck
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

const AUDIT_SUMMARY_FIELDS = gql`
  fragment HrAuditSummaryFields on HrAuditType {
    _id
    auditNo
    title
    checklistId
    checklistName
    auditDate
    auditorPersonId
    jobIds
    status
    version
    auditor {
      _id
      sharedData {
        name
      }
    }
    jobs {
      _id
      name
    }
  }
`;

const AUDIT_FIELDS = gql`
  fragment HrAuditFields on HrAuditType {
    ...HrAuditSummaryFields
    findings {
      _id
      itemId
      title
      guidance
      autoCheck
      result
      notes
      affectedPersonIds
      ncrId
      affectedPeople {
        _id
        sharedData {
          name
        }
      }
      ncr {
        _id
        ncrNo
        status
      }
    }
    startedAt
    startedBy
    completedAt
    completedBy
    cancelledAt
    cancelledBy
    cancellationReason
    fileCount
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${AUDIT_SUMMARY_FIELDS}
`;

export const ALL_AUDIT_CHECKLISTS: TypedDocumentNode<
  AllAuditChecklistsQuery,
  AllAuditChecklistsQueryVariables
> = gql`
  query allAuditChecklists {
    allAuditChecklists {
      ...AuditChecklistFields
    }
  }
  ${CHECKLIST_FIELDS}
`;

export const CREATE_AUDIT_CHECKLIST: TypedDocumentNode<
  CreateAuditChecklistMutation,
  CreateAuditChecklistMutationVariables
> = gql`
  mutation createAuditChecklist(
    $name: String!
    $items: [AuditChecklistItemInput]!
    $isActive: Boolean!
  ) {
    createAuditChecklist(name: $name, items: $items, isActive: $isActive) {
      ...AuditChecklistFields
    }
  }
  ${CHECKLIST_FIELDS}
`;

export const UPDATE_AUDIT_CHECKLIST: TypedDocumentNode<
  UpdateAuditChecklistMutation,
  UpdateAuditChecklistMutationVariables
> = gql`
  mutation updateAuditChecklist(
    $_id: String!
    $name: String!
    $items: [AuditChecklistItemInput]!
    $isActive: Boolean!
  ) {
    updateAuditChecklist(_id: $_id, name: $name, items: $items, isActive: $isActive) {
      ...AuditChecklistFields
    }
  }
  ${CHECKLIST_FIELDS}
`;

export const REMOVE_AUDIT_CHECKLIST: TypedDocumentNode<
  RemoveAuditChecklistMutation,
  RemoveAuditChecklistMutationVariables
> = gql`
  mutation removeAuditChecklist($_id: String!) {
    removeAuditChecklist(_id: $_id)
  }
`;

export const PAGED_HR_AUDITS: TypedDocumentNode<
  PagedHrAuditsQuery,
  PagedHrAuditsQueryVariables
> = gql`
  query pagedHrAudits(
    $statuses: [String]
    $checklistId: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrAudits(
      statuses: $statuses
      checklistId: $checklistId
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrAuditSummaryFields
      }
    }
  }
  ${AUDIT_SUMMARY_FIELDS}
`;

export const HR_AUDIT_BY_ID: TypedDocumentNode<HrAuditByIdQuery, HrAuditByIdQueryVariables> = gql`
  query hrAuditById($_id: String!) {
    hrAuditById(_id: $_id) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const CREATE_HR_AUDIT: TypedDocumentNode<
  CreateHrAuditMutation,
  CreateHrAuditMutationVariables
> = gql`
  mutation createHrAudit(
    $checklistId: String!
    $title: String!
    $auditDate: String!
    $auditorPersonId: String
    $jobIds: [String]
  ) {
    createHrAudit(
      checklistId: $checklistId
      title: $title
      auditDate: $auditDate
      auditorPersonId: $auditorPersonId
      jobIds: $jobIds
    ) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const UPDATE_HR_AUDIT: TypedDocumentNode<
  UpdateHrAuditMutation,
  UpdateHrAuditMutationVariables
> = gql`
  mutation updateHrAudit(
    $_id: String!
    $version: Int!
    $title: String!
    $auditDate: String!
    $auditorPersonId: String
    $jobIds: [String]
  ) {
    updateHrAudit(
      _id: $_id
      version: $version
      title: $title
      auditDate: $auditDate
      auditorPersonId: $auditorPersonId
      jobIds: $jobIds
    ) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const START_HR_AUDIT: TypedDocumentNode<
  StartHrAuditMutation,
  StartHrAuditMutationVariables
> = gql`
  mutation startHrAudit($_id: String!) {
    startHrAudit(_id: $_id) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const RECORD_AUDIT_FINDING: TypedDocumentNode<
  RecordAuditFindingMutation,
  RecordAuditFindingMutationVariables
> = gql`
  mutation recordAuditFinding(
    $auditId: String!
    $findingId: String!
    $result: String
    $notes: String
  ) {
    recordAuditFinding(auditId: $auditId, findingId: $findingId, result: $result, notes: $notes) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const RUN_AUDIT_AUTO_CHECKS: TypedDocumentNode<
  RunAuditAutoChecksMutation,
  RunAuditAutoChecksMutationVariables
> = gql`
  mutation runAuditAutoChecks($_id: String!) {
    runAuditAutoChecks(_id: $_id) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const RAISE_NCR_FROM_AUDIT_FINDING: TypedDocumentNode<
  RaiseNcrFromAuditFindingMutation,
  RaiseNcrFromAuditFindingMutationVariables
> = gql`
  mutation raiseNcrFromAuditFinding(
    $auditId: String!
    $findingId: String!
    $severity: String!
    $description: String
  ) {
    raiseNcrFromAuditFinding(
      auditId: $auditId
      findingId: $findingId
      severity: $severity
      description: $description
    ) {
      _id
      ncrNo
    }
  }
`;

export const COMPLETE_HR_AUDIT: TypedDocumentNode<
  CompleteHrAuditMutation,
  CompleteHrAuditMutationVariables
> = gql`
  mutation completeHrAudit($_id: String!) {
    completeHrAudit(_id: $_id) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

export const CANCEL_HR_AUDIT: TypedDocumentNode<
  CancelHrAuditMutation,
  CancelHrAuditMutationVariables
> = gql`
  mutation cancelHrAudit($_id: String!, $cancellationReason: String) {
    cancelHrAudit(_id: $_id, cancellationReason: $cancellationReason) {
      ...HrAuditFields
    }
  }
  ${AUDIT_FIELDS}
`;

const PAGED_HR_AUDITORS = gql`
  query pagedHrAuditors(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrAuditors(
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

/** Karkuns of Multan, to carry out an audit. */
export const hrAuditorSource: PersonSearchSource<PagedHrAuditorsQuery> = {
  query: PAGED_HR_AUDITORS,
  select: data => data.pagedHrAuditors,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after an audit changes. */
export const AUDIT_REFETCH_QUERIES = [
  'pagedHrAudits',
  'hrAuditById',
  'allAuditChecklists',
  'pagedNcrs',
  'qmsDashboard',
];
