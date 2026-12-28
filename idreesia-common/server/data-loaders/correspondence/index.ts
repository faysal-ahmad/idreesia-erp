import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';

import {
  CorrespondenceCustomers,
  CorrespondenceInboxes,
  CorrespondenceIssueCategories,
  CorrespondenceThreads,
  type CorrespondenceCustomerDocument,
  type CorrespondenceInboxDocument,
  type CorrespondenceIssueCategoryDocument,
  type CorrespondenceThreadDocument,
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

/** The threads of each conversation, in the order they were added. */
export const correspondenceThreadsDataLoader = () =>
  new DataLoader<string, CorrespondenceThreadDocument[]>(async conversationIds => {
    const threads = await CorrespondenceThreads.find(
      { conversationId: { $in: [...conversationIds] } },
      { sort: { position: 1 } }
    ).fetchAsync();
    return conversationIds.map(id => threads.filter(thread => thread.conversationId === id));
  });
