import { Permissions } from 'meteor/idreesia-common/constants';
import {
  getKarkunQmsAlerts,
  getKarkunQmsDashboard,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-qms-dashboard';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const accessOf = (user: Parameters<typeof hasOnePermission>[0]) => ({
  canSeeRestricted: hasOnePermission(user, [Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA]),
});

const resolvers: ResolverMap = {
  HrKarkunQmsDutyFiguresType: {
    duty: async (row, args, { loaders }) => loaders.hr.duties.load(row.dutyId),
  },

  Query: {
    hrKarkunQmsDashboard: async (obj, { dutyId }, { user }) =>
      getKarkunQmsDashboard({ dutyId }, accessOf(user)),
    hrKarkunQmsAlerts: async (obj, args, { user }) => getKarkunQmsAlerts(accessOf(user)),
  },
};

export default resolvers;
