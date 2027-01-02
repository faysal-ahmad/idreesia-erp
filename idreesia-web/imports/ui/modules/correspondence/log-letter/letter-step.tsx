import React, { useEffect, useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Form, Select, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { MAX_CONVERSATION_CATEGORIES } from 'meteor/idreesia-common/constants/correspondence';

import type { ActiveConversation } from '../common/conversation-step';
import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import { MessageFields, NoteFields } from '../common/language-fields';
import { hasText, type Language } from '../common/language-texts';
import { issueCategoryNames } from '../conversations/display';
import {
  ADD_CORRESPONDENCE_LETTER_NOTE,
  CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER,
} from './gql';

interface FormValues {
  /** For a new conversation. */
  urduText?: string;
  englishText?: string;
  /** For a note. */
  urduNote?: string;
  englishNote?: string;
}

interface Props {
  personId: string;
  /** Add the letter to this one as a note, instead of starting a conversation. */
  noteOn: ActiveConversation | null;
  onBack?: () => void;
  onSaved: (conversationId: string) => void;
}

/** What the letter says (transcribed, typed, or both), as Markdown in Urdu, English or both, and what it is about. */
const LetterStep = ({ personId, noteOn, onBack, onSaved }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const urdu = Form.useWatch(noteOn ? 'urduNote' : 'urduText', form);
  const english = Form.useWatch(noteOn ? 'englishNote' : 'englishText', form);
  const isEmpty = !hasText({ urdu, english });
  const [tab, setTab] = useState<Language>('urdu');
  const [saving, setSaving] = useState(false);
  const [issueCategoryIds, setIssueCategoryIds] = useState<string[]>([]);
  const isSaved = useRef(false);
  const isOpen = useRef(true);
  const [createConversation] = useMutation(CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER);
  const [addNote] = useMutation(ADD_CORRESPONDENCE_LETTER_NOTE);
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  const categoryOptions = (categoriesData?.correspondenceIssueCategories ?? [])
    .filter(category => category.isActive)
    .map(category => ({ value: category._id, label: category.name }));

  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  /** Returns the conversation the letter is in. */
  const save = async () => {
    if (noteOn) {
      await addNote({
        variables: { conversationId: noteOn._id, urduNote: urdu, englishNote: english },
      });
      return noteOn._id;
    }
    const { data } = await createConversation({
      variables: { personId, issueCategoryIds, urduText: urdu, englishText: english },
    });
    const conversationId = data?.createCorrespondenceConversationFromLetter?._id;
    if (!conversationId) throw new Error('The conversation could not be created.');
    return conversationId;
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const conversationId = await save();
      isSaved.current = true;
      message.success(noteOn ? 'Note added' : 'Conversation created', 2);
      // Not if the user went elsewhere in the meantime.
      if (isOpen.current) onSaved(conversationId);
    } catch (error) {
      message.error((error as Error).message, 5);
      setSaving(false);
    }
  };

  const LetterFields = noteOn ? NoteFields : MessageFields;

  return (
    <>
      <Prompt
        when={!isEmpty}
        message={() =>
          isSaved.current || 'The letter has not been saved. Leave without saving it?'
        }
      />
      {noteOn ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title={`The letter will be added as a note to ${noteOn.conversationNumber} (${issueCategoryNames(noteOn)}).`}
        />
      ) : null}
      <Form form={form} layout="vertical" style={{ width: '100%', marginBottom: 16 }}>
        <LetterFields
          tab={tab}
          onTabChange={setTab}
          subject="letter"
          disabled={saving}
          minHeight={240}
          editorClassName="correspondence-dialog-editor"
          placeholder="What the letter says"
        />
      </Form>
      {noteOn ? null : (
        <Form layout="vertical" className="correspondence-letter-details">
          <Form.Item label="Issue Categories (optional)">
            <Select
              aria-label="Issue Categories"
              mode="multiple"
              allowClear
              optionFilterProp="label"
              placeholder="No issue category"
              disabled={saving}
              maxCount={MAX_CONVERSATION_CATEGORIES}
              value={issueCategoryIds}
              onChange={setIssueCategoryIds}
              options={categoryOptions}
            />
          </Form.Item>
        </Form>
      )}
      <div className="correspondence-step-actions">
        <Space>
          {onBack ? (
            <Button disabled={saving} onClick={onBack}>
              Back
            </Button>
          ) : null}
          <Button
            type="primary"
            disabled={isEmpty}
            loading={saving}
            onClick={handleSubmit}
          >
            {noteOn ? 'Add Note' : 'Create Conversation'}
          </Button>
        </Space>
      </div>
    </>
  );
};

export default LetterStep;
