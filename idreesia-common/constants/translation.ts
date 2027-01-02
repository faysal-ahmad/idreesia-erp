// The Transcribe tool, which several modules have (modules/common/transcription).

/** What it translates between. */
export const TranslationLanguageNames = { ur: 'Urdu', en: 'English' } as const;
export type TranslationLanguage = keyof typeof TranslationLanguageNames;

/** Longest text translated at once, in characters. */
export const MAX_TRANSLATION_LENGTH = 10_000;
