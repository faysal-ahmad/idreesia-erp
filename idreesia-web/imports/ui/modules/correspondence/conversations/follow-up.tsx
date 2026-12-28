import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { PhoneOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  ConversationStatus,
  MAX_CONVERSATION_MESSAGE_LENGTH,
} from 'meteor/idreesia-common/constants/correspondence';

import { scriptClass } from './display';
import { RECORD_CORRESPONDENCE_FOLLOW_UP } from './gql';
import type { Thread } from './thread-actions';

interface Props {
  thread: Thread;
  /** Called after it was recorded, or when it was refused. */
  onChanged: () => void;
}

/** For the front desk: the person called again about this, with or without a message. */
const FollowUp = ({ thread, onChanged }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [recordFollowUp, { loading }] = useMutation(RECORD_CORRESPONDENCE_FOLLOW_UP);
  const isClosed = thread.status === ConversationStatus.CLOSED;

  const handleOk = async () => {
    try {
      await recordFollowUp({ variables: { threadId: thread._id, text: text.trim() || null } });
      message.success('Follow-up recorded', 2);
      setText('');
      setIsOpen(false);
    } catch (error) {
      // What was typed stays, to try again or copy it.
      message.error((error as Error).message, 5);
    } finally {
      onChanged();
    }
  };

  return (
    <>
      <Button icon={<PhoneOutlined />} onClick={() => setIsOpen(true)}>
        Caller Followed Up
      </Button>
      <Modal
        title={`Caller Followed Up: ${thread.issueCategory?.name}`}
        open={isOpen}
        okText="Record Follow-up"
        confirmLoading={loading}
        onOk={handleOk}
        onCancel={() => setIsOpen(false)}
      >
        {isClosed ? <p>This is closed. It will be reopened in {thread.inboxName}.</p> : null}
        <Form layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            label="Message (optional)"
            extra="Leave it empty to record only that the person called again."
          >
            <Input.TextArea
              aria-label="Message"
              dir="auto"
              className={scriptClass(text)}
              rows={4}
              value={text}
              onChange={event => setText(event.target.value)}
              placeholder="What the person said"
              maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default FollowUp;
