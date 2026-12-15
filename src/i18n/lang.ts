export type Lang = 'en' | 'de';

export const LANGS: readonly Lang[] = ['en', 'de'];
export const DEFAULT_LANG: Lang = 'en';

/** Text that exists in every supported language. */
export type LocalizedText = Record<Lang, string>;

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}

/** Text for the given language; English if the translation is missing. */
export function localize(text: LocalizedText | string, lang: Lang): string {
  if (typeof text === 'string') return text;
  return text[lang] || text.en;
}
