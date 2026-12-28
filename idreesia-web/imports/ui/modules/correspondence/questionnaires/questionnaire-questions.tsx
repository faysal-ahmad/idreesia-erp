import React, { useEffect, useState } from 'react';
import { Prompt, useHistory, useLocation } from 'react-router';
import { parse } from 'query-string';
import { useMutation, useQuery } from '@apollo/client/react';
import { PlusOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Empty, Popconfirm, Space, Spin, Tabs } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { MAX_QUESTIONS } from 'meteor/idreesia-common/constants/correspondence';
import {
  validateQuestions,
  type FlowQuestion,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import { newQuestion } from './edit-questions';
import {
  ACTIVATE_CORRESPONDENCE_QUESTIONNAIRE_DRAFT,
  CORRESPONDENCE_QUESTIONNAIRE_QUESTIONS,
  QUESTIONNAIRE_QUERIES,
  SAVE_CORRESPONDENCE_QUESTIONNAIRE_DRAFT,
} from './gql';
import PreviewModal from './preview-modal';
import QuestionEditor from './question-editor';
import QuestionOutline from './question-outline';

const ACTIVE_TAB = 'active';
const DRAFT_TAB = 'draft';

const UNSAVED_MESSAGE = 'The draft has unsaved changes. Leave without saving?';

/** Without the __typename that comes with a query, which can't be sent back. */
const toInput = (questions: FlowQuestion[]) =>
  questions.map(({ _id, text, helpText, type, isRequired, options, parentId, askWhen }) => ({
    _id,
    text,
    helpText,
    type,
    isRequired,
    options: options.map(option => ({ _id: option._id, label: option.label })),
    parentId,
    askWhen,
  }));

interface Props {
  questionnaireId: string;
  /** Without it, the draft can only be read too. */
  canManage: boolean;
}

/**
 * The questions of a questionnaire, in two tabs. The active ones can only be
 * read. Changes are made in the draft, which is copied over them by Make Active.
 */
const QuestionnaireQuestions = ({ questionnaireId, canManage }: Props) => {
  const history = useHistory();
  const location = useLocation();
  const { data, loading, error, refetch } = useQuery(CORRESPONDENCE_QUESTIONNAIRE_QUESTIONS, {
    variables: { _id: questionnaireId },
    fetchPolicy: 'no-cache',
  });
  const options = { fetchPolicy: 'no-cache' as const, refetchQueries: QUESTIONNAIRE_QUERIES };
  const [saveDraft, { loading: saving }] = useMutation(
    SAVE_CORRESPONDENCE_QUESTIONNAIRE_DRAFT,
    options
  );
  const [activateDraft] = useMutation(ACTIVATE_CORRESPONDENCE_QUESTIONNAIRE_DRAFT, options);

  const [edited, setEdited] = useState<FlowQuestion[]>([]);
  const [dirty, setDirty] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);

  const questionnaire = data?.correspondenceQuestionnaireById;
  useEffect(() => {
    setEdited((questionnaire?.draftQuestions ?? []) as FlowQuestion[]);
    setDirty(false);
  }, [questionnaire]);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <Spin />
      </div>
    );
  }
  if (error || !questionnaire) {
    return <Empty description={error?.message ?? 'The questions were not found'} />;
  }

  const problems = validateQuestions(edited);
  const selected = edited.find(question => question._id === selectedId);
  const tab =
    parse(location.search)['default-active-tab'] === DRAFT_TAB ? DRAFT_TAB : ACTIVE_TAB;
  const showTab = (key: string) => history.replace(`${location.pathname}?default-active-tab=${key}`);

  /** Runs a change and reloads; says so when it is refused. */
  const run = async (change: () => Promise<unknown>, done: string) => {
    try {
      await change();
      await refetch();
      message.success(done, 2);
      return true;
    } catch (changeError) {
      message.error((changeError as Error).message, 5);
      return false;
    }
  };

  const save = async () => {
    const { data: saved } = await saveDraft({
      variables: {
        _id: questionnaireId,
        questions: toInput(edited),
        revision: questionnaire.draftRevision,
      },
    });
    return saved?.saveCorrespondenceQuestionnaireDraft?.draftRevision ?? 0;
  };

  const handleActivate = async () => {
    if (problems.length) {
      setSelectedId(problems[0].questionId);
      message.error(`The draft isn't finished: ${problems[0].message}`, 5);
      return;
    }
    const activated = await run(async () => {
      const revision = dirty ? await save() : questionnaire.draftRevision;
      try {
        await activateDraft({ variables: { _id: questionnaireId, revision } });
      } catch (activateError) {
        // The draft may just have been saved, with a new revision.
        await refetch();
        throw activateError;
      }
    }, 'The questions are now active');
    if (activated) showTab(ACTIVE_TAB);
  };

  const handleChange = (next: FlowQuestion[]) => {
    setEdited(next);
    setDirty(true);
  };

  const handleAdd = () => {
    const question = newQuestion();
    handleChange([...edited, question]);
    setSelectedId(question._id);
  };

  const activeTab = (
    <div className="correspondence-designer correspondence-designer-outline">
      <QuestionOutline questions={questionnaire.activeQuestions as FlowQuestion[]} />
    </div>
  );

  const readOnlyDraftTab = (
    <div className="correspondence-designer">
      <div className="correspondence-designer-toolbar">
        <Button disabled={!edited.length} onClick={() => setPreviewing(true)}>
          Preview
        </Button>
      </div>
      <div className="correspondence-designer-outline">
        <QuestionOutline questions={edited} />
      </div>
    </div>
  );

  const draftTab = (
    <div className="correspondence-designer">
      <div className="correspondence-designer-toolbar">
        <Space wrap>
          <Button type="primary" disabled={!dirty} loading={saving} onClick={() => run(save, 'Draft saved')}>
            Save Draft
          </Button>
          <Button disabled={!edited.length} onClick={() => setPreviewing(true)}>
            Preview
          </Button>
          <Popconfirm
            title={
              edited.length
                ? 'Use these questions for new conversations from now on?'
                : 'The draft has no questions. Stop asking the questions of this questionnaire?'
            }
            okText="Yes"
            cancelText="No"
            onConfirm={handleActivate}
          >
            <Button>Make Active</Button>
          </Popconfirm>
        </Space>
        <Space>
          <Popconfirm
            title="The draft has unsaved changes. Reload without saving?"
            okText="Yes"
            cancelText="No"
            disabled={!dirty}
            onConfirm={() => run(async () => undefined, 'Data Reloaded')}
          >
            <Button
              icon={<SyncOutlined />}
              title="Reload Data"
              onClick={() => {
                if (!dirty) run(async () => undefined, 'Data Reloaded');
              }}
            />
          </Popconfirm>
        </Space>
      </div>
      <div className="correspondence-designer-body">
        <div className="correspondence-designer-outline">
          <QuestionOutline
            questions={edited}
            problems={problems}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            style={{ marginTop: 12 }}
            disabled={edited.length >= MAX_QUESTIONS}
            onClick={handleAdd}
          >
            Add Question
          </Button>
        </div>
        <div className="correspondence-designer-editor">
          {selected ? (
            <QuestionEditor
              key={selected._id}
              question={selected}
              questions={edited}
              problems={problems}
              onChange={handleChange}
              onSelect={setSelectedId}
            />
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Pick a question to edit it"
            />
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Prompt
        when={dirty}
        // Changing the tab keeps the changes.
        message={next => next.pathname === location.pathname || UNSAVED_MESSAGE}
      />
      <Tabs
        activeKey={tab}
        onChange={showTab}
        items={[
          { key: ACTIVE_TAB, label: 'Active Questions', children: activeTab },
          {
            key: DRAFT_TAB,
            label: dirty ? 'Draft Questions (not saved)' : 'Draft Questions',
            children: canManage ? draftTab : readOnlyDraftTab,
          },
        ]}
      />
      {previewing ? (
        <PreviewModal questions={edited} onClose={() => setPreviewing(false)} />
      ) : null}
    </>
  );
};

export default QuestionnaireQuestions;
