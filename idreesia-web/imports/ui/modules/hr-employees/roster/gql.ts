import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  JobRosterDaysQuery,
  JobRosterDaysQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const JOB_ROSTER_DAYS: TypedDocumentNode<
  JobRosterDaysQuery,
  JobRosterDaysQueryVariables
> = gql`
  query jobRosterDays($jobId: String!, $startDate: String!, $dayCount: Int) {
    jobRosterDays(jobId: $jobId, startDate: $startDate, dayCount: $dayCount) {
      jobId
      startDate
      days {
        date
        dayOfWeek
        locked
        employees {
          employeeId
          name
          imageUrl
          imageThumbnailUrl
          off
          leave
          attendance
        }
      }
    }
  }
`;
