import { WEAPONS } from '../data/weapons';
import type { CombatTarget, DeadEyeMark, HitZone, ShotResult, WeaponId } from '../types';

export class CombatSystem {
  public deadEyeActive = false;
  public deadEyeMarks: DeadEyeMark[] = [];
  public readonly maxDeadEyeMarks = 8;
  public chainCounter = 0;

  attemptCounter(
    weaponId: WeaponId,
    targets: (CombatTarget & { counterWindow?: number })[],
    playerPos: { x: number; y: number; z: number }
  ): ShotResult | null {
    const candidate = targets.find(
      (t) =>
        t.status === 'alive' &&
        (t.counterWindow ?? 0) > 0 &&
        Math.hypot(t.position.x - playerPos.x, t.position.z - playerPos.z) <= 6.2
    );
    if (!candidate) {
      this.chainCounter = 0;
      return null;
    }
    candidate.counterWindow = 0;
    this.chainCounter++;
    const isBladed = weaponId === 'tomahawk' || weaponId === 'bowie_knife';
    candidate.status = isBladed ? 'disarmed' : 'knocked_out';
    candidate.isHostile = false;
    const bonus = 8 + Math.min(6, this.chainCounter * 2);
    return {
      hit: true,
      targetId: candidate.id,
      hitZone: 'head',
      damage: candidate.hp,
      newStatus: candidate.status,
      honorDelta: bonus,
      message: isBladed
        ? `⚡ Tomahawk-Counter (×${this.chainCounter})! ${candidate.name} ontwapend (+${bonus} Eer)`
        : `⚡ Shatterhand-Tegenvuistslag (×${this.chainCounter})! ${candidate.name} bewusteloos (+${bonus} Eer)`,
    };
  }

  applySmokeCloud(
    center: { x: number; z: number },
    targets: (CombatTarget & { blindedTimer?: number })[],
    radius = 12,
    duration = 6.0
  ): number {
    let blinded = 0;
    for (const t of targets) {
      if (t.status !== 'alive') continue;
      if (Math.hypot(t.position.x - center.x, t.position.z - center.z) <= radius) {
        t.blindedTimer = duration;
        blinded++;
      }
    }
    return blinded;
  }

  toggleDeadEye(currentDeadEye: number): boolean {
    if (!this.deadEyeActive && currentDeadEye < 15) return false;
    this.deadEyeActive = !this.deadEyeActive;
    if (!this.deadEyeActive) {
      this.deadEyeMarks = [];
    }
    return this.deadEyeActive;
  }

  addDeadEyeMark(target: CombatTarget, hitZone: HitZone = 'weapon'): DeadEyeMark | null {
    if (!this.deadEyeActive || target.status !== 'alive') return null;
    if (this.deadEyeMarks.length >= this.maxDeadEyeMarks) return null;
    const mark: DeadEyeMark = {
      id: `mark_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      targetId: target.id,
      targetName: target.name,
      hitZone,
      worldOffsetY: hitZone === 'head' ? 1.7 : hitZone === 'weapon' ? 1.25 : hitZone === 'limb' ? 0.65 : 1.15,
    };
    this.deadEyeMarks.push(mark);
    return mark;
  }

  resolveShot(
    weaponId: WeaponId,
    target: CombatTarget,
    hitZone: HitZone = 'torso',
    cleanliness = 100,
    playerDamageMult = 1.0
  ): ShotResult {
    const weapon = WEAPONS[weaponId];
    if (target.status !== 'alive') {
      return { hit: false, damage: 0, honorDelta: 0 };
    }

    const condFactor = (0.72 + (cleanliness / 100) * 0.28) * playerDamageMult;

    // Shatterhand knockout punch!
    if (weaponId === 'fists') {
      const dmg = weapon.damage;
      target.hp = Math.max(1, target.hp - dmg);
      if (target.isBoss ? target.hp <= 25 || weapon.knockoutPower >= 90 : true) {
        target.status = 'knocked_out';
        target.isHostile = false;
        return {
          hit: true,
          targetId: target.id,
          hitZone: 'head',
          damage: dmg,
          newStatus: 'knocked_out',
          honorDelta: 6,
          message: `Shatterhand-vuistslag! ${target.name} bewusteloos (+6 Eer)`,
        };
      }
    }

    // Lasso hogtie!
    if (weaponId === 'lasso') {
      target.status = 'hogtied';
      target.isHostile = false;
      return {
        hit: true,
        targetId: target.id,
        hitZone: 'torso',
        damage: 0,
        newStatus: 'hogtied',
        honorDelta: 8,
        message: `${target.name} levend vastgebonden! (+8 Eer)`,
      };
    }

    // Non-lethal disarm via weapon/limb shot!
    if (hitZone === 'weapon' && target.canBeDisarmed && !weapon.nonLethal) {
      target.status = 'disarmed';
      target.isHostile = false;
      return {
        hit: true,
        targetId: target.id,
        hitZone: 'weapon',
        damage: Math.round(weapon.damage * 0.25),
        newStatus: 'disarmed',
        honorDelta: 10,
        message: `Meesterschot! ${target.name} ontwapend (+10 Eer)`,
      };
    }

    const zoneMult = hitZone === 'head' ? 2.4 : hitZone === 'limb' ? 0.6 : 1.0;
    const damage = Math.round(weapon.damage * zoneMult * condFactor);
    target.hp -= damage;

    if (hitZone === 'limb' && target.hp > 0 && target.hp < target.maxHp * 0.5) {
      target.status = 'disarmed';
      target.isHostile = false;
      return {
        hit: true,
        targetId: target.id,
        hitZone,
        damage,
        newStatus: 'disarmed',
        honorDelta: 7,
        message: `${target.name} onschadelijk gemaakt (+7 Eer)`,
      };
    }

    if (target.hp <= 0) {
      target.hp = 0;
      target.status = 'dead';
      target.isHostile = false;
      const honorDelta = target.isBoss ? 2 : -3;
      return {
        hit: true,
        targetId: target.id,
        hitZone,
        damage,
        newStatus: 'dead',
        honorDelta,
        message: `${target.name} uitgeschakeld`,
      };
    }

    return {
      hit: true,
      targetId: target.id,
      hitZone,
      damage,
      honorDelta: 0,
    };
  }

  executeDeadEyeBurst(
    weaponId: WeaponId,
    targets: CombatTarget[],
    cleanliness = 100,
    playerDamageMult = 1.0
  ): ShotResult[] {
    const marks = [...this.deadEyeMarks];
    this.deadEyeMarks = [];
    this.deadEyeActive = false;

    const results: ShotResult[] = [];
    for (const m of marks) {
      const target = targets.find((t) => t.id === m.targetId);
      if (!target || target.status !== 'alive') continue;
      results.push(this.resolveShot(weaponId, target, m.hitZone, cleanliness, playerDamageMult));
    }
    return results;
  }

  reloadWeapon(
    weaponId: WeaponId,
    ammo: Record<WeaponId, number>,
    magazine: Record<WeaponId, number>
  ): number {
    const def = WEAPONS[weaponId];
    if (def.magazineSize <= 0) return 0;
    const needed = def.magazineSize - magazine[weaponId];
    if (needed <= 0 || ammo[weaponId] <= 0) return 0;
    const loaded = Math.min(needed, ammo[weaponId]);
    magazine[weaponId] += loaded;
    ammo[weaponId] -= loaded;
    return loaded;
  }
}
