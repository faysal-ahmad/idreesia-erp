import { describe, expect, it } from 'vitest';

import { readDictationEvents, spacePhrase, type DictationWord } from './dictation';

const words = (...texts: string[]): DictationWord[] => texts.map(text => ({ text }));

describe('readDictationEvents', () => {
  it('gives each final sentence as a phrase', () => {
    expect(
      readDictationEvents([
        { type: 'commit', words: words('السلام', 'علیکم۔') },
        { type: 'commit', words: words('میں', 'خیریت', 'سے', 'ہوں۔') },
      ])
    ).toEqual({ phrases: ['السلام علیکم۔', 'میں خیریت سے ہوں۔'], partial: '' });
  });

  it('shows all words that are not final yet', () => {
    expect(
      readDictationEvents([
        { type: 'partial', open: words('My'), tail: [] },
        { type: 'partial', open: words('My', 'son'), tail: words('is') },
      ])
    ).toEqual({ phrases: [], partial: 'My son is' });
  });

  it('keeps what comes after a final sentence, and drops what came before it', () => {
    const before = { type: 'partial' as const, open: words('Thank', 'you.'), tail: [] };
    const commit = { type: 'commit' as const, words: words('Thank', 'you.') };
    expect(readDictationEvents([before, commit]).partial).toBe('');
    expect(
      readDictationEvents([before, commit, { type: 'partial', open: words('He'), tail: [] }])
    ).toEqual({ phrases: ['Thank you.'], partial: 'He' });
  });

  it('puts no space before a word that belongs to the one before it', () => {
    expect(
      readDictationEvents([
        { type: 'commit', words: [{ text: '50' }, { text: '%', join: true }, { text: 'more' }] },
      ]).phrases
    ).toEqual(['50% more']);
  });

  it('leaves out the dots after a sentence that was cut off', () => {
    expect(
      readDictationEvents([
        { type: 'commit', words: words('My', 'son...') },
        { type: 'commit', words: words('...') },
      ]).phrases
    ).toEqual(['My son']);
  });

  it('says when nothing has changed', () => {
    expect(readDictationEvents([{ type: 'eou' }])).toEqual({ phrases: [], partial: undefined });
  });
});

describe('spacePhrase', () => {
  it('adds a space only where there is none', () => {
    expect(spacePhrase('', 'One.', '')).toBe('One.');
    expect(spacePhrase('Zero.', 'One.', 'Two.')).toBe(' One. ');
    expect(spacePhrase('Zero. ', 'One.', '\nTwo.')).toBe('One.');
  });
});
