export function idFromPath(relPath: string): string {
  return relPath
    .replace(/\.sgf$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
