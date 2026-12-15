/** First date from Brouwer's DT values such as "1955-05-06,07" or "1933-10-16..1934-01-29" */
export function normalizeDate(raw: string | undefined): { date: string; year: number } | null {
  if (!raw) return null;
  const match = /(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(raw);
  if (!match) return null;
  const [, year, month, day] = match;
  return { date: [year, month, day].filter(Boolean).join('-'), year: Number(year) };
}
