import {
  getJobRosterDays,
  setEmployeeDayOverride,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-roster';
import { getEmployeeAttendanceSheet } from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-attendance-sheet';
import { searchHrCurrentEmployees } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  Query: {
    jobRosterDays: async (obj, { jobId, startDate, dayCount }) =>
      getJobRosterDays(jobId, startDate, dayCount ?? undefined),
    employeeAttendanceSheet: async (obj, { month, jobId }) =>
      getEmployeeAttendanceSheet({ month, jobId }),
    pagedHrRosterEmployees: async (obj, args) => searchHrCurrentEmployees(args),
  },

  Mutation: {
    setEmployeeDayOverride: async (
      obj,
      { jobId, date, addedEmployeeIds, absentEmployeeIds },
      { user }
    ) =>
      setEmployeeDayOverride({
        jobId,
        date,
        addedEmployeeIds,
        absentEmployeeIds,
        user,
      }),
  },
};

export default resolvers;
