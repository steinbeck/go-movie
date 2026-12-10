import { describe, expect, it } from 'vitest';
import { hrefFor, parseHash, type Route } from './router.ts';

describe('Router', () => {
  it.each<[string, Route]>([
    ['', { name: 'home' }],
    ['#/', { name: 'home' }],
    ['#/all', { name: 'all' }],
    ['#/about', { name: 'about' }],
    ['#/c/kisei-1983', { name: 'collection', id: 'kisei-1983' }],
    ['#/g/kisei-title-kis-1983-1', { name: 'game', id: 'kisei-title-kis-1983-1' }],
    ['#/g/', { name: 'home' }],
    ['#/irgendwas', { name: 'home' }],
    ['#/g/%E0%A4%A', { name: 'home' }],
  ])('%s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('erzeugt Adressen, die wieder gelesen werden', () => {
    const routes: Route[] = [{ name: 'home' }, { name: 'all' }, { name: 'about' }, { name: 'collection', id: 'a b' }, { name: 'game', id: 'x-1' }];
    for (const route of routes) expect(parseHash(hrefFor(route))).toEqual(route);
  });
});
