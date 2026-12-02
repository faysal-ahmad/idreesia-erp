import { getJobRosterDays } from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-roster';
import { getEmployeeAttendanceSheet } from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-attendance-sheet';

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
  },
};

export default resolvers;
