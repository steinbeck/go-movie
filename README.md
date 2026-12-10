# Go-Movie

Eine Web-App zum Go-Training durch Anschauen: Sie spielt anerkannt gute Profipartien wie
einen Film ab, in einstellbarem Tempo und auf Wunsch in Dauerschleife. So prägen sich
Form und Spielfluss durch Wiederholung ein.

**Zur App:** <https://steinbeck.github.io/go-movie/>

## Was die App kann

- 404 Partien von 1952 bis 2026 in 15 thematischen Sammlungen, dazu eine durchsuchbare
  Gesamtliste mit Filtern und Zufallspartie.
- Wiedergabe mit 0,25 bis 10 Sekunden pro Zug, Dauerschleife, Steinklang, Markierung des
  letzten Zugs, Schieberegler, Tastaturkürzel.
- Läuft im Browser auf iPad, iPhone und Mac, auch offline („Zum Home-Bildschirm“).
- Favoriten und „gesehen“ speichert jedes Gerät für sich.

## Entwicklung

```sh
npm install
npm run dev          # Entwicklungsserver
npm test             # Tests
npm run build        # Produktionsbau nach dist/
```

Node 24 oder neuer. Jeder Push auf `main` baut und veröffentlicht die Seite über GitHub
Actions auf GitHub Pages.

## Partien neu zusammenstellen

Die Auswahl steht in [`data/collections.json`](data/collections.json): je Sammlung Titel,
Beschreibung und Regeln (Dateimuster im Archiv, Spieler, Jahre, nur Finals, Höchstzahl).

```sh
npm run fetch-archive   # lädt Brouwers Archiv nach ../go-movie-data/ und entpackt es
npm run build-library   # schreibt public/games/, public/data/ und data/library-report.md
```

Das Archiv (`games.7z`, rund 29 MB) liegt nie im Repository. Entpackt wird nach
`~/Library/Caches/go-movie` (Linux: `~/.cache/go-movie`); beides lässt sich mit
`GO_MOVIE_DATA` und `GO_MOVIE_CACHE` umstellen. Zum Entpacken braucht es `7zz`
(`brew install sevenzip`). Die App-Symbole erzeugt `sh tools/make-icons.sh` aus
`public/icon.svg`.

## Quellen und Lizenz

Die Partien stammen aus Andries Brouwers gemeinfreiem Archiv
(<https://homepages.cwi.nl/~aeb/go/games/>), die AlphaGo-Partien von DeepMind (nur die
Züge, ohne Kommentare). Kommerzielle Datenbanken (GoGoD, Go4Go) und daraus abgeleitete
Dateien werden nicht verwendet. Einzelheiten: [docs/quellen-und-lizenzen.md](docs/quellen-und-lizenzen.md).

Der Code steht unter der [MIT-Lizenz](LICENSE). Brett, Spielregeln und SGF-Leser stammen
aus den Bibliotheken von [Sabaki](https://github.com/SabakiHQ) (MIT).

## Dokumentation

- [Design-Spezifikation](docs/superpowers/specs/2026-12-10-go-movie-design.md)
- [Implementierungsplan](docs/superpowers/plans/2026-12-10-go-movie.md)
- [Bibliotheksbericht](data/library-report.md)
