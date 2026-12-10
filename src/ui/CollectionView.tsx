import { compareByDate, randomGame } from '../library/filter.ts';
import { EMPTY_FILTER, type IndexEntry, type Library, type Marks } from '../library/types.ts';
import { GameList } from './GameList.tsx';
import { Message } from './Message.tsx';
import { goToGame } from './navigation.ts';
import { TopBar } from './TopBar.tsx';

interface Props {
  library: Library;
  marks: Marks;
  id: string;
  onToggleFavorite: (id: string) => void;
}

export function CollectionView({ library, marks, id, onToggleFavorite }: Props) {
  const collection = library.collections.find((c) => c.id === id);
  if (!collection) {
    return <Message title="Sammlung nicht gefunden" text="Diese Sammlung gibt es nicht." action={<a class="button" href="#/">Zur Startseite</a>} />;
  }
  const byId = new Map(library.games.map((g) => [g.id, g]));
  const games = collection.games.map((gid) => byId.get(gid)).filter((g): g is IndexEntry => !!g).sort(compareByDate);
  const playRandom = () => {
    const game = randomGame(games, EMPTY_FILTER, marks);
    if (game) goToGame(game.id);
  };
  return (
    <div class="page">
      <TopBar />
      <header class="view-header">
        <span class="eyebrow">Sammlung</span>
        <h1>{collection.title}</h1>
        <p class="blurb">{collection.blurb}</p>
      </header>
      <div class="list-summary">
        <span>{games.length} Partien</span>
        <button type="button" class="button" onClick={playRandom}>
          Zufallspartie aus dieser Sammlung
        </button>
      </div>
      <GameList games={games} marks={marks} onToggleFavorite={onToggleFavorite} />
    </div>
  );
}
