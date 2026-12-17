import type { OrgLocationType } from 'meteor/idreesia-common/constants/organization';
import {
  createOrgLocation,
  updateOrgLocation,
} from 'meteor/idreesia-common/server/business-logic/admin';
import {
  getCommitteeMemberCounts,
  type CommitteeDoc,
} from 'meteor/idreesia-common/server/business-logic/admin/committee';
import {
  OrgLocations,
  type OrgLocationDocument,
  type OrgLocationMehfilDetails,
} from 'meteor/idreesia-common/server/collections/admin';
import type { getDataLoaders } from 'meteor/idreesia-common/server/data-loaders';

interface ResolverContext {
  user: { _id: string };
  loaders: ReturnType<typeof getDataLoaders>;
}

export default {
  MehfilCoordinationLocationType: {
    committees: async (
      { _id }: OrgLocationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.admin.locationCommittees.load(_id as string),
  },

  MehfilCoordinationLocationCommitteeType: {
    memberCount: (committee: CommitteeDoc) =>
      getCommitteeMemberCounts(committee).memberCount,
    guestCount: (committee: CommitteeDoc) =>
      getCommitteeMemberCounts(committee).guestCount,
    observerCount: (committee: CommitteeDoc) =>
      getCommitteeMemberCounts(committee).observerCount,
  },

  Query: {
    allMehfilCoordinationLocations: async () =>
      OrgLocations.find({}, { sort: { name: 1 } }).fetchAsync(),

    mehfilCoordinationLocationById: async (
      _obj: unknown,
      { _id }: { _id: string }
    ) => OrgLocations.findOneAsync({ _id }),
  },

  Mutation: {
    createMehfilCoordinationLocation: async (
      _obj: unknown,
      {
        name,
        type,
        parentId,
      }: { name: string; type: OrgLocationType; parentId?: string | null },
      { user }: ResolverContext
    ) => createOrgLocation({ name, type, parentId }, user),

    updateMehfilCoordinationLocation: async (
      _obj: unknown,
      {
        _id,
        name,
        parentId,
        mehfilDetails,
      }: {
        _id: string;
        name: string;
        parentId?: string | null;
        mehfilDetails?: OrgLocationMehfilDetails | null;
      },
      { user }: ResolverContext
    ) => updateOrgLocation({ _id, name, parentId, mehfilDetails }, user),
  },
};
