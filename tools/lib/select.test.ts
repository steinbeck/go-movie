import { describe, expect, it } from 'vitest';
import { globToRegExp } from './glob.ts';
import { applyLimit, candidatePaths, involves, isFinal, matchesRule } from './select.ts';

const PATHS = [
  'Samsung/27/F1.sgf',
  'Samsung/27/F2.sgf',
  'Samsung/27/T01.sgf',
  'AlphaGo/LeeSedol/1.sgf',
  'AlphaGo/LeeSedol/1c.sgf',
  'Ing/01/13.sgf',
];

const entry = (black: string, white: string, year: number, round?: string) => ({
  id: 'x',
  black,
  white,
  date: `${year}-01-01`,
  year,
  round,
  handicap: 0,
  moves: 200,
  source: 's',
});

describe('candidatePaths', () => {
  it('verbindet Muster und ausdrückliche Dateien, Ausschlüsse greifen', () => {
    const exclude = [globToRegExp('AlphaGo/**/*c.sgf')];
    expect(candidatePaths({ glob: 'AlphaGo/LeeSedol/*.sgf' }, PATHS, exclude)).toEqual(['AlphaGo/LeeSedol/1.sgf']);
    expect(candidatePaths({ glob: 'Samsung/*/F*.sgf', files: ['Ing/01/13.sgf'] }, PATHS, exclude)).toEqual([
      'Ing/01/13.sgf',
      'Samsung/27/F1.sgf',
      'Samsung/27/F2.sgf',
    ]);
  });
});

describe('isFinal', () => {
  it('erkennt Finals am Dateinamen oder an der Runde', () => {
    expect(isFinal('Samsung/27/F1.sgf', undefined)).toBe(true);
    expect(isFinal('Ing/01/13.sgf', 'Final 1')).toBe(true);
    expect(isFinal('Ing/01/10.sgf', 'Semi-final 1')).toBe(false);
    expect(isFinal('Samsung/27/T01.sgf', '1')).toBe(false);
  });
});

describe('matchesRule', () => {
  it('prüft Spieler (akzenttolerant), Jahre und Finals', () => {
    const e = entry('Lee Changho', 'Cho Hunhyun', 1996, 'Final 2');
    expect(involves(e, 'lee changho')).toBe(true);
    expect(matchesRule('Ing/03/F2.sgf', e, { player: 'Cho Hunhyun', yearFrom: 1990, yearTo: 1999, finalsOnly: true })).toBe(true);
    expect(matchesRule('Ing/03/F2.sgf', e, { player: 'Lee Sedol' })).toBe(false);
    expect(matchesRule('Ing/03/F2.sgf', e, { yearFrom: 2000 })).toBe(false);
    expect(matchesRule('Ing/03/F2.sgf', e, { yearTo: 1990 })).toBe(false);
  });
});

describe('applyLimit', () => {
  const items = (years: number[]) => years.map((year, i) => ({ path: `${year}-${i}`, entry: entry('a', 'b', year) }));

  it('gibt ohne Obergrenze alles chronologisch zurück', () => {
    expect(applyLimit(items([2001, 1999, 2005, 2003])).map((i) => i.entry.year)).toEqual([1999, 2001, 2003, 2005]);
  });

  it('verteilt die Auswahl bei Überzahl gleichmäßig über den ganzen Zeitraum', () => {
    const years = [1989, 1989, 1990, 1990, 1991, 1991, 1992, 1992, 1993, 1993, 1994, 1994, 1995, 1995, 1996, 1996, 1997, 1997, 1998, 1998];
    const chosen = applyLimit(items(years), 5).map((i) => i.entry.year);
    expect(chosen).toHaveLength(5);
    expect(chosen[0]).toBe(1989);
    expect(chosen[4]).toBe(1998);
    expect(new Set(chosen).size).toBe(5);
  });

  it('nimmt bei Obergrenze 1 die erste Partie', () => {
    expect(applyLimit(items([2003, 2001]), 1).map((i) => i.entry.year)).toEqual([2001]);
  });
});
