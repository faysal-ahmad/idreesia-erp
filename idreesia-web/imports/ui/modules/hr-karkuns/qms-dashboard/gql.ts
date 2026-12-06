import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  HrKarkunQmsDashboardQuery,
  HrKarkunQmsDashboardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const HR_KARKUN_QMS_DASHBOARD: TypedDocumentNode<
  HrKarkunQmsDashboardQuery,
  HrKarkunQmsDashboardQueryVariables
> = gql`
  query hrKarkunQmsDashboard($dutyId: String) {
    hrKarkunQmsDashboard(dutyId: $dutyId) {
      asOf
      activeKarkuns
      competence {
        required
        met
        coveragePercent
        expiring
        expired
        missing
      }
      perDuty {
        dutyId
        karkuns
        required
        met
        coveragePercent
        missing
        expiring
        expired
        attendance {
          marked
          presentPercent
          latePercent
          absentPercent
        }
        duty {
          _id
          name
        }
      }
      training {
        sessionsCompleted
        karkunsTrained
      }
      documents {
        active
        audience
        acknowledged
        acknowledgementPercent
        reviewDue
      }
      inductions {
        open
        overdue
      }
      capa {
        openNcrs
        awaitingClosure
        overdueActions
      }
      attendance {
        fromDate
        toDate
        marked
        present
        late
        absent
        presentPercent
        latePercent
        absentPercent
        karkunsWithoutDuty
      }
      alerts {
        key
        count
        message
      }
    }
  }
`;
