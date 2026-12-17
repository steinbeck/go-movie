import { describe, expect, it, vi } from 'vitest';
import { gameUrl, LoadError, loadGameText, loadLibrary } from './data.ts';

const ok = (body: unknown) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200 });

async function errorCode(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (e) {
    return e instanceof LoadError ? e.code : `not a LoadError: ${String(e)}`;
  }
  return 'no error';
}

describe('loadLibrary', () => {
  it('loads index and collections below the base path', async () => {
    const fetchFn = vi.fn(async (url: string) => (url.endsWith('index.json') ? ok([{ id: 'a' }]) : ok([{ id: 'c' }])));
    const lib = await loadLibrary(fetchFn as unknown as typeof fetch);
    expect(lib.games).toEqual([{ id: 'a' }]);
    expect(lib.collections).toEqual([{ id: 'c' }]);
    expect(fetchFn).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}data/index.json`);
  });

  it('reports a server error as library-failed', async () => {
    const fetchFn = vi.fn(async () => new Response('', { status: 500 }));
    expect(await errorCode(loadLibrary(fetchFn as unknown as typeof fetch))).toBe('library-failed');
  });

  it('reports a network failure as library-failed instead of the browser text', async () => {
    const fetchFn = vi.fn(async () => {
      throw new TypeError('Load failed');
    });
    expect(await errorCode(loadLibrary(fetchFn as unknown as typeof fetch))).toBe('library-failed');
  });
});

describe('loadGameText', () => {
  it('loads the SGF of a game', async () => {
    const fetchFn = vi.fn(async () => ok('(;B[pd])'));
    expect(await loadGameText('x-1', fetchFn as unknown as typeof fetch)).toBe('(;B[pd])');
    expect(fetchFn).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}games/x-1.sgf`);
  });

  it('recognises an unknown game even if the server returns the start page instead of 404', async () => {
    const fetchFn = vi.fn(async () => new Response('<!doctype html><html></html>', { status: 200, headers: { 'content-type': 'text/html' } }));
    expect(await errorCode(loadGameText('missing', fetchFn as unknown as typeof fetch))).toBe('game-not-found');
  });

  it('reports a 404 as game-not-found', async () => {
    const fetchFn = vi.fn(async () => new Response('', { status: 404 }));
    expect(await errorCode(loadGameText('missing', fetchFn as unknown as typeof fetch))).toBe('game-not-found');
  });

  it('reports a network failure as game-failed', async () => {
    const fetchFn = vi.fn(async () => {
      throw new TypeError('Load failed');
    });
    expect(await errorCode(loadGameText('x-1', fetchFn as unknown as typeof fetch))).toBe('game-failed');
  });
});

describe('gameUrl', () => {
  it('points to the SGF file below the base path', () => {
    expect(gameUrl('kisei-title-kis-2016-1')).toBe(`${import.meta.env.BASE_URL}games/kisei-title-kis-2016-1.sgf`);
  });
});
