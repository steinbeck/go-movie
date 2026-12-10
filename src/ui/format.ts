const MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

export function formatPlayer(name: string, rank?: string): string {
  return rank ? `${name} (${rank})` : name;
}

export function eventLabel(event?: string, round?: string): string {
  if (!event) return round ? `Partie ${round}` : '';
  if (!round) return event;
  return /^\d+$/.test(round) ? `${event}, Partie ${round}` : `${event}, ${round}`;
}

export function formatDate(date?: string): string {
  if (!date) return '';
  const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(date);
  if (!match) return date;
  const [, year, month, day] = match;
  const monthName = month ? MONTHS[Number(month) - 1] : undefined;
  if (!monthName) return year;
  return day ? `${Number(day)}. ${monthName} ${year}` : `${monthName} ${year}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('de-DE');
}
