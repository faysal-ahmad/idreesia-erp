/*
 * What TinyASR reports while someone dictates, as text. It gives words: some are final, and
 * others still change until it has heard the whole sentence.
 */

export interface DictationWord {
  text: string;
  /** Belongs to the word before it, without a space. */
  join?: boolean;
}

export type DictationEvent =
  | { type: 'commit'; words: DictationWord[] }
  | { type: 'partial'; open: DictationWord[]; tail: DictationWord[] }
  /** Whether the speaker has finished a sentence. Not used. */
  | { type: 'eou' };

const joinWords = (words: DictationWord[]) =>
  words
    .map(({ text, join }, index) => (index === 0 || join ? text : ` ${text}`))
    .join('')
    .trim();

/** Stopping in the middle of a sentence ends it with dots that nobody said. */
const withoutDots = (text: string) => text.replace(/\s*(\.{3}|…)$/, '');

/**
 * The phrases that are final now, and what is being recognised after them. The latter is
 * undefined if it hasn't changed.
 */
export function readDictationEvents(events: DictationEvent[]): {
  phrases: string[];
  partial: string | undefined;
} {
  const phrases: string[] = [];
  let partial: string | undefined;
  for (const event of events) {
    if (event.type === 'commit') {
      const phrase = withoutDots(joinWords(event.words));
      if (phrase) phrases.push(phrase);
      // It was about these words.
      partial = '';
    } else if (event.type === 'partial') {
      partial = joinWords([...event.open, ...event.tail]);
    }
  }
  return { phrases, partial };
}

/** A phrase with the spaces it needs between what is before and after it. */
export const spacePhrase = (before: string, phrase: string, after: string) =>
  `${before && !/\s$/.test(before) ? ' ' : ''}${phrase}${after && !/^\s/.test(after) ? ' ' : ''}`;
