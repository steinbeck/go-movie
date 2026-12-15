import { DEFAULT_LANG, isLang, type Lang } from '../i18n/lang.ts';
import { clampSpeed } from '../player/player.ts';

export interface KeyValue {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export function memoryBackend(): KeyValue {
  const map = new Map<string, string>();
  return {
    get: (key) => map.get(key) ?? null,
    set: (key, value) => {
      map.set(key, value);
    },
  };
}

/** localStorage, falling back to memory when the browser blocks it */
export function browserBackend(): KeyValue {
  const fallback = memoryBackend();
  return {
    get(key) {
      try {
        return window.localStorage.getItem(key) ?? fallback.get(key);
      } catch {
        return fallback.get(key);
      }
    },
    set(key, value) {
      fallback.set(key, value);
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // blocked or full: keep it for this session only
      }
    },
  };
}

export interface Prefs {
  speedMs: number;
  loop: boolean;
  sound: boolean;
}

export const DEFAULT_PREFS: Prefs = { speedMs: 2000, loop: true, sound: true };

export interface LastGame {
  id: string;
  index: number;
}

export interface Store {
  getPrefs(): Prefs;
  setPrefs(patch: Partial<Prefs>): Prefs;
  getLang(): Lang;
  setLang(lang: Lang): void;
  getFavorites(): Set<string>;
  toggleFavorite(id: string): Set<string>;
  getSeen(): Set<string>;
  markSeen(id: string): Set<string>;
  getLast(): LastGame | null;
  setLast(last: LastGame): void;
}

const PREFIX = 'go-movie:v1:';

export function createStore(kv: KeyValue): Store {
  const read = (key: string): unknown => {
    const raw = kv.get(PREFIX + key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };
  const write = (key: string, value: unknown) => kv.set(PREFIX + key, JSON.stringify(value));
  const readSet = (key: string): Set<string> => {
    const value = read(key);
    return new Set(Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : []);
  };

  const getPrefs = (): Prefs => {
    const v = read('prefs') as Partial<Record<keyof Prefs, unknown>> | null;
    return {
      speedMs: typeof v?.speedMs === 'number' && Number.isFinite(v.speedMs) ? clampSpeed(v.speedMs) : DEFAULT_PREFS.speedMs,
      loop: typeof v?.loop === 'boolean' ? v.loop : DEFAULT_PREFS.loop,
      sound: typeof v?.sound === 'boolean' ? v.sound : DEFAULT_PREFS.sound,
    };
  };

  return {
    getPrefs,
    setPrefs(patch) {
      const next = { ...getPrefs(), ...patch };
      write('prefs', next);
      return next;
    },
    getLang() {
      const value = read('lang');
      return isLang(value) ? value : DEFAULT_LANG;
    },
    setLang(lang) {
      write('lang', lang);
    },
    getFavorites: () => readSet('favorites'),
    toggleFavorite(id) {
      const set = readSet('favorites');
      if (set.has(id)) set.delete(id);
      else set.add(id);
      write('favorites', [...set]);
      return set;
    },
    getSeen: () => readSet('seen'),
    markSeen(id) {
      const set = readSet('seen');
      set.add(id);
      write('seen', [...set]);
      return set;
    },
    getLast() {
      const v = read('last') as { id?: unknown; index?: unknown } | null;
      return typeof v?.id === 'string' && typeof v.index === 'number' ? { id: v.id, index: v.index } : null;
    },
    setLast(last) {
      write('last', last);
    },
  };
}
