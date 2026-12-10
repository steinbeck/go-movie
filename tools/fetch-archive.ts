// Lädt Brouwers Archiv nach ../go-movie-data/ und entpackt es in den Cache.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ARCHIVE_URL, archiveRoot, cacheDir, dataDir } from './lib/paths.ts';

const force = process.argv.includes('--force');
const dir = dataDir();
mkdirSync(dir, { recursive: true });
const archive = join(dir, 'games.7z');
const infoFile = join(dir, 'archive.json');

function writeInfo(bytes: Uint8Array, downloadedAt: string) {
  const info = {
    url: ARCHIVE_URL,
    downloadedAt,
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  };
  writeFileSync(infoFile, `${JSON.stringify(info, null, 2)}\n`);
}

if (force || !existsSync(archive)) {
  console.log(`Lade ${ARCHIVE_URL} …`);
  const response = await fetch(ARCHIVE_URL);
  if (!response.ok) {
    console.error(`Download fehlgeschlagen: HTTP ${response.status}`);
    process.exit(1);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  writeFileSync(archive, bytes);
  writeInfo(bytes, new Date().toISOString());
  console.log(`Gespeichert: ${archive} (${(bytes.length / 1e6).toFixed(1)} MB)`);
} else {
  console.log(`Archiv vorhanden: ${archive}`);
  if (!existsSync(infoFile)) writeInfo(readFileSync(archive), statSync(archive).mtime.toISOString());
}

const root = archiveRoot();
if (force || !existsSync(root)) {
  const out = join(cacheDir(), 'x');
  mkdirSync(out, { recursive: true });
  // 7zz meldet einen ignorierten Link im Archiv mit Status ≠ 0; entscheidend ist, ob games/ entstanden ist
  const result = spawnSync('7zz', ['x', '-y', archive, `-o${out}`], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (result.error) {
    console.error('7zz nicht gefunden. Installieren mit: brew install sevenzip');
    process.exit(1);
  }
  if (!existsSync(root)) {
    console.error(`Entpacken fehlgeschlagen (Status ${result.status})`);
    process.exit(1);
  }
}
console.log(`Archiv entpackt unter ${root}`);
