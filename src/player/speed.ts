import { clampSpeed, MAX_SPEED_MS, MIN_SPEED_MS } from './player.ts';

export const SLIDER_MAX = 1000;
const RATIO = MAX_SPEED_MS / MIN_SPEED_MS;

/** Regler 0 (langsam) … 1000 (schnell) → Millisekunden pro Zug, logarithmisch */
export function sliderToMs(value: number): number {
  const t = Math.min(SLIDER_MAX, Math.max(0, value)) / SLIDER_MAX;
  return clampSpeed(MAX_SPEED_MS / RATIO ** t);
}

export function msToSlider(ms: number): number {
  return Math.round((Math.log(MAX_SPEED_MS / clampSpeed(ms)) / Math.log(RATIO)) * SLIDER_MAX);
}

export const faster = (ms: number): number => clampSpeed(ms / 1.25);
export const slower = (ms: number): number => clampSpeed(ms * 1.25);

export function formatSpeed(ms: number): string {
  const seconds = ms / 1000;
  const digits = seconds < 1 ? 2 : 1;
  return `${seconds.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })} s`;
}
