import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { cleanOptionalMessage, getConversation, type Conversation } from './conversations';
import { resolveFilledQuestionnaires, type FilledQuestionnaireInput } from './filled-questionnaires';
import { ensureCorrespondenceIndexes } from './indexes';
import { correspondenceError, type ActingUser } from './internal';
import { resolveIssueCategories } from './issue-categories';
import { requireReporter } from './relationships';
import { startConversation } from './start-conversation';

export interface CallInput {
  personWithIssueId: string;
  /** The caller. The same person, unless they called on someone's behalf. */
  personReportingId: string;
  issueCategoryIds: string[];
  /** Those about the person with the issue, as they were answered. */
  questionnaires?: FilledQuestionnaireInput[] | null;
  /** Those about the caller, if they called on someone's behalf. */
  reporterQuestionnaires?: FilledQuestionnaireInput[] | null;
  /** What else was said, as Markdown (see `escapeMarkdown`). */
  text?: string | null;
}

/**
 * Starts a conversation from a call, about one or more issue categories. The person may
 * have others about the same ones. To add a call to one of those, see `addContactNote`.
 *
 * Who may do it is checked by the caller (@checkPermissions).
 */
export async function logCall(
  {
    personWithIssueId,
    personReportingId,
    issueCategoryIds,
    questionnaires,
    reporterQuestionnaires,
    text,
  }: CallInput,
  user: ActingUser
): Promise<Conversation> {
  if (!issueCategoryIds.length) {
    throw correspondenceError('BAD_USER_INPUT', 'Pick what the call is about.');
  }
  if (reporterQuestionnaires?.length && personReportingId === personWithIssueId) {
    throw correspondenceError('BAD_USER_INPUT', 'The caller is the person with the issue.');
  }
  const message = cleanOptionalMessage(text);
  await ensureCorrespondenceIndexes();
  return runInTransaction(async () => {
    await requireReporter(personReportingId, personWithIssueId);
    const categories = await resolveIssueCategories(issueCategoryIds);
    const filled = [
      ...(await resolveFilledQuestionnaires(personReportingId, reporterQuestionnaires ?? [])),
      ...(await resolveFilledQuestionnaires(personWithIssueId, questionnaires ?? [])),
    ];
    if (!filled.length && !message) {
      throw correspondenceError('BAD_USER_INPUT', 'Enter what the person said.');
    }
    return getConversation(
      await startConversation(
        { personWithIssueId, personReportingId, categories, questionnaires: filled, message },
        user
      )
    );
  });
}
