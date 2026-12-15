import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SecurityEventIncidentReportQuery,
  SecurityEventIncidentReportQueryVariables,
  UpdateSecurityEventLessonsLearnedMutation,
  UpdateSecurityEventLessonsLearnedMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_EVENT_INCIDENT_REPORT_FIELDS = gql`
  fragment SecurityEventIncidentReportFields on SecurityEventIncidentReportType {
    eventId
    total
    open
    closed
    cancelled
    averageHoursToClose
    byCategory {
      key
      label
      count
    }
    bySeverity {
      key
      label
      count
    }
    byArea {
      key
      label
      count
    }
    byBooth {
      key
      label
      count
    }
    byHour {
      hour
      count
    }
    incidents {
      _id
      incidentNo
      title
      occurredAt
      severity
      status
      isRestricted
      locationText
      category {
        _id
        name
      }
      booth {
        _id
        name
      }
      area {
        _id
        name
      }
    }
    lessonsLearned
    lessonsUpdatedAt
    lessonsUpdatedBy
  }
`;

export const SECURITY_EVENT_INCIDENT_REPORT: TypedDocumentNode<
  SecurityEventIncidentReportQuery,
  SecurityEventIncidentReportQueryVariables
> = gql`
  query securityEventIncidentReport($eventId: String!) {
    securityEventIncidentReport(eventId: $eventId) {
      ...SecurityEventIncidentReportFields
    }
  }
  ${SECURITY_EVENT_INCIDENT_REPORT_FIELDS}
`;

export const UPDATE_SECURITY_EVENT_LESSONS_LEARNED: TypedDocumentNode<
  UpdateSecurityEventLessonsLearnedMutation,
  UpdateSecurityEventLessonsLearnedMutationVariables
> = gql`
  mutation updateSecurityEventLessonsLearned($eventId: String!, $lessonsLearned: String) {
    updateSecurityEventLessonsLearned(eventId: $eventId, lessonsLearned: $lessonsLearned) {
      ...SecurityEventIncidentReportFields
    }
  }
  ${SECURITY_EVENT_INCIDENT_REPORT_FIELDS}
`;
