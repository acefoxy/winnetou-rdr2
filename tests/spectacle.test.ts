import { describe, expect, it } from 'vitest';
import { ALL_MISSIONS, getMissionById, TOTAL_STAGES } from '../src/data/books';
import {
  computePrairieFireIntensity,
  computeStampedeShake,
  SPECTACLE_CONFIGS,
} from '../src/systems/SpectacleFXSystem';
import type { SpectacleKind } from '../src/types';

describe('Karl May Winnetou I — 8 Visual Book Spectacles', () => {
  it('assigns all 8 book-authentic spectacles across the canonical 24 missions (153 stages)', () => {
    expect(ALL_MISSIONS).toHaveLength(24);
    expect(TOTAL_STAGES).toBe(153);

    const used = new Set<SpectacleKind>();
    for (const m of ALL_MISSIONS) {
      for (const s of m.stages) {
        s.spectacles?.forEach((sp) => used.add(sp));
      }
    }

    const expected: SpectacleKind[] = [
      'prairie_fire',
      'rail_dynamite',
      'bison_stampede',
      'grizzly_rear',
      'war_dance',
      'river_duel_fx',
      'blood_brotherhood_fx',
      'nugget_tsil_fx',
    ];
    for (const k of expected) {
      expect(used.has(k), `Spectacle '${k}' must be wired into Winnetou I`).toBe(true);
      expect(SPECTACLE_CONFIGS[k].label.length).toBeGreaterThan(3);
    }

    expect(getMissionById('b1_m04_westmanschool')?.stages.some((s) => s.spectacles?.includes('prairie_fire'))).toBe(true);
    expect(getMissionById('b1_m05_bizonjacht')?.stages.some((s) => s.spectacles?.includes('bison_stampede'))).toBe(true);
    expect(getMissionById('b1_m06_grizzly')?.stages.some((s) => s.spectacles?.includes('grizzly_rear'))).toBe(true);
    expect(getMissionById('b1_m07_landmeten')?.stages.some((s) => s.spectacles?.includes('rail_dynamite'))).toBe(true);
    expect(getMissionById('b1_m13_haarlok')?.stages.some((s) => s.spectacles?.includes('war_dance'))).toBe(true);
    expect(getMissionById('b1_m18_rivierduel')?.stages.some((s) => s.spectacles?.includes('river_duel_fx'))).toBe(true);
    expect(getMissionById('b1_m19_bloedbroederschap')?.stages.some((s) => s.spectacles?.includes('blood_brotherhood_fx'))).toBe(true);
    expect(getMissionById('b1_m21_hinderlaag_nugget')?.stages.some((s) => s.spectacles?.includes('nugget_tsil_fx'))).toBe(true);
  });

  it('computes stampede hoof-quake camera shake smoothly with distance & herd size', () => {
    expect(computeStampedeShake(120, 20)).toBe(0);
    expect(computeStampedeShake(15, 0)).toBe(0);
    const far = computeStampedeShake(70, 10);
    const near = computeStampedeShake(15, 24);
    expect(far).toBeGreaterThan(0);
    expect(near).toBeGreaterThan(far);
    expect(near).toBeLessThanOrEqual(0.42);
  });

  it('computes prairie fire glow and lowers heat glow once backfire safe ring is lit', () => {
    expect(computePrairieFireIntensity(220, false)).toBe(0);
    const full = computePrairieFireIntensity(35, false);
    const safe = computePrairieFireIntensity(35, true);
    expect(full).toBeGreaterThan(0.5);
    expect(safe).toBeLessThan(full);
  });
});
