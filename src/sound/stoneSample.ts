/** Small deterministic random generator (mulberry32), so a clip can be reproduced in tests. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DURATION_S = 0.12;

// Resonances of a hard wooden board struck by a shell stone: bright, short-lived modes
const MODES = [
  { hz: 1250, decayS: 0.016, gain: 0.35 },
  { hz: 2150, decayS: 0.012, gain: 0.9 },
  { hz: 3300, decayS: 0.009, gain: 0.7 },
  { hz: 4700, decayS: 0.006, gain: 0.45 },
];

/** Two-pole resonator: rings at `hz` and decays with time constant `decayS` (impulse response = damped sine). */
function resonate(input: Float32Array, hz: number, decayS: number, sampleRate: number): Float32Array {
  const r = Math.exp(-1 / (decayS * sampleRate));
  const a1 = 2 * r * Math.cos((2 * Math.PI * hz) / sampleRate);
  const a2 = -r * r;
  const out = new Float32Array(input.length);
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const y = input[i] + a1 * y1 + a2 * y2;
    out[i] = y;
    y2 = y1;
    y1 = y;
  }
  return out;
}

function peakOf(samples: Float32Array): number {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  return peak;
}

/**
 * Renders one "click" of a stone on the board: a very short noise strike that excites a few
 * bright board resonances, plus the high-passed strike itself for the sharp tick. No bass.
 */
export function renderStoneClick(sampleRate: number, rnd: () => number = Math.random): Float32Array {
  const length = Math.round(DURATION_S * sampleRate);

  // the strike: an impulse followed by about a millisecond of decaying noise
  const strike = new Float32Array(length);
  const strikeLength = Math.max(2, Math.round(0.0012 * sampleRate));
  strike[0] = 1;
  for (let i = 1; i < strikeLength; i++) strike[i] = (rnd() * 2 - 1) * (1 - i / strikeLength) ** 2;

  const out = new Float32Array(length);
  for (const mode of MODES) {
    // every stone sounds a little different
    const hz = mode.hz * (0.96 + 0.08 * rnd());
    const decayS = mode.decayS * (0.85 + 0.3 * rnd());
    const ring = resonate(strike, hz, decayS, sampleRate);
    const scale = mode.gain / (peakOf(ring) || 1);
    for (let i = 0; i < length; i++) out[i] += ring[i] * scale;
  }

  // the tick: the strike itself, high-passed so it adds brightness and no thump
  for (let i = 1; i < strikeLength; i++) out[i] += 0.5 * (strike[i] - strike[i - 1]);
  out[0] += 0.5 * strike[0];

  const scale = 0.9 / (peakOf(out) || 1);
  for (let i = 0; i < length; i++) out[i] *= scale;
  return out;
}
