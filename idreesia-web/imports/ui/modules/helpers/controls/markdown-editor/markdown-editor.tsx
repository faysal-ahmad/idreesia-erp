import React, { Suspense } from 'react';
import { Skeleton } from 'antd';

export interface MarkdownEditorHandle {
  /**
   * Adds plain text where the cursor is, or at the end if it was never in the text. The
   * cursor moves behind it. Doesn't take the focus from where it is.
   */
  insertText: (text: string) => void;
}

export interface MarkdownEditorProps {
  /** For changing the text from the page. Not `ref`, which Form.Item uses. */
  handleRef?: React.Ref<MarkdownEditorHandle>;
  /** Set by Form.Item. */
  id?: string;
  /** The Markdown text. */
  value?: string | null;
  /** Called with the new Markdown on every edit. */
  onChange?: (value: string) => void;
  onBlur?: () => void;
  /** Shows the text formatted, without a toolbar. */
  readOnly?: boolean;
  placeholder?: string;
  /** Height of the writing area, in pixels. Default 320. */
  minHeight?: number;
  /**
   * Fill the height of its container (which must have one) instead of growing
   * with the text: the toolbar stays put and the text scrolls inside.
   */
  fill?: boolean;
  /**
   * Earlier text (a previous revision, say) to compare against. When given,
   * the toolbar offers a "changes" view next to formatted and source.
   */
  diffMarkdown?: string;
  /** Page-specific buttons placed at the end of the toolbar. */
  toolbarExtra?: React.ReactNode;
  autoFocus?: boolean;
  className?: string;
  /** Right-to-left text (Urdu): the writing area runs right to left in an Urdu font. */
  rtl?: boolean;
}

// The editor is large, so it is only downloaded when a page shows one.
const MarkdownEditorImpl = React.lazy(() => import('./markdown-editor-impl'));

/**
 * A formatted-text editor whose value is plain Markdown. Use it on its own
 * (value/onChange) or inside a Form.Item, for any document's content.
 */
const MarkdownEditor = (props: MarkdownEditorProps) => (
  <Suspense fallback={<Skeleton active paragraph={{ rows: 8 }} />}>
    <MarkdownEditorImpl {...props} />
  </Suspense>
);

export default MarkdownEditor;
