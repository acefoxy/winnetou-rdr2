import * as THREE from 'three';

export interface ShootingTargetDef {
  x: number;
  z: number;
  label?: string;
  style?: 'bullseye' | 'cactus' | 'bottle';
}

export interface ActiveShootingTarget {
  id: string;
  x: number;
  y: number;
  z: number;
  hit: boolean;
  style: 'bullseye' | 'cactus' | 'bottle';
  label: string;
  mesh?: THREE.Group;
}

/**
 * Interactive 3D target-practice & shooting-contest system:
 * bullseye wooden range planks (Mr. Henry in St. Louis), desert cactus tips (Llano Estacado),
 * and fence-rail bottles (Cornel Brinkley contest).
 */
export class TargetPracticeSystem {
  public readonly group = new THREE.Group();
  public targets: ActiveShootingTarget[] = [];
  public hitCount = 0;

  constructor(scene?: THREE.Scene) {
    if (scene) scene.add(this.group);
  }

  hasActiveTargets(): boolean {
    return this.targets.some((t) => !t.hit);
  }

  isComplete(): boolean {
    return this.targets.length > 0 && this.targets.every((t) => t.hit);
  }

  clear(): void {
    while (this.group.children.length > 0) this.group.remove(this.group.children[0]);
    this.targets = [];
    this.hitCount = 0;
  }

  setup(defs: ShootingTargetDef[], getTerrainHeight: (x: number, z: number) => number): void {
    this.clear();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.88 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.65 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb92b27, roughness: 0.55 });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x4b5c34, roughness: 0.92 });
    const bottleMat = new THREE.MeshStandardMaterial({ color: 0x5c8044, roughness: 0.25, metalness: 0.15 });

    defs.forEach((d, idx) => {
      const y = getTerrainHeight(d.x, d.z);
      const style = d.style ?? 'bullseye';
      const mesh = new THREE.Group();
      mesh.position.set(d.x, y, d.z);

      if (style === 'cactus') {
        const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.8, 5, 8), cactusMat);
        stem.position.y = 1.0;
        const mark = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), redMat);
        mark.position.y = 2.05;
        mesh.add(stem, mark);
      } else if (style === 'bottle') {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.25, 0.22), woodMat);
        post.position.y = 0.625;
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.12, 0.42, 8), bottleMat);
        bottle.position.y = 1.46;
        mesh.add(post, bottle);
      } else {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.16), woodMat);
        post.position.y = 0.95;
        const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 16), whiteMat);
        outer.rotation.x = Math.PI * 0.5;
        outer.position.y = 1.65;
        const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 16), redMat);
        mid.rotation.x = Math.PI * 0.5;
        mid.position.y = 1.65;
        const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 14), whiteMat);
        inner.rotation.x = Math.PI * 0.5;
        inner.position.y = 1.65;
        const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.11, 12), redMat);
        bull.rotation.x = Math.PI * 0.5;
        bull.position.y = 1.65;
        mesh.add(post, outer, mid, inner, bull);
      }

      this.group.add(mesh);
      this.targets.push({
        id: `target_${idx}`,
        x: d.x,
        y,
        z: d.z,
        hit: false,
        style,
        label: d.label ?? `Doel ${idx + 1}`,
        mesh,
      });
    });
  }

  findAimTarget(
    camPos: THREE.Vector3,
    camDir: THREE.Vector3,
    maxRange: number,
    aimConeDot: number
  ): ActiveShootingTarget | null {
    let best: ActiveShootingTarget | null = null;
    let bestScore = aimConeDot;
    for (const t of this.targets) {
      if (t.hit) continue;
      const toT = new THREE.Vector3(t.x - camPos.x, t.y + 1.55 - camPos.y, t.z - camPos.z);
      const dist = toT.length();
      if (dist > maxRange) continue;
      const dot = toT.normalize().dot(camDir);
      if (dot > bestScore) {
        bestScore = dot;
        best = t;
      }
    }
    return best;
  }

  hitTarget(targetId: string): { ok: boolean; hitCount: number; total: number; label?: string; completedAll: boolean } {
    const t = this.targets.find((item) => item.id === targetId);
    if (!t || t.hit) {
      return { ok: false, hitCount: this.hitCount, total: this.targets.length, completedAll: this.isComplete() };
    }
    t.hit = true;
    this.hitCount++;
    if (t.mesh) {
      t.mesh.rotation.x = -Math.PI * 0.48;
      t.mesh.position.y -= 0.12;
    }
    return {
      ok: true,
      hitCount: this.hitCount,
      total: this.targets.length,
      label: t.label,
      completedAll: this.isComplete(),
    };
  }
}
