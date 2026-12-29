import { describe, expect, it } from 'vitest';
import {
  createDefaultHonor,
  createDefaultInventory,
  createDefaultStats,
} from '../src/systems/HonorSurvivalSystem';
import { SaveSystem } from '../src/systems/SaveSystem';

describe('SaveSystem', () => {
  it('saves, loads, and deletes a slot cleanly across regions and books', () => {
    const ok = SaveSystem.save(2, {
      slotId: 2,
      timestamp: Date.now(),
      label: 'Boek 7 Test',
      currentBookId: 7,
      currentMissionId: 'b07_m01_dogfish',
      completedMissionIds: ['b01_m01_greenhorn'],
      completedSideQuestIds: [],
      region: 'prairie',
      playerPos: { x: -325, z: 220 },
      protagonist: 'old_firehand',
      timeOfDay: 19.5,
      weather: 'clear',
      stats: createDefaultStats(),
      honor: createDefaultHonor(),
      bounty: { amount: 0, wantedLevel: 0, region: null },
      inventory: createDefaultInventory(),
      discoveredLandmarks: ['st_louis', 'dogfish_dock'],
      unlockedCodexIds: ['codex_st_louis'],
    });
    expect(ok).toBe(true);

    const loaded = SaveSystem.load(2);
    expect(loaded).not.toBeNull();
    expect(loaded!.currentBookId).toBe(7);
    expect(loaded!.protagonist).toBe('old_firehand');
    expect(loaded!.discoveredLandmarks).toContain('st_louis');

    SaveSystem.deleteSlot(2);
    expect(SaveSystem.load(2)).toBeNull();
  });
});
