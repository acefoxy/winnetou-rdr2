import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import { AssetLibrary } from '../engine/AssetLibrary';
import { TextureFactory } from '../engine/TextureFactory';
import { animateCharacter, buildCharacterMesh, type RiggedCharacter } from '../entities/CharacterMeshBuilder';
import type { MissionStage, SpectacleKind } from '../types';

export interface SpectacleConfig {
  label: string;
  fireGlowBase: number;
}

export const SPECTACLE_CONFIGS: Record<SpectacleKind, SpectacleConfig> = {
  prairie_fire: { label: 'Grote Prairiebrand', fireGlowBase: 0.72 },
  rail_dynamite: { label: 'Spoorweg-dynamiet', fireGlowBase: 0.1 },
  bison_stampede: { label: 'Bizon-stampede', fireGlowBase: 0.0 },
  grizzly_rear: { label: 'Oprijzende Grizzly', fireGlowBase: 0.0 },
  war_dance: { label: 'Oorlogsdans & Vreugdevuur', fireGlowBase: 0.45 },
  river_duel_fx: { label: 'Rio Pecos Rivierduel', fireGlowBase: 0.08 },
  blood_brotherhood_fx: { label: 'Bloedbroederschap', fireGlowBase: 0.25 },
  nugget_tsil_fx: { label: 'Nugget-tsil Goudkloof', fireGlowBase: 0.12 },
};

/** Pure helper: camera shake intensity for thundering bison stampede. */
export function computeStampedeShake(nearestDist: number, stampedingCount: number): number {
  if (stampedingCount <= 0 || nearestDist >= 95) return 0;
  const distFactor = Math.max(0, 1 - nearestDist / 95);
  const herdFactor = Math.min(1, 0.35 + stampedingCount * 0.05);
  return Math.min(0.42, Number((distFactor * distFactor * herdFactor * 0.42).toFixed(4)));
}

/** Pure helper: ambient amber/crimson glow intensity near prairie fire wall. */
export function computePrairieFireIntensity(
  distToFireCenter: number,
  backfireActive: boolean
): number {
  if (distToFireCenter >= 160) return 0;
  const prox = Math.max(0, 1 - distToFireCenter / 160);
  const raw = 0.22 + prox * 0.65;
  return backfireActive ? Math.min(0.32, raw * 0.48) : Math.min(0.9, raw);
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotY: number;
  gravity: number;
  life: number;
  maxLife: number;
  scaleGrow: number;
}

interface DancerActor {
  rig: RiggedCharacter;
  angle: number;
  radius: number;
  centerX: number;
  centerZ: number;
}

interface SmokeRing {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
}

interface RockslideBoulder {
  mesh: THREE.Mesh;
  startX: number;
  startY: number;
  startZ: number;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
}

interface SparkItem {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  drift: number;
  phase: number;
  maxHeight: number;
}

/**
 * Pooled 3D visual spectacle engine bringing 8 iconic Karl May *Winnetou I* scenes to life:
 * Prairie Fire, Railroad Dynamite Blast, Bison Stampede Dust & Quake, Rearing Grizzly Debris,
 * Kiowa/Pueblo Bonfire War Dance & Smoke Rings, Rio Pecos Water Fountains & Bubbles,
 * Blood Brotherhood God-Ray & Rearing Stallions, Nugget-tsil Gold Veins & Rockslide,
 * plus Shatterhand Shockwaves, Twin Knee-Shot Smoke & Target Splinters!
 */
export class SpectacleFXSystem {
  public readonly group = new THREE.Group();
  private stageGroup = new THREE.Group();
  private burstGroup = new THREE.Group();

  private activeKinds = new Set<SpectacleKind>();
  private fireCenter: THREE.Vector3 | null = null;
  private backfireActive = false;
  private backfireRingMesh: THREE.Mesh | null = null;
  private particlesScale = 1.0;

  private flames: THREE.Object3D[] = [];
  private sparks: SparkItem[] = [];
  private smokeRings: SmokeRing[] = [];
  private dancers: DancerActor[] = [];
  private torches: THREE.PointLight[] = [];
  private rockslide: RockslideBoulder[] = [];
  private foamStrips: THREE.Mesh[] = [];
  private godRay: THREE.Mesh | null = null;
  private rearingHorses: THREE.Group[] = [];
  private fireLight: THREE.PointLight | null = null;
  private dynamitePos: THREE.Vector3 | null = null;
  private dynamiteTimer = 2.6;
  private dustTimer = 0;
  private bubbleTimer = 0;

  private bursts: BurstParticle[] = [];
  private shockwaves: { mesh: THREE.Mesh; life: number; maxLife: number; grow: number }[] = [];

  private getHeight: (x: number, z: number) => number = () => 0;

  constructor() {
    this.group.name = 'spectacle_fx_system';
    this.group.add(this.stageGroup, this.burstGroup);
  }

  setParticlesScale(scale: number): void {
    this.particlesScale = Math.max(0.25, Math.min(1.25, scale));
  }

  clear(): void {
    this.stageGroup.clear();
    this.activeKinds.clear();
    this.fireCenter = null;
    this.backfireActive = false;
    this.backfireRingMesh = null;
    this.flames = [];
    this.sparks = [];
    this.smokeRings = [];
    this.dancers = [];
    this.torches = [];
    this.rockslide = [];
    this.foamStrips = [];
    this.godRay = null;
    this.rearingHorses = [];
    this.fireLight = null;
    this.dynamitePos = null;
    this.dynamiteTimer = 2.6;
  }

  loadForStage(stage: MissionStage | undefined, getHeightAt: (x: number, z: number) => number): void {
    this.clear();
    this.getHeight = getHeightAt;
    if (!stage?.spectacles || stage.spectacles.length === 0) return;

    const tx = stage.targetLocation.x;
    const tz = stage.targetLocation.z;

    for (const kind of stage.spectacles) {
      this.activeKinds.add(kind);
      switch (kind) {
        case 'prairie_fire':
          this.buildPrairieFire(tx, tz);
          break;
        case 'rail_dynamite':
          this.buildRailDynamite(tx + 28, tz - 18);
          break;
        case 'war_dance':
          this.buildWarDance(tx - 6, tz - 8);
          break;
        case 'river_duel_fx':
          this.buildRiverDuelFX();
          break;
        case 'blood_brotherhood_fx':
          this.buildBloodBrotherhoodFX(tx, tz);
          break;
        case 'nugget_tsil_fx':
          this.buildNuggetTsilFX(tx, tz);
          break;
        case 'bison_stampede':
        case 'grizzly_rear':
          // Driven dynamically in updateStampedeDust / triggerGrizzlyDebris
          break;
      }
    }
  }

  activateBackfire(): void {
    this.backfireActive = true;
    if (this.backfireRingMesh) {
      this.backfireRingMesh.visible = true;
    }
  }

  getFireGlowIntensity(playerPos: { x: number; z: number }): number {
    if (this.activeKinds.has('prairie_fire') && this.fireCenter) {
      return computePrairieFireIntensity(
        Math.hypot(playerPos.x - this.fireCenter.x, playerPos.z - this.fireCenter.z),
        this.backfireActive
      );
    }
    if (this.activeKinds.has('war_dance') && this.fireLight) {
      const d = Math.hypot(playerPos.x - this.fireLight.position.x, playerPos.z - this.fireLight.position.z);
      return d < 65 ? 0.34 * (1 - d / 65) : 0;
    }
    return 0;
  }

  private buildPrairieFire(tx: number, tz: number): void {
    // Dramatic 95m curved wall of organic layered flame sprites along the horizon!
    const cx = tx;
    const cz = tz - 48;
    this.fireCenter = new THREE.Vector3(cx, this.getHeight(cx, cz), cz);

    const flameTex = TextureFactory.getFlameTexture();
    const wallCount = Math.round(24 * this.particlesScale);

    for (let i = 0; i < wallCount; i++) {
      const t = wallCount <= 1 ? 0 : i / (wallCount - 1) - 0.5;
      const fx = cx + t * 92;
      const fz = cz + Math.abs(t) * 26;
      const fy = this.getHeight(fx, fz);

      const h = 7.5 + (i % 4) * 2.6;
      const mat = new THREE.SpriteMaterial({
        map: flameTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(fx, fy + h * 0.42, fz);
      sp.scale.set(h * 0.92, h, 1);
      this.stageGroup.add(sp);
      this.flames.push(sp);
    }

    // Scorched ground band + hidden backfire safe ring
    const ringGeo = new THREE.RingGeometry(8.5, 11.2, 28);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x1b1512, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(tx, this.getHeight(tx, tz) + 0.08, tz);
    ring.visible = false;
    this.stageGroup.add(ring);
    this.backfireRingMesh = ring;

    this.fireLight = new THREE.PointLight(0xff6b22, 4.5, 110);
    this.fireLight.position.set(cx, this.fireCenter.y + 8, cz + 8);
    this.stageGroup.add(this.fireLight);

    // Rising glowing embers
    const sparkCount = Math.round(32 * this.particlesScale);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const sparkGeo = new THREE.SphereGeometry(0.16, 4, 4);
    for (let i = 0; i < sparkCount; i++) {
      const mesh = new THREE.Mesh(sparkGeo, sparkMat);
      const sx = cx + (Math.random() - 0.5) * 86;
      const sz = cz + (Math.random() - 0.5) * 18;
      const sy = this.getHeight(sx, sz) + 1.0;
      mesh.position.set(sx, sy, sz);
      this.stageGroup.add(mesh);
      this.sparks.push({
        mesh,
        baseX: sx,
        baseY: sy,
        baseZ: sz,
        speed: 3.5 + Math.random() * 4.5,
        drift: 1.5 + Math.random() * 2.5,
        phase: Math.random() * 10,
        maxHeight: 16 + Math.random() * 12,
      });
    }
  }

  private buildRailDynamite(x: number, z: number): void {
    const y = this.getHeight(x, z);
    this.dynamitePos = new THREE.Vector3(x, y, z);

    // Red dynamite bundle crate
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.75, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x6b3e20, roughness: 0.85 })
    );
    crate.position.set(x, y + 0.38, z);
    const sticks = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.58, 8),
      new THREE.MeshStandardMaterial({ color: 0xc92a24, roughness: 0.65 })
    );
    sticks.position.set(x, y + 0.92, z);
    this.stageGroup.add(crate, sticks);
  }

  private buildWarDance(cx: number, cz: number): void {
    const cy = this.getHeight(cx, cz);

    // Towering organic additive bonfire (layered soft flame sprites, no harsh cones!)
    const flameTex = TextureFactory.getFlameTexture();
    const layers = [
      { w: 4.8, h: 5.6, y: 2.3, op: 0.92 },
      { w: 3.4, h: 4.2, y: 1.7, op: 0.82 },
    ];
    for (const l of layers) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: flameTex,
          transparent: true,
          opacity: l.op,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      sp.position.set(cx, cy + l.y, cz);
      sp.scale.set(l.w, l.h, 1);
      this.stageGroup.add(sp);
      this.flames.push(sp);
    }

    this.fireLight = new THREE.PointLight(0xff842b, 5.2, 52);
    this.fireLight.position.set(cx, cy + 2.8, cz);
    this.stageGroup.add(this.fireLight);

    // 6 circling dancing warriors around the bonfire!
    const dancerCount = 6;
    for (let i = 0; i < dancerCount; i++) {
      const rig = buildCharacterMesh({
        skinColor: '#bf7950',
        coatColor: i % 2 === 0 ? '#7c3c28' : '#8c5a32',
        pantsColor: '#422c1e',
        accentColor: '#e0a93e',
        hairColor: '#141110',
        hatStyle: 'feather',
        hatColor: '#c92e24',
        weapon: 'tomahawk',
      });
      rig.setWeapon('tomahawk');
      this.stageGroup.add(rig.group);
      this.dancers.push({
        rig,
        angle: (i / dancerCount) * Math.PI * 2,
        radius: 4.8,
        centerX: cx,
        centerZ: cz,
      });
    }

    // Rising fire sparks
    const sparkCount = Math.round(28 * this.particlesScale);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffcf56 });
    const sparkGeo = new THREE.SphereGeometry(0.09, 4, 4);
    for (let i = 0; i < sparkCount; i++) {
      const mesh = new THREE.Mesh(sparkGeo, sparkMat);
      this.stageGroup.add(mesh);
      this.sparks.push({
        mesh,
        baseX: cx + (Math.random() - 0.5) * 1.8,
        baseY: cy + 1.6,
        baseZ: cz + (Math.random() - 0.5) * 1.8,
        speed: 2.2 + Math.random() * 2.8,
        drift: 0.7 + Math.random() * 1.2,
        phase: Math.random() * 8,
        maxHeight: 11 + Math.random() * 6,
      });
    }

    // Soft wispy rhythmic 3D smoke-signal rings floating skyward
    const ringMat = new THREE.MeshBasicMaterial({
      map: TextureFactory.getSmokeRingTexture(),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), ringMat.clone());
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(cx, cy + 5 + i * 3.8, cz);
      this.stageGroup.add(ring);
      this.smokeRings.push({
        mesh: ring,
        age: i * 1.1,
        maxAge: 6.6,
        baseX: cx,
        baseY: cy + 5,
        baseZ: cz,
        speed: 3.1,
      });
    }
  }

  private buildRiverDuelFX(): void {
    // Riverbank torches illuminating the cheering Apaches & 14m Cedar tree!
    const torchCoords: [number, number][] = [
      [52, -74],
      [60, -76],
      [48, -82],
      [64, -84],
      [88, -138],
      [94, -142],
      [100, -140],
      [98, -148],
    ];
    for (const [tx, tz] of torchCoords) {
      const ty = this.getHeight(tx, tz);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6),
        new THREE.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.9 })
      );
      pole.position.set(tx, ty + 1.1, tz);
      const flame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TextureFactory.getFlameTexture(),
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      flame.position.set(tx, ty + 2.48, tz);
      flame.scale.set(0.95, 1.25, 1);
      const light = new THREE.PointLight(0xff8e2b, 2.6, 22);
      light.position.set(tx, ty + 2.6, tz);
      this.stageGroup.add(pole, flame, light);
      this.flames.push(flame);
      this.torches.push(light);
    }

    // White foaming river current strips across Rio Pecos
    const foamMat = new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    for (let i = 0; i < 10; i++) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 8.5), foamMat);
      strip.rotation.x = -Math.PI * 0.5;
      const sx = 64 + i * 3.1;
      const sz = -84 - (i % 5) * 12;
      strip.position.set(sx, this.getHeight(sx, sz) + 0.14, sz);
      this.stageGroup.add(strip);
      this.foamStrips.push(strip);
    }
  }

  private buildSimpleHorse(coatColor: string, blaze: boolean): THREE.Group {
    const mg = new THREE.Group();
    const horseGltf = AssetLibrary.instance.horseGltf;
    const mat = new THREE.MeshStandardMaterial({
      color: coatColor,
      roughness: 0.38,
      metalness: 0.08,
      envMapIntensity: 1.5,
      vertexColors: false,
    });
    if (horseGltf) {
      const model = horseGltf.scene.clone(true);
      model.scale.setScalar(0.0114);
      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry.hasAttribute('color')) m.geometry.deleteAttribute('color');
          m.material = mat;
        }
      });
      mg.add(model);
    } else {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.35, 6, 10), mat);
      body.rotation.x = Math.PI * 0.5;
      body.position.set(0, 1.2, 0);
      mg.add(body);
    }
    if (blaze) {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.28, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xf4eee0 })
      );
      b.position.set(0, 1.65, 1.18);
      b.rotation.x = 0.65;
      mg.add(b);
    }
    return mg;
  }

  private buildBloodBrotherhoodFX(tx: number, tz: number): void {
    const ty = this.getHeight(tx, tz);
    // Soft golden volumetric god-ray shaft over Blood Brotherhood chalice
    const ray = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 5.2, 22, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffd773,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    ray.position.set(tx, ty + 11, tz);
    this.stageGroup.add(ray);
    this.godRay = ray;

    // 8 ceremonial torches forming a sacred ring
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fx = tx + Math.cos(a) * 6.5;
      const fz = tz + Math.sin(a) * 6.5;
      const fy = this.getHeight(fx, fz);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 2.0, 6),
        new THREE.MeshStandardMaterial({ color: 0x452b18 })
      );
      pole.position.set(fx, fy + 1.0, fz);
      const flame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TextureFactory.getFlameTexture(),
          transparent: true,
          opacity: 0.94,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      flame.position.set(fx, fy + 2.34, fz);
      flame.scale.set(1.0, 1.35, 1);
      this.stageGroup.add(pole, flame);
      this.flames.push(flame);
      if (i % 2 === 0) {
        const l = new THREE.PointLight(0xffa030, 2.4, 24);
        l.position.set(fx, fy + 2.5, fz);
        this.stageGroup.add(l);
        this.torches.push(l);
      }
    }

    // Twin rearing black stallions: Hatatitla & Iltschi!
    const hatatitla = this.buildSimpleHorse('#121010', true);
    hatatitla.position.set(tx + 4.8, this.getHeight(tx + 4.8, tz - 4.0), tz - 4.0);
    hatatitla.rotation.y = -0.8;
    const iltschi = this.buildSimpleHorse('#121010', false);
    iltschi.position.set(tx - 4.8, this.getHeight(tx - 4.8, tz - 4.0), tz - 4.0);
    iltschi.rotation.y = 0.8;
    this.stageGroup.add(hatatitla, iltschi);
    this.rearingHorses.push(hatatitla, iltschi);

    // Rising white peace-pipe smoke rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf4eee4, transparent: true, opacity: 0.42, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.14, 6, 12), ringMat.clone());
      r.rotation.x = Math.PI * 0.5;
      this.stageGroup.add(r);
      this.smokeRings.push({
        mesh: r,
        age: i * 1.1,
        maxAge: 4.8,
        baseX: tx,
        baseY: ty + 1.5,
        baseZ: tz,
        speed: 1.9,
      });
    }
  }

  private buildNuggetTsilFX(tx: number, tz: number): void {
    // Shimmering golden ore veins embedded around the sacred gold mountain!
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffc83b,
      emissive: 0x805008,
      emissiveIntensity: 0.65,
      metalness: 0.92,
      roughness: 0.22,
    });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b3e28, roughness: 0.92 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const dist = 12 + (i % 3) * 5;
      const gx = tx + Math.cos(a) * dist;
      const gz = tz + Math.sin(a) * dist;
      const gy = this.getHeight(gx, gz);
      const vein = new THREE.Mesh(new THREE.OctahedronGeometry(0.55 + (i % 2) * 0.28, 0), goldMat);
      vein.scale.set(1.4, 0.6, 0.7);
      vein.position.set(gx, gy + 0.65, gz);
      vein.rotation.set(i * 0.4, a, i * 0.2);
      this.stageGroup.add(vein);
    }

    // Continuous canyon rockslide boulders tumbling down slope!
    const boulderCount = Math.round(7 * this.particlesScale);
    for (let i = 0; i < boulderCount; i++) {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 + (i % 3) * 0.35, 0), rockMat);
      const sx = tx - 14 + (i - 3) * 4.5;
      const sz = tz - 22;
      const sy = this.getHeight(sx, sz) + 18;
      b.position.set(sx, sy, sz);
      this.stageGroup.add(b);
      this.rockslide.push({
        mesh: b,
        startX: sx,
        startY: sy,
        startZ: sz,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -2.0,
        vz: 8.5 + Math.random() * 3.5,
        phase: i * 1.15,
      });
    }
  }

  // ---- ONE-SHOT CINEMATIC IMPACT FX ----

  triggerDynamiteBlast(x: number, y: number, z: number): void {
    this.spawnShockwave(x, y + 0.5, z, 0xffb347, 16, 0.65);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6a442d, roughness: 0.9 });
    const smokeMat = new THREE.MeshBasicMaterial({ color: 0xc2b29c, transparent: true, opacity: 0.65, depthWrite: false });
    const count = Math.round(14 * this.particlesScale);
    for (let i = 0; i < count; i++) {
      const isSmoke = i % 3 === 0;
      const mesh = new THREE.Mesh(
        isSmoke ? new THREE.SphereGeometry(0.95, 6, 6) : new THREE.DodecahedronGeometry(0.28 + Math.random() * 0.28, 0),
        isSmoke ? smokeMat.clone() : rockMat
      );
      mesh.position.set(x, y + 0.8, z);
      this.burstGroup.add(mesh);
      const a = Math.random() * Math.PI * 2;
      const sp = isSmoke ? 2 + Math.random() * 3 : 6 + Math.random() * 9;
      this.bursts.push({
        mesh,
        vx: Math.cos(a) * sp,
        vy: isSmoke ? 4 + Math.random() * 3.5 : 8 + Math.random() * 8,
        vz: Math.sin(a) * sp,
        rotX: Math.random() * 6,
        rotY: Math.random() * 6,
        gravity: isSmoke ? -1.2 : 18,
        life: isSmoke ? 1.8 : 1.4,
        maxLife: isSmoke ? 1.8 : 1.4,
        scaleGrow: isSmoke ? 2.4 : 0,
      });
    }
  }

  triggerShatterhandImpact(x: number, y: number, z: number): void {
    this.spawnShockwave(x, y + 0.25, z, 0xffe484, 7.2, 0.48);
    // Flying Stetson hat tumbling away!
    const hat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.36, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.85 })
    );
    hat.position.set(x, y + 0.65, z);
    this.burstGroup.add(hat);
    this.bursts.push({
      mesh: hat,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 6.2,
      vz: (Math.random() - 0.5) * 4.5,
      rotX: 8,
      rotY: 6,
      gravity: 14,
      life: 1.5,
      maxLife: 1.5,
      scaleGrow: 0,
    });
    // Dust burst
    this.spawnDustBurst(x, y - 0.5, z, 0xcab08a, 8, 5.2);
  }

  triggerDualKneeBurst(from: { x: number; y: number; z: number }, to: { x: number; y: number; z: number }): void {
    this.triggerMuzzleSmoke(from.x, from.y + 1.45, from.z, 2.2);
    this.spawnDustBurst(to.x - 0.25, to.y + 0.55, to.z, 0xf2d16b, 6, 4.0);
    this.spawnDustBurst(to.x + 0.25, to.y + 0.55, to.z, 0xf2d16b, 6, 4.0);
    this.spawnShockwave(to.x, to.y + 0.5, to.z, 0xffd166, 4.8, 0.42);
  }

  triggerTargetSplinters(x: number, y: number, z: number): void {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc2925a, roughness: 0.85 });
    const count = Math.round(10 * this.particlesScale);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.05), woodMat);
      m.position.set(x, y, z);
      this.burstGroup.add(m);
      this.bursts.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 8.5,
        vy: 2.5 + Math.random() * 5.0,
        vz: (Math.random() - 0.5) * 8.5,
        rotX: 12,
        rotY: 9,
        gravity: 16,
        life: 0.9,
        maxLife: 0.9,
        scaleGrow: 0,
      });
    }
  }

  triggerWaterSplash(x: number, y: number, z: number, power = 1.0): void {
    this.spawnShockwave(x, y + 0.08, z, 0xd8f4ff, 5.5 * power, 0.55);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.82 });
    const count = Math.round(12 * this.particlesScale);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.14 + Math.random() * 0.14, 5, 5), dropMat.clone());
      m.position.set(x, y + 0.2, z);
      this.burstGroup.add(m);
      const a = Math.random() * Math.PI * 2;
      const sp = (2.0 + Math.random() * 4.5) * power;
      this.bursts.push({
        mesh: m,
        vx: Math.cos(a) * sp,
        vy: (5.0 + Math.random() * 4.5) * power,
        vz: Math.sin(a) * sp,
        rotX: 0,
        rotY: 0,
        gravity: 15,
        life: 0.95,
        maxLife: 0.95,
        scaleGrow: 0.4,
      });
    }
  }

  triggerGrizzlyDebris(x: number, y: number, z: number): void {
    this.spawnDustBurst(x, y + 0.5, z, 0x5c4a32, 10, 6.2);
    this.spawnShockwave(x, y + 0.3, z, 0xd9a86c, 5.5, 0.45);
  }

  triggerMuzzleSmoke(x: number, y: number, z: number, scale = 1.0): void {
    this.spawnDustBurst(x, y, z, 0xd8d5ce, Math.round(3 * scale), 1.6);
  }

  private spawnDustBurst(x: number, y: number, z: number, color: number, count: number, speed: number): void {
    const n = Math.max(2, Math.round(count * this.particlesScale));
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.58, depthWrite: false });
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.32 + Math.random() * 0.26, 6, 5), mat.clone());
      m.position.set(x + (Math.random() - 0.5) * 0.5, y, z + (Math.random() - 0.5) * 0.5);
      this.burstGroup.add(m);
      const a = Math.random() * Math.PI * 2;
      this.bursts.push({
        mesh: m,
        vx: Math.cos(a) * speed * (0.4 + Math.random() * 0.6),
        vy: 1.4 + Math.random() * 2.2,
        vz: Math.sin(a) * speed * (0.4 + Math.random() * 0.6),
        rotX: 0,
        rotY: 0,
        gravity: -0.6,
        life: 0.85,
        maxLife: 0.85,
        scaleGrow: 1.8,
      });
    }
  }

  private spawnShockwave(x: number, y: number, z: number, color: number, grow: number, maxLife: number): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 24),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.set(x, y, z);
    this.burstGroup.add(mesh);
    this.shockwaves.push({ mesh, life: maxLife, maxLife, grow });
  }

  updateStampedeDust(
    dt: number,
    bisonPositions: { x: number; y: number; z: number; stampeding: boolean }[],
    playerPos: { x: number; z: number }
  ): number {
    let stampedingCount = 0;
    let nearestDist = Infinity;
    for (const b of bisonPositions) {
      if (!b.stampeding) continue;
      stampedingCount++;
      const d = Math.hypot(b.x - playerPos.x, b.z - playerPos.z);
      if (d < nearestDist) nearestDist = d;
    }

    this.dustTimer -= dt;
    if (stampedingCount > 0 && this.dustTimer <= 0) {
      this.dustTimer = 0.14;
      const sample = bisonPositions.filter((b) => b.stampeding).slice(0, 4);
      for (const b of sample) {
        this.spawnDustBurst(b.x, b.y + 0.35, b.z, 0xc29e70, 2, 2.2);
      }
    }

    return computeStampedeShake(nearestDist, stampedingCount);
  }

  update(dt: number, elapsed: number, playerPos: { x: number; y: number; z: number }, underwater: boolean): void {
    // Flicker flames & torches (preserve sprite scale proportions!)
    for (let i = 0; i < this.flames.length; i++) {
      const f = this.flames[i];
      if (!f.userData.baseScaleX) {
        f.userData.baseScaleX = f.scale.x;
        f.userData.baseScaleY = f.scale.y;
      }
      const s = 0.88 + Math.sin(elapsed * 13 + i * 1.7) * 0.16;
      const wx = 0.95 + Math.cos(elapsed * 9 + i) * 0.08;
      f.scale.set(f.userData.baseScaleX * wx, f.userData.baseScaleY * s, 1);
    }
    for (let i = 0; i < this.torches.length; i++) {
      this.torches[i].intensity = 2.2 + Math.sin(elapsed * 15 + i * 2.1) * 0.65;
    }
    if (this.fireLight) {
      this.fireLight.intensity = 4.4 + Math.sin(elapsed * 12) * 1.1;
    }

    // Rising embers/sparks
    for (const sp of this.sparks) {
      const prog = ((elapsed * sp.speed + sp.phase) % sp.maxHeight) / sp.maxHeight;
      sp.mesh.position.set(
        sp.baseX + Math.sin(elapsed * 1.8 + sp.phase) * sp.drift,
        sp.baseY + prog * sp.maxHeight,
        sp.baseZ + Math.cos(elapsed * 1.4 + sp.phase) * sp.drift * 0.6
      );
    }

    // Rhythmic rising smoke rings
    for (const sr of this.smokeRings) {
      sr.age = (sr.age + dt) % sr.maxAge;
      const p = sr.age / sr.maxAge;
      sr.mesh.position.set(
        sr.baseX + Math.sin(elapsed * 0.9 + p * 5) * 0.7,
        sr.baseY + p * sr.speed * 5.2,
        sr.baseZ
      );
      const scale = 1 + p * 2.4;
      sr.mesh.scale.set(scale, scale, 1);
      (sr.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.5;
    }

    // Circling dancing warriors around bonfire (M11, M13, M17!)
    for (const d of this.dancers) {
      d.angle += dt * 0.85;
      const dx = d.centerX + Math.cos(d.angle) * d.radius;
      const dz = d.centerZ + Math.sin(d.angle) * d.radius;
      const dy = this.getHeight(dx, dz) + Math.abs(Math.sin(elapsed * 7 + d.angle)) * 0.22;
      d.rig.group.position.set(dx, dy, dz);
      d.rig.group.rotation.y = -d.angle;
      animateCharacter(d.rig, dt, 3.2, false, false, false, false, 'cheer');
    }

    // Periodic railroad dynamite rock-blasting (M07!)
    if (this.dynamitePos) {
      this.dynamiteTimer -= dt;
      if (this.dynamiteTimer <= 0) {
        this.dynamiteTimer = 9.5;
        this.triggerDynamiteBlast(this.dynamitePos.x, this.dynamitePos.y, this.dynamitePos.z);
      }
    }

    // White foaming river rapids (M18!)
    for (let i = 0; i < this.foamStrips.length; i++) {
      const f = this.foamStrips[i];
      f.position.z = -78 - ((elapsed * 7 + i * 7.5) % 72);
    }

    // Underwater rising bubbles when diving in Rio Pecos!
    this.bubbleTimer -= dt;
    if (underwater && this.bubbleTimer <= 0) {
      this.bubbleTimer = 0.08;
      this.spawnDustBurst(playerPos.x, playerPos.y - 0.1, playerPos.z, 0xdcf7ff, 2, 0.9);
    }

    // Twin rearing stallions Hatatitla & Iltschi (M19!)
    for (let i = 0; i < this.rearingHorses.length; i++) {
      const h = this.rearingHorses[i];
      const rear = Math.max(0, Math.sin(elapsed * 1.4 + i * Math.PI));
      h.rotation.x = -0.52 * rear * rear;
    }
    if (this.godRay) {
      (this.godRay.material as THREE.MeshBasicMaterial).opacity = 0.05 + Math.sin(elapsed * 1.8) * 0.02;
    }

    // Tumbling Nugget-tsil canyon rockslide (M20–M21!)
    for (const r of this.rockslide) {
      const t = (elapsed * 0.65 + r.phase) % 4.2;
      const x = r.startX + r.vx * t;
      const z = r.startZ + r.vz * t;
      const groundY = this.getHeight(x, z) + 0.6;
      const y = Math.max(groundY, r.startY + r.vy * t - 2.6 * t * t);
      r.mesh.position.set(x, y, z);
      r.mesh.rotation.x += dt * 3.5;
      r.mesh.rotation.z += dt * 2.1;
    }

    // Transient burst particles
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.burstGroup.remove(b.mesh);
        this.bursts.splice(i, 1);
      } else {
        b.vy -= b.gravity * dt;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        b.mesh.rotation.x += b.rotX * dt;
        b.mesh.rotation.y += b.rotY * dt;
        if (b.scaleGrow > 0) {
          b.mesh.scale.multiplyScalar(1 + b.scaleGrow * dt);
        }
        const mat = b.mesh.material as THREE.Material & { opacity?: number; transparent?: boolean };
        if (mat.transparent && mat.opacity !== undefined) {
          mat.opacity = Math.max(0, (b.life / b.maxLife) * 0.68);
        }
      }
    }

    // Transient shockwave rings
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.burstGroup.remove(sw.mesh);
        this.shockwaves.splice(i, 1);
      } else {
        const p = 1 - sw.life / sw.maxLife;
        const s = 1 + p * sw.grow;
        sw.mesh.scale.set(s, s, 1);
        (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
      }
    }
  }
}
