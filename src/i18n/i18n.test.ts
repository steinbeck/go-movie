import { describe, expect, it } from 'vitest';
import { DEFAULT_LANG, isLang, localize } from './lang.ts';
import { messages } from './messages.ts';

describe('i18n', () => {
  it('defaults to English', () => {
    expect(DEFAULT_LANG).toBe('en');
  });

  it('recognises the supported languages only', () => {
    expect(isLang('en')).toBe(true);
    expect(isLang('de')).toBe(true);
    expect(isLang('fr')).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it('picks the text for the language and falls back to English', () => {
    expect(localize({ en: 'Collections', de: 'Sammlungen' }, 'de')).toBe('Sammlungen');
    expect(localize({ en: 'Collections', de: '' }, 'de')).toBe('Collections');
    expect(localize('plain', 'de')).toBe('plain');
  });

  it('has the same message keys in every language', () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map((s) => `${k}.${s}`) : [k]));
    expect(keys(messages.de).sort()).toEqual(keys(messages.en).sort());
  });

  it('handles singular and plural', () => {
    expect(messages.en.gamesCount(1)).toBe('1 game');
    expect(messages.en.gamesCount(12)).toBe('12 games');
    expect(messages.de.gamesCount(1)).toBe('1 Partie');
    expect(messages.de.gamesCount(12)).toBe('12 Partien');
  });
});
