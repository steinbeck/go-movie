import { describe, expect, it } from 'vitest';
import { parseGame } from '../../src/sgf/parse.ts';
import { normalizeGame, RejectedGame } from './normalize.ts';

const COLS = 'abcdefghijklmnopqrs';

/** 76 legal moves without captures: Black fills rows c and d, White rows p and q */
function longMoves(): string {
  const moves: string[] = [];
  for (const [b, w] of [['c', 'q'], ['d', 'p']]) {
    for (const x of COLS) moves.push(`;B[${x}${b}];W[${x}${w}]`);
  }
  return moves.join('');
}

const HEADER = 'PB[Alphago]BR[9p]PW[Lee Sedol]WR[9p]EV[Test Cup]RO[Final 1]KM[7.5]RE[W+R]';
const OPTS = { id: 'test-1', sourceUrl: 'https://example.org/Test/1.sgf', displayNames: { Alphago: 'AlphaGo' } };

describe('normalizeGame', () => {
  it('writes a clean SGF with source and returns the index entry', () => {
    const text = `(;${HEADER}DT[2016-03-09,10]C[Comment]${longMoves()})`;
    const { sgf, entry } = normalizeGame(text, OPTS);
    expect(sgf).toContain('CA[UTF-8]');
    expect(sgf).toContain('SZ[19]');
    expect(sgf).toContain('SO[https://example.org/Test/1.sgf]');
    expect(sgf).toContain('DT[2016-03-09]');
    expect(sgf).not.toContain('C[');
    const reparsed = parseGame(sgf);
    expect(reparsed.moves).toHaveLength(76);
    expect(reparsed.meta.black.name).toBe('AlphaGo');
    expect(entry).toEqual({
      id: 'test-1',
      black: 'AlphaGo',
      blackRank: '9p',
      white: 'Lee Sedol',
      whiteRank: '9p',
      date: '2016-03-09',
      year: 2016,
      event: 'Test Cup',
      round: 'Final 1',
      result: 'W+R',
      komi: 7.5,
      handicap: 0,
      moves: 76,
      source: 'https://example.org/Test/1.sgf',
      place: undefined,
    });
  });

  it('writes compactly: header on one line, then ten moves per line', () => {
    const { sgf } = normalizeGame(`(;${HEADER}DT[2016-03-09]${longMoves()})`, OPTS);
    const lines = sgf.split('\n');
    expect(lines[0]).toMatch(/^\(;GM\[1\]/);
    expect(lines[1]).toBe(';B[ac];W[aq];B[bc];W[bq];B[cc];W[cq];B[dc];W[dq];B[ec];W[eq]');
    expect(lines).toHaveLength(1 + 8);
  });

  it('removes variations and keeps only the main line', () => {
    const text = `(;${HEADER}DT[2016-03-09]${longMoves()}(;B[jj])(;B[kk]))`;
    const reparsed = parseGame(normalizeGame(text, OPTS).sgf);
    expect(reparsed.moves).toHaveLength(77);
    expect(reparsed.moves[76].vertex).toEqual([9, 9]);
  });

  it('rejects files derived from GoGoD', () => {
    expect(() => normalizeGame(`(;US[GoGoD95]${HEADER}DT[1990]${longMoves()})`, OPTS)).toThrow(RejectedGame);
  });

  it('rejects games that are too short', () => {
    expect(() => normalizeGame(`(;${HEADER}DT[1990];B[pd];W[dd])`, OPTS)).toThrow(/moves/);
  });

  it('rejects other board sizes', () => {
    expect(() => normalizeGame(`(;SZ[13]${HEADER}DT[1990];B[aa])`, OPTS)).toThrow(/board size/);
  });

  it('rejects games with an illegal move', () => {
    expect(() => normalizeGame(`(;${HEADER}DT[1990]${longMoves()};B[aq])`, OPTS)).toThrow(/illegal/);
  });

  it('uses the default date when the file has none, otherwise rejects', () => {
    const text = `(;${HEADER}${longMoves()})`;
    expect(normalizeGame(text, { ...OPTS, defaultDate: '2017-05-27' }).entry.year).toBe(2017);
    expect(() => normalizeGame(text, OPTS)).toThrow(/date/);
  });
});
