import { describe, expect, it } from 'vitest';
import { eventLabel, formatDate, formatNumber, formatPlayer, sgfFileName } from './format.ts';

describe('format', () => {
  it('formats a player with rank', () => {
    expect(formatPlayer('Shin Jinseo', '9p')).toBe('Shin Jinseo (9p)');
    expect(formatPlayer('AlphaGo')).toBe('AlphaGo');
  });

  it('formats tournament and round', () => {
    expect(eventLabel('7th Kisei Title', '3', 'en')).toBe('7th Kisei Title, Game 3');
    expect(eventLabel('7th Kisei Title', '3', 'de')).toBe('7th Kisei Title, Partie 3');
    expect(eventLabel('1st Ing Cup', 'Final 2', 'en')).toBe('1st Ing Cup, Final 2');
    expect(eventLabel('AlphaGo selfplay', undefined, 'en')).toBe('AlphaGo selfplay');
    expect(eventLabel(undefined, undefined, 'en')).toBe('');
  });

  it('formats dates in English and German', () => {
    expect(formatDate('1983-01-13', 'en')).toBe('13 January 1983');
    expect(formatDate('1983-01-13', 'de')).toBe('13. Januar 1983');
    expect(formatDate('1983-03', 'en')).toBe('March 1983');
    expect(formatDate('1983-03', 'de')).toBe('März 1983');
    expect(formatDate('1983', 'en')).toBe('1983');
    expect(formatDate(undefined, 'en')).toBe('');
  });

  it('formats numbers for the language', () => {
    expect(formatNumber(6.5, 'en')).toBe('6.5');
    expect(formatNumber(6.5, 'de')).toBe('6,5');
  });

  it('builds a readable SGF file name', () => {
    expect(sgfFileName('2016-01-14', 'Yamashita Keigo', 'Iyama Yuta')).toBe('2016-01-14 Yamashita Keigo vs Iyama Yuta.sgf');
    expect(sgfFileName(undefined, 'AlphaGo', 'AlphaGo')).toBe('AlphaGo vs AlphaGo.sgf');
  });

  it('removes characters that file systems do not allow', () => {
    expect(sgfFileName('2001', 'A/B', 'C:D?')).toBe('2001 A-B vs C-D-.sgf');
  });
});
