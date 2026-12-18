import {
  getCommitteeDashboard,
  type CommitteeDoc,
} from 'meteor/idreesia-common/server/business-logic/admin/committee';

import { getCommitteeAccess } from '../committee/access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  Query: {
    workspaceDashboard: async (obj, { committeeId }, context) => {
      const { committee, role, isCoordinator } = getCommitteeAccess(
        context,
        committeeId
      );
      return getCommitteeDashboard(committee as unknown as CommitteeDoc, {
        userId: context.user._id,
        personId: context.user.personId ?? null,
        isCoordinator,
        role,
      });
    },
  },
};

export default resolvers;
