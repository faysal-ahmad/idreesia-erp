import { Random } from 'meteor/random';

import {
  ConversationActionType,
  ConversationEntryKind,
  MessageDirection,
  type ConversationActionTypeValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { getInbox, requireActiveInbox } from './inboxes';
import { correspondenceError, type ActingUser } from './internal';
import { getActiveQuestions, listQuestionnaireOptions } from './questionnaires';
import {
  cleanAnswers,
  cleanMessage,
  cleanNote,
  getThread,
  getUnchangedThread,
  keepAnswers,
  recordEntry,
  recordMessage,
  requireActive,
  type QuestionnaireAnswerInput,
  type Thread,
  type ThreadActionInput,
} from './threads';

/*
 * Requests for information. The team handling a thread asks another inbox to
 * get one or more questionnaires answered by the person. The thread moves to
 * that inbox with the request on it, and goes back to the inbox that asked
 * once the answers are posted, or without them if they can't be had.
 *
 * A thread has one request at a time. Closing it drops the request.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Asks an inbox to get questionnaires answered, and moves the thread there. */
export async function requestInformation(
  {
    threadId,
    questionnaireIds,
    inboxId,
    note,
    version,
  }: ThreadActionInput & { questionnaireIds: string[]; inboxId: string },
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  const ids = [...new Set(questionnaireIds)];
  if (!ids.length) throw correspondenceError('BAD_USER_INPUT', 'Pick a questionnaire.');
  return runInTransaction(async () => {
    const thread = await getUnchangedThread(threadId, version);
    requireActive(thread);
    if (thread.informationRequest) {
      throw correspondenceError('CONFLICT', 'Information has already been requested for this.');
    }
    if (thread.inboxId === inboxId) {
      throw correspondenceError('BAD_USER_INPUT', 'It is already in that inbox.');
    }
    const from = await getInbox(thread.inboxId);
    const to = await requireActiveInbox(inboxId);
    const options = await listQuestionnaireOptions();
    const questionnaires = ids.map(_id => {
      const questionnaire = options.find(option => option._id === _id);
      if (!questionnaire) {
        throw correspondenceError(
          'BAD_USER_INPUT',
          'A questionnaire is inactive or has no active questions.'
        );
      }
      return questionnaire;
    });
    await recordEntry(
      thread,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.INFORMATION_REQUESTED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
        details: {
          fromInboxId: thread.inboxId,
          fromInboxName: from.name,
          toInboxId: inboxId,
          toInboxName: to.name,
          questionnaireIds: ids,
          questionnaireNames: questionnaires.map(questionnaire => questionnaire.name),
        },
      },
      { type: 'user', user },
      {
        inboxId,
        informationRequest: {
          _id: Random.id(),
          questionnaires,
          inboxId: thread.inboxId,
          ...(cleanedNote ? { note: cleanedNote } : {}),
        },
      }
    );
    return getThread(threadId);
  });
}

/**
 * The thread's request, if it is still the one the user is acting on. That is
 * checked instead of the thread's version, so that a message added while the
 * questions are being asked doesn't get in the way.
 */
const requireRequest = (thread: Thread, requestId: string) => {
  requireActive(thread);
  const { informationRequest } = thread;
  if (informationRequest?._id !== requestId) {
    throw correspondenceError(
      'CONFLICT',
      'This request has already been answered or sent back by someone else.'
    );
  }
  return informationRequest;
};

/** Ends the request and moves the thread back, even to an inbox made inactive since. */
async function sendBack(
  thread: Thread,
  { inboxId, questionnaires }: NonNullable<Thread['informationRequest']>,
  entry: { actionType: ConversationActionTypeValue; note?: string },
  user: ActingUser
) {
  const from = await getInbox(thread.inboxId);
  const to = await getInbox(inboxId);
  await recordEntry(
    thread,
    {
      kind: ConversationEntryKind.ACTION,
      ...entry,
      details: {
        fromInboxId: thread.inboxId,
        fromInboxName: from.name,
        toInboxId: inboxId,
        toInboxName: to.name,
        questionnaireIds: questionnaires.map(questionnaire => questionnaire._id),
        questionnaireNames: questionnaires.map(questionnaire => questionnaire.name),
      },
    },
    { type: 'user', user },
    { inboxId, informationRequest: null }
  );
}

/** Posts the answers as a message from the person, and sends the thread back. */
export async function provideInformation(
  {
    threadId,
    requestId,
    answers,
  }: { threadId: string; requestId: string; answers: QuestionnaireAnswerInput[] },
  user: ActingUser
) {
  const cleaned = cleanAnswers(answers);
  if (!cleaned.length) {
    throw correspondenceError('BAD_USER_INPUT', 'Answer at least one question.');
  }
  const message = cleanMessage({
    direction: MessageDirection.RECEIVED,
    text: cleaned.map(answer => answer.text).join('\n\n'),
  });
  return runInTransaction(async () => {
    const thread = await getThread(threadId);
    const request = requireRequest(thread, requestId);
    const requestedIds = request.questionnaires.map(questionnaire => questionnaire._id);
    if (
      cleaned.some(answer => !requestedIds.includes(answer.questionnaireId)) ||
      new Set(cleaned.map(answer => answer.questionnaireId)).size !== cleaned.length
    ) {
      throw correspondenceError(
        'BAD_USER_INPUT',
        'Give one set of answers for each questionnaire that was requested.'
      );
    }
    await recordMessage(thread, message, user);
    await sendBack(
      await getThread(threadId),
      request,
      { actionType: ConversationActionType.INFORMATION_PROVIDED },
      user
    );
    await keepAnswers(thread.conversationId, cleaned);
    return getThread(threadId);
  });
}

/** Sends the thread back without the answers, saying why. */
export async function declineInformationRequest(
  { threadId, requestId, note }: { threadId: string; requestId: string; note: string },
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  if (!cleanedNote) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter why it is sent back without answers.');
  }
  return runInTransaction(async () => {
    const thread = await getThread(threadId);
    await sendBack(
      thread,
      requireRequest(thread, requestId),
      { actionType: ConversationActionType.INFORMATION_NOT_PROVIDED, note: cleanedNote },
      user
    );
    return getThread(threadId);
  });
}

/** What to ask the person for the request on a thread; nothing without one. */
export async function getRequestedQuestionnaires(threadId: string) {
  const { informationRequest } = await getThread(threadId);
  return getActiveQuestions((informationRequest?.questionnaires ?? []).map(item => item._id));
}
