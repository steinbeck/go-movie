import { useLang } from '../i18n/context.ts';
import type { Library } from '../library/types.ts';
import { TopBar } from './TopBar.tsx';

const BROUWER = 'https://homepages.cwi.nl/~aeb/go/games/';
const REPO = 'https://github.com/steinbeck/go-movie';
const SABAKI = 'https://github.com/SabakiHQ';
const QUOTE = '“I do not claim any rights on this collection. The games here are in the public domain.”';

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

function AboutEnglish({ count }: { count: number }) {
  return (
    <>
      <header class="view-header">
        <h1>About Go-Movie</h1>
        <p class="blurb">
          Go-Movie plays {count} professional games like a film, at a speed you choose and, if you like, in an endless loop.
          Watching the same game again and again gives you a feel for good shape and the flow of the stones.
        </p>
      </header>

      <h2>Controls</h2>
      <table>
        <tbody>
          <tr><td><kbd>Space</kbd> or tap on the board</td><td>Play / pause</td></tr>
          <tr><td><kbd>←</kbd> <kbd>→</kbd></td><td>Previous / next move</td></tr>
          <tr><td><kbd>Home</kbd> <kbd>End</kbd></td><td>To the start / to the end</td></tr>
          <tr><td><kbd>+</kbd> <kbd>−</kbd></td><td>Faster / slower</td></tr>
          <tr><td><kbd>L</kbd></td><td>Loop on / off</td></tr>
          <tr><td><kbd>M</kbd></td><td>Sound on / off</td></tr>
        </tbody>
      </table>
      <p>
        At the end of a game the final position stays on screen for five seconds, then the same game starts again. While a
        game is playing, the screen stays on.
      </p>

      <h2>Offline and on the iPad</h2>
      <p>
        On your first visit the site stores all games on the device; after that it also works without a connection. On an
        iPad or iPhone, “Share → Add to Home Screen” places the app on the home screen in full screen. Favourites and “seen”
        are kept on each device separately.
      </p>

      <h2>Where the games come from</h2>
      <ul>
        <li>
          Almost all games come from Andries Brouwer's archive (<ExternalLink href={BROUWER}>homepages.cwi.nl/~aeb/go/games</ExternalLink>),
          who declares them public domain: {QUOTE}
        </li>
        <li>The AlphaGo games were published by DeepMind. Only the moves are used, not the commentary.</li>
        <li>Commercial databases such as GoGoD or Go4Go, and files derived from them, are not used.</li>
        <li>
          Every game file names its source in the <code>SO</code> property.
        </li>
      </ul>

      <h2>Technology and licence</h2>
      <p>
        The code is MIT-licensed at <ExternalLink href={REPO}>github.com/steinbeck/go-movie</ExternalLink>. Board, rules and SGF
        reader come from the free libraries of <ExternalLink href={SABAKI}>Sabaki</ExternalLink> (MIT).
      </p>
    </>
  );
}

function AboutGerman({ count }: { count: number }) {
  return (
    <>
      <header class="view-header">
        <h1>Über Go-Movie</h1>
        <p class="blurb">
          Go-Movie spielt {count} Partien von Profis wie einen Film ab, in einstellbarem Tempo und auf Wunsch in Dauerschleife.
          Wer dieselbe Partie immer wieder ansieht, bekommt ein Gefühl für gute Form und den Fluss der Steine.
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
          Fast alle Partien stammen aus dem Archiv von Andries Brouwer (<ExternalLink href={BROUWER}>homepages.cwi.nl/~aeb/go/games</ExternalLink>),
          der sie für gemeinfrei erklärt: {QUOTE}
        </li>
        <li>Die AlphaGo-Partien hat DeepMind veröffentlicht. Übernommen sind nur die Züge, nicht die Kommentare.</li>
        <li>Kommerzielle Datenbanken wie GoGoD oder Go4Go und daraus abgeleitete Dateien werden nicht verwendet.</li>
        <li>
          Jede Partiedatei nennt ihre Quelle im Feld <code>SO</code>.
        </li>
      </ul>

      <h2>Technik und Lizenz</h2>
      <p>
        Der Code steht unter der MIT-Lizenz auf <ExternalLink href={REPO}>github.com/steinbeck/go-movie</ExternalLink>. Brett,
        Spielregeln und SGF-Leser stammen aus den freien Bibliotheken von <ExternalLink href={SABAKI}>Sabaki</ExternalLink> (MIT).
      </p>
    </>
  );
}

export function AboutView({ library }: { library: Library }) {
  const { lang } = useLang();
  const count = library.games.length;
  return (
    <div class="page about">
      <TopBar />
      {lang === 'de' ? <AboutGerman count={count} /> : <AboutEnglish count={count} />}
    </div>
  );
}
