import { describe, expect, it } from 'vitest';
import { HorseState } from '../src/entities/HorseLogic';
import {
  createDefaultHonor,
  createDefaultInventory,
  createDefaultStats,
  HonorSurvivalSystem,
} from '../src/systems/HonorSurvivalSystem';

describe('Horse & Survival Systems', () => {
  it('handles horse gaits, whistle recall, stamina drain/regen, and bonding', () => {
    const h = new HorseState();
    h.call();
    expect(h.isCalled).toBe(true);
    expect(h.gait).toBe(3);

    h.speedUp();
    expect(h.gait).toBe(4);
    h.updateStamina(4, true);
    expect(h.stamina).toBeLessThan(100);

    h.gait = 0;
    const before = h.stamina;
    h.updateStamina(2, false);
    expect(h.stamina).toBeGreaterThan(before);

    expect(h.addBonding(100)).toBe(true);
    expect(h.bondingLevel).toBe(2);
  });

  it('handles Honor titles, campfire cooking, resting, weapon cleaning, and harvesting', () => {
    const honor = createDefaultHonor();
    HonorSurvivalSystem.adjustHonor(honor, 65);
    expect(honor.rankTitle).toBe('Edele Westman');

    HonorSurvivalSystem.adjustHonor(honor, -150);
    expect(honor.rankTitle).toBe('Vogelvrij');

    const stats = createDefaultStats();
    const inv = createDefaultInventory();
    expect(HonorSurvivalSystem.cookMeat(inv)).toBe(true);
    stats.health = 40;
    expect(HonorSurvivalSystem.eatCookedMeat(stats, inv)).toBe(true);
    expect(stats.health).toBeGreaterThan(40);

    inv.weaponCleanliness.henrystutzen = 42;
    HonorSurvivalSystem.cleanAllWeapons(inv);
    expect(inv.weaponCleanliness.henrystutzen).toBe(100);

    HonorSurvivalSystem.restAtCampfire(stats);
    expect(stats.health).toBe(100);
    expect(stats.deadEye).toBe(100);

    HonorSurvivalSystem.harvestAnimal(inv, 'bison');
    expect(inv.pelts.bison).toBe(1);
  });
});
