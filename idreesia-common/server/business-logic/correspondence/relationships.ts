import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  invertRelationship,
  PERSON_RELATIONSHIPS,
  PersonRelationship,
  type PersonRelationshipValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceRelationships,
  type CorrespondenceRelationshipDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';

import { ensureCorrespondenceIndexes } from './indexes';
import {
  auditSetup,
  correspondenceError,
  isDuplicateKey,
  requireText,
  type ActingUser,
} from './internal';
import { getPerson } from './people';

/*
 * How people are related, e.g. when one reports an issue on behalf of another. It is
 * between the two people: conversations keep nothing of it. There is one relationship
 * for a pair, which reads the right way round from either side.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

export interface RelationshipInput {
  personId: string;
  relatedPersonId: string;
  /** What the first person is to the second. */
  relationship: string;
  /** Needed for "other", and otherwise ignored. */
  description?: string | null;
}

const MAX_DESCRIPTION_LENGTH = 100;

const isStoredFirst = (personId: string, relatedPersonId: string) => personId < relatedPersonId;

const pairOf = (personId: string, relatedPersonId: string) =>
  isStoredFirst(personId, relatedPersonId)
    ? { personId, relatedPersonId }
    : { personId: relatedPersonId, relatedPersonId: personId };

/** The relationship with the given person first. */
const fromSideOf = (personId: string, stored: CorrespondenceRelationshipDocument) =>
  stored.personId === personId
    ? { ...stored, _id: stored._id as string }
    : {
        ...stored,
        _id: stored._id as string,
        personId,
        relatedPersonId: stored.personId,
        relationship: invertRelationship(stored.relationship),
      };

/** What a person is to another, if that is known. */
export async function getRelationship(personId: string, relatedPersonId: string) {
  const stored = await CorrespondenceRelationships.findOneAsync(pairOf(personId, relatedPersonId));
  return stored ? fromSideOf(personId, stored) : null;
}

/** Everyone a person is related to, with what the person is to them. */
export async function listRelationships(personId: string) {
  const stored = await CorrespondenceRelationships.find(
    { $or: [{ personId: { $eq: personId } }, { relatedPersonId: { $eq: personId } }] },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();
  return stored.map(item => fromSideOf(personId, item));
}

/** Records how two people are related, in place of what was recorded before. */
export async function setRelationship(input: RelationshipInput, user: ActingUser) {
  const { personId, relatedPersonId } = input;
  const given = input.relationship as PersonRelationshipValue;
  if (!PERSON_RELATIONSHIPS.includes(given)) {
    throw correspondenceError('BAD_USER_INPUT', 'Pick how they are related.');
  }
  if (personId === relatedPersonId) {
    throw correspondenceError('BAD_USER_INPUT', 'Pick two different people.');
  }
  const description =
    given === PersonRelationship.OTHER
      ? requireText(input.description, 'How they are related', MAX_DESCRIPTION_LENGTH)
      : undefined;
  const relationship = isStoredFirst(personId, relatedPersonId) ? given : invertRelationship(given);
  const pair = pairOf(personId, relatedPersonId);
  await ensureCorrespondenceIndexes();
  try {
    return await runInTransaction(async () => {
      await getPerson(personId);
      await getPerson(relatedPersonId);
      const existing = await CorrespondenceRelationships.findOneAsync(pair);
      const now = new Date();
      const changes = { relationship, updatedAt: now, updatedBy: user._id };
      let _id = existing?._id;
      if (_id) {
        await CorrespondenceRelationships.updateAsync(
          { _id },
          description
            ? { $set: { ...changes, description } }
            : { $set: changes, $unset: { description: '' } }
        );
      } else {
        _id = await CorrespondenceRelationships.insertAsync({
          ...pair,
          ...changes,
          ...(description ? { description } : {}),
          createdAt: now,
          createdBy: user._id,
        });
      }
      await auditSetup(
        EntityType.CORRESPONDENCE_RELATIONSHIP,
        _id,
        existing ? OperationType.UPDATE : OperationType.CREATE,
        user,
        { ...pair, relationship, description: description ?? '' },
        (existing as unknown as Record<string, unknown> | undefined) ?? null
      );
      return (await getRelationship(personId, relatedPersonId))!;
    });
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw correspondenceError(
        'CONFLICT',
        'Someone else has just recorded how they are related. Check it and try again.'
      );
    }
    throw error;
  }
}

export async function removeRelationship(_id: string, user: ActingUser): Promise<true> {
  return runInTransaction(async () => {
    const existing = await CorrespondenceRelationships.findOneAsync({ _id: { $eq: _id } });
    if (!existing) throw correspondenceError('NOT_FOUND', 'That relationship was not found.');
    await CorrespondenceRelationships.removeAsync({ _id: existing._id });
    const { personId, relatedPersonId, relationship } = existing;
    await auditSetup(
      EntityType.CORRESPONDENCE_RELATIONSHIP,
      _id,
      OperationType.DELETE,
      user,
      { personId, relatedPersonId, relationship }
    );
    return true as const;
  });
}

/**
 * Checks that someone can report the issue of another: both exist, and how they are
 * related was recorded. Returns the one reporting.
 */
export async function requireReporter(personReportingId: string, personWithIssueId: string) {
  await getPerson(personWithIssueId);
  const reporter = await getPerson(personReportingId);
  if (
    personReportingId !== personWithIssueId &&
    !(await getRelationship(personReportingId, personWithIssueId))
  ) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter how the two people are related first.');
  }
  return reporter;
}
