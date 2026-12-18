import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { MehfilCoordinationTeamMembers } from 'meteor/idreesia-common/server/collections/mehfil-coordination';

/*
 * Seed data shared by the visit tests. Multan has one mehfil, Lahore two.
 * k1 and k2 are on the team; k3 is a karkun who is not.
 */

export const visitTestUser = { _id: 'u1' };

const insertRaw = (collection: { rawCollection(): unknown }, docs: Record<string, unknown>[]) =>
  (
    collection.rawCollection() as { insertMany(d: Record<string, unknown>[]): Promise<unknown> }
  ).insertMany(docs);

export async function seedVisitTestData() {
  const city = (_id: string) => ({
    _id,
    name: _id,
    type: 'city',
    parentId: 'pakistan',
    allParentIds: ['pakistan'],
  });
  const mehfil = (_id: string, cityId: string) => ({
    _id,
    name: _id,
    type: 'mehfil',
    parentId: cityId,
    allParentIds: ['pakistan', cityId],
  });
  await insertRaw(OrgLocations, [
    { _id: 'pakistan', name: 'Pakistan', type: 'country', allParentIds: [] },
    city('multan'),
    city('lahore'),
    mehfil('m-multan', 'multan'),
    mehfil('m-lahore-1', 'lahore'),
    mehfil('m-lahore-2', 'lahore'),
  ]);
  await insertRaw(People, [
    { _id: 'k1', isKarkun: true, sharedData: { name: 'K1' } },
    { _id: 'k2', isKarkun: true, sharedData: { name: 'K2' } },
    { _id: 'k3', isKarkun: true, sharedData: { name: 'K3' } },
    { _id: 'left', isKarkun: true, deletedAt: new Date(), sharedData: { name: 'Left' } },
    { _id: 'visitor', isVisitor: true, sharedData: { name: 'Visitor' } },
  ]);
  await insertRaw(MehfilCoordinationTeamMembers, [
    { _id: 'tm-k1', personId: 'k1' },
    { _id: 'tm-k2', personId: 'k2' },
    { _id: 'tm-left', personId: 'left' },
  ]);
}

export const visitErrorCode = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code ?? String(error);
  }
  return 'resolved';
};
