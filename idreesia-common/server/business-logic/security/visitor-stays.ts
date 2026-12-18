import dayjs from 'dayjs';

import {
  SecurityBoothTypes,
  SecurityRestrictionCardKind,
} from 'meteor/idreesia-common/constants/security';
import { VisitorStays } from 'meteor/idreesia-common/server/collections/security';

import { nextCardNumber, requireIssuingBoothCode } from './card-numbers';
import { securityError } from './errors';
import { recordSecurityRestrictionOverrides } from './restrictions';

interface UserRef {
  _id: string;
}

export interface CreateVisitorStayParams {
  visitorId: string;
  /** The night stay booth issuing the stay's card. */
  boothId: string;
  numOfDays: number;
  stayReason?: string | null;
  stayAllowedBy?: string | null;
  dutyId?: string | null;
  shiftId?: string | null;
}

/** The index behind a booth's latest stays. */
export async function ensureVisitorStayBoothIndex() {
  await VisitorStays.rawCollection().createIndex({ boothId: 1, createdAt: -1 });
}

/** Adds a night stay, numbering the card printed for it. */
export async function createVisitorStay(
  {
    visitorId,
    boothId,
    numOfDays,
    stayReason,
    stayAllowedBy,
    dutyId,
    shiftId,
  }: CreateVisitorStayParams,
  user: UserRef
) {
  const boothCode = await requireIssuingBoothCode(boothId, SecurityBoothTypes.NIGHT_STAY_CARD);

  // We are going to assume that if the current time is before midnight, but
  // after 6 PM, then the stay is for the next day's date.
  // But if it is after midnight, then it is for the current date.
  let fromDate = dayjs();
  if (fromDate.hour() >= 18) {
    fromDate = fromDate.add(1, 'd');
  }

  let toDate = fromDate.clone();
  if (numOfDays > 1) {
    toDate = toDate.add(numOfDays - 1, 'd');
  }

  // Before creating a stay, ensure that there isn't already another stay created
  // for the current date for this visitor.
  const existingStay = await VisitorStays.findOneAsync({
    visitorId,
    fromDate: fromDate.startOf('day').toDate(),
    cancelledDate: { $exists: false },
  });
  if (existingStay) {
    throw securityError('CONFLICT', 'Visitor already has a stay for this date.');
  }

  const date = new Date();
  const cardNumber = await nextCardNumber(boothCode, date);
  const visitorStayId = await VisitorStays.insertAsync({
    visitorId,
    boothId,
    cardNumber,
    fromDate: fromDate.startOf('day').toDate(),
    toDate: toDate.endOf('day').toDate(),
    numOfDays,
    stayReason,
    stayAllowedBy,
    dutyId,
    shiftId,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });

  // The booth was warned if they are on the ban / watch list; this keeps the trail.
  await recordSecurityRestrictionOverrides(
    {
      personId: visitorId,
      cardKind: SecurityRestrictionCardKind.NIGHT_STAY,
      cardId: visitorStayId,
      cardNumber,
      boothId,
    },
    user
  );

  return VisitorStays.findOneAsync(visitorStayId);
}
