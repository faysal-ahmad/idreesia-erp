import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  FormOutlined,
  ForwardOutlined,
  RedoOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  ConversationStatus,
  MAX_CONVERSATION_NOTE_LENGTH,
} from 'meteor/idreesia-common/constants/correspondence';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import {
  CHANGE_CORRESPONDENCE_THREAD_CATEGORY,
  CLOSE_CORRESPONDENCE_THREAD,
  CORRESPONDENCE_FORWARD_TARGETS,
  CORRESPONDENCE_QUESTIONNAIRE_OPTIONS,
  FORWARD_CORRESPONDENCE_THREAD,
  REOPEN_CORRESPONDENCE_THREAD,
  REQUEST_CORRESPONDENCE_INFORMATION,
} from './gql';

export interface Thread {
  _id: string;
  status: string;
  inboxId: string;
  inboxName?: string | null;
  issueCategory?: { _id: string; name: string } | null;
  version: number;
  informationRequest?: {
    _id: string;
    questionnaires: Array<{ _id: string; name: string }>;
    inboxId: string;
    inboxName?: string | null;
    note?: string | null;
  } | null;
}

export interface Props {
  thread: Thread;
  conversation: {
    status: string;
    threads: Thread[];
    questionnaireAnswers: Array<{ questionnaireId: string }>;
  };
  /** Called after a change, or when one was refused. */
  onChanged: () => void;
  /** Called after it moved to another inbox. */
  onMoved: (toInboxId: string) => void;
}

interface FormValues {
  inboxId?: string;
  note?: string;
  issueCategoryId?: string;
  questionnaireIds?: string[];
}

type ActionName = 'request' | 'forward' | 'close' | 'reopen' | 'category';

const TITLES: Record<ActionName, string> = {
  request: 'Request Information',
  forward: 'Forward',
  close: 'Close',
  reopen: 'Reopen',
  category: 'Change Category',
};
const OK_TEXTS: Record<ActionName, string> = {
  ...TITLES,
  request: 'Send Request',
  category: 'Save',
};

/** What can be done to a thread: change its category, request information, forward it, close it, reopen it. */
const ThreadActions = ({ thread, conversation, onChanged, onMoved }: Props) => {
  const { _id: threadId, version } = thread;
  const isActive = thread.status === ConversationStatus.ACTIVE;
  const [form] = Form.useForm<FormValues>();
  const [action, setAction] = useState<ActionName | null>(null);
  // Apart from the action, so that the dialog keeps its content while it closes.
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { data: targetsData, loading: targetsLoading } = useQuery(CORRESPONDENCE_FORWARD_TARGETS, {
    variables: { threadId },
    skip: action !== 'forward' && action !== 'request',
    fetchPolicy: 'cache-and-network',
  });
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    skip: action !== 'category',
    fetchPolicy: 'cache-and-network',
  });
  const { data: optionsData, loading: optionsLoading } = useQuery(
    CORRESPONDENCE_QUESTIONNAIRE_OPTIONS,
    { skip: action !== 'request', fetchPolicy: 'cache-and-network' }
  );
  const [requestInformation] = useMutation(REQUEST_CORRESPONDENCE_INFORMATION);
  const [forward] = useMutation(FORWARD_CORRESPONDENCE_THREAD);
  const [close] = useMutation(CLOSE_CORRESPONDENCE_THREAD);
  const [reopen] = useMutation(REOPEN_CORRESPONDENCE_THREAD);
  const [changeCategory] = useMutation(CHANGE_CORRESPONDENCE_THREAD_CATEGORY);

  const targets = targetsData?.correspondenceForwardTargets ?? [];
  const answeredIds = conversation.questionnaireAnswers.map(answer => answer.questionnaireId);
  const currentId = thread.issueCategory?._id;
  // The conversation has one thread for each category.
  const otherIds = conversation.threads
    .filter(item => item._id !== threadId)
    .map(item => item.issueCategory?._id);
  const isLastActive = !conversation.threads.some(
    item => item._id !== threadId && item.status === ConversationStatus.ACTIVE
  );

  const open = (name: ActionName) => {
    form.resetFields();
    form.setFieldsValue({ issueCategoryId: currentId });
    setAction(name);
    setIsOpen(true);
  };

  const handleOk = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    setSaving(true);
    try {
      if (action === 'forward') {
        const inboxId = values.inboxId as string;
        await forward({ variables: { threadId, inboxId, note: values.note, version } });
        message.success(`Forwarded to ${targets.find(item => item._id === inboxId)?.name}`, 3);
        onMoved(inboxId);
        return;
      }
      if (action === 'request') {
        const inboxId = values.inboxId as string;
        const questionnaireIds = values.questionnaireIds as string[];
        await requestInformation({
          variables: { threadId, questionnaireIds, inboxId, note: values.note, version },
        });
        message.success(`Sent to ${targets.find(item => item._id === inboxId)?.name}`, 3);
        setIsOpen(false);
        onMoved(inboxId);
        return;
      }
      if (action === 'close') {
        await close({ variables: { threadId, note: values.note, version } });
        message.success(isLastActive ? 'Conversation closed' : 'Closed', 2);
      } else if (action === 'reopen') {
        await reopen({ variables: { threadId, note: values.note, version } });
        message.success('Reopened', 2);
      } else {
        const issueCategoryId = values.issueCategoryId as string;
        await changeCategory({ variables: { threadId, issueCategoryId, version } });
        message.success('Issue category changed', 2);
      }
      setIsOpen(false);
      onChanged();
    } catch (error) {
      message.error((error as Error).message, 5);
      setIsOpen(false);
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Space size={8}>
        <Button icon={<TagsOutlined />} onClick={() => open('category')}>
          Change Category
        </Button>
        {isActive ? (
          <>
            {thread.informationRequest ? null : (
              <Button icon={<FormOutlined />} onClick={() => open('request')}>
                Request Information
              </Button>
            )}
            <Button icon={<ForwardOutlined />} onClick={() => open('forward')}>
              Forward
            </Button>
            <Button icon={<CheckCircleOutlined />} onClick={() => open('close')}>
              Close
            </Button>
          </>
        ) : null}
        {!isActive && conversation.status === ConversationStatus.ACTIVE ? (
          <Button icon={<RedoOutlined />} onClick={() => open('reopen')}>
            Reopen
          </Button>
        ) : null}
      </Space>
      <Modal
        title={action ? `${TITLES[action]}: ${thread.issueCategory?.name}` : ''}
        open={isOpen}
        okText={action ? OK_TEXTS[action] : 'Save'}
        confirmLoading={saving}
        onOk={handleOk}
        onCancel={() => setIsOpen(false)}
        forceRender
      >
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          {action === 'request' ? (
            <Form.Item
              name="questionnaireIds"
              label="Questionnaires to fill in with the person"
              rules={[{ required: true, message: 'Please pick a questionnaire.' }]}
            >
              <Select
                mode="multiple"
                optionFilterProp="label"
                loading={optionsLoading}
                notFoundContent="There are no questionnaires with active questions."
                options={(optionsData?.correspondenceQuestionnaireOptions ?? []).map(item => ({
                  value: item._id,
                  label: item.name,
                }))}
                optionRender={option => (
                  <>
                    <div>{option.label}</div>
                    {answeredIds.includes(option.value as string) ? (
                      <div className="correspondence-past-meta">
                        Already answered in this conversation
                      </div>
                    ) : null}
                  </>
                )}
              />
            </Form.Item>
          ) : null}
          {action === 'forward' || action === 'request' ? (
            <Form.Item
              name="inboxId"
              label={action === 'request' ? 'Send to' : 'Forward to'}
              extra={
                action === 'request'
                  ? 'This issue category moves to that inbox, and comes back here when the questionnaires are filled in.'
                  : 'This issue category moves to that inbox, with its whole timeline. Any others stay where they are.'
              }
              rules={[{ required: true, message: 'Please pick an inbox.' }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                loading={targetsLoading}
                notFoundContent="There is no other active inbox."
                options={targets.map(target => ({
                  value: target._id,
                  label: target.name,
                  title: target.description ?? '',
                }))}
                optionRender={option => (
                  <>
                    <div>{option.label}</div>
                    <div className="correspondence-past-meta">{option.data.title}</div>
                  </>
                )}
              />
            </Form.Item>
          ) : null}
          {action === 'close' ? (
            <p>
              {isLastActive
                ? 'This also closes the conversation, as nothing else in it is active. It leaves the inbox, and can still be found under Conversations. Anything further will need a new conversation.'
                : 'Nothing more can be added to it unless it is reopened. The conversation stays active, but leaves the inbox if nothing else in it is active there.'}
            </p>
          ) : null}
          {action === 'close' && thread.informationRequest ? (
            <p>The information that {thread.informationRequest.inboxName} asked for is still missing. Closing this drops the request.</p>
          ) : null}
          {action !== 'category' ? (
            <Form.Item name="note" label="Note (optional)">
              <Input.TextArea dir="auto" rows={3} maxLength={MAX_CONVERSATION_NOTE_LENGTH} />
            </Form.Item>
          ) : null}
          {action === 'category' ? (
            <Form.Item
              name="issueCategoryId"
              label="What this is about"
              extra="Categories that the conversation already has are not listed."
              rules={[{ required: true, message: 'Please pick an issue category.' }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={(categoriesData?.correspondenceIssueCategories ?? [])
                  // An inactive category can stay, but not be picked.
                  .filter(category => category.isActive || category._id === currentId)
                  .filter(category => !otherIds.includes(category._id))
                  .map(category => ({ value: category._id, label: category.name }))}
              />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};

export default ThreadActions;
