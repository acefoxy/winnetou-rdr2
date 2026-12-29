import * as THREE from 'three';
import { REGIONS } from '../data/regions';
import { gameLogger } from '../engine/GameLogger';
import type {
  ClimbableVolume,
  DynamicVehiclePos,
  LandmarkDef,
  LightingMood,
  QualityPreset,
  RegionId,
  SetPieceId,
  SolidCollider,
  TribeId,
} from '../types';
import { FoliageSpawner, SHARED_FOLIAGE_SUN_DIR } from './FoliageSpawner';
import { HorizonBackdrop } from './HorizonBackdrop';
import { type CampfireVisual, LandmarkBuilder, type SmokePlumeVisual } from './LandmarkBuilder';
import { findLandmarkAt } from './MapProjection';
import { TerrainGenerator, type TerrainBuildResult } from './TerrainGenerator';
import { getTerrainHeight, samplePolyline } from './TerrainMath';

export class WorldManager {
  public currentRegionId: RegionId = 'prairie';
  public climbables: ClimbableVolume[] = [];
  public colliders: SolidCollider[] = [];
  private scene: THREE.Scene;
  private regionGroup: THREE.Group | null = null;
  private horizon: HorizonBackdrop | null = null;
  private campfires: CampfireVisual[] = [];
  private smokePlumes: SmokePlumeVisual[] = [];
  private windmills: THREE.Object3D[] = [];
  private oilFires: THREE.Mesh[] = [];
  private windUniforms: { uTime: { value: number } }[] = [];
  private wetnessUniform: { value: number } | null = null;
  private waterUniforms?: TerrainBuildResult['waterUniforms'];
  private terrainMat: THREE.MeshStandardMaterial | null = null;
  private vultures: THREE.InstancedMesh | null = null;
  private vultureDummy = new THREE.Object3D();
  private steamTrain?: { group: THREE.Group; t: number };
  private steamboat?: { group: THREE.Group; wheel: THREE.Mesh; t: number };
  private activeLandmarkId: string | null = null;
  private elapsed = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  loadRegion(regionId: RegionId, quality?: QualityPreset): void {
    if (this.regionGroup) {
      this.scene.remove(this.regionGroup);
    }

    this.currentRegionId = regionId;
    this.activeLandmarkId = null;
    this.regionGroup = new THREE.Group();

    const t0 = performance.now();
    const tTerrain = performance.now();
    const terrainRes = TerrainGenerator.buildRegionTerrain(regionId, quality);
    const terrainMs = Math.round((performance.now() - tTerrain) * 100) / 100;

    const tFoliage = performance.now();
    const foliageRes = FoliageSpawner.buildFoliage(regionId, quality);
    const foliageMs = Math.round((performance.now() - tFoliage) * 100) / 100;

    const tLandmarks = performance.now();
    const built = LandmarkBuilder.buildRegionLandmarks(regionId);
    const landmarksMs = Math.round((performance.now() - tLandmarks) * 100) / 100;

    const tHorizon = performance.now();
    this.horizon = new HorizonBackdrop(regionId);
    const horizonMs = Math.round((performance.now() - tHorizon) * 100) / 100;

    this.wetnessUniform = terrainRes.wetnessUniform;
    this.waterUniforms = terrainRes.waterUniforms;
    this.terrainMat = terrainRes.terrainMat;
    this.windUniforms = foliageRes.windUniforms;
    this.campfires = built.campfires;
    this.oilFires = built.oilFires;
    this.windmills = built.windmills;
    this.climbables = built.climbables;
    this.colliders = built.colliders;
    this.smokePlumes = built.smokePlumes;
    this.steamTrain = built.steamTrain;
    this.steamboat = built.steamboat;

    // Circling ambient raptors/vultures (1 single InstancedMesh draw call!)
    const vGeo = this.buildVultureGeometry();
    const vMat = new THREE.MeshBasicMaterial({ color: 0x1e1814, side: THREE.DoubleSide });
    this.vultures = new THREE.InstancedMesh(vGeo, vMat, 12);
    this.vultures.frustumCulled = false;

    this.regionGroup.add(terrainRes.group, foliageRes.group, built.group, this.horizon.group, this.vultures);
    this.scene.add(this.regionGroup);

    const totalMs = Math.round((performance.now() - t0) * 100) / 100;
    gameLogger.log(totalMs > 250 ? 'WARN' : 'INFO', 'SCENE', 'WorldManager.loadRegion', {
      regionId,
      totalMs,
      terrainMs,
      foliageMs,
      landmarksMs,
      horizonMs,
      colliders: this.colliders.length,
      climbables: this.climbables.length,
      campfires: this.campfires.length,
      smokePlumes: this.smokePlumes.length,
    });
  }

  private buildVultureGeometry(): THREE.BufferGeometry {
    const pos = new Float32Array([
      0, 0, -0.5,  -1.4, 0.32, 0.25,   0, 0, 0.45,
      0, 0, -0.5,   0, 0, 0.45,        1.4, 0.32, 0.25,
    ]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }

  setMood(mood: LightingMood): void {
    this.horizon?.updateMood(mood);
    if (this.waterUniforms) {
      this.waterUniforms.uSkyColor.value.set(
        mood === 'moody_overcast' ? '#7b8794' : this.currentRegionId === 'rockies' ? '#6c90ad' : '#9ab4c9'
      );
      this.waterUniforms.uSunColor.value.set(mood === 'moody_overcast' ? '#cbd3dc' : '#ffd594');
    }
  }

  setWetness(wetness: number): void {
    if (this.wetnessUniform) this.wetnessUniform.value = wetness;
  }

  setReflectionProbeEnv(envMap: THREE.Texture | null): void {
    if (this.terrainMat && envMap) {
      this.terrainMat.envMap = envMap;
      this.terrainMat.needsUpdate = true;
    }
  }

  setCampSmokePeaceful(tribeId: TribeId, peaceful: boolean): void {
    for (const plume of this.smokePlumes) {
      if (plume.tribeId === tribeId) {
        for (const sp of plume.sprites) {
          (sp.material as THREE.SpriteMaterial).color.setHex(peaceful ? 0xf2efe9 : 0x2e2926);
        }
      }
    }
  }

  setSetPiece(setPiece?: SetPieceId): void {
    const burning = setPiece === 'burning_oil';
    for (const fire of this.oilFires) {
      fire.visible = burning || this.currentRegionId === 'canyons';
    }
  }

  getHeightAt(x: number, z: number): number {
    return getTerrainHeight(this.currentRegionId, x, z);
  }

  getDynamicVehicles(): DynamicVehiclePos[] {
    const out: DynamicVehiclePos[] = [];
    const region = REGIONS[this.currentRegionId];
    if (this.steamTrain && region.railPath) {
      const p = samplePolyline(region.railPath, this.steamTrain.t);
      out.push({
        id: 'steam_train',
        name: 'Pacific Railroad Stoomtrein',
        x: p.x,
        z: p.z,
        heading: p.heading,
        icon: '🚂',
      });
    }
    if (this.steamboat && region.boatPath) {
      const p = samplePolyline(region.boatPath, this.steamboat.t);
      out.push({
        id: 'steamboat_dogfish',
        name: 'Stoomboot Dogfish',
        x: p.x,
        z: p.z,
        heading: p.heading,
        icon: '🚢',
      });
    }
    return out;
  }

  update(
    dt: number,
    playerX: number,
    playerZ: number,
    sunDirection?: THREE.Vector3,
    onLandmarkEnter?: (lm: LandmarkDef) => void
  ): void {
    this.elapsed += dt;
    const region = REGIONS[this.currentRegionId];

    // Keep distant 360° horizon centered on player so silhouettes never shift awkwardly
    if (this.horizon) {
      this.horizon.group.position.set(playerX, 0, playerZ);
    }

    // Animate swaying Heartlands grass & sync sunlit foliage SSS!
    for (const u of this.windUniforms) {
      u.uTime.value = this.elapsed;
    }
    if (sunDirection) {
      SHARED_FOLIAGE_SUN_DIR.value.copy(sunDirection).normalize();
      this.horizon?.updateSunDir(sunDirection);
    }

    // Animate single-pass Fresnel water shader!
    if (this.waterUniforms) {
      this.waterUniforms.uTime.value = this.elapsed;
      if (sunDirection) {
        this.waterUniforms.uSunDir.value.copy(sunDirection).normalize();
      }
    }

    // Rotate New Austin wooden windmill sails gently in the wind
    for (let i = 0; i < this.windmills.length; i++) {
      this.windmills[i].rotation.x = this.elapsed * (0.65 + (i % 2) * 0.18);
    }

    // Soaring distant vultures / hawks circling slowly around player sky
    if (this.vultures) {
      for (let i = 0; i < this.vultures.count; i++) {
        const ang = this.elapsed * (0.14 + (i % 3) * 0.04) + i * 1.15;
        const rad = 52 + (i % 4) * 32;
        const vx = playerX + Math.cos(ang) * rad;
        const vz = playerZ + Math.sin(ang) * rad;
        const vy = 42 + (i % 5) * 9 + Math.sin(this.elapsed * 0.8 + i) * 2.5;
        this.vultureDummy.position.set(vx, vy, vz);
        this.vultureDummy.rotation.set(0, -ang, Math.sin(this.elapsed * 2.4 + i) * 0.18);
        this.vultureDummy.scale.setScalar(1.1 + (i % 3) * 0.25);
        this.vultureDummy.updateMatrix();
        this.vultures.setMatrixAt(i, this.vultureDummy.matrix);
      }
      this.vultures.instanceMatrix.needsUpdate = true;
    }

    // Flickering campfires
    for (let i = 0; i < this.campfires.length; i++) {
      const cf = this.campfires[i];
      const flick = Math.sin(this.elapsed * 9 + i * 2.1) * 0.14 + Math.cos(this.elapsed * 14 + i) * 0.08;
      cf.light.intensity = cf.baseIntensity * (1 + flick);
      cf.flame.scale.set(1 + flick * 0.6, 1 + flick * 1.1, 1 + flick * 0.6);
    }

    // Rising tribal camp smoke plumes
    for (const plume of this.smokePlumes) {
      plume.sprites.forEach((sp, i) => {
        const cycle = (this.elapsed * 0.18 + i / plume.sprites.length) % 1;
        sp.position.set(
          plume.baseX + Math.sin(this.elapsed * 0.8 + i) * (0.8 + cycle * 2.5),
          plume.baseY + cycle * 28,
          plume.baseZ + Math.cos(this.elapsed * 0.6 + i) * (0.6 + cycle * 1.8)
        );
        sp.scale.setScalar(2.6 + cycle * 7.5);
        (sp.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.45;
      });
    }

    // Oil fires animation
    for (let i = 0; i < this.oilFires.length; i++) {
      const f = this.oilFires[i];
      if (!f.visible) continue;
      const s = 1 + Math.sin(this.elapsed * 8 + i) * 0.25;
      f.scale.set(s, 0.9 + Math.cos(this.elapsed * 11 + i) * 0.3, s);
    }

    // Moving steam train on prairie railPath with pulsing chimney steam puffs!
    if (this.steamTrain && region.railPath) {
      this.steamTrain.t = (this.steamTrain.t + dt * 0.012) % 1;
      const p = samplePolyline(region.railPath, this.steamTrain.t);
      const y = getTerrainHeight(this.currentRegionId, p.x, p.z) + 0.3;
      this.steamTrain.group.position.set(p.x, y, p.z);
      this.steamTrain.group.rotation.y = p.heading;
      if (!this.steamTrain.group.userData.steamPuffs) {
        const puffGroup = new THREE.Group();
        const puffMat = new THREE.MeshBasicMaterial({ color: 0xf4f0e8, transparent: true, opacity: 0.55, depthWrite: false });
        for (let i = 0; i < 6; i++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.6 + i * 0.35, 6, 5), puffMat);
          puff.position.set(0, 4.4 + i * 1.4, 3.2 - i * 1.1);
          puffGroup.add(puff);
        }
        const fireLight = new THREE.PointLight(0xff7d26, 2.2, 16);
        fireLight.position.set(0, 2.0, 2.2);
        this.steamTrain.group.add(puffGroup, fireLight);
        this.steamTrain.group.userData.steamPuffs = puffGroup;
      }
      const pg = this.steamTrain.group.userData.steamPuffs as THREE.Group;
      pg.children.forEach((child, i) => {
        const prog = (this.elapsed * 0.9 + i * 0.45) % 3.0;
        child.position.set(Math.sin(this.elapsed + i) * 0.4, 4.4 + prog * 2.4, 3.2 - prog * 3.1);
        const sc = 0.75 + prog * 0.65;
        child.scale.setScalar(sc);
      });
    }

    // Moving paddlewheel steamboat Dogfish on river boatPath
    if (this.steamboat && region.boatPath) {
      this.steamboat.t = (this.steamboat.t + dt * 0.008) % 1;
      const p = samplePolyline(region.boatPath, this.steamboat.t);
      this.steamboat.group.position.set(p.x, region.waterLevel + 0.1, p.z);
      this.steamboat.group.rotation.y = p.heading;
      this.steamboat.wheel.rotation.x += dt * 1.8;
    }

    // Detect landmark entry for banner & discovery
    const lm = findLandmarkAt(this.currentRegionId, playerX, playerZ);
    if (lm && lm.id !== this.activeLandmarkId) {
      this.activeLandmarkId = lm.id;
      onLandmarkEnter?.(lm);
    } else if (!lm) {
      this.activeLandmarkId = null;
    }
  }
}
