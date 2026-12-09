import {
  applyForMyLeave,
  getMyAttendanceDay,
  getMyEmploymentDetails,
  getMyLeave,
  getMyLeaveRequest,
  listMyEmploymentEvents,
  type MyLeaveApplication,
  withdrawMyLeaveRequest,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/self-service';
import {
  acknowledgeMyAppraisal,
  getMyAppraisal,
  listMyAppraisals,
  listMyCompetences,
  listMyTrainingSessions,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/self-service-development';
import {
  acknowledgeMyHrDocument,
  getMyHrDocument,
  getMyHrDocumentFileDownload,
  listMyHrDocuments,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/self-service-documents';
import {
  getMyPay,
  getMySalary,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/self-service-pay';

interface Context {
  user?: { _id?: string | null; personId?: string | null } | null;
}

// Each one works on the caller's own person only (see self-service.ts).
const resolvers = {
  Query: {
    myEmploymentDetails: async (obj: unknown, args: unknown, { user }: Context) =>
      getMyEmploymentDetails(user),
    myEmploymentEvents: async (obj: unknown, args: unknown, { user }: Context) =>
      listMyEmploymentEvents(user),
    myAttendanceDay: async (obj: unknown, { date }: { date: string }, { user }: Context) =>
      getMyAttendanceDay(user, date),
    myLeave: async (obj: unknown, { year }: { year: number }, { user }: Context) =>
      getMyLeave(user, year),
    myLeaveRequest: async (obj: unknown, { _id }: { _id: string }, { user }: Context) =>
      getMyLeaveRequest(user, _id),
    myPay: async (obj: unknown, { year }: { year: number }, { user }: Context) =>
      getMyPay(user, year),
    mySalary: async (obj: unknown, { _id }: { _id: string }, { user }: Context) =>
      getMySalary(user, _id),
    myHrDocuments: async (obj: unknown, args: unknown, { user }: Context) =>
      listMyHrDocuments(user),
    myHrDocument: async (obj: unknown, { documentId }: { documentId: string }, { user }: Context) =>
      getMyHrDocument(user, documentId),
    myHrDocumentFileDownload: async (
      obj: unknown,
      { documentId, fileId }: { documentId: string; fileId: string },
      { user }: Context
    ) => getMyHrDocumentFileDownload(user, documentId, fileId),
    myCompetences: async (obj: unknown, args: unknown, { user }: Context) =>
      listMyCompetences(user),
    myTrainingSessions: async (obj: unknown, args: unknown, { user }: Context) =>
      listMyTrainingSessions(user),
    myAppraisals: async (obj: unknown, args: unknown, { user }: Context) =>
      listMyAppraisals(user),
    myAppraisal: async (obj: unknown, { _id }: { _id: string }, { user }: Context) =>
      getMyAppraisal(user, _id),
  },
  Mutation: {
    applyForMyLeave: async (obj: unknown, values: MyLeaveApplication, { user }: Context) =>
      applyForMyLeave(user, values),
    withdrawMyLeaveRequest: async (obj: unknown, { _id }: { _id: string }, { user }: Context) =>
      withdrawMyLeaveRequest(user, _id),
    acknowledgeMyHrDocument: async (
      obj: unknown,
      { documentId }: { documentId: string },
      { user }: Context
    ) => acknowledgeMyHrDocument(user, documentId),
    acknowledgeMyAppraisal: async (
      obj: unknown,
      { _id, employeeComments }: { _id: string; employeeComments?: string | null },
      { user }: Context
    ) => acknowledgeMyAppraisal(user, _id, employeeComments),
  },
};

export default resolvers;
