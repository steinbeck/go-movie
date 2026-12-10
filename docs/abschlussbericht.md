# Go-Movie: Abschlussbericht

**Stand:** 10. Dezember 2026, abends. **Die App ist online:** <https://steinbeck.github.io/go-movie/>

## Was fertig ist

Eine Web-App, die Go-Profipartien wie einen Film abspielt. Sie läuft im Browser auf iPad,
iPhone und Mac, nach dem ersten Besuch auch ohne Netz.

- **401 Partien von 1952 bis 2026** in 15 Sammlungen, jede mit einem Satz, warum sie
  sehenswert ist:
  - Takagawa Kaku: neun Jahre Honinbo (51 Partien, 1952–1960)
  - Sakata Eio: das Rasiermesser (40, 1961–1968)
  - Otake und Ishida: Meijin der 1970er (20)
  - Takemiya Masaki: kosmisches Go (25, 1980–1989)
  - Kisei 1983: Cho Chikun gegen Fujisawa Shuko (7)
  - Cho Chikun: zehnmal Honinbo (30, 1989–1998)
  - Nie Weiping im China-Japan Super Go (12, 1985–1988)
  - Cho Hunhyun und der erste Ing-Cup (9, 1988/89)
  - Lee Changho: der Stein-Buddha (30 Weltmeisterschafts-Finals, 1997–2012)
  - Lee Sedol: Kampfgeist (30 Finals, 2001–2013)
  - AlphaGo gegen Fan Hui, Lee Sedol und Ke Jie (13)
  - AlphaGo Master: 60 Siege online (40 davon)
  - AlphaGo gegen sich selbst (30)
  - Shin Jinseo und die Weltspitze (40 Finals, 2016–2026)
  - Japans Titelkämpfe heute (30, 2016–2026)
- Dazu eine **Gesamtliste** mit Suche (Spieler, Turnier, Jahr), Filtern nach Epoche,
  Jahrzehnt, Sammlung, Favoriten und ungesehenen Partien, und eine **Zufallspartie**.
- **Abspielen:** startet von selbst; Tempo von 0,25 bis 10 Sekunden pro Zug
  (voreingestellt 2 Sekunden); Dauerschleife (am Ende 5 Sekunden Schlussstellung, dann
  1 Sekunde leeres Brett, dann von vorn); der letzte Zug ist markiert; leises Klacken bei
  jedem Zug (abschaltbar); Schieberegler über die ganze Partie; Zug vor und zurück.
  Tipp aufs Brett hält an oder spielt weiter. Der Bildschirm bleibt an, solange eine
  Partie läuft.
- **Am Mac per Tastatur:** Leertaste (Start/Pause), ← → (Zug), Pos1/Ende, + −
  (Tempo), L (Schleife), M (Ton).
- **Gedächtnis pro Gerät:** Favoriten, „gesehen“ (nach einmaligem Durchlauf bis zum
  Ende), Tempo, Schleife, Ton und „Weiterschauen“ an der zuletzt gesehenen Stelle.

## Auf iPad und iPhone ablegen

Seite in Safari öffnen, unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Danach
startet Go-Movie wie eine App im Vollbild, auch ohne Netz.

## Woher die Partien kommen

Aus Andries Brouwers Archiv am CWI Amsterdam, das er für gemeinfrei erklärt. Die
AlphaGo-Partien hat DeepMind veröffentlicht; übernommen sind nur die Züge, nicht die
Kommentare. Kommerzielle Datenbanken (GoGoD, Go4Go) und daraus abgeleitete Dateien sind
ausgeschlossen; das Aufbereitungsskript sortiert solche Dateien automatisch aus. Jede
Partiedatei nennt ihre Quelle. Das große Gesamtarchiv liegt nicht im Repository, sondern
in Dropbox unter `develop/go-movie-data/`.

## Wie geprüft wurde

- 125 automatische Tests: Einlesen der Partien, Schlagen und Ko, Abspiellogik mit
  simulierter Uhr, Suche und Filter, Gerätespeicher, Aufbereitung, Bedienelemente.
- Im Browser automatisiert durchgespielt: Partie startet selbst, Tempo auf 0,25 s, Ende
  mit Schlussbanner und Neustart, Schleife aus, Tastatur, Zurück zur Liste, „gesehen“,
  „Weiterschauen“, unbekannte Partie-Adresse, Betrieb ohne Netz (416 Dateien im
  Gerätespeicher, Startseite und Partie laden offline).
- Bildschirmfotos in iPhone-Größe hoch und quer, iPad hoch und quer, Mac, hell und
  dunkel.
- Eine unabhängige Schlussprüfung des gesamten Codes durch einen zweiten Prüfer. Kein
  kritischer Befund. Zwei wichtige Befunde und ein dritter, den ich hochgestuft habe, sind
  behoben (siehe unten).

## Was nur Du prüfen kannst

**Ton auf dem iPhone/iPad.** iOS gibt Audio erst nach einer Berührung frei. Ich habe die
Freigabe so gebaut, wie Apple es verlangt, kann es aber ohne echtes Gerät nicht hören.
Bitte einmal eine Partie öffnen, auf das Brett tippen und auf das Klacken achten. Der
Stummschalter an der Seite des iPhones muss dafür aus sein. Bleibt es still, sag mir
Bescheid.

## Was die Schlussprüfung ergab und was ich behoben habe

1. **Sammlungen passten nicht zu ihren Texten.** Hatte eine Sammlung mehr Kandidaten als
   ihre Obergrenze, blieben nur die neuesten Partien übrig. Bei Nie Weiping fehlte so
   ausgerechnet 1985, bei Cho Chikun die Jahre 1989–1992. Jetzt wird gleichmäßig über den
   ganzen Zeitraum ausgewählt, und Nie Weipings Sammlung ist auf 1985–1988 begrenzt.
2. **Ton auf iOS vermutlich stumm.** Die Freigabe hing an einer Berührungsart, die iOS
   nicht als Nutzergeste wertet. Jetzt reagiert sie auch auf das Loslassen und auf Klicks.
3. **Kleine iPhones quer.** Bei 667 × 375 Pixeln (iPhone SE quer) blieb für das Brett
   keine Höhe übrig. Jetzt stehen Brett und Bedienung schon ab 520 Pixel Breite
   nebeneinander.

## Entscheidungen, die ich unterwegs getroffen habe

- Gearbeitet habe ich direkt auf dem Hauptzweig, ohne Zwischenstufe. Du hattest die
  Umsetzung bis zur fertigen Seite freigegeben, und GitHub Pages baut von dort. Tor vor
  jeder Veröffentlichung sind die automatischen Tests.
- Die Obergrenzen der Sammlungen habe ich angehoben, damit etwa Takagawas Serie
  vollständig ist (alle 51 Titelpartien 1952–1960). Daher sind es 401 statt rund 400
  Partien.
- Die Partiedateien sind kompakter gespeichert (zehn Züge pro Zeile). Das halbiert den
  Platz, und das Format bleibt Standard-SGF.
- Auf dem Telefon im Hochformat und im Querformat entfallen Datum, Ort und Komi neben dem
  Brett, damit das Brett größer wird. Turnier und Jahr bleiben sichtbar.
- Eine unbekannte Partie-Adresse meldet „Diese Partie gibt es in der Sammlung nicht“,
  auch wenn ein Server statt eines Fehlers die Startseite schickt.
- Dazu einige rein technische Entscheidungen in Tests und Typen, die am Verhalten nichts
  ändern. Sie stehen im Arbeitsprotokoll.

## Offene kleine Punkte

Die Schlussprüfung hat neun kleinere Punkte gefunden, die die Nutzung nicht verhindern.
Ich habe sie bewusst nicht mehr angefasst:

- Ohne Netz erscheint bei einer nicht gespeicherten Datei ein englischer Browsertext unter
  der deutschen Überschrift.
- Nach einer neuen Version lädt sich die Seite kurz nach dem Öffnen einmal selbst neu.
  Die Partie läuft an der gespeicherten Stelle weiter, der Ton braucht einen neuen Tipp.
- Hat am Mac ein Schieberegler nach einem Klick den Fokus, wirken Leertaste, L, M, + und −
  erst wieder nach einem Klick daneben.
- „Zurück“ zur langen Gesamtliste springt an ihren Anfang statt an die vorherige Stelle.
- Im iPhone-Querformat wird der Randabstand für die Kamera-Aussparung doppelt
  berechnet; das kostet etwas Brettfläche.
- Barrierefreiheit: Der leere Favoritenstern ist sehr blass, und einige Symbole werden
  von Bildschirmlesern nicht zuverlässig vorgelesen.
- Zwei Feinheiten im Aufbereitungsskript, die mit den heutigen Regeln keine Folgen haben.

**Zu entscheiden:** Soll ich die ersten fünf noch beheben? Das sind kleine Eingriffe von
zusammen etwa einer Stunde, jeweils mit Test. Ohne sie bleibt die App voll benutzbar,
nur an diesen Stellen etwas holprig. Ich würde sie beheben; am meisten stört im Alltag
die Sprungmarke der Liste und der Regler-Fokus am Mac.

## Für später

- Neue Sammlungen lassen sich in `data/collections.json` ergänzen (Titel, Satz,
  Dateimuster, Spieler, Jahre, Obergrenze), dann `npm run build-library` und pushen.
  Die Seite baut sich danach selbst neu.
- Code und Dokumentation: <https://github.com/steinbeck/go-movie>
