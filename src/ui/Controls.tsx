import type { PlayerState } from '../player/player.ts';
import { formatSpeed, msToSlider, SLIDER_MAX, sliderToMs } from '../player/speed.ts';
import type { Prefs } from '../storage/storage.ts';
import { FirstIcon, LastIcon, LoopIcon, MuteIcon, NextIcon, PauseIcon, PlayIcon, PrevIcon, SoundIcon, StarIcon } from './icons.tsx';

export interface ControlsProps {
  state: PlayerState;
  prefs: Prefs;
  favorite: boolean;
  onToggle: () => void;
  onStep: (delta: 1 | -1) => void;
  onSeek: (index: number) => void;
  onStart: () => void;
  onEnd: () => void;
  onSpeed: (ms: number) => void;
  onLoop: () => void;
  onSound: () => void;
  onFavorite: () => void;
}

export function Controls(p: ControlsProps) {
  const running = p.state.phase !== 'paused';
  const speedText = `${formatSpeed(p.prefs.speedMs)} pro Zug`;
  return (
    <div class="controls">
      <input
        id="move-slider"
        class="move-slider"
        type="range"
        min={0}
        max={p.state.total}
        step={1}
        value={p.state.index}
        aria-label="Zug wählen"
        onInput={(e) => p.onSeek(Number(e.currentTarget.value))}
      />
      <div class="transport">
        <button type="button" class="icon-button" onClick={p.onStart} aria-label="Zum Anfang" title="Zum Anfang (Pos1)">
          <FirstIcon />
        </button>
        <button type="button" class="icon-button" onClick={() => p.onStep(-1)} aria-label="Zug zurück" title="Zug zurück (←)">
          <PrevIcon />
        </button>
        <button
          type="button"
          class="icon-button primary"
          onClick={p.onToggle}
          aria-label={running ? 'Pause' : 'Abspielen'}
          title="Abspielen / Pause (Leertaste)"
        >
          {running ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
        </button>
        <button type="button" class="icon-button" onClick={() => p.onStep(1)} aria-label="Zug vor" title="Zug vor (→)">
          <NextIcon />
        </button>
        <button type="button" class="icon-button" onClick={p.onEnd} aria-label="Zum Ende" title="Zum Ende (Ende)">
          <LastIcon />
        </button>
      </div>
      <div class="speed">
        <label for="speed-slider">Tempo</label>
        <input
          id="speed-slider"
          type="range"
          min={0}
          max={SLIDER_MAX}
          step={1}
          value={msToSlider(p.prefs.speedMs)}
          aria-valuetext={speedText}
          onInput={(e) => p.onSpeed(sliderToMs(Number(e.currentTarget.value)))}
        />
        <output for="speed-slider">{speedText}</output>
      </div>
      <div class="toggles">
        <button type="button" class={p.prefs.loop ? 'toggle on' : 'toggle'} aria-pressed={p.prefs.loop} onClick={p.onLoop} title="Schleife (L)">
          <LoopIcon size={18} /> Schleife
        </button>
        <button type="button" class={p.prefs.sound ? 'toggle on' : 'toggle'} aria-pressed={p.prefs.sound} onClick={p.onSound} title="Ton (M)">
          {p.prefs.sound ? <SoundIcon size={18} /> : <MuteIcon size={18} />} Ton
        </button>
        <button type="button" class={p.favorite ? 'toggle on' : 'toggle'} aria-pressed={p.favorite} onClick={p.onFavorite}>
          <StarIcon size={18} /> Favorit
        </button>
      </div>
    </div>
  );
}
