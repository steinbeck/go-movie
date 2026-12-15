import { describe, expect, it, vi } from 'vitest';
import { type Clock, createPlayer, HOLD_END_MS, HOLD_START_MS, type PlayerOptions } from './player.ts';

function fakeClock() {
  let now = 0;
  let seq = 0;
  const timers = new Map<number, { at: number; fn: () => void }>();
  const clock: Clock = {
    set(fn, ms) {
      seq += 1;
      timers.set(seq, { at: now + ms, fn });
      return seq;
    },
    clear(handle) {
      timers.delete(handle as number);
    },
  };
  function advance(ms: number) {
    const end = now + ms;
    for (;;) {
      let nextId = -1;
      let nextAt = Infinity;
      for (const [id, t] of timers) {
        if (t.at <= end && t.at < nextAt) {
          nextAt = t.at;
          nextId = id;
        }
      }
      if (nextId < 0) break;
      const timer = timers.get(nextId)!;
      timers.delete(nextId);
      now = timer.at;
      timer.fn();
    }
    now = end;
  }
  return { clock, advance, pending: () => timers.size };
}

function setup(overrides: Partial<PlayerOptions> = {}) {
  const fc = fakeClock();
  const onChange = vi.fn();
  const onMove = vi.fn();
  const onFinished = vi.fn();
  const player = createPlayer({
    total: 3,
    clock: fc.clock,
    speedMs: 1000,
    loop: false,
    onChange,
    onMove,
    onFinished,
    ...overrides,
  });
  return { ...fc, player, onChange, onMove, onFinished };
}

describe('createPlayer', () => {
  it('starts paused at move 0', () => {
    const { player } = setup();
    expect(player.getState()).toEqual({ index: 0, total: 3, phase: 'paused', speedMs: 1000, loop: false });
  });

  it('plays one move per speed interval', () => {
    const { player, advance, onMove } = setup();
    player.play();
    expect(player.getState().phase).toBe('playing');
    advance(999);
    expect(player.getState().index).toBe(0);
    advance(1);
    expect(player.getState().index).toBe(1);
    advance(1000);
    expect(player.getState().index).toBe(2);
    expect(onMove.mock.calls).toEqual([[1], [2]]);
  });

  it('stops at the end without loop and reports the end once', () => {
    const { player, advance, onFinished, pending } = setup();
    player.play();
    advance(5000);
    expect(player.getState()).toMatchObject({ index: 3, phase: 'paused' });
    expect(onFinished).toHaveBeenCalledTimes(1);
    expect(pending()).toBe(0);
  });

  it('starts over with play() after the end without loop', () => {
    const { player, advance } = setup();
    player.play();
    advance(3000);
    player.play();
    expect(player.getState()).toMatchObject({ index: 0, phase: 'playing' });
    advance(1000);
    expect(player.getState().index).toBe(1);
  });

  it('with loop holds the final position, shows the start and begins again', () => {
    const { player, advance, onFinished } = setup({ total: 2, loop: true });
    player.play();
    advance(2000);
    expect(player.getState()).toMatchObject({ index: 2, phase: 'holdEnd' });
    advance(HOLD_END_MS - 1);
    expect(player.getState()).toMatchObject({ index: 2, phase: 'holdEnd' });
    advance(1);
    expect(player.getState()).toMatchObject({ index: 0, phase: 'holdStart' });
    advance(HOLD_START_MS - 1);
    expect(player.getState().index).toBe(0);
    advance(1);
    expect(player.getState()).toMatchObject({ index: 1, phase: 'playing' });
    expect(onFinished).toHaveBeenCalledTimes(1);
    advance(1000 + HOLD_END_MS);
    expect(onFinished).toHaveBeenCalledTimes(2);
  });

  it('applies a speed change at once', () => {
    const { player, advance } = setup({ speedMs: 10000 });
    player.play();
    advance(3000);
    player.setSpeed(500);
    advance(499);
    expect(player.getState().index).toBe(0);
    advance(1);
    expect(player.getState().index).toBe(1);
  });

  it('limits the speed to 250–10000 ms', () => {
    const { player } = setup();
    player.setSpeed(10);
    expect(player.getState().speedMs).toBe(250);
    player.setSpeed(99999);
    expect(player.getState().speedMs).toBe(10000);
  });

  it('pauses on step and stays within bounds', () => {
    const { player, onMove, pending } = setup();
    player.play();
    player.step(1);
    expect(player.getState()).toMatchObject({ index: 1, phase: 'paused' });
    expect(pending()).toBe(0);
    expect(onMove).toHaveBeenLastCalledWith(1);
    player.step(-1);
    player.step(-1);
    expect(player.getState().index).toBe(0);
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it('jumps with seek and keeps playing if it was playing', () => {
    const { player, advance } = setup({ total: 10 });
    player.play();
    advance(500);
    player.seek(5);
    expect(player.getState()).toMatchObject({ index: 5, phase: 'playing' });
    advance(999);
    expect(player.getState().index).toBe(5);
    advance(1);
    expect(player.getState().index).toBe(6);
  });

  it('stays paused on seek if it was paused', () => {
    const { player, pending } = setup({ total: 10 });
    player.seek(7);
    expect(player.getState()).toMatchObject({ index: 7, phase: 'paused' });
    expect(pending()).toBe(0);
  });

  it('continues at the new position after seek during holdEnd', () => {
    const { player, advance } = setup({ total: 4, loop: true });
    player.play();
    advance(4000);
    expect(player.getState().phase).toBe('holdEnd');
    player.seek(1);
    expect(player.getState()).toMatchObject({ index: 1, phase: 'playing' });
    advance(1000);
    expect(player.getState().index).toBe(2);
  });

  it('on seek to the end enters the final hold (loop) or stops', () => {
    const looped = setup({ total: 4, loop: true });
    looped.player.play();
    looped.player.toEnd();
    expect(looped.player.getState()).toMatchObject({ index: 4, phase: 'holdEnd' });
    expect(looped.onFinished).not.toHaveBeenCalled();

    const plain = setup({ total: 4 });
    plain.player.play();
    plain.player.toEnd();
    expect(plain.player.getState()).toMatchObject({ index: 4, phase: 'paused' });
  });

  it('ends the final hold when the loop is switched off', () => {
    const { player, advance, pending } = setup({ total: 2, loop: true });
    player.play();
    advance(2000);
    player.setLoop(false);
    expect(player.getState()).toMatchObject({ phase: 'paused', loop: false });
    expect(pending()).toBe(0);
  });

  it('toggles between playing and paused', () => {
    const { player } = setup();
    player.toggle();
    expect(player.getState().phase).toBe('playing');
    player.toggle();
    expect(player.getState().phase).toBe('paused');
  });

  it('takes and clamps startIndex', () => {
    expect(setup({ startIndex: 2 }).player.getState().index).toBe(2);
    expect(setup({ startIndex: 99 }).player.getState().index).toBe(3);
  });

  it('does nothing for a game without moves', () => {
    const { player, pending } = setup({ total: 0 });
    player.play();
    expect(player.getState().phase).toBe('paused');
    expect(pending()).toBe(0);
  });

  it('clears all timers on destroy and reports nothing more', () => {
    const { player, advance, onChange, pending } = setup();
    player.play();
    const calls = onChange.mock.calls.length;
    player.destroy();
    advance(10000);
    player.play();
    expect(pending()).toBe(0);
    expect(onChange.mock.calls.length).toBe(calls);
  });
});
