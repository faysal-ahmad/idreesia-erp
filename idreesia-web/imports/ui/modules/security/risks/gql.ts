import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CloseSecurityRiskMutation,
  CloseSecurityRiskMutationVariables,
  CopySecurityEventRisksMutation,
  CopySecurityEventRisksMutationVariables,
  CreateSecurityRiskMutation,
  CreateSecurityRiskMutationVariables,
  PagedSecurityQmsPeopleQuery,
  PagedSecurityRisksQuery,
  PagedSecurityRisksQueryVariables,
  ReopenSecurityRiskMutation,
  ReopenSecurityRiskMutationVariables,
  ReviewSecurityRiskMutation,
  ReviewSecurityRiskMutationVariables,
  SecurityEventRiskAssessmentQuery,
  SecurityEventRiskAssessmentQueryVariables,
  SecurityIncidentRiskOptionsQuery,
  SecurityIncidentRiskOptionsQueryVariables,
  SecurityRiskByIdQuery,
  SecurityRiskByIdQueryVariables,
  UpdateSecurityRiskMutation,
  UpdateSecurityRiskMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const SECURITY_RISK_SUMMARY_FIELDS = gql`
  fragment SecurityRiskSummaryFields on SecurityRiskType {
    _id
    riskNo
    title
    eventId
    areaId
    likelihood
    impact
    score
    level
    residualLikelihood
    residualImpact
    residualScore
    residualLevel
    ownerPersonId
    reviewDate
    reviewOverdue
    status
    version
    event {
      _id
      name
    }
    area {
      _id
      name
    }
    owner {
      _id
      sharedData {
        name
      }
    }
  }
`;

const SECURITY_RISK_FIELDS = gql`
  fragment SecurityRiskFields on SecurityRiskType {
    ...SecurityRiskSummaryFields
    description
    controls
    reviews {
      at
      by
      notes
    }
    closedAt
    closedBy
    closureReason
    incidents {
      _id
      incidentNo
      title
      occurredAt
      severity
      status
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${SECURITY_RISK_SUMMARY_FIELDS}
`;

export const PAGED_SECURITY_RISKS: TypedDocumentNode<
  PagedSecurityRisksQuery,
  PagedSecurityRisksQueryVariables
> = gql`
  query pagedSecurityRisks(
    $statuses: [String]
    $level: String
    $eventId: String
    $areaId: String
    $reviewOverdue: Boolean
    $text: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityRisks(
      statuses: $statuses
      level: $level
      eventId: $eventId
      areaId: $areaId
      reviewOverdue: $reviewOverdue
      text: $text
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...SecurityRiskSummaryFields
      }
    }
  }
  ${SECURITY_RISK_SUMMARY_FIELDS}
`;

export const SECURITY_RISK_BY_ID: TypedDocumentNode<
  SecurityRiskByIdQuery,
  SecurityRiskByIdQueryVariables
> = gql`
  query securityRiskById($_id: String!) {
    securityRiskById(_id: $_id) {
      ...SecurityRiskFields
    }
  }
  ${SECURITY_RISK_FIELDS}
`;

export const SECURITY_EVENT_RISK_ASSESSMENT: TypedDocumentNode<
  SecurityEventRiskAssessmentQuery,
  SecurityEventRiskAssessmentQueryVariables
> = gql`
  query securityEventRiskAssessment($eventId: String!) {
    securityEventRiskAssessment(eventId: $eventId) {
      eventId
      totalIncidents
      linkedToEventRisks
      linkedToOtherRisks
      unforeseenIncidents
      risks {
        incidentCount
        risk {
          ...SecurityRiskSummaryFields
          controls
        }
      }
    }
  }
  ${SECURITY_RISK_SUMMARY_FIELDS}
`;

export const SECURITY_INCIDENT_RISK_OPTIONS: TypedDocumentNode<
  SecurityIncidentRiskOptionsQuery,
  SecurityIncidentRiskOptionsQueryVariables
> = gql`
  query securityIncidentRiskOptions($eventId: String, $text: String) {
    securityIncidentRiskOptions(eventId: $eventId, text: $text) {
      _id
      riskNo
      title
      status
    }
  }
`;

export const CREATE_SECURITY_RISK: TypedDocumentNode<
  CreateSecurityRiskMutation,
  CreateSecurityRiskMutationVariables
> = gql`
  mutation createSecurityRisk(
    $title: String!
    $description: String
    $eventId: String
    $areaId: String
    $likelihood: Int!
    $impact: Int!
    $controls: [String]
    $residualLikelihood: Int
    $residualImpact: Int
    $ownerPersonId: String
    $reviewDate: String
  ) {
    createSecurityRisk(
      title: $title
      description: $description
      eventId: $eventId
      areaId: $areaId
      likelihood: $likelihood
      impact: $impact
      controls: $controls
      residualLikelihood: $residualLikelihood
      residualImpact: $residualImpact
      ownerPersonId: $ownerPersonId
      reviewDate: $reviewDate
    ) {
      ...SecurityRiskFields
    }
  }
  ${SECURITY_RISK_FIELDS}
`;

export const UPDATE_SECURITY_RISK: TypedDocumentNode<
  UpdateSecurityRiskMutation,
  UpdateSecurityRiskMutationVariables
> = gql`
  mutation updateSecurityRisk(
    $_id: String!
    $version: Int!
    $title: String!
    $description: String
    $eventId: String
    $areaId: String
    $likelihood: Int!
    $impact: Int!
    $controls: [String]
    $residualLikelihood: Int
    $residualImpact: Int
    $ownerPersonId: String
    $reviewDate: String
  ) {
    updateSecurityRisk(
      _id: $_id
      version: $version
      title: $title
      description: $description
      eventId: $eventId
      areaId: $areaId
      likelihood: $likelihood
      impact: $impact
      controls: $controls
      residualLikelihood: $residualLikelihood
      residualImpact: $residualImpact
      ownerPersonId: $ownerPersonId
      reviewDate: $reviewDate
    ) {
      ...SecurityRiskFields
    }
  }
  ${SECURITY_RISK_FIELDS}
`;

export const REVIEW_SECURITY_RISK: TypedDocumentNode<
  ReviewSecurityRiskMutation,
  ReviewSecurityRiskMutationVariables
> = gql`
  mutation reviewSecurityRisk(
    $_id: String!
    $version: Int!
    $notes: String
    $nextReviewDate: String
  ) {
    reviewSecurityRisk(
      _id: $_id
      version: $version
      notes: $notes
      nextReviewDate: $nextReviewDate
    ) {
      ...SecurityRiskFields
    }
  }
  ${SECURITY_RISK_FIELDS}
`;

export const CLOSE_SECURITY_RISK: TypedDocumentNode<
  CloseSecurityRiskMutation,
  CloseSecurityRiskMutationVariables
> = gql`
  mutation closeSecurityRisk($_id: String!, $version: Int!, $reason: String!) {
    closeSecurityRisk(_id: $_id, version: $version, reason: $reason) {
      ...SecurityRiskFields
    }
  }
  ${SECURITY_RISK_FIELDS}
`;

export const REOPEN_SECURITY_RISK: TypedDocumentNode<
  ReopenSecurityRiskMutation,
  ReopenSecurityRiskMutationVariables
> = gql`
  mutation reopenSecurityRisk($_id: String!, $version: Int!) {
    reopenSecurityRisk(_id: $_id, version: $version) {
      ...SecurityRiskFields
    }
  }
  ${SECURITY_RISK_FIELDS}
`;

export const COPY_SECURITY_EVENT_RISKS: TypedDocumentNode<
  CopySecurityEventRisksMutation,
  CopySecurityEventRisksMutationVariables
> = gql`
  mutation copySecurityEventRisks($fromEventId: String!, $toEventId: String!) {
    copySecurityEventRisks(fromEventId: $fromEventId, toEventId: $toEventId)
  }
`;

const PAGED_SECURITY_QMS_PEOPLE = gql`
  query pagedSecurityQmsPeople(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityQmsPeople(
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

/** Visitors, karkuns and employees: risk owners, inspectors and drill coordinators. */
export const securityQmsPeopleSource: PersonSearchSource<PagedSecurityQmsPeopleQuery> = {
  query: PAGED_SECURITY_QMS_PEOPLE,
  select: data => data.pagedSecurityQmsPeople,
  description: 'Showing visitors, karkuns and employees.',
};

/** Queries to refetch after a risk changes. */
export const SECURITY_RISK_REFETCH_QUERIES = [
  'pagedSecurityRisks',
  'securityRiskById',
  'securityEventRiskAssessment',
];
