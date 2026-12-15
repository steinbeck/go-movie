import { DEFAULT_LANG, type Lang } from '../i18n/lang.ts';
import { messages } from '../i18n/messages.ts';

/** Turns an SGF result (RE) into a sentence in the given language. */
export function describeResult(raw: string | undefined, lang: Lang = DEFAULT_LANG): string {
  const t = messages[lang];
  const re = raw?.trim();
  if (!re) return t.result.unknown;
  if (/^(0|jigo|draw)$/i.test(re)) return t.result.draw;
  if (/^void$/i.test(re)) return t.result.void;
  if (/^(\?|unfin\w*|unknown)$/i.test(re)) return t.result.unfinished;

  const match = /^([BW])\+(.*)$/i.exec(re);
  if (!match) return re;
  const who = t.player.colorName(match[1].toUpperCase() as 'B' | 'W');
  const how = match[2].trim();
  if (how === '') return t.result.wins(who);
  if (/^(r|res|resign)$/i.test(how)) return t.result.byResignation(who);
  if (/^(t|time)$/i.test(how)) return t.result.onTime(who);
  if (/^(f|forfeit)$/i.test(how)) return t.result.byForfeit(who);
  if (/^\d+(\.\d+)?$/.test(how)) {
    const points = Number.parseFloat(how);
    return t.result.byPoints(who, points.toLocaleString(t.locale), points === 1);
  }
  return t.result.other(who, how);
}
