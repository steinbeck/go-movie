import type { Position } from '../engine/positions.ts';
import { useLang } from '../i18n/context.ts';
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
  const { lang, t } = useLang();
  const year = /^\d{4}/.exec(meta.date ?? '')?.[0];
  const headline = [eventLabel(meta.event, meta.round, lang), year].filter(Boolean).join(' · ');
  const facts = [formatDate(meta.date, lang), meta.place].filter(Boolean).join(' · ');
  const terms = [
    meta.komi !== undefined ? t.player.komi(formatNumber(meta.komi, lang)) : '',
    meta.handicap > 0 ? t.player.handicap(meta.handicap) : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <section class="info" aria-label={t.player.gameLabel}>
      <div class="player-line">
        <span class="stone black" role="img" aria-label={t.player.colorName('B')} />
        <span class="name">{meta.black.name}</span>
        {meta.black.rank && <span class="rank">{meta.black.rank}</span>}
        <span class="caps" title={t.player.capturedBy('B')}>{t.player.captured(position.capturedByBlack)}</span>
      </div>
      <div class="player-line">
        <span class="stone white" role="img" aria-label={t.player.colorName('W')} />
        <span class="name">{meta.white.name}</span>
        {meta.white.rank && <span class="rank">{meta.white.rank}</span>}
        <span class="caps" title={t.player.capturedBy('W')}>{t.player.captured(position.capturedByWhite)}</span>
      </div>
      {headline && <p class="facts">{headline}</p>}
      {facts && <p class="facts secondary">{facts}</p>}
      {terms && <p class="facts secondary">{terms}</p>}
      <div class="result-row">
        <p class="result">{describeResult(meta.result, lang)}</p>
        <p class="move-counter" aria-live="off">
          {t.move} <strong>{state.index}</strong> / {state.total}
        </p>
      </div>
    </section>
  );
}
