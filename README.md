# Go-Movie

Eine Web-App zum Go-Training durch Anschauen: Sie spielt anerkannt gute Profipartien wie
einen Film ab, in einstellbarem Tempo und auf Wunsch in Dauerschleife. So prägen sich
Form und Spielfluss durch Wiederholung ein.

**Status:** Entwurfsphase. Die Spezifikation liegt als Entwurf vor, Code gibt es noch
nicht.

## Geplanter Umfang

- Rund 400 Partien von 1950 bis heute in etwa 14 thematischen Sammlungen, dazu eine
  durchsuchbare Gesamtliste.
- Wiedergabe mit 0,25 bis 10 Sekunden pro Zug, Dauerschleife, Steinklang, Markierung des
  letzten Zugs, Schieberegler.
- Läuft im Browser auf iPad, iPhone und Mac, auch offline. Veröffentlicht auf GitHub
  Pages.
- Favoriten und „gesehen“ werden pro Gerät im Browser gespeichert.

## Dokumentation

- [Design-Spezifikation (Entwurf)](docs/superpowers/specs/2026-12-10-go-movie-design.md)
- [Quellen und Lizenzen der Partien](docs/quellen-und-lizenzen.md)

## Partien und Daten

Die Partien stammen aus Andries Brouwers gemeinfreiem Archiv
(<https://homepages.cwi.nl/~aeb/go/games/>). Das Gesamtarchiv (`games.7z`) liegt **nicht**
in diesem Repository. Es wird bei Bedarf heruntergeladen und außerhalb des Repos abgelegt,
standardmäßig in `../go-movie-data/`. Kommerzielle Datenbanken (GoGoD, Go4Go) und daraus
abgeleitete Dateien werden nicht verwendet.
