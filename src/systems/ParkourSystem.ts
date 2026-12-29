import type { ClimbableVolume } from '../types';

export class ParkourSystem {
  private climbables: ClimbableVolume[] = [];

  setClimbables(list: ClimbableVolume[]): void {
    this.climbables = list;
  }

  getClimbables(): ClimbableVolume[] {
    return this.climbables;
  }

  findClimbableAt(x: number, y: number, z: number, reach = 2.1): ClimbableVolume | null {
    for (const c of this.climbables) {
      const horiz = Math.hypot(x - c.x, z - c.z);
      if (horiz <= c.radius + reach && y >= c.baseY - 1.5 && y <= c.topY + 1.4) {
        return c;
      }
    }
    return null;
  }

  stepClimb(
    pos: { x: number; y: number; z: number },
    vol: ClimbableVolume,
    moveUp: number,
    dt: number,
    agilityMult = 1.0
  ): { y: number; reachedTop: boolean; releasedBottom: boolean } {
    const climbSpeed = 6.2 * agilityMult;
    const nextY = pos.y + moveUp * climbSpeed * dt;
    if (nextY >= vol.topY) {
      return { y: vol.topY, reachedTop: true, releasedBottom: false };
    }
    if (nextY <= vol.baseY && moveUp < 0) {
      return { y: vol.baseY, reachedTop: false, releasedBottom: true };
    }
    return { y: Math.max(vol.baseY, nextY), reachedTop: false, releasedBottom: false };
  }
}
