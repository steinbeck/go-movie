import type { Filter, IndexEntry, Marks } from './types.ts';

export const AI_ERA_START = 2016;

/** Kleinbuchstaben ohne Akzente, für eine tolerante Suche */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export const epochOf = (year: number): 'masters' | 'ai' => (year >= AI_ERA_START ? 'ai' : 'masters');
export const decadeOf = (year: number): number => Math.floor(year / 10) * 10;

export function matchesQuery(game: IndexEntry, query: string): boolean {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = fold([game.black, game.white, game.event ?? '', String(game.year)].join(' '));
  return terms.every((term) => haystack.includes(term));
}

export function compareByDate(a: IndexEntry, b: IndexEntry): number {
  return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
}

export function filterGames(games: readonly IndexEntry[], filter: Filter, marks: Marks): IndexEntry[] {
  return games
    .filter(
      (g) =>
        matchesQuery(g, filter.query) &&
        (filter.epoch === 'all' || epochOf(g.year) === filter.epoch) &&
        (filter.decade === null || decadeOf(g.year) === filter.decade) &&
        (filter.collection === null || g.collections.includes(filter.collection)) &&
        (!filter.favoritesOnly || marks.favorites.has(g.id)) &&
        (!filter.unseenOnly || !marks.seen.has(g.id)),
    )
    .sort(compareByDate);
}

export function randomGame(
  games: readonly IndexEntry[],
  filter: Filter,
  marks: Marks,
  rnd: () => number = Math.random,
): IndexEntry | null {
  const pool = filterGames(games, filter, marks);
  if (pool.length === 0) return null;
  return pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
}

export function decadesOf(games: readonly IndexEntry[]): number[] {
  return [...new Set(games.map((g) => decadeOf(g.year)))].sort((a, b) => a - b);
}
