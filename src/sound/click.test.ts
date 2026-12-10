import { describe, expect, it } from 'vitest';
import { createClickSound } from './click.ts';

describe('createClickSound', () => {
  it('bleibt ohne Audio-Schnittstelle still und wirft nicht', () => {
    const sound = createClickSound();
    expect(() => {
      sound.unlock();
      sound.play();
      sound.play(0.5);
    }).not.toThrow();
  });
});
