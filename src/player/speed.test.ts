import { describe, expect, it } from 'vitest';
import { faster, formatSpeed, msToSlider, sliderToMs, slower } from './speed.ts';

describe('Tempo-Regler', () => {
  it('bildet links langsam, rechts schnell ab', () => {
    expect(sliderToMs(0)).toBe(10000);
    expect(sliderToMs(1000)).toBe(250);
  });

  it('ist logarithmisch und umkehrbar', () => {
    for (const ms of [250, 500, 1000, 2000, 5000, 10000]) {
      expect(Math.abs(sliderToMs(msToSlider(ms)) - ms) / ms).toBeLessThan(0.01);
    }
    expect(msToSlider(2000)).toBeGreaterThan(400);
    expect(msToSlider(2000)).toBeLessThan(500);
  });

  it('macht schneller und langsamer in Stufen von 25 Prozent, begrenzt', () => {
    expect(faster(2000)).toBe(1600);
    expect(slower(2000)).toBe(2500);
    expect(faster(260)).toBe(250);
    expect(slower(9000)).toBe(10000);
  });

  it('formatiert auf Deutsch', () => {
    expect(formatSpeed(2000)).toBe('2,0 s');
    expect(formatSpeed(250)).toBe('0,25 s');
    expect(formatSpeed(10000)).toBe('10,0 s');
  });
});
