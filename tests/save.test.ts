import { describe, expect, it } from 'vitest';
import {
  createDefaultHonor,
  createDefaultInventory,
  createDefaultStats,
} from '../src/systems/HonorSurvivalSystem';
import { SaveSystem } from '../src/systems/SaveSystem';

describe('SaveSystem', () => {
  it('saves, loads, and deletes a slot cleanly with Book 1 canon & narration state', () => {
    const ok = SaveSystem.save(2, {
      slotId: 2,
      timestamp: Date.now(),
      label: 'Winnetou I Test',
      currentBookId: 1,
      currentMissionId: 'b1_m18_rivierduel',
      completedMissionIds: ['b1_m01_huisleraar'],
      completedSideQuestIds: [],
      region: 'canyons',
      playerPos: { x: 18, z: -28 },
      protagonist: 'old_shatterhand',
      timeOfDay: 13.0,
      weather: 'clear',
      stats: createDefaultStats(),
      honor: createDefaultHonor(),
      bounty: { amount: 0, wantedLevel: 0, region: null },
      inventory: createDefaultInventory(),
      discoveredLandmarks: ['st_louis', 'mescalero_pueblo'],
      unlockedCodexIds: ['codex_st_louis'],
      canonAlias: 'Old Shatterhand',
      canonItems: ['winnetou_hairlock'],
      unlockedNarrationIds: ['b1_proloog_rode_man'],
      completedNarrationIds: ['b1_proloog_rode_man'],
    });
    expect(ok).toBe(true);

    const loaded = SaveSystem.load(2);
    expect(loaded).not.toBeNull();
    expect(loaded!.currentBookId).toBe(1);
    expect(loaded!.canonAlias).toBe('Old Shatterhand');
    expect(loaded!.canonItems).toContain('winnetou_hairlock');
    expect(loaded!.unlockedNarrationIds).toContain('b1_proloog_rode_man');
    expect(loaded!.discoveredLandmarks).toContain('st_louis');

    SaveSystem.deleteSlot(2);
    expect(SaveSystem.load(2)).toBeNull();
  });
});
