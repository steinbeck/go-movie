export interface IndexEntry {
  id: string;
  black: string;
  blackRank?: string;
  white: string;
  whiteRank?: string;
  /** JJJJ, JJJJ-MM oder JJJJ-MM-TT */
  date: string;
  year: number;
  event?: string;
  round?: string;
  place?: string;
  result?: string;
  komi?: number;
  handicap: number;
  moves: number;
  collections: string[];
  source: string;
}

export interface Collection {
  id: string;
  title: string;
  blurb: string;
  games: string[];
}

export interface Library {
  games: IndexEntry[];
  collections: Collection[];
}

export type Epoch = 'all' | 'masters' | 'ai';

export interface Filter {
  query: string;
  epoch: Epoch;
  decade: number | null;
  collection: string | null;
  favoritesOnly: boolean;
  unseenOnly: boolean;
}

export const EMPTY_FILTER: Filter = {
  query: '',
  epoch: 'all',
  decade: null,
  collection: null,
  favoritesOnly: false,
  unseenOnly: false,
};

export interface Marks {
  favorites: ReadonlySet<string>;
  seen: ReadonlySet<string>;
}
