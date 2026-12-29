import { describe, expect, it } from 'vitest';
import {
  ALL_BOOKS,
  ALL_MISSIONS,
  BOOK1_ACTS,
  computeCanonStateBeforeMission,
  getMissionById,
  TOTAL_STAGES,
} from '../src/data/books';
import { CHARACTERS } from '../src/data/characters';
import book01Narration from '../src/data/narration/book01_narration.json';
import { MissionDirector } from '../src/systems/MissionDirector';

describe('Winnetou I (Prisma Pockets) — 6 Actes · 24 Missies · 153 Minimissies', () => {
  it('contains Book 1 only with 6 acts, 24 missions, and exactly 153 minimissions', () => {
    expect(ALL_BOOKS).toHaveLength(1);
    expect(ALL_BOOKS[0].id).toBe(1);
    expect(BOOK1_ACTS).toHaveLength(6);
    expect(ALL_MISSIONS).toHaveLength(24);
    expect(TOTAL_STAGES).toBe(153);

    const ids = new Set<string>();
    const stageIds = new Set<string>();
    for (const m of ALL_MISSIONS) {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.stages.length).toBeGreaterThanOrEqual(5);
      for (const s of m.stages) {
        expect(stageIds.has(s.id)).toBe(false);
        stageIds.add(s.id);
        expect(s.title.length).toBeGreaterThan(2);
        expect(s.objectiveText.length).toBeGreaterThan(5);
      }
    }
  });

  it('guarantees strict canonical state-delta progression across all 24 missions', () => {
    // M01 start: Charley (Greenhorn), fists only, NO horse, NO Berendoder, NO Henrystutzen!
    const s1 = computeCanonStateBeforeMission('b1_m01_huisleraar');
    expect(s1.weapons).toEqual(['fists']);
    expect(s1.horseTier).toBe('none');
    expect(s1.alias).toBe('Charley (Greenhorn)');
    expect(s1.defaultEquipped).toBe('fists');

    // M02 start: still NO Berendoder (Mr. Henry gifts it during M02!)
    const s2 = computeCanonStateBeforeMission('b1_m02_proef_henry');
    expect(s2.weapons).toContain('bowie_knife');
    expect(s2.weapons).toContain('colt_revolver');
    expect(s2.weapons).toContain('binoculars');
    expect(s2.weapons).not.toContain('baerentoeter');
    expect(s2.weapons).not.toContain('henrystutzen');
    expect(s2.horseTier).toBe('none');

    // M03 start: has Berendoder, still NO Henrystutzen & NO mustang!
    const s3 = computeCanonStateBeforeMission('b1_m03_sam_hawkens');
    expect(s3.weapons).toContain('baerentoeter');
    expect(s3.weapons).not.toContain('henrystutzen');
    expect(s3.horseTier).toBe('none');

    // M04 start: has lasso & Spoorweg-Mustang (NOT Hatatitla!)
    const s4 = computeCanonStateBeforeMission('b1_m04_westmanschool');
    expect(s4.weapons).toContain('lasso');
    expect(s4.horseTier).toBe('mustang');

    // M09 start: named Old Shatterhand after Rattler duel in M08!
    const s9 = computeCanonStateBeforeMission('b1_m09_drie_ruiters');
    expect(s9.alias).toBe('Old Shatterhand');

    // M14 start: carries Winnetou's hairlock after night rescue in M13!
    const s14 = computeCanonStateBeforeMission('b1_m14_knieschot_tangua');
    expect(s14.items).toContain('winnetou_hairlock');

    // M16 start: weapons confiscated after Apache capture in M15!
    const s16 = computeCanonStateBeforeMission('b1_m16_nscho_tschi');
    expect(s16.weapons).not.toContain('baerentoeter');
    expect(s16.weapons).not.toContain('colt_revolver');
    expect(s16.weapons).not.toContain('bowie_knife');
    expect(s16.weapons).not.toContain('lasso');
    expect(s16.weapons).toContain('fists');

    // M19 start: weapons restored after Intschu-tschuna River Duel in M18!
    const s19 = computeCanonStateBeforeMission('b1_m19_bloedbroederschap');
    expect(s19.weapons).toContain('baerentoeter');
    expect(s19.weapons).toContain('colt_revolver');
    expect(s19.weapons).toContain('bowie_knife');

    // M20 start: has Hatatitla, Apache bow, tomahawk, smoke pouch — STILL no Henrystutzen!
    const s20 = computeCanonStateBeforeMission('b1_m20_tocht_nugget');
    expect(s20.horseTier).toBe('hatatitla');
    expect(s20.weapons).toContain('bow');
    expect(s20.weapons).toContain('tomahawk');
    expect(s20.weapons).toContain('smoke_pouch');
    expect(s20.weapons).not.toContain('henrystutzen');

    // After M24 epilogue stage 4: Henrystutzen finally unlocked!
    const m24 = getMissionById('b1_m24_epiloog_henrystutzen')!;
    const unlocksHenry = m24.stages.some((st) => st.unlockWeapons?.includes('henrystutzen'));
    expect(unlocksHenry).toBe(true);
  });

  it('includes the 6-phase River Duel in M18 and valid narration references', () => {
    const m18 = getMissionById('b1_m18_rivierduel')!;
    const swimStages = m18.stages.filter((s) => s.type === 'swim_duel');
    expect(swimStages).toHaveLength(6);

    const narrationIds = new Set(book01Narration.blocks.map((b) => b.id));
    for (const m of ALL_MISSIONS) {
      for (const s of m.stages) {
        if (s.narrationId) {
          expect(narrationIds.has(s.narrationId)).toBe(true);
        }
      }
    }
  });

  it('defines distinctive visual features for all 13 core Book 1 characters', () => {
    expect(CHARACTERS.sam_hawkens.appearance.hatStyle).toBe('fur_cap');
    expect(CHARACTERS.sam_hawkens.appearance.redNose).toBe(true);
    expect(CHARACTERS.sam_hawkens.appearance.tallBoots).toBe(true);
    expect(CHARACTERS.sam_hawkens.appearance.heightScale).toBeLessThan(0.9);
    expect(CHARACTERS.dick_stone.appearance.heightScale).toBeGreaterThan(1.05);
    expect(CHARACTERS.will_parker.appearance.widthScale).toBeGreaterThan(1.08);
    expect(CHARACTERS.intschu_tschuna.appearance.featherCount).toBe(5);
    expect(CHARACTERS.nscho_tschi.appearance.female).toBe(true);
    expect(CHARACTERS.klekih_petra.appearance.longWhiteBeard).toBe(true);
    expect(CHARACTERS.mr_henry.appearance.glasses).toBe(true);
    expect(CHARACTERS.mr_henry.appearance.apron).toBe(true);
    expect(CHARACTERS.rattler.appearance.whiskyBottle).toBe(true);
    expect(CHARACTERS.tangua.appearance.hatStyle).toBe('mohawk_feathers');
    expect(CHARACTERS.tangua.appearance.warPaint).toBe('kiowa');
  });

  it('advances cleanly through M01 stages into M02', () => {
    const dir = new MissionDirector('b1_m01_huisleraar');
    const stageCount = dir.currentMission.stages.length;
    for (let i = 0; i < stageCount - 1; i++) {
      const r = dir.advanceStage();
      expect(r.missionCompleted).toBe(false);
    }
    const last = dir.advanceStage();
    expect(last.missionCompleted).toBe(true);
    expect(last.nextMission?.id).toBe('b1_m02_proef_henry');
    expect(dir.completedMissionIds.has('b1_m01_huisleraar')).toBe(true);

    // Regression: transitioning via startMission resets stageIndex to 0 for M02!
    const startedM2 = dir.startMission(last.nextMission!.id);
    expect(startedM2?.id).toBe('b1_m02_proef_henry');
    expect(dir.stageIndex).toBe(0);
    expect(dir.getCurrentStage()?.id).toBe('b1_m02_proef_henry_s1');
    expect(dir.getCurrentStage()?.title).toContain('Berendoder');
  });

  it('places M01 Handelspost shopBundle & M02 start outside building walls', () => {
    const m1 = getMissionById('b1_m01_huisleraar')!;
    const shopStage = m1.stages[2];
    expect(shopStage.type).toBe('interact');
    expect(shopStage.shopBundle).toBeDefined();
    expect(shopStage.shopBundle!.cost).toBe(45);
    expect(shopStage.shopBundle!.items.length).toBeGreaterThanOrEqual(4);
    // Handelspost wall ends at x=-129.75; porch center is x=-127.5
    expect(shopStage.targetLocation.x).toBeGreaterThan(-129.5);
    expect(shopStage.targetLocation.z).toBeCloseTo(362, 1);

    const m2 = getMissionById('b1_m02_proef_henry')!;
    // Mr. Henry wall ends at x=-129.5; spawn is x=-126, z=344
    expect(m2.startPos.x).toBeGreaterThan(-129.2);
    expect(m2.startPos.z).toBeCloseTo(344, 1);
  });
});
