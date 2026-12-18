import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { MehfilCoordinationTeamMembers as TeamMembers } from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { createAuditLog } from '../common/audit-logs';
import { mehfilCoordinationError } from './errors';
import { type ActingUser } from './internal';
import { assertMehfilCoordinationKarkun } from './karkuns';

/*
 * The team: the karkuns who currently go on visits. Being on the team gives no
 * access to the module; that comes from permissions only.
 */

const ENTITY = EntityType.MEHFIL_COORDINATION_TEAM_MEMBER;

const alreadyOnTeam = () =>
  mehfilCoordinationError('CONFLICT', 'This karkun is already on the team.');

const isDuplicateKey = (error: unknown) =>
  (error as { code?: number } | null)?.code === 11000;

const audit = (
  entityId: string,
  operationType: string,
  user: ActingUser,
  personId: string
) =>
  createAuditLog({
    entityId,
    entityType: ENTITY,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues: { personId },
  });

/** Puts a current karkun on the team. */
export async function addTeamMember(personId: string, user: ActingUser) {
  try {
    return await runInTransaction(async () => {
      await assertMehfilCoordinationKarkun(personId);
      if (await TeamMembers.findOneAsync({ personId: { $eq: personId } })) {
        throw alreadyOnTeam();
      }

      const date = new Date();
      const _id = await TeamMembers.insertAsync({
        personId,
        createdAt: date,
        createdBy: user._id,
        updatedAt: date,
        updatedBy: user._id,
      });
      await audit(_id, OperationType.CREATE, user, personId);
      return TeamMembers.findOneAsync(_id);
    });
  } catch (error) {
    // Someone else added them at the same moment.
    if (isDuplicateKey(error)) throw alreadyOnTeam();
    throw error;
  }
}

/**
 * Takes someone off the team. They need not still be a karkun, so people who
 * have left can be removed too. Returns the number removed.
 */
export async function removeTeamMember(personId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const member = await TeamMembers.findOneAsync({ personId: { $eq: personId } });
    if (!member) {
      throw mehfilCoordinationError('NOT_FOUND', 'This person is not on the team.');
    }

    const removed = await TeamMembers.removeAsync(member._id);
    await audit(member._id, OperationType.DELETE, user, personId);
    return removed;
  });
}

/** A person is on the team at most once. */
export async function ensureTeamMemberIndexes() {
  await TeamMembers.rawCollection().createIndex({ personId: 1 }, { unique: true });
}
