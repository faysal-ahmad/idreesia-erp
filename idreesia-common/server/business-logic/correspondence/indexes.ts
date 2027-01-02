import {
  CorrespondencePeople,
  CorrespondenceEntries,
  CorrespondenceFilledQuestionnaires,
  CorrespondenceConversations,
  CorrespondencePeghamTokens,
  CorrespondenceRelationships,
} from 'meteor/idreesia-common/server/collections/correspondence';

/** Creates the indexes the rules of this module rely on, and those for lists. */
export async function createCorrespondenceIndexes() {
  const conversations = CorrespondenceConversations.rawCollection();
  await conversations.createIndex({ personWithIssueId: 1 });
  await conversations.createIndex({ personReportingId: 1 });
  await conversations.createIndex({ conversationNumber: 1 }, { unique: true });
  await conversations.createIndex({ state: 1, stateSince: 1 });
  await conversations.createIndex({ state: 1, followUpDate: 1 });
  await conversations.createIndex({ lastActivityAt: -1 });
  await conversations.createIndex({ issueCategoryIds: 1 });
  const people = CorrespondencePeople.rawCollection();
  await people.createIndex({ mobileNumber: 1 });
  await people.createIndex({ landlineDigits: 1 });
  await people.createIndex(
    { cnicNumber: 1 },
    { unique: true, partialFilterExpression: { cnicNumber: { $type: 'string' } } }
  );
  const relationships = CorrespondenceRelationships.rawCollection();
  // One for each pair, as personId is always the lower of the two ids.
  await relationships.createIndex({ personId: 1, relatedPersonId: 1 }, { unique: true });
  await relationships.createIndex({ relatedPersonId: 1 });
  await CorrespondenceFilledQuestionnaires.rawCollection().createIndex({
    personId: 1,
    questionnaireId: 1,
    answeredAt: -1,
  });
  await CorrespondenceEntries.rawCollection().createIndex(
    { conversationId: 1, sequence: 1 },
    { unique: true }
  );
  const tokens = CorrespondencePeghamTokens.rawCollection();
  await tokens.createIndex({ tokenNumber: 1 }, { unique: true });
  await tokens.createIndex({ conversationId: 1 });
  await tokens.createIndex({ personId: 1, createdAt: -1 });
  await tokens.createIndex({ status: 1, createdAt: -1 });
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
