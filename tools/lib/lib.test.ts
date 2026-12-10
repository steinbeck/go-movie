import { describe, expect, it } from 'vitest';
import { normalizeDate } from './dates.ts';
import { decodeSgf } from './decode.ts';
import { globToRegExp } from './glob.ts';
import { idFromPath } from './ids.ts';

describe('decodeSgf', () => {
  it('liest UTF-8', () => {
    expect(decodeSgf(new TextEncoder().encode('(;PB[Tenpō])'))).toBe('(;PB[Tenpō])');
  });

  it('fällt bei ungültigem UTF-8 auf Latin-1 zurück', () => {
    const latin1 = Uint8Array.from([0x28, 0x3b, 0x50, 0x42, 0x5b, 0x53, 0x68, 0xfb, 0x6b, 0x6f, 0x5d, 0x29]);
    expect(decodeSgf(latin1)).toBe('(;PB[Shûko])');
  });

  it('beachtet ein angegebenes CA, wenn UTF-8 nicht passt', () => {
    const gb = Uint8Array.from([...new TextEncoder().encode('(;CA[gb2312]PB['), 0xc4, 0xf4, 0x5d, 0x29]);
    expect(decodeSgf(gb)).toBe('(;CA[gb2312]PB[聂])');
  });
});

describe('normalizeDate', () => {
  it.each([
    ['1955-05-06,07', { date: '1955-05-06', year: 1955 }],
    ['1933-10-16..1934-01-29', { date: '1933-10-16', year: 1933 }],
    ['2017-01-01 23:23:09', { date: '2017-01-01', year: 2017 }],
    ['1983-01', { date: '1983-01', year: 1983 }],
    ['1846', { date: '1846', year: 1846 }],
  ])('%s', (raw, expected) => {
    expect(normalizeDate(raw)).toEqual(expected);
  });

  it('liefert null ohne Jahreszahl', () => {
    expect(normalizeDate(undefined)).toBeNull();
    expect(normalizeDate('unbekannt')).toBeNull();
  });
});

describe('idFromPath', () => {
  it('bildet stabile, URL-taugliche IDs', () => {
    expect(idFromPath('Kisei/Title/Kis-1983-1.sgf')).toBe('kisei-title-kis-1983-1');
    expect(idFromPath('AlphaGo/Nature2017/AlphaGo_Zero_40_block_vs_AlphaGo_Master/01.sgf')).toBe(
      'alphago-nature2017-alphago-zero-40-block-vs-alphago-master-01',
    );
  });
});

describe('globToRegExp', () => {
  it('versteht *, ** und ?', () => {
    expect(globToRegExp('Honinbo/Title/Hon-195*.sgf').test('Honinbo/Title/Hon-1955-1.sgf')).toBe(true);
    expect(globToRegExp('Honinbo/Title/Hon-195*.sgf').test('Honinbo/Title/Hon-1965-1.sgf')).toBe(false);
    expect(globToRegExp('Samsung/*/F*.sgf').test('Samsung/27/F1.sgf')).toBe(true);
    expect(globToRegExp('Samsung/*/F*.sgf').test('Samsung/27/x/F1.sgf')).toBe(false);
    expect(globToRegExp('AlphaGo/**/*c.sgf').test('AlphaGo/LeeSedol/1c.sgf')).toBe(true);
    expect(globToRegExp('AlphaGo/**/*c.sgf').test('AlphaGo/LeeSedol/1.sgf')).toBe(false);
    expect(globToRegExp('**/x.sgf').test('x.sgf')).toBe(true);
    expect(globToRegExp('**/x.sgf').test('a/b/x.sgf')).toBe(true);
    expect(globToRegExp('Ing/0?/*.sgf').test('Ing/01/13.sgf')).toBe(true);
  });
});
