import { DEFAULT_LANG, type Lang } from '../i18n/lang.ts';
import { messages } from '../i18n/messages.ts';

export function formatPlayer(name: string, rank?: string): string {
  return rank ? `${name} (${rank})` : name;
}

export function eventLabel(event: string | undefined, round: string | undefined, lang: Lang = DEFAULT_LANG): string {
  const game = /^\d+$/.test(round ?? '') ? messages[lang].player.game(round!) : round;
  return [event, game].filter(Boolean).join(', ');
}

export function formatDate(date: string | undefined, lang: Lang = DEFAULT_LANG): string {
  if (!date) return '';
  const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(date);
  if (!match) return date;
  const [, year, month, day] = match;
  const monthName = month ? messages[lang].months[Number(month) - 1] : undefined;
  if (!monthName) return year;
  if (!day) return `${monthName} ${year}`;
  return lang === 'de' ? `${Number(day)}. ${monthName} ${year}` : `${Number(day)} ${monthName} ${year}`;
}

/** Readable file name for a game, e.g. "2016-01-14 Yamashita Keigo vs Iyama Yuta.sgf" */
export function sgfFileName(date: string | undefined, black: string, white: string): string {
  const name = [date, `${black} vs ${white}`].filter(Boolean).join(' ');
  return `${name.replace(/[\\/:*?"<>|]/g, '-')}.sgf`;
}

export function formatNumber(n: number, lang: Lang = DEFAULT_LANG): string {
  return n.toLocaleString(messages[lang].locale);
}
