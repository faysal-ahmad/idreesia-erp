import {
  RegisteredVehicleTypes,
  SecurityBoothTypes,
  VehicleTypes,
  VisitorCardStatus,
  VisitorCardTypes,
  type SecurityBoothTypeValue,
  type VehicleTypeValue,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { Random } from 'meteor/random';

import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { afterCommit } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  VisitorCards,
  type VisitorCardDocument,
} from 'meteor/idreesia-common/server/collections/security';
import {
  deleteFiles,
  StorageFolders,
} from 'meteor/idreesia-common/server/file-storage';

import {
  decodeAndNormalizeImage,
  getStoredImageUrl,
  storeImage,
} from '../common/stored-images';
import { nextCardNumber, requireIssuingBoothCode } from './card-numbers';
import { securityError } from './errors';
import { recordSecurityRestrictionOverrides } from './restrictions';

interface UserRef {
  _id: string;
}

export interface IssueVisitorCardParams {
  visitorId: string;
  cardType: VisitorCardTypeValue;
  /** The booth issuing it; it must issue this type of card. */
  boothId: string;
  baggageDetails?: string | null;
  /** Where the bags were put away; required on a baggage card. */
  bagLocation?: string | null;
  vehicleType?: VehicleTypeValue | null;
  registrationNumber?: string | null;
  /** Optional base64 photo of the baggage or the vehicle. */
  imageData?: string | null;
}

// The type of booth that issues each type of card.
const CardBoothTypes: Record<VisitorCardTypeValue, SecurityBoothTypeValue> = {
  [VisitorCardTypes.BAGGAGE]: SecurityBoothTypes.BAGGAGE_CARD,
  [VisitorCardTypes.PARKING]: SecurityBoothTypes.PARKING_CARD,
};

const CardTypeNames: Record<string, string> = {
  [VisitorCardTypes.BAGGAGE]: 'Baggage',
  [VisitorCardTypes.PARKING]: 'Parking',
};

/**
 * The visitor card indexes: a visitor's cards by status, cards by issue date (Visitor Report),
 * and a booth's latest cards.
 */
export async function ensureVisitorCardIndexes() {
  const raw = VisitorCards.rawCollection();
  await raw.createIndex({ visitorId: 1, status: 1 });
  await raw.createIndex({ issuedAt: 1 });
  await raw.createIndex({ boothId: 1, issuedAt: -1 });
}

/** URL of a card's photo of the baggage or the vehicle, if one was taken. */
export const getVisitorCardImageUrl = (card: { imageKey?: string | null }) =>
  getStoredImageUrl(card.imageKey);

/**
 * Deletes the photos of cards being removed, once the current
 * transaction commits (straight away outside one).
 */
export async function removeVisitorCardImageFiles(
  cards: { imageKey?: string | null; returnedToImageKey?: string | null }[]
) {
  const keys = cards
    .flatMap(card => [card.imageKey, card.returnedToImageKey])
    .filter(Boolean) as string[];
  if (!keys.length) return;
  await afterCommit(async () => {
    try {
      await deleteFiles(keys);
    } catch (error) {
      // An orphaned file is harmless; failing the delete over it is not.
      // eslint-disable-next-line no-console
      console.error(`Failed to delete ${keys.length} visitor card images:`, error);
    }
  });
}

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export interface PagedVisitorCardsParams {
  visitorId: string;
  cardType: VisitorCardTypeValue;
  pageIndex?: number | null;
  pageSize?: number | null;
}

/**
 * One page of the cards of one type a visitor has been issued: outstanding
 * ones first, then the rest, newest first within each.
 */
export async function getPagedVisitorCards({
  visitorId,
  cardType,
  pageIndex,
  pageSize,
}: PagedVisitorCardsParams): Promise<{ data: VisitorCardDocument[]; totalResults: number }> {
  const nPageIndex = Math.max(Math.trunc(Number(pageIndex) || 0), 0);
  const nPageSize = Math.min(
    Math.max(Math.trunc(Number(pageSize) || DEFAULT_PAGE_SIZE), 1),
    MAX_PAGE_SIZE
  );

  const [result] = await VisitorCards.aggregate<{
    data: VisitorCardDocument[];
    total: { total: number }[];
  }>([
    { $match: { visitorId: { $eq: visitorId }, cardType: { $eq: cardType } } },
    {
      $addFields: {
        outstanding: { $cond: [{ $eq: ['$status', VisitorCardStatus.ISSUED] }, 1, 0] },
      },
    },
    {
      $facet: {
        data: [
          { $sort: { outstanding: -1, issuedAt: -1, _id: 1 } },
          { $skip: nPageIndex * nPageSize },
          { $limit: nPageSize },
          { $project: { outstanding: 0 } },
        ],
        total: [{ $count: 'total' }],
      },
    },
  ]);

  return {
    data: result?.data ?? [],
    totalResults: result?.total?.[0]?.total ?? 0,
  };
}

const trimToUndefined = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed || undefined;
};

/**
 * The outstanding baggage card whose bags are kept at a location of a booth, if any. A location
 * holds one visitor's bags at a time, so there is at most one; locations match whatever their
 * case and surrounding spaces.
 */
export async function findOutstandingCardByBagLocation(
  boothId: string,
  bagLocation?: string | null
): Promise<VisitorCardDocument | null> {
  const location = trimToUndefined(bagLocation);
  if (!boothId || !location) return null;
  return (
    (await VisitorCards.findOneAsync({
      boothId: { $eq: boothId },
      cardType: VisitorCardTypes.BAGGAGE,
      status: VisitorCardStatus.ISSUED,
      bagLocation: { $regex: new RegExp(`^${escapeRegExp(location)}$`, 'i') },
    })) ?? null
  );
}

/**
 * Issues a baggage or parking card to a visitor; the card printed for them carries
 * its card number, and its _id as a QR code. Baggage details and the bag location belong to baggage
 * cards only, and the location is required on them and must not already hold another outstanding
 * card's bags at the booth; a vehicle
 * type is required on parking cards, and a registration number is only kept
 * for motorcycles and cars. Either card can also carry a photo of the baggage
 * or the vehicle, stored in object storage.
 */
export async function issueVisitorCard(
  params: IssueVisitorCardParams,
  user: UserRef
): Promise<VisitorCardDocument> {
  const { visitorId, cardType, boothId } = params;
  const baggageDetails = trimToUndefined(params.baggageDetails);
  const bagLocation = trimToUndefined(params.bagLocation);
  const registrationNumber = trimToUndefined(params.registrationNumber);
  const vehicleType = params.vehicleType ?? undefined;
  const imageData = params.imageData || undefined;

  if (!Object.values(VisitorCardTypes).includes(cardType)) {
    throw securityError('BAD_USER_INPUT', 'Unknown card type.');
  }

  if (cardType === VisitorCardTypes.BAGGAGE) {
    if (vehicleType || registrationNumber) {
      throw securityError('BAD_USER_INPUT', 'A baggage card has no vehicle details.');
    }
    if (!bagLocation) {
      throw securityError('BAD_USER_INPUT', 'Please enter where the bags are kept.');
    }
  } else {
    if (baggageDetails || bagLocation) {
      throw securityError('BAD_USER_INPUT', 'A parking card has no baggage details.');
    }
    if (!vehicleType || !Object.values(VehicleTypes).includes(vehicleType)) {
      throw securityError('BAD_USER_INPUT', 'Please select the vehicle type.');
    }
    if (registrationNumber && !RegisteredVehicleTypes.includes(vehicleType)) {
      throw securityError(
        'BAD_USER_INPUT',
        'A registration number is only recorded for a motorcycle or a car.'
      );
    }
  }

  const visitor = await People.findOneAsync(visitorId);
  if (!visitor) {
    throw securityError('NOT_FOUND', 'Visitor not found.');
  }

  const boothCode = await requireIssuingBoothCode(boothId, CardBoothTypes[cardType]);

  if (cardType === VisitorCardTypes.BAGGAGE) {
    const holder = await findOutstandingCardByBagLocation(boothId, bagLocation);
    if (holder) {
      throw securityError(
        'CONFLICT',
        `${holder.bagLocation} already holds the bags of card ${holder.cardNumber ?? 'still outstanding'}.`
      );
    }
  }

  let image: Buffer | undefined;
  if (imageData) {
    try {
      image = await decodeAndNormalizeImage(imageData);
    } catch (error) {
      throw securityError('BAD_USER_INPUT', (error as Error).message);
    }
  }

  // The photo is stored before the card is saved, under the card's id; if
  // the save then fails, the orphaned file is harmless.
  const cardId = Random.id();
  const imageKey = image
    ? (await storeImage(StorageFolders.SecurityVisitorCardImages, cardId, image, 'image/jpeg'))
        .imageKey
    : undefined;

  const now = new Date();
  const cardNumber = await nextCardNumber(boothCode, now);
  await VisitorCards.insertAsync({
    _id: cardId,
    visitorId,
    cardType,
    boothId,
    cardNumber,
    ...(cardType === VisitorCardTypes.BAGGAGE
      ? { baggageDetails, bagLocation }
      : {
          vehicleType,
          registrationNumber: RegisteredVehicleTypes.includes(vehicleType as string)
            ? registrationNumber?.toUpperCase()
            : undefined,
        }),
    ...(imageKey ? { imageKey } : {}),
    status: VisitorCardStatus.ISSUED,
    issuedAt: now,
    issuedBy: user._id,
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  } as VisitorCardDocument);

  // The booth was warned if they are on the ban / watch list; this keeps the trail.
  await recordSecurityRestrictionOverrides(
    { personId: visitorId, cardKind: cardType, cardId, cardNumber, boothId },
    user
  );

  return (await VisitorCards.findOneAsync(cardId)) as VisitorCardDocument;
}

/** What can be added to an outstanding card after it was issued, when it isn't already set. */
export interface CompleteVisitorCardParams {
  /** Baggage cards only. */
  bagLocation?: string | null;
  /** Base64 photo of the baggage or the vehicle. */
  imageData?: string | null;
}

/**
 * Adds what was left out when an outstanding card was issued: the photo of the baggage or the
 * vehicle, and a baggage card's location. Neither replaces one already set, and the location must
 * be free at the card's booth, as when issuing. The caller names the type it expects, so that
 * each type's permission only changes that type's cards.
 */
export async function completeVisitorCard(
  cardId: string,
  cardType: VisitorCardTypeValue,
  params: CompleteVisitorCardParams,
  user: UserRef
): Promise<VisitorCardDocument> {
  const bagLocation = trimToUndefined(params.bagLocation);
  const imageData = params.imageData || undefined;

  const card = await VisitorCards.findOneAsync({ _id: { $eq: cardId } });
  if (!card || card.cardType !== cardType) {
    throw securityError('NOT_FOUND', `${CardTypeNames[cardType]} card not found.`);
  }
  if (card.status !== VisitorCardStatus.ISSUED) {
    throw securityError(
      'CONFLICT',
      `Only an outstanding ${CardTypeNames[cardType].toLowerCase()} card can be changed.`
    );
  }
  if (!bagLocation && !imageData) {
    throw securityError('BAD_USER_INPUT', 'There is nothing to add to the card.');
  }
  if (bagLocation && cardType !== VisitorCardTypes.BAGGAGE) {
    throw securityError('BAD_USER_INPUT', 'Only a baggage card has a bag location.');
  }
  if (bagLocation && card.bagLocation) {
    throw securityError('CONFLICT', 'This card already has a bag location.');
  }
  if (imageData && card.imageKey) {
    throw securityError('CONFLICT', 'This card already has a photo.');
  }
  if (bagLocation) {
    const holder = await findOutstandingCardByBagLocation(card.boothId ?? '', bagLocation);
    if (holder) {
      throw securityError(
        'CONFLICT',
        `${holder.bagLocation} already holds the bags of card ${holder.cardNumber ?? 'still outstanding'}.`
      );
    }
  }

  let image: Buffer | undefined;
  if (imageData) {
    try {
      image = await decodeAndNormalizeImage(imageData);
    } catch (error) {
      throw securityError('BAD_USER_INPUT', (error as Error).message);
    }
  }
  const imageKey = image
    ? (await storeImage(StorageFolders.SecurityVisitorCardImages, cardId, image, 'image/jpeg'))
        .imageKey
    : undefined;

  const now = new Date();
  // Only while the card is still outstanding and what is added is still unset, so two operators
  // can't both set it.
  const updated = await VisitorCards.updateAsync(
    {
      _id: cardId,
      status: VisitorCardStatus.ISSUED,
      ...(bagLocation ? { bagLocation: { $exists: false } } : {}),
      ...(imageKey ? { imageKey: { $exists: false } } : {}),
    },
    {
      $set: {
        ...(bagLocation ? { bagLocation } : {}),
        ...(imageKey ? { imageKey } : {}),
        updatedAt: now,
        updatedBy: user._id,
      },
    }
  );
  if (!updated) {
    // The photo was stored for nothing.
    if (imageKey) await removeVisitorCardImageFiles([{ imageKey }]);
    throw securityError(
      'CONFLICT',
      `This ${CardTypeNames[cardType].toLowerCase()} card was changed meanwhile. Please reload it.`
    );
  }

  return (await VisitorCards.findOneAsync(cardId)) as VisitorCardDocument;
}

/**
 * Closes an outstanding card - returned or cancelled. The caller names the
 * type it expects, so that each type's permission only closes that type's
 * cards.
 */
async function closeVisitorCard(
  cardId: string,
  cardType: VisitorCardTypeValue,
  status: typeof VisitorCardStatus.RETURNED | typeof VisitorCardStatus.CANCELLED,
  user: UserRef,
  returnedTo: Record<string, string> = {}
): Promise<VisitorCardDocument> {
  const card = await VisitorCards.findOneAsync({ _id: { $eq: cardId } });
  if (!card || card.cardType !== cardType) {
    throw securityError('NOT_FOUND', `${CardTypeNames[cardType]} card not found.`);
  }

  const now = new Date();
  const closed =
    status === VisitorCardStatus.RETURNED
      ? { returnedAt: now, returnedBy: user._id, ...returnedTo }
      : { cancelledAt: now, cancelledBy: user._id };
  // Only an outstanding card changes, so two operators closing it at once
  // can't both succeed.
  const updated = await VisitorCards.updateAsync(
    { _id: cardId, status: VisitorCardStatus.ISSUED },
    { $set: { status, ...closed, updatedAt: now, updatedBy: user._id } }
  );
  if (!updated) {
    const current = (await VisitorCards.findOneAsync(cardId)) ?? card;
    const state =
      current.status === VisitorCardStatus.CANCELLED ? 'been cancelled' : 'been returned';
    throw securityError(
      'CONFLICT',
      `This ${CardTypeNames[cardType].toLowerCase()} card has already ${state}.`,
      { cardType }
    );
  }

  return (await VisitorCards.findOneAsync(cardId)) as VisitorCardDocument;
}

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;

/**
 * Someone other than the visitor who collects what was stored: any of their
 * name, CNIC and photo (base64 JPEG), all optional.
 */
export interface ReturnedToParams {
  name?: string | null;
  cnicNumber?: string | null;
  imageData?: string | null;
}

/**
 * Takes a card back when what was stored is collected - by the visitor, or by
 * someone else on their behalf, whose details are then kept on the card.
 */
export async function returnVisitorCard(
  cardId: string,
  cardType: VisitorCardTypeValue,
  user: UserRef,
  returnedTo: ReturnedToParams = {}
) {
  const name = trimToUndefined(returnedTo.name);
  const cnicNumber = trimToUndefined(returnedTo.cnicNumber);
  if (cnicNumber && !CNIC_PATTERN.test(cnicNumber)) {
    throw securityError('BAD_USER_INPUT', 'Please enter a valid CNIC (e.g. 12345-1234567-1).');
  }

  let image: Buffer | undefined;
  if (returnedTo.imageData) {
    try {
      image = await decodeAndNormalizeImage(returnedTo.imageData);
    } catch (error) {
      throw securityError('BAD_USER_INPUT', (error as Error).message);
    }
  }
  const imageKey = image
    ? (await storeImage(StorageFolders.SecurityVisitorCardImages, cardId, image, 'image/jpeg'))
        .imageKey
    : undefined;

  try {
    return await closeVisitorCard(cardId, cardType, VisitorCardStatus.RETURNED, user, {
      ...(name ? { returnedToName: name } : {}),
      ...(cnicNumber ? { returnedToCnicNumber: cnicNumber } : {}),
      ...(imageKey ? { returnedToImageKey: imageKey } : {}),
    });
  } catch (error) {
    // The card wasn't returned, so the photo was stored for nothing.
    if (imageKey) await removeVisitorCardImageFiles([{ imageKey }]);
    throw error;
  }
}

/** Voids a card issued by mistake; it stays in the history as cancelled. */
export const cancelVisitorCard = (
  cardId: string,
  cardType: VisitorCardTypeValue,
  user: UserRef
) => closeVisitorCard(cardId, cardType, VisitorCardStatus.CANCELLED, user);
