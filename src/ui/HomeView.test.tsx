// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { LangContext, langState } from '../i18n/context.ts';
import type { Library } from '../library/types.ts';
import { createStore, memoryBackend } from '../storage/storage.ts';
import { HomeView } from './HomeView.tsx';

afterEach(cleanup);

const library: Library = {
  games: [
    { id: 'g1', black: 'A', white: 'B', date: '1955-05-06', year: 1955, event: 'Honinbo', handicap: 0, moves: 180, collections: ['c1'], source: 'x' },
  ],
  collections: [
    {
      id: 'c1',
      title: { en: 'Takagawa: nine years', de: 'Takagawa: neun Jahre' },
      blurb: { en: 'Balanced.', de: 'Ausgewogen.' },
      games: ['g1'],
    },
  ],
};
const marks = { favorites: new Set<string>(), seen: new Set<string>() };

describe('HomeView', () => {
  it('shows the collections in English by default', () => {
    render(<HomeView library={library} marks={marks} store={createStore(memoryBackend())} />);
    expect(screen.getByText('Takagawa: nine years')).toBeTruthy();
    expect(screen.getByText('Balanced.')).toBeTruthy();
    expect(screen.getByText('1 game · 0 seen')).toBeTruthy();
  });

  it('shows "Continue watching" for the last game played', () => {
    const store = createStore(memoryBackend());
    store.setLast({ id: 'g1', index: 42 });
    render(<HomeView library={library} marks={marks} store={store} />);
    expect(screen.getByText('Continue watching')).toBeTruthy();
    expect(screen.getByText(/Move 42 \/ 180/)).toBeTruthy();
  });

  it('does not crash when the last game played no longer exists', () => {
    const store = createStore(memoryBackend());
    store.setLast({ id: 'missing', index: 3 });
    render(<HomeView library={library} marks={marks} store={store} />);
    expect(screen.queryByText('Continue watching')).toBeNull();
    expect(screen.getByText('Takagawa: nine years')).toBeTruthy();
  });

  it('shows German titles and texts when German is chosen', () => {
    const store = createStore(memoryBackend());
    store.setLast({ id: 'g1', index: 42 });
    render(
      <LangContext.Provider value={langState('de')}>
        <HomeView library={library} marks={marks} store={store} />
      </LangContext.Provider>,
    );
    expect(screen.getByText('Takagawa: neun Jahre')).toBeTruthy();
    expect(screen.getByText('1 Partie · 0 gesehen')).toBeTruthy();
    expect(screen.getByText('Weiterschauen')).toBeTruthy();
  });
});
