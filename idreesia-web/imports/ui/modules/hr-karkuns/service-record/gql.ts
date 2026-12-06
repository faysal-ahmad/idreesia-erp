import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  HrKarkunServiceRecordQuery,
  HrKarkunServiceRecordQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SERVICE_ATTENDANCE_FIELDS = gql`
  fragment HrKarkunServiceAttendanceFields on HrKarkunServiceAttendanceFiguresType {
    daysOnDuty
    shifts
    present
    late
    absent
    unmarked
    reliabilityPercent
  }
`;

export const HR_KARKUN_SERVICE_RECORD: TypedDocumentNode<
  HrKarkunServiceRecordQuery,
  HrKarkunServiceRecordQueryVariables
> = gql`
  query hrKarkunServiceRecord($personId: String!) {
    hrKarkunServiceRecord(personId: $personId) {
      personId
      teams {
        teamId
        teamName
        dutyId
        locationId
        shiftId
        isCoordinator
        duty {
          _id
          name
        }
        location {
          _id
          name
        }
        shift {
          _id
          name
        }
      }
      attendance {
        firstDutyDate
        lastDutyDate
        allTime {
          ...HrKarkunServiceAttendanceFields
        }
        lastTwelveMonths {
          ...HrKarkunServiceAttendanceFields
        }
      }
      training {
        sessionsAttended
        sessionsPassed
        sessions {
          sessionId
          courseId
          title
          scheduledOn
          attendance
          result
        }
      }
      currentCompetences
      inductionsCompleted
      documents {
        applicable
        acknowledged
      }
    }
  }
  ${SERVICE_ATTENDANCE_FIELDS}
`;
