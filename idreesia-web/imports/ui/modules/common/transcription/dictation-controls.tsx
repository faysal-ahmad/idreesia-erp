import React from 'react';
import { AudioOutlined, PauseOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import type useDictation from './use-dictation';
import type { DictationLanguage } from './use-dictation';

const URDU_LETTER = /[\u0600-\u06FF]/;

interface Props {
  dictation: ReturnType<typeof useDictation>;
  language: DictationLanguage;
  disabled?: boolean;
}

/** Starts and stops dictating. Goes above the text. */
export const DictationControls = ({ dictation, language, disabled = false }: Props) => {
  const { status, downloadPercent, start, stop } = dictation;
  const isIdle = status === 'idle';
  const hints = {
    idle: 'Or type the text.',
    starting:
      downloadPercent === null || downloadPercent === 100
        ? "Getting dictation ready. Please wait, don't speak yet."
        : `Downloading dictation, only needed the first time: ${downloadPercent}%. Please wait, don't speak yet.`,
    listening: 'Listening. Read the text aloud.',
    stopping: 'Writing the last words.',
  };

  return (
    <div className="dictation">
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
      {status === 'starting' ? <Button onClick={() => stop()}>Cancel</Button> : null}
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
