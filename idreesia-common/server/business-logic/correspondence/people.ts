import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondencePeople,
  type CorrespondencePersonDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { toCnic } from 'meteor/idreesia-common/utilities/cnic';
import { toE164, toLandlineDigits } from 'meteor/idreesia-common/utilities/mobile-number';

import { ensureCorrespondenceIndexes } from './indexes';
import {
  auditSetup,
  boundedText,
  correspondenceError,
  isDuplicateKey,
  requireText,
  type ActingUser,
} from './internal';

/*
 * The people who write to the organisation. They are not linked to
 * the records in People. Only a CNIC is one person's; mobile and landline numbers can be shared, e.g. by a household.
 */

type Person = CorrespondencePersonDocument & { _id: string };

/** The number as it is stored; undefined when none is given. */
function cleanMobileNumber(value: string | null | undefined): string | undefined {
  if (!value?.trim()) return undefined;
  const mobileNumber = toE164(value);
  if (!mobileNumber) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      'Please enter the full mobile number, e.g. 0300-1234567.'
    );
  }
  return mobileNumber;
}

function cleanCnicNumber(value: string | null | undefined): string | undefined {
  if (!value?.trim()) return undefined;
  const cnicNumber = toCnic(value);
  if (!cnicNumber) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      'Please enter the full CNIC number, e.g. 35202-1234567-1.'
    );
  }
  return cnicNumber;
}

/** A landline as typed, with the digits it is looked up by. */
function cleanLandline(value: string | null | undefined) {
  const landlineNumber = boundedText(value, 'The landline number', 50);
  if (!landlineNumber) return {};
  const landlineDigits = toLandlineDigits(landlineNumber);
  if (landlineDigits.length < 5) {
    throw correspondenceError('BAD_USER_INPUT', 'Please enter the full landline number.');
  }
  return { landlineNumber, landlineDigits };
}

export async function getPerson(_id: string): Promise<Person> {
  const person = await CorrespondencePeople.findOneAsync({ _id: { $eq: _id } });
  if (!person) throw correspondenceError('NOT_FOUND', 'That person was not found.');
  return person as Person;
}

export interface PersonValues {
  name: string;
  /** A mobile number, a landline, or both. */
  mobileNumber?: string | null;
  landlineNumber?: string | null;
  cnicNumber?: string | null;
  city?: string | null;
  country?: string | null;
}

function cleanPerson(values: PersonValues) {
  const doc = {
    name: requireText(values.name, "The person's name", 100),
    mobileNumber: cleanMobileNumber(values.mobileNumber),
    cnicNumber: cleanCnicNumber(values.cnicNumber),
    landlineNumber: undefined as string | undefined,
    landlineDigits: undefined as string | undefined,
    ...cleanLandline(values.landlineNumber),
    city: boundedText(values.city, 'The city', 100),
    country: boundedText(values.country, 'The country', 100),
  };
  if (!doc.mobileNumber && !doc.landlineNumber) {
    throw correspondenceError('BAD_USER_INPUT', 'Please enter a mobile or landline number.');
  }
  return doc;
}

/** The values for the audit log, without what is only for looking up. */
const auditValuesOf = ({ landlineDigits: _digits, ...values }: ReturnType<typeof cleanPerson>) =>
  values;

const cnicTaken = () =>
  correspondenceError('CONFLICT', 'Another person already has this CNIC number.');

/** Runs a change in a transaction, refused if it gives two people the same CNIC. */
async function withUniqueCnic<T>(
  { cnicNumber }: ReturnType<typeof cleanPerson>,
  exceptId: string | null,
  change: () => Promise<T>
): Promise<T> {
  await ensureCorrespondenceIndexes();
  try {
    return await runInTransaction(async () => {
      if (
        cnicNumber &&
        (await CorrespondencePeople.findOneAsync({
          cnicNumber,
          ...(exceptId ? { _id: { $ne: exceptId } } : {}),
        }))
      ) {
        throw cnicTaken();
      }
      return change();
    });
  } catch (error) {
    if (isDuplicateKey(error)) throw cnicTaken();
    throw error;
  }
}

export async function createPerson(
  values: PersonValues,
  user: ActingUser
): Promise<Person> {
  const doc = cleanPerson(values);
  return withUniqueCnic(doc, null, async () => {
    const now = new Date();
    const _id = await CorrespondencePeople.insertAsync({
      ...doc,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await auditSetup(EntityType.CORRESPONDENCE_PERSON, _id, OperationType.CREATE, user, auditValuesOf(doc));
    return getPerson(_id);
  });
}

export async function updatePerson(
  { _id, ...values }: PersonValues & { _id: string },
  user: ActingUser
): Promise<Person> {
  const doc = cleanPerson(values);
  return withUniqueCnic(doc, _id, async () => {
    const existing = await getPerson(_id);
    const { name, ...optional } = doc;
    const entries = Object.entries(optional);
    const emptied = entries.filter(([, value]) => !value).map(([key]) => [key, '']);
    await CorrespondencePeople.updateAsync(
      { _id },
      {
        $set: {
          name,
          ...Object.fromEntries(entries.filter(([, value]) => value)),
          updatedAt: new Date(),
          updatedBy: user._id,
        },
        ...(emptied.length ? { $unset: Object.fromEntries(emptied) } : {}),
      }
    );
    await auditSetup(
      EntityType.CORRESPONDENCE_PERSON,
      _id,
      OperationType.UPDATE,
      user,
      auditValuesOf(doc),
      existing as unknown as Record<string, unknown>
    );
    return getPerson(_id);
  });
}

export interface PersonNumbers {
  mobileNumber?: string | null;
  cnicNumber?: string | null;
  landlineNumber?: string | null;
}

/**
 * The people who have any of the numbers. A CNIC gives at most one; a mobile or
 * landline number can give several.
 */
export async function findPeople(numbers: PersonNumbers): Promise<Person[]> {
  const mobileNumber = cleanMobileNumber(numbers.mobileNumber);
  const cnicNumber = cleanCnicNumber(numbers.cnicNumber);
  const { landlineNumber, landlineDigits } = cleanLandline(numbers.landlineNumber);
  // A mobile number may have been typed as the landline, as it takes any number.
  const mobileAsLandline = toE164(landlineNumber);
  const conditions = [
    ...(mobileNumber ? [{ mobileNumber }] : []),
    ...(cnicNumber ? [{ cnicNumber }] : []),
    ...(landlineDigits ? [{ landlineDigits }] : []),
    ...(mobileAsLandline ? [{ mobileNumber: mobileAsLandline }] : []),
  ];
  if (!conditions.length) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      'Please enter a mobile, CNIC or landline number.'
    );
  }
  return (await CorrespondencePeople.find(
    { $or: conditions },
    { sort: { name: 1, _id: 1 } }
  ).fetchAsync()) as Person[];
}
