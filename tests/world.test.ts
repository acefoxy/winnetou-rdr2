import { describe, expect, it } from 'vitest';
import { REGION_ORDER, REGIONS } from '../src/data/regions';
import { getTerrainHeight, getTerrainSlope } from '../src/world/TerrainMath';

describe('Multi-Region TerrainGenerator Math', () => {
  it('produces finite heights and slopes across all 6 regions', () => {
    for (const rid of REGION_ORDER) {
      for (let x = -400; x <= 400; x += 100) {
        for (let z = -400; z <= 400; z += 100) {
          const h = getTerrainHeight(rid, x, z);
          const s = getTerrainSlope(rid, x, z);
          expect(Number.isFinite(h)).toBe(true);
          expect(Number.isFinite(s)).toBe(true);
          expect(s).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('flattens terrain around St. Louis and Mescalero Pueblo so buildings sit flush', () => {
    const stL = REGIONS.prairie.landmarks.find((l) => l.id === 'st_louis')!;
    const hCenter = getTerrainHeight('prairie', stL.x, stL.z);
    const hOffset = getTerrainHeight('prairie', stL.x + 15, stL.z - 12);
    expect(Math.abs(hCenter - hOffset)).toBeLessThan(0.01);

    const pueblo = REGIONS.canyons.landmarks.find((l) => l.id === 'mescalero_pueblo')!;
    const pCenter = getTerrainHeight('canyons', pueblo.x, pueblo.z);
    const pOffset = getTerrainHeight('canyons', pueblo.x - 10, pueblo.z + 10);
    expect(Math.abs(pCenter - pOffset)).toBeLessThan(0.01);
  });
});
