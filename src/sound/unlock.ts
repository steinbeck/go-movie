import type { ClickSound } from './click.ts';

// iOS gibt Audio erst bei touchend oder click frei, nicht bei touchstart/pointerdown
const GESTURES = ['touchend', 'click', 'pointerdown', 'keydown'];

/** Entsperrt bzw. weckt den Audio-Kontext bei jeder Nutzergeste. */
export function installAudioUnlock(target: EventTarget, sound: Pick<ClickSound, 'unlock'>): void {
  const unlock = () => sound.unlock();
  for (const type of GESTURES) target.addEventListener(type, unlock, { capture: true, passive: true });
}
