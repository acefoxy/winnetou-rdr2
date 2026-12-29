import { describe, expect, it } from 'vitest';
import { QUALITY_ORDER, QUALITY_PRESETS, QualityManager } from '../src/engine/QualityManager';

describe('4-Tier Graphics Quality Switcher', () => {
  it('defines all four tiers in ascending order with monotonic grass/tree/terrain density', () => {
    expect(QUALITY_ORDER).toEqual(['low', 'medium', 'high', 'ultra']);
    for (let i = 0; i < QUALITY_ORDER.length - 1; i++) {
      const a = QUALITY_PRESETS[QUALITY_ORDER[i]];
      const b = QUALITY_PRESETS[QUALITY_ORDER[i + 1]];
      expect(a.grassDensity).toBeLessThan(b.grassDensity);
      expect(a.treeDensity).toBeLessThan(b.treeDensity);
      expect(a.terrainSegments).toBeLessThan(b.terrainSegments);
      expect(a.drawDistance).toBeLessThan(b.drawDistance);
    }
  });

  it('disables expensive features on low quality and enables them on ultra', () => {
    expect(QUALITY_PRESETS.low.shadows).toBe(false);
    expect(QUALITY_PRESETS.low.postProcessing).toBe(false);
    expect(QUALITY_PRESETS.low.reflectiveWater).toBe(false);

    expect(QUALITY_PRESETS.ultra.shadows).toBe(true);
    expect(QUALITY_PRESETS.ultra.postProcessing).toBe(true);
    expect(QUALITY_PRESETS.ultra.reflectiveWater).toBe(true);
  });

  it('persists selected quality level cleanly', () => {
    const qm = new QualityManager('high');
    expect(qm.getLevel()).toBe('high');
    qm.setLevel('low');
    expect(qm.getLevel()).toBe('low');
    const qm2 = new QualityManager();
    expect(qm2.getLevel()).toBe('low');
    qm.setLevel('high');
  });
});
