import type { Collection, IndexEntry, Library } from '../library/types.ts';

const base = import.meta.env.BASE_URL;

export type LoadErrorCode = 'library-failed' | 'game-not-found' | 'game-failed';

/** Loading failed; the interface turns the code into a sentence in the chosen language. */
export class LoadError extends Error {
  name = 'LoadError';
  code: LoadErrorCode;

  constructor(code: LoadErrorCode) {
    super(code);
    this.code = code;
  }
}

async function request(url: string, fetchFn: typeof fetch, onFailure: LoadErrorCode): Promise<Response> {
  try {
    return await fetchFn(url);
  } catch {
    // offline or blocked: the browser's own text would be in its language, not ours
    throw new LoadError(onFailure);
  }
}

export async function loadLibrary(fetchFn: typeof fetch = fetch): Promise<Library> {
  const [games, collections] = await Promise.all([
    request(`${base}data/index.json`, fetchFn, 'library-failed'),
    request(`${base}data/collections.json`, fetchFn, 'library-failed'),
  ]);
  if (!games.ok || !collections.ok) throw new LoadError('library-failed');
  return {
    games: (await games.json()) as IndexEntry[],
    collections: (await collections.json()) as Collection[],
  };
}

export function gameUrl(id: string): string {
  return `${base}games/${encodeURIComponent(id)}.sgf`;
}

export async function loadGameText(id: string, fetchFn: typeof fetch = fetch): Promise<string> {
  const response = await request(gameUrl(id), fetchFn, 'game-failed');
  if (response.status === 404) throw new LoadError('game-not-found');
  if (!response.ok) throw new LoadError('game-failed');
  // some servers answer unknown paths with the start page instead of 404
  if (response.headers.get('content-type')?.includes('text/html')) throw new LoadError('game-not-found');
  return response.text();
}
