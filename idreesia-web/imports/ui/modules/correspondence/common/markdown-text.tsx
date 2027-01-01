import React, { useMemo } from 'react';
import MarkdownIt from 'markdown-it';

import { markdownToPlainText } from 'meteor/idreesia-common/utilities/markdown-plain-text';

import { scriptClass } from '../conversations/display';

// HTML is shown as text, and markdown-it refuses javascript: and similar links.
const markdown = new MarkdownIt({ html: false, linkify: true, breaks: true });

/*
 * Gives each paragraph, heading, list and table the direction of its own
 * language, and Urdu its font. What is inside a list or table follows it.
 */
markdown.core.ruler.push('language', state => {
  let depth = 0;
  state.tokens.forEach((token, index) => {
    const isGroup = /^(bullet_list|ordered_list|table)_/.test(token.type);
    if (isGroup && token.nesting === -1) depth -= 1;
    if (depth === 0 && (isGroup || /^(paragraph|heading)_/.test(token.type))) {
      if (token.nesting === 1) token.attrSet('dir', 'auto');
    }
    if (isGroup && token.nesting === 1) depth += 1;
    if (token.type === 'inline' && scriptClass(token.content)) {
      // The paragraphs of a compact list are not shown, so use the item around them.
      const parent = state.tokens[index - 1].hidden
        ? state.tokens[index - 2]
        : state.tokens[index - 1];
      parent.attrJoin('class', scriptClass(token.content));
    }
  });
});

markdown.renderer.rules.link_open = (tokens, index, options, _env, self) => {
  tokens[index].attrSet('target', '_blank');
  tokens[index].attrSet('rel', 'noopener noreferrer');
  return self.renderToken(tokens, index, options);
};

const defaultImage = markdown.renderer.rules.image!;
markdown.renderer.rules.image = (tokens, index, options, env, self) =>
  env?.showImages === false
    ? markdown.utils.escapeHtml(tokens[index].content)
    : defaultImage(tokens, index, options, env, self);

/**
 * Copies it for any box: formatted for the Markdown editor and other programs, and without
 * the symbols of Markdown for plain text.
 */
export const copyMarkdown = async (text: string) => {
  const plain = markdownToPlainText(markdown.parse(text, {}));
  // Older browsers can only copy plain text.
  if (typeof ClipboardItem === 'undefined') {
    await navigator.clipboard.writeText(plain);
    return;
  }
  await navigator.clipboard.write([
    new ClipboardItem({
      'text/html': new Blob([markdown.render(text)], { type: 'text/html' }),
      'text/plain': new Blob([plain], { type: 'text/plain' }),
    }),
  ]);
};

interface Props {
  text: string;
  /**
   * False shows only an image's description. For AI answers: they are written from what
   * people outside sent us, and loading an image could give data away in its address.
   */
  showImages?: boolean;
}

/** Text written in the Markdown editor (a response), or by the AI assistant. */
const MarkdownText = ({ text, showImages = true }: Props) => {
  const html = useMemo(() => markdown.render(text, { showImages }), [text, showImages]);
  return <div className="correspondence-markdown" dangerouslySetInnerHTML={{ __html: html }} />;
};

export default MarkdownText;
