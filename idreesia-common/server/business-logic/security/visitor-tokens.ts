import {
  RegisteredVehicleTypes,
  VehicleTypes,
  VisitorTokenStatus,
  VisitorTokenTypes,
  normalizeTokenNumber,
  type VehicleTypeValue,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  VisitorTokens,
  type VisitorTokenDocument,
} from 'meteor/idreesia-common/server/collections/security';

import { securityError } from './errors';

interface UserRef {
  _id: string;
}

export interface IssueVisitorTokenParams {
  visitorId: string;
  tokenType: VisitorTokenTypeValue;
  tokenNumber: string;
  baggageDetails?: string | null;
  vehicleType?: VehicleTypeValue | null;
  registrationNumber?: string | null;
}

const TokenTypeNames: Record<string, string> = {
  [VisitorTokenTypes.BAG]: 'Bag',
  [VisitorTokenTypes.PARKING]: 'Parking',
};

const DUPLICATE_KEY = 11000;

/**
 * The visitor token indexes. The unique partial index is what makes "a token
 * cannot be issued twice" hold: at most one outstanding token per type and
 * number, while returned tokens don't stand in the way of reissuing it - even
 * when two operators issue the same token at the same moment.
 */
export async function ensureVisitorTokenIndexes() {
  const raw = VisitorTokens.rawCollection();
  await raw.createIndex(
    { tokenType: 1, tokenNumber: 1 },
    {
      name: 'outstanding_token_unique',
      unique: true,
      partialFilterExpression: { status: VisitorTokenStatus.ISSUED },
    }
  );
  await raw.createIndex({ visitorId: 1, status: 1 });
  // The Visitor Report reads tokens by issue date.
  await raw.createIndex({ issuedAt: 1 });
}

const trimToUndefined = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed || undefined;
};

async function conflictFor(tokenType: string, tokenNumber: string) {
  const existing = await VisitorTokens.findOneAsync({
    tokenType,
    tokenNumber,
    status: VisitorTokenStatus.ISSUED,
  });
  const holder = existing
    ? ((await People.findOneAsync(existing.visitorId)) as
        | { sharedData?: { name?: string } }
        | undefined)
    : null;
  const holderName = holder?.sharedData?.name;

  return securityError(
    'CONFLICT',
    holderName
      ? `${TokenTypeNames[tokenType]} token ${tokenNumber} is already issued to ${holderName}.`
      : `${TokenTypeNames[tokenType]} token ${tokenNumber} is already issued.`,
    { tokenType, tokenNumber }
  );
}

/**
 * Issues a bag or parking token to a visitor. Baggage details belong to bag
 * tokens only; a vehicle type is required on parking tokens, and a
 * registration number is only kept for motorcycles and cars.
 */
export async function issueVisitorToken(
  params: IssueVisitorTokenParams,
  user: UserRef
): Promise<VisitorTokenDocument> {
  const { visitorId, tokenType } = params;
  const tokenNumber = normalizeTokenNumber(params.tokenNumber ?? '');
  const baggageDetails = trimToUndefined(params.baggageDetails);
  const registrationNumber = trimToUndefined(params.registrationNumber);
  const vehicleType = params.vehicleType ?? undefined;

  if (!Object.values(VisitorTokenTypes).includes(tokenType)) {
    throw securityError('BAD_USER_INPUT', 'Unknown token type.');
  }
  if (!tokenNumber) {
    throw securityError('BAD_USER_INPUT', 'Please enter the token number.');
  }

  if (tokenType === VisitorTokenTypes.BAG) {
    if (vehicleType || registrationNumber) {
      throw securityError('BAD_USER_INPUT', 'A bag token has no vehicle details.');
    }
  } else {
    if (baggageDetails) {
      throw securityError('BAD_USER_INPUT', 'A parking token has no baggage details.');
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

  // Checked first for a clear message; the unique index still catches a
  // concurrent issue of the same token.
  const outstanding = await VisitorTokens.findOneAsync({
    tokenType,
    tokenNumber,
    status: VisitorTokenStatus.ISSUED,
  });
  if (outstanding) {
    throw await conflictFor(tokenType, tokenNumber);
  }

  const now = new Date();
  let tokenId: string;
  try {
    tokenId = await VisitorTokens.insertAsync({
      visitorId,
      tokenType,
      tokenNumber,
      ...(tokenType === VisitorTokenTypes.BAG
        ? { baggageDetails }
        : {
            vehicleType,
            registrationNumber: RegisteredVehicleTypes.includes(vehicleType as string)
              ? registrationNumber?.toUpperCase()
              : undefined,
          }),
      status: VisitorTokenStatus.ISSUED,
      issuedAt: now,
      issuedBy: user._id,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    } as VisitorTokenDocument);
  } catch (error) {
    if ((error as { code?: number }).code === DUPLICATE_KEY) {
      throw await conflictFor(tokenType, tokenNumber);
    }
    throw error;
  }

  return (await VisitorTokens.findOneAsync(tokenId)) as VisitorTokenDocument;
}

/** The outstanding token with this type and number, if any. */
export async function findIssuedVisitorToken(
  tokenType: VisitorTokenTypeValue,
  tokenNumber: string
): Promise<VisitorTokenDocument | null> {
  const normalized = normalizeTokenNumber(tokenNumber ?? '');
  if (!normalized) return null;

  return (
    (await VisitorTokens.findOneAsync({
      tokenType,
      tokenNumber: normalized,
      status: VisitorTokenStatus.ISSUED,
    })) ?? null
  );
}

/**
 * Closes an outstanding token - returned or cancelled - freeing its number to
 * be issued again. The caller names the type it expects, so that each type's
 * permission only closes that type's tokens.
 */
async function closeVisitorToken(
  tokenId: string,
  tokenType: VisitorTokenTypeValue,
  status: typeof VisitorTokenStatus.RETURNED | typeof VisitorTokenStatus.CANCELLED,
  user: UserRef
): Promise<VisitorTokenDocument> {
  const token = await VisitorTokens.findOneAsync({ _id: { $eq: tokenId } });
  if (!token || token.tokenType !== tokenType) {
    throw securityError('NOT_FOUND', `${TokenTypeNames[tokenType]} token not found.`);
  }

  const now = new Date();
  const closed =
    status === VisitorTokenStatus.RETURNED
      ? { returnedAt: now, returnedBy: user._id }
      : { cancelledAt: now, cancelledBy: user._id };
  // Only an outstanding token changes, so two operators closing it at once
  // can't both succeed.
  const updated = await VisitorTokens.updateAsync(
    { _id: tokenId, status: VisitorTokenStatus.ISSUED },
    { $set: { status, ...closed, updatedAt: now, updatedBy: user._id } }
  );
  if (!updated) {
    const current = (await VisitorTokens.findOneAsync(tokenId)) ?? token;
    const state =
      current.status === VisitorTokenStatus.CANCELLED ? 'been cancelled' : 'been returned';
    throw securityError(
      'CONFLICT',
      `${TokenTypeNames[tokenType]} token ${token.tokenNumber} has already ${state}.`,
      { tokenType, tokenNumber: token.tokenNumber }
    );
  }

  return (await VisitorTokens.findOneAsync(tokenId)) as VisitorTokenDocument;
}

/** Takes a token back from its visitor. */
export const returnVisitorToken = (
  tokenId: string,
  tokenType: VisitorTokenTypeValue,
  user: UserRef
) => closeVisitorToken(tokenId, tokenType, VisitorTokenStatus.RETURNED, user);

/** Voids a token issued by mistake; it stays in the history as cancelled. */
export const cancelVisitorToken = (
  tokenId: string,
  tokenType: VisitorTokenTypeValue,
  user: UserRef
) => closeVisitorToken(tokenId, tokenType, VisitorTokenStatus.CANCELLED, user);
