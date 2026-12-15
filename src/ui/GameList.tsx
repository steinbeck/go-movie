import { useLang } from '../i18n/context.ts';
import type { IndexEntry, Marks } from '../library/types.ts';
import { describeResult } from '../sgf/result.ts';
import { eventLabel, formatPlayer } from './format.ts';
import { hrefFor } from './router.ts';

interface Props {
  games: IndexEntry[];
  marks: Marks;
  onToggleFavorite: (id: string) => void;
}

export function GameList({ games, marks, onToggleFavorite }: Props) {
  const { lang, t } = useLang();
  if (games.length === 0) return <p class="empty">{t.noMatches}</p>;
  return (
    <ul class="game-list">
      {games.map((g) => {
        const favorite = marks.favorites.has(g.id);
        const meta = [String(g.year), eventLabel(g.event, g.round, lang), describeResult(g.result, lang)].filter(Boolean).join(' · ');
        return (
          <li key={g.id} class="game-row">
            <a class="game-link" href={hrefFor({ name: 'game', id: g.id })}>
              <span class="game-players">
                {formatPlayer(g.black, g.blackRank)} <span class="vs">–</span> {formatPlayer(g.white, g.whiteRank)}
              </span>
              <span class="game-meta">{meta}</span>
            </a>
            {marks.seen.has(g.id) && (
              <span class="seen" aria-label={t.list.seen} title={t.list.seen}>
                ✓
              </span>
            )}
            <button
              type="button"
              class={favorite ? 'star on' : 'star'}
              aria-pressed={favorite}
              aria-label={favorite ? t.list.removeFavorite : t.list.addFavorite}
              onClick={() => onToggleFavorite(g.id)}
            >
              ★
            </button>
          </li>
        );
      })}
    </ul>
  );
}
