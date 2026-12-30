import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { AudioOutlined, PauseOutlined, UploadOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Segmented, Select, Space, Upload } from 'antd';
import type { TextAreaRef } from 'antd/es/input/TextArea';
import { message } from '/imports/ui/antd-feedback';

import {
  MAX_CONVERSATION_CATEGORIES,
  MAX_CONVERSATION_MESSAGE_LENGTH,
} from 'meteor/idreesia-common/constants/correspondence';
import { escapeMarkdown } from 'meteor/idreesia-common/utilities/correspondence-questions';

import type { ActiveConversation } from '../common/conversation-step';
import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import { issueCategoryNames, scriptClass } from '../conversations/display';
import { FILE_ACCEPT, fileProblem, useFileUpload } from '../files';
import {
  ADD_CORRESPONDENCE_LETTER_NOTE,
  CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER,
} from './gql';
import useDictation, { type DictationLanguage } from './use-dictation';

interface Props {
  personId: string;
  /** Add the letter to this one as a note, instead of starting a conversation. */
  noteOn: ActiveConversation | null;
  onBack?: () => void;
  onSaved: (conversationId: string) => void;
}

interface PickedFile {
  uid: string;
  file: File;
}

/** What the letter says (dictated, typed, or both), what it is about, and its scan. */
const LetterStep = ({ personId, noteOn, onBack, onSaved }: Props) => {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<DictationLanguage>('ur');
  const [saving, setSaving] = useState(false);
  const [issueCategoryIds, setIssueCategoryIds] = useState<string[]>([]);
  const [files, setFiles] = useState<PickedFile[]>([]);
  // The files are added once there is a conversation to add them to.
  const stage = useRef<'editing' | 'adding-files' | 'done'>('editing');
  const isOpen = useRef(true);
  const inputRef = useRef<TextAreaRef>(null);
  // Also here, as phrases arrive at any time and saving needs the last one.
  const textRef = useRef('');
  // Where the next phrase goes: where the cursor was last.
  const cursorRef = useRef(0);
  const movesCursor = useRef(false);
  const [createConversation] = useMutation(CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER);
  const [addNote] = useMutation(ADD_CORRESPONDENCE_LETTER_NOTE);
  const uploadFile = useFileUpload();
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

  const changeText = (next: string) => {
    textRef.current = next;
    setText(next);
  };

  const addPhrase = (phrase: string) => {
    const before = textRef.current.slice(0, cursorRef.current);
    const after = textRef.current.slice(cursorRef.current);
    const added = `${before && !/\s$/.test(before) ? ' ' : ''}${phrase}${
      after && !/^\s/.test(after) ? ' ' : ''
    }`;
    cursorRef.current = before.length + added.length;
    movesCursor.current = true;
    changeText(before + added + after);
  };

  // Changing the text from here would leave the cursor at the end.
  useLayoutEffect(() => {
    if (!movesCursor.current) return;
    movesCursor.current = false;
    const input = inputRef.current?.resizableTextArea?.textArea;
    if (input && document.activeElement === input) {
      input.setSelectionRange(cursorRef.current, cursorRef.current);
    }
  }, [text]);

  const { status, partial, start, stop } = useDictation({
    onPhrase: addPhrase,
    onError: problem => message.error(problem, 8),
  });

  /** One at a time, as each one changes the conversation. */
  const addFiles = async (conversationId: string) => {
    const failed: string[] = [];
    for (const { file } of files) {
      try {
        await uploadFile(conversationId, file);
      } catch {
        failed.push(file.name);
      }
    }
    if (failed.length) {
      message.error(`Could not add ${failed.join(', ')}. Add it again under Files.`, 10);
    }
  };

  /** Returns the conversation the letter is in. */
  const save = async (letter: string) => {
    if (noteOn) {
      await addNote({ variables: { conversationId: noteOn._id, text: letter } });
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
    await stop();
    const typed = textRef.current.trim();
    // A note is plain text.
    const letter = noteOn ? typed : escapeMarkdown(typed);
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
      stage.current = 'adding-files';
      message.success(noteOn ? 'Note added' : 'Conversation created', 2);
      await addFiles(conversationId);
      stage.current = 'done';
      // Not if the user went elsewhere in the meantime.
      if (isOpen.current) onSaved(conversationId);
    } catch (error) {
      message.error((error as Error).message, 5);
      setSaving(false);
    }
  };

  const isIdle = status === 'idle';

  return (
    <>
      <Prompt
        when={!!text.trim() || !!files.length || !isIdle}
        message={() => {
          if (stage.current === 'done') return true;
          return stage.current === 'adding-files'
            ? 'The files are still being added. Leave without waiting for them?'
            : 'The letter has not been saved. Leave without saving it?';
        }}
      />
      {noteOn ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title={`The letter will be added as a note to ${noteOn.conversationNumber} (${issueCategoryNames(noteOn)}).`}
        />
      ) : null}
      <div className="correspondence-dictation">
        <Segmented
          aria-label="Language of the letter"
          value={language}
          disabled={!isIdle || saving}
          onChange={value => setLanguage(value as DictationLanguage)}
          options={[
            { value: 'ur', label: 'Urdu' },
            { value: 'en', label: 'English' },
          ]}
        />
        {isIdle || status === 'starting' ? (
          <Button
            icon={<AudioOutlined />}
            loading={!isIdle}
            disabled={saving}
            onClick={() => start(language)}
          >
            Start Dictating
          </Button>
        ) : (
          <Button
            danger
            icon={<PauseOutlined />}
            loading={status === 'stopping'}
            disabled={saving}
            onClick={() => stop()}
          >
            Stop
          </Button>
        )}
        <span className="correspondence-meta">
          {status === 'listening' ? 'Listening. Read the letter aloud.' : 'Or type the letter.'}
        </span>
      </div>
      <Input.TextArea
        ref={inputRef}
        aria-label="Letter"
        dir="auto"
        // On the text itself: with the count, className goes on what is around it.
        classNames={{ textarea: scriptClass(text) }}
        value={text}
        disabled={saving}
        onChange={event => {
          cursorRef.current = event.target.selectionEnd;
          changeText(event.target.value);
        }}
        onSelect={event => {
          cursorRef.current = event.currentTarget.selectionEnd;
        }}
        placeholder="What the letter says"
        autoSize={{ minRows: 10, maxRows: 24 }}
        maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
        showCount
      />
      <div
        dir="auto"
        aria-live="polite"
        className={`correspondence-dictation-partial ${scriptClass(partial)}`}
      >
        {partial}
      </div>
      <Form layout="vertical" className="correspondence-letter-details">
        {noteOn ? null : (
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
        )}
        <Form.Item label="Files, such as a scan of the letter (optional)">
          <Upload
            multiple
            accept={FILE_ACCEPT}
            disabled={saving}
            fileList={files.map(({ uid, file }) => ({ uid, name: file.name }))}
            beforeUpload={file => {
              const problem = fileProblem(file);
              if (problem) message.error(problem, 5);
              else setFiles(current => [...current, { uid: file.uid, file }]);
              return false;
            }}
            onRemove={({ uid }) => {
              setFiles(current => current.filter(item => item.uid !== uid));
            }}
          >
            <Button icon={<UploadOutlined />} disabled={saving}>
              Add Files
            </Button>
          </Upload>
        </Form.Item>
      </Form>
      <div className="correspondence-step-actions">
        <Space>
          {onBack ? (
            <Button disabled={saving || !isIdle} onClick={onBack}>
              Back
            </Button>
          ) : null}
          <Button
            type="primary"
            disabled={!text.trim() && !partial.trim()}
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
