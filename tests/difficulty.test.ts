import { describe, expect, it } from 'vitest';
import { createDefaultStats, HonorSurvivalSystem } from '../src/systems/HonorSurvivalSystem';
import { CombatSystem } from '../src/systems/CombatSystem';
import { DIFFICULTY_ORDER, DIFFICULTY_PRESETS, DifficultyManager } from '../src/engine/DifficultyManager';
import type { CombatTarget } from '../src/types';

function makeBandit(): CombatTarget {
  return {
    id: 'b1',
    name: 'Bandiet',
    hp: 100,
    maxHp: 100,
    status: 'alive',
    canBeDisarmed: true,
    isHostile: true,
    position: { x: 0, y: 0, z: 10 },
  };
}

describe('4-Tier Gameplay Difficulty System', () => {
  it('defines story/normal/hard/legend in strictly escalating enemy challenge', () => {
    expect(DIFFICULTY_ORDER).toEqual(['story', 'normal', 'hard', 'legend']);
    for (let i = 0; i < DIFFICULTY_ORDER.length - 1; i++) {
      const a = DIFFICULTY_PRESETS[DIFFICULTY_ORDER[i]];
      const b = DIFFICULTY_PRESETS[DIFFICULTY_ORDER[i + 1]];
      expect(a.enemyDamageMult).toBeLessThan(b.enemyDamageMult);
      expect(a.enemyHpMult).toBeLessThan(b.enemyHpMult);
      expect(a.enemyFireRateMult).toBeLessThan(b.enemyFireRateMult);
      expect(a.playerDamageMult).toBeGreaterThan(b.playerDamageMult);
      expect(a.aimConeDot).toBeLessThan(b.aimConeDot);
    }
  });

  it('scales combat damage and core drain by difficulty multiplier', () => {
    const combat = new CombatSystem();
    const bStory = makeBandit();
    const bLegend = makeBandit();
    const rStory = combat.resolveShot('colt_revolver', bStory, 'torso', 100, DIFFICULTY_PRESETS.story.playerDamageMult);
    const rLegend = combat.resolveShot('colt_revolver', bLegend, 'torso', 100, DIFFICULTY_PRESETS.legend.playerDamageMult);
    expect(rStory.damage).toBeGreaterThan(rLegend.damage);

    const sStory = createDefaultStats();
    const sLegend = createDefaultStats();
    HonorSurvivalSystem.updateCores(sStory, 1, true, false, DIFFICULTY_PRESETS.story.coreDrainMult);
    HonorSurvivalSystem.updateCores(sLegend, 1, true, false, DIFFICULTY_PRESETS.legend.coreDrainMult);
    expect(sStory.stamina).toBeGreaterThan(sLegend.stamina);
  });

  it('persists difficulty selection cleanly', () => {
    const dm = new DifficultyManager('normal');
    expect(dm.getLevel()).toBe('normal');
    dm.setLevel('legend');
    expect(new DifficultyManager().getLevel()).toBe('legend');
    dm.setLevel('normal');
  });
});
