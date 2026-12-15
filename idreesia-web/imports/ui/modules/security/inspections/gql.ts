import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllSecurityInspectionChecklistsQuery,
  AllSecurityInspectionChecklistsQueryVariables,
  CancelSecurityInspectionMutation,
  CancelSecurityInspectionMutationVariables,
  CompleteSecurityInspectionMutation,
  CompleteSecurityInspectionMutationVariables,
  CreateSecurityInspectionChecklistMutation,
  CreateSecurityInspectionChecklistMutationVariables,
  CreateSecurityInspectionMutation,
  CreateSecurityInspectionMutationVariables,
  PagedSecurityInspectionsQuery,
  PagedSecurityInspectionsQueryVariables,
  RaiseSecurityIncidentFromInspectionFindingMutation,
  RaiseSecurityIncidentFromInspectionFindingMutationVariables,
  RecordSecurityInspectionFindingMutation,
  RecordSecurityInspectionFindingMutationVariables,
  RemoveSecurityInspectionChecklistMutation,
  RemoveSecurityInspectionChecklistMutationVariables,
  SecurityInspectionByIdQuery,
  SecurityInspectionByIdQueryVariables,
  StartSecurityInspectionMutation,
  StartSecurityInspectionMutationVariables,
  UpdateSecurityInspectionChecklistMutation,
  UpdateSecurityInspectionChecklistMutationVariables,
  UpdateSecurityInspectionMutation,
  UpdateSecurityInspectionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_INSPECTION_CHECKLIST_FIELDS = gql`
  fragment SecurityInspectionChecklistFields on SecurityInspectionChecklistType {
    _id
    name
    isActive
    usageCount
    items {
      _id
      title
      guidance
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

const SECURITY_INSPECTION_SUMMARY_FIELDS = gql`
  fragment SecurityInspectionSummaryFields on SecurityInspectionType {
    _id
    inspectionNo
    title
    checklistId
    checklistName
    inspectionDate
    inspectorPersonId
    boothId
    areaId
    eventId
    status
    failedCount
    version
    inspector {
      _id
      sharedData {
        name
      }
    }
    booth {
      _id
      name
    }
    area {
      _id
      name
    }
    event {
      _id
      name
    }
  }
`;

const SECURITY_INSPECTION_FIELDS = gql`
  fragment SecurityInspectionFields on SecurityInspectionType {
    ...SecurityInspectionSummaryFields
    findings {
      _id
      itemId
      title
      guidance
      result
      notes
      incidentId
      incident {
        _id
        incidentNo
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
  ${SECURITY_INSPECTION_SUMMARY_FIELDS}
`;

export const ALL_SECURITY_INSPECTION_CHECKLISTS: TypedDocumentNode<
  AllSecurityInspectionChecklistsQuery,
  AllSecurityInspectionChecklistsQueryVariables
> = gql`
  query allSecurityInspectionChecklists {
    allSecurityInspectionChecklists {
      ...SecurityInspectionChecklistFields
    }
  }
  ${SECURITY_INSPECTION_CHECKLIST_FIELDS}
`;

export const CREATE_SECURITY_INSPECTION_CHECKLIST: TypedDocumentNode<
  CreateSecurityInspectionChecklistMutation,
  CreateSecurityInspectionChecklistMutationVariables
> = gql`
  mutation createSecurityInspectionChecklist(
    $name: String!
    $items: [SecurityInspectionChecklistItemInput]!
    $isActive: Boolean!
  ) {
    createSecurityInspectionChecklist(name: $name, items: $items, isActive: $isActive) {
      ...SecurityInspectionChecklistFields
    }
  }
  ${SECURITY_INSPECTION_CHECKLIST_FIELDS}
`;

export const UPDATE_SECURITY_INSPECTION_CHECKLIST: TypedDocumentNode<
  UpdateSecurityInspectionChecklistMutation,
  UpdateSecurityInspectionChecklistMutationVariables
> = gql`
  mutation updateSecurityInspectionChecklist(
    $_id: String!
    $name: String!
    $items: [SecurityInspectionChecklistItemInput]!
    $isActive: Boolean!
  ) {
    updateSecurityInspectionChecklist(_id: $_id, name: $name, items: $items, isActive: $isActive) {
      ...SecurityInspectionChecklistFields
    }
  }
  ${SECURITY_INSPECTION_CHECKLIST_FIELDS}
`;

export const REMOVE_SECURITY_INSPECTION_CHECKLIST: TypedDocumentNode<
  RemoveSecurityInspectionChecklistMutation,
  RemoveSecurityInspectionChecklistMutationVariables
> = gql`
  mutation removeSecurityInspectionChecklist($_id: String!) {
    removeSecurityInspectionChecklist(_id: $_id)
  }
`;

export const PAGED_SECURITY_INSPECTIONS: TypedDocumentNode<
  PagedSecurityInspectionsQuery,
  PagedSecurityInspectionsQueryVariables
> = gql`
  query pagedSecurityInspections(
    $statuses: [String]
    $checklistId: String
    $boothId: String
    $areaId: String
    $eventId: String
    $withFailures: Boolean
    $text: String
    $dateFrom: String
    $dateTo: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityInspections(
      statuses: $statuses
      checklistId: $checklistId
      boothId: $boothId
      areaId: $areaId
      eventId: $eventId
      withFailures: $withFailures
      text: $text
      dateFrom: $dateFrom
      dateTo: $dateTo
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...SecurityInspectionSummaryFields
      }
    }
  }
  ${SECURITY_INSPECTION_SUMMARY_FIELDS}
`;

export const SECURITY_INSPECTION_BY_ID: TypedDocumentNode<
  SecurityInspectionByIdQuery,
  SecurityInspectionByIdQueryVariables
> = gql`
  query securityInspectionById($_id: String!) {
    securityInspectionById(_id: $_id) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const CREATE_SECURITY_INSPECTION: TypedDocumentNode<
  CreateSecurityInspectionMutation,
  CreateSecurityInspectionMutationVariables
> = gql`
  mutation createSecurityInspection(
    $checklistId: String!
    $title: String!
    $inspectionDate: String!
    $inspectorPersonId: String
    $boothId: String
    $areaId: String
    $eventId: String
  ) {
    createSecurityInspection(
      checklistId: $checklistId
      title: $title
      inspectionDate: $inspectionDate
      inspectorPersonId: $inspectorPersonId
      boothId: $boothId
      areaId: $areaId
      eventId: $eventId
    ) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const UPDATE_SECURITY_INSPECTION: TypedDocumentNode<
  UpdateSecurityInspectionMutation,
  UpdateSecurityInspectionMutationVariables
> = gql`
  mutation updateSecurityInspection(
    $_id: String!
    $version: Int!
    $title: String!
    $inspectionDate: String!
    $inspectorPersonId: String
    $boothId: String
    $areaId: String
    $eventId: String
  ) {
    updateSecurityInspection(
      _id: $_id
      version: $version
      title: $title
      inspectionDate: $inspectionDate
      inspectorPersonId: $inspectorPersonId
      boothId: $boothId
      areaId: $areaId
      eventId: $eventId
    ) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const START_SECURITY_INSPECTION: TypedDocumentNode<
  StartSecurityInspectionMutation,
  StartSecurityInspectionMutationVariables
> = gql`
  mutation startSecurityInspection($_id: String!) {
    startSecurityInspection(_id: $_id) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const RECORD_SECURITY_INSPECTION_FINDING: TypedDocumentNode<
  RecordSecurityInspectionFindingMutation,
  RecordSecurityInspectionFindingMutationVariables
> = gql`
  mutation recordSecurityInspectionFinding(
    $inspectionId: String!
    $findingId: String!
    $result: String
    $notes: String
  ) {
    recordSecurityInspectionFinding(
      inspectionId: $inspectionId
      findingId: $findingId
      result: $result
      notes: $notes
    ) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const COMPLETE_SECURITY_INSPECTION: TypedDocumentNode<
  CompleteSecurityInspectionMutation,
  CompleteSecurityInspectionMutationVariables
> = gql`
  mutation completeSecurityInspection($_id: String!) {
    completeSecurityInspection(_id: $_id) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const CANCEL_SECURITY_INSPECTION: TypedDocumentNode<
  CancelSecurityInspectionMutation,
  CancelSecurityInspectionMutationVariables
> = gql`
  mutation cancelSecurityInspection($_id: String!, $reason: String!) {
    cancelSecurityInspection(_id: $_id, reason: $reason) {
      ...SecurityInspectionFields
    }
  }
  ${SECURITY_INSPECTION_FIELDS}
`;

export const RAISE_SECURITY_INCIDENT_FROM_INSPECTION_FINDING: TypedDocumentNode<
  RaiseSecurityIncidentFromInspectionFindingMutation,
  RaiseSecurityIncidentFromInspectionFindingMutationVariables
> = gql`
  mutation raiseSecurityIncidentFromInspectionFinding(
    $inspectionId: String!
    $findingId: String!
    $severity: String!
    $description: String
  ) {
    raiseSecurityIncidentFromInspectionFinding(
      inspectionId: $inspectionId
      findingId: $findingId
      severity: $severity
      description: $description
    ) {
      _id
      incidentNo
    }
  }
`;

/** Queries to refetch after an inspection or a checklist changes. */
export const SECURITY_INSPECTION_REFETCH_QUERIES = [
  'pagedSecurityInspections',
  'securityInspectionById',
  'allSecurityInspectionChecklists',
];
