import React, { useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation } from '@apollo/client/react';
import { Alert, Button, Input, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { MAX_CONVERSATION_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';

import type { ActiveConversation } from '../common/conversation-step';
import { issueCategoryNames, scriptClass } from '../conversations/display';
import { ADD_CORRESPONDENCE_CALL_NOTE } from './gql';

interface Props {
  conversation: ActiveConversation;
  /** Who called. */
  personReportingId: string;
  onBack: () => void;
  onAdded: (conversationId: string) => void;
}

/** Adds the call as a note to an active conversation. */
const NoteStep = ({ conversation, personReportingId, onBack, onAdded }: Props) => {
  const [text, setText] = useState('');
  const isSaved = useRef(false);
  const [addNote, { loading }] = useMutation(ADD_CORRESPONDENCE_CALL_NOTE);

  const handleSubmit = async () => {
    try {
      await addNote({
        variables: { conversationId: conversation._id, personReportingId, text: text.trim() },
      });
      isSaved.current = true;
      onAdded(conversation._id);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <>
      <Prompt
        when={!!text.trim()}
        message={() => isSaved.current || 'The note has not been added. Leave without adding it?'}
      />
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        title={`This will be added as a note to ${conversation.conversationNumber} (${issueCategoryNames(conversation)}).`}
      />
      <Input.TextArea
        aria-label="Note"
        dir="auto"
        className={scriptClass(text)}
        value={text}
        disabled={loading}
        onChange={event => setText(event.target.value)}
        placeholder="What the person said"
        autoSize={{ minRows: 5, maxRows: 16 }}
        maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
      />
      <div className="correspondence-step-actions" style={{ marginTop: 16 }}>
        <Space>
          <Button disabled={loading} onClick={onBack}>
            Back
          </Button>
          <Button type="primary" disabled={!text.trim()} loading={loading} onClick={handleSubmit}>
            Add Note
          </Button>
        </Space>
      </div>
    </>
  );
};

export default NoteStep;
