// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import type { Library } from '../library/types.ts';
import { createStore, memoryBackend } from '../storage/storage.ts';
import { HomeView } from './HomeView.tsx';

const library: Library = {
  games: [
    { id: 'g1', black: 'A', white: 'B', date: '1955-05-06', year: 1955, event: 'Honinbo', handicap: 0, moves: 180, collections: ['c1'], source: 'x' },
  ],
  collections: [{ id: 'c1', title: 'Takagawa', blurb: 'Ausgewogen.', games: ['g1'] }],
};
const marks = { favorites: new Set<string>(), seen: new Set<string>() };

afterEach(cleanup);

describe('HomeView', () => {
  it('zeigt die Sammlungen', () => {
    render(<HomeView library={library} marks={marks} store={createStore(memoryBackend())} />);
    expect(screen.getByText('Takagawa')).toBeTruthy();
    expect(screen.getByText('1 Partie · 0 gesehen')).toBeTruthy();
  });

  it('zeigt „Weiterschauen“ für die zuletzt gespielte Partie', () => {
    const store = createStore(memoryBackend());
    store.setLast({ id: 'g1', index: 42 });
    render(<HomeView library={library} marks={marks} store={store} />);
    expect(screen.getByText('Weiterschauen')).toBeTruthy();
    expect(screen.getByText(/Zug 42 \/ 180/)).toBeTruthy();
  });

  it('stürzt nicht ab, wenn die zuletzt gespielte Partie nicht mehr existiert', () => {
    const store = createStore(memoryBackend());
    store.setLast({ id: 'gibt-es-nicht', index: 3 });
    render(<HomeView library={library} marks={marks} store={store} />);
    expect(screen.queryByText('Weiterschauen')).toBeNull();
    expect(screen.getByText('Takagawa')).toBeTruthy();
  });
});
