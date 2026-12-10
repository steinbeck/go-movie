// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Controls, type ControlsProps } from './Controls.tsx';

function props(overrides: Partial<ControlsProps> = {}): ControlsProps {
  return {
    state: { index: 10, total: 200, phase: 'paused', speedMs: 2000, loop: true },
    prefs: { speedMs: 2000, loop: true, sound: false },
    favorite: false,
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

afterEach(cleanup);

describe('Controls', () => {
  it('zeigt Abspielen im Pausenzustand und Pause während der Wiedergabe', () => {
    const { rerender } = render(<Controls {...props()} />);
    expect(screen.getByRole('button', { name: 'Abspielen' })).toBeTruthy();
    rerender(<Controls {...props({ state: { index: 10, total: 200, phase: 'playing', speedMs: 2000, loop: true } })} />);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
  });

  it('leitet Bedienung weiter', () => {
    const p = props();
    render(<Controls {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Zug vor' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zug zurück' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zum Anfang' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zum Ende' }));
    fireEvent.click(screen.getByRole('button', { name: /Schleife/ }));
    fireEvent.click(screen.getByRole('button', { name: /Ton/ }));
    fireEvent.click(screen.getByRole('button', { name: /Favorit/ }));
    expect(p.onStep).toHaveBeenNthCalledWith(1, 1);
    expect(p.onStep).toHaveBeenNthCalledWith(2, -1);
    expect(p.onStart).toHaveBeenCalled();
    expect(p.onEnd).toHaveBeenCalled();
    expect(p.onLoop).toHaveBeenCalled();
    expect(p.onSound).toHaveBeenCalled();
    expect(p.onFavorite).toHaveBeenCalled();
  });

  it('springt über den Zug-Regler und zeigt das Tempo auf Deutsch', () => {
    const p = props();
    render(<Controls {...p} />);
    fireEvent.input(screen.getByLabelText('Zug wählen'), { target: { value: '57' } });
    expect(p.onSeek).toHaveBeenCalledWith(57);
    expect(screen.getByText('2,0 s pro Zug')).toBeTruthy();
  });
});
