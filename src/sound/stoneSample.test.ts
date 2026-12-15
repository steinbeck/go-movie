import { describe, expect, it } from 'vitest';
import { renderStoneClick, seededRandom } from './stoneSample.ts';

const SR = 48000;

function energy(samples: Float32Array, from = 0, to = samples.length): number {
  let sum = 0;
  for (let i = from; i < to; i++) sum += samples[i] * samples[i];
  return sum;
}

/** Energy per frequency by a plain DFT; slow, but fine for a short clip in a test */
function spectrum(samples: Float32Array, sampleRate: number, maxHz = 10000, stepHz = 50): { hz: number; power: number }[] {
  const bins: { hz: number; power: number }[] = [];
  for (let hz = stepHz; hz <= maxHz; hz += stepHz) {
    let re = 0;
    let im = 0;
    const w = (2 * Math.PI * hz) / sampleRate;
    for (let i = 0; i < samples.length; i++) {
      re += samples[i] * Math.cos(w * i);
      im -= samples[i] * Math.sin(w * i);
    }
    bins.push({ hz, power: re * re + im * im });
  }
  return bins;
}

describe('renderStoneClick', () => {
  const clip = renderStoneClick(SR, seededRandom(1));

  it('is a short clip with a sensible level', () => {
    expect(clip.length).toBe(Math.round(0.12 * SR));
    const peak = Math.max(...Array.from(clip, Math.abs));
    expect(peak).toBeGreaterThan(0.5);
    expect(peak).toBeLessThanOrEqual(1);
  });

  it('starts with a sharp attack', () => {
    let peakAt = 0;
    for (let i = 1; i < clip.length; i++) if (Math.abs(clip[i]) > Math.abs(clip[peakAt])) peakAt = i;
    expect(peakAt / SR).toBeLessThan(0.003);
  });

  it('dies away quickly instead of ringing', () => {
    const total = energy(clip);
    expect(energy(clip, Math.round(0.06 * SR)) / total).toBeLessThan(0.01);
  });

  it('is bright: little energy in the bass, centre of gravity high up', () => {
    const bins = spectrum(clip, SR);
    const total = bins.reduce((s, b) => s + b.power, 0);
    const bass = bins.filter((b) => b.hz < 400).reduce((s, b) => s + b.power, 0);
    const centroid = bins.reduce((s, b) => s + b.hz * b.power, 0) / total;
    expect(bass / total).toBeLessThan(0.03);
    expect(centroid).toBeGreaterThan(1800);
    expect(centroid).toBeLessThan(5000);
  });

  it('varies slightly from stone to stone', () => {
    const a = renderStoneClick(SR, seededRandom(1));
    const b = renderStoneClick(SR, seededRandom(2));
    expect(Array.from(a)).toEqual(Array.from(clip));
    expect(Array.from(b)).not.toEqual(Array.from(a));
  });
});
