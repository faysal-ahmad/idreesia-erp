import { MAX_CONVERSATION_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';
import { CorrespondenceCustomers } from 'meteor/idreesia-common/server/collections/correspondence';

import { getCustomer } from './customers';
import { boundedText } from './internal';

/*
 * The latest answers a person gave to each questionnaire, as text and with
 * their date, to reuse when it is asked again.
 */

export interface QuestionnaireAnswerInput {
  questionnaireId: string;
  text: string;
}

export const cleanAnswers = (answers: QuestionnaireAnswerInput[]) =>
  answers.flatMap(({ questionnaireId, text }) => {
    const cleaned = boundedText(text, 'An answer', MAX_CONVERSATION_MESSAGE_LENGTH);
    return cleaned ? [{ questionnaireId, text: cleaned }] : [];
  });

/** Keeps new answers with the person, in place of the earlier ones. */
export async function keepAnswers(customerId: string, answers: QuestionnaireAnswerInput[]) {
  if (!answers.length) return;
  const { questionnaireAnswers = [] } = await getCustomer(customerId);
  const answered = new Set(answers.map(answer => answer.questionnaireId));
  const answeredAt = new Date();
  await CorrespondenceCustomers.updateAsync(
    { _id: customerId },
    {
      $set: {
        questionnaireAnswers: [
          ...questionnaireAnswers.filter(answer => !answered.has(answer.questionnaireId)),
          ...answers.map(answer => ({ ...answer, answeredAt })),
        ],
      },
    }
  );
}
