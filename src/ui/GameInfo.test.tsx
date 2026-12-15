// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import type { Position } from '../engine/positions.ts';
import { LangContext, langState } from '../i18n/context.ts';
import type { GameMeta } from '../sgf/types.ts';
import { GameInfo } from './GameInfo.tsx';

afterEach(cleanup);

const meta: GameMeta = {
  black: { name: 'Shin Jinseo', rank: '9p' },
  white: { name: 'Choi Jeong', rank: '9p' },
  date: '2022-11-07',
  event: '27th Samsung Cup Final',
  round: '1',
  place: 'Seoul',
  result: 'B+R',
  komi: 6.5,
  handicap: 0,
};
const position: Position = { signMap: [], lastMove: null, pass: false, capturedByBlack: 2, capturedByWhite: 0 };
const state = { index: 87, total: 205, phase: 'paused' as const, speedMs: 2000, loop: true };

describe('GameInfo', () => {
  it('names tournament and year on one line', () => {
    render(<GameInfo meta={meta} state={state} position={position} />);
    expect(screen.getByText('27th Samsung Cup Final, Game 1 · 2022')).toBeTruthy();
  });

  it('marks date, place and komi as secondary details that narrow screens may drop', () => {
    render(<GameInfo meta={meta} state={state} position={position} />);
    expect(screen.getByText('7 November 2022 · Seoul').classList.contains('secondary')).toBe(true);
    expect(screen.getByText('Komi 6.5').classList.contains('secondary')).toBe(true);
  });

  it('shows result, move counter and prisoners', () => {
    render(<GameInfo meta={meta} state={state} position={position} />);
    expect(screen.getByText('Black wins by resignation')).toBeTruthy();
    expect(screen.getByText(/Move/).textContent).toBe('Move 87 / 205');
    expect(screen.getByText('2 captured')).toBeTruthy();
  });

  it('speaks German when German is chosen', () => {
    render(
      <LangContext.Provider value={langState('de')}>
        <GameInfo meta={meta} state={state} position={position} />
      </LangContext.Provider>,
    );
    expect(screen.getByText('7. November 2022 · Seoul')).toBeTruthy();
    expect(screen.getByText('Komi 6,5')).toBeTruthy();
    expect(screen.getByText(/Zug/).textContent).toBe('Zug 87 / 205');
  });
});
