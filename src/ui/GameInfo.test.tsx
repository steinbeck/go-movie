// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import type { Position } from '../engine/positions.ts';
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
  it('nennt Turnier und Jahr in einer Zeile', () => {
    render(<GameInfo meta={meta} state={state} position={position} />);
    expect(screen.getByText('27th Samsung Cup Final, Partie 1 · 2022')).toBeTruthy();
  });

  it('kennzeichnet Datum, Ort und Komi als Nebenangaben, die auf schmalen Bildschirmen entfallen dürfen', () => {
    render(<GameInfo meta={meta} state={state} position={position} />);
    expect(screen.getByText('7. November 2022 · Seoul').classList.contains('secondary')).toBe(true);
    expect(screen.getByText('Komi 6,5').classList.contains('secondary')).toBe(true);
  });

  it('zeigt Ergebnis, Zugzähler und Gefangene', () => {
    render(<GameInfo meta={meta} state={state} position={position} />);
    expect(screen.getByText('Schwarz gewinnt durch Aufgabe')).toBeTruthy();
    expect(screen.getByText(/Zug/).textContent).toBe('Zug 87 / 205');
    expect(screen.getByText('2 gefangen')).toBeTruthy();
  });
});
