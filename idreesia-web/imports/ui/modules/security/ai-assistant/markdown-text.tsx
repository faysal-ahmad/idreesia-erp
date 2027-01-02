import React, { useMemo } from 'react';
import MarkdownIt from 'markdown-it';

import { scriptClass } from './display';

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

interface Props {
  text: string;
  /**
   * False shows only an image's description: an answer is written from text other people
   * typed in, and loading an image could give data away in its address.
   */
  showImages?: boolean;
}

/** An answer of the AI assistant. */
const MarkdownText = ({ text, showImages = true }: Props) => {
  const html = useMemo(() => markdown.render(text, { showImages }), [text, showImages]);
  return <div className="security-markdown" dangerouslySetInnerHTML={{ __html: html }} />;
};

export default MarkdownText;
