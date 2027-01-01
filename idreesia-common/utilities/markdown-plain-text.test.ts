import MarkdownIt from 'markdown-it';
import { describe, expect, it } from 'vitest';

import { markdownToPlainText } from './markdown-plain-text';

const toPlain = (markdown: string) => markdownToPlainText(new MarkdownIt().parse(markdown, {}));

describe('markdownToPlainText', () => {
  it('leaves out the symbols, and keeps paragraphs and lines', () => {
    expect(toPlain('# Title\n\nSome **bold** and *slanted* [link](https://a.b)\nnext line\n\n> Quote')).toBe(
      'Title\n\nSome bold and slanted link\nnext line\n\nQuote'
    );
    expect(toPlain('السلام **علیکم**۔\n\nشکریہ')).toBe('السلام علیکم۔\n\nشکریہ');
  });

  it('keeps characters that were typed', () => {
    expect(toPlain('2 \\* 3 \\_ & <b>')).toBe('2 * 3 _ & <b>');
  });

  it('keeps lists, also inside one another', () => {
    expect(toPlain('Bring:\n\n- one\n- two\n  1. first\n  2. second\n- three\n\nThanks')).toBe(
      'Bring:\n\n- one\n- two\n  1. first\n  2. second\n- three\n\nThanks'
    );
  });

  it('puts a table on a line for each row', () => {
    expect(toPlain('Text\n\n| a | b |\n|---|---|\n| 1 | **2** |')).toBe('Text\n\na\tb\n1\t2');
  });
});
