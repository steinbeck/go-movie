import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { LangContext, langState } from '../i18n/context.ts';
import type { Lang } from '../i18n/lang.ts';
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
  const [lang, setLang] = useState<Lang>(() => store.getLang());
  const [library, setLibrary] = useState<Library | null>(null);
  const [failed, setFailed] = useState(false);
  const [favorites, setFavorites] = useState(() => store.getFavorites());
  const [seen, setSeen] = useState(() => store.getSeen());
  const marks = useMemo(() => ({ favorites, seen }), [favorites, seen]);

  const language = useMemo(
    () =>
      langState(lang, (next) => {
        store.setLang(next);
        setLang(next);
      }),
    [lang],
  );
  const t = language.t;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    loadLibrary().then(setLibrary, () => setFailed(true));
  }, []);

  useEffect(() => {
    if (route.name !== 'game') window.scrollTo(0, 0);
  }, [route]);

  const toggleFavorite = (id: string) => setFavorites(store.toggleFavorite(id));
  const markSeen = (id: string) => setSeen(store.markSeen(id));

  let view: ComponentChildren;
  if (route.name === 'game') {
    view = (
      <PlayerView
        key={route.id}
        id={route.id}
        store={store}
        favorite={favorites.has(route.id)}
        onToggleFavorite={toggleFavorite}
        onSeen={markSeen}
      />
    );
  } else if (failed) {
    view = (
      <Message
        title={t.errors.noConnectionTitle}
        text={t.errors.libraryLoadFailed}
        action={
          <button type="button" class="button" onClick={() => window.location.reload()}>
            {t.errors.reload}
          </button>
        }
      />
    );
  } else if (!library) {
    view = <p class="loading">{t.loadingGames}</p>;
  } else if (route.name === 'collection') {
    view = <CollectionView library={library} marks={marks} id={route.id} onToggleFavorite={toggleFavorite} />;
  } else if (route.name === 'all') {
    view = <AllGamesView library={library} marks={marks} onToggleFavorite={toggleFavorite} />;
  } else if (route.name === 'about') {
    view = <AboutView library={library} />;
  } else {
    view = <HomeView library={library} marks={marks} store={store} />;
  }

  return <LangContext.Provider value={language}>{view}</LangContext.Provider>;
}
