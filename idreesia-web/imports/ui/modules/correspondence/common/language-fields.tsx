import React from 'react';
import { Form, Tabs } from 'antd';
import { TranscribeInto } from '/imports/ui/modules/common/transcription';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { MarkdownEditor } from '/imports/ui/modules/helpers/controls';

import { LANGUAGES, tabToShow, type Language, type LanguageTexts } from './language-texts';

interface Props {
  tab: Language;
  onTabChange: (tab: Language) => void;
  /** What to say when neither has a text. Left out if that is fine. */
  missingMessage?: string;
  disabled?: boolean;
  /** What is written. Another one gets a Transcribe tool of its own. */
  transcribeKey?: string;
}

interface TextFieldsProps extends Props {
  initialTexts?: LanguageTexts;
  readOnly?: boolean;
  minHeight: number;
  editorClassName?: string;
  placeholder?: string;
  onTranscribed?: () => void;
}

interface LanguageFieldsProps extends TextFieldsProps {
  /** The form's field for each language. */
  names: Record<Language, string>;
  /** What is written, such as "note". */
  subject: string;
}

/**
 * A text in Urdu and in English, each in a tab, and the button to dictate them, which starts from
 * what is there and replaces it.
 * They are two fields of the form it is in.
 */
const LanguageFields = ({
  names,
  subject,
  tab,
  onTabChange,
  initialTexts,
  missingMessage,
  disabled,
  readOnly = false,
  minHeight,
  editorClassName,
  placeholder,
  transcribeKey,
  onTranscribed,
}: LanguageFieldsProps) => {
  const form = Form.useFormInstance();

  const handleTranscribed = (transcribed: Record<Language, string>) => {
    form.setFieldsValue({
      [names.urdu]: transcribed.urdu,
      [names.english]: transcribed.english,
    });
    onTabChange(tabToShow(transcribed, tab));
    onTranscribed?.();
  };

  const checkMissing = async () => {
    const values = [names.urdu, names.english].map(name => form.getFieldValue(name));
    if (!values.some(value => value?.trim())) throw new Error(missingMessage);
  };

  return (
    <>
      {readOnly ? null : (
        <TranscribeInto
          key={transcribeKey}
          moduleName={ModuleNames.correspondence}
          subject={subject}
          disabled={disabled}
          getCurrent={() => ({
            texts: {
              urdu: form.getFieldValue(names.urdu) ?? '',
              english: form.getFieldValue(names.english) ?? '',
            },
            language: tab === 'urdu' ? 'ur' : 'en',
          })}
          onSave={handleTranscribed}
        />
      )}
      <Tabs
        activeKey={tab}
        onChange={key => onTabChange(key as Language)}
        items={LANGUAGES.map(({ value: language, label }) => {
          // One of them is enough, so only the first one checks.
          const checks = !!missingMessage && language === 'urdu';
          return {
            key: language,
            label,
            // Both are saved, also without opening their tab.
            forceRender: true,
            children: (
              <Form.Item
                name={names[language]}
                noStyle
                initialValue={initialTexts?.[language] ?? ''}
                dependencies={checks ? [names.english] : undefined}
                rules={checks ? [{ validator: checkMissing }] : undefined}
              >
                <MarkdownEditor
                  className={editorClassName}
                  readOnly={readOnly}
                  placeholder={placeholder}
                  minHeight={minHeight}
                  rtl={language === 'urdu'}
                />
              </Form.Item>
            ),
          };
        })}
      />
    </>
  );
};

/** A response, as Markdown: the fields urduText and englishText. */
export const ResponseFields = ({
  placeholder = 'What to tell the person',
  ...props
}: TextFieldsProps) => (
  <LanguageFields
    {...props}
    names={{ urdu: 'urduText', english: 'englishText' }}
    subject="response"
    placeholder={placeholder}
  />
);

interface MessageFieldsProps extends TextFieldsProps {
  /** What the message is, such as "letter". */
  subject?: string;
}

/** What a caller or a letter said, as Markdown: the fields urduText and englishText. */
export const MessageFields = ({ subject = 'message', ...props }: MessageFieldsProps) => (
  <LanguageFields
    placeholder="What the person said"
    {...props}
    names={{ urdu: 'urduText', english: 'englishText' }}
    subject={subject}
  />
);

interface NoteFieldsProps extends TextFieldsProps {
  /** What the note is, such as "reason". */
  subject?: string;
}

/** A note, as Markdown: the fields urduNote and englishNote. */
export const NoteFields = ({ subject = 'note', ...props }: NoteFieldsProps) => (
  <LanguageFields
    {...props}
    names={{ urdu: 'urduNote', english: 'englishNote' }}
    subject={subject}
  />
);
