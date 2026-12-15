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

/** Stone click from the Web Audio API: a bright attack (noise) plus a dull body (sine) */
export function createClickSound(): ClickSound {
  let ctx: AudioContext | null = null;
  let noise: AudioBuffer | null = null;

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

  function noiseBuffer(c: AudioContext): AudioBuffer {
    if (noise) return noise;
    const length = Math.ceil(c.sampleRate * 0.05);
    const buffer = c.createBuffer(1, length, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 6;
    noise = buffer;
    return buffer;
  }

  return {
    unlock() {
      context();
    },
    play(volume = 1) {
      const c = context();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;

      const source = c.createBufferSource();
      source.buffer = noiseBuffer(c);
      const band = c.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2400;
      band.Q.value = 0.9;
      const click = c.createGain();
      click.gain.value = 0.55 * volume;
      source.connect(band).connect(click).connect(c.destination);
      source.start(now);

      const body = c.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime(190, now);
      body.frequency.exponentialRampToValueAtTime(90, now + 0.08);
      const thump = c.createGain();
      thump.gain.setValueAtTime(0.35 * volume, now);
      thump.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      body.connect(thump).connect(c.destination);
      body.start(now);
      body.stop(now + 0.1);
    },
  };
}
