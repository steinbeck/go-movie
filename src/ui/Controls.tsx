import { useLang } from '../i18n/context.ts';
import type { PlayerState } from '../player/player.ts';
import { formatSpeed, msToSlider, SLIDER_MAX, sliderToMs } from '../player/speed.ts';
import type { Prefs } from '../storage/storage.ts';
import { DownloadIcon, FirstIcon, LastIcon, LoopIcon, MuteIcon, NextIcon, PauseIcon, PlayIcon, PrevIcon, SoundIcon, StarIcon } from './icons.tsx';

export interface ControlsProps {
  state: PlayerState;
  prefs: Prefs;
  favorite: boolean;
  download: { url: string; fileName: string };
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
  const { lang, t } = useLang();
  const c = t.controls;
  const running = p.state.phase !== 'paused';
  const speedText = c.perMove(formatSpeed(p.prefs.speedMs, lang));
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
        aria-label={c.chooseMove}
        aria-valuetext={t.moveOf(p.state.index, p.state.total)}
        onInput={(e) => p.onSeek(Number(e.currentTarget.value))}
      />
      <div class="transport">
        <button type="button" class="icon-button" onClick={p.onStart} aria-label={c.toStart} title={c.toStartTitle}>
          <FirstIcon />
        </button>
        <button type="button" class="icon-button" onClick={() => p.onStep(-1)} aria-label={c.prev} title={c.prevTitle}>
          <PrevIcon />
        </button>
        <button
          type="button"
          class="icon-button primary"
          onClick={p.onToggle}
          aria-label={running ? c.pause : c.play}
          title={c.playPauseTitle}
        >
          {running ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
        </button>
        <button type="button" class="icon-button" onClick={() => p.onStep(1)} aria-label={c.next} title={c.nextTitle}>
          <NextIcon />
        </button>
        <button type="button" class="icon-button" onClick={p.onEnd} aria-label={c.toEnd} title={c.toEndTitle}>
          <LastIcon />
        </button>
      </div>
      <div class="speed">
        <label for="speed-slider">{c.speed}</label>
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
        <button type="button" class={p.prefs.loop ? 'toggle on' : 'toggle'} aria-pressed={p.prefs.loop} onClick={p.onLoop} title={c.loopTitle}>
          <LoopIcon size={18} /> {c.loop}
        </button>
        <button type="button" class={p.prefs.sound ? 'toggle on' : 'toggle'} aria-pressed={p.prefs.sound} onClick={p.onSound} title={c.soundTitle}>
          {p.prefs.sound ? <SoundIcon size={18} /> : <MuteIcon size={18} />} {c.sound}
        </button>
        <button type="button" class={p.favorite ? 'toggle on' : 'toggle'} aria-pressed={p.favorite} onClick={p.onFavorite}>
          <StarIcon size={18} /> {c.favorite}
        </button>
        <a class="toggle" href={p.download.url} download={p.download.fileName} title={c.downloadTitle}>
          <DownloadIcon size={18} /> {c.download}
        </a>
      </div>
    </div>
  );
}
