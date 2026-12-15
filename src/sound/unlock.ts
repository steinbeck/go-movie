import type { ClickSound } from './click.ts';

// iOS only unlocks audio on touchend or click, not on touchstart/pointerdown
const GESTURES = ['touchend', 'click', 'pointerdown', 'keydown'];

/** Unlocks or wakes the audio context on every user gesture. */
export function installAudioUnlock(target: EventTarget, sound: Pick<ClickSound, 'unlock'>): void {
  const unlock = () => sound.unlock();
  for (const type of GESTURES) target.addEventListener(type, unlock, { capture: true, passive: true });
}
