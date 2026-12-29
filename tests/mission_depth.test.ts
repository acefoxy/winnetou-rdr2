import { describe, expect, it } from 'vitest';
import { ALL_MISSIONS, BOOK1_ACTS, getMissionById, TOTAL_STAGES } from '../src/data/books';
import { MissionChallengeSystem } from '../src/systems/MissionChallengeSystem';
import { StealthMissionSystem } from '../src/systems/StealthMissionSystem';

describe('Mission Depth Upgrade — Winnetou I (All 24 Missions / 6 Acts)', () => {
  it('keeps exactly 24 missions and 153 stages with 2 valid Eer-Uitdagingen per mission', () => {
    expect(ALL_MISSIONS).toHaveLength(24);
    expect(TOTAL_STAGES).toBe(153);
    for (const m of ALL_MISSIONS) {
      expect(m.challenges, `${m.id} must have 2 challenges`).toHaveLength(2);
      for (const c of m.challenges!) {
        expect(c.id.length).toBeGreaterThan(2);
        expect(c.label.length).toBeGreaterThan(5);
      }
    }
  });

  it('includes interactive dialogue choices with responses across all 6 Acts', () => {
    for (const act of BOOK1_ACTS) {
      const choiceCount = act.missions
        .flatMap((m) => m.stages)
        .flatMap((s) => s.dialogueLines ?? [])
        .filter((l) => l.choices && l.choices.length >= 2).length;
      expect(choiceCount, `${act.title} should contain interactive choices`).toBeGreaterThanOrEqual(2);
    }

    // Validate every choice has non-empty label & response
    for (const m of ALL_MISSIONS) {
      for (const s of m.stages) {
        for (const l of s.dialogueLines ?? []) {
          for (const ch of l.choices ?? []) {
            expect(ch.label.length).toBeGreaterThan(3);
            expect(ch.response.length).toBeGreaterThan(3);
          }
        }
      }
    }
  });

  it('equips flagship missions with real 3D scene actors, props, patrols, and set-pieces', () => {
    // M09: Three Riders physically mounted
    const m09 = getMissionById('b1_m09_drie_ruiters')!;
    const mountedCount = m09.stages[0].sceneActors?.filter((a) => a.pose === 'mounted').length ?? 0;
    expect(mountedCount).toBe(3);

    // M05: Bison wind stalking compass
    const m05 = getMissionById('b1_m05_bizonjacht')!;
    expect(m05.stages.some((s) => Boolean(s.windStalk))).toBe(true);

    // M13: Flagship AC stealth rescue with real patrols & bound Intschu-tschuna + Winnetou
    const m13 = getMissionById('b1_m13_haarlok')!;
    const patrolCount = m13.stages.reduce((sum, s) => sum + (s.stealthPatrols?.length ?? 0), 0);
    expect(patrolCount).toBeGreaterThanOrEqual(4);
    expect(m13.stages.some((s) => s.sceneProps?.some((p) => p.kind === 'torture_stake'))).toBe(true);
    expect(m13.stages.some((s) => s.sceneActors?.some((a) => a.pose === 'bound_stake'))).toBe(true);

    // M14: Dual knee-shot Dead-Eye duel with BaerenToeter
    const m14 = getMissionById('b1_m14_knieschot_tangua')!;
    const deadeyeStage = m14.stages.find((s) => s.type === 'disarm_deadeye');
    expect(deadeyeStage).toBeDefined();
    expect(deadeyeStage?.deadEyePartsRequired).toBe(2);
    expect(deadeyeStage?.equipWeapon).toBe('baerentoeter');

    // M18: River duel with cheering Apaches & sacred 14m Cedar tree
    const m18 = getMissionById('b1_m18_rivierduel')!;
    const swim1 = m18.stages.find((s) => s.type === 'swim_duel')!;
    expect(swim1.sceneProps?.some((p) => p.kind === 'cedar_tree')).toBe(true);
    expect(swim1.sceneActors?.some((a) => a.pose === 'cheer')).toBe(true);

    // M21: Cairn grave prop
    const m21 = getMissionById('b1_m21_hinderlaag_nugget')!;
    expect(m21.stages.some((s) => s.sceneProps?.some((p) => p.kind === 'cairn_grave'))).toBe(true);

    // M23: War drum sabotage & seated crippled Tangua
    const m23 = getMissionById('b1_m23_kiowa_afrekening')!;
    expect(m23.stages.some((s) => s.sceneProps?.some((p) => p.kind === 'war_drum'))).toBe(true);
    expect(m23.stages.some((s) => s.sceneActors?.some((a) => a.characterId === 'tangua' && a.pose === 'sit'))).toBe(true);
  });

  it('tracks eavesdrop progress, wind stalk safety, and multi-step hold actions', () => {
    const sys = new StealthMissionSystem();
    const m11 = getMissionById('b1_m11_verbond_kiowas')!;
    const eaves = m11.stages.find((s) => Boolean(s.eavesdrop))!;
    sys.startStage(eaves);

    // Standing should require crouch
    const rStand = sys.updateEavesdrop(1.0, eaves.targetLocation.x, eaves.targetLocation.z, false);
    expect(rStand.needsCrouch).toBe(true);
    expect(rStand.progress).toBe(0);

    // Crouching fills meter & triggers overheard lines
    const r1 = sys.updateEavesdrop(2.0, eaves.targetLocation.x, eaves.targetLocation.z, true);
    expect(r1.needsCrouch).toBe(false);
    expect(r1.newLine).toBeDefined();
    const r2 = sys.updateEavesdrop(3.0, eaves.targetLocation.x, eaves.targetLocation.z, true);
    expect(r2.completed).toBe(true);

    // Wind stalking: approaching from west against west-blowing wind (-1, 0)
    const m05 = getMissionById('b1_m05_bizonjacht')!;
    const ws = m05.stages.find((s) => Boolean(s.windStalk))!;
    sys.startStage(ws);
    // Player east of herd -> player->target points west (-1,0) == windDir -> upwind (unsafe!)
    const upwind = sys.updateWindStalk(0.5, ws.targetLocation.x + 25, ws.targetLocation.z);
    expect(upwind.isDownwindSafe).toBe(false);
    // Player west of herd -> player->target points east (+1,0) opposing windDir -> downwind (safe!)
    const downwind = sys.updateWindStalk(0.5, ws.targetLocation.x - 25, ws.targetLocation.z);
    expect(downwind.isDownwindSafe).toBe(true);

    // Hold action multi-step
    const m04 = getMissionById('b1_m04_westmanschool')!;
    const fire = m04.stages.find((s) => Boolean(s.holdAction))!;
    sys.startStage(fire);
    expect(sys.nudgeHoldAction().completed).toBe(false);
    sys.nudgeHoldAction();
    expect(sys.nudgeHoldAction().completed).toBe(true);
  });

  it('evaluates Bronze, Silver, and Gold medals cleanly in MissionChallengeSystem', () => {
    const ch = new MissionChallengeSystem();
    const m13 = getMissionById('b1_m13_haarlok')!;

    ch.startMission();
    expect(ch.evaluate(m13, false).medal).toBe('silver'); // no_alarm passed, whistle not yet

    ch.recordWhistle();
    expect(ch.evaluate(m13, true).medal).toBe('gold');

    ch.startMission();
    ch.recordAlarm();
    expect(ch.evaluate(m13, false).medal).toBe('bronze');

    // Best medal is preserved
    expect(ch.getMedal(m13.id)?.medal).toBe('gold');
  });
});
