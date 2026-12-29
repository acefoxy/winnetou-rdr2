import { describe, expect, it } from 'vitest';
import { QUALITY_PRESETS } from '../src/engine/QualityManager';
import {
  computeMotionBlurScale,
  getLightingMoodProfile,
  getTaaJitterOffset,
  halton,
} from '../src/engine/RenderingConfig';

describe('AAA RDR2 frontier rendering pipeline config', () => {
  it('generates well-distributed sub-pixel Halton(2,3) TAA jitter offsets inside [-0.5, 0.5]', () => {
    expect(halton(1, 2)).toBeCloseTo(0.5);
    expect(halton(2, 2)).toBeCloseTo(0.25);
    expect(halton(1, 3)).toBeCloseTo(1 / 3);

    const xs = new Set<number>();
    const ys = new Set<number>();
    for (let i = 0; i < 8; i++) {
      const j = getTaaJitterOffset(i, 1280, 720);
      expect(j.x).toBeGreaterThanOrEqual(-0.5);
      expect(j.x).toBeLessThanOrEqual(0.5);
      expect(j.y).toBeGreaterThanOrEqual(-0.5);
      expect(j.y).toBeLessThanOrEqual(0.5);
      xs.add(j.x);
      ys.add(j.y);
    }
    expect(xs.size).toBe(8);
    expect(ys.size).toBe(8);
  });

  it('defines distinct golden_hour and moody_overcast atmospheric lighting profiles', () => {
    const golden = getLightingMoodProfile('golden_hour');
    const overcast = getLightingMoodProfile('moody_overcast');

    expect(golden.sunIntensity).toBeGreaterThan(overcast.sunIntensity);
    expect(golden.godRayIntensity).toBeGreaterThan(overcast.godRayIntensity);
    expect(golden.lutWarmth).toBeGreaterThan(overcast.lutWarmth);
    expect(overcast.fogDensity).toBeGreaterThan(golden.fogDensity);
    expect(overcast.lutDesaturation).toBeGreaterThan(golden.lutDesaturation);
    expect(overcast.wetnessBase).toBeGreaterThan(golden.wetnessBase);
  });

  it('disables motion blur while aiming or in Dead Eye and scales smoothly with movement speed', () => {
    expect(computeMotionBlurScale(true, false, 14)).toBe(0);
    expect(computeMotionBlurScale(false, true, 14)).toBe(0);
    expect(computeMotionBlurScale(false, false, 0)).toBe(0);
    expect(computeMotionBlurScale(false, false, 1.5)).toBe(0);
    const jog = computeMotionBlurScale(false, false, 6.5);
    const gallop = computeMotionBlurScale(false, false, 13);
    expect(jog).toBeGreaterThan(0);
    expect(gallop).toBeGreaterThan(jog);
    expect(gallop).toBeLessThanOrEqual(1);
  });

  it('enables full AAA post-processing stack only on high and ultra quality presets', () => {
    for (const lowTier of [QUALITY_PRESETS.low, QUALITY_PRESETS.medium]) {
      expect(lowTier.ssao).toBe(false);
      expect(lowTier.volumetricGodRays).toBe(false);
      expect(lowTier.ssrAndProbe).toBe(false);
      expect(lowTier.bloom).toBe(false);
      expect(lowTier.taa).toBe(false);
      expect(lowTier.motionBlur).toBe(false);
      expect(lowTier.sss).toBe(true);
    }
    for (const hiTier of [QUALITY_PRESETS.high, QUALITY_PRESETS.ultra]) {
      expect(hiTier.ssao).toBe(true);
      expect(hiTier.volumetricGodRays).toBe(true);
      expect(hiTier.ssrAndProbe).toBe(true);
      expect(hiTier.bloom).toBe(true);
      expect(hiTier.taa).toBe(true);
      expect(hiTier.motionBlur).toBe(true);
      expect(hiTier.sss).toBe(true);
    }
  });
});
