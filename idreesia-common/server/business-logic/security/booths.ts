import {
  SecurityBoothTypes,
  type SecurityBoothTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { SecurityBooths } from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { securityError } from './errors';

interface UserRef {
  _id: string;
}

export interface CreateSecurityBoothParams {
  name: string;
  boothType: SecurityBoothTypeValue;
}

const BoothTypeValues: readonly string[] = Object.values(SecurityBoothTypes);

const requireName = (name: string) => {
  const trimmed = name?.trim();
  if (!trimmed) throw securityError('BAD_USER_INPUT', 'Please enter the booth name.');
  return trimmed;
};

// Names are unique, ignoring case, so two booths can't be told apart only by capitals.
const assertNameIsFree = async (name: string, exceptId?: string) => {
  const existing = await SecurityBooths.findOneAsync({
    name: { $regex: `^${escapeRegExp(name)}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw securityError('CONFLICT', `A booth named "${existing.name}" already exists.`);
  }
};

const requireBooth = async (_id: string) => {
  const booth = await SecurityBooths.findOneAsync(_id);
  if (!booth) throw securityError('NOT_FOUND', 'Booth not found.');
  return booth;
};

/** Adds a booth. Its type is fixed from here on. */
export async function createSecurityBooth(
  { name, boothType }: CreateSecurityBoothParams,
  user: UserRef
) {
  const boothName = requireName(name);
  if (!BoothTypeValues.includes(boothType)) {
    throw securityError('BAD_USER_INPUT', 'Please choose what the booth issues.');
  }
  await assertNameIsFree(boothName);

  const date = new Date();
  const _id = await SecurityBooths.insertAsync({
    name: boothName,
    boothType,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
  return SecurityBooths.findOneAsync(_id);
}

/** Renames a booth. Only the name can change; the type never does. */
export async function updateSecurityBooth(_id: string, name: string, user: UserRef) {
  await requireBooth(_id);
  const boothName = requireName(name);
  await assertNameIsFree(boothName, _id);

  await SecurityBooths.updateAsync(_id, {
    $set: { name: boothName, updatedAt: new Date(), updatedBy: user._id },
  });
  return SecurityBooths.findOneAsync(_id);
}

/** Deletes a booth. Nothing records which booth issued what, so nothing else changes. */
export async function removeSecurityBooth(_id: string) {
  await requireBooth(_id);
  return SecurityBooths.removeAsync(_id);
}
