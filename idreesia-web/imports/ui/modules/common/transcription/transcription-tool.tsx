import React, { useRef, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { AudioOutlined, CopyOutlined, TranslationOutlined } from '@ant-design/icons';
import { Button, Drawer, Space, Tabs, Tooltip } from 'antd';
import { message, modal } from '/imports/ui/antd-feedback';

import {
  TranslationLanguageNames,
  type TranslationLanguage,
} from 'meteor/idreesia-common/constants/translation';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { MarkdownEditor, type MarkdownEditorHandle } from '/imports/ui/modules/helpers/controls';

import copyMarkdown from './copy-markdown';
import { DictationControls, DictationPartial } from './dictation-controls';
import { moduleTranslations } from './translations';
import useDictation from './use-dictation';

const LANGUAGES: TranslationLanguage[] = ['ur', 'en'];
const otherLanguage = (language: TranslationLanguage) => (language === 'ur' ? 'en' : 'ur');

/** The text of one tab, as Markdown, and its dictation. */
const useTranscription = () => {
  const [text, setText] = useState('');
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const dictation = useDictation({
    onPhrase: phrase => editorRef.current?.insertText(phrase),
    onError: problem => message.error(problem, 8),
  });
  return { text, setText, editorRef, dictation };
};

/** Both texts as Markdown. One without text is empty. */
export interface TranscribedTexts {
  urdu: string;
  english: string;
}

/**
 * Gets both texts, and decides which to use and how. Returns null, or to refuse them, what to tell
 * the user. The tool then stays open with the texts.
 */
export type SaveTranscription = (texts: TranscribedTexts) => string | null;

interface Props {
  moduleName: string;
  disabled?: boolean;
  /** For filling a form. Save then takes the place of Copy Text, and empties the tool. */
  onSave?: SaveTranscription;
}

/**
 * Turns speech into text to format, in Urdu or English, and translates between the two. The
 * layout shows its button on every page of the module, for copying the text to anywhere. The
 * texts then stay when going to another page. Forms can have one of their own (see
 * TranscribeInto). Nothing is stored.
 */
const TranscriptionTool = ({ moduleName, disabled = false, onSave }: Props) => {
  const { mutation, permission } = moduleTranslations[moduleName];
  const { user } = useLoggedInUser();
  // The server enforces it. This only decides what to offer.
  const mayTranslate = !!user && (!!user.isSuperAdmin || !!user.permissions?.includes(permission));
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<TranslationLanguage>('ur');
  const [translating, setTranslating] = useState(false);
  const texts = { ur: useTranscription(), en: useTranscription() };
  // What translating put in each tab. Replacing that loses nothing the user wrote.
  const translations = useRef({ ur: '', en: '' });
  const [translateText] = useMutation(mutation);

  const { text, setText, dictation } = texts[language];
  const target = otherLanguage(language);
  const isReady = dictation.status === 'idle' && !translating;
  const hasText = !!text.trim();
  // The other tab may still be writing its last words, which would end up in the translation, or
  // be missing from what is saved.
  const isAllReady = isReady && texts[target].dictation.status === 'idle';

  const handleTabChange = (key: string) => {
    // Not left listening out of sight. The last words are still added.
    dictation.stop();
    setLanguage(key as TranslationLanguage);
  };

  const handleClose = () => {
    dictation.stop();
    setOpen(false);
  };

  const handleCopy = async () => {
    try {
      await copyMarkdown(text);
      message.success('Text copied', 2);
    } catch {
      message.error('The text could not be copied. Select it and copy it yourself.', 5);
    }
  };

  const handleSave = () => {
    const problem = onSave?.({ urdu: texts.ur.text.trim(), english: texts.en.text.trim() });
    if (problem) {
      message.error(problem, 5);
      return;
    }
    LANGUAGES.forEach(key => texts[key].setText(''));
    translations.current = { ur: '', en: '' };
    setOpen(false);
  };

  const handleClear = () => {
    setText('');
    translations.current = { ur: '', en: '' };
  };

  const translate = async () => {
    setTranslating(true);
    try {
      const { data } = await translateText({ variables: { text, targetLanguage: target } });
      const translation = data?.translation;
      if (!translation) throw new Error('The text could not be translated. Try again.');
      translations.current[target] = translation;
      texts[target].setText(translation);
      setLanguage(target);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
    setTranslating(false);
  };

  const handleTranslate = () => {
    const current = texts[target].text;
    if (!current.trim() || current === translations.current[target]) {
      translate();
      return;
    }
    const name = TranslationLanguageNames[target];
    modal.confirm({
      title: `Replace the ${name} text?`,
      content: `The translation will replace what is in the ${name} tab.`,
      okText: 'Replace',
      onOk: () => {
        translate();
      },
    });
  };

  return (
    <>
      {onSave ? (
        <Button icon={<AudioOutlined />} disabled={disabled} onClick={() => setOpen(true)}>
          Transcribe
        </Button>
      ) : (
        <Tooltip title="Transcribe">
          <Button
            aria-label="Transcribe"
            icon={<AudioOutlined />}
            disabled={disabled}
            onClick={() => setOpen(true)}
          />
        </Tooltip>
      )}
      <Drawer
        title="Transcribe"
        size={840}
        classNames={{ body: 'transcription' }}
        open={open}
        onClose={handleClose}
        footer={
          <div className="transcription-actions">
            <Space>
              <Button disabled={!isReady || !text} onClick={handleClear}>
                Clear
              </Button>
              {mayTranslate ? (
                <Button
                  icon={<TranslationOutlined />}
                  disabled={!isAllReady || !hasText}
                  loading={translating}
                  onClick={handleTranslate}
                >
                  Translate to {TranslationLanguageNames[target]}
                </Button>
              ) : null}
              {onSave ? (
                <Button
                  type="primary"
                  disabled={!isAllReady || !(hasText || texts[target].text.trim())}
                  onClick={handleSave}
                >
                  Save
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<CopyOutlined />}
                  disabled={!isReady || !hasText}
                  onClick={handleCopy}
                >
                  Copy Text
                </Button>
              )}
            </Space>
          </div>
        }
      >
        <Tabs
          activeKey={language}
          onChange={handleTabChange}
          items={LANGUAGES.map(key => ({
            key,
            label: TranslationLanguageNames[key],
            disabled: translating && key !== language,
          }))}
        />
        {/* Both stay, as the last words of a tab can arrive after going to the other. */}
        {LANGUAGES.map(key => (
          <div
            key={key}
            className="transcription-tab"
            style={key === language ? undefined : { display: 'none' }}
          >
            <DictationControls
              dictation={texts[key].dictation}
              language={key}
              disabled={translating}
            />
            <div className="transcription-text">
              <MarkdownEditor
                handleRef={texts[key].editorRef}
                value={texts[key].text}
                onChange={texts[key].setText}
                rtl={key === 'ur'}
                fill
              />
            </div>
            <DictationPartial text={texts[key].dictation.partial} />
          </div>
        ))}
      </Drawer>
    </>
  );
};

export default TranscriptionTool;
