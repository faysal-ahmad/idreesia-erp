import {
  getSecurityQmsSettings,
  updateSecurityQmsSettings,
} from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import { getSecurityQmsDashboard } from 'meteor/idreesia-common/server/business-logic/security/security-qms-dashboard';

import { securityQmsDashboardAccessOf } from './access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  Query: {
    securityQmsDashboard: async (obj, filter, { user }) =>
      getSecurityQmsDashboard(filter, securityQmsDashboardAccessOf(user)),
    securityQmsSettings: async () => getSecurityQmsSettings(),
  },

  Mutation: {
    updateSecurityQmsSettings: async (obj, values, { user }) =>
      updateSecurityQmsSettings(values, user),
  },
};

export default resolvers;
