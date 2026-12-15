import { DEFAULT_LANG, type Lang } from '../i18n/lang.ts';
import { messages } from '../i18n/messages.ts';
import { clampSpeed, MAX_SPEED_MS, MIN_SPEED_MS } from './player.ts';

export const SLIDER_MAX = 1000;
const RATIO = MAX_SPEED_MS / MIN_SPEED_MS;

/** Slider 0 (slow) … 1000 (fast) → milliseconds per move, logarithmic */
export function sliderToMs(value: number): number {
  const t = Math.min(SLIDER_MAX, Math.max(0, value)) / SLIDER_MAX;
  return clampSpeed(MAX_SPEED_MS / RATIO ** t);
}

export function msToSlider(ms: number): number {
  return Math.round((Math.log(MAX_SPEED_MS / clampSpeed(ms)) / Math.log(RATIO)) * SLIDER_MAX);
}

export const faster = (ms: number): number => clampSpeed(ms / 1.25);
export const slower = (ms: number): number => clampSpeed(ms * 1.25);

export function formatSpeed(ms: number, lang: Lang = DEFAULT_LANG): string {
  const seconds = ms / 1000;
  const digits = seconds < 1 ? 2 : 1;
  const text = seconds.toLocaleString(messages[lang].locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${text} s`;
}
