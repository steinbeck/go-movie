import { describe, expect, it } from 'vitest';
import { faster, formatSpeed, msToSlider, sliderToMs, slower } from './speed.ts';

describe('speed slider', () => {
  it('maps left to slow and right to fast', () => {
    expect(sliderToMs(0)).toBe(10000);
    expect(sliderToMs(1000)).toBe(250);
  });

  it('is logarithmic and reversible', () => {
    for (const ms of [250, 500, 1000, 2000, 5000, 10000]) {
      expect(Math.abs(sliderToMs(msToSlider(ms)) - ms) / ms).toBeLessThan(0.01);
    }
    expect(msToSlider(2000)).toBeGreaterThan(400);
    expect(msToSlider(2000)).toBeLessThan(500);
  });

  it('speeds up and slows down in steps of 25 per cent, within limits', () => {
    expect(faster(2000)).toBe(1600);
    expect(slower(2000)).toBe(2500);
    expect(faster(260)).toBe(250);
    expect(slower(9000)).toBe(10000);
  });

  it('formats in English and German', () => {
    expect(formatSpeed(2000, 'en')).toBe('2.0 s');
    expect(formatSpeed(250, 'en')).toBe('0.25 s');
    expect(formatSpeed(10000)).toBe('10.0 s');
    expect(formatSpeed(2000, 'de')).toBe('2,0 s');
    expect(formatSpeed(250, 'de')).toBe('0,25 s');
  });
});
