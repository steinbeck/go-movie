const COLOR_NAME: Record<string, string> = { B: 'Schwarz', W: 'Weiß' };

/** Übersetzt ein SGF-Ergebnis (RE) in einen deutschen Satz. */
export function describeResult(raw: string | undefined): string {
  const re = raw?.trim();
  if (!re) return 'Ergebnis unbekannt';
  if (/^(0|jigo|draw)$/i.test(re)) return 'Unentschieden (Jigo)';
  if (/^void$/i.test(re)) return 'Ohne Ergebnis';
  if (/^(\?|unfin\w*|unknown)$/i.test(re)) return 'Nicht zu Ende gespielt';

  const match = /^([BW])\+(.*)$/i.exec(re);
  if (!match) return re;
  const who = COLOR_NAME[match[1].toUpperCase()];
  const how = match[2].trim();
  if (how === '') return `${who} gewinnt`;
  if (/^(r|res|resign)$/i.test(how)) return `${who} gewinnt durch Aufgabe`;
  if (/^(t|time)$/i.test(how)) return `${who} gewinnt durch Zeitüberschreitung`;
  if (/^(f|forfeit)$/i.test(how)) return `${who} gewinnt kampflos`;
  const points = Number.parseFloat(how);
  if (Number.isFinite(points) && /^\d+(\.\d+)?$/.test(how)) {
    return `${who} gewinnt mit ${points.toLocaleString('de-DE')} ${points === 1 ? 'Punkt' : 'Punkten'}`;
  }
  return `${who} gewinnt (${how})`;
}
