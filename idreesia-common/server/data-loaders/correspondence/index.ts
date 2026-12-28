import countBy from 'lodash/countBy';
import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';

import {
  CorrespondenceConversations,
  CorrespondenceCustomers,
  CorrespondenceIssueCategories,
  type CorrespondenceCustomerDocument,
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

/** How many conversations each person has. */
export const correspondenceConversationCountsDataLoader = () =>
  new DataLoader<string, number>(async customerIds => {
    const conversations = await CorrespondenceConversations.find(
      { customerId: { $in: [...customerIds] } },
      { fields: { customerId: 1 } }
    ).fetchAsync();
    const counts = countBy(conversations, 'customerId');
    return customerIds.map(customerId => counts[customerId] ?? 0);
  });

export const correspondenceIssueCategoriesDataLoader = () =>
  new DataLoader<string, CorrespondenceIssueCategoryDocument | undefined>(async ids =>
    inOrder(ids, await CorrespondenceIssueCategories.find({ _id: { $in: [...ids] } }).fetchAsync())
  );
