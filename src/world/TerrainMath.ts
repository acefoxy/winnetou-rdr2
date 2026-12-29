import { REGIONS } from '../data/regions';
import type { RegionId, Vec2 } from '../types';

function hash2(ix: number, iz: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm(x: number, z: number, seed: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise(x * freq, z * freq, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return value / norm;
}

export function distToSegment(px: number, pz: number, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 0.0001) return Math.hypot(px - a.x, pz - a.z);
  let t = ((px - a.x) * dx + (pz - a.z) * dz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a.x + t * dx), pz - (a.z + t * dz));
}

export function distToPolyline(px: number, pz: number, pts: Vec2[]): number {
  let minD = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(px, pz, pts[i], pts[i + 1]);
    if (d < minD) minD = d;
  }
  return minD;
}

function getBaseHeight(regionId: RegionId, x: number, z: number): number {
  const region = REGIONS[regionId];
  const s = region.terrainSeed;
  const n1 = fbm(x * 0.0032, z * 0.0032, s, 4);
  const n2 = fbm(x * 0.011, z * 0.011, s + 17, 3);
  const edgeDist = Math.max(Math.abs(x), Math.abs(z)) / (region.worldSize * 0.5);

  // Dramatic Western horizon mesas & ridges (like RDR2 vistas!)
  const rimT = Math.max(0, (edgeDist - 0.56) / 0.44);
  const ridgeNoise = fbm(x * 0.0055, z * 0.0055, s + 91, 3);
  const rawMesa = rimT * rimT * (66 + ridgeNoise * 58);
  const mesaTerrace =
    rawMesa > 6 ? Math.floor(rawMesa / 11) * 11 + Math.min(1, ((rawMesa % 11) / 11) * 2.2) * 3.8 : rawMesa;

  let h = 0;
  switch (regionId) {
    case 'prairie':
      h = (n1 - 0.42) * 20 + (n2 - 0.5) * 5.2 + mesaTerrace * 1.15;
      break;
    case 'canyons': {
      const raw = n1 * 56 + n2 * 11;
      const terrace = Math.floor(raw / 7.5) * 7.5 + Math.min(1, ((raw % 7.5) / 7.5) * 2.1) * 1.8;
      h = terrace - 10 + mesaTerrace * 1.4;
      break;
    }
    case 'llano':
      h = (n1 - 0.46) * 10 + (n2 - 0.5) * 3.2 + mesaTerrace * 0.9;
      break;
    case 'rockies':
      h = Math.pow(n1, 1.45) * 92 + n2 * 13 - 10 + mesaTerrace * 1.5;
      break;
    case 'south_sonora':
      h = (n1 - 0.4) * 32 + (n2 - 0.5) * 6.5 + mesaTerrace * 1.15;
      break;
    case 'sahara': {
      const dune = Math.sin(x * 0.016 + Math.sin(z * 0.01) * 1.6) * 0.5 + 0.5;
      h = dune * 17 + (n1 - 0.45) * 14 + mesaTerrace * 0.85;
      break;
    }
  }
  return h;
}

export function getTerrainHeight(regionId: RegionId, x: number, z: number): number {
  const region = REGIONS[regionId];
  let h = getBaseHeight(regionId, x, z);

  // Smoothly flatten terrain under roads
  for (const road of region.roads) {
    const d = distToPolyline(x, z, road);
    if (d < 18) {
      const roadH = getBaseHeight(regionId, x, z) * 0.65;
      const blend = 1 - Math.max(0, Math.min(1, (d - 6) / 12));
      h = h * (1 - blend * 0.4) + roadH * (blend * 0.4);
    }
  }

  // Carve rivers below waterLevel
  for (const river of region.rivers) {
    const d = distToPolyline(x, z, river.points);
    const halfW = river.width * 0.5;
    if (d < halfW + 18) {
      const t = Math.max(0, Math.min(1, (d - halfW * 0.6) / (halfW * 0.4 + 18)));
      const smooth = t * t * (3 - 2 * t);
      const bed = region.waterLevel - 2.4;
      h = bed + (h - bed) * smooth;
    }
  }

  // Flatten around landmarks so buildings sit flush
  for (const lm of region.landmarks) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    const flatR = lm.radius * 0.72;
    const blendR = lm.radius * 1.25;
    if (d < blendR) {
      let targetH = Math.max(region.waterLevel + 1.5, 1.2);
      if (lm.type === 'lake') {
        targetH = region.waterLevel - 0.4;
      } else if (lm.type === 'mountain' || lm.id === 'mount_winnetou') {
        targetH = Math.max(getBaseHeight(regionId, lm.x, lm.z), 8.0);
      } else if (lm.type === 'harbor') {
        targetH = region.waterLevel + 1.8;
      } else if (lm.type === 'fortress' || lm.type === 'castle') {
        targetH = Math.max(getBaseHeight(regionId, lm.x, lm.z) * 0.7, 3.0);
      } else {
        targetH = Math.max(region.waterLevel + 1.8, Math.min(10, getBaseHeight(regionId, lm.x, lm.z) * 0.55 + 1.5));
      }

      if (d <= flatR) {
        h = targetH;
      } else {
        const t = (d - flatR) / (blendR - flatR);
        const smooth = t * t * (3 - 2 * t);
        h = targetH + (h - targetH) * smooth;
      }
    }
  }

  return Number.isFinite(h) ? h : 0;
}

export function getTerrainSlope(regionId: RegionId, x: number, z: number): number {
  const eps = 2.0;
  const hx = getTerrainHeight(regionId, x + eps, z) - getTerrainHeight(regionId, x - eps, z);
  const hz = getTerrainHeight(regionId, x, z + eps) - getTerrainHeight(regionId, x, z - eps);
  return Math.hypot(hx, hz) / (eps * 2);
}

export function isNearRoadOrLandmark(regionId: RegionId, x: number, z: number, margin = 8): boolean {
  const region = REGIONS[regionId];
  for (const lm of region.landmarks) {
    if (Math.hypot(x - lm.x, z - lm.z) < lm.radius * 0.85 + margin) return true;
  }
  for (const road of region.roads) {
    if (distToPolyline(x, z, road) < 8 + margin * 0.5) return true;
  }
  for (const river of region.rivers) {
    if (distToPolyline(x, z, river.points) < river.width * 0.65 + margin * 0.5) return true;
  }
  if (region.railPath && distToPolyline(x, z, region.railPath) < 10 + margin * 0.5) return true;
  return false;
}

export function samplePolyline(pts: Vec2[], t: number): { x: number; z: number; heading: number } {
  if (pts.length === 0) return { x: 0, z: 0, heading: 0 };
  if (pts.length === 1) return { x: pts[0].x, z: pts[0].z, heading: 0 };

  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    lengths.push(l);
    total += l;
  }

  let dist = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (dist <= lengths[i] || i === lengths.length - 1) {
      const segT = lengths[i] > 0.0001 ? dist / lengths[i] : 0;
      const a = pts[i];
      const b = pts[i + 1];
      return {
        x: a.x + (b.x - a.x) * segT,
        z: a.z + (b.z - a.z) * segT,
        heading: Math.atan2(b.x - a.x, b.z - a.z),
      };
    }
    dist -= lengths[i];
  }
  return { x: pts[0].x, z: pts[0].z, heading: 0 };
}
