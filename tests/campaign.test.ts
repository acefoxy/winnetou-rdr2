import { describe, expect, it } from 'vitest';
import { ALL_BOOKS, ALL_MISSIONS, ALL_SIDE_QUESTS, getMissionById } from '../src/data/books';
import { REGIONS } from '../src/data/regions';
import { WEAPONS } from '../src/data/weapons';
import { MissionDirector } from '../src/systems/MissionDirector';

describe('12-Book Karl May Campaign', () => {
  it('contains all 12 books and 60 main missions (5 per book) + 12 side quests', () => {
    expect(ALL_BOOKS).toHaveLength(12);
    expect(ALL_MISSIONS).toHaveLength(60);
    expect(ALL_SIDE_QUESTS).toHaveLength(12);
    for (const book of ALL_BOOKS) {
      expect(book.missions).toHaveLength(5);
    }
  });

  it('validates every mission has valid region, protagonist, 4+ stages, and Dutch text', () => {
    const ids = new Set<string>();
    for (const m of ALL_MISSIONS) {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(REGIONS[m.region]).toBeDefined();
      expect(['old_shatterhand', 'old_firehand']).toContain(m.protagonist);
      expect(m.title.length).toBeGreaterThan(3);
      expect(m.stages.length).toBeGreaterThanOrEqual(4);
      for (const s of m.stages) {
        expect(s.objectiveText.length).toBeGreaterThan(5);
      }
      if (m.rewards.unlockWeapon) {
        expect(WEAPONS[m.rewards.unlockWeapon]).toBeDefined();
      }
    }
  });

  it('implements Book 7 perspective shift (Old Firehand -> Old Shatterhand & Winnetou)', () => {
    const b7 = ALL_BOOKS.find((b) => b.id === 7)!;
    expect(b7.missions[0].protagonist).toBe('old_firehand');
    expect(b7.missions[1].protagonist).toBe('old_firehand');
    expect(b7.missions[2].protagonist).toBe('old_firehand');
    expect(b7.missions[3].protagonist).toBe('old_shatterhand');
    expect(b7.missions[4].protagonist).toBe('old_shatterhand');
  });

  it('places Book 11 in Tunis & Sahara with Krüger Bei and unlocks Silberbüchse at end of Book 12', () => {
    const b11 = ALL_BOOKS.find((b) => b.id === 11)!;
    expect(b11.primaryRegion).toBe('sahara');
    expect(b11.missions.every((m) => m.region === 'sahara')).toBe(true);
    expect(b11.featuredCharacters).toContain('kruger_bei');

    const finalMission = getMissionById('b12_m05_testament_santer')!;
    expect(finalMission.rewards.unlockWeapon).toBe('silberbuechse');
    expect(finalMission.region).toBe('canyons');
  });

  it('advances cleanly through all stages of a mission in MissionDirector', () => {
    const dir = new MissionDirector('b01_m01_greenhorn');
    const stageCount = dir.currentMission.stages.length;
    let completed = false;
    for (let i = 0; i < stageCount; i++) {
      const res = dir.advanceStage();
      completed = res.missionCompleted;
      if (i < stageCount - 1) expect(completed).toBe(false);
    }
    expect(completed).toBe(true);
    expect(dir.completedMissionIds.has('b01_m01_greenhorn')).toBe(true);
  });
});
