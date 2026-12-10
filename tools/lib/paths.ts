import { homedir, platform } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const ARCHIVE_URL = 'https://homepages.cwi.nl/~aeb/go/games/games.7z';
export const SOURCE_BASE_URL = 'https://homepages.cwi.nl/~aeb/go/games/games/';

/** Ablage des heruntergeladenen Archivs (nicht versioniert) */
export function dataDir(): string {
  return process.env.GO_MOVIE_DATA ?? resolve(REPO_ROOT, '..', 'go-movie-data');
}

/** Entpacktes Archiv, bewusst außerhalb von Dropbox */
export function cacheDir(): string {
  if (process.env.GO_MOVIE_CACHE) return process.env.GO_MOVIE_CACHE;
  if (platform() === 'darwin') return join(homedir(), 'Library', 'Caches', 'go-movie');
  return join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'go-movie');
}

export function archiveRoot(): string {
  return join(cacheDir(), 'x', 'games');
}
