import { useMemo, useState } from 'preact/hooks';
import { useLang } from '../i18n/context.ts';
import { decadesOf, filterGames, randomGame } from '../library/filter.ts';
import { EMPTY_FILTER, type Filter, type Library, type Marks } from '../library/types.ts';
import { FilterBar } from './FilterBar.tsx';
import { GameList } from './GameList.tsx';
import { goToGame } from './navigation.ts';
import { TopBar } from './TopBar.tsx';

interface Props {
  library: Library;
  marks: Marks;
  onToggleFavorite: (id: string) => void;
}

// keep the filter when coming back from a game
let rememberedFilter: Filter = EMPTY_FILTER;

export function AllGamesView({ library, marks, onToggleFavorite }: Props) {
  const { t } = useLang();
  const [filter, setFilterState] = useState<Filter>(rememberedFilter);
  const setFilter = (f: Filter) => {
    rememberedFilter = f;
    setFilterState(f);
  };
  const decades = useMemo(() => decadesOf(library.games), [library]);
  const games = useMemo(() => filterGames(library.games, filter, marks), [library, filter, marks]);
  const playRandom = () => {
    const game = randomGame(library.games, filter, marks);
    if (game) goToGame(game.id);
  };
  const filtered = JSON.stringify(filter) !== JSON.stringify(EMPTY_FILTER);

  return (
    <div class="page">
      <TopBar />
      <header class="view-header">
        <h1>{t.allGamesTitle}</h1>
      </header>
      <FilterBar filter={filter} onChange={setFilter} library={library} decades={decades} />
      <div class="list-summary">
        <span>
          {t.filteredCount(games.length, library.games.length)}
          {filtered && (
            <>
              {' · '}
              <button type="button" class="link-button" onClick={() => setFilter(EMPTY_FILTER)}>
                {t.resetFilters}
              </button>
            </>
          )}
        </span>
        <button type="button" class="button" onClick={playRandom} disabled={games.length === 0}>
          {t.randomGame}
        </button>
      </div>
      <GameList games={games} marks={marks} onToggleFavorite={onToggleFavorite} />
    </div>
  );
}
