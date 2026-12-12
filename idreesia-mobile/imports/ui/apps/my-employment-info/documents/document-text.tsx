import React, { useMemo, useState } from 'react';
import MarkdownIt from 'markdown-it';
import { Tabs } from 'antd-mobile';

// Raw HTML is escaped (html: false) and markdown-it refuses javascript: and
// similar links, so stored text can't inject markup. The same settings as the
// web's hr-employees/common/markdown/markdown-text.tsx.
const markdown = new MarkdownIt({ html: false, linkify: true, breaks: false });

type Language = 'en' | 'ur';

interface Props {
  englishContent?: string | null;
  urduContent?: string | null;
}

/**
 * A controlled document's text (Markdown), in English and, when there is one,
 * Urdu, with a switch between them. Used by My documents and by HR approvals.
 */
export const DocumentText = ({ englishContent, urduContent }: Props) => {
  const hasEnglish = !!englishContent?.trim();
  const hasUrdu = !!urduContent?.trim();
  const [language, setLanguage] = useState<Language>(hasEnglish ? 'en' : 'ur');
  const shown: Language = language === 'ur' && !hasUrdu ? 'en' : language;
  const text = shown === 'ur' ? urduContent : englishContent;
  const html = useMemo(() => markdown.render(text ?? ''), [text]);

  if (!hasEnglish && !hasUrdu) {
    return <p className="mei-document-empty">This document has no text yet.</p>;
  }

  return (
    <section className="mei-document">
      {hasEnglish && hasUrdu ? (
        <Tabs activeKey={shown} className="mei-document-tabs" onChange={key => setLanguage(key as Language)}>
          <Tabs.Tab key="en" title="English" />
          <Tabs.Tab key="ur" title="اردو" />
        </Tabs>
      ) : null}
      <div
        className={shown === 'ur' ? 'mei-document-text mei-document-text-urdu' : 'mei-document-text'}
        dangerouslySetInnerHTML={{ __html: html }}
        dir={shown === 'ur' ? 'rtl' : undefined}
      />
    </section>
  );
};
