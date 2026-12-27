import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';

import {
  CorrespondenceCustomers,
  CorrespondenceInboxes,
  CorrespondenceIssueCategories,
  type CorrespondenceCustomerDocument,
  type CorrespondenceInboxDocument,
  type CorrespondenceIssueCategoryDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';

const inOrder = <T extends { _id?: string }>(ids: readonly string[], docs: T[]) => {
  const byId = keyBy(docs, '_id') as Record<string, T | undefined>;
  return ids.map(id => byId[id]);
};

export const correspondenceCustomersDataLoader = () =>
  new DataLoader<string, CorrespondenceCustomerDocument | undefined>(async ids =>
    inOrder(ids, await CorrespondenceCustomers.find({ _id: { $in: [...ids] } }).fetchAsync())
  );

export const correspondenceInboxesDataLoader = () =>
  new DataLoader<string, CorrespondenceInboxDocument | undefined>(async ids =>
    inOrder(ids, await CorrespondenceInboxes.find({ _id: { $in: [...ids] } }).fetchAsync())
  );

export const correspondenceIssueCategoriesDataLoader = () =>
  new DataLoader<string, CorrespondenceIssueCategoryDocument | undefined>(async ids =>
    inOrder(
      ids,
      await CorrespondenceIssueCategories.find({ _id: { $in: [...ids] } }).fetchAsync()
    )
  );
