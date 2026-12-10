import { describe, expect, it } from 'vitest';
import type { GameRecord, Move, Vertex } from '../sgf/types.ts';
import { buildPositions, IllegalMoveError } from './positions.ts';

function record(moves: Move[], black: Vertex[] = [], white: Vertex[] = []): GameRecord {
  return {
    size: 19,
    setup: { black, white },
    moves,
    meta: { black: { name: 'B' }, white: { name: 'W' }, handicap: 0 },
  };
}
const B = (x: number, y: number): Move => ({ color: 'B', vertex: [x, y] });
const W = (x: number, y: number): Move => ({ color: 'W', vertex: [x, y] });

describe('buildPositions', () => {
  it('beginnt mit leerem Brett und legt pro Zug eine Stellung an', () => {
    const positions = buildPositions(record([B(15, 3), W(3, 3)]));
    expect(positions).toHaveLength(3);
    expect(positions[0].signMap.flat().every((s) => s === 0)).toBe(true);
    expect(positions[0].lastMove).toBeNull();
    expect(positions[1].signMap[3][15]).toBe(1);
    expect(positions[1].lastMove).toEqual([15, 3]);
    expect(positions[2].signMap[3][3]).toBe(-1);
    expect(positions[2].signMap[3][15]).toBe(1);
  });

  it('zeigt Vorgabesteine in Stellung 0, und Weiß darf zuerst ziehen', () => {
    const positions = buildPositions(record([W(16, 3)], [[3, 3], [15, 15]]));
    expect(positions[0].signMap[3][3]).toBe(1);
    expect(positions[0].signMap[15][15]).toBe(1);
    expect(positions[1].signMap[3][16]).toBe(-1);
  });

  it('entfernt geschlagene Steine und zählt Gefangene', () => {
    const positions = buildPositions(record([B(1, 0), W(10, 10), B(0, 1)], [], [[0, 0]]));
    const last = positions[3];
    expect(last.signMap[0][0]).toBe(0);
    expect(last.capturedByBlack).toBe(1);
    expect(last.capturedByWhite).toBe(0);
  });

  it('übernimmt beim Passen die Stellung und markiert das Passen', () => {
    const positions = buildPositions(record([B(3, 3), { color: 'W', vertex: null }]));
    expect(positions[2].pass).toBe(true);
    expect(positions[2].lastMove).toBeNull();
    expect(positions[2].signMap).toEqual(positions[1].signMap);
  });

  it('erlaubt das Zurückschlagen im Ko nach Zügen anderswo', () => {
    const black: Vertex[] = [[1, 0], [0, 1], [1, 2]];
    const white: Vertex[] = [[2, 0], [1, 1], [3, 1], [2, 2]];
    const positions = buildPositions(record([B(2, 1), W(10, 10), B(12, 12), W(1, 1)], black, white));
    const last = positions[4];
    expect(last.signMap[1][1]).toBe(-1);
    expect(last.signMap[1][2]).toBe(0);
    expect(last.capturedByBlack).toBe(1);
    expect(last.capturedByWhite).toBe(1);
  });

  it('verändert frühere Stellungen nicht', () => {
    const positions = buildPositions(record([B(3, 3), W(4, 4)]));
    expect(positions[1].signMap[4][4]).toBe(0);
  });

  it('wirft IllegalMoveError beim Setzen auf ein besetztes Feld', () => {
    try {
      buildPositions(record([B(3, 3), W(3, 3)]));
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(IllegalMoveError);
      expect((e as IllegalMoveError).moveNumber).toBe(2);
    }
  });
});
