import { describe, expect, it } from 'vitest';
import { ALL_LANDMARKS, getDefaultDiscoveredLandmarks, REGION_ORDER, REGIONS } from '../src/data/regions';
import {
  canFastTravelTo,
  findLandmarkAt,
  findNearestLandmark,
  getCompassBearing,
  mapUVToWorld,
  worldToMapUV,
} from '../src/world/MapProjection';

describe('Landkaart, Grote Atlas & Recognizable Places', () => {
  it('places St. Louis prominently in prairie, discovered by default with signboard', () => {
    const stLouis = REGIONS.prairie.landmarks.find((l) => l.id === 'st_louis');
    expect(stLouis).toBeDefined();
    expect(stLouis!.name).toBe('St. Louis');
    expect(stLouis!.discoveredByDefault).toBe(true);
    expect(stLouis!.signboardText).toBe('ST. LOUIS');
    expect(stLouis!.fastTravel).toBe(true);
  });

  it('ensures all 6 regions have unique landmark IDs and valid Atlas coords', () => {
    expect(REGION_ORDER).toHaveLength(6);
    const ids = new Set<string>();
    for (const rid of REGION_ORDER) {
      const reg = REGIONS[rid];
      expect(reg.atlasCoords.x).toBeGreaterThanOrEqual(0);
      expect(reg.atlasCoords.x).toBeLessThanOrEqual(100);
      expect(reg.atlasCoords.y).toBeGreaterThanOrEqual(0);
      expect(reg.atlasCoords.y).toBeLessThanOrEqual(100);
      expect(reg.landmarks.length).toBeGreaterThanOrEqual(4);
      for (const lm of reg.landmarks) {
        expect(ids.has(lm.id)).toBe(false);
        ids.add(lm.id);
      }
    }
    expect(ALL_LANDMARKS.length).toBeGreaterThanOrEqual(30);
  });

  it('round-trips world <-> map UV projection accurately', () => {
    const uv = worldToMapUV('prairie', -120, 350);
    const back = mapUVToWorld('prairie', uv.u, uv.v);
    expect(back.x).toBeCloseTo(-120, 4);
    expect(back.z).toBeCloseTo(350, 4);
  });

  it('detects St. Louis arrival, nearest landmark, compass bearing, and fast travel', () => {
    const inside = findLandmarkAt('prairie', -118, 352);
    expect(inside?.id).toBe('st_louis');

    const near = findNearestLandmark('prairie', -100, 340);
    expect(near?.landmark.id).toBe('st_louis');

    expect(getCompassBearing(0, 0, 0, -50)).toBe('N');
    expect(getCompassBearing(0, 0, 50, 0)).toBe('O');

    const discovered = new Set(getDefaultDiscoveredLandmarks());
    expect(canFastTravelTo(inside!, discovered)).toBe(true);
  });
});
