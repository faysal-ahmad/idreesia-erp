import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityEvents,
  SecurityIncidentCategories,
} from 'meteor/idreesia-common/server/collections/security';

type LoaderRecord = Record<string, unknown>;

// The setup records an incident row names: its category, area, event and booth.
async function byIds(
  collection: { find(selector: object): { fetchAsync(): Promise<unknown[]> } },
  ids: readonly string[]
) {
  const docs = await collection.find({ _id: { $in: [...ids] } }).fetchAsync();
  const map = keyBy(docs, '_id') as unknown as Record<string, LoaderRecord>;
  return ids.map(id => map[id]);
}

export const securityIncidentCategoriesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(SecurityIncidentCategories, ids));

export const securityAreasDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(SecurityAreas, ids));

export const securityEventsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(SecurityEvents, ids));

export const securityBoothsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(SecurityBooths, ids));
