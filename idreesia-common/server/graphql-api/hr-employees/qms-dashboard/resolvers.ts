import { getQmsDashboard } from 'meteor/idreesia-common/server/business-logic/hr-employees/qms-dashboard';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  QmsJobFiguresType: {
    job: async (row, args, { loaders }) => loaders.hr.jobs.load(row.jobId),
  },

  Query: {
    qmsDashboard: async (obj, { jobId }) => getQmsDashboard({ jobId }),
  },
};

export default resolvers;
