import {
  VisitorCardStatus,
  VisitorCardTypes,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { SecurityBooths, VisitorCards } from 'meteor/idreesia-common/server/collections/security';
import { findVisitorCardByNumber } from 'meteor/idreesia-common/server/business-logic/security/card-numbers';
import {
  cancelVisitorCard,
  completeVisitorCard,
  findOutstandingCardByBagLocation,
  getPagedVisitorCards,
  getVisitorCardImageUrl,
  issueVisitorCard,
  returnVisitorCard,
} from 'meteor/idreesia-common/server/business-logic/security/visitor-cards';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  VisitorCardType: {
    refVisitor: async visitorCard =>
      People.findOneAsync({ _id: { $eq: visitorCard.visitorId } }),
    imageUrl: visitorCard => getVisitorCardImageUrl(visitorCard),
    returnedToImageUrl: visitorCard =>
      getVisitorCardImageUrl({ imageKey: visitorCard.returnedToImageKey }),
    boothName: async visitorCard =>
      visitorCard.boothId
        ? (await SecurityBooths.findOneAsync({ _id: { $eq: visitorCard.boothId } }))?.name ?? null
        : null,
  },

  Query: {
    visitorCardById: async (obj, { _id }) => VisitorCards.findOneAsync({ _id: { $eq: _id } }),

    visitorCardByNumber: async (obj, { cardNumber }) => findVisitorCardByNumber(cardNumber),

    visitorCardByBagLocation: async (obj, { boothId, bagLocation }) =>
      findOutstandingCardByBagLocation(boothId, bagLocation),

    issuedVisitorCardsByVisitorId: async (obj, { visitorId }) =>
      VisitorCards.find(
        { visitorId: { $eq: visitorId }, status: VisitorCardStatus.ISSUED },
        { sort: { issuedAt: 1 } }
      ).fetchAsync(),

    outstandingBaggageCards: async () =>
      VisitorCards.find(
        { cardType: VisitorCardTypes.BAGGAGE, status: VisitorCardStatus.ISSUED },
        { sort: { issuedAt: 1 } }
      ).fetchAsync(),

    outstandingParkingCards: async () =>
      VisitorCards.find(
        { cardType: VisitorCardTypes.PARKING, status: VisitorCardStatus.ISSUED },
        { sort: { issuedAt: 1 } }
      ).fetchAsync(),

    recentVisitorCardsByBoothId: async (obj, { boothId }) =>
      VisitorCards.find(
        { boothId: { $eq: boothId } },
        { sort: { issuedAt: -1 }, limit: 10 }
      ).fetchAsync(),

    pagedVisitorCardsByVisitorId: async (obj, { visitorId, cardType, pageIndex, pageSize }) =>
      getPagedVisitorCards({ visitorId, cardType, pageIndex, pageSize }),
  },

  Mutation: {
    issueBaggageCard: async (
      obj,
      { visitorId, boothId, baggageDetails, bagLocation, imageData },
      { user }
    ) =>
      issueVisitorCard(
        {
          visitorId,
          boothId,
          cardType: VisitorCardTypes.BAGGAGE,
          baggageDetails,
          bagLocation,
          imageData,
        },
        user
      ),

    issueParkingCard: async (
      obj,
      { visitorId, boothId, vehicleType, registrationNumber, imageData },
      { user }
    ) =>
      issueVisitorCard(
        {
          visitorId,
          boothId,
          cardType: VisitorCardTypes.PARKING,
          vehicleType: vehicleType as VehicleTypeValue,
          registrationNumber,
          imageData,
        },
        user
      ),

    returnBaggageCard: async (
      obj,
      { _id, returnedToName, returnedToCnicNumber, returnedToImageData },
      { user }
    ) =>
      returnVisitorCard(_id, VisitorCardTypes.BAGGAGE, user, {
        name: returnedToName,
        cnicNumber: returnedToCnicNumber,
        imageData: returnedToImageData,
      }),

    returnParkingCard: async (
      obj,
      { _id, returnedToName, returnedToCnicNumber, returnedToImageData },
      { user }
    ) =>
      returnVisitorCard(_id, VisitorCardTypes.PARKING, user, {
        name: returnedToName,
        cnicNumber: returnedToCnicNumber,
        imageData: returnedToImageData,
      }),

    updateBaggageCard: async (obj, { _id, bagLocation, imageData }, { user }) =>
      completeVisitorCard(_id, VisitorCardTypes.BAGGAGE, { bagLocation, imageData }, user),

    updateParkingCard: async (obj, { _id, imageData }, { user }) =>
      completeVisitorCard(_id, VisitorCardTypes.PARKING, { imageData }, user),

    cancelBaggageCard: async (obj, { _id }, { user }) =>
      cancelVisitorCard(_id, VisitorCardTypes.BAGGAGE, user),

    cancelParkingCard: async (obj, { _id }, { user }) =>
      cancelVisitorCard(_id, VisitorCardTypes.PARKING, user),
  },
};

export default resolvers;
