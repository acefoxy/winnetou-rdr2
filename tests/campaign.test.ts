import { describe, expect, it } from 'vitest';
import { ALL_BOOKS, ALL_MISSIONS, ALL_SIDE_QUESTS, getMissionById } from '../src/data/books';
import { REGIONS } from '../src/data/regions';
import { getCanonLoadoutForMission, WEAPONS } from '../src/data/weapons';
import { MissionDirector } from '../src/systems/MissionDirector';

describe('12-Book Karl May Campaign (Canonical Overhaul)', () => {
  it('contains all 12 books, 74 missions, 300+ stages, and 12 side quests', () => {
    expect(ALL_BOOKS).toHaveLength(12);
    expect(ALL_MISSIONS).toHaveLength(74);
    expect(ALL_SIDE_QUESTS).toHaveLength(12);
    const totalStages = ALL_MISSIONS.reduce((acc, m) => acc + m.stages.length, 0);
    expect(totalStages).toBeGreaterThanOrEqual(320);
    expect(ALL_BOOKS[0].missions).toHaveLength(8);
    for (const book of ALL_BOOKS.slice(1)) {
      expect(book.missions).toHaveLength(6);
    }
  });

  it('validates sequential numbering, valid regions, protagonists, and 4+ stages per mission', () => {
    const ids = new Set<string>();
    ALL_MISSIONS.forEach((m, idx) => {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.missionNumber).toBe(idx + 1);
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
    });
  });

  it('enforces canon Book 1 progression: no Berendoder/Hatatitla at start, surveying, bison herd, Blood Brotherhood', () => {
    // Default unlocked weapons are ONLY fists & binoculars
    expect(WEAPONS.fists.defaultUnlocked).toBe(true);
    expect(WEAPONS.binoculars.defaultUnlocked).toBe(true);
    expect(WEAPONS.baerentoeter.defaultUnlocked).toBe(false);
    expect(WEAPONS.henrystutzen.defaultUnlocked).toBe(false);
    expect(WEAPONS.bow.defaultUnlocked).toBe(false);

    // Start of Book 1 Mission 1: on foot, fists & binoculars only
    const m1Load = getCanonLoadoutForMission(1, 1);
    expect(m1Load.horseTier).toBe('none');
    expect(m1Load.weapons).toEqual(['fists', 'binoculars']);
    expect(m1Load.defaultEquipped).toBe('fists');

    // Mission 1 unlocks Berendoder & Bowie knife & Henrystutzen via Mr. Henry
    const m1 = getMissionById('b01_m01_greenhorn')!;
    const unlockedInM1 = m1.stages.flatMap((s) => s.unlockWeapons ?? []);
    expect(unlockedInM1).toContain('baerentoeter');
    expect(unlockedInM1).toContain('henrystutzen');

    // Mission 2 unlocks Mustang, Colt & Lasso via Sam Hawkens
    const m2 = getMissionById('b01_m02_uitrusting')!;
    expect(m2.stages.some((s) => s.unlockHorse === 'mustang')).toBe(true);

    // Mission 3 has interactive railroad surveying stages
    const m3 = getMissionById('b01_m03_landmeten')!;
    const surveyStages = m3.stages.filter((s) => s.type === 'survey');
    expect(surveyStages.length).toBeGreaterThanOrEqual(2);
    expect(surveyStages[0].surveyPoints!.length).toBeGreaterThanOrEqual(3);

    // Mission 4 has realistic bison herd hunt + harvestRequired + grizzly
    const m4 = getMissionById('b01_m04_bizonjacht_grizzly')!;
    const bisonStage = m4.stages.find((s) => s.wildlifeType === 'bison');
    expect(bisonStage).toBeDefined();
    expect(bisonStage!.herdSize).toBeGreaterThanOrEqual(6);
    expect(bisonStage!.harvestRequired).toBe(true);
    expect(m4.stages.some((s) => s.wildlifeType === 'grizzly')).toBe(true);

    // Mission 7 unlocks Hatatitla & Apache weapons at Blood Brotherhood
    const m7 = getMissionById('b01_m07_bloedbroederschap')!;
    expect(m7.stages.some((s) => s.unlockHorse === 'hatatitla')).toBe(true);
    expect(m7.stages.flatMap((s) => s.unlockWeapons ?? [])).toContain('bow');
  });

  it('implements Book 7 perspective shift (first 4 Old Firehand -> last 2 Old Shatterhand & Winnetou)', () => {
    const b7 = ALL_BOOKS.find((b) => b.id === 7)!;
    expect(b7.missions[0].protagonist).toBe('old_firehand');
    expect(b7.missions[1].protagonist).toBe('old_firehand');
    expect(b7.missions[2].protagonist).toBe('old_firehand');
    expect(b7.missions[3].protagonist).toBe('old_firehand');
    expect(b7.missions[4].protagonist).toBe('old_shatterhand');
    expect(b7.missions[5].protagonist).toBe('old_shatterhand');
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
