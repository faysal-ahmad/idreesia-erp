import React, { useEffect, useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Form, Select, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { appendText, TranscribeInto } from '/imports/ui/modules/common/transcription';
import { MarkdownEditor } from '/imports/ui/modules/helpers/controls';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import {
  MAX_CONVERSATION_CATEGORIES,
  MAX_CONVERSATION_MESSAGE_LENGTH,
} from 'meteor/idreesia-common/constants/correspondence';

import type { ActiveConversation } from '../common/conversation-step';
import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import URDU_TEXT_MISSING from '../common/urdu-text-missing';
import { issueCategoryNames, startsInUrdu } from '../conversations/display';
import {
  ADD_CORRESPONDENCE_LETTER_NOTE,
  CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER,
} from './gql';

interface Props {
  personId: string;
  /** Add the letter to this one as a note, instead of starting a conversation. */
  noteOn: ActiveConversation | null;
  onBack?: () => void;
  onSaved: (conversationId: string) => void;
}

/** What the letter says (transcribed, typed, or both), as Markdown, and what it is about. */
const LetterStep = ({ personId, noteOn, onBack, onSaved }: Props) => {
  const [text, setText] = useState('');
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
  const save = async (letter: string) => {
    if (noteOn) {
      // The letter has one box, so it is kept in the language it starts in.
      const note = startsInUrdu(letter) ? { urduNote: letter } : { englishNote: letter };
      await addNote({ variables: { conversationId: noteOn._id, ...note } });
      return noteOn._id;
    }
    const { data } = await createConversation({
      variables: { personId, issueCategoryIds, text: letter },
    });
    const conversationId = data?.createCorrespondenceConversationFromLetter?._id;
    if (!conversationId) throw new Error('The conversation could not be created.');
    return conversationId;
  };

  const handleSubmit = async () => {
    setSaving(true);
    const letter = text.trim();
    let problem = '';
    if (!letter) problem = 'Please enter what the letter says.';
    else if (letter.length > MAX_CONVERSATION_MESSAGE_LENGTH)
      problem = `The letter is too long (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters).`;
    if (problem) {
      message.error(problem, 5);
      setSaving(false);
      return;
    }
    try {
      const conversationId = await save(letter);
      isSaved.current = true;
      message.success(noteOn ? 'Note added' : 'Conversation created', 2);
      // Not if the user went elsewhere in the meantime.
      if (isOpen.current) onSaved(conversationId);
    } catch (error) {
      message.error((error as Error).message, 5);
      setSaving(false);
    }
  };

  return (
    <>
      <Prompt
        when={!!text.trim()}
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
      <TranscribeInto
        moduleName={ModuleNames.correspondence}
        subject="letter"
        disabled={saving}
        onSave={({ urdu }) => {
          if (!urdu) return URDU_TEXT_MISSING;
          setText(current => appendText(current, urdu));
          return null;
        }}
      />
      <div style={{ marginBottom: 16 }}>
        <MarkdownEditor
          className="correspondence-dialog-editor"
          value={text}
          onChange={setText}
          placeholder="What the letter says"
          minHeight={240}
          // The one box is for either language.
          rtl={startsInUrdu(text)}
        />
      </div>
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
            disabled={!text.trim()}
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
