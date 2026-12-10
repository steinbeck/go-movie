import type { Library } from '../library/types.ts';
import { TopBar } from './TopBar.tsx';

export function AboutView({ library }: { library: Library }) {
  return (
    <div class="page about">
      <TopBar />
      <header class="view-header">
        <h1>Über Go-Movie</h1>
        <p class="blurb">
          Go-Movie spielt {library.games.length} Partien von Profis wie einen Film ab, in einstellbarem Tempo und auf Wunsch in
          Dauerschleife. Wer dieselbe Partie immer wieder ansieht, bekommt ein Gefühl für gute Form und den Fluss der Steine.
        </p>
      </header>

      <h2>Bedienung</h2>
      <table>
        <tbody>
          <tr><td><kbd>Leertaste</kbd> oder Tipp aufs Brett</td><td>Abspielen / Pause</td></tr>
          <tr><td><kbd>←</kbd> <kbd>→</kbd></td><td>Zug zurück / vor</td></tr>
          <tr><td><kbd>Pos1</kbd> <kbd>Ende</kbd></td><td>Zum Anfang / zum Ende</td></tr>
          <tr><td><kbd>+</kbd> <kbd>−</kbd></td><td>Schneller / langsamer</td></tr>
          <tr><td><kbd>L</kbd></td><td>Schleife an / aus</td></tr>
          <tr><td><kbd>M</kbd></td><td>Ton an / aus</td></tr>
        </tbody>
      </table>
      <p>
        Am Ende einer Partie bleibt die Schlussstellung fünf Sekunden stehen, dann beginnt dieselbe Partie von vorn. Solange eine
        Partie läuft, bleibt der Bildschirm an.
      </p>

      <h2>Offline und am iPad</h2>
      <p>
        Beim ersten Besuch lädt die Seite alle Partien auf das Gerät, danach funktioniert sie auch ohne Netz. Am iPad oder iPhone
        legt „Teilen → Zum Home-Bildschirm“ die App als Vollbild-Symbol ab. Favoriten und „gesehen“ speichert jedes Gerät für sich.
      </p>

      <h2>Woher die Partien kommen</h2>
      <ul>
        <li>
          Fast alle Partien stammen aus dem Archiv von Andries Brouwer
          (<a href="https://homepages.cwi.nl/~aeb/go/games/" target="_blank" rel="noopener">homepages.cwi.nl/~aeb/go/games</a>),
          der sie für gemeinfrei erklärt: „I do not claim any rights on this collection. The games here are in the public domain.“
        </li>
        <li>
          Die AlphaGo-Partien hat DeepMind veröffentlicht. Übernommen sind nur die Züge, nicht die Kommentare.
        </li>
        <li>Kommerzielle Datenbanken wie GoGoD oder Go4Go und daraus abgeleitete Dateien werden nicht verwendet.</li>
        <li>Jede Partiedatei nennt ihre Quelle im Feld <code>SO</code>.</li>
      </ul>

      <h2>Technik und Lizenz</h2>
      <p>
        Der Code steht unter der MIT-Lizenz auf{' '}
        <a href="https://github.com/steinbeck/go-movie" target="_blank" rel="noopener">github.com/steinbeck/go-movie</a>. Brett,
        Spielregeln und SGF-Leser stammen aus den freien Bibliotheken von{' '}
        <a href="https://github.com/SabakiHQ" target="_blank" rel="noopener">Sabaki</a> (MIT).
      </p>
    </div>
  );
}
