import React, { useState } from 'react';
import { AudioOutlined, PauseOutlined } from '@ant-design/icons';
import { Button, Segmented } from 'antd';

import type useDictation from './use-dictation';
import type { DictationLanguage } from './use-dictation';

const URDU_LETTER = /[\u0600-\u06FF]/;

interface Props {
  dictation: ReturnType<typeof useDictation>;
  /** What is dictated, such as "letter". */
  subject: string;
  /** When it is chosen elsewhere. Otherwise it can be picked here. */
  language?: DictationLanguage;
  disabled?: boolean;
}

/** Picks the language, and starts and stops dictating. Goes above the text. */
export const DictationControls = ({
  dictation,
  subject,
  language: fixedLanguage,
  disabled = false,
}: Props) => {
  const { status, start, stop } = dictation;
  const [pickedLanguage, setPickedLanguage] = useState<DictationLanguage>('ur');
  const language = fixedLanguage ?? pickedLanguage;
  const isIdle = status === 'idle';
  const hints = {
    idle: `Or type the ${subject}.`,
    starting: 'Getting dictation ready. The first time takes longer.',
    listening: `Listening. Read the ${subject} aloud.`,
    stopping: 'Writing the last words.',
  };

  return (
    <div className="dictation">
      {fixedLanguage ? null : (
        <Segmented
          aria-label={`Language of the ${subject}`}
          value={language}
          disabled={!isIdle || disabled}
          onChange={value => setPickedLanguage(value as DictationLanguage)}
          options={[
            { value: 'ur', label: 'Urdu' },
            { value: 'en', label: 'English' },
          ]}
        />
      )}
      {isIdle || status === 'starting' ? (
        <Button
          icon={<AudioOutlined />}
          loading={!isIdle}
          disabled={disabled}
          onClick={() => start(language)}
        >
          Start Dictating
        </Button>
      ) : (
        <Button
          danger
          icon={<PauseOutlined />}
          loading={status === 'stopping'}
          disabled={disabled}
          onClick={() => stop()}
        >
          Stop
        </Button>
      )}
      <span className="dictation-hint">{hints[status]}</span>
    </div>
  );
};

/** The words being recognised. Goes below the text. */
export const DictationPartial = ({ text }: { text: string }) => (
  <div
    dir="auto"
    aria-live="polite"
    className={`dictation-partial ${URDU_LETTER.test(text) ? 'dictation-partial-urdu' : ''}`}
  >
    {text}
  </div>
);
