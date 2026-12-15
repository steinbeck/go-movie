# Sources and licenses of the games

**Research as of:** 2026-12-10. This is not legal advice.

## Summary

The collection is built almost entirely from **Andries Brouwer's game archive** at CWI
Amsterdam. Brouwer declares the archive to be in the public domain. It contains Japanese
title matches since the 1940s, international finals up to 2025 and the AlphaGo games
published by DeepMind. Commercial databases (GoGoD, Go4Go) and files derived from them
are not used.

**The full archive is never stored in the repository.** It is downloaded when needed and
kept outside the repo (`../go-movie-data/`). At most the roughly 400 selected, processed
games go into the repo, each with a source reference (`SO[]`). See the open decisions in
the specification.

## Sources

| Source | Count | License (evidence) | Use |
|---|---|---|---|
| **Brouwer/CWI**: <https://homepages.cwi.nl/~aeb/go/games/>, full archive `games.7z` (about 29 MB) | over 99,000 files | “I do not claim any rights on this collection. The games here are in the public domain.” (same URL) | **Main source** |
| **AlphaGo** (DeepMind), in the Brouwer archive under `AlphaGo/` | 221 files (Fan Hui 5, Lee Sedol 11 with commented versions, Wuzhen 6, Master 65, self-play, Zero) | **no explicit license.** DeepMind calls the self-play games “a special gift to fans” (<https://deepmind.google/discover/blog/alphagos-next-move/>) | planned, without comments only; decision open |
| GoGameGuru commented games (<https://github.com/gogameguru/commented-go-games>) | 13 | CC BY-NC-SA 4.0 | not planned (their value lies in the comments, which the app does not show) |
| yenw/computer-go-dataset, `Professional/` | 73,522 | no license | **do not use**: signs that it was copied from GoGoD (file naming scheme, transliteration of names) |
| featurecat/go-dataset, `Pro/` | 10,349 | GPL-3.0 according to the repo | unsuitable: garbled characters, server handles, teaching games |
| JGDB (<https://pjreddie.com/projects/jgdb/>) | over 500,000 | public domain | unsuitable: names and tournaments removed |
| GoGoD (<https://gogodonline.co.uk>) | over 136,000 | commercial, “GoGoD asserts its rights to any copyright that may apply” | **do not use** |
| Go4Go | over 40,000 | subscription, “All Rights Reserved” | **do not use** |
| badukmovies, gokifu | – | – | no longer usable (spam site and no response, respectively) |

## Legal assessment

- **The moves of a game** are generally regarded as facts without copyright. Even GoGoD
  speaks of a “widely accepted (though strictly untested) assumption … individual
  game records cannot be copyrighted”.
- **Comments** are copyrighted texts, for example Fan Hui's comments on the AlphaGo
  games. The app does not include any comments.
- **EU database right** (§ 87b UrhG, German Copyright Act,
  <https://www.gesetze-im-internet.de/urhg/__87b.html>): only the extraction of a
  “substantial part” of a protected database, or repeated and systematic extraction, is
  prohibited. About 400 of over 99,000 games are roughly 0.4 %. Brouwer explicitly waives
  any rights in any case.
- **Files in the Brouwer archive derived from GoGoD** carry the marker `US[GoGoD…]`,
  mainly for Go Seigen and Shusai. The processing script discards such files. In the
  folders intended for the collections they are rare: Honinbo 3, Meijin 1 and Samsung 8
  files; none in Kisei, Ing, LG, Fujitsu, CJSuperGo, Chunlan and AlphaGo.

## Format findings (Brouwer archive)

- `CA`, `GM`, `FF` and `SZ` are often missing. Without `SZ`, the SGF specification sets
  19×19 as the default. Some files are UTF-8 without a `CA` property, although the SGF specification then
  assumes Latin-1. They are therefore read as UTF-8 with a fallback to Latin-1.
- Non-standard properties: `JD`, `OH`, `EVX`, `DTX`, `US`, `GC`.
- Dates given as ranges: `1955-05-06,07`, `1933-10-16..1934-01-29`. At least one file has
  only `DTX` instead of `DT`.
- Results also include `W+T` (time), `Jigo`, `Unfin`, `Void`. Komi is missing in old games
  or set to 0.
- Handicap games (`AB`/`HA`) occur. Variations and comments appear occasionally; only the
  main line is used.
- Commented AlphaGo versions are named `*c.sgf`. They contain long comment texts and are
  not used.

## Folder structure (excerpt, as of 2026-12-09)

| Folder | Contents |
|---|---|
| `Honinbo/Title/Hon-<year>-<n>.sgf` | Honinbo title matches from 1941 (451 files) |
| `Meijin/Title/`, `Kisei/Title/` | Meijin and Kisei title matches |
| `Samsung/<no>/`, `LG/<no>/`, `Fujitsu/<no>/`, `Ing/<no>/`, `Chunlan/<no>/` | international tournaments; finals as `F1.sgf`, `F2.sgf` … |
| `CJSuperGo/CJSG-<series>-<n>.sgf` | China-Japan Super Go |
| `AlphaGo/FanHui`, `LeeSedol`, `May2017`, `NewYear2017`, `selfplay*`, `Nature2017` | AlphaGo |

## Famous games in the planned period

| Game | Year | Why it is famous | Path in the archive |
|---|---|---|---|
| Takagawa's Honinbo series | 1952–60 | balanced style that amateurs can follow well | `Honinbo/Title/Hon-195*` |
| Kisei: Cho Chikun – Fujisawa Shuko | 1983 | 4–3 after trailing 0–3 | `Kisei/Title/Kis-1983-1…7.sgf` |
| China-Japan Super Go: Nie Weiping | 1985 | beats Kobayashi, Kato and Fujisawa | `CJSuperGo/CJSG-01-13…15.sgf` |
| 1st Ing Cup, final Cho Hunhyun – Nie Weiping | 1988/89 | start of Korea's rise | `Ing/01/` |
| Samsung final Gu Li – Lee Sedol | 2012 | win by W+0.5 | `Samsung/17/F1.sgf` |
| AlphaGo – Fan Hui | 2015 | first win of an AI against a professional without handicap | `AlphaGo/FanHui/` |
| AlphaGo – Lee Sedol, game 2 | 2016 | move 37, shoulder hit | `AlphaGo/LeeSedol/2.sgf` |
| Lee Sedol – AlphaGo, game 4 | 2016 | move 78, “God's move” | `AlphaGo/LeeSedol/4.sgf` |
| AlphaGo “Master” online, 60–0 | 2016/17 | first AI series against the world's top players | `AlphaGo/NewYear2017/` |
| Ke Jie – AlphaGo, Wuzhen | 2017 | end of the matches against humans | `AlphaGo/May2017/` |
| Samsung final Shin Jinseo – Choi Jeong | 2022 | modern world champion | `Samsung/27/F1.sgf` |

Lists of famous games for reference: Sensei's Library “Famous Go Games”
(<https://senseis.xmp.net/?FamousGoGames>) and Wikipedia “List of go games”
(<https://en.wikipedia.org/wiki/List_of_go_games>). That replaying professional games
conveys “a feeling for good shape and for the flow of the stones” is stated in Sensei's
Library under “Studying Professional Games”
(<https://senseis.xmp.net/?StudyingProfessionalGames>).
