import * as THREE from 'three';
import { REGIONS } from '../data/regions';
import { AssetLibrary } from '../engine/AssetLibrary';
import { MaterialRegistry } from '../engine/MaterialRegistry';
import type { QualityPreset, RegionId } from '../types';
import { batchStaticGroup, buildOrganicBoulderGeometry } from './StaticBatcher';
import { distToPolyline, getTerrainHeight, getTerrainSlope, isNearRoadOrLandmark } from './TerrainMath';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeGrassCardTexture(tipHex: string, baseHex: string, dryHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const rand = seededRand(42);
  // 28 fine tapered meadow grass blades with ground-matched roots so no dark spiky clumps appear!
  for (let i = 0; i < 28; i++) {
    const startX = 28 + rand() * 200;
    const h = 105 + rand() * 145;
    const bend = (rand() - 0.5) * 95;
    const w = 4 + rand() * 6;

    const grad = ctx.createLinearGradient(startX, 256, startX + bend, 256 - h);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.5, tipHex);
    grad.addColorStop(1, dryHex);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(startX - w * 0.5, 256);
    ctx.quadraticCurveTo(startX + bend * 0.4 - w * 0.3, 256 - h * 0.55, startX + bend, 256 - h);
    ctx.quadraticCurveTo(startX + bend * 0.4 + w * 0.3, 256 - h * 0.55, startX + w * 0.5, 256);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Muted, realistic multi-twig Ponderosa pine needle / weathered prairie oak foliage card.
 * Eliminates bright lime-green cartoon oval dots!
 */
function makeLeafClusterTexture(isPine: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  const rand = seededRand(isPine ? 177 : 299);

  if (isPine) {
    // Dark Ponderosa pine bough twigs & dense layered needles
    ctx.strokeStyle = '#332419';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 244);
    ctx.lineTo(128, 28);
    ctx.stroke();
    for (let i = 0; i < 210; i++) {
      const y = 32 + rand() * 204;
      const side = rand() > 0.5 ? 1 : -1;
      const taper = 1 - Math.abs((y - 140) / 140) * 0.55;
      const len = (24 + rand() * 64) * taper;
      ctx.strokeStyle = i % 4 === 0 ? '#2f3d26' : i % 4 === 1 ? '#222e1d' : i % 4 === 2 ? '#3d4c2c' : '#293520';
      ctx.lineWidth = 2.5 + rand() * 3.2;
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.lineTo(128 + side * len, y - 14 - rand() * 24);
      ctx.stroke();
    }
  } else {
    // Weathered desaturated olive/sage prairie oak & cottonwood twigs
    ctx.strokeStyle = '#3d2c1e';
    ctx.lineWidth = 3;
    for (let b = 0; b < 5; b++) {
      ctx.beginPath();
      ctx.moveTo(128, 224);
      ctx.lineTo(52 + b * 38, 48 + rand() * 48);
      ctx.stroke();
    }
    const tones = ['#3e4a2b', '#4d5733', '#2f3a21', '#5f6338', '#464d2b'];
    for (let i = 0; i < 165; i++) {
      const ang = rand() * Math.PI * 2;
      const r = Math.pow(rand(), 0.72) * 98;
      const lx = 128 + Math.cos(ang) * r;
      const ly = 122 + Math.sin(ang) * r;
      ctx.fillStyle = tones[i % tones.length];
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7 + rand() * 6, 3.5 + rand() * 3.5, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildCrossedCardGeometry(width: number, height: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  for (let p = 0; p < 2; p++) {
    const ang = p * Math.PI * 0.5 + 0.35;
    const dx = Math.cos(ang) * (width * 0.5);
    const dz = Math.sin(ang) * (width * 0.5);
    const base = p * 4;
    positions.push(
      -dx, 0, -dz,
      dx, 0, dz,
      -dx, height, -dz,
      dx, height, dz
    );
    uvs.push(0, 0, 1, 0, 0, 1, 1, 1);
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

function makePineBoughTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(513);

  // Deep shaded conifer interior base (dark rich Ponderosa forest green, never minty)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bgGrad.addColorStop(0, '#26341c');
  bgGrad.addColorStop(0.55, '#1d2816');
  bgGrad.addColorStop(1, '#141d10');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woody twig streaks radiating downward
  ctx.strokeStyle = '#2d1f15';
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 42; i++) {
    const x = rand() * 256;
    const y = rand() * 190;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 22, y + 26 + rand() * 38);
    ctx.stroke();
  }

  // Dense fine crisp Ponderosa pine needle strokes
  const tones = ['#141d10', '#1d2816', '#26341c', '#304021', '#3a4926'];
  for (let i = 0; i < 950; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 8 + rand() * 8;
    const ang = Math.PI * 0.5 + (rand() - 0.5) * 1.1;
    ctx.strokeStyle = tones[i % tones.length];
    ctx.lineWidth = 1.4 + rand() * 1.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  return tex;
}

function makeFlutedBoughTierGeometry(radius: number, height: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, 10, 2, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.04) continue;
    const ang = Math.atan2(z, x);
    // Stronger craggy flute irregularity (0.68..1.28) using continuous trig so seam vertices match
    const flute = 0.68 + 0.6 * (0.5 + 0.5 * Math.sin(ang * 5 + seed * 1.7));
    const droop = -0.26 + 0.34 * (0.5 + 0.5 * Math.cos(ang * 5 + seed * 1.1));
    const edgeFactor = y < -height * 0.2 ? 1.0 : 0.45;
    const rScale = THREE.MathUtils.lerp(1.0, flute, edgeFactor);
    pos.setX(i, x * rScale);
    pos.setZ(i, z * rScale);
    pos.setY(i, y + droop * edgeFactor * height * 0.26);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeLayeredFoliageTree(
  barkMat: THREE.Material,
  leafMat: THREE.Material,
  pineCrownMat: THREE.Material,
  isPine: boolean,
  seed: number
): THREE.Group {
  const rand = seededRand(seed);
  const g = new THREE.Group();

  if (isPine) {
    // Ponderosa pine: slender tapered trunk + 9 craggy fluted bough tiers + 12 lacy outward frond cards
    const h = 14.5 + rand() * 3.8;
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.34, h, 7);
    trunkGeo.translate(0, h * 0.5, 0);
    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.rotation.set((rand() - 0.5) * 0.05, 0, (rand() - 0.5) * 0.05);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const tiers = 9;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1); // 0 bottom -> 1 spire top
      const tierY = h * (0.26 + t * 0.76);
      const radius = THREE.MathUtils.lerp(2.35, 0.52, Math.pow(t, 0.88)) * (0.86 + rand() * 0.28);
      const tierH = THREE.MathUtils.lerp(3.1, 1.9, t);
      const bough = new THREE.Mesh(
        makeFlutedBoughTierGeometry(radius, tierH, seed + i * 3.7),
        pineCrownMat
      );
      bough.position.set((rand() - 0.5) * 0.56, tierY, (rand() - 0.5) * 0.56);
      bough.rotation.set((rand() - 0.5) * 0.36, rand() * Math.PI * 2, (rand() - 0.5) * 0.36);
      bough.castShadow = true;
      bough.receiveShadow = true;
      g.add(bough);
    }

    // 12 outward-drooping lacy frond cards spiralling from lower to upper boughs
    const frondGeo = new THREE.PlaneGeometry(2.9, 2.0);
    for (let f = 0; f < 12; f++) {
      const ft = f / 11;
      const ang = f * 2.39996 + rand() * 0.35; // golden angle spiral
      const fy = h * (0.28 + ft * 0.57);
      const dist = THREE.MathUtils.lerp(1.55, 0.45, ft);
      const pivot = new THREE.Group();
      pivot.position.set(0, fy, 0);
      pivot.rotation.y = ang;
      const frond = new THREE.Mesh(frondGeo, leafMat);
      frond.position.set(0, 0, dist);
      frond.rotation.x = -1.22 + (rand() - 0.5) * 0.2;
      frond.rotation.z = (rand() - 0.5) * 0.28;
      frond.scale.setScalar(THREE.MathUtils.lerp(1.08, 0.62, ft));
      pivot.add(frond);
      g.add(pivot);
    }
    return g;
  }

  // Gnarled prairie oak / cottonwood with curved trunk, 2 upper fork branches & varied angled leaf cards
  const h = 8.5 + rand() * 2.5;
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((rand() - 0.5) * 0.45, h * 0.33, (rand() - 0.5) * 0.45),
    new THREE.Vector3((rand() - 0.5) * 0.65, h * 0.68, (rand() - 0.5) * 0.65),
    new THREE.Vector3((rand() - 0.5) * 0.5, h, (rand() - 0.5) * 0.5),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.36, 6, false), barkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const forkOrigin = curve.getPoint(0.56);
  const forkGeo = new THREE.CylinderGeometry(0.08, 0.18, h * 0.42, 5);
  forkGeo.translate(0, h * 0.21, 0);
  for (let b = 0; b < 2; b++) {
    const fork = new THREE.Mesh(forkGeo, barkMat);
    fork.position.copy(forkOrigin);
    fork.rotation.set(
      (rand() - 0.5) * 0.45,
      b * Math.PI + rand() * 0.8,
      (b === 0 ? 1 : -1) * (0.48 + rand() * 0.25)
    );
    fork.castShadow = true;
    g.add(fork);
  }

  const cardGeo = new THREE.PlaneGeometry(5.4, 4.0);
  const layers = 7;
  for (let i = 0; i < layers; i++) {
    const t = 0.5 + (i / layers) * 0.48;
    const p = curve.getPoint(Math.min(1, t));
    const scale = 0.8 + rand() * 0.5;
    for (let k = 0; k < 2; k++) {
      const card = new THREE.Mesh(cardGeo, leafMat);
      card.position.set(
        p.x + (rand() - 0.5) * 2.2,
        p.y + (rand() - 0.4) * 0.6,
        p.z + (rand() - 0.5) * 2.2
      );
      card.scale.setScalar(scale);
      card.rotation.set(
        (rand() - 0.5) * 1.15,
        i * 1.15 + k * Math.PI * 0.5 + rand() * 0.4,
        (rand() - 0.5) * 0.28
      );
      card.castShadow = true;
      g.add(card);
    }
  }
  return g;
}

function makeRibbedSaguaro(mat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 3.6, 5, 10), mat);
  main.position.y = 2.1;
  main.castShadow = true;
  g.add(main);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.4, 4, 8), mat);
  armL.position.set(-0.78, 2.5, 0);
  armL.rotation.z = 0.25;
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.25, 4, 8), mat);
  armR.position.set(0.74, 2.9, 0);
  armR.rotation.z = -0.25;
  g.add(armL, armR);
  g.scale.setScalar(scale);
  return g;
}

function makeYuccaRosette(mat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bladeGeo = new THREE.ConeGeometry(0.12, 1.4, 4);
  bladeGeo.translate(0, 0.7, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const b = new THREE.Mesh(bladeGeo, mat);
    b.rotation.set(Math.sin(a) * 0.65, a, -Math.cos(a) * 0.65);
    g.add(b);
  }
  g.scale.setScalar(scale);
  return g;
}

export const SHARED_FOLIAGE_SUN_DIR = { value: new THREE.Vector3(0.82, 0.34, 0.32).normalize() };

export interface FoliageBuildResult {
  group: THREE.Group;
  windUniforms: { uTime: { value: number } }[];
}

export class FoliageSpawner {
  static buildFoliage(regionId: RegionId, quality?: QualityPreset): FoliageBuildResult {
    const region = REGIONS[regionId];
    const lib = AssetLibrary.instance;
    const group = new THREE.Group();
    const windUniforms: { uTime: { value: number } }[] = [];
    const rand = seededRand(region.terrainSeed * 73 + 9);
    const half = region.worldSize * 0.44;
    const dummy = new THREE.Object3D();
    const gScale = quality?.grassDensity ?? 0.75;
    const tScale = quality?.treeDensity ?? 0.85;

    // 1. Dense Heartlands seamless swaying meadow grass (up to ~14,000 instanced tufts!)
    const baseGrass = regionId === 'sahara' ? 1600 : regionId === 'llano' ? 4200 : 14000;
    const grassCount = Math.max(300, Math.round(baseGrass * gScale));
    const grassGeo = buildCrossedCardGeometry(1.3, 0.62);
    const windTime = { value: 0 };
    windUniforms.push({ uTime: windTime });

    const grassTex = makeGrassCardTexture(
      regionId === 'rockies' ? '#707e4a' : regionId === 'canyons' ? '#a68249' : '#9e884b',
      regionId === 'rockies' ? '#58603a' : regionId === 'canyons' ? '#8c5636' : '#785e36',
      regionId === 'rockies' ? '#9fa368' : '#bfa868'
    );
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = windTime;
      shader.uniforms.uSunDir = SHARED_FOLIAGE_SUN_DIR;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float uTime;\nvarying vec3 vGrassWorldPos;`)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vec3 wp = (instanceMatrix * vec4(transformed, 1.0)).xyz;
           float sway = sin(uTime * 1.45 + wp.x * 0.16 + wp.z * 0.12) * 0.17 * transformed.y;
           transformed.x += sway;
           transformed.z += sway * 0.45;
           vGrassWorldPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform vec3 uSunDir;\nvarying vec3 vGrassWorldPos;`)
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
           vec3 gView = normalize(cameraPosition - vGrassWorldPos);
           float gTrans = pow(clamp(dot(gView, -normalize(uSunDir)), 0.0, 1.0), 3.0);
           reflectedLight.directDiffuse += vec3(0.54, 0.50, 0.16) * gTrans * 0.44;`
        );
    };
    grassMat.customProgramCacheKey = () => `rdr2_heartlands_grass_${regionId}`;

    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    let gi = 0;
    const focusX = region.defaultSpawn.x;
    const focusZ = region.defaultSpawn.z;
    for (let i = 0; i < grassCount * 2 && gi < grassCount; i++) {
      let x: number;
      let z: number;
      if (i < grassCount * 0.68) {
        const ang = rand() * Math.PI * 2;
        const r = 8 + Math.pow(rand(), 0.7) * 195;
        x = focusX + Math.cos(ang) * r;
        z = focusZ + Math.sin(ang) * r;
      } else {
        x = (rand() * 2 - 1) * half;
        z = (rand() * 2 - 1) * half;
      }
      if (getTerrainSlope(regionId, x, z) > 0.28) continue;
      let insideCore = false;
      for (const lm of region.landmarks) {
        if (Math.hypot(x - lm.x, z - lm.z) < lm.radius * 0.42) {
          insideCore = true;
          break;
        }
      }
      if (insideCore) continue;
      let onRoad = false;
      for (const road of region.roads) {
        if (distToPolyline(x, z, road) < 5.6) {
          onRoad = true;
          break;
        }
      }
      if (onRoad) continue;
      const y = getTerrainHeight(regionId, x, z);
      if (y < region.waterLevel + 0.55) continue;
      const sc = 0.72 + rand() * 0.85;
      dummy.position.set(x, y - 0.05, z);
      dummy.scale.set(sc * (0.95 + rand() * 0.45), sc * (0.65 + rand() * 0.55), sc);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(gi++, dummy.matrix);
    }
    grassMesh.count = gi;
    grassMesh.receiveShadow = true;
    group.add(grassMesh);

    // 2. Low-Poly Organic FBM Boulders textured with REAL Poly Haven 1K boulder_rock PBR maps!
    // (Replaces 66k-tri boulder_01.bin -> 60x fewer triangles, identical rock normal-map detail!)
    const rockTint =
      regionId === 'canyons'
        ? 0xc46b45
        : regionId === 'sahara' || regionId === 'llano'
          ? 0xc89d6b
          : regionId === 'rockies'
            ? 0x8f949a
            : 0xa48e72;
    const boulderMat = MaterialRegistry.getRock('boulder_rock', rockTint);
    const boulderGeo = buildOrganicBoulderGeometry(region.terrainSeed + 3, 2, 1.25, 0.78, 1.05);
    const bCount = Math.round(64 * Math.max(0.45, tScale));
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, bCount);
    boulders.castShadow = quality?.shadows ?? true;
    boulders.receiveShadow = true;
    let bi = 0;
    for (let a = 0; a < bCount * 3 && bi < bCount; a++) {
      const x = (rand() * 2 - 1) * half;
      const z = (rand() * 2 - 1) * half;
      if (isNearRoadOrLandmark(regionId, x, z, 8)) continue;
      const y = getTerrainHeight(regionId, x, z);
      if (y < region.waterLevel + 0.3) continue;
      const sc = 1.6 + rand() * 4.6;
      dummy.position.set(x, y - sc * 0.2, z);
      dummy.scale.set(sc * (0.9 + rand() * 0.6), sc * (0.65 + rand() * 0.6), sc);
      dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      dummy.updateMatrix();
      boulders.setMatrixAt(bi++, dummy.matrix);
    }
    boulders.count = bi;
    group.add(boulders);

    // 3. Ponderosa Pines & Gnarled Prairie Oaks (ALL batched into just 2 draw calls!)
    const barkMat = MaterialRegistry.getPineBark(0xffffff);
    const isPineRegion = regionId === 'rockies' || regionId === 'prairie';
    const leafTexPine = makeLeafClusterTexture(true);
    const leafMatPine = new THREE.MeshStandardMaterial({
      map: leafTexPine,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.88,
      envMapIntensity: 0.28,
    });
    const leafTexOak = makeLeafClusterTexture(false);
    const leafMatOak = new THREE.MeshStandardMaterial({
      map: leafTexOak,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.88,
      envMapIntensity: 0.28,
    });
    const pineBoughTex = makePineBoughTexture();
    const pineCrownMat = new THREE.MeshStandardMaterial({
      map: pineBoughTex,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });
    for (const [m, key] of [[leafMatPine, 'pine'], [leafMatOak, 'oak'], [pineCrownMat, 'pine_crown']] as const) {
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uSunDir = SHARED_FOLIAGE_SUN_DIR;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\nvarying vec3 vLeafWorldPos;`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLeafWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\nuniform vec3 uSunDir;\nvarying vec3 vLeafWorldPos;`)
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
             vec3 lView = normalize(cameraPosition - vLeafWorldPos);
             float lTrans = pow(clamp(dot(lView, -normalize(uSunDir)), 0.0, 1.0), 2.8);
             reflectedLight.directDiffuse += vec3(0.42, 0.48, 0.14) * lTrans * 0.42;`
          );
      };
      m.customProgramCacheKey = () => `rdr2_leaf_sss_v2_${key}`;
    }

    const staticBatch = new THREE.Group();
    const baseTrees = regionId === 'rockies' ? 76 : regionId === 'south_sonora' ? 52 : regionId === 'prairie' ? 42 : 18;
    const treeCount = Math.max(8, Math.round(baseTrees * tScale));
    let addedTrees = 0;
    for (let i = 0; i < treeCount * 4 && addedTrees < treeCount; i++) {
      const x = (rand() * 2 - 1) * half * 0.88;
      const z = (rand() * 2 - 1) * half * 0.88;
      if (isNearRoadOrLandmark(regionId, x, z, 14)) continue;
      const y = getTerrainHeight(regionId, x, z);
      if (y < region.waterLevel + 0.8) continue;
      const usePine = isPineRegion && (regionId === 'rockies' || i % 3 !== 0);
      const tree = makeLayeredFoliageTree(barkMat, usePine ? leafMatPine : leafMatOak, pineCrownMat, usePine, i + region.terrainSeed);
      const sc = (0.85 + rand() * 0.65) * 1.35;
      tree.position.set(x, y - 0.18, z);
      tree.scale.setScalar(sc);
      tree.rotation.y = rand() * Math.PI * 2;
      staticBatch.add(tree);
      addedTrees++;
    }

    // 4. Flanking Hero Ponderosa Pines framing St. Louis / Blackwater
    if (regionId === 'prairie') {
      const heroSpots: [number, number, number, boolean][] = [
        [-136, 382, 0.94, true],
        [-72, 384, 1.05, true],
        [-134, 354, 1.25, true],
        [-68, 344, 1.15, false],
        [-138, 330, 1.3, true],
        [-74, 326, 1.2, true],
        [-122, 314, 1.08, false],
        [-82, 312, 1.18, true],
      ];
      for (let i = 0; i < heroSpots.length; i++) {
        const [hx, hz, sc, pine] = heroSpots[i];
        const y = getTerrainHeight(regionId, hx, hz);
        const tree = makeLayeredFoliageTree(barkMat, pine ? leafMatPine : leafMatOak, pineCrownMat, pine, 900 + i);
        tree.position.set(hx, y - 0.18, hz);
        tree.scale.setScalar(sc * 1.3);
        tree.rotation.y = i * 1.1;
        staticBatch.add(tree);
      }
    }

    // 5. Arid New Austin / Mexico flora: muted olive saguaros & yucca rosettes
    if (regionId === 'canyons' || regionId === 'llano' || regionId === 'south_sonora') {
      const cMat = new THREE.MeshStandardMaterial({ color: '#4d5c38', roughness: 0.94, envMapIntensity: 0.22 });
      const yMat = new THREE.MeshStandardMaterial({ color: '#5c663c', roughness: 0.95, envMapIntensity: 0.2 });
      for (let i = 0; i < Math.round(32 * tScale); i++) {
        const x = (rand() * 2 - 1) * half * 0.85;
        const z = (rand() * 2 - 1) * half * 0.85;
        if (isNearRoadOrLandmark(regionId, x, z, 10)) continue;
        const y = getTerrainHeight(regionId, x, z);
        if (y < region.waterLevel + 0.5) continue;
        const saguaro = makeRibbedSaguaro(cMat, 0.85 + rand() * 0.65);
        saguaro.position.set(x, y - 0.1, z);
        saguaro.rotation.y = rand() * Math.PI * 2;
        staticBatch.add(saguaro);
      }
      for (let i = 0; i < 18; i++) {
        const ang = rand() * Math.PI * 2;
        const r = 16 + rand() * 85;
        const x = focusX + Math.cos(ang) * r;
        const z = focusZ + Math.sin(ang) * r;
        if (isNearRoadOrLandmark(regionId, x, z, 2)) continue;
        const y = getTerrainHeight(regionId, x, z);
        const yucca = makeYuccaRosette(yMat, 0.8 + rand() * 0.7);
        yucca.position.set(x, y - 0.05, z);
        staticBatch.add(yucca);
      }
      if (regionId === 'canyons') {
        for (const [cx, cz, sc] of [[-58, 250, 1.1], [-22, 248, 0.95], [-62, 232, 1.2], [-18, 224, 1.0]]) {
          const y = getTerrainHeight(regionId, cx, cz);
          const s = makeRibbedSaguaro(cMat, sc);
          s.position.set(cx, y - 0.1, cz);
          staticBatch.add(s);
        }
      }
    }

    // 6. Ranch rail fences along approach road into St. Louis (batched!)
    if (regionId === 'prairie') {
      const fenceMat = MaterialRegistry.getWood('weathered_plank_siding', 0x6b4d32);
      const postGeo = new THREE.CylinderGeometry(0.11, 0.14, 1.5, 6);
      const railGeo = new THREE.BoxGeometry(0.09, 0.12, 4.6);
      for (const side of [-1, 1]) {
        for (let z = 398; z <= 438; z += 4.5) {
          const x = -102 + side * 12.2;
          const y = getTerrainHeight(regionId, x, z);
          const post = new THREE.Mesh(postGeo, fenceMat);
          post.position.set(x, y + 0.7, z);
          post.castShadow = true;
          staticBatch.add(post);
          if (z < 438) {
            for (const ry of [0.58, 1.08]) {
              const rail = new THREE.Mesh(railGeo, fenceMat);
              rail.position.set(x, y + ry, z + 2.25);
              staticBatch.add(rail);
            }
          }
        }
      }
    }

    // Collapse ALL trees, pines, saguaros, yuccas & fences into just ~5 batched draw calls!
    batchStaticGroup(staticBatch, quality?.shadows ?? true);
    group.add(staticBatch);

    // 7. Poly Haven photogrammetry sagebrush shrubs (`shrub_03`, single InstancedMesh)
    const shrubGltf = lib.getEnvModel('shrub_03');
    if (shrubGltf && regionId !== 'sahara' && gScale > 0.25) {
      let shGeo: THREE.BufferGeometry | null = null;
      let shMat: THREE.Material | null = null;
      shrubGltf.scene.traverse((child) => {
        if (!shGeo && (child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          shGeo = m.geometry;
          shMat = (Array.isArray(m.material) ? m.material[0] : m.material).clone();
        }
      });
      if (shGeo && shMat) {
        const shrubCount = Math.round(32 * Math.max(0.45, gScale));
        const shrubInst = new THREE.InstancedMesh(shGeo, shMat, shrubCount);
        shrubInst.castShadow = false;
        shrubInst.receiveShadow = true;
        let si = 0;
        for (let i = 0; i < shrubCount * 3 && si < shrubCount; i++) {
          const ang = rand() * Math.PI * 2;
          const r = 10 + Math.pow(rand(), 0.72) * 120;
          const x = focusX + Math.cos(ang) * r;
          const z = focusZ + Math.sin(ang) * r;
          let blocked = false;
          for (const lm of region.landmarks) {
            if (Math.hypot(x - lm.x, z - lm.z) < lm.radius * 0.45) {
              blocked = true;
              break;
            }
          }
          if (blocked) continue;
          for (const road of region.roads) {
            if (distToPolyline(x, z, road) < 6.2) {
              blocked = true;
              break;
            }
          }
          if (blocked) continue;
          const y = getTerrainHeight(regionId, x, z);
          if (y < region.waterLevel + 0.5) continue;
          dummy.position.set(x, y - 0.08, z);
          dummy.rotation.set(0, rand() * Math.PI * 2, 0);
          dummy.scale.setScalar(0.85 + rand() * 0.9);
          dummy.updateMatrix();
          shrubInst.setMatrixAt(si++, dummy.matrix);
        }
        shrubInst.count = si;
        group.add(shrubInst);
      }
    }

    return { group, windUniforms };
  }
}
