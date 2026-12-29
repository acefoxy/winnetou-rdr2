import { REGIONS } from '../data/regions';
import type { CustomWaypoint, LandmarkDef, RegionId } from '../types';

export function worldToMapUV(
  regionId: RegionId,
  x: number,
  z: number
): { u: number; v: number } {
  const half = REGIONS[regionId].worldSize * 0.5;
  return {
    u: (x + half) / (half * 2),
    v: (z + half) / (half * 2),
  };
}

export function mapUVToWorld(
  regionId: RegionId,
  u: number,
  v: number
): { x: number; z: number } {
  const half = REGIONS[regionId].worldSize * 0.5;
  return {
    x: u * (half * 2) - half,
    z: v * (half * 2) - half,
  };
}

export function findLandmarkAt(
  regionId: RegionId,
  x: number,
  z: number,
  padding = 0
): LandmarkDef | undefined {
  const region = REGIONS[regionId];
  let closest: LandmarkDef | undefined;
  let closestDist = Infinity;
  for (const lm of region.landmarks) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d <= lm.radius + padding && d < closestDist) {
      closest = lm;
      closestDist = d;
    }
  }
  return closest;
}

export function findNearestLandmark(
  regionId: RegionId,
  x: number,
  z: number
): { landmark: LandmarkDef; distance: number } | undefined {
  const region = REGIONS[regionId];
  let best: LandmarkDef | undefined;
  let bestDist = Infinity;
  for (const lm of region.landmarks) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d < bestDist) {
      best = lm;
      bestDist = d;
    }
  }
  return best ? { landmark: best, distance: bestDist } : undefined;
}

export function getCompassBearing(fromX: number, fromZ: number, toX: number, toZ: number): string {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const deg = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const normalized = (deg + 360) % 360;
  const dirs = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'];
  return dirs[Math.round(normalized / 45) % 8];
}

export function canFastTravelTo(
  landmark: LandmarkDef,
  discoveredIds: Set<string>
): boolean {
  return landmark.fastTravel && (Boolean(landmark.discoveredByDefault) || discoveredIds.has(landmark.id));
}

export function getWaypointDistance(
  regionId: RegionId,
  playerX: number,
  playerZ: number,
  waypoint: CustomWaypoint | null
): number | null {
  if (!waypoint || waypoint.region !== regionId) return null;
  return Math.hypot(waypoint.x - playerX, waypoint.z - playerZ);
}
