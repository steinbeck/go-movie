# Go-Movie: Design-Spezifikation

**Stand:** 2026-12-10
**Status:** FREIGEGEBEN am 2026-12-10. Die Entscheidungen stehen in Abschnitt 14.

## 1. Zweck

Eine Web-App zum Go-Training durch Anschauen. Sie spielt anerkannt gute Partien von
Profis wie einen Film ab, in einstellbarem Tempo und auf Wunsch in Dauerschleife.
Dieselbe Partie läuft also immer wieder.

Das Ziel ist **Gefühl für Form und Spielfluss durch wiederholtes, passives Anschauen**.
Die App fragt nicht ab und hilft nicht beim Auswendiglernen. Wer hinschaut, soll
möglichst ungestört schauen können.

Zielgruppe ist ein Amateur im einstelligen Kyu-Bereich, der die App am iPad, am iPhone
und am Mac nutzt, auch unterwegs ohne Netz.

## 2. Anforderungen

### Abspielen
- Tempo stufenlos von 0,25 bis 10 Sekunden pro Zug, im unteren Bereich feiner abgestuft
  (logarithmische Skala). Voreinstellung: 2 Sekunden.
- Dauerschleife, standardmäßig an. Nach dem letzten Zug bleibt die Schlussstellung
  5 Sekunden stehen. Danach folgt 1 Sekunde Ausgangsstellung (leeres Brett bzw. nur
  Vorgabesteine), dann beginnt dieselbe Partie von vorn.
- Ist die Schleife aus, hält die Wiedergabe am Ende an.
- Bedienung: Start/Pause, Zug vor, Zug zurück, Anfang, Ende, Schieberegler über die ganze
  Partie.
- Tastatur (Mac): Leertaste Start/Pause, ←/→ Zug zurück/vor, Pos1/Ende, +/− schneller/
  langsamer, `L` Schleife an/aus, `M` Ton an/aus.
- Touch (iPad/iPhone): große Knöpfe; ein Tipp aufs Brett startet oder pausiert.
- Zug vor/zurück pausiert die Wiedergabe. Der Schieberegler ändert den Wiedergabezustand
  nicht: Lief die Partie, läuft sie ab der neuen Stelle weiter.
- Eine Tempoänderung wirkt sofort: Der nächste Zug folgt im neuen Abstand, gemessen ab
  der Änderung.

### Anzeige
- Der letzte Zug ist markiert (Kreis auf dem Stein).
- Steinklang bei jedem Zug, abschaltbar. Der Klang wird im Browser erzeugt, es gibt keine
  Audiodatei und damit keine Lizenzfrage.
- Neben dem Brett: Schwarz und Weiß mit Rang, Datum, Turnier und Runde, Ergebnis in Worten
  („Schwarz gewinnt durch Aufgabe“), „Zug 87 / 243“, gefangene Steine beider Seiten.
- Ein Passen wird kurz eingeblendet.
- Der Bildschirm bleibt an, solange eine Partie läuft (Screen Wake Lock API).
- Das Brett ist so groß wie möglich. Im Hochformat stehen die Bedienelemente darunter,
  im Querformat daneben.
- Helles oder dunkles Erscheinungsbild folgt der Einstellung des Geräts.
- Gezeigt wird nur die Hauptlinie. Varianten und Kommentare der Quelldateien werden beim
  Aufbereiten entfernt.

### Auswahl
- Startseite: „Weiterschauen“ (zuletzt gespielte Partie), darunter die Sammlungen als
  Karten (Titel, Anzahl, ein Satz, warum sehenswert).
- Sammlungsansicht: Beschreibung und Partienliste der Sammlung.
- Gesamtliste aller Partien mit Suchfeld (Spieler, Turnier) und Filtern: Epoche
  (1950–2015, ab 2016), Jahrzehnt, Sammlung, nur Favoriten, nur ungesehene. Sortiert nach
  Datum.
- Knopf „Zufallspartie“, der die aktiven Filter beachtet.
- Listenzeile: Schwarz – Weiß, Jahr, Turnier, Ergebnis, Favoritenstern, Haken für
  „gesehen“.
- Jede Ansicht hat eine eigene Adresse (Hash-Routing). Lesezeichen funktionieren, der
  Zurück-Knopf des Browsers führt zur Liste.

### Merken (pro Gerät)
- Favoriten, „gesehen“ (eine Partie gilt als gesehen, sobald sie einmal bis zum letzten
  Zug gelaufen ist), zuletzt gespielte Partie samt Zugnummer, Tempo, Schleife und Ton.
- Gespeichert im `localStorage` des Browsers. Kein Abgleich zwischen Geräten.
- Ist der Speicher nicht verfügbar (privater Modus, gesperrt), läuft die App ohne
  Gedächtnis weiter.

### Betrieb
- Öffentlich auf GitHub Pages.
- Offline-fähig: Beim ersten Besuch lädt das Gerät App und alle Partien (zusammen etwa
  1–2 MB). Am iPad lässt sich die App über „Zum Home-Bildschirm“ als Vollbild-App
  ablegen.
- Oberfläche auf Deutsch, Spielernamen in lateinischer Schrift.

## 3. Nicht-Ziele

- Kein Abfrage- oder Auswendiglern-Modus.
- Keine Varianten, keine Kommentare, keine KI-Analyse.
- Kein Abgleich zwischen Geräten, kein Konto, kein Server.
- Keine klassischen Partien vor 1950. Die Auswahl umfasst nur die Meister von 1950 bis
  2015 und die KI-Ära ab 2016.
- Kein Hochladen eigener Partien.

## 4. Architektur

Zwei getrennte Teile: die **Web-App** und die **Aufbereitung der Partien**.

```
go-movie/
  src/                 Web-App (Vite, TypeScript, Preact)
    sgf/               Spieldatei → GameRecord
    engine/            GameRecord → Stellungen
    player/            Abspiellogik (Zustandsautomat)
    board/             Brettdarstellung
    sound/             Steinklang
    library/           Sammlungen, Liste, Suche, Filter, Zufall
    storage/           localStorage-Hülle
    ui/                Ansichten: Start, Sammlung, Liste, Player, Über
  public/
    games/<id>.sgf     aufbereitete Partien (nur Hauptlinie)
    data/index.json    Spieldaten aller Partien
    data/collections.json  Sammlungen mit aufgelösten Partie-IDs
  data/
    collections.json   Auswahlregeln (von Hand gepflegt)
  tools/               Node-Skripte: Archiv holen, Bibliothek bauen
  docs/
```

### Abhängigkeiten
- `vite`, `typescript`, `preact` **10.x**. `@sabaki/shudan` verlangt Preact 8 oder 10,
  Preact 11 wird nicht unterstützt.
- `@sabaki/sgf`: Spieldateien lesen und schreiben.
- `@sabaki/go-board`: Brettlogik, also Steine setzen, Gefangene entfernen, Zulässigkeit
  prüfen.
- `@sabaki/shudan`: Brett als Preact-Komponente.
- `vite-plugin-pwa`: Offline-Fähigkeit und Manifest.
- `vitest`: Tests.
- Versionen werden fest eingetragen. Ganz frische Versionen (jünger als zwei Wochen)
  meiden wir; Beispiel: `@sabaki/shudan` 1.8.0 statt 1.9.0.

### Bausteine und Schnittstellen

```ts
// sgf: Spieldatei lesen
type Vertex = [x: number, y: number];
interface Move { color: 'B' | 'W'; vertex: Vertex | null }   // null = Passen
interface GameMeta {
  id: string;
  black: { name: string; rank?: string };
  white: { name: string; rank?: string };
  date: string;        // Anzeigeform, z.B. "1983-01-13"
  year: number;
  event?: string; round?: string; place?: string;
  result?: string;     // Roh-RE, z.B. "B+R", "W+0.5", "Jigo"
  komi?: number; handicap: number;
  source: { name: string; url: string };
}
interface GameRecord {
  meta: GameMeta; size: 19;
  setup: { black: Vertex[]; white: Vertex[] };
  moves: Move[];
}
function parseGame(sgfText: string, id: string): GameRecord;   // wirft GameParseError

// engine: alle Stellungen vorberechnen
interface Position {
  signMap: number[][];          // 1 Schwarz, -1 Weiß, 0 leer
  lastMove: Vertex | null;
  pass: boolean;
  capturedByBlack: number; capturedByWhite: number;
}
function buildPositions(record: GameRecord): Position[];
// positions[0] = Ausgangsstellung, positions[n] = nach Zug n. Wirft IllegalMoveError.

// player: Abspiellogik, ohne DOM
interface Clock { set(fn: () => void, ms: number): unknown; clear(h: unknown): void }
type Phase = 'paused' | 'playing' | 'holdEnd' | 'holdStart';
interface PlayerState { index: number; total: number; phase: Phase; speedMs: number; loop: boolean }
function createPlayer(opts: {
  total: number; clock: Clock; speedMs: number; loop: boolean;
  onChange: (s: PlayerState) => void;
  onMove?: (index: number) => void;     // für Klang
  onFinished?: () => void;              // für „gesehen“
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
// Schlüssel mit Versionspräfix "go-movie:v1:", alle Zugriffe in try/catch.
```

Die Clock wird in den Tests durch eine simulierte Uhr ersetzt. So lassen sich Tempo,
Schleife und Haltephasen ohne Warten prüfen.

### Zustandsautomat des Players
- `playing`: Nach `speedMs` folgt der nächste Zug. Beim letzten Zug wird `onFinished`
  ausgelöst; danach geht es mit Schleife in `holdEnd`, ohne Schleife in `paused`.
- `holdEnd` (5 s) → Index 0, `holdStart` (1 s) → `playing` ab Zug 1.
- `paused`: kein Timer aktiv.
- `play()` am Ende ohne Schleife beginnt von vorn.
- `destroy()` räumt alle Timer ab (Seitenwechsel).

### Brett und Klang
- Shudan zeichnet das Brett mit Holzoptik und markiert den letzten Zug. Koordinaten am
  Rand blenden wir aus, um das Brett ruhig zu halten.
- Klang: ein kurzer Rauschimpuls mit Bandpass über die Web Audio API. Der Audio-Kontext
  wird beim ersten Tipp auf Start entsperrt, wie iOS es verlangt. Unterhalb von etwa
  0,3 s pro Zug bleibt der Klang an, wird aber leiser.

## 5. Ansichten und Routen

| Route | Ansicht |
|---|---|
| `#/` | Start: Weiterschauen, Sammlungen, Link zur Gesamtliste |
| `#/c/<collectionId>` | Sammlung |
| `#/all` | Gesamtliste mit Suche und Filtern |
| `#/g/<gameId>` | Player |
| `#/about` | Über: Quellen, Lizenzen, Bedienung |

Für rund 400 Listeneinträge ist keine Virtualisierung nötig.

## 6. Partiensammlung

### Quellen
- **Andries Brouwers Partienarchiv** am CWI Amsterdam
  (<https://homepages.cwi.nl/~aeb/go/games/>, Gesamtarchiv `games.7z`, rund 29 MB, über
  99.000 Partien). Brouwer schreibt dort: „I do not claim any rights on this collection.
  The games here are in the public domain.“
- Die **AlphaGo-Partien** (DeepMind) liegen im selben Archiv unter `AlphaGo/`. Verwendet
  werden nur die Fassungen ohne Kommentare, also nicht `*c.sgf`. Zur Lizenzfrage siehe
  Abschnitt 14.
- **Nicht verwendet:** GoGoD und Go4Go (kommerziell) sowie jede Datei mit `US[GoGoD…]`,
  also als aus GoGoD stammend gekennzeichnet. Das Aufbereitungsskript sortiert solche
  Dateien automatisch aus.

Einzelheiten und Belege stehen in [`docs/quellen-und-lizenzen.md`](../../quellen-und-lizenzen.md).

### Umfang und Sammlungen
Rund 400 Partien in etwa 14 Sammlungen. Eine Partie darf in mehreren Sammlungen stehen.
Vorgesehene Sammlungen; die genaue Auswahl regeln die Auswahlregeln:

1. Takagawa Kaku: Honinbo-Serie der 1950er (`Honinbo/Title/`), ausgewogen und gut lesbar
2. Sakata Eio: Honinbo der 1960er
3. Otake Hideo und Ishida Yoshio: Meijin der 1970er (`Meijin/Title/`), schöne Form
4. Takemiya Masaki: „kosmischer“ Stil, Honinbo der 1980er
5. Kisei 1983: Cho Chikun gegen Fujisawa Shuko, 4:3 nach 0:3 (`Kisei/Title/Kis-1983-*`)
6. Cho Chikun: Honinbo-Serie 1989–1998
7. Nie Weiping: China-Japan Super Go 1985 (`CJSuperGo/CJSG-01-*`)
8. Cho Hunhyun und der erste Ing-Cup 1988/89 (`Ing/01/`)
9. Lee Changho: Weltmeisterschafts-Finals (Samsung, LG, Fujitsu, Ing)
10. Lee Sedol: Finals 2000–2015
11. AlphaGo gegen Fan Hui, Lee Sedol und Ke Jie (`AlphaGo/FanHui`, `LeeSedol`, `May2017`)
12. AlphaGo „Master“ online 2016/17 (`AlphaGo/NewYear2017`)
13. AlphaGo gegen sich selbst (`AlphaGo/selfplay2`, `Nature2017`)
14. Shin Jinseo und die Weltspitze: Finals 2016–2025 (Samsung, LG, Ing, Chunlan)
15. Japans Titelträger heute: Iyama Yuta, Ichiriki Ryo, Shibano Toramaru

### Auswahlregeln (`data/collections.json`)
Von Hand gepflegt, später erweiterbar:

```json
{
  "id": "kisei-1983",
  "title": "Kisei 1983: Cho Chikun gegen Fujisawa Shuko",
  "blurb": "Cho Chikun liegt 0:3 zurück und gewinnt die nächsten vier Partien.",
  "include": [
    { "glob": "Kisei/Title/Kis-1983-*.sgf" }
  ],
  "games": [],
  "filter": { "player": null, "yearFrom": null, "yearTo": null, "finalsOnly": false },
  "limit": 30
}
```

`include` wählt Dateien per Muster, `games` nennt einzelne Pfade ausdrücklich, und
`filter` schränkt weiter ein. Der Spielerfilter vergleicht normalisierte Namen über eine
Alias-Tabelle. `limit` deckelt die Sammlung, wobei die neuesten zuerst kommen.

### Aufbereitung (`tools/`)
1. `npm run fetch-archive`: lädt `games.7z` nach `../go-movie-data/` (überschreibbar mit
   `GO_MOVIE_DATA`) und entpackt es mit `7zz` in ein Cache-Verzeichnis außerhalb von
   Dropbox (`~/Library/Caches/go-movie` bzw. `~/.cache/go-movie`, überschreibbar mit
   `GO_MOVIE_CACHE`), damit nicht 99.000 Einzeldateien synchronisiert werden.
   Downloaddatum und SHA-256 werden in `archive.json` neben dem Archiv protokolliert.
2. `npm run build-library`:
   - löst die Auswahlregeln gegen das entpackte Archiv auf;
   - verwirft `US[GoGoD…]`, kommentierte AlphaGo-Fassungen (`*c.sgf`), andere Brettgrößen
     als 19×19 und Partien mit weniger als 60 Zügen;
   - dekodiert UTF-8 und fällt auf Latin-1 zurück, denn viele Dateien haben kein `CA[]`;
   - liest jede Datei, behält nur die Hauptlinie und spielt sie mit `@sabaki/go-board`
     komplett durch. Unzulässige Züge führen zum Ausschluss mit Begründung im Bericht;
   - schreibt normalisierte SGFs (`CA[UTF-8]`, `SZ[19]`, Standard-Kopfdaten, `SO[<Quell-URL>]`,
     ohne Kommentare und Varianten) nach `public/games/<id>.sgf`;
   - schreibt `public/data/index.json` und `public/data/collections.json`;
   - gibt einen Bericht aus: Partien je Sammlung, Ausschlüsse mit Grund, Gesamtzahl.
     Ist eine Sammlung leer, bricht das Skript ab. Liegt die Gesamtzahl außerhalb von
     300–500, gibt es eine Warnung.
3. **IDs** werden stabil aus dem Quellpfad abgeleitet, zum Beispiel
   `Kisei/Title/Kis-1983-1.sgf` → `kisei-title-kis-1983-1`.
4. **Datumsangaben**: Brouwer nutzt Bereiche wie `1955-05-06,07` oder
   `1933-10-16..1934-01-29`. Angezeigt wird das erste Datum, das Jahr kommt aus den ersten
   vier Ziffern. Fehlt `DT`, wird `DTX` verwendet.

`index.json` enthält je Partie: `id`, Spieler und Ränge, `date`, `year`, `event`,
`round`, `result`, `komi`, `handicap`, Zugzahl, Sammlungs-IDs und Quelle. Bei rund 400
Partien sind das etwa 100 KB.

## 7. Offline und Aktualisierung
`vite-plugin-pwa` (Workbox) legt beim ersten Besuch App, `index.json`,
`collections.json` und alle SGFs im Cache ab. Neue Versionen werden im Hintergrund
geladen und beim nächsten Öffnen aktiv. Ein Manifest mit Symbol (ein Go-Stein) erlaubt
„Zum Home-Bildschirm“.

## 8. Veröffentlichung
- Öffentliches Repository `steinbeck/go-movie`.
- GitHub Actions: Bei jedem Push auf `main` laufen `npm ci`, `npm test` und
  `npm run build`, danach wird auf GitHub Pages veröffentlicht. Vite-`base` ist
  `/go-movie/`.
- Die aufbereiteten Partien liegen im Repo. Das Gesamtarchiv nie, siehe Abschnitt 14.

## 9. Fehlerbehandlung
- Partie lässt sich nicht laden oder lesen: Hinweis und Rückweg zur Liste. Fehlerhafte
  Partien sollten schon die Aufbereitung aussortiert haben.
- `index.json` lädt nicht und ist auch nicht im Cache: klare Meldung mit Knopf
  „Neu laden“.
- Audio blockiert: stumm weiterspielen.
- Wake Lock nicht verfügbar oder abgelehnt: ignorieren. Nach dem Zurückkehren in den Tab
  wird er neu angefordert.
- `localStorage` nicht verfügbar: Standardwerte, kein Absturz.

## 10. Tests
- **Vitest, Logik:**
  - `sgf`: Kopfdaten, Vorgabesteine (AB/AW, HA), Passen, Hauptlinie bei Varianten,
    fehlende Felder, Datumsbereiche.
  - `engine`: Schlagen, Ko, Gefangenenzähler, unzulässiger Zug → Fehler.
  - `player` mit simulierter Uhr: Tempo, Tempowechsel im Lauf, Schleife mit Haltephasen,
    Ende ohne Schleife, step pausiert, seek behält den Zustand, `onFinished` genau einmal
    pro Durchlauf, `destroy` räumt Timer ab.
  - `library`: Suche, Filterkombinationen, Zufall mit festem Startwert.
  - `storage`: Rundreise, Verhalten ohne `localStorage`.
  - `tools`: Dekodierung UTF-8/Latin-1, Normalisierung, GoGoD-Ausschluss, ID-Bildung.
- **Aufbereitung:** Jede aufgenommene Partie wurde einmal vollständig regelgerecht
  durchgespielt.
- **Browser-Abnahme:** App in iPhone-, iPad- und Mac-Größe öffnen, Bildschirmfotos
  prüfen, eine Partie in Schleife laufen lassen, offline neu laden.

## 11. Rechenaufwand
Installation, Build, Tests und das Aufbereiten von rund 400 Partien dauern jeweils unter
einer Minute (Download des Archivs: etwa 7 s, Entpacken: etwa 7 s). Das läuft lokal auf
einem Arbeitsrechner. Größere Auswertungen über das Gesamtarchiv gehören auf einen
Rechenserver.

## 12. Ablageorte
- Repository: Code, Dokumentation, Auswahlregeln und später die aufbereiteten
  Partien.
- Außerhalb des Repos (`../go-movie-data/`, nicht versioniert): das heruntergeladene
  Gesamtarchiv `games.7z` und `archive.json`. Der entpackte Inhalt liegt im
  Cache-Verzeichnis außerhalb von Dropbox, siehe Abschnitt 6.

## 13. Reihenfolge der Umsetzung (Grobplan)
Der ausführliche Implementierungsplan folgt nach Freigabe dieser Spezifikation.
1. Projektgerüst (Vite, TypeScript, Preact, Vitest), CI.
2. `sgf` und `engine` mit Tests.
3. `player` mit Tests.
4. Aufbereitungsskripte und Auswahlregeln; erste Bibliothek.
5. Player-Ansicht (Brett, Bedienung, Klang, Wake Lock).
6. Bibliothek (Start, Sammlungen, Liste, Filter, Zufall), Speicherung.
7. Offline/PWA, Über-Seite.
8. Browser-Abnahme, Veröffentlichung auf GitHub Pages.

## 14. Entscheidungen (getroffen am 2026-12-10)

1. **Spezifikation freigegeben.** Umsetzung danach ohne weitere Rückfragen bis zur
   veröffentlichten Seite.
2. **AlphaGo-Partien werden aufgenommen**, mit DeepMind als Quelle und ohne Kommentare.
   Begründung: Züge sind Fakten, die geschützten Kommentare fehlen.
3. **Die rund 400 aufbereiteten Partien liegen im Repository**, jede mit Quellenangabe
   (`SO[]`). Das Gesamtarchiv kommt nie ins Repo.
4. **Der Code steht unter der MIT-Lizenz.** Die Partien bleiben gemeinfrei, die Quellen
   werden genannt.

## 15. Technische Befunde aus der Vorabprüfung

- `@sabaki/sgf` lädt beim Import `fs`, `iconv-lite` und `jschardet`. Im Browser-Bündel
  werden diese drei per Vite-Alias auf eine leere Datei umgeleitet. Das spart rund
  600 kB, und Node-Polyfills sind nicht nötig. Die App nutzt nur `parse(string)`.
- `@sabaki/sgf` ist CommonJS: Import mit `import sgf from '@sabaki/sgf'`, nicht mit
  benannten Importen.
- `@sabaki/go-board`: `makeMove` liefert ein neues Brett, `set()` verändert das Brett
  dagegen selbst. Die Ko-Sperre (`preventKo`) bleibt aus, weil sie auch nach einem Passen
  greift und sonst falsche Fehler meldet. `tt` als Passen wird selbst auf `null`
  umgesetzt.
- `@sabaki/shudan` 1.8.0: `BoundedGoban` berechnet die Feldgröße aus `maxWidth` und
  `maxHeight`, die ein `ResizeObserver` auf dem Container liefert. Holzoptik ist im CSS
  enthalten.
- Versionen: vite 8.3.8, preact 10.29.8, @preact/preset-vite 2.10.6, vitest 5.1.2,
  jsdom 31.0.1, vite-plugin-pwa 2.0.0, typescript 7.0.2.
- Die Partien des Archivs ohne Datum (AlphaGo-Selbstspiele) bekommen über die
  Auswahlregel ein Ersatzdatum (`defaultDate`).
