import type { Position } from '../engine/positions.ts';
import type { PlayerState } from '../player/player.ts';
import { describeResult } from '../sgf/result.ts';
import type { GameMeta } from '../sgf/types.ts';
import { eventLabel, formatDate, formatNumber } from './format.ts';

interface Props {
  meta: GameMeta;
  state: PlayerState;
  position: Position;
}

export function GameInfo({ meta, state, position }: Props) {
  const facts = [formatDate(meta.date), meta.place].filter(Boolean).join(' · ');
  const terms = [
    meta.komi !== undefined ? `Komi ${formatNumber(meta.komi)}` : '',
    meta.handicap > 0 ? `Vorgabe ${meta.handicap}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <section class="info" aria-label="Partie">
      <div class="player-line">
        <span class="stone black" aria-label="Schwarz" />
        <span class="name">{meta.black.name}</span>
        {meta.black.rank && <span class="rank">{meta.black.rank}</span>}
        <span class="caps" title="Von Schwarz gefangene Steine">{position.capturedByBlack} gefangen</span>
      </div>
      <div class="player-line">
        <span class="stone white" aria-label="Weiß" />
        <span class="name">{meta.white.name}</span>
        {meta.white.rank && <span class="rank">{meta.white.rank}</span>}
        <span class="caps" title="Von Weiß gefangene Steine">{position.capturedByWhite} gefangen</span>
      </div>
      {meta.event && <p class="facts">{eventLabel(meta.event, meta.round)}</p>}
      {facts && <p class="facts">{facts}</p>}
      {terms && <p class="facts">{terms}</p>}
      <p class="result">{describeResult(meta.result)}</p>
      <p class="move-counter" aria-live="off">
        Zug <strong>{state.index}</strong> / {state.total}
      </p>
    </section>
  );
}
