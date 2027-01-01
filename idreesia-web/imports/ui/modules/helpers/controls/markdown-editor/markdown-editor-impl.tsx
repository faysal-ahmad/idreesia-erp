import React, { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Alert } from 'antd';
import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CodeToggle,
  CreateLink,
  DiffSourceToggleWrapper,
  InsertTable,
  InsertThematicBreak,
  ListsToggle,
  MDXEditor,
  Separator,
  StrikeThroughSupSubToggles,
  UndoRedo,
  codeBlockPlugin,
  codeMirrorPlugin,
  diffSourcePlugin,
  headingsPlugin,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  markdownShortcutPlugin,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  type MDXEditorMethods,
  type Realm,
  type RealmPlugin,
} from '@mdxeditor/editor';

import insertTextAtCursor, { realmAccessPlugin } from './insert-text';
import type { MarkdownEditorProps } from './markdown-editor';

// Only what plain Markdown can hold, and what MarkdownText renders: no
// underline (that would be HTML), no task lists, no images or JSX.
const CODE_BLOCK_LANGUAGES = { '': 'Plain text', txt: 'Plain text' };

const buildPlugins = (
  readOnly: boolean,
  diffMarkdown: string | undefined,
  toolbarExtra: React.ReactNode,
  onRealm: (realm: Realm) => void
): RealmPlugin[] => {
  const plugins: RealmPlugin[] = [
    realmAccessPlugin({ onRealm }),
    headingsPlugin({ allowedHeadingLevels: [1, 2, 3, 4] }),
    listsPlugin(),
    quotePlugin(),
    thematicBreakPlugin(),
    linkPlugin(),
    linkDialogPlugin(),
    tablePlugin(),
    codeBlockPlugin({ defaultCodeBlockLanguage: '' }),
    codeMirrorPlugin({ codeBlockLanguages: CODE_BLOCK_LANGUAGES }),
    markdownShortcutPlugin(),
    diffSourcePlugin({ viewMode: 'rich-text', diffMarkdown: diffMarkdown ?? '' }),
  ];
  if (!readOnly) {
    const viewModes = diffMarkdown === undefined
      ? (['rich-text', 'source'] as const)
      : (['rich-text', 'diff', 'source'] as const);
    plugins.push(
      toolbarPlugin({
        toolbarClassName: 'md-editor-toolbar',
        toolbarContents: () => (
          <DiffSourceToggleWrapper options={[...viewModes]}>
            <UndoRedo />
            <Separator />
            <BlockTypeSelect />
            <Separator />
            <BoldItalicUnderlineToggles options={['Bold', 'Italic']} />
            <StrikeThroughSupSubToggles options={['Strikethrough']} />
            <CodeToggle />
            <Separator />
            <ListsToggle options={['bullet', 'number']} />
            <Separator />
            <CreateLink />
            <InsertTable />
            <InsertThematicBreak />
            {toolbarExtra ? (
              <>
                <Separator />
                {toolbarExtra}
              </>
            ) : null}
          </DiffSourceToggleWrapper>
        ),
      })
    );
  }
  return plugins;
};

/** The MDXEditor itself; loaded on demand by MarkdownEditor. */
const MarkdownEditorImpl = ({
  id,
  value,
  onChange,
  onBlur,
  readOnly = false,
  placeholder,
  minHeight = 320,
  fill = false,
  diffMarkdown,
  toolbarExtra,
  autoFocus,
  className,
  rtl = false,
  handleRef,
}: MarkdownEditorProps) => {
  const editorRef = useRef<MDXEditorMethods>(null);
  const realmRef = useRef<Realm | null>(null);
  // The text the editor holds, so a new value from outside can be told apart
  // from our own onChange coming back.
  const currentValue = useRef(value ?? '');
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    const next = value ?? '';
    if (next !== currentValue.current) {
      currentValue.current = next;
      editorRef.current?.setMarkdown(next);
    }
  }, [value]);

  const plugins = useMemo(
    () =>
      buildPlugins(readOnly, diffMarkdown, toolbarExtra, realm => {
        realmRef.current = realm;
      }),
    // Built once per mode (the key below remounts the editor); toolbarExtra is
    // read when the toolbar renders, not tracked.
    [readOnly, diffMarkdown]
  );

  useImperativeHandle(
    handleRef,
    () => ({
      insertText: text => {
        if (realmRef.current) insertTextAtCursor(realmRef.current, text);
      },
    }),
    []
  );

  const classes = ['md-editor'];
  if (readOnly) classes.push('md-editor-readonly');
  if (fill) classes.push('md-editor-fill');
  if (rtl) classes.push('md-editor-rtl');
  if (className) classes.push(className);

  return (
    <div id={id} className={classes.join(' ')} style={{ '--md-editor-min-height': `${minHeight}px` } as React.CSSProperties}>
      {parseError ? (
        <Alert
          type="warning"
          showIcon
          className="md-editor-alert"
          message="Some of this text can't be shown formatted."
          description="Switch to Markdown source (the last toolbar button) to see and fix it."
        />
      ) : null}
      <MDXEditor
        key={`${readOnly ? 'read' : 'write'}:${diffMarkdown === undefined ? '' : 'diff'}`}
        ref={editorRef}
        markdown={currentValue.current}
        readOnly={readOnly}
        placeholder={placeholder}
        autoFocus={autoFocus}
        plugins={plugins}
        // HTML in the text stays text: documents are plain Markdown.
        suppressHtmlProcessing
        contentEditableClassName="md-editor-content"
        onChange={(markdown, initialMarkdownNormalize) => {
          currentValue.current = markdown;
          // The editor tidying the loaded text is not an edit.
          if (!initialMarkdownNormalize) onChange?.(markdown);
        }}
        onBlur={() => onBlur?.()}
        onError={({ error }) => setParseError(error)}
      />
    </div>
  );
};

export default MarkdownEditorImpl;
