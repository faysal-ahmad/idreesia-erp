import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateSecurityDrillMutation,
  CreateSecurityDrillMutationVariables,
  PagedSecurityDrillsQuery,
  PagedSecurityDrillsQueryVariables,
  RaiseSecurityIncidentFromDrillMutation,
  RaiseSecurityIncidentFromDrillMutationVariables,
  SecurityDrillByIdQuery,
  SecurityDrillByIdQueryVariables,
  UpdateSecurityDrillMutation,
  UpdateSecurityDrillMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_DRILL_SUMMARY_FIELDS = gql`
  fragment SecurityDrillSummaryFields on SecurityDrillType {
    _id
    drillNo
    drillType
    title
    eventId
    areaId
    conductedAt
    coordinatorPersonId
    participants
    durationMinutes
    outcome
    incidentIds
    version
    event {
      _id
      name
    }
    area {
      _id
      name
    }
    coordinator {
      _id
      sharedData {
        name
      }
    }
  }
`;

const SECURITY_DRILL_FIELDS = gql`
  fragment SecurityDrillFields on SecurityDrillType {
    ...SecurityDrillSummaryFields
    observations
    fileCount
    incidents {
      _id
      incidentNo
      title
      severity
      status
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${SECURITY_DRILL_SUMMARY_FIELDS}
`;

export const PAGED_SECURITY_DRILLS: TypedDocumentNode<
  PagedSecurityDrillsQuery,
  PagedSecurityDrillsQueryVariables
> = gql`
  query pagedSecurityDrills(
    $drillType: String
    $outcome: String
    $eventId: String
    $areaId: String
    $text: String
    $dateFrom: String
    $dateTo: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityDrills(
      drillType: $drillType
      outcome: $outcome
      eventId: $eventId
      areaId: $areaId
      text: $text
      dateFrom: $dateFrom
      dateTo: $dateTo
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...SecurityDrillSummaryFields
      }
    }
  }
  ${SECURITY_DRILL_SUMMARY_FIELDS}
`;

export const SECURITY_DRILL_BY_ID: TypedDocumentNode<
  SecurityDrillByIdQuery,
  SecurityDrillByIdQueryVariables
> = gql`
  query securityDrillById($_id: String!) {
    securityDrillById(_id: $_id) {
      ...SecurityDrillFields
    }
  }
  ${SECURITY_DRILL_FIELDS}
`;

export const CREATE_SECURITY_DRILL: TypedDocumentNode<
  CreateSecurityDrillMutation,
  CreateSecurityDrillMutationVariables
> = gql`
  mutation createSecurityDrill(
    $drillType: String!
    $title: String!
    $eventId: String
    $areaId: String
    $conductedAt: String!
    $coordinatorPersonId: String
    $participants: Int
    $durationMinutes: Int
    $observations: String
    $outcome: String!
  ) {
    createSecurityDrill(
      drillType: $drillType
      title: $title
      eventId: $eventId
      areaId: $areaId
      conductedAt: $conductedAt
      coordinatorPersonId: $coordinatorPersonId
      participants: $participants
      durationMinutes: $durationMinutes
      observations: $observations
      outcome: $outcome
    ) {
      ...SecurityDrillFields
    }
  }
  ${SECURITY_DRILL_FIELDS}
`;

export const UPDATE_SECURITY_DRILL: TypedDocumentNode<
  UpdateSecurityDrillMutation,
  UpdateSecurityDrillMutationVariables
> = gql`
  mutation updateSecurityDrill(
    $_id: String!
    $version: Int!
    $drillType: String!
    $title: String!
    $eventId: String
    $areaId: String
    $conductedAt: String!
    $coordinatorPersonId: String
    $participants: Int
    $durationMinutes: Int
    $observations: String
    $outcome: String!
  ) {
    updateSecurityDrill(
      _id: $_id
      version: $version
      drillType: $drillType
      title: $title
      eventId: $eventId
      areaId: $areaId
      conductedAt: $conductedAt
      coordinatorPersonId: $coordinatorPersonId
      participants: $participants
      durationMinutes: $durationMinutes
      observations: $observations
      outcome: $outcome
    ) {
      ...SecurityDrillFields
    }
  }
  ${SECURITY_DRILL_FIELDS}
`;

export const RAISE_SECURITY_INCIDENT_FROM_DRILL: TypedDocumentNode<
  RaiseSecurityIncidentFromDrillMutation,
  RaiseSecurityIncidentFromDrillMutationVariables
> = gql`
  mutation raiseSecurityIncidentFromDrill(
    $drillId: String!
    $title: String!
    $severity: String!
    $description: String
  ) {
    raiseSecurityIncidentFromDrill(
      drillId: $drillId
      title: $title
      severity: $severity
      description: $description
    ) {
      _id
      incidentNo
    }
  }
`;

/** Queries to refetch after a drill changes. */
export const SECURITY_DRILL_REFETCH_QUERIES = ['pagedSecurityDrills', 'securityDrillById'];
