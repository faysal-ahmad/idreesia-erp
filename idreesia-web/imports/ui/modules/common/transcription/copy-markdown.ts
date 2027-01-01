import MarkdownIt from 'markdown-it';

import { markdownToPlainText } from 'meteor/idreesia-common/utilities/markdown-plain-text';

// HTML is copied as text, and markdown-it refuses javascript: and similar links.
const markdown = new MarkdownIt({ html: false, linkify: true, breaks: true });

/** Without the symbols of Markdown, for boxes without formatting. */
export const toPlainText = (text: string) => markdownToPlainText(markdown.parse(text, {}));

/**
 * Copies it for any box: formatted for the Markdown editor and other programs, and without
 * the symbols of Markdown for plain text.
 */
const copyMarkdown = async (text: string) => {
  const plain = toPlainText(text);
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

export default copyMarkdown;
