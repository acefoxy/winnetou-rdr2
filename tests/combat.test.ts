import { describe, expect, it } from 'vitest';
import { createDefaultAmmo, createDefaultMagazines, WEAPONS } from '../src/data/weapons';
import { CombatSystem } from '../src/systems/CombatSystem';
import type { CombatTarget } from '../src/types';

function makeBandit(id = 'b1'): CombatTarget {
  return {
    id,
    name: 'Bandiet',
    hp: 65,
    maxHp: 65,
    status: 'alive',
    canBeDisarmed: true,
    isHostile: true,
    position: { x: 0, y: 0, z: 10 },
  };
}

describe('CombatSystem & Scherpschutterblik (Dead Eye)', () => {
  it('supports 25-shot Henrystutzen magazine and reload', () => {
    expect(WEAPONS.henrystutzen.magazineSize).toBe(25);
    const combat = new CombatSystem();
    const ammo = createDefaultAmmo();
    const mag = createDefaultMagazines();
    mag.henrystutzen = 10;
    const loaded = combat.reloadWeapon('henrystutzen', ammo, mag);
    expect(loaded).toBe(15);
    expect(mag.henrystutzen).toBe(25);
  });

  it('awards positive Honor on Shatterhand knockout punch and lasso hogtie', () => {
    const combat = new CombatSystem();
    const b1 = makeBandit('b1');
    const r1 = combat.resolveShot('fists', b1, 'head', 100);
    expect(r1.newStatus).toBe('knocked_out');
    expect(r1.honorDelta).toBeGreaterThan(0);

    const b2 = makeBandit('b2');
    const r2 = combat.resolveShot('lasso', b2, 'torso', 100);
    expect(r2.newStatus).toBe('hogtied');
    expect(r2.honorDelta).toBeGreaterThan(0);
  });

  it('executes Dead Eye burst disarming enemies non-lethally for +Honor', () => {
    const combat = new CombatSystem();
    const t1 = makeBandit('t1');
    const t2 = makeBandit('t2');
    expect(combat.toggleDeadEye(100)).toBe(true);
    expect(combat.addDeadEyeMark(t1, 'weapon')).not.toBeNull();
    expect(combat.addDeadEyeMark(t2, 'weapon')).not.toBeNull();

    const results = combat.executeDeadEyeBurst('henrystutzen', [t1, t2], 100);
    expect(results).toHaveLength(2);
    expect(t1.status).toBe('disarmed');
    expect(t2.status).toBe('disarmed');
    expect(results[0].honorDelta).toBeGreaterThan(0);
    expect(combat.deadEyeActive).toBe(false);
  });
});
