import {
  createPerson,
  findPeople,
  getPerson,
  listFilledQuestionnaires,
  listRelationships,
  removeRelationship,
  searchPeople,
  setRelationship,
  updatePerson,
  type PersonNumbers,
  type PersonValues,
  type RelationshipInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
  loaders: {
    correspondence: {
      conversationCounts: { load(personId: string): Promise<number> };
      people: { load(personId: string): Promise<unknown> };
    };
  };
}

export default {
  CorrespondencePersonType: {
    conversationCount: async (
      { _id }: { _id: string },
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.conversationCounts.load(_id),
  },
  CorrespondenceRelationshipType: {
    relatedPerson: async (
      { relatedPersonId }: { relatedPersonId: string },
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.people.load(relatedPersonId),
  },

  Query: {
    correspondenceFilledQuestionnaires: async (
      _obj: unknown,
      { personId }: { personId: string }
    ) => listFilledQuestionnaires(personId),
    correspondenceRelationships: async (_obj: unknown, { personId }: { personId: string }) =>
      listRelationships(personId),
    pagedCorrespondencePeople: async (
      _obj: unknown,
      args: Parameters<typeof searchPeople>[0]
    ) => searchPeople(args),
    correspondencePersonById: async (_obj: unknown, { _id }: { _id: string }) =>
      getPerson(_id),
    correspondencePersonLookup: async (
      _obj: unknown,
      numbers: PersonNumbers
    ) => findPeople(numbers),
  },

  Mutation: {
    setCorrespondenceRelationship: async (
      _obj: unknown,
      input: RelationshipInput,
      { user }: ResolverContext
    ) => setRelationship(input, user),
    removeCorrespondenceRelationship: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => removeRelationship(_id, user),
    createCorrespondencePerson: async (
      _obj: unknown,
      values: PersonValues,
      { user }: ResolverContext
    ) => createPerson(values, user),
    updateCorrespondencePerson: async (
      _obj: unknown,
      args: PersonValues & { _id: string },
      { user }: ResolverContext
    ) => updatePerson(args, user),
  },
};
