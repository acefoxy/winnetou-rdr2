import * as THREE from 'three';

export interface SurveyPoint {
  x: number;
  z: number;
  label: string;
}

export interface SurveyTransitState {
  active: boolean;
  pointIndex: number;
  totalPoints: number;
  label: string;
  targetYaw: number;
  sightYawOffset: number;
  sightPitchOffset: number;
  alignmentError: number; // 0 = perfectly aligned, 1 = far off
  aligned: boolean;
  bearingDeg: number;
  distanceYd: number;
  elevationFt: number;
}

/**
 * Interactive 1860s Atlantic & Pacific Railroad surveying (landmeten) system:
 * 3D red/white ranging poles (jalonstokken), tripod stakes, taut survey cords,
 * and a playable brass Theodolite alignment sight.
 */
export class SurveySystem {
  public readonly group = new THREE.Group();
  public points: SurveyPoint[] = [];
  public completedCount = 0;
  public activeTransit = false;
  public sightYawOffset = 0;
  public sightPitchOffset = 0;
  public alignmentError = 1;
  public targetYaw = 0;
  public measuredDistanceYd = 0;
  public measuredElevationFt = 0;

  private poleMeshes: THREE.Object3D[] = [];
  private cordLines: THREE.Line[] = [];
  private getHeightFn: (x: number, z: number) => number = () => 0;

  constructor(scene?: THREE.Scene) {
    if (scene) scene.add(this.group);
  }

  hasActiveSurvey(): boolean {
    return this.points.length > 0 && this.completedCount < this.points.length;
  }

  getActivePoint(): SurveyPoint | undefined {
    return this.points[this.completedCount];
  }

  isComplete(): boolean {
    return this.points.length > 0 && this.completedCount >= this.points.length;
  }

  clear(): void {
    while (this.group.children.length > 0) this.group.remove(this.group.children[0]);
    this.points = [];
    this.poleMeshes = [];
    this.cordLines = [];
    this.completedCount = 0;
    this.activeTransit = false;
    this.sightYawOffset = 0;
    this.sightPitchOffset = 0;
    this.alignmentError = 1;
  }

  setup(points: SurveyPoint[], getTerrainHeight: (x: number, z: number) => number): void {
    this.clear();
    this.points = [...points];
    this.getHeightFn = getTerrainHeight;
    this.buildProps();
  }

  private buildProps(): void {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.65 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb92b27, roughness: 0.65 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.88 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a853, metalness: 0.85, roughness: 0.25 });

    for (let i = 0; i < this.points.length; i++) {
      const p = this.points[i];
      const y = this.getHeightFn(p.x, p.z);
      const pg = new THREE.Group();
      pg.position.set(p.x, y, p.z);

      // Red-and-white striped ranging pole (jalonstok)
      for (let s = 0; s < 6; s++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.55, 8),
          s % 2 === 0 ? redMat : whiteMat
        );
        seg.position.y = 0.275 + s * 0.55;
        seg.castShadow = true;
        pg.add(seg);
      }

      // Little red surveying pennant fluttering at top
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.025), redMat);
      flag.position.set(0.28, 3.12, 0);
      pg.add(flag);

      // Small staked wooden marker at base
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.62, 6), woodMat);
      stake.position.set(0.25, 0.28, 0.22);
      pg.add(stake);

      // Brass ring highlight at ground
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 6, 20), brassMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 0.08;
      ring.name = 'survey_ring';
      pg.add(ring);

      this.poleMeshes.push(pg);
      this.group.add(pg);
    }
  }

  private addStakedTripod(x: number, z: number): void {
    const y = this.getHeightFn(x, z);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.85 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a853, metalness: 0.88, roughness: 0.25 });
    const g = new THREE.Group();
    g.position.set(x, y, z);

    // 3 splayed wooden tripod legs
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 1.48, 6), woodMat);
      leg.position.set(Math.cos(ang) * 0.34, 0.68, Math.sin(ang) * 0.34);
      leg.rotation.set(Math.sin(ang) * 0.35, 0, -Math.cos(ang) * 0.35);
      leg.castShadow = true;
      g.add(leg);
    }
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), brassMat);
    head.position.y = 1.38;
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 10), brassMat);
    scope.rotation.x = Math.PI * 0.5;
    scope.position.y = 1.48;
    g.add(head, scope);
    this.group.add(g);
  }

  private addSurveyCord(a: SurveyPoint, b: SurveyPoint): void {
    const ya = this.getHeightFn(a.x, a.z) + 0.45;
    const yb = this.getHeightFn(b.x, b.z) + 0.45;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(a.x, ya, a.z),
      new THREE.Vector3(b.x, yb, b.z),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: 0xf6f0de });
    const line = new THREE.Line(geo, mat);
    this.cordLines.push(line);
    this.group.add(line);
  }

  findNearbyPoint(playerX: number, playerZ: number, radius = 10): SurveyPoint | null {
    const p = this.getActivePoint();
    if (!p) return null;
    return Math.hypot(playerX - p.x, playerZ - p.z) <= radius ? p : null;
  }

  enterTransit(playerX: number, playerZ: number): boolean {
    const cur = this.getActivePoint();
    if (!cur) return false;
    const next = this.points[this.completedCount + 1] ?? this.points[0];
    const dx = next.x - cur.x;
    const dz = next.z - cur.z;
    const distM = Math.max(1, Math.hypot(dx, dz));
    const curY = this.getHeightFn(cur.x, cur.z);
    const nextY = this.getHeightFn(next.x, next.z);

    this.activeTransit = true;
    this.targetYaw = Math.atan2(dx, dz);
    this.measuredDistanceYd = Math.round(distM * 1.0936);
    this.measuredElevationFt = Math.round((nextY - curY) * 3.281);

    // Start slightly offset so the player actively lines up the brass transit reticle!
    const seed = ((this.completedCount * 7 + 3) % 5) - 2 || 1.5;
    this.sightYawOffset = (seed >= 0 ? 1 : -1) * 0.24;
    this.sightPitchOffset = (this.completedCount % 2 === 0 ? 1 : -1) * 0.14;
    this.alignmentError = this.computeError();
    void playerX;
    void playerZ;
    return true;
  }

  exitTransit(): void {
    this.activeTransit = false;
  }

  adjustSight(deltaYaw: number, deltaPitch: number): void {
    if (!this.activeTransit) return;
    this.sightYawOffset = THREE.MathUtils.clamp(this.sightYawOffset + deltaYaw, -0.65, 0.65);
    this.sightPitchOffset = THREE.MathUtils.clamp(this.sightPitchOffset + deltaPitch, -0.45, 0.45);
    this.alignmentError = this.computeError();
  }

  private computeError(): number {
    return THREE.MathUtils.clamp(Math.hypot(this.sightYawOffset * 1.6, this.sightPitchOffset * 2.0), 0, 1);
  }

  isAligned(): boolean {
    return this.activeTransit && this.alignmentError <= 0.18;
  }

  confirmStake(): { ok: boolean; label?: string; completedAll: boolean } {
    if (!this.activeTransit || !this.isAligned()) {
      return { ok: false, completedAll: false };
    }
    const cur = this.points[this.completedCount];
    if (!cur) return { ok: false, completedAll: false };

    this.addStakedTripod(cur.x, cur.z);
    if (this.completedCount > 0) {
      this.addSurveyCord(this.points[this.completedCount - 1], cur);
    }
    const pole = this.poleMeshes[this.completedCount];
    if (pole) {
      const ring = pole.getObjectByName('survey_ring');
      if (ring) ring.visible = false;
    }

    this.completedCount++;
    this.activeTransit = false;
    this.sightYawOffset = 0;
    this.sightPitchOffset = 0;
    this.alignmentError = 1;

    return {
      ok: true,
      label: cur.label,
      completedAll: this.completedCount >= this.points.length,
    };
  }

  getTransitState(): SurveyTransitState | null {
    if (!this.activeTransit) return null;
    const cur = this.getActivePoint();
    if (!cur) return null;
    const bearingDeg = ((Math.round(((this.targetYaw + this.sightYawOffset) * 180) / Math.PI) % 360) + 360) % 360;
    return {
      active: true,
      pointIndex: this.completedCount + 1,
      totalPoints: this.points.length,
      label: cur.label,
      targetYaw: this.targetYaw,
      sightYawOffset: this.sightYawOffset,
      sightPitchOffset: this.sightPitchOffset,
      alignmentError: this.alignmentError,
      aligned: this.isAligned(),
      bearingDeg,
      distanceYd: this.measuredDistanceYd,
      elevationFt: this.measuredElevationFt,
    };
  }
}
