import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  JobRosterDaysQuery,
  JobRosterDaysQueryVariables,
  PagedHrRosterEmployeesQuery,
  PagedHrRosterEmployeesQueryVariables,
  SetEmployeeDayOverrideMutation,
  SetEmployeeDayOverrideMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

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
          addedForDay
          off
          movedToJobName
          leave
          attendance
        }
        addedEmployeeIds
        absentEmployeeIds
      }
    }
  }
`;

export const SET_EMPLOYEE_DAY_OVERRIDE: TypedDocumentNode<
  SetEmployeeDayOverrideMutation,
  SetEmployeeDayOverrideMutationVariables
> = gql`
  mutation setEmployeeDayOverride(
    $jobId: String!
    $date: String!
    $addedEmployeeIds: [String!]
    $absentEmployeeIds: [String!]
  ) {
    setEmployeeDayOverride(
      jobId: $jobId
      date: $date
      addedEmployeeIds: $addedEmployeeIds
      absentEmployeeIds: $absentEmployeeIds
    )
  }
`;

const PAGED_HR_ROSTER_EMPLOYEES: TypedDocumentNode<
  PagedHrRosterEmployeesQuery,
  PagedHrRosterEmployeesQueryVariables
> = gql`
  query pagedHrRosterEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrRosterEmployees(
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

/** Current employees, to add to a job's roster for a day. */
export const hrRosterEmployeeSource: PersonSearchSource<PagedHrRosterEmployeesQuery> = {
  query: PAGED_HR_ROSTER_EMPLOYEES,
  select: data => data.pagedHrRosterEmployees,
  description: 'Showing current employees.',
};
