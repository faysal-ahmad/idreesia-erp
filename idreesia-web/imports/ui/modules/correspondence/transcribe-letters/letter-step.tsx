import React, { useLayoutEffect, useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { useMutation } from '@apollo/client/react';
import { AudioOutlined, PauseOutlined } from '@ant-design/icons';
import { Button, Input, Segmented } from 'antd';
import type { TextAreaRef } from 'antd/es/input/TextArea';
import { message } from '/imports/ui/antd-feedback';

import { MAX_CONVERSATION_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';
import { escapeMarkdown } from 'meteor/idreesia-common/utilities/correspondence-questions';

import { scriptClass } from '../conversations/display';
import { CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER } from './gql';
import useDictation, { type DictationLanguage } from './use-dictation';

interface Props {
  customerId: string;
  onCreated: (conversationId: string) => void;
}

/** What the letter says: dictated, typed, or both. */
const LetterStep = ({ customerId, onCreated }: Props) => {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<DictationLanguage>('ur');
  const [saving, setSaving] = useState(false);
  const isSaved = useRef(false);
  const inputRef = useRef<TextAreaRef>(null);
  // Also here, as phrases arrive at any time and saving needs the last one.
  const textRef = useRef('');
  // Where the next phrase goes: where the cursor was last.
  const cursorRef = useRef(0);
  const movesCursor = useRef(false);
  const [createConversation] = useMutation(CREATE_CORRESPONDENCE_CONVERSATION_FROM_LETTER);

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

  const handleSubmit = async () => {
    setSaving(true);
    await stop();
    const letter = escapeMarkdown(textRef.current.trim());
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
      const { data } = await createConversation({ variables: { customerId, text: letter } });
      const conversationId = data?.createCorrespondenceConversationFromLetter?._id;
      if (!conversationId) throw new Error('The conversation could not be created.');
      isSaved.current = true;
      onCreated(conversationId);
    } catch (error) {
      message.error((error as Error).message, 5);
      setSaving(false);
    }
  };

  const isIdle = status === 'idle';

  return (
    <>
      <Prompt
        when={!!text.trim() || !isIdle}
        message={() =>
          isSaved.current || 'The conversation has not been created. Leave without creating it?'
        }
      />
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
      <div className="correspondence-step-actions">
        <Button
          type="primary"
          disabled={!text.trim() && !partial.trim()}
          loading={saving}
          onClick={handleSubmit}
        >
          Create Conversation
        </Button>
      </div>
    </>
  );
};

export default LetterStep;
