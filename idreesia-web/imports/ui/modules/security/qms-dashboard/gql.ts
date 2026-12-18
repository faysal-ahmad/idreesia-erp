import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SecurityQmsDashboardQuery,
  SecurityQmsDashboardQueryVariables,
  SecurityQmsSettingsQuery,
  SecurityQmsSettingsQueryVariables,
  UpdateSecurityQmsSettingsMutation,
  UpdateSecurityQmsSettingsMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const SECURITY_QMS_DASHBOARD: TypedDocumentNode<
  SecurityQmsDashboardQuery,
  SecurityQmsDashboardQueryVariables
> = gql`
  query securityQmsDashboard($dateFrom: String, $dateTo: String, $eventId: String) {
    securityQmsDashboard(dateFrom: $dateFrom, dateTo: $dateTo, eventId: $eventId) {
      dateFrom
      dateTo
      eventId
      incidents {
        total
        open
        closed
        cancelled
        meanHoursToAcknowledge
        meanHoursToClose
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
        heatmap {
          day
          hour
          count
        }
        monthly {
          month
          reported
          closed
        }
      }
      actionsByOwner {
        personId
        name
        open
        overdue
      }
      repeatPeople {
        personId
        name
        count
      }
      risks {
        active
        reviewOverdue
        byLevel {
          key
          label
          count
        }
      }
      inspections {
        completed
        withFailures
        drills
      }
      alerts {
        key
        count
        message
      }
    }
  }
`;

export const SECURITY_QMS_SETTINGS: TypedDocumentNode<
  SecurityQmsSettingsQuery,
  SecurityQmsSettingsQueryVariables
> = gql`
  query securityQmsSettings {
    securityQmsSettings {
      restrictionExpiryWarningDays
      drillIntervalDays
      updatedAt
      updatedBy
    }
  }
`;

export const UPDATE_SECURITY_QMS_SETTINGS: TypedDocumentNode<
  UpdateSecurityQmsSettingsMutation,
  UpdateSecurityQmsSettingsMutationVariables
> = gql`
  mutation updateSecurityQmsSettings($restrictionExpiryWarningDays: Int!, $drillIntervalDays: Int!) {
    updateSecurityQmsSettings(
      restrictionExpiryWarningDays: $restrictionExpiryWarningDays
      drillIntervalDays: $drillIntervalDays
    ) {
      restrictionExpiryWarningDays
      drillIntervalDays
      updatedAt
      updatedBy
    }
  }
`;
