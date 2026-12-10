import { describe, expect, it } from 'vitest';
import { decadesOf, filterGames, randomGame } from './filter.ts';
import { EMPTY_FILTER, type IndexEntry, type Marks } from './types.ts';

function entry(id: string, black: string, white: string, date: string, collections: string[] = [], event = 'Honinbo'): IndexEntry {
  return { id, black, white, date, year: Number(date.slice(0, 4)), event, handicap: 0, moves: 200, collections, source: 'x' };
}

const GAMES = [
  entry('c', 'Shin Jinseo', 'Choi Jeong', '2022-11-07', ['world'], '27th Samsung Cup Final'),
  entry('a', 'Takagawa Kaku', 'Hashimoto Utaro', '1952-05-06', ['takagawa']),
  entry('d', 'Lee Sedol', 'AlphaGo', '2016-03-13', ['alphago'], 'Google DeepMind Challenge Match'),
  entry('b', 'Cho Chikun', 'Fujisawa Shūkō', '1983-01-13', ['kisei'], 'Kisei'),
];
const NO_MARKS: Marks = { favorites: new Set(), seen: new Set() };

describe('filterGames', () => {
  it('sortiert ohne Filter alle Partien nach Datum', () => {
    expect(filterGames(GAMES, EMPTY_FILTER, NO_MARKS).map((g) => g.id)).toEqual(['a', 'b', 'd', 'c']);
  });

  it('sucht ohne Rücksicht auf Groß-/Kleinschreibung und Akzente, alle Wörter müssen passen', () => {
    const q = (query: string) => filterGames(GAMES, { ...EMPTY_FILTER, query }, NO_MARKS).map((g) => g.id);
    expect(q('shuko')).toEqual(['b']);
    expect(q('SAMSUNG shin')).toEqual(['c']);
    expect(q('1952')).toEqual(['a']);
    expect(q('alphago lee')).toEqual(['d']);
    expect(q('niemand')).toEqual([]);
  });

  it('filtert nach Epoche, Jahrzehnt und Sammlung', () => {
    const f = (patch: Partial<typeof EMPTY_FILTER>) => filterGames(GAMES, { ...EMPTY_FILTER, ...patch }, NO_MARKS).map((g) => g.id);
    expect(f({ epoch: 'masters' })).toEqual(['a', 'b']);
    expect(f({ epoch: 'ai' })).toEqual(['d', 'c']);
    expect(f({ decade: 1980 })).toEqual(['b']);
    expect(f({ collection: 'world' })).toEqual(['c']);
  });

  it('filtert nach Favoriten und ungesehenen Partien', () => {
    const marks: Marks = { favorites: new Set(['a', 'c']), seen: new Set(['a']) };
    expect(filterGames(GAMES, { ...EMPTY_FILTER, favoritesOnly: true }, marks).map((g) => g.id)).toEqual(['a', 'c']);
    expect(filterGames(GAMES, { ...EMPTY_FILTER, unseenOnly: true }, marks).map((g) => g.id)).toEqual(['b', 'd', 'c']);
  });
});

describe('randomGame', () => {
  it('wählt aus den gefilterten Partien', () => {
    expect(randomGame(GAMES, { ...EMPTY_FILTER, epoch: 'ai' }, NO_MARKS, () => 0)?.id).toBe('d');
    expect(randomGame(GAMES, { ...EMPTY_FILTER, epoch: 'ai' }, NO_MARKS, () => 0.999)?.id).toBe('c');
  });

  it('liefert null, wenn nichts passt', () => {
    expect(randomGame(GAMES, { ...EMPTY_FILTER, query: 'niemand' }, NO_MARKS)).toBeNull();
  });
});

describe('decadesOf', () => {
  it('liefert die vorkommenden Jahrzehnte aufsteigend', () => {
    expect(decadesOf(GAMES)).toEqual([1950, 1980, 2010, 2020]);
  });
});
