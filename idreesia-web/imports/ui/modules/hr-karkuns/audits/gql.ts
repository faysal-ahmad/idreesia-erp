import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllHrKarkunAuditChecklistsQuery,
  AllHrKarkunAuditChecklistsQueryVariables,
  CancelHrKarkunAuditMutation,
  CancelHrKarkunAuditMutationVariables,
  CompleteHrKarkunAuditMutation,
  CompleteHrKarkunAuditMutationVariables,
  CreateHrKarkunAuditChecklistMutation,
  CreateHrKarkunAuditChecklistMutationVariables,
  CreateHrKarkunAuditMutation,
  CreateHrKarkunAuditMutationVariables,
  HrKarkunAuditByIdQuery,
  HrKarkunAuditByIdQueryVariables,
  PagedHrKarkunAuditorsQuery,
  PagedHrKarkunAuditsQuery,
  PagedHrKarkunAuditsQueryVariables,
  RaiseHrKarkunNcrFromAuditFindingMutation,
  RaiseHrKarkunNcrFromAuditFindingMutationVariables,
  RecordHrKarkunAuditFindingMutation,
  RecordHrKarkunAuditFindingMutationVariables,
  RemoveHrKarkunAuditChecklistMutation,
  RemoveHrKarkunAuditChecklistMutationVariables,
  RunHrKarkunAuditAutoChecksMutation,
  RunHrKarkunAuditAutoChecksMutationVariables,
  StartHrKarkunAuditMutation,
  StartHrKarkunAuditMutationVariables,
  UpdateHrKarkunAuditChecklistMutation,
  UpdateHrKarkunAuditChecklistMutationVariables,
  UpdateHrKarkunAuditMutation,
  UpdateHrKarkunAuditMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const KARKUN_AUDIT_CHECKLIST_FIELDS = gql`
  fragment HrKarkunAuditChecklistFields on HrKarkunAuditChecklistType {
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

const KARKUN_AUDIT_SUMMARY_FIELDS = gql`
  fragment HrKarkunAuditSummaryFields on HrKarkunAuditType {
    _id
    auditNo
    title
    checklistId
    checklistName
    auditDate
    auditorPersonId
    dutyIds
    status
    version
    auditor {
      _id
      sharedData {
        name
      }
    }
    duties {
      _id
      name
    }
  }
`;

const KARKUN_AUDIT_FIELDS = gql`
  fragment HrKarkunAuditFields on HrKarkunAuditType {
    ...HrKarkunAuditSummaryFields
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
  ${KARKUN_AUDIT_SUMMARY_FIELDS}
`;

export const ALL_HR_KARKUN_AUDIT_CHECKLISTS: TypedDocumentNode<
  AllHrKarkunAuditChecklistsQuery,
  AllHrKarkunAuditChecklistsQueryVariables
> = gql`
  query allHrKarkunAuditChecklists {
    allHrKarkunAuditChecklists {
      ...HrKarkunAuditChecklistFields
    }
  }
  ${KARKUN_AUDIT_CHECKLIST_FIELDS}
`;

export const CREATE_HR_KARKUN_AUDIT_CHECKLIST: TypedDocumentNode<
  CreateHrKarkunAuditChecklistMutation,
  CreateHrKarkunAuditChecklistMutationVariables
> = gql`
  mutation createHrKarkunAuditChecklist(
    $name: String!
    $items: [HrKarkunAuditChecklistItemInput]!
    $isActive: Boolean!
  ) {
    createHrKarkunAuditChecklist(name: $name, items: $items, isActive: $isActive) {
      ...HrKarkunAuditChecklistFields
    }
  }
  ${KARKUN_AUDIT_CHECKLIST_FIELDS}
`;

export const UPDATE_HR_KARKUN_AUDIT_CHECKLIST: TypedDocumentNode<
  UpdateHrKarkunAuditChecklistMutation,
  UpdateHrKarkunAuditChecklistMutationVariables
> = gql`
  mutation updateHrKarkunAuditChecklist(
    $_id: String!
    $name: String!
    $items: [HrKarkunAuditChecklistItemInput]!
    $isActive: Boolean!
  ) {
    updateHrKarkunAuditChecklist(_id: $_id, name: $name, items: $items, isActive: $isActive) {
      ...HrKarkunAuditChecklistFields
    }
  }
  ${KARKUN_AUDIT_CHECKLIST_FIELDS}
`;

export const REMOVE_HR_KARKUN_AUDIT_CHECKLIST: TypedDocumentNode<
  RemoveHrKarkunAuditChecklistMutation,
  RemoveHrKarkunAuditChecklistMutationVariables
> = gql`
  mutation removeHrKarkunAuditChecklist($_id: String!) {
    removeHrKarkunAuditChecklist(_id: $_id)
  }
`;

export const PAGED_HR_KARKUN_AUDITS: TypedDocumentNode<
  PagedHrKarkunAuditsQuery,
  PagedHrKarkunAuditsQueryVariables
> = gql`
  query pagedHrKarkunAudits(
    $statuses: [String]
    $checklistId: String
    $dutyId: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunAudits(
      statuses: $statuses
      checklistId: $checklistId
      dutyId: $dutyId
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrKarkunAuditSummaryFields
      }
    }
  }
  ${KARKUN_AUDIT_SUMMARY_FIELDS}
`;

export const HR_KARKUN_AUDIT_BY_ID: TypedDocumentNode<HrKarkunAuditByIdQuery, HrKarkunAuditByIdQueryVariables> = gql`
  query hrKarkunAuditById($_id: String!) {
    hrKarkunAuditById(_id: $_id) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const CREATE_HR_KARKUN_AUDIT: TypedDocumentNode<
  CreateHrKarkunAuditMutation,
  CreateHrKarkunAuditMutationVariables
> = gql`
  mutation createHrKarkunAudit(
    $checklistId: String!
    $title: String!
    $auditDate: String!
    $auditorPersonId: String
    $dutyIds: [String]
  ) {
    createHrKarkunAudit(
      checklistId: $checklistId
      title: $title
      auditDate: $auditDate
      auditorPersonId: $auditorPersonId
      dutyIds: $dutyIds
    ) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const UPDATE_HR_KARKUN_AUDIT: TypedDocumentNode<
  UpdateHrKarkunAuditMutation,
  UpdateHrKarkunAuditMutationVariables
> = gql`
  mutation updateHrKarkunAudit(
    $_id: String!
    $version: Int!
    $title: String!
    $auditDate: String!
    $auditorPersonId: String
    $dutyIds: [String]
  ) {
    updateHrKarkunAudit(
      _id: $_id
      version: $version
      title: $title
      auditDate: $auditDate
      auditorPersonId: $auditorPersonId
      dutyIds: $dutyIds
    ) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const START_HR_KARKUN_AUDIT: TypedDocumentNode<
  StartHrKarkunAuditMutation,
  StartHrKarkunAuditMutationVariables
> = gql`
  mutation startHrKarkunAudit($_id: String!) {
    startHrKarkunAudit(_id: $_id) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const RECORD_HR_KARKUN_AUDIT_FINDING: TypedDocumentNode<
  RecordHrKarkunAuditFindingMutation,
  RecordHrKarkunAuditFindingMutationVariables
> = gql`
  mutation recordHrKarkunAuditFinding(
    $auditId: String!
    $findingId: String!
    $result: String
    $notes: String
  ) {
    recordHrKarkunAuditFinding(auditId: $auditId, findingId: $findingId, result: $result, notes: $notes) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const RUN_HR_KARKUN_AUDIT_AUTO_CHECKS: TypedDocumentNode<
  RunHrKarkunAuditAutoChecksMutation,
  RunHrKarkunAuditAutoChecksMutationVariables
> = gql`
  mutation runHrKarkunAuditAutoChecks($_id: String!) {
    runHrKarkunAuditAutoChecks(_id: $_id) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const RAISE_HR_KARKUN_NCR_FROM_AUDIT_FINDING: TypedDocumentNode<
  RaiseHrKarkunNcrFromAuditFindingMutation,
  RaiseHrKarkunNcrFromAuditFindingMutationVariables
> = gql`
  mutation raiseHrKarkunNcrFromAuditFinding(
    $auditId: String!
    $findingId: String!
    $severity: String!
    $description: String
  ) {
    raiseHrKarkunNcrFromAuditFinding(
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

export const COMPLETE_HR_KARKUN_AUDIT: TypedDocumentNode<
  CompleteHrKarkunAuditMutation,
  CompleteHrKarkunAuditMutationVariables
> = gql`
  mutation completeHrKarkunAudit($_id: String!) {
    completeHrKarkunAudit(_id: $_id) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

export const CANCEL_HR_KARKUN_AUDIT: TypedDocumentNode<
  CancelHrKarkunAuditMutation,
  CancelHrKarkunAuditMutationVariables
> = gql`
  mutation cancelHrKarkunAudit($_id: String!, $cancellationReason: String) {
    cancelHrKarkunAudit(_id: $_id, cancellationReason: $cancellationReason) {
      ...HrKarkunAuditFields
    }
  }
  ${KARKUN_AUDIT_FIELDS}
`;

const PAGED_HR_KARKUN_AUDITORS = gql`
  query pagedHrKarkunAuditors(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunAuditors(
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
export const karkunAuditorSource: PersonSearchSource<PagedHrKarkunAuditorsQuery> = {
  query: PAGED_HR_KARKUN_AUDITORS,
  select: data => data.pagedHrKarkunAuditors,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after an audit changes. */
export const KARKUN_AUDIT_REFETCH_QUERIES = [
  'pagedHrKarkunAudits',
  'hrKarkunAuditById',
  'allHrKarkunAuditChecklists',
  'pagedHrKarkunNcrs',
  'hrKarkunQmsDashboard',
];
