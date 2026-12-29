import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import type { CharacterAppearance, CombatTarget, EnemyAlertState, EnemyGroupSpec, EnemyStatus } from '../types';
import { animateCharacter, buildCharacterMesh, type RiggedCharacter } from './CharacterMeshBuilder';

function getArchetypeAppearance(archetype: EnemyGroupSpec['archetype']): CharacterAppearance {
  switch (archetype) {
    case 'kiowa':
    case 'sioux':
    case 'comanche':
    case 'ponca':
    case 'utah':
    case 'crow':
    case 'navajo':
      return {
        skinColor: '#bf7950',
        coatColor: archetype === 'sioux' ? '#8c6945' : archetype === 'utah' ? '#634832' : '#7a3f2d',
        pantsColor: '#452e20',
        accentColor: '#d4a853',
        hairColor: '#151212',
        hatStyle: 'feather',
        hatColor: '#b92b27',
        weapon: 'tomahawk',
      };
    case 'bedouin':
      return {
        skinColor: '#c9936c',
        coatColor: '#d9cfb8',
        pantsColor: '#4f463a',
        accentColor: '#8c2d26',
        hairColor: '#1f1b1a',
        hatStyle: 'turban',
        hatColor: '#ede6d6',
        beard: true,
        weapon: 'colt_revolver',
      };
    case 'melton_guard':
      return {
        skinColor: '#d9a886',
        coatColor: '#362d2c',
        pantsColor: '#211d1c',
        accentColor: '#b52e2e',
        hairColor: '#2b1e17',
        hatStyle: 'sombrero',
        hatColor: '#26201f',
        beard: true,
        weapon: 'colt_revolver',
      };
    default:
      return {
        skinColor: '#d9a784',
        coatColor: '#473c35',
        pantsColor: '#2b2420',
        accentColor: '#8c3128',
        hairColor: '#38291f',
        hatStyle: 'wide_brim',
        hatColor: '#2a221d',
        beard: true,
        weapon: 'colt_revolver',
      };
  }
}

export class EnemyEntity implements CombatTarget {
  public readonly id: string;
  public readonly name: string;
  public hp: number;
  public maxHp: number;
  public status: EnemyStatus = 'alive';
  public alertState: EnemyAlertState = 'unaware';
  public investigateTarget: { x: number; z: number } | null = null;
  public counterWindow = 0;
  public blindedTimer = 0;
  public canBeDisarmed = true;
  public isBoss: boolean;
  public isHostile = true;
  public readonly group = new THREE.Group();
  public readonly position: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };
  private rig: RiggedCharacter;
  private animTime = Math.random() * 10;
  private shootCooldown = 1.6 + Math.random() * 1.4;
  private counterCooldown = 3.2;
  private spawnPos: THREE.Vector3;
  public patrolWaypoints: { x: number; z: number }[] = [];
  private patrolIndex = 0;
  public customVisionRange?: number;
  public requireTakedown = false;

  constructor(
    id: string,
    name: string,
    archetype: EnemyGroupSpec['archetype'],
    x: number,
    z: number,
    bossCharId?: string,
    isBoss = false,
    hpMult = 1.0
  ) {
    this.id = id;
    this.name = name;
    this.isBoss = isBoss;
    this.maxHp = Math.round((isBoss ? 140 : 65) * hpMult);
    this.hp = this.maxHp;

    const app = bossCharId && CHARACTERS[bossCharId]
      ? CHARACTERS[bossCharId].appearance
      : getArchetypeAppearance(archetype);

    this.rig = buildCharacterMesh(app);
    this.group.add(this.rig.group);
    this.spawnPos = new THREE.Vector3(x, 0, z);
    this.position.x = x;
    this.position.z = z;
  }

  applyStatus(newStatus: EnemyStatus): void {
    this.status = newStatus;
    if (newStatus === 'knocked_out' || newStatus === 'dead') {
      this.group.rotation.x = Math.PI * 0.5;
      this.isHostile = false;
    } else if (newStatus === 'hogtied') {
      this.group.rotation.z = Math.PI * 0.45;
      this.isHostile = false;
    } else if (newStatus === 'disarmed') {
      this.rig.setWeapon('fists');
      this.isHostile = false;
    }
  }

  isNeutralized(): boolean {
    return this.status !== 'alive';
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerCrouching: boolean,
    getTerrainHeight: (x: number, z: number) => number,
    onEnemyShoot?: (from: THREE.Vector3, damage: number) => void,
    difficulty: { enemyDamageMult: number; enemyFireRateMult: number; stealthDetectMult: number } = {
      enemyDamageMult: 1,
      enemyFireRateMult: 1,
      stealthDetectMult: 1,
    }
  ): void {
    this.animTime += dt;
    const y = getTerrainHeight(this.position.x, this.position.z);
    this.position.y = y;
    this.group.position.set(this.position.x, y, this.position.z);

    if (this.status !== 'alive') return;

    // Blinded by smoke pouch!
    if (this.blindedTimer > 0) {
      this.blindedTimer = Math.max(0, this.blindedTimer - dt);
      this.alertState = 'investigating';
      animateCharacter(this.rig, dt, 0.4, false, false, false);
      return;
    }

    if (this.counterWindow > 0) {
      this.counterWindow = Math.max(0, this.counterWindow - dt);
    }
    this.counterCooldown = Math.max(0, this.counterCooldown - dt);

    const dx = playerPos.x - this.position.x;
    const dz = playerPos.z - this.position.z;
    const dist = Math.hypot(dx, dz);
    const baseVision = this.customVisionRange ?? 42;
    const detectRange = (playerCrouching ? Math.min(13, baseVision * 0.42) : baseVision) * difficulty.stealthDetectMult;

    if (dist < detectRange) {
      this.alertState = 'alert';
      const h = Math.atan2(dx, dz);
      this.group.rotation.y = h;
      let speed = 0;
      if (dist > 15) {
        speed = 4.6;
        this.position.x += Math.sin(h) * speed * dt;
        this.position.z += Math.cos(h) * speed * dt;
      }
      // Telegraph AC III Counter-Parry window when close!
      if (dist <= 5.2 && this.counterCooldown <= 0 && this.counterWindow <= 0) {
        this.counterWindow = 0.72;
        this.counterCooldown = 3.6;
      }
      this.shootCooldown -= dt * difficulty.enemyFireRateMult;
      if (this.shootCooldown <= 0 && dist < 44) {
        this.shootCooldown = this.isBoss ? 1.7 : 2.5 + Math.random() * 1.1;
        const dmg = Math.round((this.isBoss ? 10 : 6) * difficulty.enemyDamageMult);
        onEnemyShoot?.(new THREE.Vector3(this.position.x, y + 1.4, this.position.z), dmg);
      }
      animateCharacter(this.rig, dt, speed, false, false, true);
    } else if (this.alertState === 'investigating' && this.investigateTarget) {
      const idx = this.investigateTarget.x - this.position.x;
      const idz = this.investigateTarget.z - this.position.z;
      const idist = Math.hypot(idx, idz);
      if (idist > 2.2) {
        const h = Math.atan2(idx, idz);
        this.group.rotation.y = h;
        this.position.x += Math.sin(h) * 3.4 * dt;
        this.position.z += Math.cos(h) * 3.4 * dt;
        animateCharacter(this.rig, dt, 3.4, false, false, false);
      } else if (this.patrolWaypoints.length > 0) {
      this.alertState = 'unaware';
      const wp = this.patrolWaypoints[this.patrolIndex];
      const pdx = wp.x - this.position.x;
      const pdz = wp.z - this.position.z;
      const pdist = Math.hypot(pdx, pdz);
      if (pdist > 1.2) {
        const h = Math.atan2(pdx, pdz);
        this.group.rotation.y = h;
        this.position.x += Math.sin(h) * 2.1 * dt;
        this.position.z += Math.cos(h) * 2.1 * dt;
        animateCharacter(this.rig, dt, 2.1, false, false, false);
      } else {
        this.patrolIndex = (this.patrolIndex + 1) % this.patrolWaypoints.length;
        animateCharacter(this.rig, dt, 0.2, false, false, false);
      }
    } else {
        this.alertState = 'unaware';
        this.investigateTarget = null;
        animateCharacter(this.rig, dt, 0.2, false, false, false);
      }
    } else if (this.patrolWaypoints.length > 0) {
      this.alertState = 'unaware';
      const wp = this.patrolWaypoints[this.patrolIndex];
      const pdx = wp.x - this.position.x;
      const pdz = wp.z - this.position.z;
      const pdist = Math.hypot(pdx, pdz);
      if (pdist > 1.2) {
        const h = Math.atan2(pdx, pdz);
        this.group.rotation.y = h;
        this.position.x += Math.sin(h) * 2.1 * dt;
        this.position.z += Math.cos(h) * 2.1 * dt;
        animateCharacter(this.rig, dt, 2.1, false, false, false);
      } else {
        this.patrolIndex = (this.patrolIndex + 1) % this.patrolWaypoints.length;
        animateCharacter(this.rig, dt, 0.2, false, false, false);
      }
    } else {
      this.alertState = 'unaware';
      const px = this.spawnPos.x + Math.sin(this.animTime * 0.4) * 3.5;
      const pz = this.spawnPos.z + Math.cos(this.animTime * 0.35) * 3.5;
      const pdx = px - this.position.x;
      const pdz = pz - this.position.z;
      if (Math.hypot(pdx, pdz) > 0.2) {
        this.group.rotation.y = Math.atan2(pdx, pdz);
      }
      animateCharacter(this.rig, dt, 1.5, false, false, false);
    }
  }
}
