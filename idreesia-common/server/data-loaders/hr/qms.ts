import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';
import {
  Competencies,
  HrDocuments,
  TrainingCourses,
} from 'meteor/idreesia-common/server/collections/hr';

type LoaderRecord = Record<string, unknown>;

async function byIds(
  collection: typeof Competencies | typeof TrainingCourses | typeof HrDocuments,
  ids: readonly string[]
) {
  const docs = await (collection as typeof Competencies)
    .find({ _id: { $in: [...ids] } })
    .fetchAsync();
  const map = keyBy(docs, '_id') as unknown as Record<string, LoaderRecord>;
  return ids.map(id => map[id]);
}

export const competenciesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(Competencies, ids));

export const trainingCoursesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(TrainingCourses, ids));

export const hrDocumentsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(HrDocuments, ids));
