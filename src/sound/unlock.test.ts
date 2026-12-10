import { describe, expect, it, vi } from 'vitest';
import { installAudioUnlock } from './unlock.ts';

describe('installAudioUnlock', () => {
  it('entsperrt den Ton bei touchend und click, die iOS als Nutzergeste wertet', () => {
    const target = new EventTarget();
    const sound = { unlock: vi.fn(), play: vi.fn() };
    installAudioUnlock(target, sound);
    for (const type of ['touchend', 'click', 'pointerdown', 'keydown']) {
      sound.unlock.mockClear();
      target.dispatchEvent(new Event(type));
      expect(sound.unlock, type).toHaveBeenCalledTimes(1);
    }
  });

  it('reagiert nicht auf andere Ereignisse', () => {
    const target = new EventTarget();
    const sound = { unlock: vi.fn(), play: vi.fn() };
    installAudioUnlock(target, sound);
    target.dispatchEvent(new Event('scroll'));
    expect(sound.unlock).not.toHaveBeenCalled();
  });
});
