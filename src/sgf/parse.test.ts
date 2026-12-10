import { describe, expect, it } from 'vitest';
import { GameParseError, parseGame } from './parse.ts';

const SAMPLE = `(;GM[1]FF[4]SZ[19]PB[Takagawa Kaku]BR[8p]PW[Hashimoto Utaro]WR[9p]
EV[7th Honinbo Title]RO[1]DT[1952-05-06,07]PC[Tokyo]KM[4.5]RE[B+R]SO[https://example.org/a.sgf]
;B[pd];W[dc];B[];W[tt])`;

describe('parseGame', () => {
  it('liest die Kopfdaten', () => {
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

  it('liest Züge und erkennt Passen als leeren Wert und als tt', () => {
    expect(parseGame(SAMPLE).moves).toEqual([
      { color: 'B', vertex: [15, 3] },
      { color: 'W', vertex: [3, 2] },
      { color: 'B', vertex: null },
      { color: 'W', vertex: null },
    ]);
  });

  it('folgt bei Varianten nur der Hauptlinie', () => {
    const g = parseGame('(;SZ[19];B[pd](;W[dd];B[pp])(;W[dp]))');
    expect(g.moves.map((m) => m.vertex)).toEqual([
      [15, 3],
      [3, 3],
      [15, 15],
    ]);
  });

  it('liest Vorgabesteine, auch in komprimierter Schreibweise', () => {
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

  it('nimmt 19x19 an, wenn SZ fehlt, und nutzt DTX, wenn DT fehlt', () => {
    const g = parseGame('(;PB[A]PW[B]DTX[1846-09-11];B[pd])');
    expect(g.size).toBe(19);
    expect(g.meta.date).toBe('1846-09-11');
  });

  it('setzt Ersatznamen, wenn keine Spieler angegeben sind', () => {
    const g = parseGame('(;SZ[19];B[pd])');
    expect(g.meta.black.name).toBe('Schwarz');
    expect(g.meta.white.name).toBe('Weiß');
  });

  it('wirft GameParseError bei einer Datei ohne Partie', () => {
    expect(() => parseGame('kein sgf')).toThrow(GameParseError);
  });

  it('wirft GameParseError bei einer Koordinate außerhalb des Bretts', () => {
    expect(() => parseGame('(;SZ[9];B[pd])')).toThrow(GameParseError);
  });
});
