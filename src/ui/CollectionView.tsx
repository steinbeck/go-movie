import { useLang } from '../i18n/context.ts';
import { localize } from '../i18n/lang.ts';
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
  const { lang, t } = useLang();
  const collection = library.collections.find((c) => c.id === id);
  if (!collection) {
    return (
      <Message
        title={t.errors.collectionNotFoundTitle}
        text={t.errors.collectionNotFound}
        action={<a class="button" href="#/">{t.errors.toStartPage}</a>}
      />
    );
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
        <span class="eyebrow">{t.collection}</span>
        <h1>{localize(collection.title, lang)}</h1>
        <p class="blurb">{localize(collection.blurb, lang)}</p>
      </header>
      <div class="list-summary">
        <span>{t.gamesCount(games.length)}</span>
        <button type="button" class="button" onClick={playRandom}>
          {t.randomFromCollection}
        </button>
      </div>
      <GameList games={games} marks={marks} onToggleFavorite={onToggleFavorite} />
    </div>
  );
}
