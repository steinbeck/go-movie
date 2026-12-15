import { describe, expect, it } from 'vitest';
import { GameParseError, parseGame } from './parse.ts';

const SAMPLE = `(;GM[1]FF[4]SZ[19]PB[Takagawa Kaku]BR[8p]PW[Hashimoto Utaro]WR[9p]
EV[7th Honinbo Title]RO[1]DT[1952-05-06,07]PC[Tokyo]KM[4.5]RE[B+R]SO[https://example.org/a.sgf]
;B[pd];W[dc];B[];W[tt])`;

describe('parseGame', () => {
  it('reads the header', () => {
    const g = parseGame(SAMPLE);
    expect(g.size).toBe(19);
    expect(g.meta.black).toEqual({ name: 'Takagawa Kaku', rank: '8p' });
    expect(g.meta.white).toEqual({ name: 'Hashimoto Utaro', rank: '9p' });
    expect(g.meta.event).toBe('7th Honinbo Title');
    expect(g.meta.round).toBe('1');
    expect(g.meta.date).toBe('1952-05-06,07');
    expect(g.meta.place).toBe('Tokyo');
    expect(g.meta.komi).toBe(4.5);
    expect(g.meta.result).toBe('B+R');
    expect(g.meta.handicap).toBe(0);
    expect(g.meta.source).toBe('https://example.org/a.sgf');
  });

  it('reads moves and recognises a pass as empty value and as tt', () => {
    expect(parseGame(SAMPLE).moves).toEqual([
      { color: 'B', vertex: [15, 3] },
      { color: 'W', vertex: [3, 2] },
      { color: 'B', vertex: null },
      { color: 'W', vertex: null },
    ]);
  });

  it('follows only the main line when there are variations', () => {
    const g = parseGame('(;SZ[19];B[pd](;W[dd];B[pp])(;W[dp]))');
    expect(g.moves.map((m) => m.vertex)).toEqual([
      [15, 3],
      [3, 3],
      [15, 15],
    ]);
  });

  it('reads handicap stones, also in compressed notation', () => {
    const g = parseGame('(;SZ[19]HA[4]AB[dd][pp][dp:dq]AW[qq];W[qd])');
    expect(g.meta.handicap).toBe(4);
    expect(g.setup.black).toEqual([
      [3, 3],
      [15, 15],
      [3, 15],
      [3, 16],
    ]);
    expect(g.setup.white).toEqual([[16, 16]]);
    expect(g.moves).toEqual([{ color: 'W', vertex: [16, 3] }]);
  });

  it('assumes 19x19 without SZ and uses DTX without DT', () => {
    const g = parseGame('(;PB[A]PW[B]DTX[1846-09-11];B[pd])');
    expect(g.size).toBe(19);
    expect(g.meta.date).toBe('1846-09-11');
  });

  it('uses placeholder names when no players are given', () => {
    const g = parseGame('(;SZ[19];B[pd])');
    expect(g.meta.black.name).toBe('Black');
    expect(g.meta.white.name).toBe('White');
  });

  it('throws GameParseError for a file without a game', () => {
    expect(() => parseGame('not an sgf')).toThrow(GameParseError);
  });

  it('throws GameParseError for a coordinate outside the board', () => {
    expect(() => parseGame('(;SZ[9];B[pd])')).toThrow(GameParseError);
  });
});
