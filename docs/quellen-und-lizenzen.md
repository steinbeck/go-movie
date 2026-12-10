# Quellen und Lizenzen der Partien

**Stand der Recherche:** 2026-12-10. Das ist keine Rechtsberatung.

## Ergebnis in Kürze

Die Sammlung wird fast vollständig aus **Andries Brouwers Partienarchiv** am CWI Amsterdam
zusammengestellt. Brouwer erklärt das Archiv für gemeinfrei. Es enthält japanische
Titelkämpfe seit den 1940ern, internationale Finals bis 2025 und die von DeepMind
veröffentlichten AlphaGo-Partien. Kommerzielle Datenbanken (GoGoD, Go4Go) und daraus
abgeleitete Dateien werden nicht verwendet.

**Das Gesamtarchiv liegt nie im Repository.** Es wird bei Bedarf heruntergeladen und
außerhalb des Repos abgelegt (`../go-movie-data/`). Ins Repo kommen höchstens die rund
400 ausgewählten, aufbereiteten Partien, jeweils mit Quellenangabe (`SO[]`). Siehe die
offenen Entscheidungen in der Spezifikation.

## Quellen

| Quelle | Anzahl | Lizenz (Beleg) | Verwendung |
|---|---|---|---|
| **Brouwer/CWI**: <https://homepages.cwi.nl/~aeb/go/games/>, Gesamtarchiv `games.7z` (rund 29 MB) | über 99.000 Dateien | „I do not claim any rights on this collection. The games here are in the public domain.“ (dieselbe URL) | **Hauptquelle** |
| **AlphaGo** (DeepMind), im Brouwer-Archiv unter `AlphaGo/` | 221 Dateien (Fan Hui 5, Lee Sedol 11 mit kommentierten Fassungen, Wuzhen 6, Master 65, Selbstspiele, Zero) | **keine ausdrückliche Lizenz.** DeepMind nennt die Selbstspiele „a special gift to fans“ (<https://deepmind.google/discover/blog/alphagos-next-move/>) | geplant, nur ohne Kommentare; Entscheidung offen |
| GoGameGuru commented games (<https://github.com/gogameguru/commented-go-games>) | 13 | CC BY-NC-SA 4.0 | nicht vorgesehen (ihr Wert liegt in den Kommentaren, die die App nicht zeigt) |
| yenw/computer-go-dataset, `Professional/` | 73.522 | keine Lizenz | **nicht verwenden**: Indizien für einen Abzug aus GoGoD (Dateinamensschema, Namensumschrift) |
| featurecat/go-dataset, `Pro/` | 10.349 | GPL-3.0 laut Repo | ungeeignet: Zeichensalat, Server-Handles, Lehrpartien |
| JGDB (<https://pjreddie.com/projects/jgdb/>) | über 500.000 | gemeinfrei | ungeeignet: Namen und Turniere entfernt |
| GoGoD (<https://gogodonline.co.uk>) | über 136.000 | kommerziell, „GoGoD asserts its rights to any copyright that may apply“ | **nicht verwenden** |
| Go4Go | über 40.000 | Abo, „All Rights Reserved“ | **nicht verwenden** |
| badukmovies, gokifu | – | – | nicht mehr nutzbar (Spamseite bzw. keine Antwort) |

## Rechtliche Einordnung

- **Züge einer Partie** gelten allgemein als Fakten ohne Urheberrecht. Selbst GoGoD
  spricht von einer „widely accepted (though strictly untested) assumption … individual
  game records cannot be copyrighted“.
- **Kommentare** sind urheberrechtlich geschützte Texte, etwa Fan Huis Kommentare zu den
  AlphaGo-Partien. Die App übernimmt keine Kommentare.
- **EU-Datenbankrecht** (§ 87b UrhG,
  <https://www.gesetze-im-internet.de/urhg/__87b.html>): Verboten ist nur die Übernahme
  eines „wesentlichen Teils“ einer geschützten Datenbank oder die wiederholte
  systematische Entnahme. Rund 400 von über 99.000 Partien sind etwa 0,4 %. Brouwer
  verzichtet ohnehin ausdrücklich auf Rechte.
- **Aus GoGoD abgeleitete Dateien im Brouwer-Archiv** tragen die Kennzeichnung
  `US[GoGoD…]`, vor allem bei Go Seigen und Shusai. Solche Dateien sortiert das
  Aufbereitungsskript aus. In den für die Sammlungen vorgesehenen Ordnern ist das selten:
  Honinbo 3, Meijin 1 und Samsung 8 Dateien, in Kisei, Ing, LG, Fujitsu, CJSuperGo,
  Chunlan und AlphaGo keine.

## Formatbefunde (Brouwer-Archiv)

- Oft fehlen `CA`, `GM`, `FF` und `SZ`. Ohne `SZ` gilt laut Spezifikation 19×19.
  Ein Teil der Dateien ist UTF-8 ohne `CA`-Angabe, obwohl die SGF-Spezifikation dann
  Latin-1 annimmt. Daher als UTF-8 lesen und auf Latin-1 zurückfallen.
- Nichtstandard-Felder: `JD`, `OH`, `EVX`, `DTX`, `US`, `GC`.
- Datumsangaben als Bereiche: `1955-05-06,07`, `1933-10-16..1934-01-29`. Mindestens eine
  Datei hat nur `DTX` statt `DT`.
- Ergebnisse auch `W+T` (Zeit), `Jigo`, `Unfin`, `Void`. Komi fehlt bei alten Partien
  oder steht auf 0.
- Vorgabepartien (`AB`/`HA`) kommen vor. Varianten und Kommentare gibt es vereinzelt;
  verwendet wird nur die Hauptlinie.
- Kommentierte AlphaGo-Fassungen heißen `*c.sgf`. Sie enthalten lange Kommentartexte und
  werden nicht verwendet.

## Ordnerstruktur (Auszug, Stand 2026-12-09)

| Ordner | Inhalt |
|---|---|
| `Honinbo/Title/Hon-<Jahr>-<n>.sgf` | Honinbo-Titelkämpfe ab 1941 (451 Dateien) |
| `Meijin/Title/`, `Kisei/Title/` | Meijin- und Kisei-Titelkämpfe |
| `Samsung/<Nr>/`, `LG/<Nr>/`, `Fujitsu/<Nr>/`, `Ing/<Nr>/`, `Chunlan/<Nr>/` | internationale Turniere; Finals als `F1.sgf`, `F2.sgf` … |
| `CJSuperGo/CJSG-<Serie>-<n>.sgf` | China-Japan Super Go |
| `AlphaGo/FanHui`, `LeeSedol`, `May2017`, `NewYear2017`, `selfplay*`, `Nature2017` | AlphaGo |

## Berühmte Partien im vorgesehenen Zeitraum

| Partie | Jahr | Warum berühmt | Pfad im Archiv |
|---|---|---|---|
| Takagawas Honinbo-Serie | 1952–60 | ausgewogener, für Amateure gut lesbarer Stil | `Honinbo/Title/Hon-195*` |
| Kisei: Cho Chikun – Fujisawa Shuko | 1983 | 4:3 nach 0:3 | `Kisei/Title/Kis-1983-1…7.sgf` |
| China-Japan Super Go: Nie Weiping | 1985 | schlägt Kobayashi, Kato und Fujisawa | `CJSuperGo/CJSG-01-13…15.sgf` |
| 1. Ing-Cup, Finale Cho Hunhyun – Nie Weiping | 1988/89 | Beginn von Koreas Aufstieg | `Ing/01/` |
| Samsung-Finale Gu Li – Lee Sedol | 2012 | Sieg mit W+0,5 | `Samsung/17/F1.sgf` |
| AlphaGo – Fan Hui | 2015 | erster Sieg einer KI gegen einen Profi ohne Vorgabe | `AlphaGo/FanHui/` |
| AlphaGo – Lee Sedol, Partie 2 | 2016 | Zug 37, Schulterschlag | `AlphaGo/LeeSedol/2.sgf` |
| Lee Sedol – AlphaGo, Partie 4 | 2016 | Zug 78, „Gottes Zug“ | `AlphaGo/LeeSedol/4.sgf` |
| AlphaGo „Master“ online, 60:0 | 2016/17 | erste KI-Serie gegen die Weltspitze | `AlphaGo/NewYear2017/` |
| Ke Jie – AlphaGo, Wuzhen | 2017 | Abschluss der Matches gegen Menschen | `AlphaGo/May2017/` |
| Samsung-Finale Shin Jinseo – Choi Jeong | 2022 | moderner Weltmeister | `Samsung/27/F1.sgf` |

Listen berühmter Partien als Referenz: Sensei's Library „Famous Go Games“
(<https://senseis.xmp.net/?FamousGoGames>) und Wikipedia „List of go games“
(<https://en.wikipedia.org/wiki/List_of_go_games>). Dass das Nachspielen von Profipartien
„a feeling for good shape and for the flow of the stones“ vermittelt, steht bei Sensei's
Library unter „Studying Professional Games“
(<https://senseis.xmp.net/?StudyingProfessionalGames>).
