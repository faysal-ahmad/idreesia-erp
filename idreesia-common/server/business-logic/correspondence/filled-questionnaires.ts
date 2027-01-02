import { Random } from 'meteor/random';

import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  QUESTION_TYPES,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  CorrespondenceConversations,
  CorrespondenceFilledQuestionnaires,
  CorrespondenceQuestionnaires,
  type CorrespondenceFilledQuestionnaireDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import type { FilledAnswer } from 'meteor/idreesia-common/utilities/correspondence-questions';

import { getConversation, namesOfUsers, recordMessage } from './conversations';
import { boundedText, correspondenceError, type ActingUser } from './internal';
import { getPerson } from './people';

/*
 * Questionnaires as people answered them. Each time one is filled in, that is added to
 * the history of the person it is about, and is a message in the conversation. When it
 * is asked again, earlier answers can be used as they are, which adds nothing to the
 * history, or changed, which does.
 */

export interface FilledQuestionnaireInput {
  questionnaireId: string;
  /** Use these earlier answers as they are. The rest is then left out. */
  filledQuestionnaireId?: string | null;
  /** The questions with their answers, as Markdown. */
  text?: string | null;
  answers?: FilledAnswer[] | null;
}

type FilledQuestionnaire = CorrespondenceFilledQuestionnaireDocument & { _id: string };
type NewAnswers = Pick<
  FilledQuestionnaire,
  'personId' | 'questionnaireId' | 'questionnaireName' | 'text' | 'answers'
>;

/** Earlier answers to use again, or new ones. */
export type ResolvedQuestionnaire = {
  /** profile | issue. Unknown for earlier answers to one that was deleted. */
  type?: string;
} & ({ earlier: FilledQuestionnaire } | { added: NewAnswers });

/** Everything a person answered, latest first. */
export async function listFilledQuestionnaires(personId: string) {
  const filled = await CorrespondenceFilledQuestionnaires.find(
    { personId: { $eq: personId } },
    { sort: { answeredAt: -1, _id: 1 } }
  ).fetchAsync();
  const [names, conversations] = await Promise.all([
    namesOfUsers(filled.map(item => item.answeredBy)),
    CorrespondenceConversations.find(
      { _id: { $in: [...new Set(filled.map(item => item.conversationId))] } },
      { fields: { conversationNumber: 1 } }
    ).fetchAsync(),
  ]);
  return filled.map(item => ({
    ...item,
    answeredByName: names.get(item.answeredBy),
    conversationNumber: conversations.find(({ _id }) => _id === item.conversationId)
      ?.conversationNumber,
  }));
}

function cleanAnswers(answers: FilledAnswer[]) {
  if (
    answers.some(({ type }) => !(QUESTION_TYPES as string[]).includes(type)) ||
    new Set(answers.map(answer => answer.questionId)).size !== answers.length
  ) {
    throw correspondenceError('BAD_USER_INPUT', 'The answers are not valid.');
  }
  return answers.flatMap(({ questionId, type, value }) => {
    const cleaned = boundedText(value, 'An answer', MAX_CONVERSATION_MESSAGE_LENGTH);
    return cleaned ? [{ questionId, type, value: cleaned }] : [];
  }) as FilledQuestionnaire['answers'];
}

/**
 * Checks what was filled in about a person. Leaves out questionnaires without any
 * answers.
 */
export async function resolveFilledQuestionnaires(
  personId: string,
  inputs: FilledQuestionnaireInput[]
): Promise<ResolvedQuestionnaire[]> {
  const ids = inputs.map(input => input.questionnaireId);
  if (new Set(ids).size !== ids.length) {
    throw correspondenceError('BAD_USER_INPUT', 'A questionnaire was given twice.');
  }
  const questionnaires = await CorrespondenceQuestionnaires.find(
    { _id: { $in: ids } },
    { fields: { name: 1, type: 1 } }
  ).fetchAsync();
  const earlierIds = inputs.flatMap(input => input.filledQuestionnaireId ?? []);
  const earlierAnswers = (await CorrespondenceFilledQuestionnaires.find({
    _id: { $in: earlierIds },
    personId: { $eq: personId },
  }).fetchAsync()) as FilledQuestionnaire[];

  return inputs.flatMap((input): ResolvedQuestionnaire[] => {
    const { questionnaireId, filledQuestionnaireId, text, answers } = input;
    const questionnaire = questionnaires.find(item => item._id === questionnaireId);
    if (filledQuestionnaireId) {
      const earlier = earlierAnswers.find(
        item => item._id === filledQuestionnaireId && item.questionnaireId === questionnaireId
      );
      if (!earlier) {
        throw correspondenceError('BAD_USER_INPUT', 'Those earlier answers were not found.');
      }
      return [{ type: questionnaire?.type, earlier }];
    }
    const cleaned = boundedText(text, 'What was answered', MAX_CONVERSATION_MESSAGE_LENGTH);
    if (!cleaned) return [];
    if (!questionnaire) {
      throw correspondenceError('BAD_USER_INPUT', 'A questionnaire was not found.');
    }
    const added = {
      personId,
      questionnaireId,
      questionnaireName: questionnaire.name,
      text: cleaned,
      answers: cleanAnswers(answers ?? []),
    };
    return [{ type: questionnaire.type, added }];
  });
}

/**
 * Adds each questionnaire to a conversation as a message, and new answers to the history
 * of the person they are about. Runs in the caller's transaction.
 */
export async function recordFilledQuestionnaires(
  conversationId: string,
  questionnaires: ResolvedQuestionnaire[],
  user: ActingUser
) {
  for (const item of questionnaires) {
    const conversation = await getConversation(conversationId);
    let filled: FilledQuestionnaire;
    if ('earlier' in item) {
      filled = item.earlier;
    } else {
      filled = {
        ...item.added,
        _id: Random.id(),
        conversationId,
        answeredAt: new Date(),
        answeredBy: user._id,
      };
      await CorrespondenceFilledQuestionnaires.insertAsync(filled);
    }
    const reporter =
      filled.personId === conversation.personWithIssueId ? null : await getPerson(filled.personId);
    await recordMessage(conversation, { text: filled.text }, user, {
      ...(reporter ? { aboutPersonName: reporter.name } : {}),
      questionnaireName: filled.questionnaireName,
      ...(item.type ? { questionnaireType: item.type } : {}),
      filledQuestionnaireId: filled._id,
      ...('earlier' in item ? { answeredAt: filled.answeredAt } : {}),
    });
  }
}
