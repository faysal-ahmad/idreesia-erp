import React, { Suspense } from 'react';

import type { TranscriptionTarget } from './transcription-tool';

// The tool is large, so it is only downloaded when a page offers it.
const TranscriptionTool = React.lazy(() => import('./transcription-tool'));

interface Props extends TranscriptionTarget {
  moduleName: string;
  /** What is transcribed, such as "letter". */
  subject: string;
  disabled?: boolean;
}

/** Opens the Transcribe tool with the texts of a form, as Markdown, to change them. Goes above its boxes. */
const TranscribeInto = ({ moduleName, subject, disabled, getCurrent, onSave }: Props) => (
  <div className="dictation">
    <Suspense fallback={null}>
      <TranscriptionTool moduleName={moduleName} disabled={disabled} form={{ getCurrent, onSave }} />
    </Suspense>
    <span className="dictation-hint">Or type the {subject}</span>
  </div>
);

export default TranscribeInto;
