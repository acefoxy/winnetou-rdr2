import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import type { SquadCommand } from '../types';
import { animateCharacter, buildCharacterMesh, type RiggedCharacter } from './CharacterMeshBuilder';
import type { EnemyEntity } from './EnemyAI';

export class CompanionEntity {
  public readonly id: string;
  public readonly name: string;
  public readonly group = new THREE.Group();
  public readonly position = this.group.position;
  private rig: RiggedCharacter;
  private animTime = Math.random() * 10;
  private shootCooldown = 1.2 + Math.random() * 1.4;
  private indexOffset: number;

  constructor(characterId: string, indexOffset: number) {
    this.id = characterId;
    const def = CHARACTERS[characterId] ?? CHARACTERS.sam_hawkens;
    this.name = def.name;
    this.indexOffset = indexOffset;
    this.rig = buildCharacterMesh(def.appearance);
    this.group.add(this.rig.group);
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerHeading: number,
    playerCrouching: boolean,
    command: SquadCommand,
    enemies: EnemyEntity[],
    getTerrainHeight: (x: number, z: number) => number,
    onCompanionShoot?: (from: THREE.Vector3, target: EnemyEntity) => void
  ): void {
    this.animTime += dt;
    this.shootCooldown -= dt;

    const side = this.indexOffset % 2 === 0 ? -1 : 1;
    const rank = Math.floor(this.indexOffset / 2) + 1;
    const desiredX = playerPos.x + Math.cos(playerHeading) * side * (3.2 * rank) - Math.sin(playerHeading) * (2.6 * rank);
    const desiredZ = playerPos.z - Math.sin(playerHeading) * side * (3.2 * rank) - Math.cos(playerHeading) * (2.6 * rank);

    const aliveEnemies = enemies.filter((e) => e.status === 'alive');
    let nearestEnemy: EnemyEntity | null = null;
    let nearestDist = 42;
    for (const e of aliveEnemies) {
      const d = Math.hypot(e.position.x - this.position.x, e.position.z - this.position.z);
      if (d < nearestDist) {
        nearestDist = d;
        nearestEnemy = e;
      }
    }

    let speed = 0;
    if (command === 'attack' && nearestEnemy && nearestDist > 12) {
      const dx = nearestEnemy.position.x - this.position.x;
      const dz = nearestEnemy.position.z - this.position.z;
      const h = Math.atan2(dx, dz);
      this.group.rotation.y = h;
      speed = 7.5;
      this.position.x += Math.sin(h) * speed * dt;
      this.position.z += Math.cos(h) * speed * dt;
    } else {
      const dx = desiredX - this.position.x;
      const dz = desiredZ - this.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 2.2) {
        const h = Math.atan2(dx, dz);
        this.group.rotation.y = h;
        speed = d > 16 ? 13.5 : d > 6 ? 7.8 : 4.6;
        this.position.x += Math.sin(h) * speed * dt;
        this.position.z += Math.cos(h) * speed * dt;
      }
    }

    this.position.y = getTerrainHeight(this.position.x, this.position.z);

    const isAiming = Boolean(nearestEnemy && command !== 'stealth');
    if (isAiming && nearestEnemy) {
      this.group.rotation.y = Math.atan2(
        nearestEnemy.position.x - this.position.x,
        nearestEnemy.position.z - this.position.z
      );
      if (this.shootCooldown <= 0) {
        this.shootCooldown = command === 'attack' ? 1.5 : 2.3;
        onCompanionShoot?.(this.position.clone().add(new THREE.Vector3(0, 1.4, 0)), nearestEnemy);
      }
    }

    animateCharacter(this.rig, dt, speed, false, command === 'stealth' || playerCrouching, isAiming);
  }
}
