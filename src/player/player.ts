export interface Clock {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export const realClock: Clock = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

export const HOLD_END_MS = 5000;
export const HOLD_START_MS = 1000;
export const MIN_SPEED_MS = 250;
export const MAX_SPEED_MS = 10000;

export function clampSpeed(ms: number): number {
  return Math.min(MAX_SPEED_MS, Math.max(MIN_SPEED_MS, Math.round(ms)));
}

export type Phase = 'paused' | 'playing' | 'holdEnd' | 'holdStart';

export interface PlayerState {
  index: number;
  total: number;
  phase: Phase;
  speedMs: number;
  loop: boolean;
}

export interface PlayerOptions {
  total: number;
  clock: Clock;
  speedMs: number;
  loop: boolean;
  startIndex?: number;
  onChange: (state: PlayerState) => void;
  /** after every forward move, e.g. for the stone sound */
  onMove?: (index: number) => void;
  /** when playback itself has reached the last move */
  onFinished?: () => void;
}

export interface Player {
  getState(): PlayerState;
  play(): void;
  pause(): void;
  toggle(): void;
  step(delta: 1 | -1): void;
  seek(index: number): void;
  toStart(): void;
  toEnd(): void;
  setSpeed(ms: number): void;
  setLoop(on: boolean): void;
  destroy(): void;
}

export function createPlayer(opts: PlayerOptions): Player {
  const { total, clock } = opts;
  const clampIndex = (i: number) => Math.min(total, Math.max(0, Math.round(i)));

  let index = clampIndex(opts.startIndex ?? 0);
  let phase: Phase = 'paused';
  let speedMs = clampSpeed(opts.speedMs);
  let loop = opts.loop;
  let timer: unknown = null;
  let destroyed = false;

  const getState = (): PlayerState => ({ index, total, phase, speedMs, loop });
  const emit = () => {
    if (!destroyed) opts.onChange(getState());
  };
  const cancel = () => {
    if (timer !== null) clock.clear(timer);
    timer = null;
  };
  const schedule = (fn: () => void, ms: number) => {
    cancel();
    timer = clock.set(() => {
      timer = null;
      fn();
    }, ms);
  };

  function tick() {
    index += 1;
    opts.onMove?.(index);
    if (index >= total) {
      opts.onFinished?.();
      atEnd();
    } else {
      schedule(tick, speedMs);
    }
    emit();
  }

  // playback is running and has reached the last move
  function atEnd() {
    if (loop) {
      phase = 'holdEnd';
      schedule(restart, HOLD_END_MS);
    } else {
      cancel();
      phase = 'paused';
    }
  }

  function restart() {
    index = 0;
    phase = 'holdStart';
    emit();
    schedule(() => {
      phase = 'playing';
      tick();
    }, HOLD_START_MS);
  }

  function startPlaying() {
    phase = 'playing';
    schedule(tick, speedMs);
  }

  const player: Player = {
    getState,
    play() {
      if (destroyed || total === 0 || phase !== 'paused') return;
      if (index >= total) index = 0;
      startPlaying();
      emit();
    },
    pause() {
      if (destroyed || phase === 'paused') return;
      cancel();
      phase = 'paused';
      emit();
    },
    toggle() {
      if (phase === 'paused') player.play();
      else player.pause();
    },
    step(delta) {
      if (destroyed) return;
      cancel();
      phase = 'paused';
      const next = clampIndex(index + delta);
      const moved = next !== index;
      index = next;
      if (moved && delta === 1) opts.onMove?.(index);
      emit();
    },
    seek(target) {
      if (destroyed) return;
      index = clampIndex(target);
      if (phase !== 'paused') {
        if (index >= total) atEnd();
        else startPlaying();
      }
      emit();
    },
    toStart() {
      player.seek(0);
    },
    toEnd() {
      player.seek(total);
    },
    setSpeed(ms) {
      if (destroyed) return;
      speedMs = clampSpeed(ms);
      if (phase === 'playing') schedule(tick, speedMs);
      emit();
    },
    setLoop(on) {
      if (destroyed) return;
      loop = on;
      if (!on && phase === 'holdEnd') {
        cancel();
        phase = 'paused';
      }
      emit();
    },
    destroy() {
      cancel();
      destroyed = true;
    },
  };
  return player;
}
