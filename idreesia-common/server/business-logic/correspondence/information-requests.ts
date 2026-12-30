import { Random } from 'meteor/random';

import {
  ConversationActionType,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import {
  recordFilledQuestionnaires,
  resolveFilledQuestionnaires,
  type FilledQuestionnaireInput,
} from './filled-questionnaires';
import { correspondenceError, type ActingUser } from './internal';
import { getActiveQuestions, listQuestionnaireOptions } from './questionnaires';
import {
  cleanNote,
  getConversation,
  getUnchangedConversation,
  moveToState,
  requireNote,
  requireState,
  type Conversation,
  type ConversationActionInput,
} from './conversations';

/*
 * Requests for information: one or more questionnaires to get answered by the
 * person before a response can be given. The conversation waits for the answers, and
 * then for a response again once they are posted, or can't be had.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Asks for questionnaires to be answered by the person. */
export async function requestInformation(
  {
    conversationId,
    questionnaireIds,
    note,
    version,
  }: ConversationActionInput & { questionnaireIds: string[] },
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  const ids = [...new Set(questionnaireIds)];
  if (!ids.length) throw correspondenceError('BAD_USER_INPUT', 'Pick a questionnaire.');
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireState(conversation, ConversationState.PENDING_RESPONSE);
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
    const withNote = cleanedNote ? { note: cleanedNote } : {};
    await moveToState(
      conversation,
      ConversationState.INFORMATION_REQUESTED,
      {
        actionType: ConversationActionType.INFORMATION_REQUESTED,
        ...withNote,
        details: { questionnaireNames: questionnaires.map(questionnaire => questionnaire.name) },
      },
      { type: 'user', user },
      { informationRequest: { _id: Random.id(), questionnaires, ...withNote } }
    );
    return getConversation(conversationId);
  });
}

/**
 * The conversation's request, if it is still the one the user is acting on. That is
 * checked instead of the conversation's version, so that a message added while the
 * questions are being asked doesn't get in the way.
 */
const requireRequest = (conversation: Conversation, requestId: string) => {
  const { informationRequest } = conversation;
  if (informationRequest?._id !== requestId) {
    throw correspondenceError(
      'CONFLICT',
      'This request has already been answered or sent back by someone else.'
    );
  }
  return informationRequest;
};

/**
 * Posts the answers, with a message for each questionnaire. The conversation waits for a
 * response again.
 */
export async function provideInformation(
  {
    conversationId,
    requestId,
    questionnaires: inputs,
  }: { conversationId: string; requestId: string; questionnaires: FilledQuestionnaireInput[] },
  user: ActingUser
) {
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    const { questionnaires } = requireRequest(conversation, requestId);
    const requestedIds = questionnaires.map(questionnaire => questionnaire._id);
    if (inputs.some(input => !requestedIds.includes(input.questionnaireId))) {
      throw correspondenceError(
        'BAD_USER_INPUT',
        'A questionnaire was filled in that was not requested.'
      );
    }
    const filled = await resolveFilledQuestionnaires(conversation.personWithIssueId, inputs);
    if (!filled.length) {
      throw correspondenceError('BAD_USER_INPUT', 'Answer at least one question.');
    }
    await recordFilledQuestionnaires(conversationId, filled, user);
    await moveToState(
      await getConversation(conversationId),
      ConversationState.PENDING_RESPONSE,
      {
        actionType: ConversationActionType.INFORMATION_PROVIDED,
        details: { questionnaireNames: questionnaires.map(questionnaire => questionnaire.name) },
      },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

/** Ends the request without the answers, saying why. */
export async function declineInformationRequest(
  { conversationId, requestId, note }: { conversationId: string; requestId: string; note: string },
  user: ActingUser
) {
  const reason = requireNote(note, 'Enter why it is sent back without answers.');
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    const { questionnaires } = requireRequest(conversation, requestId);
    await moveToState(
      conversation,
      ConversationState.PENDING_RESPONSE,
      {
        actionType: ConversationActionType.INFORMATION_NOT_PROVIDED,
        note: reason,
        details: { questionnaireNames: questionnaires.map(questionnaire => questionnaire.name) },
      },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

/** What to ask the person for the request on a conversation; nothing without one. */
export async function getRequestedQuestionnaires(conversationId: string) {
  const { informationRequest } = await getConversation(conversationId);
  return getActiveQuestions((informationRequest?.questionnaires ?? []).map(item => item._id));
}
