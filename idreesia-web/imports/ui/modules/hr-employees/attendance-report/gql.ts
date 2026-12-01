import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  EmployeeAttendanceSheetQuery,
  EmployeeAttendanceSheetQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const EMPLOYEE_ATTENDANCE_SHEET: TypedDocumentNode<
  EmployeeAttendanceSheetQuery,
  EmployeeAttendanceSheetQueryVariables
> = gql`
  query employeeAttendanceSheet($month: String!, $jobId: String) {
    employeeAttendanceSheet(month: $month, jobId: $jobId) {
      _id
      month
      employeeId
      name
      cnicNumber
      contactNumber
      imageUrl
      imageThumbnailUrl
      jobId
      jobName
      daysOnRoster
      presentCount
      lateCount
      absentCount
      unmarkedCount
      leaveDays
      percentage
    }
  }
`;

export type SheetRow = NonNullable<
  NonNullable<EmployeeAttendanceSheetQuery['employeeAttendanceSheet']>[number]
> & { _id: string; employeeId: string };

export const SHEET_PARAM_NAMES = ['selectedMonth', 'jobId'];

export interface SheetParams {
  selectedMonth?: string;
  jobId?: string;
}

/** Query string shared by the list and the print page. */
export const sheetQueryString = (params: SheetParams) =>
  new URLSearchParams({
    selectedMonth: params.selectedMonth ?? '',
    jobId: params.jobId ?? '',
  }).toString();
