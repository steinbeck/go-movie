# Go-Movie: Final report

**As of:** 10 December 2026, evening. **The app is online:** <https://steinbeck.github.io/go-movie/>

> **Note (2026-12-15):** This report describes the state of 10 December 2026, when the
> interface was in German only. Since 2026-12-15 the interface is English by default, with
> a switch between English and German. UI labels quoted below are given in English.

## What is finished

A web app that plays professional Go games like a film. It runs in the browser on iPad,
iPhone and Mac, and after the first visit also without a network connection.

- **401 games from 1952 to 2026** in 15 collections, each with one sentence on why it is
  worth watching:
  - Takagawa Kaku: nine years as Honinbo (51 games, 1952–1960)
  - Sakata Eio: the razor (40, 1961–1968)
  - Otake and Ishida: Meijin of the 1970s (20)
  - Takemiya Masaki: cosmic Go (25, 1980–1989)
  - Kisei 1983: Cho Chikun against Fujisawa Shuko (7)
  - Cho Chikun: ten times Honinbo (30, 1989–1998)
  - Nie Weiping in the China-Japan Super Go (12, 1985–1988)
  - Cho Hunhyun and the first Ing Cup (9, 1988/89)
  - Lee Changho: the Stone Buddha (30 world championship finals, 1997–2012)
  - Lee Sedol: fighting spirit (30 finals, 2001–2013)
  - AlphaGo against Fan Hui, Lee Sedol and Ke Jie (13)
  - AlphaGo Master: 60 wins online (40 of them)
  - AlphaGo against itself (30)
  - Shin Jinseo and the world's best (40 finals, 2016–2026)
  - Japan's title matches today (30, 2016–2026)
- In addition, a **list of all games** with search (player, tournament, year), filters for
  era, decade, collection, favorites and unwatched games, and a **random game**.
- **Playback:** starts by itself; speed from 0.25 to 10 seconds per move (default
  2 seconds); continuous loop (at the end 5 seconds of the final position, then 1 second of
  empty board, then from the start); the last move is marked; a quiet click on every move
  (can be turned off); a slider across the whole game; move forward and back. A tap on the
  board pauses or resumes. The screen stays on while a game is playing.
- **On the Mac via keyboard:** Space (play/pause), ← → (move), Home/End, + −
  (speed), L (loop), M (sound).
- **Interface language:** at the time of this report German only. Since 2026-12-15 English
  by default, with a German/English switch.
- **Memory per device:** favorites, “watched” (after playing through to the end once),
  speed, loop, sound and “Continue watching” at the last position viewed.

## Adding it to iPad and iPhone

Open the page in Safari, tap “Share” at the bottom, then “Add to Home Screen”. After that
Go-Movie starts full screen like an app, also without a network connection.

## Where the games come from

From Andries Brouwer's archive at CWI Amsterdam, which he declares to be in the public
domain. The AlphaGo games were published by DeepMind; only the moves are included, not the
comments. Commercial databases (GoGoD, Go4Go) and files derived from them are excluded; the
processing script discards such files automatically. Every game file names its source. The
large full archive is not in the repository but in Dropbox under `develop/go-movie-data/`.

## How it was tested

- 125 automated tests: reading the games, captures and ko, playback logic with a
  simulated clock, search and filters, device storage, processing, controls.
- Played through automatically in the browser: game starts by itself, speed at 0.25 s, end
  with final banner and restart, loop off, keyboard, back to the list, “watched”,
  “Continue watching”, unknown game address, offline operation (416 files in device
  storage, home page and game load offline).
- Screenshots at iPhone size portrait and landscape, iPad portrait and landscape, Mac,
  light and dark.
- An independent final review of the entire code by a second reviewer. No critical
  finding. Two important findings and a third that I upgraded are fixed (see below).

## What only you can check

**Sound on iPhone/iPad.** iOS only enables audio after a touch. I built the unlock the way
Apple requires, but I cannot hear it without a real device. Please open a game once, tap
the board and listen for the click. The mute switch on the side of the iPhone must be off
for this. If it stays silent, let me know.

## What the final review found and what I fixed

1. **Collections did not match their descriptions.** When a collection had more candidates
   than its limit, only the most recent games remained. For Nie Weiping this left out
   1985, of all years, and for Cho Chikun the years 1989–1992. Games are now selected evenly across
   the whole period, and Nie Weiping's collection is limited to 1985–1988.
2. **Sound on iOS probably silent.** The unlock depended on a kind of touch event that iOS
   does not treat as a user gesture. It now also responds to releasing the touch and to
   clicks.
3. **Small iPhones in landscape.** At 667 × 375 pixels (iPhone SE landscape) no height was
   left for the board. Board and controls now sit side by side from a width of 520 pixels.

## Decisions I made along the way

- I worked directly on the main branch, without an intermediate stage. You had approved the
  implementation up to the finished page, and GitHub Pages builds from there. The automated
  tests are the gate before every publication.
- I raised the collection limits so that, for example, Takagawa's series is complete (all
  51 title games 1952–1960). That is why there are 401 games instead of about 400.
- The game files are stored more compactly (ten moves per line). This halves the space,
  and the format remains standard SGF.
- On the phone, in portrait and landscape, date, place and komi next to the board are
  dropped to make the board larger. Tournament and year stay visible.
- An unknown game address reports “This game is not in the collection”, even when a
  server sends the home page instead of an error.
- In addition, some purely technical decisions in tests and types that do not change the
  behavior. They are in the work log.

## Open minor points

The final review found nine smaller points that do not prevent use. I deliberately left
them alone:

- Offline, a file that has not been stored shows an English browser message under the
  German heading. (This refers to the German-only interface of 10 December.)
- After a new version, the page reloads itself once shortly after opening. The game
  continues at the saved position; the sound needs a new tap.
- On the Mac, when a slider has focus after a click, Space, L, M, + and − only work again
  after a click elsewhere.
- “Back” to the long list of all games jumps to its top instead of the previous position.
- In iPhone landscape, the margin for the camera cutout is counted twice; this costs some
  board area.
- Accessibility: the empty favorite star is very faint, and some icons are not read
  reliably by screen readers.
- Two details in the processing script that have no effect with the current rules.

**To decide:** Should I fix the first five? They are small changes of about an hour in
total, each with a test. Without them the app remains fully usable, only a bit rough in
these places. I would fix them; in daily use the list's jump position and the slider focus
on the Mac are the most annoying.

## For later

- New collections can be added in `data/collections.json` (title, sentence, file pattern,
  players, years, limit), then `npm run build-library` and push. The page then rebuilds
  itself.
- Code and documentation: <https://github.com/steinbeck/go-movie>
