import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Library } from '../library/types.ts';
import { browserBackend, createStore } from '../storage/storage.ts';
import { AboutView } from './AboutView.tsx';
import { AllGamesView } from './AllGamesView.tsx';
import { CollectionView } from './CollectionView.tsx';
import { loadLibrary } from './data.ts';
import { HomeView } from './HomeView.tsx';
import { Message } from './Message.tsx';
import { PlayerView } from './PlayerView.tsx';
import { useHashRoute } from './useHashRoute.ts';

const store = createStore(browserBackend());

export function App() {
  const route = useHashRoute();
  const [library, setLibrary] = useState<Library | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState(() => store.getFavorites());
  const [seen, setSeen] = useState(() => store.getSeen());
  const marks = useMemo(() => ({ favorites, seen }), [favorites, seen]);

  useEffect(() => {
    loadLibrary().then(setLibrary, (e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (route.name !== 'game') window.scrollTo(0, 0);
  }, [route]);

  const toggleFavorite = (id: string) => setFavorites(store.toggleFavorite(id));
  const markSeen = (id: string) => setSeen(store.markSeen(id));

  if (route.name === 'game') {
    return (
      <PlayerView
        key={route.id}
        id={route.id}
        store={store}
        favorite={favorites.has(route.id)}
        onToggleFavorite={toggleFavorite}
        onSeen={markSeen}
      />
    );
  }
  if (error) {
    return (
      <Message
        title="Keine Verbindung"
        text={error}
        action={
          <button type="button" class="button" onClick={() => window.location.reload()}>
            Neu laden
          </button>
        }
      />
    );
  }
  if (!library) return <p class="loading">Partien werden geladen …</p>;

  switch (route.name) {
    case 'collection':
      return <CollectionView library={library} marks={marks} id={route.id} onToggleFavorite={toggleFavorite} />;
    case 'all':
      return <AllGamesView library={library} marks={marks} onToggleFavorite={toggleFavorite} />;
    case 'about':
      return <AboutView library={library} />;
    default:
      return <HomeView library={library} marks={marks} store={store} />;
  }
}
