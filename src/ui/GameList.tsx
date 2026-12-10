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
  if (games.length === 0) return <p class="empty">Keine Partie passt zu diesen Filtern.</p>;
  return (
    <ul class="game-list">
      {games.map((g) => {
        const favorite = marks.favorites.has(g.id);
        const meta = [String(g.year), eventLabel(g.event, g.round), describeResult(g.result)].filter(Boolean).join(' · ');
        return (
          <li key={g.id} class="game-row">
            <a class="game-link" href={hrefFor({ name: 'game', id: g.id })}>
              <span class="game-players">
                {formatPlayer(g.black, g.blackRank)} <span class="vs">–</span> {formatPlayer(g.white, g.whiteRank)}
              </span>
              <span class="game-meta">{meta}</span>
            </a>
            {marks.seen.has(g.id) && (
              <span class="seen" aria-label="Gesehen" title="Gesehen">
                ✓
              </span>
            )}
            <button
              type="button"
              class={favorite ? 'star on' : 'star'}
              aria-pressed={favorite}
              aria-label={favorite ? 'Aus den Favoriten entfernen' : 'Zu den Favoriten'}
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
