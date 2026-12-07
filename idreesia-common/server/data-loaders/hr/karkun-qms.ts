import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';
import {
  Duties,
  DutyLocations,
  DutyShifts,
  KarkunCompetencies,
  KarkunDocuments,
  KarkunTrainingCourses,
} from 'meteor/idreesia-common/server/collections/hr';

type LoaderRecord = Record<string, unknown>;

async function byIds(
  collection: typeof KarkunCompetencies | typeof KarkunTrainingCourses | typeof KarkunDocuments,
  ids: readonly string[]
) {
  const docs = await (collection as typeof KarkunCompetencies)
    .find({ _id: { $in: [...ids] } })
    .fetchAsync();
  const map = keyBy(docs, '_id') as unknown as Record<string, LoaderRecord>;
  return ids.map(id => map[id]);
}

export const karkunCompetenciesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(KarkunCompetencies, ids));

export const karkunTrainingCoursesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(KarkunTrainingCourses, ids));

export const karkunDocumentsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(KarkunDocuments, ids));

// Duties and their locations and shifts, for the duty an NCR, an audit or a
// dashboard row is about.
async function plainByIds(
  collection: { find(selector: object): { fetchAsync(): Promise<unknown[]> } },
  ids: readonly string[]
) {
  const docs = await collection.find({ _id: { $in: [...ids] } }).fetchAsync();
  const map = keyBy(docs as LoaderRecord[], '_id') as Record<string, LoaderRecord>;
  return ids.map(id => map[id]);
}

export const dutiesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => plainByIds(Duties, ids));

export const dutyLocationsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => plainByIds(DutyLocations, ids));

export const dutyShiftsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => plainByIds(DutyShifts, ids));
