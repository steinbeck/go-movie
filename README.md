# Go-Movie

A web app for learning go by watching: it plays acclaimed professional games like a film,
at a speed you choose and, if you like, in an endless loop. Seeing the same game again and
again builds a feel for shape and the flow of the stones.

**Open the app:** <https://steinbeck.github.io/go-movie/>

## What it does

- 401 games from 1952 to 2026 in 15 themed collections, plus a searchable list of all
  games with filters and a random pick.
- Playback at 0.25 to 10 seconds per move, endless loop, stone sound, the last move
  marked, a slider across the whole game, keyboard shortcuts.
- Every game can be downloaded as an SGF file from its page.
- Runs in the browser on iPad, iPhone and Mac, also offline ("Add to Home Screen").
- English by default, with a switch to German. Favourites, "seen" and the language are
  remembered on each device.

## Development

```sh
npm install
npm run dev          # development server
npm test             # tests
npm run build        # production build into dist/
```

Requires Node 24 or later. Every push to `main` builds the site and publishes it to
GitHub Pages through GitHub Actions.

Interface texts live in [`src/i18n/messages.ts`](src/i18n/messages.ts), one block per
language; a test makes sure both languages have the same keys.

## Rebuilding the game library

The selection is defined in [`data/collections.json`](data/collections.json): for each
collection a title and description in English and German, and rules (file patterns in the
archive, player, years, finals only, maximum number). If a collection has more candidates
than its maximum, games are picked evenly across the whole period.

```sh
npm run fetch-archive   # downloads Brouwer's archive to ../go-movie-data/ and unpacks it
npm run build-library   # writes public/games/, public/data/ and data/library-report.md
```

The archive (`games.7z`, about 29 MB) is never stored in this repository. It is unpacked
to `~/Library/Caches/go-movie` (Linux: `~/.cache/go-movie`); both locations can be changed
with `GO_MOVIE_DATA` and `GO_MOVIE_CACHE`. Unpacking needs `7zz`
(`brew install sevenzip`). The app icons are rendered from `public/icon.svg` by
`sh tools/make-icons.sh`.

## Sources and licence

The games come from Andries Brouwer's public-domain archive
(<https://homepages.cwi.nl/~aeb/go/games/>); the AlphaGo games were published by DeepMind
(moves only, without commentary). Commercial databases (GoGoD, Go4Go) and files derived
from them are not used. Details: [docs/sources-and-licenses.md](docs/sources-and-licenses.md).

The code is released under the [MIT licence](LICENSE). Board, rules and SGF reader come
from the [Sabaki](https://github.com/SabakiHQ) libraries (MIT).

## Documentation

- [Design specification](docs/superpowers/specs/2026-12-10-go-movie-design.md)
- [Implementation plan](docs/superpowers/plans/2026-12-10-go-movie.md)
- [Final report](docs/final-report.md)
- [Library report](data/library-report.md)
