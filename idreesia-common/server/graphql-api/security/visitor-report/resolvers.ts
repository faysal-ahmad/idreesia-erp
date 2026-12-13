import { getVisitorReport } from 'meteor/idreesia-common/server/business-logic/security/visitor-report';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  Query: {
    pagedVisitorReport: async (obj, { queryString }) => getVisitorReport(queryString),
  },
};

export default resolvers;
