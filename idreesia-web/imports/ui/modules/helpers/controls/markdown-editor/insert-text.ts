import {
  activeEditor$,
  insertMarkdown$,
  lexical,
  markdownSourceEditorValue$,
  realmPlugin,
  rootEditor$,
  viewMode$,
  type Realm,
} from '@mdxeditor/editor';

import { spacePhrase } from 'meteor/idreesia-common/utilities/dictation';

/** Gives access to the inside of the editor, which its own methods don't. */
export const realmAccessPlugin = realmPlugin<{ onRealm: (realm: Realm) => void }>({
  init: (realm, params) => params?.onRealm(realm),
});

type Point = ReturnType<typeof lexical.$createPoint>;

/** What is next to the cursor, as far as needed to know whether a space is missing. */
const textAround = (point: Point): [string, string] => {
  const node = point.getNode();
  if (lexical.$isTextNode(node)) {
    const text = node.getTextContent();
    return [
      text.slice(0, point.offset) || (node.getPreviousSibling()?.getTextContent() ?? ''),
      text.slice(point.offset) || (node.getNextSibling()?.getTextContent() ?? ''),
    ];
  }
  // Next to whole paragraphs, no space is needed.
  if (!lexical.$isElementNode(node) || lexical.$isRootNode(node)) return ['', ''];
  const children = node.getChildren();
  return [
    children[point.offset - 1]?.getTextContent() ?? '',
    children[point.offset]?.getTextContent() ?? '',
  ];
};

const $insertText = (text: string) => {
  if (!lexical.$isRangeSelection(lexical.$getSelection())) lexical.$getRoot().selectEnd();
  const selection = lexical.$getSelection();
  if (!lexical.$isRangeSelection(selection)) return;
  // Behind what is selected, instead of replacing it.
  const { key, offset, type } = selection.isBackward() ? selection.anchor : selection.focus;
  selection.anchor.set(key, offset, type);
  selection.focus.set(key, offset, type);
  const [before, after] = textAround(selection.anchor);
  selection.insertText(spacePhrase(before, text, after));
};

/**
 * In the Markdown source, where some characters would be read as formatting. The editor
 * doesn't tell where the cursor is there, so there can be a space too many, which isn't shown
 * once formatted. Text that is selected is replaced.
 */
const insertInSource = (realm: Realm, text: string) => {
  const phrase = text.replace(/[\\`*_[\]<>~]/g, '\\$&');
  const current = realm.getValue(markdownSourceEditorValue$);
  realm.pub(insertMarkdown$, `${spacePhrase(current, phrase, '')} `);
};

/**
 * The editor's own insertMarkdown forgets where the cursor was when the focus is elsewhere,
 * such as on a button, and then adds nothing the next time.
 */
const insertTextAtCursor = (realm: Realm, text: string) => {
  if (realm.getValue(viewMode$) !== 'rich-text') {
    insertInSource(realm, text);
    return;
  }
  const hasFocus = (editor: lexical.LexicalEditor | null) =>
    !!editor?.getRootElement()?.contains(document.activeElement);
  // A table cell is an editor of its own, which is only there while someone is in it.
  const active = realm.getValue(activeEditor$);
  const editor = hasFocus(active) ? active : realm.getValue(rootEditor$);
  editor?.update(() => $insertText(text), {
    // At once, so that the value is up to date when this returns.
    discrete: true,
    // Moving the cursor on the page would take the focus.
    tag: hasFocus(editor) ? undefined : lexical.SKIP_DOM_SELECTION_TAG,
  });
};

export default insertTextAtCursor;
