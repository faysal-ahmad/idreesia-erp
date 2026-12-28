import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { FormOutlined, RollbackOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Modal, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { MAX_CONVERSATION_NOTE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';

import { DECLINE_CORRESPONDENCE_INFORMATION_REQUEST } from './gql';
import type { Thread } from './thread-actions';

interface Props {
  threadId: string;
  request: NonNullable<Thread['informationRequest']>;
  canManage: boolean;
  onFill: () => void;
  /** Called after it was sent back. */
  onMoved: (toInboxId: string) => void;
  /** Called when that was refused. */
  onChanged: () => void;
}

/** What another inbox asked to get from the person, and what to do about it. */
const InformationRequest = ({
  threadId,
  request,
  canManage,
  onFill,
  onMoved,
  onChanged,
}: Props) => {
  const [form] = Form.useForm<{ note: string }>();
  const [isOpen, setIsOpen] = useState(false);
  const [decline, { loading }] = useMutation(DECLINE_CORRESPONDENCE_INFORMATION_REQUEST);

  const handleOk = async () => {
    let values: { note: string };
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await decline({ variables: { threadId, requestId: request._id, note: values.note } });
      message.success(`Sent back to ${request.inboxName}`, 3);
      setIsOpen(false);
      onMoved(request.inboxId);
    } catch (error) {
      // The reason stays, to try again or copy it.
      message.error((error as Error).message, 5);
      onChanged();
    }
  };

  return (
    <>
      <Alert
        type="warning"
        showIcon
        banner
        title={`${request.inboxName} asked for: ${request.questionnaires
          .map(questionnaire => questionnaire.name)
          .join(', ')}`}
        action={
          canManage ? (
            <Space size={8}>
              <Button type="primary" icon={<FormOutlined />} onClick={onFill}>
                Fill Questionnaires
              </Button>
              <Button icon={<RollbackOutlined />} onClick={() => setIsOpen(true)}>
                Send Back
              </Button>
            </Space>
          ) : null
        }
      />
      <Modal
        title={`Send Back to ${request.inboxName}`}
        open={isOpen}
        okText="Send Back"
        confirmLoading={loading}
        onOk={handleOk}
        onCancel={() => setIsOpen(false)}
        forceRender
      >
        <p>This sends it back without the information that was asked for.</p>
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="note"
            label="Reason"
            rules={[{ required: true, whitespace: true, message: 'Please enter the reason.' }]}
          >
            <Input.TextArea
              dir="auto"
              rows={3}
              placeholder="Such as: the person can't be reached"
              maxLength={MAX_CONVERSATION_NOTE_LENGTH}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default InformationRequest;
