import { describe, expect, it } from 'vitest';
import { REGION_ORDER, REGIONS } from '../src/data/regions';
import { resolveHorizontalCollision } from '../src/world/Collision';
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

  it('blocks horizontal movement through solid buildings while allowing sliding and rooftop parkour', () => {
    const house = [{ minX: -139.25, maxX: -129.75, minZ: 356, maxZ: 368, maxY: 5.8 }];

    // Trying to walk west into Handelspost wall pushes back outside x >= -129.2
    const hit = resolveHorizontalCollision(-130.0, 362, 0, 0.55, house);
    expect(hit.collided).toBe(true);
    expect(hit.x).toBeCloseTo(-129.2, 4);
    expect(hit.z).toBeCloseTo(362, 4);

    // Walking along the wall slides smoothly in Z
    const slide = resolveHorizontalCollision(-129.4, 363.5, 0, 0.55, house);
    expect(slide.collided).toBe(true);
    expect(slide.x).toBeCloseTo(-129.2, 4);
    expect(slide.z).toBeCloseTo(363.5, 4);

    // Deep inside box pushes cleanly to the nearest edge
    const inside = resolveHorizontalCollision(-130.5, 362, 0, 0.55, house);
    expect(inside.collided).toBe(true);
    expect(inside.x).toBeCloseTo(-129.2, 4);

    // Standing on rooftop (y >= maxY) is allowed for parkour!
    const roof = resolveHorizontalCollision(-134, 362, 6.0, 0.55, house);
    expect(roof.collided).toBe(false);
    expect(roof.x).toBe(-134);
  });

  it('expands all 6 regions to 2000x2000m with 50 ambient prairie bison', () => {
    for (const rid of REGION_ORDER) {
      expect(REGIONS[rid].worldSize).toBe(2000);
    }
    const stL = REGIONS.prairie.landmarks.find((l) => l.id === 'st_louis')!;
    expect(stL.radius).toBe(110);
    const totalBison = REGIONS.prairie.huntingZones
      .filter((z) => z.species.includes('bison'))
      .reduce((sum, z) => sum + (z.herdCount ?? 0), 0);
    expect(totalBison).toBeGreaterThanOrEqual(45);
  });
});
