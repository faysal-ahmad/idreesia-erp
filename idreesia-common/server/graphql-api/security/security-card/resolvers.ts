import {
  generateSecurityCards,
  getSecurityCards,
  searchSecurityCardPeople,
} from 'meteor/idreesia-common/server/business-logic/security/security-cards';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityCardPersonType: {
    cardBarcodeGeneratedAt: person =>
      person.cardBarcodeGeneratedAt
        ? new Date(person.cardBarcodeGeneratedAt).toISOString()
        : null,
  },

  Query: {
    pagedSecurityCardPeople: async (obj, { kind, filter }) =>
      searchSecurityCardPeople(kind, filter ?? {}),
    securityCards: async (obj, { kind, cardType, personIds, dutyId, dutyShiftId }) =>
      getSecurityCards({ kind, cardType, personIds, dutyId, dutyShiftId }),
  },

  Mutation: {
    generateSecurityCards: async (obj, { kind, personIds }, { user }) =>
      generateSecurityCards(kind, personIds, user),
  },
};

export default resolvers;
