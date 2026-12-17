import {
  addTeamMember,
  removeTeamMember,
  searchMehfilCoordinationTeamKarkuns,
} from 'meteor/idreesia-common/server/business-logic/mehfil-coordination';
import type { PickerPeopleParams } from 'meteor/idreesia-common/server/business-logic/common/people/picker-people';
import {
  MehfilCoordinationTeamMembers,
  type TeamMemberDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';
import type { getDataLoaders } from 'meteor/idreesia-common/server/data-loaders';

interface ResolverContext {
  user: { _id: string };
  loaders: ReturnType<typeof getDataLoaders>;
}

interface PersonIdArgs {
  personId: string;
}

export default {
  MehfilCoordinationTeamMemberType: {
    person: async (
      { personId }: TeamMemberDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.common.people.load(personId),
  },

  Query: {
    allMehfilCoordinationTeamMembers: async () =>
      MehfilCoordinationTeamMembers.find({}, { sort: { createdAt: 1 } }).fetchAsync(),

    pagedMehfilCoordinationTeamKarkuns: async (_obj: unknown, params: PickerPeopleParams) =>
      searchMehfilCoordinationTeamKarkuns(params),
  },

  Mutation: {
    addMehfilCoordinationTeamMember: async (
      _obj: unknown,
      { personId }: PersonIdArgs,
      { user }: ResolverContext
    ) => addTeamMember(personId, user),

    removeMehfilCoordinationTeamMember: async (
      _obj: unknown,
      { personId }: PersonIdArgs,
      { user }: ResolverContext
    ) => removeTeamMember(personId, user),
  },
};
