import * as THREE from 'three';

export interface LassoWildlifeOutcome {
  type: 'tame_mustang' | 'rope_bison' | 'rope_animal';
  duration: number;
  honorDelta: number;
  message: string;
}

/**
 * Pure, unit-testable lasso outcome resolver for wildlife.
 */
export function resolveLassoWildlife(
  species: 'bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang' | 'camel'
): LassoWildlifeOutcome {
  if (species === 'mustang') {
    return {
      type: 'tame_mustang',
      duration: 2.8,
      honorDelta: 10,
      message: '🪢 Mustang gevangen & getemd met de lasso! (+10 Eer)',
    };
  }
  if (species === 'bison') {
    return {
      type: 'rope_bison',
      duration: 4.5,
      honorDelta: 3,
      message: '🪢 Bizon gevangen aan de lasso! Hij staat stil voor een zuiver schot!',
    };
  }
  return {
    type: 'rope_animal',
    duration: 3.0,
    honorDelta: 2,
    message: '🪢 Dier afgeremd met de lasso!',
  };
}

interface ActiveRope {
  line: THREE.Line;
  noose: THREE.Mesh;
  fromRef: () => THREE.Vector3;
  toRef: () => THREE.Vector3;
  elapsed: number;
  duration: number;
  segments: number;
}

/**
 * 3D flying thrown lasso rope + spinning catch-noose ring connecting thrower hand to target.
 * Used by both Old Shatterhand (player) and Sam Hawkens (companion) across all missions!
 */
export class LassoSystem {
  private scene?: THREE.Scene;
  private ropes: ActiveRope[] = [];

  constructor(scene?: THREE.Scene) {
    this.scene = scene;
  }

  spawnRope(
    from: THREE.Vector3 | (() => THREE.Vector3),
    to: THREE.Vector3 | (() => THREE.Vector3),
    duration = 3.2,
    color = 0xd6b672
  ): void {
    if (!this.scene) return;
    const fromFn = typeof from === 'function' ? from : () => from.clone();
    const toFn = typeof to === 'function' ? to : () => to.clone();
    const segments = 14;

    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) pts.push(new THREE.Vector3());
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.96,
    });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;

    const nooseGeo = new THREE.TorusGeometry(0.58, 0.045, 7, 20);
    const nooseMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      transparent: true,
      opacity: 0.96,
    });
    const noose = new THREE.Mesh(nooseGeo, nooseMat);
    noose.rotation.x = Math.PI * 0.5;
    noose.frustumCulled = false;

    this.scene.add(line, noose);
    this.ropes.push({
      line,
      noose,
      fromRef: fromFn,
      toRef: toFn,
      elapsed: 0,
      duration,
      segments,
    });
  }

  getActiveCount(): number {
    return this.ropes.length;
  }

  update(dt: number): void {
    for (let i = this.ropes.length - 1; i >= 0; i--) {
      const r = this.ropes[i];
      r.elapsed += dt;
      if (r.elapsed >= r.duration) {
        if (this.scene) {
          this.scene.remove(r.line, r.noose);
        }
        r.line.geometry.dispose();
        (r.line.material as THREE.Material).dispose();
        r.noose.geometry.dispose();
        (r.noose.material as THREE.Material).dispose();
        this.ropes.splice(i, 1);
        continue;
      }

      const start = r.fromRef();
      const target = r.toRef();
      // Shoot out quickly over 0..0.28s, then hold taut with slight cowboy whip wave
      const flyT = Math.min(1, r.elapsed / 0.28);
      const end = start.clone().lerp(target, flyT);
      const fadeOut = r.elapsed > r.duration - 0.35 ? Math.max(0, (r.duration - r.elapsed) / 0.35) : 1.0;

      const posAttr = r.line.geometry.attributes.position as THREE.BufferAttribute;
      for (let s = 0; s <= r.segments; s++) {
        const u = s / r.segments;
        const px = THREE.MathUtils.lerp(start.x, end.x, u);
        const pz = THREE.MathUtils.lerp(start.z, end.z, u);
        const sag = flyT < 1 ? Math.sin(u * Math.PI) * 1.65 : Math.sin(u * Math.PI) * -0.35;
        const whip = Math.sin(u * 10 - r.elapsed * 18) * 0.14 * (1 - u);
        const py = THREE.MathUtils.lerp(start.y, end.y, u) + sag + whip;
        posAttr.setXYZ(s, px, py, pz);
      }
      posAttr.needsUpdate = true;

      r.noose.position.copy(end);
      r.noose.scale.setScalar(flyT < 1 ? 1.25 : 0.92 + Math.sin(r.elapsed * 14) * 0.05);
      r.noose.rotation.z = r.elapsed * 10;

      (r.line.material as THREE.LineBasicMaterial).opacity = fadeOut;
      (r.noose.material as THREE.MeshStandardMaterial).opacity = fadeOut;
    }
  }

  clear(): void {
    for (const r of this.ropes) {
      if (this.scene) this.scene.remove(r.line, r.noose);
      r.line.geometry.dispose();
      (r.line.material as THREE.Material).dispose();
      r.noose.geometry.dispose();
      (r.noose.material as THREE.Material).dispose();
    }
    this.ropes = [];
  }
}
