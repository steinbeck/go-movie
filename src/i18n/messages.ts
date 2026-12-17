import type { Lang } from './lang.ts';

type Color = 'B' | 'W';

export interface Messages {
  locale: string;
  months: string[];
  language: string;
  navigation: string;
  tagline: string;
  allGames: (n: number) => string;
  allGamesTitle: string;
  randomGame: string;
  randomFromCollection: string;
  about: string;
  continueWatching: string;
  collections: string;
  collection: string;
  gamesCount: (n: number) => string;
  seenCount: (n: number) => string;
  moveOf: (index: number, total: number) => string;
  move: string;
  filteredCount: (shown: number, total: number) => string;
  resetFilters: string;
  noMatches: string;
  filters: {
    search: string;
    searchPlaceholder: string;
    epoch: string;
    epochAll: string;
    epochMasters: string;
    epochAi: string;
    decade: string;
    decadeAll: string;
    decadeName: (decade: number) => string;
    collection: string;
    collectionAll: string;
    favoritesOnly: string;
    unseenOnly: string;
  };
  list: {
    seen: string;
    addFavorite: string;
    removeFavorite: string;
  };
  player: {
    back: string;
    colorName: (color: Color) => string;
    passes: (color: Color) => string;
    end: string;
    gameLabel: string;
    captured: (n: number) => string;
    capturedBy: (color: Color) => string;
    game: (round: string) => string;
    komi: (komi: string) => string;
    handicap: (stones: number) => string;
    loading: string;
  };
  controls: {
    chooseMove: string;
    toStart: string;
    toStartTitle: string;
    prev: string;
    prevTitle: string;
    play: string;
    pause: string;
    playPauseTitle: string;
    next: string;
    nextTitle: string;
    toEnd: string;
    toEndTitle: string;
    speed: string;
    perMove: (speed: string) => string;
    loop: string;
    loopTitle: string;
    sound: string;
    soundTitle: string;
    favorite: string;
    download: string;
    downloadTitle: string;
  };
  result: {
    unknown: string;
    draw: string;
    void: string;
    unfinished: string;
    wins: (who: string) => string;
    byResignation: (who: string) => string;
    onTime: (who: string) => string;
    byForfeit: (who: string) => string;
    byPoints: (who: string, points: string, single: boolean) => string;
    other: (who: string, how: string) => string;
  };
  errors: {
    gameUnavailableTitle: string;
    gameNotFound: string;
    gameLoadFailed: string;
    gameUnreadable: string;
    noConnectionTitle: string;
    libraryLoadFailed: string;
    reload: string;
    collectionNotFoundTitle: string;
    collectionNotFound: string;
    toStartPage: string;
  };
  loadingGames: string;
}

const en: Messages = {
  locale: 'en-GB',
  months: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  language: 'Language',
  navigation: 'Navigation',
  tagline: 'Professional games as a film. Watch them again and again until shape and flow sink in.',
  allGames: (n) => `All ${n.toLocaleString('en-GB')} games`,
  allGamesTitle: 'All games',
  randomGame: 'Random game',
  randomFromCollection: 'Random game from this collection',
  about: 'About',
  continueWatching: 'Continue watching',
  collections: 'Collections',
  collection: 'Collection',
  gamesCount: (n) => `${n} ${n === 1 ? 'game' : 'games'}`,
  seenCount: (n) => `${n} seen`,
  moveOf: (index, total) => `Move ${index} / ${total}`,
  move: 'Move',
  filteredCount: (shown, total) => `${shown} of ${total} games`,
  resetFilters: 'Reset filters',
  noMatches: 'No game matches these filters.',
  filters: {
    search: 'Search',
    searchPlaceholder: 'Player, tournament or year',
    epoch: 'Era',
    epochAll: 'All eras',
    epochMasters: 'Masters 1950–2015',
    epochAi: 'AI era since 2016',
    decade: 'Decade',
    decadeAll: 'All decades',
    decadeName: (decade) => `${decade}s`,
    collection: 'Collection',
    collectionAll: 'All collections',
    favoritesOnly: 'Favourites only',
    unseenOnly: 'Unseen only',
  },
  list: {
    seen: 'Seen',
    addFavorite: 'Add to favourites',
    removeFavorite: 'Remove from favourites',
  },
  player: {
    back: '← Back',
    colorName: (color) => (color === 'B' ? 'Black' : 'White'),
    passes: (color) => `${color === 'B' ? 'Black' : 'White'} passes`,
    end: 'End',
    gameLabel: 'Game',
    captured: (n) => `${n} captured`,
    capturedBy: (color) => `Stones captured by ${color === 'B' ? 'Black' : 'White'}`,
    game: (round) => `Game ${round}`,
    komi: (komi) => `Komi ${komi}`,
    handicap: (stones) => `Handicap ${stones}`,
    loading: 'Loading game …',
  },
  controls: {
    chooseMove: 'Choose move',
    toStart: 'To the start',
    toStartTitle: 'To the start (Home)',
    prev: 'Previous move',
    prevTitle: 'Previous move (←)',
    play: 'Play',
    pause: 'Pause',
    playPauseTitle: 'Play / pause (Space)',
    next: 'Next move',
    nextTitle: 'Next move (→)',
    toEnd: 'To the end',
    toEndTitle: 'To the end (End)',
    speed: 'Speed',
    perMove: (speed) => `${speed} per move`,
    loop: 'Loop',
    loopTitle: 'Loop (L)',
    sound: 'Sound',
    soundTitle: 'Sound (M)',
    favorite: 'Favourite',
    download: 'Download SGF',
    downloadTitle: 'Save this game as an SGF file',
  },
  result: {
    unknown: 'Result unknown',
    draw: 'Draw (jigo)',
    void: 'No result',
    unfinished: 'Unfinished',
    wins: (who) => `${who} wins`,
    byResignation: (who) => `${who} wins by resignation`,
    onTime: (who) => `${who} wins on time`,
    byForfeit: (who) => `${who} wins by forfeit`,
    byPoints: (who, points, single) => `${who} wins by ${points} ${single ? 'point' : 'points'}`,
    other: (who, how) => `${who} wins (${how})`,
  },
  errors: {
    gameUnavailableTitle: 'Game not available',
    gameNotFound: 'This game is not in the collection.',
    gameLoadFailed: 'The game could not be loaded. Please check your connection.',
    gameUnreadable: 'The game file could not be read.',
    noConnectionTitle: 'No connection',
    libraryLoadFailed: 'The list of games could not be loaded. Please check your connection and reload the page.',
    reload: 'Reload',
    collectionNotFoundTitle: 'Collection not found',
    collectionNotFound: 'This collection does not exist.',
    toStartPage: 'To the start page',
  },
  loadingGames: 'Loading games …',
};

const de: Messages = {
  locale: 'de-DE',
  months: [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
  ],
  language: 'Sprache',
  navigation: 'Navigation',
  tagline: 'Profipartien als Film. Immer wieder ansehen, bis sich Form und Spielfluss einprägen.',
  allGames: (n) => `Alle ${n.toLocaleString('de-DE')} Partien`,
  allGamesTitle: 'Alle Partien',
  randomGame: 'Zufallspartie',
  randomFromCollection: 'Zufallspartie aus dieser Sammlung',
  about: 'Über',
  continueWatching: 'Weiterschauen',
  collections: 'Sammlungen',
  collection: 'Sammlung',
  gamesCount: (n) => `${n} ${n === 1 ? 'Partie' : 'Partien'}`,
  seenCount: (n) => `${n} gesehen`,
  moveOf: (index, total) => `Zug ${index} / ${total}`,
  move: 'Zug',
  filteredCount: (shown, total) => `${shown} von ${total} Partien`,
  resetFilters: 'Filter zurücksetzen',
  noMatches: 'Keine Partie passt zu diesen Filtern.',
  filters: {
    search: 'Suche',
    searchPlaceholder: 'Spieler, Turnier oder Jahr',
    epoch: 'Epoche',
    epochAll: 'Alle Epochen',
    epochMasters: 'Meister 1950–2015',
    epochAi: 'KI-Ära ab 2016',
    decade: 'Jahrzehnt',
    decadeAll: 'Alle Jahrzehnte',
    decadeName: (decade) => `${decade}er`,
    collection: 'Sammlung',
    collectionAll: 'Alle Sammlungen',
    favoritesOnly: 'Nur Favoriten',
    unseenOnly: 'Nur ungesehene',
  },
  list: {
    seen: 'Gesehen',
    addFavorite: 'Zu den Favoriten',
    removeFavorite: 'Aus den Favoriten entfernen',
  },
  player: {
    back: '← Zurück',
    colorName: (color) => (color === 'B' ? 'Schwarz' : 'Weiß'),
    passes: (color) => `${color === 'B' ? 'Schwarz' : 'Weiß'} passt`,
    end: 'Ende',
    gameLabel: 'Partie',
    captured: (n) => `${n} gefangen`,
    capturedBy: (color) => `Von ${color === 'B' ? 'Schwarz' : 'Weiß'} gefangene Steine`,
    game: (round) => `Partie ${round}`,
    komi: (komi) => `Komi ${komi}`,
    handicap: (stones) => `Vorgabe ${stones}`,
    loading: 'Partie wird geladen …',
  },
  controls: {
    chooseMove: 'Zug wählen',
    toStart: 'Zum Anfang',
    toStartTitle: 'Zum Anfang (Pos1)',
    prev: 'Zug zurück',
    prevTitle: 'Zug zurück (←)',
    play: 'Abspielen',
    pause: 'Pause',
    playPauseTitle: 'Abspielen / Pause (Leertaste)',
    next: 'Zug vor',
    nextTitle: 'Zug vor (→)',
    toEnd: 'Zum Ende',
    toEndTitle: 'Zum Ende (Ende)',
    speed: 'Tempo',
    perMove: (speed) => `${speed} pro Zug`,
    loop: 'Schleife',
    loopTitle: 'Schleife (L)',
    sound: 'Ton',
    soundTitle: 'Ton (M)',
    favorite: 'Favorit',
    download: 'SGF herunterladen',
    downloadTitle: 'Diese Partie als SGF-Datei speichern',
  },
  result: {
    unknown: 'Ergebnis unbekannt',
    draw: 'Unentschieden (Jigo)',
    void: 'Ohne Ergebnis',
    unfinished: 'Nicht zu Ende gespielt',
    wins: (who) => `${who} gewinnt`,
    byResignation: (who) => `${who} gewinnt durch Aufgabe`,
    onTime: (who) => `${who} gewinnt durch Zeitüberschreitung`,
    byForfeit: (who) => `${who} gewinnt kampflos`,
    byPoints: (who, points, single) => `${who} gewinnt mit ${points} ${single ? 'Punkt' : 'Punkten'}`,
    other: (who, how) => `${who} gewinnt (${how})`,
  },
  errors: {
    gameUnavailableTitle: 'Partie nicht verfügbar',
    gameNotFound: 'Diese Partie gibt es in der Sammlung nicht.',
    gameLoadFailed: 'Die Partie konnte nicht geladen werden. Bitte prüfe die Verbindung.',
    gameUnreadable: 'Die Partiedatei ist nicht lesbar.',
    noConnectionTitle: 'Keine Verbindung',
    libraryLoadFailed: 'Die Partienliste konnte nicht geladen werden. Bitte prüfe die Verbindung und lade die Seite neu.',
    reload: 'Neu laden',
    collectionNotFoundTitle: 'Sammlung nicht gefunden',
    collectionNotFound: 'Diese Sammlung gibt es nicht.',
    toStartPage: 'Zur Startseite',
  },
  loadingGames: 'Partien werden geladen …',
};

export const messages: Record<Lang, Messages> = { en, de };
