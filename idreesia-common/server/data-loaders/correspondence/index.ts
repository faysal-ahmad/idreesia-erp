import countBy from 'lodash/countBy';
import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';

import {
  CorrespondenceConversations,
  CorrespondencePeople,
  CorrespondenceIssueCategories,
  type CorrespondenceConversationDocument,
  type CorrespondencePersonDocument,
  type CorrespondenceIssueCategoryDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';

const inOrder = <T extends { _id?: string }>(ids: readonly string[], docs: T[]) => {
  const byId = keyBy(docs, '_id') as Record<string, T | undefined>;
  return ids.map(id => byId[id]);
};

export const correspondencePeopleDataLoader = () =>
  new DataLoader<string, CorrespondencePersonDocument | undefined>(async ids =>
    inOrder(ids, await CorrespondencePeople.find({ _id: { $in: [...ids] } }).fetchAsync())
  );

export const correspondenceConversationsDataLoader = () =>
  new DataLoader<string, CorrespondenceConversationDocument | undefined>(async ids =>
    inOrder(ids, await CorrespondenceConversations.find({ _id: { $in: [...ids] } }).fetchAsync())
  );

/** How many conversations each person has, about their issues or reported by them. */
export const correspondenceConversationCountsDataLoader = () =>
  new DataLoader<string, number>(async personIds => {
    const conversations = await CorrespondenceConversations.find(
      {
        $or: [
          { personWithIssueId: { $in: [...personIds] } },
          { personReportingId: { $in: [...personIds] } },
        ],
      },
      { fields: { personWithIssueId: 1, personReportingId: 1 } }
    ).fetchAsync();
    // One they reported for themselves counts once.
    const counts = countBy(
      conversations.flatMap(item => [...new Set([item.personWithIssueId, item.personReportingId])])
    );
    return personIds.map(personId => counts[personId] ?? 0);
  });

export const correspondenceIssueCategoriesDataLoader = () =>
  new DataLoader<string, CorrespondenceIssueCategoryDocument | undefined>(async ids =>
    inOrder(ids, await CorrespondenceIssueCategories.find({ _id: { $in: [...ids] } }).fetchAsync())
  );
