import {
  createMehfilCoordinationKarkun,
  deleteMehfilCoordinationKarkun,
  findMehfilCoordinationKarkun,
  promoteMehfilCoordinationKarkun,
  searchMehfilCoordinationKarkunCandidatePeople,
  searchMehfilCoordinationKarkuns,
  setMehfilCoordinationKarkunImage,
  updateMehfilCoordinationKarkun,
  type MehfilCoordinationKarkunFilter,
} from 'meteor/idreesia-common/server/business-logic/mehfil-coordination';

interface ResolverContext {
  user: { _id: string };
}

interface PickerArgs {
  name?: string;
  cnicNumber?: string;
  phoneNumber?: string;
  pageIndex?: string;
  pageSize?: string;
}

type KarkunValues = { cityLocationId: string; mehfilLocationId?: string } & Record<
  string,
  unknown
>;

export default {
  Query: {
    mehfilCoordinationKarkunById: async (_obj: unknown, { _id }: { _id: string }) =>
      findMehfilCoordinationKarkun(_id),

    pagedMehfilCoordinationKarkuns: async (
      _obj: unknown,
      { filter }: { filter?: MehfilCoordinationKarkunFilter }
    ) => searchMehfilCoordinationKarkuns(filter ?? {}),

    pagedMehfilCoordinationKarkunCandidatePeople: async (_obj: unknown, args: PickerArgs) =>
      searchMehfilCoordinationKarkunCandidatePeople(args),
  },

  Mutation: {
    createMehfilCoordinationKarkun: async (
      _obj: unknown,
      values: KarkunValues,
      { user }: ResolverContext
    ) => createMehfilCoordinationKarkun(values, user),

    promoteMehfilCoordinationKarkun: async (
      _obj: unknown,
      {
        _id,
        cityLocationId,
        mehfilLocationId,
      }: { _id: string; cityLocationId: string; mehfilLocationId?: string },
      { user }: ResolverContext
    ) => promoteMehfilCoordinationKarkun(_id, { cityLocationId, mehfilLocationId }, user),

    updateMehfilCoordinationKarkun: async (
      _obj: unknown,
      values: { _id: string } & KarkunValues,
      { user }: ResolverContext
    ) => updateMehfilCoordinationKarkun(values, user),

    deleteMehfilCoordinationKarkun: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => deleteMehfilCoordinationKarkun(_id, user),

    setMehfilCoordinationKarkunProfileImage: async (
      _obj: unknown,
      { _id, imageData }: { _id: string; imageData: string },
      { user }: ResolverContext
    ) => setMehfilCoordinationKarkunImage(_id, imageData, user),
  },
};
