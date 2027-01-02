import React, { Suspense } from 'react';

import type { SaveTranscription } from './transcription-tool';

// The tool is large, so it is only downloaded when a page offers it.
const TranscriptionTool = React.lazy(() => import('./transcription-tool'));

interface Props {
  moduleName: string;
  /** What is transcribed, such as "letter". */
  subject: string;
  disabled?: boolean;
  /** Gets the Urdu and the English text as Markdown, to put into the boxes. */
  onSave: SaveTranscription;
}

/** Opens the Transcribe tool to fill the boxes of a form. Goes above them. */
const TranscribeInto = ({ moduleName, subject, disabled, onSave }: Props) => (
  <div className="dictation">
    <Suspense fallback={null}>
      <TranscriptionTool moduleName={moduleName} disabled={disabled} onSave={onSave} />
    </Suspense>
    <span className="dictation-hint">Or type the {subject}</span>
  </div>
);

export default TranscribeInto;
