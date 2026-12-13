import {
  VisitorTokenStatus,
  VisitorTokenTypes,
  type VehicleTypeValue,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { VisitorTokens } from 'meteor/idreesia-common/server/collections/security';
import {
  cancelVisitorToken,
  findIssuedVisitorToken,
  issueVisitorToken,
  returnVisitorToken,
} from 'meteor/idreesia-common/server/business-logic/security/visitor-tokens';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  VisitorTokenType: {
    refVisitor: async visitorToken =>
      People.findOneAsync({ _id: { $eq: visitorToken.visitorId } }),
  },

  Query: {
    securityVisitorByToken: async (obj, { tokenType, tokenNumber }) =>
      findIssuedVisitorToken(tokenType as VisitorTokenTypeValue, tokenNumber),

    issuedVisitorTokensByVisitorId: async (obj, { visitorId }) =>
      VisitorTokens.find(
        { visitorId: { $eq: visitorId }, status: VisitorTokenStatus.ISSUED },
        { sort: { issuedAt: 1 } }
      ).fetchAsync(),

    outstandingVisitorTokens: async (obj, { tokenType }) =>
      VisitorTokens.find(
        { tokenType: { $eq: tokenType }, status: VisitorTokenStatus.ISSUED },
        { sort: { issuedAt: 1 } }
      ).fetchAsync(),

    visitorTokensByVisitorId: async (obj, { visitorId }) =>
      VisitorTokens.find(
        { visitorId: { $eq: visitorId } },
        { sort: { issuedAt: -1 } }
      ).fetchAsync(),
  },

  Mutation: {
    issueBagToken: async (obj, { visitorId, tokenNumber, baggageDetails }, { user }) =>
      issueVisitorToken(
        { visitorId, tokenType: VisitorTokenTypes.BAG, tokenNumber, baggageDetails },
        user
      ),

    issueParkingToken: async (
      obj,
      { visitorId, tokenNumber, vehicleType, registrationNumber },
      { user }
    ) =>
      issueVisitorToken(
        {
          visitorId,
          tokenType: VisitorTokenTypes.PARKING,
          tokenNumber,
          vehicleType: vehicleType as VehicleTypeValue,
          registrationNumber,
        },
        user
      ),

    returnBagToken: async (obj, { _id }, { user }) =>
      returnVisitorToken(_id, VisitorTokenTypes.BAG, user),

    returnParkingToken: async (obj, { _id }, { user }) =>
      returnVisitorToken(_id, VisitorTokenTypes.PARKING, user),

    cancelBagToken: async (obj, { _id }, { user }) =>
      cancelVisitorToken(_id, VisitorTokenTypes.BAG, user),

    cancelParkingToken: async (obj, { _id }, { user }) =>
      cancelVisitorToken(_id, VisitorTokenTypes.PARKING, user),
  },
};

export default resolvers;
