import React, { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { Button, DatePicker, Input, Segmented, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MAX_CONVERSATION_NOTE_LENGTH,
  MessageDirection,
} from 'meteor/idreesia-common/constants/correspondence';

import { scriptClass } from './display';
import { ADD_CORRESPONDENCE_MESSAGE, ADD_CORRESPONDENCE_NOTE } from './gql';
import MessageFilesInput from './message-files-input';
import useMessageFiles from './use-message-files';

const NOTE = 'note';

const PLACEHOLDERS: Record<string, string> = {
  [MessageDirection.RECEIVED]: 'What the person wrote or said',
  [MessageDirection.SENT]: 'What was sent to the person',
  [NOTE]: 'A note for the team. The person does not see it.',
};

interface Props {
  conversationId: string;
  inboxId: string;
  /** Called after something was added, or when it was refused. */
  onChanged: () => void;
}

/** Records a received message, a sent message or a note. */
const Composer = ({ conversationId, inboxId, onChanged }: Props) => {
  const [kind, setKind] = useState<string>(MessageDirection.RECEIVED);
  const [text, setText] = useState('');
  const [messageDate, setMessageDate] = useState<Dayjs | null>(null);
  const [saving, setSaving] = useState(false);
  const messageFiles = useMessageFiles(inboxId);
  const [addMessage] = useMutation(ADD_CORRESPONDENCE_MESSAGE);
  const [addNote] = useMutation(ADD_CORRESPONDENCE_NOTE);
  const isNote = kind === NOTE;
  const hasContent = !!text.trim() || (!isNote && messageFiles.fileIds.length > 0);

  const handleAdd = async () => {
    setSaving(true);
    try {
      if (isNote) {
        await addNote({ variables: { conversationId, text } });
      } else {
        await addMessage({
          variables: {
            conversationId,
            message: {
              direction: kind,
              text,
              messageDate: messageDate ? String(messageDate.valueOf()) : null,
              fileIds: messageFiles.fileIds,
            },
          },
        });
        messageFiles.reset();
        setMessageDate(null);
      }
      setText('');
    } catch (error) {
      message.error((error as Error).message, 5);
    } finally {
      setSaving(false);
      onChanged();
    }
  };

  return (
    <div className="correspondence-composer">
      <Segmented
        value={kind}
        onChange={value => setKind(String(value))}
        options={[
          { value: MessageDirection.RECEIVED, label: 'Message Received' },
          { value: MessageDirection.SENT, label: 'Message Sent' },
          { value: NOTE, label: 'Note' },
        ]}
      />
      <Input.TextArea
        dir="auto"
        className={scriptClass(text)}
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder={PLACEHOLDERS[kind]}
        autoSize={{ minRows: 2, maxRows: 8 }}
        maxLength={isNote ? MAX_CONVERSATION_NOTE_LENGTH : MAX_CONVERSATION_MESSAGE_LENGTH}
      />
      <div className="correspondence-composer-actions">
        {isNote ? (
          <span />
        ) : (
          <Space size={8} wrap>
            <MessageFilesInput messageFiles={messageFiles} />
            <DatePicker
              showTime={{ format: 'h:mm A' }}
              format="DD MMM YYYY h:mm A"
              value={messageDate}
              onChange={value => setMessageDate(value)}
              placeholder={kind === MessageDirection.SENT ? 'Sent now' : 'Received now'}
              disabledDate={date => date.isAfter(dayjs(), 'day')}
            />
          </Space>
        )}
        <Button
          type="primary"
          loading={saving}
          disabled={!hasContent || (!isNote && messageFiles.uploading)}
          onClick={handleAdd}
        >
          {isNote ? 'Add Note' : 'Add Message'}
        </Button>
      </div>
    </div>
  );
};

export default Composer;
