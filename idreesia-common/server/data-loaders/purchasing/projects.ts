import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';
import { PurchasingProjects } from 'meteor/idreesia-common/server/collections/purchasing';

type LoaderRecord = Record<string, unknown>;

export async function getPurchasingProjects(projectIds: readonly string[]) {
  const docs = await PurchasingProjects.find({
    _id: { $in: projectIds },
  }).fetchAsync();

  const docsMap = keyBy(docs, '_id') as unknown as Record<string, LoaderRecord>;
  return projectIds.map(id => docsMap[id]);
}

export const purchasingProjectsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(getPurchasingProjects);
