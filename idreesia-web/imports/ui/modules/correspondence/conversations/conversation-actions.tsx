import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CheckCircleOutlined, ForwardOutlined, TagsOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  ConversationStatus,
  MAX_CONVERSATION_NOTE_LENGTH,
} from 'meteor/idreesia-common/constants/correspondence';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import {
  CLOSE_CORRESPONDENCE_CONVERSATION,
  CORRESPONDENCE_FORWARD_TARGETS,
  FORWARD_CORRESPONDENCE_CONVERSATION,
  SET_CORRESPONDENCE_ISSUE_CATEGORIES,
} from './gql';

interface Props {
  conversation: {
    _id: string;
    status: string;
    version: number;
    issueCategories: Array<{ _id: string; name: string }>;
  };
  /** Called after a change, or when one was refused. */
  onChanged: () => void;
  onForwarded: () => void;
}

interface FormValues {
  inboxId?: string;
  note?: string;
  issueCategoryIds?: string[];
}

type ActionName = 'forward' | 'close' | 'categories';

const TITLES: Record<ActionName, string> = {
  forward: 'Forward Conversation',
  close: 'Close Conversation',
  categories: 'Issue Categories',
};
const OK_TEXTS: Record<ActionName, string> = {
  forward: 'Forward',
  close: 'Close Conversation',
  categories: 'Save',
};

/** What can be done to a conversation: set its categories, forward it, close it. */
const ConversationActions = ({ conversation, onChanged, onForwarded }: Props) => {
  const conversationId = conversation._id;
  const { version } = conversation;
  const [form] = Form.useForm<FormValues>();
  const [action, setAction] = useState<ActionName | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: targetsData, loading: targetsLoading } = useQuery(CORRESPONDENCE_FORWARD_TARGETS, {
    variables: { conversationId },
    skip: action !== 'forward',
    fetchPolicy: 'cache-and-network',
  });
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    skip: action !== 'categories',
    fetchPolicy: 'cache-and-network',
  });
  const [forward] = useMutation(FORWARD_CORRESPONDENCE_CONVERSATION);
  const [close] = useMutation(CLOSE_CORRESPONDENCE_CONVERSATION);
  const [setCategories] = useMutation(SET_CORRESPONDENCE_ISSUE_CATEGORIES);

  const targets = targetsData?.correspondenceForwardTargets ?? [];
  const currentIds = conversation.issueCategories.map(category => category._id);

  const open = (name: ActionName) => {
    form.resetFields();
    form.setFieldsValue({ issueCategoryIds: currentIds });
    setAction(name);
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
        await forward({ variables: { conversationId, inboxId, note: values.note, version } });
        message.success(`Forwarded to ${targets.find(item => item._id === inboxId)?.name}`, 3);
        onForwarded();
        return;
      }
      if (action === 'close') {
        await close({ variables: { conversationId, note: values.note, version } });
        message.success('Conversation closed', 2);
      } else {
        await setCategories({
          variables: { conversationId, issueCategoryIds: values.issueCategoryIds ?? [], version },
        });
        message.success('Issue categories saved', 2);
      }
      setAction(null);
      onChanged();
    } catch (error) {
      message.error((error as Error).message, 5);
      setAction(null);
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Space size={8}>
        <Button icon={<TagsOutlined />} onClick={() => open('categories')}>
          Categories
        </Button>
        {conversation.status === ConversationStatus.ACTIVE ? (
          <>
            <Button icon={<ForwardOutlined />} onClick={() => open('forward')}>
              Forward
            </Button>
            <Button icon={<CheckCircleOutlined />} onClick={() => open('close')}>
              Close
            </Button>
          </>
        ) : null}
      </Space>
      <Modal
        title={action ? TITLES[action] : ''}
        open={action !== null}
        okText={action ? OK_TEXTS[action] : 'Save'}
        confirmLoading={saving}
        onOk={handleOk}
        onCancel={() => setAction(null)}
        forceRender
      >
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          {action === 'forward' ? (
            <Form.Item
              name="inboxId"
              label="Forward to"
              extra="The whole conversation moves to that inbox."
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
              Nothing more can be added once it is closed. Anything further about this will need a
              new conversation.
            </p>
          ) : null}
          {action === 'forward' || action === 'close' ? (
            <Form.Item name="note" label="Note (optional)">
              <Input.TextArea dir="auto" rows={3} maxLength={MAX_CONVERSATION_NOTE_LENGTH} />
            </Form.Item>
          ) : null}
          {action === 'categories' ? (
            <Form.Item
              name="issueCategoryIds"
              label="What the conversation is about"
              rules={[{ required: true, message: 'Please pick at least one issue category.' }]}
            >
              <Select
                mode="multiple"
                optionFilterProp="label"
                options={(categoriesData?.correspondenceIssueCategories ?? [])
                  // An inactive category can stay, but not be added.
                  .filter(category => category.isActive || currentIds.includes(category._id))
                  .map(category => ({ value: category._id, label: category.name }))}
              />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};

export default ConversationActions;
