// Baut aus den Auswahlregeln (data/collections.json) die Bibliothek unter public/.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareByDate } from '../src/library/filter.ts';
import type { Collection, IndexEntry } from '../src/library/types.ts';
import { decodeSgf } from './lib/decode.ts';
import { globToRegExp } from './lib/glob.ts';
import { idFromPath } from './lib/ids.ts';
import { type NormalizedGame, normalizeGame, RejectedGame } from './lib/normalize.ts';
import { archiveRoot, REPO_ROOT, SOURCE_BASE_URL } from './lib/paths.ts';
import { applyLimit, candidatePaths, matchesRule, type Rule, type SelectionConfig } from './lib/select.ts';

const MIN_TOTAL = 300;
const MAX_TOTAL = 500;

const root = archiveRoot();
if (!existsSync(root)) {
  console.error(`Archiv nicht gefunden unter ${root}. Erst „npm run fetch-archive“ ausführen.`);
  process.exit(1);
}

const config = JSON.parse(readFileSync(join(REPO_ROOT, 'data', 'collections.json'), 'utf8')) as SelectionConfig;
const exclude = config.exclude.map(globToRegExp);

function listSgf(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.isDirectory()) out.push(...listSgf(join(dir, item.name), rel));
    else if (item.isFile() && item.name.toLowerCase().endsWith('.sgf')) out.push(rel);
  }
  return out;
}
const allPaths = listSgf(root);

const loaded = new Map<string, NormalizedGame | RejectedGame>();
function load(path: string, rule: Rule): NormalizedGame | RejectedGame {
  const cached = loaded.get(path);
  if (cached) return cached;
  let result: NormalizedGame | RejectedGame;
  try {
    result = normalizeGame(decodeSgf(readFileSync(join(root, path))), {
      id: idFromPath(path),
      sourceUrl: SOURCE_BASE_URL + encodeURI(path),
      defaultDate: rule.defaultDate,
      displayNames: config.displayNames,
    });
  } catch (e) {
    if (!(e instanceof RejectedGame)) throw e;
    result = e;
  }
  loaded.set(path, result);
  return result;
}

interface Picked {
  path: string;
  game: NormalizedGame;
  entry: NormalizedGame['entry'];
}

const selected = new Map<string, Picked & { collections: Set<string> }>();
const collections: Collection[] = [];
let failed = false;

for (const rule of config.collections) {
  const picked = new Map<string, Picked>();
  for (const include of rule.include) {
    for (const path of candidatePaths(include, allPaths, exclude)) {
      const result = load(path, include);
      if (result instanceof RejectedGame) continue;
      if (matchesRule(path, result.entry, include)) picked.set(path, { path, game: result, entry: result.entry });
    }
  }
  const chosen = applyLimit([...picked.values()], rule.limit);
  if (chosen.length === 0) {
    console.error(`Sammlung „${rule.id}“ ist leer.`);
    failed = true;
  }
  for (const item of chosen) {
    const existing = selected.get(item.path) ?? { ...item, collections: new Set<string>() };
    existing.collections.add(rule.id);
    selected.set(item.path, existing);
  }
  collections.push({ id: rule.id, title: rule.title, blurb: rule.blurb, games: chosen.map((c) => c.entry.id) });
}

const ids = new Map<string, string>();
for (const item of selected.values()) {
  const other = ids.get(item.entry.id);
  if (other && other !== item.path) {
    console.error(`ID-Kollision: ${item.entry.id} (${other} und ${item.path})`);
    failed = true;
  }
  ids.set(item.entry.id, item.path);
}
if (failed) process.exit(1);

const gamesDir = join(REPO_ROOT, 'public', 'games');
const dataOut = join(REPO_ROOT, 'public', 'data');
rmSync(gamesDir, { recursive: true, force: true });
mkdirSync(gamesDir, { recursive: true });
mkdirSync(dataOut, { recursive: true });
for (const item of selected.values()) writeFileSync(join(gamesDir, `${item.entry.id}.sgf`), `${item.game.sgf}\n`);

const index: IndexEntry[] = [...selected.values()]
  .map((item) => ({ ...item.entry, collections: [...item.collections] }))
  .sort(compareByDate);
writeFileSync(join(dataOut, 'index.json'), `[\n${index.map((e) => JSON.stringify(e)).join(',\n')}\n]\n`);
writeFileSync(join(dataOut, 'collections.json'), `${JSON.stringify(collections, null, 2)}\n`);

// Bericht
const rejected = [...loaded.entries()].filter((e): e is [string, RejectedGame] => e[1] instanceof RejectedGame);
const byReason = new Map<string, string[]>();
for (const [path, error] of rejected) {
  const reason = error.message.replace(/\d+/g, 'N');
  byReason.set(reason, [...(byReason.get(reason) ?? []), path]);
}
const lines = [
  '# Bibliotheksbericht',
  '',
  `Erzeugt von \`npm run build-library\`. Partien gesamt: **${index.length}**.`,
  '',
  '| Sammlung | Partien |',
  '|---|---|',
  ...collections.map((c) => `| ${c.title} | ${c.games.length} |`),
  '',
  `## Verworfene Kandidaten (${rejected.length})`,
  '',
  ...[...byReason.entries()].map(([reason, paths]) => `- ${reason}: ${paths.length} (z.B. ${paths.slice(0, 3).join(', ')})`),
  '',
];
writeFileSync(join(REPO_ROOT, 'data', 'library-report.md'), lines.join('\n'));

console.log(lines.slice(4, 6 + collections.length).join('\n'));
console.log(`\nGesamt: ${index.length} Partien, ${rejected.length} Kandidaten verworfen.`);
if (index.length < MIN_TOTAL || index.length > MAX_TOTAL) {
  console.warn(`Warnung: Gesamtzahl liegt außerhalb von ${MIN_TOTAL}–${MAX_TOTAL}.`);
}
