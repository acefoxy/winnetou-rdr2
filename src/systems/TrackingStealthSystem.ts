import * as THREE from 'three';

export interface StealthTargetLike {
  id: string;
  name: string;
  status: string;
  alertState?: 'unaware' | 'investigating' | 'alert';
  investigateTarget?: { x: number; z: number } | null;
  position: { x: number; y: number; z: number };
}

export interface TakedownCandidate {
  targetId: string;
  targetName: string;
  type: 'air' | 'stealth';
  honorDelta: number;
}

export class TrackingStealthSystem {
  public eagleEyeActive = false;
  public stealthAwareness = 0; // 0..100
  public isHidden = false;
  public whistleRingTimer = 0;
  private scene: THREE.Scene;
  private trackGroup = new THREE.Group();
  private waypointBeacon: THREE.Group;
  private whistleRing: THREE.Mesh;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.add(this.trackGroup);

    // Ground ring + bobbing golden 3D diamond beacon so porches/doors are unmistakable!
    this.waypointBeacon = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.0, 2.7, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf2c14e,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.22;
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({
        color: 0xf2c14e,
        transparent: true,
        opacity: 0.92,
      })
    );
    diamond.position.y = 4.45;
    diamond.scale.set(0.85, 1.5, 0.85);
    this.waypointBeacon.add(ring, diamond);
    this.waypointBeacon.visible = false;
    this.scene.add(this.waypointBeacon);

    // Whistle lure expanding ring
    this.whistleRing = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1.15, 32),
      new THREE.MeshBasicMaterial({
        color: 0x99e0ff,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.whistleRing.rotation.x = -Math.PI / 2;
    this.whistleRing.visible = false;
    this.scene.add(this.whistleRing);
  }

  static triggerWhistleLure(
    playerX: number,
    playerZ: number,
    targets: StealthTargetLike[],
    maxRange = 22
  ): StealthTargetLike | null {
    let closest: StealthTargetLike | null = null;
    let closestDist = maxRange;
    for (const t of targets) {
      if (t.status !== 'alive' || t.alertState === 'alert') continue;
      const d = Math.hypot(t.position.x - playerX, t.position.z - playerZ);
      if (d < closestDist) {
        closestDist = d;
        closest = t;
      }
    }
    if (closest) {
      closest.alertState = 'investigating';
      closest.investigateTarget = { x: playerX, z: playerZ };
    }
    return closest;
  }

  static findTakedownCandidate(
    playerPos: { x: number; y: number; z: number },
    targets: StealthTargetLike[]
  ): TakedownCandidate | null {
    for (const t of targets) {
      if (t.status !== 'alive') continue;
      const horiz = Math.hypot(t.position.x - playerPos.x, t.position.z - playerPos.z);
      const dy = playerPos.y - t.position.y;
      if (dy >= 1.8 && horiz <= 5.5) {
        return { targetId: t.id, targetName: t.name, type: 'air', honorDelta: 10 };
      }
      if (horiz <= 3.4 && t.alertState !== 'alert') {
        return { targetId: t.id, targetName: t.name, type: 'stealth', honorDelta: 8 };
      }
    }
    return null;
  }

  playWhistleVisual(x: number, y: number, z: number): void {
    this.whistleRing.position.set(x, y + 0.28, z);
    this.whistleRing.scale.setScalar(1);
    this.whistleRing.visible = true;
    this.whistleRingTimer = 1.0;
  }

  toggleEagleEye(): boolean {
    this.eagleEyeActive = !this.eagleEyeActive;
    this.trackGroup.visible = this.eagleEyeActive;
    return this.eagleEyeActive;
  }

  setMissionBeacon(
    x: number,
    y: number,
    z: number,
    visible: boolean,
    color = 0xf2c14e
  ): void {
    this.waypointBeacon.visible = visible;
    if (visible) {
      this.waypointBeacon.position.set(x, y, z);
      this.waypointBeacon.traverse((o) => {
        if ((o as THREE.Mesh).material) {
          ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setHex(color);
        }
      });
    }
  }

  buildTrackTrail(
    from: { x: number; z: number },
    to: { x: number; z: number },
    getTerrainHeight: (x: number, z: number) => number
  ): void {
    while (this.trackGroup.children.length > 0) {
      this.trackGroup.remove(this.trackGroup.children[0]);
    }
    const steps = 18;
    const mat = new THREE.MeshBasicMaterial({ color: 0x62d8ff, transparent: true, opacity: 0.85 });
    const geo = new THREE.SphereGeometry(0.28, 6, 6);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = from.x + (to.x - from.x) * t + Math.sin(t * Math.PI * 3) * 2.5;
      const z = from.z + (to.z - from.z) * t;
      const y = getTerrainHeight(x, z) + 0.3;
      const node = new THREE.Mesh(geo, mat);
      node.position.set(x, y, z);
      this.trackGroup.add(node);
    }
    this.trackGroup.visible = this.eagleEyeActive;
  }

  clearTracks(): void {
    while (this.trackGroup.children.length > 0) {
      this.trackGroup.remove(this.trackGroup.children[0]);
    }
  }

  update(
    dt: number,
    elapsed: number,
    playerCrouching: boolean,
    nearestEnemyDist: number,
    stealthDetectMult = 1.0,
    inHaycart = false
  ): void {
    this.isHidden = inHaycart || (playerCrouching && nearestEnemyDist > 7);

    if (this.waypointBeacon.visible) {
      const s = 1 + Math.sin(elapsed * 3) * 0.1;
      this.waypointBeacon.children[0].scale.set(s, s, 1);
      if (this.waypointBeacon.children[1]) {
        this.waypointBeacon.children[1].position.y = 4.45 + Math.sin(elapsed * 3.5) * 0.45;
        this.waypointBeacon.children[1].rotation.y = elapsed * 1.9;
      }
    }
    if (this.trackGroup.visible) {
      this.trackGroup.children.forEach((child, idx) => {
        const pulse = 0.8 + Math.sin(elapsed * 6 - idx * 0.5) * 0.3;
        child.scale.setScalar(pulse);
      });
    }
    if (this.whistleRingTimer > 0) {
      this.whistleRingTimer = Math.max(0, this.whistleRingTimer - dt * 1.1);
      const s = 1 + (1 - this.whistleRingTimer) * 18;
      this.whistleRing.scale.set(s, s, 1);
      (this.whistleRing.material as THREE.MeshBasicMaterial).opacity = this.whistleRingTimer * 0.7;
      if (this.whistleRingTimer <= 0) this.whistleRing.visible = false;
    }

    const effRange = (this.isHidden ? 7 : 22) * stealthDetectMult;
    if (nearestEnemyDist < effRange) {
      const gain = (playerCrouching ? 5 : 24) * stealthDetectMult;
      this.stealthAwareness = Math.min(100, this.stealthAwareness + gain * dt);
    } else {
      this.stealthAwareness = Math.max(0, this.stealthAwareness - 18 * dt);
    }
  }
}
