import React, { useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Input, Space, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  QuestionnaireType,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  escapeMarkdown,
  type FlowQuestion,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import {
  CORRESPONDENCE_ISSUE_CATEGORIES,
  CORRESPONDENCE_QUESTIONNAIRES_TO_ASK,
} from '../common/gql';
import QuestionnaireSection, { showFirstMissing } from '../common/questionnaire-section';
import useFilledQuestionnaires from '../common/use-filled-questionnaires';
import { scriptClass } from '../conversations/display';
import { LOG_CORRESPONDENCE_CALL } from './gql';
import type { CallPeople } from './people-step';

interface Props {
  people: CallPeople;
  categoryIds: string[];
  onBack: () => void;
  onLogged: (conversationId: string) => void;
}

/**
 * Asks the profile questions about the caller and the person with the issue, the questions
 * of all the issue categories, each questionnaire once, and what else was said. It all goes
 * into one new conversation.
 */
const QuestionsStep = ({ people, categoryIds, onBack, onLogged }: Props) => {
  const { personWithIssue, personReporting } = people;
  const onBehalf = personWithIssue._id !== personReporting._id;
  const [text, setText] = useState('');
  const [showMissing, setShowMissing] = useState(false);
  const isSaved = useRef(false);
  const [logCall, { loading: saving }] = useMutation(LOG_CORRESPONDENCE_CALL);

  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES);
  const { data, loading, error } = useQuery(CORRESPONDENCE_QUESTIONNAIRES_TO_ASK, {
    skip: !categoryIds.length,
    variables: { issueCategoryIds: categoryIds, onBehalf },
    fetchPolicy: 'no-cache',
  });
  const questionnaires = (data?.correspondenceQuestionnairesToAsk ?? []).map(item => ({
    ...item,
    questions: item.questions as FlowQuestion[],
  }));
  const aboutReporter = useFilledQuestionnaires(
    onBehalf ? personReporting._id : undefined,
    questionnaires.filter(item => item.isAboutReporter),
    'earlier'
  );
  const aboutPersonWithIssue = useFilledQuestionnaires(
    personWithIssue._id,
    questionnaires.filter(item => !item.isAboutReporter),
    'earlier'
  );
  const items = [...aboutReporter.items, ...aboutPersonWithIssue.items];
  // Profiles don't say what the call is about.
  const isTextNeeded = !items.some(item => item.type === QuestionnaireType.ISSUE);
  const isReady =
    !loading && !!data && aboutPersonWithIssue.isReady && (!onBehalf || aboutReporter.isReady);
  const problem = error ?? aboutPersonWithIssue.error ?? aboutReporter.error;

  const nameOf = (categoryId: string) =>
    categoriesData?.correspondenceIssueCategories?.find(item => item._id === categoryId)?.name ??
    '';

  /** Says who a profile is about if there are two people, and otherwise which categories it is for. */
  const titleOf = (item: (typeof items)[number]) => {
    if (item.type === QuestionnaireType.PROFILE) {
      const person = item.isAboutReporter ? personReporting : personWithIssue;
      return onBehalf ? `${item.name} (${person.name})` : undefined;
    }
    if (categoryIds.length === 1) return undefined;
    const names = categoryIds.filter(id => item.issueCategoryIds.includes(id)).map(nameOf);
    return `${item.name} (${names.join(', ')})`;
  };

  const handleSubmit = async () => {
    if (showFirstMissing(items)) {
      setShowMissing(true);
      message.error('Please answer the required questions.', 5);
      return;
    }
    const empty = items.find(item => !item.input);
    if (empty) {
      message.error(`Please answer at least one question of ${empty.name}.`, 5);
      return;
    }
    const said = escapeMarkdown(text.trim());
    if (!said && isTextNeeded) {
      message.error('Please enter what the person said.', 5);
      return;
    }
    const long = [...items.map(item => item.input?.text ?? ''), said].some(
      value => value.length > MAX_CONVERSATION_MESSAGE_LENGTH
    );
    if (long) {
      message.error(
        `One of the answers is too long (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters for a questionnaire or the text).`,
        5
      );
      return;
    }
    try {
      const { data: result } = await logCall({
        variables: {
          personWithIssueId: personWithIssue._id,
          personReportingId: personReporting._id,
          issueCategoryIds: categoryIds,
          questionnaires: aboutPersonWithIssue.items.flatMap(item => item.input ?? []),
          reporterQuestionnaires: aboutReporter.items.flatMap(item => item.input ?? []),
          text: said || null,
        },
      });
      const conversationId = result?.logCorrespondenceCall?._id;
      if (!conversationId) throw new Error('The call could not be logged.');
      isSaved.current = true;
      onLogged(conversationId);
    } catch (submitError) {
      message.error((submitError as Error).message, 5);
    }
  };

  return (
    <>
      <Prompt
        when={!!text.trim() || items.some(item => item.isTyped)}
        message={() => isSaved.current || 'The call has not been logged. Leave without logging it?'}
      />
      {problem ? <Alert type="error" showIcon title={problem.message} /> : null}
      {!isReady && !problem ? <Spin /> : null}
      {isReady ? (
        <>
          {items.map(item => (
            <QuestionnaireSection
              key={item.key}
              item={item}
              title={titleOf(item)}
              showMissing={showMissing}
            />
          ))}
          <section className="correspondence-questionnaire">
            <h3>
              {isTextNeeded ? 'What the person said' : 'What else the person said (optional)'}
            </h3>
            <Input.TextArea
              aria-label="What the person said"
              dir="auto"
              className={scriptClass(text)}
              style={{ marginTop: 12 }}
              value={text}
              onChange={event => setText(event.target.value)}
              autoSize={{ minRows: 4, maxRows: 12 }}
              maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
            />
          </section>
        </>
      ) : null}
      <div className="correspondence-step-actions" style={{ marginTop: 16 }}>
        <Space>
          <Button disabled={saving} onClick={onBack}>
            Back
          </Button>
          <Button type="primary" disabled={!isReady} loading={saving} onClick={handleSubmit}>
            Log Call
          </Button>
        </Space>
      </div>
    </>
  );
};

export default QuestionsStep;
