/*
 * Markdown as plain text, for boxes without formatting: without its symbols, but still with
 * its paragraphs and lists.
 */

/** The parts of a markdown-it token that are used here. */
export interface MarkdownToken {
  type: string;
  content: string;
  hidden: boolean;
  children: MarkdownToken[] | null;
  attrGet: (name: string) => string | number | null;
}

const inlineText = (token: MarkdownToken) =>
  (token.children ?? [])
    .map(({ type, content }) => (type === 'softbreak' || type === 'hardbreak' ? '\n' : content))
    .join('');

export function markdownToPlainText(tokens: MarkdownToken[]): string {
  let text = '';
  // The lists around the current token, with the number of the next item if they have any.
  const lists: Array<{ next: number | null }> = [];
  let marker = '';
  let isFirstItem = false;
  let cells: string[] | null = null;
  let isFirstRow = false;

  const addBlock = (block: string, isCompact = false) => {
    if (text) text += isCompact ? '\n' : '\n\n';
    text += marker + block;
    marker = '';
    isFirstItem = false;
  };

  tokens.forEach((token, index) => {
    switch (token.type) {
      case 'bullet_list_open':
      case 'ordered_list_open':
        if (!lists.length) isFirstItem = true;
        lists.push({
          next: token.type === 'ordered_list_open' ? Number(token.attrGet('start') ?? 1) : null,
        });
        break;
      case 'bullet_list_close':
      case 'ordered_list_close':
        lists.pop();
        break;
      case 'list_item_open': {
        const list = lists[lists.length - 1];
        marker = `${'  '.repeat(lists.length - 1)}${list.next === null ? '-' : `${list.next}.`} `;
        if (list.next !== null) list.next += 1;
        break;
      }
      case 'table_open':
        isFirstRow = true;
        break;
      case 'tr_open':
        cells = [];
        break;
      case 'tr_close':
        addBlock((cells ?? []).join('\t'), !isFirstRow);
        cells = null;
        isFirstRow = false;
        break;
      case 'inline':
        if (cells) cells.push(inlineText(token));
        // The paragraphs of a compact list are hidden.
        else addBlock(inlineText(token), !!tokens[index - 1]?.hidden && !isFirstItem);
        break;
      case 'fence':
      case 'code_block':
        addBlock(token.content.trimEnd());
        break;
      default:
    }
  });
  return text;
}
