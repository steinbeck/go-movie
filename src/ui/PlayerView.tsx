import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { buildPositions, type Position } from '../engine/positions.ts';
import { createPlayer, type Player, type PlayerState, realClock } from '../player/player.ts';
import { faster, slower } from '../player/speed.ts';
import { parseGame } from '../sgf/parse.ts';
import { describeResult } from '../sgf/result.ts';
import type { GameRecord } from '../sgf/types.ts';
import { getClickSound } from '../sound/click.ts';
import { useLang } from '../i18n/context.ts';
import type { Prefs, Store } from '../storage/storage.ts';
import { Board } from './Board.tsx';
import { Controls } from './Controls.tsx';
import { gameUrl, LoadError, loadGameText } from './data.ts';
import { GameInfo } from './GameInfo.tsx';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { sgfFileName } from './format.ts';
import { Message } from './Message.tsx';
import { commandForKey } from './shortcuts.ts';
import { hasInAppHistory } from './useHashRoute.ts';
import { createWakeLock } from './wakeLock.ts';

interface Props {
  id: string;
  store: Store;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSeen: (id: string) => void;
}

interface LoadedGame {
  record: GameRecord;
  positions: Position[];
}

function goBack(e: MouseEvent) {
  if (hasInAppHistory()) {
    e.preventDefault();
    window.history.back();
  }
}

type GameError = 'game-not-found' | 'game-failed' | 'unreadable';

export function PlayerView({ id, store, favorite, onToggleFavorite, onSeen }: Props) {
  const { lang, t } = useLang();
  const [game, setGame] = useState<LoadedGame | null>(null);
  const [error, setError] = useState<GameError | null>(null);
  const [prefs, setPrefsState] = useState<Prefs>(() => store.getPrefs());
  const [state, setState] = useState<PlayerState | null>(null);
  const playerRef = useRef<Player | null>(null);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const onSeenRef = useRef(onSeen);
  onSeenRef.current = onSeen;
  const sound = useMemo(() => getClickSound(), []);
  const wake = useMemo(() => createWakeLock(), []);

  useEffect(() => () => wake.destroy(), [wake]);

  useEffect(() => {
    let cancelled = false;
    loadGameText(id)
      .then((text) => {
        const record = parseGame(text);
        return { record, positions: buildPositions(record) };
      })
      .then(
        (loaded) => {
          if (!cancelled) setGame(loaded);
        },
        (e: unknown) => {
          // a file that loads but cannot be parsed or replayed is unreadable
          if (!cancelled) setError(e instanceof LoadError && e.code !== 'library-failed' ? e.code : 'unreadable');
        },
      );
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!game) return;
    const total = game.record.moves.length;
    const last = store.getLast();
    const startIndex = last?.id === id && last.index < total ? last.index : 0;
    const player = createPlayer({
      total,
      clock: realClock,
      speedMs: prefsRef.current.speedMs,
      loop: prefsRef.current.loop,
      startIndex,
      onChange: (s) => {
        setState(s);
        store.setLast({ id, index: s.index });
      },
      onMove: () => {
        if (prefsRef.current.sound) sound.play(prefsRef.current.speedMs < 300 ? 0.5 : 1);
      },
      onFinished: () => onSeenRef.current(id),
    });
    playerRef.current = player;
    setState(player.getState());
    player.play();
    return () => {
      player.destroy();
      playerRef.current = null;
    };
  }, [game, id, store, sound]);

  useEffect(() => {
    wake.set(!!state && state.phase !== 'paused');
  }, [state?.phase, wake]);

  useEffect(() => {
    if (!game) return;
    document.title = `${game.record.meta.black.name} – ${game.record.meta.white.name} · Go-Movie`;
    return () => {
      document.title = 'Go-Movie';
    };
  }, [game]);

  const updatePrefs = (patch: Partial<Prefs>) => {
    const next = store.setPrefs(patch);
    setPrefsState(next);
    prefsRef.current = next;
    return next;
  };
  const changeSpeed = (ms: number) => {
    const next = updatePrefs({ speedMs: ms });
    playerRef.current?.setSpeed(next.speedMs);
  };
  const toggleLoop = () => {
    const next = updatePrefs({ loop: !prefsRef.current.loop });
    playerRef.current?.setLoop(next.loop);
  };
  const toggleSound = () => {
    const next = updatePrefs({ sound: !prefsRef.current.sound });
    if (next.sound) sound.unlock();
  };

  const commandsRef = useRef({ changeSpeed, toggleLoop, toggleSound });
  commandsRef.current = { changeSpeed, toggleLoop, toggleSound };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const command = commandForKey({
        key: e.key,
        targetTag: target?.tagName,
        editable: target?.isContentEditable,
        meta: e.metaKey,
        ctrl: e.ctrlKey,
        alt: e.altKey,
      });
      const player = playerRef.current;
      if (!command || !player) return;
      const c = commandsRef.current;
      switch (command) {
        case 'toggle':
          player.toggle();
          break;
        case 'next':
          player.step(1);
          break;
        case 'prev':
          player.step(-1);
          break;
        case 'start':
          player.toStart();
          break;
        case 'end':
          player.toEnd();
          break;
        case 'faster':
          c.changeSpeed(faster(prefsRef.current.speedMs));
          break;
        case 'slower':
          c.changeSpeed(slower(prefsRef.current.speedMs));
          break;
        case 'loop':
          c.toggleLoop();
          break;
        case 'sound':
          c.toggleSound();
          break;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (error) {
    const text = { 'game-not-found': t.errors.gameNotFound, 'game-failed': t.errors.gameLoadFailed, unreadable: t.errors.gameUnreadable }[error];
    return <Message title={t.errors.gameUnavailableTitle} text={text} action={<a class="button" href="#/">{t.errors.toStartPage}</a>} />;
  }
  if (!game || !state) return <p class="loading">{t.player.loading}</p>;

  const position = game.positions[state.index];
  const meta = game.record.meta;
  const passBy = position.pass ? game.record.moves[state.index - 1]?.color : undefined;
  const player = () => playerRef.current;

  return (
    <div class="player">
      <div class="player-top">
        <a class="back" href="#/" onClick={goBack}>
          {t.player.back}
        </a>
        <span class="player-title">
          {meta.black.name} – {meta.white.name}
        </span>
        <LanguageSwitch />
      </div>
      <div class="board-area">
        <Board signMap={position.signMap} lastMove={position.lastMove} onTap={() => player()?.toggle()} />
        {passBy && <div class="banner">{t.player.passes(passBy)}</div>}
        {state.phase === 'holdEnd' && <div class="banner">{t.player.end} · {describeResult(meta.result, lang)}</div>}
      </div>
      <aside class="side">
        <GameInfo meta={meta} state={state} position={position} />
        <Controls
          state={state}
          prefs={prefs}
          favorite={favorite}
          download={{ url: gameUrl(id), fileName: sgfFileName(meta.date, meta.black.name, meta.white.name) }}
          onToggle={() => player()?.toggle()}
          onStep={(d) => player()?.step(d)}
          onSeek={(i) => player()?.seek(i)}
          onStart={() => player()?.toStart()}
          onEnd={() => player()?.toEnd()}
          onSpeed={changeSpeed}
          onLoop={toggleLoop}
          onSound={toggleSound}
          onFavorite={() => onToggleFavorite(id)}
        />
      </aside>
    </div>
  );
}
