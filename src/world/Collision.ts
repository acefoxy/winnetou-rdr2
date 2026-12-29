import type { SolidCollider } from '../types';

/**
 * Pure horizontal circle-vs-AABB collision resolver (DOM/Three-free, unit-testable).
 * Skips colliders whose maxY is below the actor (preserves rooftop parkour & climbing).
 * Runs 2 passes so corners between adjacent walls slide cleanly.
 */
export function resolveHorizontalCollision(
  x: number,
  z: number,
  y: number,
  radius: number,
  colliders: SolidCollider[]
): { x: number; z: number; collided: boolean } {
  let rx = x;
  let rz = z;
  let collided = false;

  for (let pass = 0; pass < 2; pass++) {
    for (const c of colliders) {
      if (y >= c.maxY - 0.35) continue;

      const cx = Math.max(c.minX, Math.min(rx, c.maxX));
      const cz = Math.max(c.minZ, Math.min(rz, c.maxZ));
      const dx = rx - cx;
      const dz = rz - cz;
      const distSq = dx * dx + dz * dz;

      if (distSq === 0) {
        // Inside the box: push out along the shortest distance to an edge
        const dLeft = rx - c.minX;
        const dRight = c.maxX - rx;
        const dFront = rz - c.minZ;
        const dBack = c.maxZ - rz;
        const minEdge = Math.min(dLeft, dRight, dFront, dBack);
        if (minEdge === dLeft) rx = c.minX - radius;
        else if (minEdge === dRight) rx = c.maxX + radius;
        else if (minEdge === dFront) rz = c.minZ - radius;
        else rz = c.maxZ + radius;
        collided = true;
      } else if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
        collided = true;
      }
    }
  }

  return { x: rx, z: rz, collided };
}
