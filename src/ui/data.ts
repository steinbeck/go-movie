import type { Collection, IndexEntry, Library } from '../library/types.ts';

const base = import.meta.env.BASE_URL;

export async function loadLibrary(fetchFn: typeof fetch = fetch): Promise<Library> {
  const [games, collections] = await Promise.all([fetchFn(`${base}data/index.json`), fetchFn(`${base}data/collections.json`)]);
  if (!games.ok || !collections.ok) {
    throw new Error('Die Partienliste konnte nicht geladen werden. Bitte prüfe die Verbindung und lade die Seite neu.');
  }
  return {
    games: (await games.json()) as IndexEntry[],
    collections: (await collections.json()) as Collection[],
  };
}

export async function loadGameText(id: string, fetchFn: typeof fetch = fetch): Promise<string> {
  const response = await fetchFn(`${base}games/${encodeURIComponent(id)}.sgf`);
  const notFound = new Error('Diese Partie gibt es in der Sammlung nicht.');
  if (response.status === 404) throw notFound;
  if (!response.ok) throw new Error('Die Partie konnte nicht geladen werden. Bitte prüfe die Verbindung.');
  // manche Server liefern für unbekannte Pfade die Startseite statt 404
  if (response.headers.get('content-type')?.includes('text/html')) throw notFound;
  return response.text();
}
