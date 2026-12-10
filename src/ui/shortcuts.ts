export type Command = 'toggle' | 'next' | 'prev' | 'start' | 'end' | 'faster' | 'slower' | 'loop' | 'sound';

export interface KeyInfo {
  key: string;
  targetTag?: string;
  editable?: boolean;
  meta?: boolean;
  ctrl?: boolean;
  alt?: boolean;
}

const KEYS: Record<string, Command> = {
  ' ': 'toggle',
  ArrowRight: 'next',
  ArrowLeft: 'prev',
  Home: 'start',
  End: 'end',
  '+': 'faster',
  '=': 'faster',
  '-': 'slower',
  l: 'loop',
  L: 'loop',
  m: 'sound',
  M: 'sound',
};

const TYPING_TAGS = new Set(['INPUT', 'SELECT', 'TEXTAREA']);

export function commandForKey(info: KeyInfo): Command | null {
  if (info.meta || info.ctrl || info.alt) return null;
  if (info.editable || (info.targetTag && TYPING_TAGS.has(info.targetTag.toUpperCase()))) return null;
  return KEYS[info.key] ?? null;
}
