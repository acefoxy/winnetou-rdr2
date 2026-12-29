import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/data/characters';
import { TRIBES } from '../src/data/tribes';
import { getViewpointsForRegion, VIEWPOINTS } from '../src/data/viewpoints';
import { WEAPONS } from '../src/data/weapons';
import { CombatSystem } from '../src/systems/CombatSystem';
import { EagleScoutSystem } from '../src/systems/EagleScoutSystem';
import { ParkourSystem } from '../src/systems/ParkourSystem';
import { TrackingStealthSystem, type StealthTargetLike } from '../src/systems/TrackingStealthSystem';
import { TribeSystem } from '../src/systems/TribeSystem';
import { ViewpointSystem } from '../src/systems/ViewpointSystem';
import type { CombatTarget, PlayerCharacterId, RegionId } from '../src/types';

function makeEnemy(overrides: Partial<CombatTarget & StealthTargetLike & { counterWindow?: number; blindedTimer?: number }> = {}) {
  return {
    id: 'e1',
    name: 'Bandiet',
    hp: 100,
    maxHp: 100,
    status: 'alive' as const,
    canBeDisarmed: true,
    isHostile: true,
    alertState: 'unaware' as const,
    investigateTarget: null,
    counterWindow: 0,
    blindedTimer: 0,
    position: { x: 0, y: 0, z: 3 },
    ...overrides,
  };
}

describe("Assassin's Creed × Winnetou pillars", () => {
  it('defines 18 viewpoints (3 per region), syncs landmarks, and completes Leap of Faith', () => {
    expect(VIEWPOINTS).toHaveLength(18);
    const regions: RegionId[] = ['prairie', 'canyons', 'llano', 'rockies', 'south_sonora', 'sahara'];
    for (const r of regions) {
      expect(getViewpointsForRegion(r)).toHaveLength(3);
    }

    const vps = new ViewpointSystem();
    const discovered = new Set<string>();
    const vp = VIEWPOINTS[0];
    const res = vps.synchronize(vp.id, discovered);
    expect(res.alreadySynced).toBe(false);
    expect(res.honorDelta).toBe(15);
    expect(res.moneyDelta).toBe(40);
    expect(res.revealed.length).toBeGreaterThan(0);
    for (const lid of vp.revealLandmarkIds) {
      expect(discovered.has(lid)).toBe(true);
    }

    const repeat = vps.synchronize(vp.id, discovered);
    expect(repeat.alreadySynced).toBe(true);
    expect(repeat.honorDelta).toBe(0);

    vps.startLeapOfFaith(vp, { x: vp.x, y: vp.towerHeight, z: vp.z }, 0);
    let completed = false;
    for (let i = 0; i < 40; i++) {
      const upd = vps.update(0.05);
      if (upd.diveCompleted) completed = true;
    }
    expect(completed).toBe(true);
    expect(vps.inHaycart).toBe(true);
  });

  it('supports frontier parkour climbing with agility multiplier', () => {
    const parkour = new ParkourSystem();
    parkour.setClimbables([
      {
        id: 'ladder_1',
        x: 10,
        z: 10,
        baseY: 0,
        topY: 12,
        radius: 1.4,
        type: 'ladder',
      },
    ]);

    const found = parkour.findClimbableAt(10.5, 1, 10.5);
    expect(found?.id).toBe('ladder_1');
    expect(parkour.findClimbableAt(25, 1, 25)).toBeNull();

    const baseStep = parkour.stepClimb({ x: 10, y: 0, z: 10 }, found!, 1, 0.5, 1.0);
    const winnetouStep = parkour.stepClimb({ x: 10, y: 0, z: 10 }, found!, 1, 0.5, 1.25);
    expect(winnetouStep.y).toBeGreaterThan(baseStep.y);

    const top = parkour.stepClimb({ x: 10, y: 11.5, z: 10 }, found!, 1, 0.5, 1.0);
    expect(top.reachedTop).toBe(true);
    expect(top.y).toBe(12);
  });

  it('tags nearby enemies with Eagle Scout Kí-hi', () => {
    const eagle = new EagleScoutSystem();
    expect(eagle.toggle({ x: 0, y: 0, z: 0 }, 0)).toBe(true);
    expect(eagle.active).toBe(true);

    const newlyTagged = eagle.update(0.1, 0, 0, 0, 0, [
      { id: 'near_enemy', x: 15, y: 0, z: 10 },
      { id: 'far_enemy', x: 200, y: 0, z: 200 },
    ]);
    expect(newlyTagged).toEqual(['near_enemy']);
    expect(eagle.isTagged('near_enemy')).toBe(true);
    expect(eagle.isTagged('far_enemy')).toBe(false);
    expect(eagle.toggle({ x: 0, y: 0, z: 0 }, 0)).toBe(false);
  });

  it('supports whistle lure, ground stealth takedown, and air takedown', () => {
    const enemy = makeEnemy({ position: { x: 0, y: 0, z: 8 } });
    const lured = TrackingStealthSystem.triggerWhistleLure(0, 0, [enemy], 20);
    expect(lured?.id).toBe('e1');
    expect(enemy.alertState).toBe('investigating');
    expect(enemy.investigateTarget).toEqual({ x: 0, z: 0 });

    const groundTarget = makeEnemy({ position: { x: 0, y: 0, z: 2.2 }, alertState: 'unaware' });
    const ground = TrackingStealthSystem.findTakedownCandidate({ x: 0, y: 0, z: 0 }, [groundTarget]);
    expect(ground?.type).toBe('stealth');

    const airTarget = makeEnemy({ position: { x: 0, y: 0, z: 3.0 }, alertState: 'alert' });
    const air = TrackingStealthSystem.findTakedownCandidate({ x: 0, y: 4.0, z: 0 }, [airTarget]);
    expect(air?.type).toBe('air');
  });

  it('tracks 10 Karl May tribes with war drum sabotage and captive liberation', () => {
    expect(TRIBES).toHaveLength(10);
    const tribes = new TribeSystem();
    expect(tribes.isCampPeaceful('kiowas')).toBe(false);

    const sab = tribes.sabotageWarDrum('kiowas');
    expect(sab.ok).toBe(true);
    expect(sab.honorDelta).toBe(10);
    expect(tribes.sabotageWarDrum('kiowas').ok).toBe(false);

    const lib = tribes.liberateCaptive('kiowas');
    expect(lib.ok).toBe(true);
    expect(lib.repDelta).toBe(20);
    expect(tribes.isCampPeaceful('kiowas')).toBe(true);
  });

  it('executes counter-parry chains, smoke blinding, and bow/smoke weapons', () => {
    expect(WEAPONS.bow).toBeDefined();
    expect(WEAPONS.smoke_pouch).toBeDefined();

    const combat = new CombatSystem();
    const e1 = makeEnemy({ id: 'c1', counterWindow: 0.6, position: { x: 0, y: 0, z: 2 } });
    const e2 = makeEnemy({ id: 'c2', counterWindow: 0.6, position: { x: 2, y: 0, z: 1 } });

    const r1 = combat.attemptCounter('tomahawk', [e1, e2], { x: 0, y: 0, z: 0 });
    expect(r1?.hit).toBe(true);
    expect(r1?.newStatus).toBe('disarmed');
    expect(combat.chainCounter).toBe(1);

    const r2 = combat.attemptCounter('fists', [e1, e2], { x: 0, y: 0, z: 0 });
    expect(r2?.hit).toBe(true);
    expect(r2?.newStatus).toBe('knocked_out');
    expect(combat.chainCounter).toBe(2);

    const s1 = makeEnemy({ id: 's1', position: { x: 3, y: 0, z: 3 } });
    const s2 = makeEnemy({ id: 's2', position: { x: 30, y: 0, z: 30 } });
    expect(combat.applySmokeCloud({ x: 0, z: 0 }, [s1, s2], 12, 6)).toBe(1);
    expect(s1.blindedTimer).toBe(6);
    expect(s2.blindedTimer).toBe(0);
  });

  it('includes playable Winnetou character definition', () => {
    const id: PlayerCharacterId = 'winnetou';
    expect(CHARACTERS[id]).toBeDefined();
    expect(CHARACTERS[id].name.toLowerCase()).toContain('winnetou');
  });
});
