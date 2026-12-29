import { getViewpointById, VIEWPOINTS } from '../data/viewpoints';
import type { ViewpointDef } from '../types';

export interface ActiveDive {
  viewpointId: string;
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
  progress: number; // 0..1
}

export class ViewpointSystem {
  public syncedIds = new Set<string>();
  public syncOrbitTimer = 0;
  public activeOrbitViewpoint: ViewpointDef | null = null;
  public activeDive: ActiveDive | null = null;
  public inHaycart = false;

  synchronize(
    vpId: string,
    discoveredLandmarks: Set<string>
  ): { alreadySynced: boolean; revealed: string[]; honorDelta: number; moneyDelta: number; vp?: ViewpointDef } {
    const vp = getViewpointById(vpId);
    if (!vp) return { alreadySynced: false, revealed: [], honorDelta: 0, moneyDelta: 0 };

    const alreadySynced = this.syncedIds.has(vpId);
    this.syncedIds.add(vpId);
    const revealed: string[] = [];
    for (const lid of vp.revealLandmarkIds) {
      if (!discoveredLandmarks.has(lid)) {
        discoveredLandmarks.add(lid);
        revealed.push(lid);
      }
    }
    this.activeOrbitViewpoint = vp;
    this.syncOrbitTimer = alreadySynced ? 1.2 : 3.6;

    return {
      alreadySynced,
      revealed,
      honorDelta: alreadySynced ? 0 : 15,
      moneyDelta: alreadySynced ? 0 : 40,
      vp,
    };
  }

  startLeapOfFaith(
    vp: ViewpointDef,
    startPos: { x: number; y: number; z: number },
    landingY: number
  ): ActiveDive {
    this.activeDive = {
      viewpointId: vp.id,
      startX: startPos.x,
      startY: startPos.y,
      startZ: startPos.z,
      endX: vp.landingX,
      endY: landingY + 0.25,
      endZ: vp.landingZ,
      progress: 0,
    };
    this.inHaycart = false;
    return this.activeDive;
  }

  update(dt: number): {
    orbitActive: boolean;
    divePos?: { x: number; y: number; z: number };
    diveCompleted?: boolean;
  } {
    let orbitActive = false;
    if (this.syncOrbitTimer > 0) {
      this.syncOrbitTimer = Math.max(0, this.syncOrbitTimer - dt);
      orbitActive = this.syncOrbitTimer > 0;
      if (!orbitActive) this.activeOrbitViewpoint = null;
    }

    if (this.activeDive) {
      this.activeDive.progress = Math.min(1, this.activeDive.progress + dt * 0.92);
      const t = this.activeDive.progress;
      const d = this.activeDive;
      // Graceful parabolic arc with slight upward push at takeoff
      const x = d.startX + (d.endX - d.startX) * t;
      const z = d.startZ + (d.endZ - d.startZ) * t;
      const yLinear = d.startY + (d.endY - d.startY) * t;
      const y = yLinear + Math.sin(t * Math.PI) * 3.8;
      if (t >= 1) {
        this.activeDive = null;
        this.inHaycart = true;
        return { orbitActive, divePos: { x, y, z }, diveCompleted: true };
      }
      return { orbitActive, divePos: { x, y, z }, diveCompleted: false };
    }

    return { orbitActive };
  }

  getSyncedCount(): number {
    return this.syncedIds.size;
  }

  getTotalCount(): number {
    return VIEWPOINTS.length;
  }

  exportSynced(): string[] {
    return Array.from(this.syncedIds);
  }

  importSynced(ids?: string[]): void {
    if (ids) this.syncedIds = new Set(ids);
  }
}
