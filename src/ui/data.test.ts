import { describe, expect, it, vi } from 'vitest';
import { loadGameText, loadLibrary } from './data.ts';

const ok = (body: unknown) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200 });

describe('loadLibrary', () => {
  it('lädt Index und Sammlungen unter dem Basis-Pfad', async () => {
    const fetchFn = vi.fn(async (url: string) => (url.endsWith('index.json') ? ok([{ id: 'a' }]) : ok([{ id: 'c' }])));
    const lib = await loadLibrary(fetchFn as unknown as typeof fetch);
    expect(lib.games).toEqual([{ id: 'a' }]);
    expect(lib.collections).toEqual([{ id: 'c' }]);
    expect(fetchFn).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}data/index.json`);
  });

  it('meldet einen Ladefehler auf Deutsch', async () => {
    const fetchFn = vi.fn(async () => new Response('', { status: 500 }));
    await expect(loadLibrary(fetchFn as unknown as typeof fetch)).rejects.toThrow('Die Partienliste konnte nicht geladen werden');
  });
});

describe('loadGameText', () => {
  it('lädt die SGF einer Partie', async () => {
    const fetchFn = vi.fn(async () => ok('(;B[pd])'));
    expect(await loadGameText('x-1', fetchFn as unknown as typeof fetch)).toBe('(;B[pd])');
    expect(fetchFn).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}games/x-1.sgf`);
  });

  it('erkennt eine unbekannte Partie auch, wenn der Server die Startseite statt 404 liefert', async () => {
    const fetchFn = vi.fn(async () => new Response('<!doctype html><html></html>', { status: 200, headers: { 'content-type': 'text/html' } }));
    await expect(loadGameText('gibt-es-nicht', fetchFn as unknown as typeof fetch)).rejects.toThrow(
      'Diese Partie gibt es in der Sammlung nicht',
    );
  });

  it('meldet eine unbekannte Partie verständlich', async () => {
    const fetchFn = vi.fn(async () => new Response('', { status: 404 }));
    await expect(loadGameText('gibt-es-nicht', fetchFn as unknown as typeof fetch)).rejects.toThrow(
      'Diese Partie gibt es in der Sammlung nicht',
    );
  });
});
