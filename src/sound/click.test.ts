import { describe, expect, it } from 'vitest';
import { createClickSound } from './click.ts';

describe('createClickSound', () => {
  it('stays silent without an audio API and does not throw', () => {
    const sound = createClickSound();
    expect(() => {
      sound.unlock();
      sound.play();
      sound.play(0.5);
    }).not.toThrow();
  });
});
