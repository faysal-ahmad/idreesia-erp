import React, { useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Form, Input, Select, Space, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MAX_CONVERSATION_THREADS,
  MessageDirection,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  answersToMessage,
  missingRequired,
  type FlowQuestion,
  type QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import { PlainText, scriptClass } from '../conversations/display';
import { CORRESPONDENCE_ISSUE_CATEGORIES, CORRESPONDENCE_QUESTIONNAIRES_TO_ASK } from './gql';
import QuestionForm from './question-form';
import useInboxes from './use-inboxes';

export interface QuestionnaireAnswer {
  questionnaireId: string;
  text: string;
}

/** What to log: a first message for each issue category, and the answers to keep. */
export interface NewThreads {
  threads: Array<{
    issueCategoryId: string;
    inboxId: string;
    message: { direction: string; text: string };
  }>;
  questionnaireAnswers: QuestionnaireAnswer[];
}

interface Props {
  /** The issue categories the conversation already has. */
  existingCategoryIds?: string[];
  /** The questionnaires already answered in the conversation. */
  earlierAnswers?: QuestionnaireAnswer[];
  /** Whether this is at the last step, with everything asked. */
  isChoosingInboxes: boolean;
  onChoosingInboxes: (isChoosing: boolean) => void;
  /** The inbox being browsed, if any: the first choice to send it to. */
  browsedInboxId?: string;
  submitLabel: string;
  /** Asked when leaving the page with something filled in. */
  leaveMessage: string;
  disabled?: boolean;
  /** Saves it, and returns where to go. A failure is shown here. */
  onSubmit: (newThreads: NewThreads) => Promise<string>;
  onSubmitted: (path: string) => void;
}

const NONE: never[] = [];

/**
 * Picks issue categories and asks the questions of their questionnaires, each
 * only once. The questions and answers become the first message of every
 * category that has them; a category without questions has a box for it. Then
 * asks which inbox each category goes to.
 */
const IssueQuestions = ({
  existingCategoryIds = NONE,
  earlierAnswers = NONE,
  isChoosingInboxes,
  onChoosingInboxes,
  browsedInboxId,
  submitLabel,
  leaveMessage,
  disabled,
  onSubmit,
  onSubmitted,
}: Props) => {
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  // By questionnaire id. Kept when a category is taken off, in case it returns.
  const [answers, setAnswers] = useState<Record<string, QuestionAnswers>>({});
  // By category id.
  const [texts, setTexts] = useState<Record<string, string>>({});
  // By category id.
  const [inboxIds, setInboxIds] = useState<Record<string, string>>({});
  // The questionnaires answered earlier that are being asked again.
  const [askedAgain, setAskedAgain] = useState<string[]>([]);
  const [showMissing, setShowMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const isSaved = useRef(false);
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  const { data, previousData, loading, error } = useQuery(CORRESPONDENCE_QUESTIONNAIRES_TO_ASK, {
    skip: !categoryIds.length,
    variables: { issueCategoryIds: categoryIds },
    fetchPolicy: 'no-cache',
  });

  const { inboxes } = useInboxes();
  const activeInboxes = inboxes.filter(inbox => inbox.isActive);
  const inboxFor = (categoryId: string) =>
    inboxIds[categoryId] ?? activeInboxes.find(inbox => inbox._id === browsedInboxId)?._id;

  const categories = categoriesData?.correspondenceIssueCategories ?? [];
  const nameOf = (categoryId: string) =>
    categories.find(category => category._id === categoryId)?.name ?? '';
  const questionnaires = (
    categoryIds.length ? ((data ?? previousData)?.correspondenceQuestionnairesToAsk ?? []) : []
  )
    // What is shown while loading is from before a category was taken off.
    .filter(item => item.issueCategoryIds.some(id => categoryIds.includes(id)))
    .map(item => {
      const questions = item.questions as FlowQuestion[];
      const itemAnswers = answers[item._id] ?? {};
      const earlier = earlierAnswers.find(answer => answer.questionnaireId === item._id)?.text;
      const isAsked = !earlier || askedAgain.includes(item._id);
      return {
        ...item,
        questions,
        answers: itemAnswers,
        earlier,
        isAsked,
        text: isAsked ? answersToMessage(questions, itemAnswers) : earlier,
      };
    });
  const isReady = categoryIds.length > 0 && !loading && !!data;
  const asked = questionnaires.filter(item => item.isAsked);
  const threads = categoryIds.map(categoryId => {
    const own = questionnaires.filter(item => item.issueCategoryIds.includes(categoryId));
    return {
      categoryId,
      hasQuestions: own.length > 0,
      text: own.length
        ? own
            .map(item => item.text)
            .filter(Boolean)
            .join('\n\n')
        : (texts[categoryId] ?? '').trim(),
    };
  });
  const hasInput =
    asked.some(item => item.text) || threads.some(item => !item.hasQuestions && item.text);

  const findProblem = () => {
    const empty = threads.find(item => !item.text);
    if (empty) {
      return empty.hasQuestions
        ? `Please answer at least one question about ${nameOf(empty.categoryId)}.`
        : `Please enter the message about ${nameOf(empty.categoryId)}.`;
    }
    const long = threads.find(item => item.text.length > MAX_CONVERSATION_MESSAGE_LENGTH);
    return long
      ? `The answers about ${nameOf(long.categoryId)} are too long together (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters).`
      : null;
  };

  const handleNext = () => {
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
    onChoosingInboxes(true);
  };

  const handleSubmit = async () => {
    const newThreads: NewThreads['threads'] = threads.flatMap(({ categoryId, text }) => {
      const inboxId = inboxFor(categoryId);
      return inboxId
        ? [
            {
              issueCategoryId: categoryId,
              inboxId,
              message: { direction: MessageDirection.RECEIVED, text },
            },
          ]
        : [];
    });
    if (newThreads.length < threads.length) {
      message.error(
        threads.length > 1
          ? 'Please choose an inbox for every issue category.'
          : 'Please choose an inbox.',
        5
      );
      return;
    }
    setSaving(true);
    try {
      const path = await onSubmit({
        threads: newThreads,
        questionnaireAnswers: asked
          .filter(item => item.text)
          .map(item => ({ questionnaireId: item._id, text: item.text })),
      });
      isSaved.current = true;
      onSubmitted(path);
    } catch (submitError) {
      message.error((submitError as Error).message, 5);
      setSaving(false);
    }
  };

  const prompt = <Prompt when={hasInput} message={() => isSaved.current || leaveMessage} />;

  if (isChoosingInboxes) {
    return (
      <>
        {prompt}
        <Form layout="vertical" className="correspondence-person-form">
          {threads.map(({ categoryId }) => (
            <Form.Item key={categoryId} label={`Send ${nameOf(categoryId)} to`} required>
              <Select
                aria-label={`Inbox for ${nameOf(categoryId)}`}
                showSearch
                optionFilterProp="label"
                placeholder="Inbox"
                value={inboxFor(categoryId)}
                onChange={value => setInboxIds(current => ({ ...current, [categoryId]: value }))}
                options={activeInboxes.map(inbox => ({
                  value: inbox._id,
                  label: inbox.name,
                  title: inbox.description ?? '',
                }))}
                optionRender={option => (
                  <>
                    <div>{option.label}</div>
                    <div className="correspondence-past-meta">{option.data.title}</div>
                  </>
                )}
              />
            </Form.Item>
          ))}
        </Form>
        <div className="correspondence-step-actions">
          <Space>
            <Button disabled={saving} onClick={() => onChoosingInboxes(false)}>
              Back
            </Button>
            <Button type="primary" disabled={disabled} loading={saving} onClick={handleSubmit}>
              {submitLabel}
            </Button>
          </Space>
        </div>
      </>
    );
  }

  return (
    <>
      {prompt}
      <Select
        aria-label="Issue Categories"
        mode="multiple"
        optionFilterProp="label"
        placeholder="Issue categories"
        style={{ width: '100%', marginBottom: 16 }}
        maxCount={MAX_CONVERSATION_THREADS - existingCategoryIds.length}
        value={categoryIds}
        onChange={value => {
          setCategoryIds(value);
          setShowMissing(false);
        }}
        options={categories
          .filter(category => category.isActive && !existingCategoryIds.includes(category._id))
          .map(category => ({ value: category._id, label: category.name }))}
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
          {item.earlier ? (
            <div className="correspondence-earlier-answers">
              <span className="correspondence-past-meta">
                {item.isAsked
                  ? 'The new answers will be used from now on.'
                  : 'Answered earlier in this conversation.'}
              </span>
              <Button
                size="small"
                onClick={() =>
                  setAskedAgain(current =>
                    item.isAsked ? current.filter(id => id !== item._id) : [...current, item._id]
                  )
                }
              >
                {item.isAsked ? 'Use Earlier Answers' : 'Ask Again'}
              </Button>
            </div>
          ) : null}
          {item.isAsked ? (
            <QuestionForm
              questions={item.questions}
              answers={item.answers}
              onChange={next => setAnswers(current => ({ ...current, [item._id]: next }))}
              showMissing={showMissing}
            />
          ) : (
            <PlainText text={item.text} />
          )}
        </section>
      ))}
      {loading ? <Spin /> : null}
      {isReady
        ? threads
            .filter(item => !item.hasQuestions)
            .map(({ categoryId }) => (
              <section key={categoryId} className="correspondence-questionnaire">
                <h3 dir="auto" className={scriptClass(nameOf(categoryId))}>
                  {nameOf(categoryId)}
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
                  placeholder="What the person wrote or said"
                  autoSize={{ minRows: 4, maxRows: 12 }}
                  maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
                />
              </section>
            ))
        : null}
      <div className="correspondence-step-actions" style={{ marginTop: 16 }}>
        <Button type="primary" disabled={!isReady || disabled} onClick={handleNext}>
          Next
        </Button>
      </div>
    </>
  );
};

export default IssueQuestions;
