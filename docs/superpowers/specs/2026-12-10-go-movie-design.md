# Go-Movie: Design specification

**As of:** 2026-12-10
**Status:** APPROVED on 2026-12-10. The decisions are listed in section 14.

## 1. Purpose

A web app for learning Go by watching. It plays well-regarded professional games like a
film, at an adjustable speed and, if desired, in a continuous loop, so that the same game
runs again and again.

The goal is **a feel for shape and the flow of the game through repeated, passive
watching**. The app does not quiz the user and does not help with memorization. Whoever
is watching should be able to watch with as little disturbance as possible.

The target user is an amateur in the single-digit kyu range who uses the app on iPad,
iPhone and Mac, including on the go without a network connection.

## 2. Requirements

### Playback
- Speed continuously adjustable from 0.25 to 10 seconds per move, with finer steps at the
  lower end (logarithmic scale). Default: 2 seconds.
- Continuous loop, on by default. After the last move the final position stays for
  5 seconds. Then the starting position (empty board or only handicap stones) is shown
  for 1 second, and the same game starts again from the beginning.
- With the loop off, playback stops at the end.
- Controls: play/pause, next move, previous move, start, end, a slider across the whole
  game.
- Keyboard (Mac): Space play/pause, ←/→ previous/next move, Home/End, +/− faster/
  slower, `L` loop on/off, `M` sound on/off.
- Touch (iPad/iPhone): large buttons; a tap on the board starts or pauses.
- Next/previous move pauses playback. The slider does not change the playback state: if
  the game was playing, it continues from the new position.
- A change of speed takes effect immediately: the next move follows at the new interval,
  measured from the change.

### Display
- The last move is marked (circle on the stone).
- A stone sound on every move, can be turned off. The sound is generated in the browser;
  there is no audio file and therefore no licensing question.
- Next to the board: Black and White with rank, date, tournament and round, result in words
  (“Black wins by resignation”), “Move 87 / 243”, captured stones for both sides.
- A pass is shown briefly.
- The screen stays on while a game is playing (Screen Wake Lock API).
- The board is as large as possible. In portrait the controls are below it, in landscape
  next to it.
- Light or dark appearance follows the device setting.
- Only the main line is shown. Variations and comments in the source files are removed
  during processing.

### Selection
- Home page: “Continue watching” (the last game played), below it the collections as
  cards (title, count, one sentence on why they are worth watching).
- Collection view: description and list of the games in the collection.
- List of all games with a search field (player, tournament) and filters: era
  (1950–2015, from 2016), decade, collection, favorites only, unwatched only. Sorted by
  date.
- A “Random game” button that respects the active filters.
- List row: Black – White, year, tournament, result, favorite star, check mark for
  “watched”.
- Every view has its own address (hash routing). Bookmarks work, and the browser's back
  button leads to the list.

### Memory (per device)
- Favorites, “watched” (a game counts as watched once it has played through to the last
  move), last game played including move number, speed, loop and sound.
- Stored in the browser's `localStorage`. No synchronization between devices.
- If storage is not available (private mode, blocked), the app continues without memory.

### Operation
- Public on GitHub Pages.
- Works offline: on the first visit the device loads the app and all games (together about
  1–2 MB). On the iPad the app can be added as a full-screen app via “Add to Home Screen”.
- Interface in English by default, with German as an option (see section 16); player names
  in Latin script.

## 3. Non-goals

- No quiz or memorization mode.
- No variations, no comments, no AI analysis.
- No synchronization between devices, no account, no server.
- No classical games before 1950. The selection covers only the masters from 1950 to
  2015 and the AI era from 2016.
- No uploading of one's own games.

## 4. Architecture

Two separate parts: the **web app** and the **processing of the games**.

```
go-movie/
  src/                 web app (Vite, TypeScript, Preact)
    sgf/               game file → GameRecord
    engine/            GameRecord → positions
    player/            playback logic (state machine)
    board/             board rendering
    sound/             stone sound
    library/           collections, list, search, filters, random
    storage/           localStorage wrapper
    ui/                views: home, collection, list, player, about
  public/
    games/<id>.sgf     processed games (main line only)
    data/index.json    game data of all games
    data/collections.json  collections with resolved game IDs
  data/
    collections.json   selection rules (maintained by hand)
  tools/               Node scripts: fetch archive, build library
  docs/
```

### Dependencies
- `vite`, `typescript`, `preact` **10.x**. `@sabaki/shudan` requires Preact 8 or 10;
  Preact 11 is not supported.
- `@sabaki/sgf`: reading and writing game files.
- `@sabaki/go-board`: board logic, i.e. placing stones, removing captured stones, checking
  legality.
- `@sabaki/shudan`: the board as a Preact component.
- `vite-plugin-pwa`: offline capability and manifest.
- `vitest`: tests.
- Versions are pinned. We avoid very recent versions (less than two weeks old); example:
  `@sabaki/shudan` 1.8.0 instead of 1.9.0.

### Building blocks and interfaces

```ts
// sgf: read a game file
type Vertex = [x: number, y: number];
interface Move { color: 'B' | 'W'; vertex: Vertex | null }   // null = pass
interface GameMeta {
  id: string;
  black: { name: string; rank?: string };
  white: { name: string; rank?: string };
  date: string;        // display form, e.g. "1983-01-13"
  year: number;
  event?: string; round?: string; place?: string;
  result?: string;     // raw RE, e.g. "B+R", "W+0.5", "Jigo"
  komi?: number; handicap: number;
  source: { name: string; url: string };
}
interface GameRecord {
  meta: GameMeta; size: 19;
  setup: { black: Vertex[]; white: Vertex[] };
  moves: Move[];
}
function parseGame(sgfText: string, id: string): GameRecord;   // throws GameParseError

// engine: precompute all positions
interface Position {
  signMap: number[][];          // 1 black, -1 white, 0 empty
  lastMove: Vertex | null;
  pass: boolean;
  capturedByBlack: number; capturedByWhite: number;
}
function buildPositions(record: GameRecord): Position[];
// positions[0] = starting position, positions[n] = after move n. Throws IllegalMoveError.

// player: playback logic, without DOM
interface Clock { set(fn: () => void, ms: number): unknown; clear(h: unknown): void }
type Phase = 'paused' | 'playing' | 'holdEnd' | 'holdStart';
interface PlayerState { index: number; total: number; phase: Phase; speedMs: number; loop: boolean }
function createPlayer(opts: {
  total: number; clock: Clock; speedMs: number; loop: boolean;
  onChange: (s: PlayerState) => void;
  onMove?: (index: number) => void;     // for the sound
  onFinished?: () => void;              // for "watched"
}): {
  play(): void; pause(): void; toggle(): void;
  step(delta: 1 | -1): void; seek(index: number): void;
  toStart(): void; toEnd(): void;
  setSpeed(ms: number): void; setLoop(on: boolean): void;
  destroy(): void;
};

// library
function filterGames(games: IndexEntry[], f: Filter): IndexEntry[];
function randomGame(games: IndexEntry[], f: Filter, rnd?: () => number): IndexEntry | null;

// storage
interface Prefs { speedMs: number; loop: boolean; sound: boolean }
// favorites: Set<id>, seen: Set<id>, last: { id, index } | null
// Keys with version prefix "go-movie:v1:", every access in try/catch.
```

In the tests the clock is replaced by a simulated clock. This way speed, loop and hold
phases can be tested without waiting.

### Player state machine
- `playing`: after `speedMs` the next move follows. On the last move `onFinished` is
  fired; then, with the loop on, the player goes to `holdEnd`, without the loop to
  `paused`.
- `holdEnd` (5 s) → index 0, `holdStart` (1 s) → `playing` from move 1.
- `paused`: no timer active.
- `play()` at the end without the loop starts from the beginning.
- `destroy()` clears all timers (on leaving the page).

### Board and sound
- Shudan draws the board with a wood look and marks the last move. We hide the
  coordinates at the edge to keep the board calm.
- Sound: a clear, bright click of a shell stone on wood, rendered in the browser
  (`src/sound/stoneSample.ts`): a strike of about a millisecond excites four short board
  resonances between roughly 1.2 and 4.7 kHz, with no bass; six slightly different
  variants are picked at random. (Changed on 2026-12-15; the first version also had a
  low "thump" and sounded like a punch bag.) The audio context is unlocked on the first
  tap on play, as iOS requires. Below about 0.3 s per move the sound stays on but becomes
  quieter.

## 5. Views and routes

| Route | View |
|---|---|
| `#/` | Home: Continue watching, collections, link to the list of all games |
| `#/c/<collectionId>` | Collection |
| `#/all` | List of all games with search and filters |
| `#/g/<gameId>` | Player |
| `#/about` | About: sources, licenses, controls |

For about 400 list entries no virtualization is needed.

## 6. Game collection

### Sources
- **Andries Brouwer's game archive** at CWI Amsterdam
  (<https://homepages.cwi.nl/~aeb/go/games/>, full archive `games.7z`, about 29 MB, over
  99,000 games). Brouwer writes there: “I do not claim any rights on this collection.
  The games here are in the public domain.”
- The **AlphaGo games** (DeepMind) are in the same archive under `AlphaGo/`. Only the
  versions without comments are used, i.e. not `*c.sgf`. On the licensing question see
  section 14.
- **Not used:** GoGoD and Go4Go (commercial) and every file with `US[GoGoD…]`, i.e.
  marked as originating from GoGoD. The processing script discards such files
  automatically.

Details and evidence are in [`docs/sources-and-licenses.md`](../../sources-and-licenses.md).

### Scope and collections
About 400 games in about 14 collections. A game may appear in several collections.
Planned collections; the exact selection is governed by the selection rules:

1. Takagawa Kaku: Honinbo series of the 1950s (`Honinbo/Title/`), balanced and easy to follow
2. Sakata Eio: Honinbo of the 1960s
3. Otake Hideo and Ishida Yoshio: Meijin of the 1970s (`Meijin/Title/`), beautiful shape
4. Takemiya Masaki: “cosmic” style, Honinbo of the 1980s
5. Kisei 1983: Cho Chikun against Fujisawa Shuko, 4–3 after trailing 0–3 (`Kisei/Title/Kis-1983-*`)
6. Cho Chikun: Honinbo series 1989–1998
7. Nie Weiping: China-Japan Super Go 1985 (`CJSuperGo/CJSG-01-*`)
8. Cho Hunhyun and the first Ing Cup 1988/89 (`Ing/01/`)
9. Lee Changho: world championship finals (Samsung, LG, Fujitsu, Ing)
10. Lee Sedol: finals 2000–2015
11. AlphaGo against Fan Hui, Lee Sedol and Ke Jie (`AlphaGo/FanHui`, `LeeSedol`, `May2017`)
12. AlphaGo “Master” online 2016/17 (`AlphaGo/NewYear2017`)
13. AlphaGo against itself (`AlphaGo/selfplay2`, `Nature2017`)
14. Shin Jinseo and the world's best: finals 2016–2025 (Samsung, LG, Ing, Chunlan)
15. Japan's title holders today: Iyama Yuta, Ichiriki Ryo, Shibano Toramaru

### Selection rules (`data/collections.json`)
Maintained by hand, extensible later:

```json
{
  "id": "kisei-1983",
  "title": "Kisei 1983: Cho Chikun against Fujisawa Shuko",
  "blurb": "Cho Chikun is down 0–3 and wins the next four games.",
  "include": [
    { "glob": "Kisei/Title/Kis-1983-*.sgf" }
  ],
  "games": [],
  "filter": { "player": null, "yearFrom": null, "yearTo": null, "finalsOnly": false },
  "limit": 30
}
```

`include` selects files by pattern, `games` names individual paths explicitly, and
`filter` narrows the selection further. The player filter compares normalized names via
an alias table. `limit` caps the collection, with the most recent games first.

### Processing (`tools/`)
1. `npm run fetch-archive`: downloads `games.7z` to `../go-movie-data/` (can be overridden
   with `GO_MOVIE_DATA`) and unpacks it with `7zz` into a cache directory outside of
   Dropbox (`~/Library/Caches/go-movie` or `~/.cache/go-movie`, can be overridden with
   `GO_MOVIE_CACHE`), so that 99,000 individual files are not synchronized.
   Download date and SHA-256 are recorded in `archive.json` next to the archive.
2. `npm run build-library`:
   - resolves the selection rules against the unpacked archive;
   - discards `US[GoGoD…]`, commented AlphaGo versions (`*c.sgf`), board sizes other than
     19×19 and games with fewer than 60 moves;
   - decodes UTF-8 and falls back to Latin-1, because many files have no `CA[]`;
   - reads each file, keeps only the main line and plays it through completely with
     `@sabaki/go-board`. Illegal moves lead to exclusion, with the reason in the report;
   - writes normalized SGFs (`CA[UTF-8]`, `SZ[19]`, standard header data, `SO[<source URL>]`,
     without comments and variations) to `public/games/<id>.sgf`;
   - writes `public/data/index.json` and `public/data/collections.json`;
   - prints a report: games per collection, exclusions with reason, total count.
     If a collection is empty, the script aborts. If the total is outside
     300–500, it prints a warning.
3. **IDs** are derived stably from the source path, for example
   `Kisei/Title/Kis-1983-1.sgf` → `kisei-title-kis-1983-1`.
4. **Dates**: Brouwer uses ranges such as `1955-05-06,07` or
   `1933-10-16..1934-01-29`. The first date is displayed, and the year comes from the first
   four digits. If `DT` is missing, `DTX` is used.

`index.json` contains per game: `id`, players and ranks, `date`, `year`, `event`,
`round`, `result`, `komi`, `handicap`, number of moves, collection IDs and source. For
about 400 games this is about 100 KB.

## 7. Offline and updates
`vite-plugin-pwa` (Workbox) caches the app, `index.json`, `collections.json` and all SGFs
on the first visit. New versions are loaded in the background and become active the next
time the app is opened. A manifest with an icon (a Go stone) enables
“Add to Home Screen”.

## 8. Publication
- Public repository `steinbeck/go-movie`.
- GitHub Actions: on every push to `main`, `npm ci`, `npm test` and `npm run build` run,
  then the site is published to GitHub Pages. The Vite `base` is `/go-movie/`.
- The processed games are in the repo. The full archive never is; see section 14.

## 9. Error handling
- A game cannot be loaded or read: a notice and a way back to the list. Faulty games
  should already have been filtered out during processing.
- `index.json` does not load and is not in the cache either: a clear message with a
  “Reload” button.
- Audio blocked: continue playing silently.
- Wake Lock not available or refused: ignore. When the user returns to the tab it is
  requested again.
- `localStorage` not available: default values, no crash.

## 10. Tests
- **Vitest, logic:**
  - `sgf`: header data, handicap stones (AB/AW, HA), passes, main line with variations,
    missing properties, date ranges.
  - `engine`: captures, ko, capture counters, illegal move → error.
  - `player` with a simulated clock: speed, speed change while playing, loop with hold
    phases, end without loop, step pauses, seek keeps the state, `onFinished` exactly once
    per run, `destroy` clears timers.
  - `library`: search, filter combinations, random with a fixed seed.
  - `storage`: round trip, behavior without `localStorage`.
  - `tools`: UTF-8/Latin-1 decoding, normalization, GoGoD exclusion, ID generation.
- **Processing:** every included game has been played through once completely according
  to the rules.
- **Browser acceptance test:** open the app at iPhone, iPad and Mac size, check
  screenshots, let a game run in a loop, reload offline.

## 11. Computing effort
Installation, build, tests and processing about 400 games each take less than a minute
(download of the archive: about 7 s, unpacking: about 7 s). This runs locally on a
workstation. Larger analyses of the full archive belong on a compute server.

## 12. Storage locations
- Repository: code, documentation, selection rules and later the processed games.
- Outside the repo (`../go-movie-data/`, not versioned): the downloaded full archive
  `games.7z` and `archive.json`. The unpacked content is in the cache directory outside of
  Dropbox, see section 6.

## 13. Order of implementation (outline)
The detailed implementation plan follows after approval of this specification.
1. Project scaffold (Vite, TypeScript, Preact, Vitest), CI.
2. `sgf` and `engine` with tests.
3. `player` with tests.
4. Processing scripts and selection rules; first library.
5. Player view (board, controls, sound, Wake Lock).
6. Library (home, collections, list, filters, random), storage.
7. Offline/PWA, about page.
8. Browser acceptance test, publication on GitHub Pages.

## 14. Decisions (made on 2026-12-10)

1. **Specification approved.** Implementation then proceeds without further questions up
   to the published site.
2. **AlphaGo games are included**, with DeepMind as the source and without comments.
   Reason: moves are facts; the protected comments are left out.
3. **The roughly 400 processed games are in the repository**, each with a source reference
   (`SO[]`). The full archive never goes into the repo.
4. **The code is under the MIT license.** The games remain in the public domain, and the
   sources are named.

## 15. Technical findings from the preliminary check

- `@sabaki/sgf` loads `fs`, `iconv-lite` and `jschardet` on import. In the browser bundle
  these three are redirected to an empty file via a Vite alias. This saves about
  600 kB, and no Node polyfills are needed. The app only uses `parse(string)`.
- `@sabaki/sgf` is CommonJS: import with `import sgf from '@sabaki/sgf'`, not with
  named imports.
- `@sabaki/go-board`: `makeMove` returns a new board, whereas `set()` modifies the board
  itself. The ko check (`preventKo`) stays off, because it also applies after a pass and
  would otherwise report false errors. `tt` as a pass is converted to `null` by our own
  code.
- `@sabaki/shudan` 1.8.0: `BoundedGoban` computes the field size from `maxWidth` and
  `maxHeight`, which a `ResizeObserver` on the container provides. The wood look is
  included in the CSS.
- Versions: vite 8.3.8, preact 10.29.8, @preact/preset-vite 2.10.6, vitest 5.1.2,
  jsdom 31.0.1, vite-plugin-pwa 2.0.0, typescript 7.0.2.
- The archive games without a date (AlphaGo self-play games) get a substitute date via
  the selection rule (`defaultDate`).

## 16. Update 2026-12-15: interface language

- The interface is now in English by default, with a switch to German. The choice is made
  per device and remembered.
- Collection titles and descriptions exist in both languages.
- The repository, code comments, tests and commit messages are in English.
