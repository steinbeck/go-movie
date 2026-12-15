import { renderStoneClick } from './stoneSample.ts';

export interface ClickSound {
  /** call from a gesture handler; iOS only allows audio after the user touches the page */
  unlock(): void;
  play(volume?: number): void;
}

type AudioContextCtor = typeof AudioContext;

let shared: ClickSound | null = null;

export function getClickSound(): ClickSound {
  shared ??= createClickSound();
  return shared;
}

// a few slightly different clicks, picked at random, so a fast game does not sound like a machine
const VARIANTS = 6;

/** Stone click from the Web Audio API: a clear, bright click of a shell stone on wood */
export function createClickSound(): ClickSound {
  let ctx: AudioContext | null = null;
  let clicks: AudioBuffer[] | null = null;

  function context(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const Ctor: AudioContextCtor | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
    return ctx;
  }

  function clickBuffers(c: AudioContext): AudioBuffer[] {
    if (clicks) return clicks;
    clicks = Array.from({ length: VARIANTS }, () => {
      const samples = renderStoneClick(c.sampleRate);
      const buffer = c.createBuffer(1, samples.length, c.sampleRate);
      buffer.getChannelData(0).set(samples);
      return buffer;
    });
    return clicks;
  }

  return {
    unlock() {
      context();
    },
    play(volume = 1) {
      const c = context();
      if (!c || c.state !== 'running') return;
      const variants = clickBuffers(c);
      const source = c.createBufferSource();
      source.buffer = variants[Math.floor(Math.random() * variants.length)];
      const gain = c.createGain();
      gain.gain.value = 0.7 * volume;
      source.connect(gain).connect(c.destination);
      source.start();
    },
  };
}
