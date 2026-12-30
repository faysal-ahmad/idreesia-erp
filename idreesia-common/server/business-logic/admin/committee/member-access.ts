import {
  findUsersByPersonIds,
} from 'meteor/idreesia-common/server/business-logic/admin/users';
import type { CommitteeDoc } from './types';

export interface CommitteeMemberAccess {
  /** The person has an ERP user. */
  hasLoginAccount: boolean;
}

/** Whether each committee member can log in, by karkun id. */
export const getCommitteeMemberAccess = async (
  committee: CommitteeDoc
): Promise<Map<string, CommitteeMemberAccess>> => {
  const personIds = (committee.members ?? []).map(member => member.karkunId);
  if (personIds.length === 0) return new Map();

  const users = await findUsersByPersonIds(personIds);
  const withUser = new Set(users.map(user => user.personId as string));
  return new Map(
    personIds.map(personId => [personId, { hasLoginAccount: withUser.has(personId) }])
  );
};
