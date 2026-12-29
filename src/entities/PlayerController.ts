import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import type { PlayerCharacterId, SolidCollider, WeaponId } from '../types';
import { resolveHorizontalCollision } from '../world/Collision';
import { animateCharacter, buildCharacterMesh, type RiggedCharacter } from './CharacterMeshBuilder';
import type { HorseController } from './HorseController';
import { GAIT_SPEEDS } from './HorseLogic';

export class PlayerController {
  public readonly group = new THREE.Group();
  public readonly position = this.group.position;
  public heading = Math.PI;
  public speed = 0;
  public isMounted = false;
  public isCrouching = false;
  public isAiming = false;
  public isSwimming = false;
  public equippedWeapon: WeaponId = 'fists';
  public characterId: PlayerCharacterId = 'old_shatterhand';
  private rig: RiggedCharacter;
  private animTime = 0;
  private vy = 0;
  private onGround = true;

  constructor(initialCharacter: PlayerCharacterId = 'old_shatterhand') {
    this.characterId = initialCharacter;
    this.rig = buildCharacterMesh(CHARACTERS[initialCharacter].appearance);
    this.group.add(this.rig.group);
  }

  setCharacter(charId: PlayerCharacterId): void {
    if (this.characterId === charId) return;
    this.characterId = charId;
    this.group.remove(this.rig.group);
    this.rig = buildCharacterMesh(CHARACTERS[charId].appearance);
    this.rig.setWeapon(this.equippedWeapon);
    this.group.add(this.rig.group);
  }

  setWeapon(weaponId: WeaponId): void {
    this.equippedWeapon = weaponId;
    this.rig.setWeapon(weaponId);
  }

  toggleMount(horse: HorseController): boolean {
    if (this.isMounted) {
      this.isMounted = false;
      this.position.x = horse.position.x + Math.cos(horse.heading) * 1.9;
      this.position.z = horse.position.z - Math.sin(horse.heading) * 1.9;
      horse.state.gait = 0;
      horse.speed = 0;
      return true;
    }
    if (horse.tier === 'none' || !horse.group.visible) return false;
    const dist = Math.hypot(this.position.x - horse.position.x, this.position.z - horse.position.z);
    if (dist < 6.5) {
      this.isMounted = true;
      this.isCrouching = false;
      // Seat rider pelvis (local y=0.94) directly on leather saddle seat (horse y=1.70, z=-0.04)
      this.position.set(
        horse.position.x - Math.sin(horse.heading) * 0.04,
        horse.position.y + 0.78,
        horse.position.z - Math.cos(horse.heading) * 0.04
      );
      this.heading = horse.heading;
      horse.state.addBonding(8);
      return true;
    }
    return false;
  }

  update(
    dt: number,
    moveForward: number,
    moveRight: number,
    sprinting: boolean,
    jumpPressed: boolean,
    camForwardXZ: THREE.Vector3,
    camRightXZ: THREE.Vector3,
    horse: HorseController,
    getTerrainHeight: (x: number, z: number) => number,
    worldHalfBound = 940,
    colliders: SolidCollider[] = []
  ): void {
    this.animTime += dt;
    const inputLen = Math.hypot(moveForward, moveRight);

    if (this.isMounted) {
      const spdMult = horse.speedMultiplier > 0 ? horse.speedMultiplier : 1.0;
      const targetSpeed = inputLen > 0.1 ? (sprinting ? GAIT_SPEEDS[4] : GAIT_SPEEDS[Math.max(2, horse.state.gait) as 2 | 3 | 4]) * spdMult : 0;
      horse.state.gait = inputLen > 0.1 ? (sprinting ? 4 : 3) : 0;
      horse.state.updateStamina(dt, inputLen > 0.1);
      if (horse.state.stamina <= 1 && sprinting) {
        horse.state.gait = 2;
      }

      const maxSpd = GAIT_SPEEDS[horse.state.gait] * spdMult;
      const desiredSpd = inputLen > 0.1 ? Math.min(targetSpeed, maxSpd) : 0;
      horse.speed = THREE.MathUtils.lerp(horse.speed, desiredSpd, Math.min(1, dt * 6));

      if (inputLen > 0.1) {
        const moveVec = new THREE.Vector3()
          .addScaledVector(camForwardXZ, moveForward)
          .addScaledVector(camRightXZ, moveRight)
          .normalize();
        const targetHeading = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetHeading - horse.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        horse.heading += diff * Math.min(1, dt * 6.5);
        horse.position.x += Math.sin(horse.heading) * horse.speed * dt;
        horse.position.z += Math.cos(horse.heading) * horse.speed * dt;
      }

      horse.position.x = THREE.MathUtils.clamp(horse.position.x, -worldHalfBound, worldHalfBound);
      horse.position.z = THREE.MathUtils.clamp(horse.position.z, -worldHalfBound, worldHalfBound);
      if (colliders.length > 0) {
        const res = resolveHorizontalCollision(horse.position.x, horse.position.z, horse.position.y, 1.05, colliders);
        horse.position.x = res.x;
        horse.position.z = res.z;
      }
      horse.position.y = getTerrainHeight(horse.position.x, horse.position.z);
      horse.group.rotation.y = horse.heading;
      horse.animateLegs(dt);

      // Seat rider pelvis (local y=0.94) directly on leather saddle seat (horse y=1.70, z=-0.04)
      this.position.set(
        horse.position.x - Math.sin(horse.heading) * 0.04,
        horse.position.y + 0.78,
        horse.position.z - Math.cos(horse.heading) * 0.04
      );
      this.heading = this.isAiming ? Math.atan2(camForwardXZ.x, camForwardXZ.z) : horse.heading;
      this.speed = horse.speed;
      this.group.rotation.y = this.heading;
      const actionMode = this.equippedWeapon === 'lasso' && !this.isSwimming ? 'lasso_spin' : 'default';
      animateCharacter(this.rig, dt, this.speed, true, false, this.isAiming, false, actionMode);
      return;
    }

    // On foot / swimming
    const moveSpeed = this.isSwimming ? 5.2 : this.isCrouching ? 3.8 : sprinting && inputLen > 0.1 ? 9.6 : 6.2;
    const moveVec = new THREE.Vector3()
      .addScaledVector(camForwardXZ, moveForward)
      .addScaledVector(camRightXZ, moveRight);

    if (moveVec.lengthSq() > 0.01) {
      moveVec.normalize();
      this.position.x += moveVec.x * moveSpeed * dt;
      this.position.z += moveVec.z * moveSpeed * dt;
      this.speed = moveSpeed;
      if (!this.isAiming) {
        this.heading = Math.atan2(moveVec.x, moveVec.z);
      }
    } else {
      this.speed = 0;
    }

    if (this.isAiming) {
      this.heading = Math.atan2(camForwardXZ.x, camForwardXZ.z);
    }

    this.position.x = THREE.MathUtils.clamp(this.position.x, -worldHalfBound, worldHalfBound);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -worldHalfBound, worldHalfBound);
    if (colliders.length > 0) {
      const res = resolveHorizontalCollision(this.position.x, this.position.z, this.position.y, 0.55, colliders);
      this.position.x = res.x;
      this.position.z = res.z;
    }

    const groundY = getTerrainHeight(this.position.x, this.position.z);
    if (jumpPressed && this.onGround) {
      this.vy = 7.4;
      this.onGround = false;
    }
    if (!this.onGround) {
      this.vy -= 19.5 * dt;
      this.position.y += this.vy * dt;
      if (this.position.y <= groundY) {
        this.position.y = groundY;
        this.vy = 0;
        this.onGround = true;
      }
    } else {
      this.position.y = groundY;
    }

    this.group.rotation.y = this.heading;
    const actionMode = this.equippedWeapon === 'lasso' && !this.isSwimming ? 'lasso_spin' : 'default';
    animateCharacter(this.rig, dt, this.speed, false, this.isCrouching, this.isAiming, this.isSwimming, actionMode);
  }
}
