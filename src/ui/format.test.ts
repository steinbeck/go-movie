import { describe, expect, it } from 'vitest';
import { eventLabel, formatDate, formatPlayer } from './format.ts';

describe('format', () => {
  it('formatiert Spieler mit Rang', () => {
    expect(formatPlayer('Shin Jinseo', '9p')).toBe('Shin Jinseo (9p)');
    expect(formatPlayer('AlphaGo')).toBe('AlphaGo');
  });

  it('formatiert Turnier und Runde', () => {
    expect(eventLabel('7th Kisei Title', '3')).toBe('7th Kisei Title, Partie 3');
    expect(eventLabel('1st Ing Cup', 'Final 2')).toBe('1st Ing Cup, Final 2');
    expect(eventLabel('AlphaGo selfplay')).toBe('AlphaGo selfplay');
    expect(eventLabel(undefined, undefined)).toBe('');
  });

  it('formatiert Datumsangaben auf Deutsch', () => {
    expect(formatDate('1983-01-13')).toBe('13. Januar 1983');
    expect(formatDate('1983-03')).toBe('März 1983');
    expect(formatDate('1983')).toBe('1983');
    expect(formatDate(undefined)).toBe('');
  });
});
