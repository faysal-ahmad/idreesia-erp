import React, { useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { DownOutlined } from '@ant-design/icons';
import { Alert, Button, Dropdown, Input, Segmented, Space, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  MAX_CALL_CATEGORIES,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  ConversationState,
  ConversationStateNames,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  answersToMessage,
  escapeMarkdown,
  missingRequired,
  type FlowQuestion,
  type QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import {
  CORRESPONDENCE_ISSUE_CATEGORIES,
  CORRESPONDENCE_QUESTIONNAIRES_TO_ASK,
} from '../common/gql';
import QuestionForm from '../common/question-form';
import type { Customer } from '../conversations/customer-panel';
import { formatDate, MessageText, scriptClass, StateTag } from '../conversations/display';
import type { PersonConversation } from './categories-step';
import { LOG_CORRESPONDENCE_CALL } from './gql';

interface Props {
  person: Customer;
  /** The person's conversations. */
  conversations: PersonConversation[];
  categoryIds: string[];
  /** Something else came up during the call. */
  onAddCategory: (categoryId: string) => void;
  onBack: () => void;
  onRefused: () => void;
  onLogged: (conversationIds: string[]) => void;
}

/** What to do with a questionnaire. */
type Mode = 'earlier' | 'ask' | 'skip';

/**
 * Asks the questions of what the call is about, each questionnaire only once,
 * and what else was said. The answers and the text become a message in the
 * conversation of each issue category that has them:
 * - one that is new needs its questions answered, or a message without any;
 * - for a closed one, the questions can also be skipped;
 * - an active one only gets a message.
 */
const QuestionsStep = ({
  person,
  conversations,
  categoryIds,
  onAddCategory,
  onBack,
  onRefused,
  onLogged,
}: Props) => {
  // By questionnaire id. Kept when a category is taken off, in case it returns.
  const [answers, setAnswers] = useState<Record<string, QuestionAnswers>>({});
  const [modes, setModes] = useState<Record<string, Mode>>({});
  // By category id.
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const isSaved = useRef(false);
  const [logCall] = useMutation(LOG_CORRESPONDENCE_CALL);

  const stateOf = (categoryId: string) =>
    conversations.find(conversation => conversation.issueCategoryId === categoryId)?.state;
  const askedIds = categoryIds.filter(id => {
    const state = stateOf(id);
    return !state || state === ConversationState.CLOSED;
  });

  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES);
  const { data, previousData, loading, error } = useQuery(CORRESPONDENCE_QUESTIONNAIRES_TO_ASK, {
    skip: !askedIds.length,
    variables: { issueCategoryIds: askedIds },
    fetchPolicy: 'no-cache',
  });
  const isReady = !askedIds.length || (!loading && !!data);

  const nameOf = (categoryId: string) =>
    categoriesData?.correspondenceIssueCategories?.find(item => item._id === categoryId)?.name ??
    '';

  // Active ones, and those the person already has a conversation about.
  const otherCategories = (categoriesData?.correspondenceIssueCategories ?? [])
    .filter(item => !categoryIds.includes(item._id) && (item.isActive || stateOf(item._id)))
    .map(item => {
      const state = stateOf(item._id) as ConversationStateValue | undefined;
      return {
        key: item._id,
        label: state ? `${item.name} (${ConversationStateNames[state]})` : item.name,
      };
    });

  const addCategory = (categoryId: string) => {
    // Its questions haven't been asked yet, so they aren't missing.
    setShowMissing(false);
    onAddCategory(categoryId);
  };

  const questionnaires = (
    askedIds.length ? ((data ?? previousData)?.correspondenceQuestionnairesToAsk ?? []) : []
  )
    // What is shown while loading is from before a category was taken off.
    .filter(item => item.issueCategoryIds.some(id => askedIds.includes(id)))
    .map(item => {
      const questions = item.questions as FlowQuestion[];
      const itemAnswers = answers[item._id] ?? {};
      const earlier = person.questionnaireAnswers?.find(
        answer => answer.questionnaireId === item._id
      );
      const available: Mode[] = [
        ...(earlier ? (['earlier'] as const) : []),
        'ask',
        // Something new always needs the answers.
        ...(item.issueCategoryIds.some(id => askedIds.includes(id) && !stateOf(id))
          ? []
          : (['skip'] as const)),
      ];
      const chosen = modes[item._id];
      const mode = chosen && available.includes(chosen) ? chosen : available[0];
      let text = '';
      if (mode === 'ask') text = answersToMessage(questions, itemAnswers);
      if (mode === 'earlier' && earlier) {
        text = `_(Answered on ${formatDate(earlier.answeredAt)})_\n${earlier.text}`;
      }
      return { ...item, questions, answers: itemAnswers, earlier, available, mode, text };
    });
  const asked = questionnaires.filter(item => item.mode === 'ask');

  const calls = categoryIds.map(categoryId => {
    const own = questionnaires.filter(item => item.issueCategoryIds.includes(categoryId));
    const state = stateOf(categoryId);
    // Something new with questions has their answers as its message.
    const hasBox = !!state || !own.length;
    return {
      categoryId,
      state,
      hasBox,
      text: [
        ...own.map(item => item.text),
        hasBox ? escapeMarkdown((texts[categoryId] ?? '').trim()) : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
    };
  });
  const hasInput =
    asked.some(item => item.text) || calls.some(item => item.hasBox && texts[item.categoryId]);

  const findProblem = () => {
    const empty = calls.find(item => !item.state && !item.text);
    if (empty) {
      return empty.hasBox
        ? `Please enter the message about ${nameOf(empty.categoryId)}.`
        : `Please answer at least one question about ${nameOf(empty.categoryId)}.`;
    }
    const long = calls.find(item => item.text.length > MAX_CONVERSATION_MESSAGE_LENGTH);
    return long
      ? `What is entered about ${nameOf(long.categoryId)} is too long together (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters).`
      : null;
  };

  const handleSubmit = async () => {
    const [firstMissing] = asked.flatMap(item => missingRequired(item.questions, item.answers));
    if (firstMissing) {
      setShowMissing(true);
      message.error('Please answer the required questions.', 5);
      document
        .getElementById(`question-${firstMissing._id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const problem = findProblem();
    if (problem) {
      message.error(problem, 5);
      return;
    }
    setSaving(true);
    try {
      const { data: result } = await logCall({
        variables: {
          customerId: person._id,
          conversations: calls.map(({ categoryId, text }) => ({
            issueCategoryId: categoryId,
            text: text || null,
          })),
          questionnaireAnswers: asked
            .filter(item => item.text)
            .map(item => ({ questionnaireId: item._id, text: item.text })),
        },
      });
      isSaved.current = true;
      onLogged((result?.logCorrespondenceCall ?? []).map(conversation => conversation._id));
    } catch (submitError) {
      message.error((submitError as Error).message, 5);
      setSaving(false);
      // Someone else may have just logged a call from the person.
      onRefused();
    }
  };

  return (
    <>
      <Prompt
        when={hasInput}
        message={() => isSaved.current || 'The call has not been logged. Leave without logging it?'}
      />
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      {questionnaires.map(item => (
        <section key={item._id} className="correspondence-questionnaire">
          <h3 dir="auto" className={scriptClass(item.name)}>
            {item.name}
            {categoryIds.length > 1
              ? ` (${categoryIds
                  .filter(id => item.issueCategoryIds.includes(id))
                  .map(nameOf)
                  .join(', ')})`
              : ''}
          </h3>
          {item.available.length > 1 ? (
            <div className="correspondence-earlier-answers">
              <span className="correspondence-meta">
                {item.earlier ? `Answered on ${formatDate(item.earlier.answeredAt)}` : ''}
              </span>
              <Segmented
                size="small"
                value={item.mode}
                onChange={value => setModes(current => ({ ...current, [item._id]: value as Mode }))}
                options={item.available.map(value => ({
                  value,
                  label: {
                    earlier: 'Use Earlier Answers',
                    ask: item.earlier ? 'Ask Again' : 'Ask',
                    skip: 'Skip',
                  }[value],
                }))}
              />
            </div>
          ) : null}
          {item.mode === 'ask' ? (
            <QuestionForm
              questions={item.questions}
              answers={item.answers}
              onChange={next => setAnswers(current => ({ ...current, [item._id]: next }))}
              showMissing={showMissing}
            />
          ) : null}
          {item.mode === 'earlier' && item.earlier ? (
            <MessageText text={item.earlier.text} />
          ) : null}
        </section>
      ))}
      {loading ? <Spin /> : null}
      {isReady
        ? calls
            .filter(item => item.hasBox)
            .map(({ categoryId, state }) => (
              <section key={categoryId} className="correspondence-questionnaire">
                <h3 dir="auto" className={scriptClass(nameOf(categoryId))}>
                  {nameOf(categoryId)} {state ? <StateTag value={state} /> : null}
                </h3>
                <Input.TextArea
                  aria-label={`Message about ${nameOf(categoryId)}`}
                  dir="auto"
                  className={scriptClass(texts[categoryId])}
                  style={{ marginTop: 12 }}
                  value={texts[categoryId] ?? ''}
                  onChange={event =>
                    setTexts(current => ({ ...current, [categoryId]: event.target.value }))
                  }
                  placeholder={state ? 'What the person said (optional)' : 'What the person said'}
                  autoSize={{ minRows: 4, maxRows: 12 }}
                  maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
                />
              </section>
            ))
        : null}
      <div className="correspondence-step-actions" style={{ marginTop: 16 }}>
        <Space>
          <Button disabled={saving} onClick={onBack}>
            Back
          </Button>
          {otherCategories.length && categoryIds.length < MAX_CALL_CATEGORIES ? (
            <Dropdown
              trigger={['click']}
              placement="topRight"
              disabled={saving}
              menu={{
                items: otherCategories,
                onClick: ({ key }) => addCategory(key),
                style: { maxHeight: 320, overflowY: 'auto' },
              }}
            >
              <Button>
                Add another issue <DownOutlined />
              </Button>
            </Dropdown>
          ) : null}
          <Button
            type="primary"
            disabled={!isReady || !categoryIds.length}
            loading={saving}
            onClick={handleSubmit}
          >
            Log Call
          </Button>
        </Space>
      </div>
    </>
  );
};

export default QuestionsStep;
