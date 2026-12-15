import { fold } from '../../src/library/filter.ts';
import type { LocalizedText } from '../../src/i18n/lang.ts';
import type { IndexEntry } from '../../src/library/types.ts';
import { globToRegExp } from './glob.ts';

export interface Rule {
  glob?: string;
  files?: string[];
  player?: string;
  yearFrom?: number;
  yearTo?: number;
  finalsOnly?: boolean;
  defaultDate?: string;
}

export interface CollectionRule {
  id: string;
  title: LocalizedText;
  blurb: LocalizedText;
  include: Rule[];
  limit?: number;
}

export interface SelectionConfig {
  exclude: string[];
  displayNames: Record<string, string>;
  collections: CollectionRule[];
}

type EntryLike = Pick<IndexEntry, 'black' | 'white' | 'year' | 'date' | 'round'>;

export function candidatePaths(rule: Rule, allPaths: readonly string[], exclude: readonly RegExp[]): string[] {
  const set = new Set<string>(rule.files ?? []);
  if (rule.glob) {
    const re = globToRegExp(rule.glob);
    for (const path of allPaths) if (re.test(path)) set.add(path);
  }
  return [...set].filter((path) => !exclude.some((re) => re.test(path))).sort();
}

export function isFinal(path: string, round: string | undefined): boolean {
  const base = path.split('/').pop() ?? '';
  if (/^F\d*\.sgf$/i.test(base)) return true;
  return !!round && /final/i.test(round) && !/(semi|quarter)/i.test(round);
}

export function involves(entry: EntryLike, player: string): boolean {
  const needle = fold(player);
  return fold(entry.black).includes(needle) || fold(entry.white).includes(needle);
}

export function matchesRule(path: string, entry: EntryLike, rule: Rule): boolean {
  if (rule.player && !involves(entry, rule.player)) return false;
  if (rule.yearFrom !== undefined && entry.year < rule.yearFrom) return false;
  if (rule.yearTo !== undefined && entry.year > rule.yearTo) return false;
  if (rule.finalsOnly && !isFinal(path, entry.round)) return false;
  return true;
}

/** If there are too many, pick evenly across the whole period; result in chronological order */
export function applyLimit<T extends { path: string; entry: EntryLike }>(items: readonly T[], limit?: number): T[] {
  const sorted = [...items].sort((a, b) => a.entry.date.localeCompare(b.entry.date) || a.path.localeCompare(b.path));
  if (limit === undefined || sorted.length <= limit) return sorted;
  if (limit <= 1) return sorted.slice(0, Math.max(0, limit));
  const step = (sorted.length - 1) / (limit - 1);
  return Array.from({ length: limit }, (_, i) => sorted[Math.round(i * step)]);
}
