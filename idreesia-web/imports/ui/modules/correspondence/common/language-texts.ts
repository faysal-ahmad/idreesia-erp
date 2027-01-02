export type Language = 'urdu' | 'english';

/** The same text in both languages. Either can be empty. */
export type LanguageTexts = Partial<Record<Language, string | null>>;

/** Urdu comes first everywhere. */
export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'urdu', label: 'Urdu' },
  { value: 'english', label: 'English' },
];

/** Those of a response, of a conversation or of the library, or of what a caller or a letter said. Markdown. */
export const responseTexts = (from?: {
  urduText?: string | null;
  englishText?: string | null;
}): LanguageTexts => ({ urdu: from?.urduText, english: from?.englishText });

/** Those of a note. Markdown. */
export const noteTexts = (from?: {
  urduNote?: string | null;
  englishNote?: string | null;
}): LanguageTexts => ({ urdu: from?.urduNote, english: from?.englishNote });

export const hasText = ({ urdu, english }: LanguageTexts) => !!urdu?.trim() || !!english?.trim();

/** Stays on the tab that is open, unless only the other one has a text. */
export const tabToShow = (texts: LanguageTexts, current: Language): Language => {
  const other = current === 'urdu' ? 'english' : 'urdu';
  return !texts[current]?.trim() && texts[other]?.trim() ? other : current;
};
