import { describe, expect, it } from 'vitest';
import { describeResult } from './result.ts';

describe('describeResult', () => {
  it.each([
    ['B+R', 'Schwarz gewinnt durch Aufgabe'],
    ['W+Resign', 'Weiß gewinnt durch Aufgabe'],
    ['W+0.5', 'Weiß gewinnt mit 0,5 Punkten'],
    ['B+1', 'Schwarz gewinnt mit 1 Punkt'],
    ['B+12.5', 'Schwarz gewinnt mit 12,5 Punkten'],
    ['W+T', 'Weiß gewinnt durch Zeitüberschreitung'],
    ['B+F', 'Schwarz gewinnt kampflos'],
    ['B+', 'Schwarz gewinnt'],
    ['Jigo', 'Unentschieden (Jigo)'],
    ['0', 'Unentschieden (Jigo)'],
    ['Void', 'Ohne Ergebnis'],
    ['Unfin', 'Nicht zu Ende gespielt'],
    ['?', 'Nicht zu Ende gespielt'],
  ])('%s → %s', (raw, expected) => {
    expect(describeResult(raw)).toBe(expected);
  });

  it('meldet fehlendes Ergebnis', () => {
    expect(describeResult(undefined)).toBe('Ergebnis unbekannt');
  });

  it('gibt Unbekanntes unverändert zurück', () => {
    expect(describeResult('Black wins by 3')).toBe('Black wins by 3');
  });
});
