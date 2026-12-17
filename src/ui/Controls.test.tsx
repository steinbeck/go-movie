// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LangContext, langState } from '../i18n/context.ts';
import { Controls, type ControlsProps } from './Controls.tsx';

afterEach(cleanup);

function props(overrides: Partial<ControlsProps> = {}): ControlsProps {
  return {
    state: { index: 10, total: 200, phase: 'paused', speedMs: 2000, loop: true },
    prefs: { speedMs: 2000, loop: true, sound: false },
    favorite: false,
    download: { url: '/go-movie/games/x-1.sgf', fileName: '2016-01-14 A vs B.sgf' },
    onToggle: vi.fn(),
    onStep: vi.fn(),
    onSeek: vi.fn(),
    onStart: vi.fn(),
    onEnd: vi.fn(),
    onSpeed: vi.fn(),
    onLoop: vi.fn(),
    onSound: vi.fn(),
    onFavorite: vi.fn(),
    ...overrides,
  };
}

describe('Controls', () => {
  it('shows Play while paused and Pause while playing', () => {
    const { rerender } = render(<Controls {...props()} />);
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    rerender(<Controls {...props({ state: { index: 10, total: 200, phase: 'playing', speedMs: 2000, loop: true } })} />);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
  });

  it('passes the controls on', () => {
    const p = props();
    render(<Controls {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next move' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous move' }));
    fireEvent.click(screen.getByRole('button', { name: 'To the start' }));
    fireEvent.click(screen.getByRole('button', { name: 'To the end' }));
    fireEvent.click(screen.getByRole('button', { name: /Loop/ }));
    fireEvent.click(screen.getByRole('button', { name: /Sound/ }));
    fireEvent.click(screen.getByRole('button', { name: /Favourite/ }));
    expect(p.onStep).toHaveBeenNthCalledWith(1, 1);
    expect(p.onStep).toHaveBeenNthCalledWith(2, -1);
    expect(p.onStart).toHaveBeenCalled();
    expect(p.onEnd).toHaveBeenCalled();
    expect(p.onLoop).toHaveBeenCalled();
    expect(p.onSound).toHaveBeenCalled();
    expect(p.onFavorite).toHaveBeenCalled();
  });

  it('jumps with the move slider and shows the speed', () => {
    const p = props();
    render(<Controls {...p} />);
    fireEvent.input(screen.getByLabelText('Choose move'), { target: { value: '57' } });
    expect(p.onSeek).toHaveBeenCalledWith(57);
    expect(screen.getByText('2.0 s per move')).toBeTruthy();
  });

  it('shows the speed in German when German is chosen', () => {
    render(
      <LangContext.Provider value={langState('de')}>
        <Controls {...props()} />
      </LangContext.Provider>,
    );
    expect(screen.getByText('2,0 s pro Zug')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Abspielen' })).toBeTruthy();
  });

  it('offers the game as an SGF download', () => {
    render(<Controls {...props()} />);
    const link = screen.getByRole('link', { name: /Download SGF/ });
    expect(link.getAttribute('href')).toBe('/go-movie/games/x-1.sgf');
    expect(link.getAttribute('download')).toBe('2016-01-14 A vs B.sgf');
  });
});
