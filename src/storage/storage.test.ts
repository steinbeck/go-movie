import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserBackend, createStore, DEFAULT_PREFS, memoryBackend } from './storage.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createStore', () => {
  it('liefert Standardwerte bei leerem Speicher', () => {
    const store = createStore(memoryBackend());
    expect(store.getPrefs()).toEqual(DEFAULT_PREFS);
    expect(store.getFavorites().size).toBe(0);
    expect(store.getSeen().size).toBe(0);
    expect(store.getLast()).toBeNull();
  });

  it('speichert Einstellungen, Favoriten, gesehen und die letzte Partie', () => {
    const kv = memoryBackend();
    const store = createStore(kv);
    store.setPrefs({ speedMs: 800, sound: false });
    store.toggleFavorite('a');
    store.toggleFavorite('b');
    store.toggleFavorite('a');
    store.markSeen('c');
    store.setLast({ id: 'c', index: 42 });

    const again = createStore(kv);
    expect(again.getPrefs()).toEqual({ speedMs: 800, loop: true, sound: false });
    expect([...again.getFavorites()]).toEqual(['b']);
    expect([...again.getSeen()]).toEqual(['c']);
    expect(again.getLast()).toEqual({ id: 'c', index: 42 });
  });

  it('ignoriert kaputte oder unpassende Einträge', () => {
    const kv = memoryBackend();
    kv.set('go-movie:v1:prefs', '{kaputt');
    kv.set('go-movie:v1:favorites', '{"a":1}');
    kv.set('go-movie:v1:last', '{"id":5}');
    kv.set('go-movie:v1:seen', '["a", 3, "b"]');
    const store = createStore(kv);
    expect(store.getPrefs()).toEqual(DEFAULT_PREFS);
    expect(store.getFavorites().size).toBe(0);
    expect(store.getLast()).toBeNull();
    expect([...store.getSeen()]).toEqual(['a', 'b']);
  });

  it('begrenzt ein gespeichertes Tempo', () => {
    const kv = memoryBackend();
    kv.set('go-movie:v1:prefs', '{"speedMs": 5}');
    expect(createStore(kv).getPrefs().speedMs).toBe(250);
  });
});

describe('browserBackend', () => {
  it('funktioniert weiter, wenn localStorage Fehler wirft', () => {
    const throwing = {
      getItem: () => {
        throw new Error('gesperrt');
      },
      setItem: () => {
        throw new Error('gesperrt');
      },
    };
    vi.stubGlobal('window', { localStorage: throwing });
    const store = createStore(browserBackend());
    store.toggleFavorite('x');
    expect(store.getFavorites().has('x')).toBe(true);
  });

  it('funktioniert ohne window (z.B. beim Vorrendern)', () => {
    const store = createStore(browserBackend());
    store.markSeen('y');
    expect(store.getSeen().has('y')).toBe(true);
  });
});
