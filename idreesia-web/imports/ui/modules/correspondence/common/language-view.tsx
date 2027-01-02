import React from 'react';

import { noteTexts, responseTexts, type LanguageTexts } from './language-texts';
import MarkdownText from './markdown-text';

/** The Urdu text and then the English one, with a line between them if there are both. */
const LanguageView = ({ texts: { urdu, english } }: { texts: LanguageTexts }) => (
  <>
    {urdu ? <MarkdownText text={urdu} /> : null}
    {urdu && english ? <hr className="correspondence-language-line" /> : null}
    {english ? <MarkdownText text={english} /> : null}
  </>
);

export const ResponseView = ({ response }: { response: Parameters<typeof responseTexts>[0] }) => (
  <LanguageView texts={responseTexts(response)} />
);

export const MessageView = ({ message }: { message: Parameters<typeof responseTexts>[0] }) => (
  <LanguageView texts={responseTexts(message)} />
);

export const NoteView = ({ note }: { note: Parameters<typeof noteTexts>[0] }) => (
  <LanguageView texts={noteTexts(note)} />
);
