import { describe, expect, it } from 'vitest';
import { describeResult } from './result.ts';

describe('describeResult in English', () => {
  it.each([
    ['B+R', 'Black wins by resignation'],
    ['W+Resign', 'White wins by resignation'],
    ['W+0.5', 'White wins by 0.5 points'],
    ['B+1', 'Black wins by 1 point'],
    ['B+12.5', 'Black wins by 12.5 points'],
    ['W+T', 'White wins on time'],
    ['B+F', 'Black wins by forfeit'],
    ['B+', 'Black wins'],
    ['Jigo', 'Draw (jigo)'],
    ['0', 'Draw (jigo)'],
    ['Void', 'No result'],
    ['Unfin', 'Unfinished'],
    ['?', 'Unfinished'],
  ])('%s → %s', (raw, expected) => {
    expect(describeResult(raw, 'en')).toBe(expected);
  });

  it('uses English by default', () => {
    expect(describeResult('B+R')).toBe('Black wins by resignation');
  });

  it('reports a missing result', () => {
    expect(describeResult(undefined, 'en')).toBe('Result unknown');
  });

  it('returns anything unknown unchanged', () => {
    expect(describeResult('Black wins by 3', 'en')).toBe('Black wins by 3');
  });
});

describe('describeResult in German', () => {
  it.each([
    ['B+R', 'Schwarz gewinnt durch Aufgabe'],
    ['W+0.5', 'Weiß gewinnt mit 0,5 Punkten'],
    ['B+1', 'Schwarz gewinnt mit 1 Punkt'],
    ['W+T', 'Weiß gewinnt durch Zeitüberschreitung'],
    ['Jigo', 'Unentschieden (Jigo)'],
    [undefined, 'Ergebnis unbekannt'],
  ])('%s → %s', (raw, expected) => {
    expect(describeResult(raw, 'de')).toBe(expected);
  });
});
