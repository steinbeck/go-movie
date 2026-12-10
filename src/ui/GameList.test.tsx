// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IndexEntry } from '../library/types.ts';
import { GameList } from './GameList.tsx';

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

afterEach(cleanup);

describe('GameList', () => {
  it('zeigt Spieler, Jahr, Turnier und Ergebnis und verlinkt die Partie', () => {
    render(<GameList games={[game]} marks={{ favorites: new Set(), seen: new Set([game.id]) }} onToggleFavorite={() => {}} />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('#/g/kisei-title-kis-1983-7');
    expect(link.textContent).toContain('Cho Chikun (9p)');
    expect(link.textContent).toContain('1983 · 7th Kisei Title, Partie 7 · Schwarz gewinnt durch Aufgabe');
    expect(screen.getByLabelText('Gesehen')).toBeTruthy();
  });

  it('meldet den Favoriten-Klick', () => {
    const onToggle = vi.fn();
    render(<GameList games={[game]} marks={{ favorites: new Set(), seen: new Set() }} onToggleFavorite={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Zu den Favoriten' }));
    expect(onToggle).toHaveBeenCalledWith(game.id);
  });

  it('zeigt einen Hinweis bei leerer Liste', () => {
    render(<GameList games={[]} marks={{ favorites: new Set(), seen: new Set() }} onToggleFavorite={() => {}} />);
    expect(screen.getByText('Keine Partie passt zu diesen Filtern.')).toBeTruthy();
  });
});
