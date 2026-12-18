import groupBy from 'lodash/groupBy';
import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';
import { OPEN_VISIT_ACTION_ITEM_STATUSES } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import {
  MehfilCoordinationVisitActionItems,
  MehfilCoordinationVisitLocations,
  MehfilCoordinationVisits,
  type VisitDocument,
  type VisitLocationDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';

async function getVisits(ids: readonly string[]) {
  const visits = await MehfilCoordinationVisits.find({ _id: { $in: [...ids] } }).fetchAsync();
  const map = keyBy(visits, '_id') as Record<string, VisitDocument>;
  return ids.map(id => map[id]);
}

// Each visit's locations in the order they are visited; on the same day the
// ones without a time come last.
async function getLocationsOfVisits(visitIds: readonly string[]) {
  const locations = await MehfilCoordinationVisitLocations.find(
    { visitId: { $in: [...visitIds] } },
    { sort: { createdAt: 1 } }
  ).fetchAsync();
  const orderOf = (location: VisitLocationDocument) =>
    `${location.visitDate} ${location.visitTime ?? '~'}`;
  locations.sort((a, b) => {
    const [first, second] = [orderOf(a), orderOf(b)];
    if (first === second) return 0;
    return first < second ? -1 : 1;
  });
  const map = groupBy(locations, 'visitId') as Record<string, VisitLocationDocument[]>;
  return visitIds.map(visitId => map[visitId] ?? []);
}

async function getOpenActionItemCounts(visitIds: readonly string[]) {
  const items = await MehfilCoordinationVisitActionItems.find(
    { visitId: { $in: [...visitIds] }, status: { $in: OPEN_VISIT_ACTION_ITEM_STATUSES } },
    { fields: { visitId: 1 } }
  ).fetchAsync();
  const map = groupBy(items, 'visitId');
  return visitIds.map(visitId => map[visitId]?.length ?? 0);
}

export const visitsDataLoader = () =>
  new DataLoader<string, VisitDocument | undefined>(getVisits);

export const visitLocationsDataLoader = () =>
  new DataLoader<string, VisitLocationDocument[]>(getLocationsOfVisits);

export const visitOpenActionItemCountsDataLoader = () =>
  new DataLoader<string, number>(getOpenActionItemCounts);
