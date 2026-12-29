import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import { AssetLibrary } from '../engine/AssetLibrary';
import type { SquadCommand, StageType, WeaponId } from '../types';
import {
  animateCharacter,
  buildCharacterMesh,
  type CharacterActionMode,
  type RiggedCharacter,
} from './CharacterMeshBuilder';
import type { EnemyEntity } from './EnemyAI';
import type { WildlifeEntity } from './WildlifeAI';

export interface CompanionStageBehavior {
  actionMode: CharacterActionMode;
  weapon: WeaponId;
  shouldMount: boolean;
  canLassoWildlife: boolean;
  canShootEnemies: boolean;
  ringsideWatch: boolean;
}

/**
 * Pure, unit-testable mission-stage behavior planner for every companion across all 24 missions!
 * - During 'hunt': Sam Hawkens mounts mule Mary, spins his lasso overhead & throws real 3D lassos!
 * - During 'mounted_chase': all companions mount up in flanking formation.
 * - During 'survey': surveying pose with binoculars.
 * - During 'target_practice': ringside cheering.
 * - During 'duel' / 'swim_duel': respectful ringside cheering (never steals your 1v1 duel!).
 * - During 'track' / 'investigate': crouched low tracking.
 * - During 'stealth_eavesdrop': silent crouch with bow/knife.
 */
export function getCompanionStageBehavior(
  characterId: string,
  stageType: StageType,
  playerMounted: boolean
): CompanionStageBehavior {
  const def = CHARACTERS[characterId] ?? CHARACTERS.sam_hawkens;
  const defaultWeapon: WeaponId = def.appearance.weapon ?? 'colt_revolver';
  const isSam = characterId === 'sam_hawkens';
  const isApache = def.appearance.hatStyle === 'apache_headband' || def.appearance.hatStyle === 'feather';

  if (stageType === 'hunt') {
    if (isSam) {
      return {
        actionMode: 'lasso_spin',
        weapon: 'lasso',
        shouldMount: true,
        canLassoWildlife: true,
        canShootEnemies: false,
        ringsideWatch: false,
      };
    }
    return {
      actionMode: 'default',
      weapon: defaultWeapon,
      shouldMount: true,
      canLassoWildlife: false,
      canShootEnemies: false,
      ringsideWatch: false,
    };
  }
  if (stageType === 'mounted_chase') {
    return {
      actionMode: isSam ? 'lasso_spin' : 'default',
      weapon: isSam ? 'lasso' : defaultWeapon,
      shouldMount: true,
      canLassoWildlife: false,
      canShootEnemies: true,
      ringsideWatch: false,
    };
  }
  if (stageType === 'survey') {
    return {
      actionMode: 'survey',
      weapon: 'binoculars',
      shouldMount: false,
      canLassoWildlife: false,
      canShootEnemies: false,
      ringsideWatch: false,
    };
  }
  if (stageType === 'target_practice') {
    return {
      actionMode: 'cheer',
      weapon: defaultWeapon,
      shouldMount: false,
      canLassoWildlife: false,
      canShootEnemies: false,
      ringsideWatch: true,
    };
  }
  if (stageType === 'duel' || stageType === 'swim_duel') {
    return {
      actionMode: 'cheer',
      weapon: defaultWeapon,
      shouldMount: false,
      canLassoWildlife: false,
      canShootEnemies: false,
      ringsideWatch: true,
    };
  }
  if (stageType === 'track' || stageType === 'investigate') {
    return {
      actionMode: 'track',
      weapon: defaultWeapon,
      shouldMount: false,
      canLassoWildlife: false,
      canShootEnemies: false,
      ringsideWatch: false,
    };
  }
  if (stageType === 'stealth_eavesdrop') {
    return {
      actionMode: 'sneak',
      weapon: isApache ? 'bow' : 'bowie_knife',
      shouldMount: false,
      canLassoWildlife: false,
      canShootEnemies: false,
      ringsideWatch: false,
    };
  }
  if (stageType === 'combat' || stageType === 'defend' || stageType === 'disarm_deadeye') {
    return {
      actionMode: 'default',
      weapon: defaultWeapon,
      shouldMount: playerMounted,
      canLassoWildlife: false,
      canShootEnemies: true,
      ringsideWatch: false,
    };
  }
  return {
    actionMode: 'default',
    weapon: defaultWeapon,
    shouldMount: playerMounted,
    canLassoWildlife: false,
    canShootEnemies: false,
    ringsideWatch: false,
  };
}

export class CompanionEntity {
  public readonly id: string;
  public readonly name: string;
  public readonly group = new THREE.Group();
  public readonly position = this.group.position;
  private rig: RiggedCharacter;
  private mountGroup: THREE.Group;
  private mountMixer: THREE.AnimationMixer | null = null;
  private mountAction: THREE.AnimationAction | null = null;
  private activeWeapon: WeaponId;
  private animTime = Math.random() * 10;
  private shootCooldown = 1.2 + Math.random() * 1.4;
  private lassoCooldown = 2.0;
  private indexOffset: number;

  constructor(characterId: string, indexOffset: number) {
    this.id = characterId;
    const def = CHARACTERS[characterId] ?? CHARACTERS.sam_hawkens;
    this.name = def.name;
    this.indexOffset = indexOffset;
    this.activeWeapon = def.appearance.weapon ?? 'colt_revolver';
    this.rig = buildCharacterMesh(def.appearance);
    this.rig.setWeapon(this.activeWeapon);

    // Build canonically tinted companion mount (Mary for Sam, Iltschi for Winnetou, mustangs for Will/Dick!)
    this.mountGroup = this.buildMount(def.appearance.horseColor ?? '#6d4b30', Boolean(def.appearance.horseBlaze));
    this.mountGroup.visible = false;

    this.group.add(this.mountGroup, this.rig.group);
  }

  private buildMount(coatColor: string, hasWhiteBlaze: boolean): THREE.Group {
    const mg = new THREE.Group();
    const horseGltf = AssetLibrary.instance.horseGltf;
    const mat = new THREE.MeshStandardMaterial({
      color: coatColor,
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 1.5,
      vertexColors: false,
    });
    if (horseGltf) {
      const model = horseGltf.scene.clone(true);
      model.scale.setScalar(0.0112);
      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry.hasAttribute('color')) m.geometry.deleteAttribute('color');
          m.material = mat;
          m.castShadow = false;
          m.receiveShadow = true;
        }
      });
      mg.add(model);
      if (horseGltf.animations && horseGltf.animations.length > 0) {
        this.mountMixer = new THREE.AnimationMixer(model);
        this.mountAction = this.mountMixer.clipAction(horseGltf.animations[0]);
        this.mountAction.play();
      }
    } else {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.35, 6, 10), mat);
      body.rotation.x = Math.PI * 0.5;
      body.position.set(0, 1.18, 0);
      mg.add(body);
    }
    // Simple leather saddle pad
    const saddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.64),
      new THREE.MeshStandardMaterial({ color: 0x5c3318, roughness: 0.68 })
    );
    saddle.position.set(0, 1.58, -0.04);
    mg.add(saddle);
    if (hasWhiteBlaze) {
      const blaze = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.28, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.7 })
      );
      blaze.position.set(0, 1.64, 1.18);
      blaze.rotation.x = 0.65;
      mg.add(blaze);
    }
    return mg;
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerHeading: number,
    playerCrouching: boolean,
    command: SquadCommand,
    enemies: EnemyEntity[],
    getTerrainHeight: (x: number, z: number) => number,
    onCompanionShoot?: (from: THREE.Vector3, target: EnemyEntity) => void,
    stageType: StageType = 'travel',
    playerMounted = false,
    wildlife: WildlifeEntity[] = [],
    onCompanionLasso?: (from: CompanionEntity, target: WildlifeEntity | EnemyEntity) => void
  ): void {
    this.animTime += dt;
    this.shootCooldown -= dt;
    this.lassoCooldown -= dt;

    const behavior = getCompanionStageBehavior(this.id, stageType, playerMounted);
    if (this.activeWeapon !== behavior.weapon) {
      this.activeWeapon = behavior.weapon;
      this.rig.setWeapon(behavior.weapon);
    }

    this.mountGroup.visible = behavior.shouldMount;
    this.rig.group.position.y = behavior.shouldMount ? 0.74 : 0;

    const side = this.indexOffset % 2 === 0 ? -1 : 1;
    const rank = Math.floor(this.indexOffset / 2) + 1;
    const spread = behavior.shouldMount ? 4.4 : 3.2;
    const desiredX = playerPos.x + Math.cos(playerHeading) * side * (spread * rank) - Math.sin(playerHeading) * (2.4 * rank);
    const desiredZ = playerPos.z - Math.sin(playerHeading) * side * (spread * rank) - Math.cos(playerHeading) * (2.4 * rank);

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
    if (command === 'attack' && behavior.canShootEnemies && nearestEnemy && nearestDist > 12) {
      const dx = nearestEnemy.position.x - this.position.x;
      const dz = nearestEnemy.position.z - this.position.z;
      const h = Math.atan2(dx, dz);
      this.group.rotation.y = h;
      speed = behavior.shouldMount ? 11.5 : 7.5;
      this.position.x += Math.sin(h) * speed * dt;
      this.position.z += Math.cos(h) * speed * dt;
    } else {
      const dx = desiredX - this.position.x;
      const dz = desiredZ - this.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 2.4) {
        const h = Math.atan2(dx, dz);
        this.group.rotation.y = h;
        speed = d > 18 ? 14.5 : d > 6 ? 8.8 : 4.6;
        this.position.x += Math.sin(h) * speed * dt;
        this.position.z += Math.cos(h) * speed * dt;
      }
    }

    this.position.y = getTerrainHeight(this.position.x, this.position.z);

    if (this.mountMixer && this.mountAction) {
      this.mountAction.timeScale = speed > 1.2 ? Math.min(2.2, speed / 7.2) : 0.05;
      this.mountMixer.update(dt);
    }

    // Companion lasso throwing during bison/mustang hunts (Sam Hawkens!)
    if (behavior.canLassoWildlife && this.lassoCooldown <= 0 && onCompanionLasso && wildlife.length > 0) {
      const targetAnimal = wildlife.find(
        (w) =>
          w.alive &&
          (w.species === 'bison' || w.species === 'mustang') &&
          w.lassoedTimer <= 0 &&
          Math.hypot(w.position.x - this.position.x, w.position.z - this.position.z) < 34
      );
      if (targetAnimal) {
        this.group.rotation.y = Math.atan2(
          targetAnimal.position.x - this.position.x,
          targetAnimal.position.z - this.position.z
        );
        this.lassoCooldown = 7.5;
        onCompanionLasso(this, targetAnimal);
      }
    }

    // Occasional non-lethal lasso during combat by Sam Hawkens
    if (
      this.id === 'sam_hawkens' &&
      behavior.canShootEnemies &&
      nearestEnemy &&
      nearestDist < 20 &&
      this.lassoCooldown <= 0 &&
      onCompanionLasso
    ) {
      this.lassoCooldown = 9.0;
      onCompanionLasso(this, nearestEnemy);
    }

    const isAiming = Boolean(behavior.canShootEnemies && nearestEnemy && command !== 'stealth');
    if (isAiming && nearestEnemy) {
      this.group.rotation.y = Math.atan2(
        nearestEnemy.position.x - this.position.x,
        nearestEnemy.position.z - this.position.z
      );
      if (this.shootCooldown <= 0) {
        this.shootCooldown = command === 'attack' ? 1.5 : 2.3;
        onCompanionShoot?.(this.position.clone().add(new THREE.Vector3(0, behavior.shouldMount ? 2.1 : 1.4, 0)), nearestEnemy);
      }
    }

    animateCharacter(
      this.rig,
      dt,
      speed,
      behavior.shouldMount,
      behavior.actionMode === 'sneak' || command === 'stealth' || playerCrouching,
      isAiming,
      false,
      behavior.actionMode
    );
  }
}
