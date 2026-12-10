import { randomGame } from '../library/filter.ts';
import { EMPTY_FILTER, type Library, type Marks } from '../library/types.ts';
import type { Store } from '../storage/storage.ts';
import { formatNumber } from './format.ts';
import { goToGame } from './navigation.ts';
import { hrefFor } from './router.ts';

interface Props {
  library: Library;
  marks: Marks;
  store: Store;
}

export function HomeView({ library, marks, store }: Props) {
  const last = store.getLast();
  const lastEntry = last ? library.games.find((g) => g.id === last.id) : undefined;
  const playRandom = () => {
    const game = randomGame(library.games, EMPTY_FILTER, marks);
    if (game) goToGame(game.id);
  };

  return (
    <div class="page">
      <header class="site-header">
        <h1 class="brand">Go-Movie</h1>
        <p class="tagline">Profipartien als Film. Immer wieder ansehen, bis sich Form und Spielfluss einprägen.</p>
        <div class="header-actions">
          <a class="button primary" href="#/all">
            Alle {formatNumber(library.games.length)} Partien
          </a>
          <button type="button" class="button" onClick={playRandom}>
            Zufallspartie
          </button>
          <a class="link" href="#/about">
            Über
          </a>
        </div>
      </header>

      {last && lastEntry && (
        <a class="resume" href={hrefFor({ name: 'game', id: lastEntry.id })}>
          <span class="eyebrow">Weiterschauen</span>
          <span class="resume-title">
            {lastEntry.black} – {lastEntry.white}
          </span>
          <span class="resume-meta">
            {[String(lastEntry.year), lastEntry.event, `Zug ${last.index} / ${lastEntry.moves}`].filter(Boolean).join(' · ')}
          </span>
        </a>
      )}

      <section>
        <h2 class="section-title">Sammlungen</h2>
        <ul class="collection-grid">
          {library.collections.map((c) => {
            const seen = c.games.filter((id) => marks.seen.has(id)).length;
            return (
              <li key={c.id}>
                <a class="collection-card" href={hrefFor({ name: 'collection', id: c.id })}>
                  <span class="collection-title">{c.title}</span>
                  <span class="collection-blurb">{c.blurb}</span>
                  <span class="collection-count">
                    {c.games.length} {c.games.length === 1 ? 'Partie' : 'Partien'} · {seen} gesehen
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
