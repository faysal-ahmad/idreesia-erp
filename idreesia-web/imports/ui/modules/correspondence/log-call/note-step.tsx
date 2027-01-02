import React, { useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation } from '@apollo/client/react';
import { Alert, Button, Form, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { ActiveConversation } from '../common/conversation-step';
import { NoteFields } from '../common/language-fields';
import { hasText, noteTexts, type Language } from '../common/language-texts';
import { issueCategoryNames } from '../conversations/display';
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
  const [form] = Form.useForm<{ urduNote?: string; englishNote?: string }>();
  const urduNote = Form.useWatch('urduNote', form);
  const englishNote = Form.useWatch('englishNote', form);
  const isEmpty = !hasText(noteTexts({ urduNote, englishNote }));
  const [tab, setTab] = useState<Language>('urdu');
  const isSaved = useRef(false);
  const [addNote, { loading }] = useMutation(ADD_CORRESPONDENCE_CALL_NOTE);

  const handleSubmit = async () => {
    try {
      await addNote({
        variables: { conversationId: conversation._id, personReportingId, urduNote, englishNote },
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
        when={!isEmpty}
        message={() => isSaved.current || 'The note has not been added. Leave without adding it?'}
      />
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        title={`This will be added as a note to ${conversation.conversationNumber} (${issueCategoryNames(conversation)}).`}
      />
      <Form form={form} layout="vertical" style={{ width: '100%' }}>
        <NoteFields
          tab={tab}
          onTabChange={setTab}
          disabled={loading}
          minHeight={140}
          placeholder="What the person said"
        />
      </Form>
      <div className="correspondence-step-actions" style={{ marginTop: 16 }}>
        <Space>
          <Button disabled={loading} onClick={onBack}>
            Back
          </Button>
          <Button type="primary" disabled={isEmpty} loading={loading} onClick={handleSubmit}>
            Add Note
          </Button>
        </Space>
      </div>
    </>
  );
};

export default NoteStep;
