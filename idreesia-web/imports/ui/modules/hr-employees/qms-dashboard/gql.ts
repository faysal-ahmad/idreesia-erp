import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  QmsDashboardQuery,
  QmsDashboardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const QMS_DASHBOARD: TypedDocumentNode<QmsDashboardQuery, QmsDashboardQueryVariables> = gql`
  query qmsDashboard($jobId: String) {
    qmsDashboard(jobId: $jobId) {
      asOf
      headcount
      competence {
        required
        met
        coveragePercent
        expiring
        expired
        missing
      }
      perJob {
        jobId
        employees
        required
        met
        coveragePercent
        expired
        missing
        job {
          _id
          name
        }
      }
      training {
        sessionsCompleted
        peopleTrained
        effectivenessDue
      }
      appraisals {
        appraised
        coveragePercent
        probationWithoutAppraisal
      }
      documents {
        active
        audience
        acknowledged
        acknowledgementPercent
        reviewDue
      }
      capa {
        openNcrs
        awaitingClosure
        overdueActions
      }
      people {
        exits
        turnoverPercent
        probationConfirmed
        probationExited
        probationPassPercent
      }
      alerts {
        key
        count
        message
      }
    }
  }
`;
