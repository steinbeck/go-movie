import { useLang } from '../i18n/context.ts';
import { localize } from '../i18n/lang.ts';
import { randomGame } from '../library/filter.ts';
import { EMPTY_FILTER, type Library, type Marks } from '../library/types.ts';
import type { Store } from '../storage/storage.ts';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { goToGame } from './navigation.ts';
import { hrefFor } from './router.ts';

interface Props {
  library: Library;
  marks: Marks;
  store: Store;
}

export function HomeView({ library, marks, store }: Props) {
  const { lang, t } = useLang();
  const last = store.getLast();
  const lastEntry = last ? library.games.find((g) => g.id === last.id) : undefined;
  const playRandom = () => {
    const game = randomGame(library.games, EMPTY_FILTER, marks);
    if (game) goToGame(game.id);
  };

  return (
    <div class="page">
      <header class="site-header">
        <div class="site-header-top">
          <h1 class="brand">Go-Movie</h1>
          <LanguageSwitch />
        </div>
        <p class="tagline">{t.tagline}</p>
        <div class="header-actions">
          <a class="button primary" href="#/all">
            {t.allGames(library.games.length)}
          </a>
          <button type="button" class="button" onClick={playRandom}>
            {t.randomGame}
          </button>
          <a class="link" href="#/about">
            {t.about}
          </a>
        </div>
      </header>

      {last && lastEntry && (
        <a class="resume" href={hrefFor({ name: 'game', id: lastEntry.id })}>
          <span class="eyebrow">{t.continueWatching}</span>
          <span class="resume-title">
            {lastEntry.black} – {lastEntry.white}
          </span>
          <span class="resume-meta">
            {[String(lastEntry.year), lastEntry.event, t.moveOf(last.index, lastEntry.moves)].filter(Boolean).join(' · ')}
          </span>
        </a>
      )}

      <section>
        <h2 class="section-title">{t.collections}</h2>
        <ul class="collection-grid">
          {library.collections.map((c) => {
            const seen = c.games.filter((id) => marks.seen.has(id)).length;
            return (
              <li key={c.id}>
                <a class="collection-card" href={hrefFor({ name: 'collection', id: c.id })}>
                  <span class="collection-title">{localize(c.title, lang)}</span>
                  <span class="collection-blurb">{localize(c.blurb, lang)}</span>
                  <span class="collection-count">
                    {t.gamesCount(c.games.length)} · {t.seenCount(seen)}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
