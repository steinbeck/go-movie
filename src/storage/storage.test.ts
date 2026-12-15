import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserBackend, createStore, DEFAULT_PREFS, memoryBackend } from './storage.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createStore', () => {
  it('returns defaults for an empty store', () => {
    const store = createStore(memoryBackend());
    expect(store.getPrefs()).toEqual(DEFAULT_PREFS);
    expect(store.getFavorites().size).toBe(0);
    expect(store.getSeen().size).toBe(0);
    expect(store.getLast()).toBeNull();
  });

  it('keeps preferences, favourites, seen games and the last game', () => {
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

  it('ignores broken or unexpected entries', () => {
    const kv = memoryBackend();
    kv.set('go-movie:v1:prefs', '{broken');
    kv.set('go-movie:v1:favorites', '{"a":1}');
    kv.set('go-movie:v1:last', '{"id":5}');
    kv.set('go-movie:v1:seen', '["a", 3, "b"]');
    const store = createStore(kv);
    expect(store.getPrefs()).toEqual(DEFAULT_PREFS);
    expect(store.getFavorites().size).toBe(0);
    expect(store.getLast()).toBeNull();
    expect([...store.getSeen()]).toEqual(['a', 'b']);
  });

  it('clamps a stored speed', () => {
    const kv = memoryBackend();
    kv.set('go-movie:v1:prefs', '{"speedMs": 5}');
    expect(createStore(kv).getPrefs().speedMs).toBe(250);
  });

  it('uses English until another language is chosen, and remembers the choice', () => {
    const kv = memoryBackend();
    expect(createStore(kv).getLang()).toBe('en');
    createStore(kv).setLang('de');
    expect(createStore(kv).getLang()).toBe('de');
  });

  it('falls back to English for an unknown stored language', () => {
    const kv = memoryBackend();
    kv.set('go-movie:v1:lang', '"fr"');
    expect(createStore(kv).getLang()).toBe('en');
  });
});

describe('browserBackend', () => {
  it('keeps working when localStorage throws', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    vi.stubGlobal('window', { localStorage: throwing });
    const store = createStore(browserBackend());
    store.toggleFavorite('x');
    expect(store.getFavorites().has('x')).toBe(true);
  });

  it('works without window (e.g. when pre-rendering)', () => {
    const store = createStore(browserBackend());
    store.markSeen('y');
    expect(store.getSeen().has('y')).toBe(true);
  });
});
