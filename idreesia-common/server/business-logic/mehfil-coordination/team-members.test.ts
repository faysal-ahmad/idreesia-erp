import { describe, expect, it, vi } from 'vitest';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import { MehfilCoordinationTeamMembers as TeamMembers } from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { addTeamMember, ensureTeamMemberIndexes, removeTeamMember } from './team-members';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

// Face recognition needs native OpenCV, which the karkun code pulls in.
vi.mock('meteor/idreesia-common/server/business-logic/common/compute-image-vector-data', () => ({
  computeVectorFromImageBuffer: vi.fn(),
}));

type Doc = Record<string, unknown>;

const raw = (collection: { rawCollection(): unknown }, doc: Doc) =>
  (collection.rawCollection() as { insertOne(d: Doc): Promise<unknown> }).insertOne(doc);

const user = { _id: 'u1' };

const errorCode = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
  return 'resolved';
};

const seedPerson = (_id: string, fields: Doc = {}) =>
  raw(People, { _id, sharedData: { name: _id }, isKarkun: true, ...fields });

describe('addTeamMember', () => {
  it('puts a current karkun on the team and audits it', async () => {
    await seedPerson('k1');

    const member = await addTeamMember('k1', user);

    expect(member).toMatchObject({ personId: 'k1', createdBy: 'u1' });
    expect(await TeamMembers.find({}).countAsync()).toBe(1);
    expect(await AuditLogs.findOneAsync({ entityId: member?._id })).toMatchObject({
      entityType: EntityType.MEHFIL_COORDINATION_TEAM_MEMBER,
      operationType: OperationType.CREATE,
      operationBy: 'u1',
    });
  });

  it('refuses someone who is not a current karkun', async () => {
    await seedPerson('visitor', { isKarkun: false });
    await seedPerson('gone', { deletedAt: new Date() });

    expect(await errorCode(addTeamMember('visitor', user))).toBe('NOT_FOUND');
    expect(await errorCode(addTeamMember('gone', user))).toBe('NOT_FOUND');
    expect(await errorCode(addTeamMember('missing', user))).toBe('NOT_FOUND');
    expect(await TeamMembers.find({}).countAsync()).toBe(0);
  });

  it('refuses someone already on the team', async () => {
    await ensureTeamMemberIndexes();
    await seedPerson('k1');
    await addTeamMember('k1', user);

    expect(await errorCode(addTeamMember('k1', user))).toBe('CONFLICT');
    expect(await TeamMembers.find({}).countAsync()).toBe(1);
  });
});

describe('removeTeamMember', () => {
  it('takes someone off the team, even when they are no longer a karkun', async () => {
    await seedPerson('k1');
    const member = await addTeamMember('k1', user);
    await (
      People.rawCollection() as unknown as {
        updateOne(filter: Doc, update: Doc): Promise<unknown>;
      }
    ).updateOne({ _id: 'k1' }, { $set: { isKarkun: false } });

    expect(await removeTeamMember('k1', user)).toBe(1);

    expect(await TeamMembers.find({}).countAsync()).toBe(0);
    expect(
      await AuditLogs.findOneAsync({
        entityId: member?._id,
        operationType: OperationType.DELETE,
      })
    ).toBeDefined();
  });

  it('refuses someone who is not on the team', async () => {
    expect(await errorCode(removeTeamMember('k1', user))).toBe('NOT_FOUND');
  });
});
