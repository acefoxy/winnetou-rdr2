import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import { AssetLibrary } from '../engine/AssetLibrary';
import { gameLogger } from '../engine/GameLogger';
import { animateCharacter, buildCharacterMesh, type RiggedCharacter } from '../entities/CharacterMeshBuilder';
import type { CharacterAppearance, MissionStage, SceneActorSpec, ScenePropKind, ScenePropSpec } from '../types';

interface ActiveSceneActor {
  spec: SceneActorSpec;
  group: THREE.Group;
  rig: RiggedCharacter;
  mountGroup?: THREE.Group;
  phase: number;
}

interface ActiveSceneProp {
  spec: ScenePropSpec;
  group: THREE.Group;
  done: boolean;
  flame?: THREE.Mesh;
  smokeGroup?: THREE.Group;
  drumMesh?: THREE.Object3D;
  stoneExtraGroup?: THREE.Group;
  glowRing?: THREE.Mesh;
  light?: THREE.PointLight;
}

const DEFAULT_ACTOR_APPEARANCE: CharacterAppearance = {
  skinColor: '#bf7c52',
  coatColor: '#7a4b2c',
  pantsColor: '#432e20',
  accentColor: '#c93a32',
  hairColor: '#1a1512',
  hatStyle: 'feather',
  hatColor: '#9c2d24',
};

/**
 * Spawns and animates mission-specific 3D named actors (mounted, bound at stakes,
 * kneeling, seated, fallen, cheering) and interactive 3D scene props for every stage.
 */
export class MissionSceneDirector {
  public readonly group = new THREE.Group();
  private actors: ActiveSceneActor[] = [];
  private props: ActiveSceneProp[] = [];
  private getHeight: (x: number, z: number) => number = () => 0;

  constructor() {
    this.group.name = 'mission_scene_director';
  }

  private disposeSubtree(root: THREE.Object3D, sharedGeos: Set<THREE.BufferGeometry>): void {
    const seenMats = new Set<THREE.Material>();
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (mesh.geometry && !sharedGeos.has(mesh.geometry)) {
        mesh.geometry.dispose();
      }
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (m && !seenMats.has(m)) {
          seenMats.add(m);
          // Never dispose shared textures (TextureFactory / AssetLibrary owns them)
          m.dispose();
        }
      }
    });
  }

  clear(): void {
    const sharedGeos = new Set<THREE.BufferGeometry>();
    const horseGltf = AssetLibrary.instance.horseGltf;
    if (horseGltf) {
      horseGltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) {
          sharedGeos.add(mesh.geometry);
        }
      });
    }
    for (const a of this.actors) {
      this.disposeSubtree(a.group, sharedGeos);
      this.group.remove(a.group);
    }
    for (const p of this.props) {
      this.disposeSubtree(p.group, sharedGeos);
      this.group.remove(p.group);
    }
    this.actors = [];
    this.props = [];
  }

  loadStageScene(stage: MissionStage | undefined, getHeightAt: (x: number, z: number) => number): void {
    const t0 = performance.now();
    this.clear();
    this.getHeight = getHeightAt;
    if (!stage) return;

    if (stage.sceneProps) {
      for (const spec of stage.sceneProps) {
        const active = this.buildProp(spec, stage);
        this.props.push(active);
        this.group.add(active.group);
      }
    }

    // Auto-create a subtle physical clue prop if cluePos is set without matching sceneProp
    if (stage.cluePos && stage.cluePos.propKind) {
      const exists = stage.sceneProps?.some(
        (p) => Math.hypot(p.x - stage.cluePos!.x, p.z - stage.cluePos!.z) < 2.0
      );
      if (!exists) {
        const autoProp = this.buildProp(
          {
            id: `clue_${stage.id}`,
            kind: stage.cluePos.propKind,
            x: stage.cluePos.x,
            z: stage.cluePos.z,
          },
          stage
        );
        this.props.push(autoProp);
        this.group.add(autoProp.group);
      }
    }

    if (stage.sceneActors) {
      for (let i = 0; i < stage.sceneActors.length; i++) {
        const spec = stage.sceneActors[i];
        const active = this.buildActor(spec, i * 0.7);
        this.actors.push(active);
        this.group.add(active.group);
      }
    }

    const ms = Math.round((performance.now() - t0) * 100) / 100;
    if (this.actors.length > 0 || this.props.length > 0 || ms > 20) {
      gameLogger.log(ms > 50 ? 'WARN' : 'INFO', 'SCENE', 'MissionSceneDirector.loadStageScene', {
        stageId: stage.id,
        actorCount: this.actors.length,
        propCount: this.props.length,
        ms,
      });
    }
  }

  private buildSimpleHorse(coatColor: string, hasWhiteBlaze: boolean): THREE.Group {
    const mg = new THREE.Group();
    const horseGltf = AssetLibrary.instance.horseGltf;
    const mat = new THREE.MeshStandardMaterial({
      color: coatColor,
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 1.4,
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
    } else {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.35, 6, 10), mat);
      body.rotation.x = Math.PI * 0.5;
      body.position.set(0, 1.18, 0);
      mg.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.85, 8), mat);
      neck.position.set(0, 1.56, 0.85);
      neck.rotation.x = -0.45;
      mg.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.56), mat);
      head.position.set(0, 1.88, 1.22);
      head.rotation.x = 0.28;
      mg.add(head);
      const legGeo = new THREE.CylinderGeometry(0.07, 0.055, 1.12, 6);
      for (const [lx, lz] of [
        [-0.24, 0.58],
        [0.24, 0.58],
        [-0.24, -0.58],
        [0.24, -0.58],
      ]) {
        const leg = new THREE.Mesh(legGeo, mat);
        leg.position.set(lx, 0.56, lz);
        mg.add(leg);
      }
    }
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

  private buildActor(spec: SceneActorSpec, phase: number): ActiveSceneActor {
    const def = spec.characterId ? CHARACTERS[spec.characterId] : undefined;
    const appearance = def ? def.appearance : DEFAULT_ACTOR_APPEARANCE;
    const rig = buildCharacterMesh(appearance);
    const weapon = spec.weapon ?? appearance.weapon;
    if (weapon && spec.pose !== 'bound_stake' && spec.pose !== 'fallen') {
      rig.setWeapon(weapon);
    }

    const actorGroup = new THREE.Group();
    const y = this.getHeight(spec.x, spec.z);
    actorGroup.position.set(spec.x, y, spec.z);
    actorGroup.rotation.y = spec.yaw ?? 0;

    let mountGroup: THREE.Group | undefined;
    const pose = spec.pose ?? 'stand';
    if (pose === 'mounted') {
      mountGroup = this.buildSimpleHorse(
        spec.horseColor ?? appearance.horseColor ?? '#5b3b24',
        Boolean(spec.horseBlaze ?? appearance.horseBlaze)
      );
      actorGroup.add(mountGroup);
      rig.group.position.y = 0.74;
    } else if (pose === 'bound_stake') {
      const ropeMat = new THREE.MeshStandardMaterial({ color: 0xb08a57, roughness: 0.9 });
      for (const ry of [0.85, 1.15, 1.4]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 14), ropeMat);
        ring.rotation.x = Math.PI * 0.5;
        ring.position.set(0, ry, -0.02);
        actorGroup.add(ring);
      }
      rig.group.position.z = 0.16;
    } else if (pose === 'kneel') {
      rig.group.position.y = -0.34;
      rig.group.rotation.x = 0.14;
    } else if (pose === 'sit') {
      rig.group.position.y = -0.42;
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.42, 0.52),
        new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.85 })
      );
      crate.position.set(0, 0.21, -0.08);
      actorGroup.add(crate);
    } else if (pose === 'fallen') {
      rig.group.position.y = 0.18;
      rig.group.rotation.x = -Math.PI * 0.48;
    }

    actorGroup.add(rig.group);
    return { spec, group: actorGroup, rig, mountGroup, phase };
  }

  private buildProp(spec: ScenePropSpec, stage: MissionStage): ActiveSceneProp {
    const g = new THREE.Group();
    const y = this.getHeight(spec.x, spec.z);
    g.position.set(spec.x, y, spec.z);
    g.rotation.y = spec.yaw ?? 0;

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x623d22, roughness: 0.86 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.9 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 0.35, metalness: 0.78 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7a7165, roughness: 0.92 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xb08a57, roughness: 0.9 });
    const clothRed = new THREE.MeshStandardMaterial({ color: 0x9c2a24, roughness: 0.82 });

    let flame: THREE.Mesh | undefined;
    let smokeGroup: THREE.Group | undefined;
    let drumMesh: THREE.Object3D | undefined;
    let stoneExtraGroup: THREE.Group | undefined;
    let glowRing: THREE.Mesh | undefined;
    let light: THREE.PointLight | undefined;

    const done = spec.state === 'done';

    switch (spec.kind) {
      case 'workbench_rifles': {
        const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.95), woodMat);
        table.position.y = 0.92;
        g.add(table);
        for (const [lx, lz] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.12), darkWoodMat);
          leg.position.set(lx, 0.46, lz);
          g.add(leg);
        }
        // Two iconic rifles on bench (Baerentoeter & Henry prototype)
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.08), metalMat);
        r1.position.set(-0.25, 1.05, 0.14);
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.09), woodMat);
        s1.position.set(-0.85, 1.05, 0.14);
        const brass = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.1, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xd4a853, metalness: 0.85, roughness: 0.25 })
        );
        brass.position.set(0.25, 1.05, -0.18);
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.07), metalMat);
        r2.position.set(0.5, 1.05, -0.18);
        g.add(r1, s1, brass, r2);
        break;
      }
      case 'map_table': {
        const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.3), woodMat);
        table.position.y = 0.86;
        g.add(table);
        for (const [lx, lz] of [[-0.95, -0.5], [0.95, -0.5], [-0.95, 0.5], [0.95, 0.5]]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.86, 0.11), darkWoodMat);
          leg.position.set(lx, 0.43, lz);
          g.add(leg);
        }
        const mapSheet = new THREE.Mesh(
          new THREE.PlaneGeometry(1.4, 0.86),
          new THREE.MeshStandardMaterial({ color: done ? 0xcab080 : 0xf0e1bc, roughness: 0.9 })
        );
        mapSheet.rotation.x = -Math.PI * 0.5;
        mapSheet.position.y = 0.92;
        g.add(mapSheet);
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.075, 0.28, 8),
          new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.2, transparent: true, opacity: 0.88 })
        );
        bottle.position.set(0.75, 1.04, 0.25);
        if (done) {
          bottle.rotation.z = Math.PI * 0.5;
          bottle.position.y = 0.98;
        }
        g.add(bottle);
        break;
      }
      case 'whiskey_bottle': {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 0.36, 10),
          new THREE.MeshStandardMaterial({ color: 0x457d3d, roughness: 0.2, transparent: true, opacity: 0.9 })
        );
        bottle.position.y = 0.18;
        g.add(bottle);
        break;
      }
      case 'campfire_pit': {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
          s.position.set(Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72);
          g.add(s);
        }
        for (let i = 0; i < 3; i++) {
          const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.1, 6), darkWoodMat);
          log.rotation.z = Math.PI * 0.5;
          log.rotation.y = (i * Math.PI) / 3;
          log.position.y = 0.12;
          g.add(log);
        }
        flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 0.75, 7),
          new THREE.MeshBasicMaterial({ color: 0xff8822, transparent: true, opacity: done ? 0.92 : 0.0 })
        );
        flame.position.y = 0.45;
        g.add(flame);
        light = new THREE.PointLight(0xff8c2b, done ? 2.4 : 0, 12);
        light.position.y = 0.7;
        g.add(light);
        break;
      }
      case 'torture_stake': {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 3.1, 8), darkWoodMat);
        post.position.y = 1.55;
        g.add(post);
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 7), darkWoodMat);
        cross.rotation.z = Math.PI * 0.5;
        cross.position.y = 2.05;
        g.add(cross);
        const skull = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xe6dbc5, roughness: 0.78 })
        );
        skull.position.y = 3.15;
        g.add(skull);
        break;
      }
      case 'corral_horses': {
        for (const [fx, fz, rot] of [[0, -3.4, 0], [0, 3.4, 0], [-4.2, 0, Math.PI * 0.5], [4.2, 0, Math.PI * 0.5]]) {
          const rail1 = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.14, 0.12), woodMat);
          rail1.position.set(fx, 0.75, fz);
          rail1.rotation.y = rot;
          const rail2 = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.14, 0.12), woodMat);
          rail2.position.set(fx, 1.32, fz);
          rail2.rotation.y = rot;
          g.add(rail1, rail2);
        }
        const colors = ['#784b2c', '#3c2b21', '#a0784e'];
        for (let i = 0; i < 3; i++) {
          const h = this.buildSimpleHorse(colors[i], i === 1);
          h.position.set(-2.0 + i * 2.0, 0, (i - 1) * 0.7);
          h.rotation.y = 0.4 + i * 0.6;
          g.add(h);
        }
        break;
      }
      case 'wagon_barricade': {
        for (let i = 0; i < 2; i++) {
          const wag = new THREE.Group();
          const bed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 1.9), woodMat);
          bed.position.y = 1.05;
          const hoop = new THREE.Mesh(
            new THREE.CylinderGeometry(0.95, 0.95, 3.9, 10, 1, false, 0, Math.PI),
            new THREE.MeshStandardMaterial({ color: 0xe3d6bd, roughness: 0.9 })
          );
          hoop.rotation.z = Math.PI * 0.5;
          hoop.rotation.y = Math.PI * 0.5;
          hoop.position.y = 1.45;
          wag.add(bed, hoop);
          wag.position.set(i === 0 ? -3.4 : 3.4, 0, done ? 0 : i === 0 ? -3.5 : 3.5);
          wag.rotation.y = done ? (i === 0 ? 0.38 : -0.38) : 0;
          g.add(wag);
        }
        break;
      }
      case 'herb_bowl': {
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.2, 0.22, 12),
          new THREE.MeshStandardMaterial({ color: 0xb05a3a, roughness: 0.85 })
        );
        bowl.position.y = 0.14;
        const herbs = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 8, 6),
          new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.9 })
        );
        herbs.scale.y = 0.45;
        herbs.position.y = 0.25;
        const jug = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.16, 0.44, 10),
          new THREE.MeshStandardMaterial({ color: 0xc9a374, roughness: 0.8 })
        );
        jug.position.set(0.55, 0.22, 0.1);
        g.add(bowl, herbs, jug);
        break;
      }
      case 'cedar_tree': {
        // Monumental 14m sacred Cedar tree landmark on far Rio Pecos bank!
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.82, 9.0, 10), darkWoodMat);
        trunk.position.y = 4.5;
        g.add(trunk);
        const foliageMat = new THREE.MeshStandardMaterial({ color: 0x204728, roughness: 0.9 });
        for (let i = 0; i < 4; i++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(4.4 - i * 0.72, 3.8, 9), foliageMat);
          cone.position.y = 6.2 + i * 2.2;
          g.add(cone);
        }
        const sash = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 6, 12), clothRed);
        sash.rotation.x = Math.PI * 0.5;
        sash.position.y = 2.0;
        g.add(sash);
        break;
      }
      case 'blood_chalice': {
        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.65, 8), stoneMat);
        pedestal.position.y = 0.32;
        const cup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.1, 0.34, 10),
          new THREE.MeshStandardMaterial({ color: 0xd4a853, metalness: 0.82, roughness: 0.26 })
        );
        cup.position.y = 0.82;
        g.add(pedestal, cup);
        break;
      }
      case 'cairn_grave': {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), stoneMat);
          s.position.set(Math.cos(a) * 0.62, 0.26, Math.sin(a) * 0.62);
          g.add(s);
        }
        stoneExtraGroup = new THREE.Group();
        for (let i = 0; i < 5; i++) {
          const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 - i * 0.03, 0), stoneMat);
          s.position.set((i % 2) * 0.22 - 0.11, 0.58 + i * 0.26, (i % 3) * 0.14 - 0.14);
          stoneExtraGroup.add(s);
        }
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), darkWoodMat);
        crossV.position.set(0, 1.5, 0);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.11, 0.11), darkWoodMat);
        crossH.position.set(0, 1.85, 0);
        stoneExtraGroup.add(crossV, crossH);
        stoneExtraGroup.visible = done;
        g.add(stoneExtraGroup);
        break;
      }
      case 'war_drum': {
        const stand = new THREE.Group();
        const drum = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.64, 0.72, 12),
          new THREE.MeshStandardMaterial({ color: 0x6e3a20, roughness: 0.85 })
        );
        drum.position.y = 0.78;
        const topSkin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 0.06, 12),
          new THREE.MeshStandardMaterial({ color: 0xe6d3b0, roughness: 0.9 })
        );
        topSkin.position.y = 1.15;
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.04, 6, 12), ropeMat);
        band.rotation.x = Math.PI * 0.5;
        band.position.y = 0.95;
        stand.add(drum, topSkin, band);
        if (done) stand.rotation.z = Math.PI * 0.42;
        drumMesh = stand;
        g.add(stand);
        break;
      }
      case 'smoke_signal': {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 0.22, 8), stoneMat);
        base.position.y = 0.11;
        g.add(base);
        smokeGroup = new THREE.Group();
        const puffMat = new THREE.MeshBasicMaterial({ color: done ? 0xe8e2d8 : 0x3b3532, transparent: true, opacity: 0.5 });
        for (let i = 0; i < 6; i++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 + i * 0.36, 7, 6), puffMat);
          puff.position.set(Math.sin(i * 1.1) * 0.45, 1.4 + i * 2.1, Math.cos(i * 0.9) * 0.45);
          smokeGroup.add(puff);
        }
        smokeGroup.visible = !done;
        g.add(smokeGroup);
        break;
      }
      case 'claw_clue': {
        const body = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.34, 0.9, 5, 8),
          new THREE.MeshStandardMaterial({ color: 0x6f4d32, roughness: 0.92 })
        );
        body.rotation.z = Math.PI * 0.5;
        body.position.y = 0.28;
        const blood = new THREE.Mesh(
          new THREE.CircleGeometry(0.85, 10),
          new THREE.MeshBasicMaterial({ color: 0x7c1717, transparent: true, opacity: 0.65 })
        );
        blood.rotation.x = -Math.PI * 0.5;
        blood.position.y = 0.04;
        g.add(body, blood);
        break;
      }
      case 'picket_clue': {
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.3, 6), clothRed);
        stake.rotation.z = Math.PI * 0.44;
        stake.position.y = 0.2;
        g.add(stake);
        break;
      }
      case 'horseshoe_clue': {
        const shoe = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 12, Math.PI * 1.35), metalMat);
        shoe.rotation.x = -Math.PI * 0.5;
        shoe.position.y = 0.08;
        g.add(shoe);
        break;
      }
      case 'jalon_helper': {
        for (let i = 0; i < 3; i++) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), i % 2 === 0 ? clothRed : new THREE.MeshStandardMaterial({ color: 0xf0ead8 }));
          pole.position.set((i - 1) * 0.25, 1.1, 0);
          g.add(pole);
        }
        break;
      }
    }

    // Golden clue ring for investigate/interact/clue props
    const isClue =
      spec.kind === 'claw_clue' ||
      spec.kind === 'picket_clue' ||
      spec.kind === 'horseshoe_clue' ||
      (stage.type === 'investigate' && spec.id.includes('clue'));
    if (isClue) {
      glowRing = new THREE.Mesh(
        new THREE.RingGeometry(0.75, 1.05, 24),
        new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      glowRing.rotation.x = -Math.PI * 0.5;
      glowRing.position.y = 0.09;
      g.add(glowRing);
    }

    return { spec, group: g, done, flame, smokeGroup, drumMesh, stoneExtraGroup, glowRing, light };
  }

  markPropDone(propId: string): boolean {
    const p = this.props.find((pr) => pr.spec.id === propId);
    if (!p) return false;
    p.done = true;
    if (p.flame) {
      (p.flame.material as THREE.MeshBasicMaterial).opacity = 0.92;
    }
    if (p.light) {
      p.light.intensity = 2.6;
    }
    if (p.smokeGroup) {
      p.smokeGroup.visible = false;
    }
    if (p.drumMesh) {
      p.drumMesh.rotation.z = Math.PI * 0.42;
    }
    if (p.stoneExtraGroup) {
      p.stoneExtraGroup.visible = true;
    }
    if (p.glowRing) {
      p.glowRing.visible = false;
    }
    return true;
  }

  getPropPosition(kindOrId: ScenePropKind | string): { x: number; y: number; z: number } | null {
    const p = this.props.find((pr) => pr.spec.id === kindOrId || pr.spec.kind === kindOrId);
    if (!p) return null;
    return { x: p.group.position.x, y: p.group.position.y, z: p.group.position.z };
  }

  update(dt: number, elapsed: number, eagleEyeActive = false): void {
    for (const a of this.actors) {
      const pose = a.spec.pose ?? 'stand';
      const y = this.getHeight(a.spec.x, a.spec.z);
      a.group.position.set(a.spec.x, y, a.spec.z);
      if (pose === 'cheer') {
        animateCharacter(a.rig, dt, 0, false, false, false, false, 'cheer');
        a.rig.group.position.y = Math.abs(Math.sin(elapsed * 4.5 + a.phase)) * 0.08;
      } else if (pose === 'aim') {
        animateCharacter(a.rig, dt, 0, false, false, true);
      } else if (pose === 'stand' || pose === 'mounted') {
        animateCharacter(a.rig, dt, 0, false, false, false);
      }
    }

    for (const p of this.props) {
      if (p.flame && p.done) {
        const s = 0.88 + Math.sin(elapsed * 14 + p.spec.x) * 0.16;
        p.flame.scale.set(1, s, 1);
      }
      if (p.smokeGroup && !p.done) {
        p.smokeGroup.children.forEach((child, idx) => {
          const offset = (elapsed * 0.7 + idx * 0.65) % 6;
          child.position.y = 1.2 + offset * 2.1;
          child.position.x = Math.sin(elapsed * 0.8 + idx) * 0.55;
        });
      }
      if (p.glowRing && !p.done) {
        const pulse = eagleEyeActive ? 1.25 + Math.sin(elapsed * 6) * 0.2 : 0.92 + Math.sin(elapsed * 3) * 0.1;
        p.glowRing.scale.set(pulse, pulse, 1);
        (p.glowRing.material as THREE.MeshBasicMaterial).opacity = eagleEyeActive ? 0.95 : 0.55;
      }
    }
  }
}
