// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LangContext, langState } from '../i18n/context.ts';
import type { IndexEntry } from '../library/types.ts';
import { GameList } from './GameList.tsx';

afterEach(cleanup);

const game: IndexEntry = {
  id: 'kisei-title-kis-1983-7',
  black: 'Cho Chikun',
  blackRank: '9p',
  white: 'Fujisawa Shuko',
  whiteRank: 'Kisei',
  date: '1983-03-10',
  year: 1983,
  event: '7th Kisei Title',
  round: '7',
  result: 'B+R',
  handicap: 0,
  moves: 211,
  collections: ['kisei-1983'],
  source: 'x',
};
const noMarks = { favorites: new Set<string>(), seen: new Set<string>() };

describe('GameList', () => {
  it('shows players, year, tournament and result and links to the game', () => {
    render(<GameList games={[game]} marks={{ favorites: new Set(), seen: new Set([game.id]) }} onToggleFavorite={() => {}} />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('#/g/kisei-title-kis-1983-7');
    expect(link.textContent).toContain('Cho Chikun (9p)');
    expect(link.textContent).toContain('1983 · 7th Kisei Title, Game 7 · Black wins by resignation');
    expect(screen.getByLabelText('Seen')).toBeTruthy();
  });

  it('reports a click on the favourite star', () => {
    const onToggle = vi.fn();
    render(<GameList games={[game]} marks={noMarks} onToggleFavorite={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add to favourites' }));
    expect(onToggle).toHaveBeenCalledWith(game.id);
  });

  it('says so when the list is empty', () => {
    render(<GameList games={[]} marks={noMarks} onToggleFavorite={() => {}} />);
    expect(screen.getByText('No game matches these filters.')).toBeTruthy();
  });

  it('speaks German when German is chosen', () => {
    render(
      <LangContext.Provider value={langState('de')}>
        <GameList games={[game]} marks={noMarks} onToggleFavorite={() => {}} />
      </LangContext.Provider>,
    );
    expect(screen.getByRole('link').textContent).toContain('7th Kisei Title, Partie 7 · Schwarz gewinnt durch Aufgabe');
    expect(screen.getByRole('button', { name: 'Zu den Favoriten' })).toBeTruthy();
  });
});
