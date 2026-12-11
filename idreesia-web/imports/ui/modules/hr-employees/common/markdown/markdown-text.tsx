import React, { useMemo } from 'react';
import MarkdownIt from 'markdown-it';

// Raw HTML is escaped (html: false) and markdown-it refuses javascript: and
// similar links, so text that quotes stored records can't inject markup.
const markdown = new MarkdownIt({ html: false, linkify: true, breaks: false });

const defaultLinkOpen =
  markdown.renderer.rules.link_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));
markdown.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet('target', '_blank');
  tokens[idx].attrSet('rel', 'noopener noreferrer');
  return defaultLinkOpen(tokens, idx, options, env, self);
};

interface Props {
  text: string;
  // A whole document (SOP, policy...) rather than a short answer.
  document?: boolean;
}

/** Markdown (AI answers, controlled documents), rendered safely. */
const MarkdownText = ({ text, document = false }: Props) => {
  const html = useMemo(() => markdown.render(text ?? ''), [text]);
  return (
    <div
      className={document ? 'hr-markdown hr-markdown-document' : 'hr-markdown'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default MarkdownText;
