import {
  CorrespondenceCustomers,
  CorrespondenceEntries,
  CorrespondenceFiles,
  CorrespondenceInboxes,
  CorrespondenceConversations,
} from 'meteor/idreesia-common/server/collections/correspondence';

/** Creates the indexes the rules of this module rely on, and those for lists. */
export async function createCorrespondenceIndexes() {
  const conversations = CorrespondenceConversations.rawCollection();
  // One conversation for each person and issue category.
  await conversations.createIndex({ customerId: 1, issueCategoryId: 1 }, { unique: true });
  await conversations.createIndex({ conversationNumber: 1 }, { unique: true });
  await conversations.createIndex({ state: 1, stateSince: 1 });
  await conversations.createIndex({ state: 1, followUpDate: 1 });
  await conversations.createIndex({ lastActivityAt: -1 });
  await conversations.createIndex({ issueCategoryId: 1 });
  // One inbox for each state.
  await CorrespondenceInboxes.rawCollection().createIndex(
    { state: 1 },
    { unique: true, partialFilterExpression: { state: { $type: 'string' } } }
  );
  const customers = CorrespondenceCustomers.rawCollection();
  await customers.createIndex({ mobileNumber: 1 });
  await customers.createIndex({ landlineDigits: 1 });
  await customers.createIndex(
    { cnicNumber: 1 },
    { unique: true, partialFilterExpression: { cnicNumber: { $type: 'string' } } }
  );
  await CorrespondenceEntries.rawCollection().createIndex(
    { conversationId: 1, sequence: 1 },
    { unique: true }
  );
  const files = CorrespondenceFiles.rawCollection();
  await files.createIndex({ conversationId: 1 });
  await files.createIndex({ createdBy: 1, status: 1 });
}

let indexesReady: Promise<void> | null = null;

/** The same, once per process. */
export const ensureCorrespondenceIndexes = (): Promise<void> => {
  if (!indexesReady) {
    indexesReady = createCorrespondenceIndexes().catch(error => {
      indexesReady = null;
      throw error;
    });
  }
  return indexesReady;
};
