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
  code: string;
  boothType: SecurityBoothTypeValue;
}

export interface UpdateSecurityBoothParams {
  name: string;
  code: string;
}

const BoothTypeValues: readonly string[] = Object.values(SecurityBoothTypes);

const requireName = (name: string) => {
  const trimmed = name?.trim();
  if (!trimmed) throw securityError('BAD_USER_INPUT', 'Please enter the booth name.');
  return trimmed;
};

const requireCode = (code: string) => {
  const trimmed = code?.trim();
  if (!trimmed) throw securityError('BAD_USER_INPUT', 'Please enter the booth code.');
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

// Codes are unique the same way.
const assertCodeIsFree = async (code: string, exceptId?: string) => {
  const existing = await SecurityBooths.findOneAsync({
    code: { $regex: `^${escapeRegExp(code)}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw securityError(
      'CONFLICT',
      `The code "${existing.code}" is already used by the booth "${existing.name}".`
    );
  }
};

const requireBooth = async (_id: string) => {
  const booth = await SecurityBooths.findOneAsync(_id);
  if (!booth) throw securityError('NOT_FOUND', 'Booth not found.');
  return booth;
};

/** Adds a booth. Its type is fixed from here on. */
export async function createSecurityBooth(
  { name, code, boothType }: CreateSecurityBoothParams,
  user: UserRef
) {
  const boothName = requireName(name);
  const boothCode = requireCode(code);
  if (!BoothTypeValues.includes(boothType)) {
    throw securityError('BAD_USER_INPUT', 'Please choose what the booth issues.');
  }
  await assertNameIsFree(boothName);
  await assertCodeIsFree(boothCode);

  const date = new Date();
  const _id = await SecurityBooths.insertAsync({
    name: boothName,
    code: boothCode,
    boothType,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
  return SecurityBooths.findOneAsync(_id);
}

/** Changes a booth's name and code. Its type never changes. */
export async function updateSecurityBooth(
  _id: string,
  { name, code }: UpdateSecurityBoothParams,
  user: UserRef
) {
  await requireBooth(_id);
  const boothName = requireName(name);
  const boothCode = requireCode(code);
  await assertNameIsFree(boothName, _id);
  await assertCodeIsFree(boothCode, _id);

  await SecurityBooths.updateAsync(_id, {
    $set: { name: boothName, code: boothCode, updatedAt: new Date(), updatedBy: user._id },
  });
  return SecurityBooths.findOneAsync(_id);
}

/**
 * Deletes a booth. Baggage and parking cards keep the id of the booth that
 * issued them; once it is gone they simply show no booth name.
 */
export async function removeSecurityBooth(_id: string) {
  await requireBooth(_id);
  return SecurityBooths.removeAsync(_id);
}
