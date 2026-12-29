import * as THREE from 'three';

export type CameraMode = 'third_far' | 'third_close' | 'first_person';

export class CameraController {
  public yaw = Math.PI; // looking north (-Z) by default
  public pitch = 0.08; // lower heroic RDR2 frontier framing showing mountains & clouds!
  public mode: CameraMode = 'third_far';
  public cinematicMode = false;
  private shakeIntensity = 0;
  private currentPos = new THREE.Vector3();
  private currentLook = new THREE.Vector3();
  private initialized = false;
  private cutsceneTime = 0;

  cycleMode(): CameraMode {
    if (this.mode === 'third_far') this.mode = 'third_close';
    else if (this.mode === 'third_close') this.mode = 'first_person';
    else this.mode = 'third_far';
    return this.mode;
  }

  addLook(dx: number, dy: number, sensitivity = 0.0024): void {
    this.yaw -= dx * sensitivity;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * sensitivity, -0.55, 1.05);
  }

  addShake(amount: number): void {
    this.shakeIntensity = Math.min(1.4, this.shakeIntensity + amount);
  }

  getForwardXZ(): THREE.Vector3 {
    return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
  }

  getRightXZ(): THREE.Vector3 {
    const f = this.getForwardXZ();
    return new THREE.Vector3(-f.z, 0, f.x).normalize();
  }

  update(
    camera: THREE.PerspectiveCamera,
    dt: number,
    targetPos: THREE.Vector3,
    isMounted: boolean,
    isAiming: boolean,
    isBinoculars: boolean,
    isTitle: boolean,
    getTerrainHeight: (x: number, z: number) => number,
    override?: {
      mode: 'none' | 'eagle' | 'sync_orbit';
      pos?: { x: number; y: number; z: number };
      yaw?: number;
      pitch?: number;
      orbitCenter?: { x: number; y: number; z: number };
    }
  ): void {
    if (override?.mode === 'eagle' && override.pos) {
      const sy = Math.sin(override.yaw ?? this.yaw);
      const cy = Math.cos(override.yaw ?? this.yaw);
      camera.position.set(override.pos.x + sy * 8.2, override.pos.y + 3.6, override.pos.z + cy * 8.2);
      camera.lookAt(override.pos.x - sy * 22, override.pos.y - 12, override.pos.z - cy * 22);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 60, dt * 6);
      camera.updateProjectionMatrix();
      return;
    }
    if (override?.mode === 'sync_orbit' && override.orbitCenter) {
      this.cutsceneTime += dt * 1.45;
      const r = 18;
      const oc = override.orbitCenter;
      camera.position.set(oc.x + Math.sin(this.cutsceneTime) * r, oc.y + 6.5, oc.z + Math.cos(this.cutsceneTime) * r);
      camera.lookAt(oc.x, oc.y - 1.5, oc.z);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 62, dt * 5);
      camera.updateProjectionMatrix();
      return;
    }
    if (isTitle) {
      this.cutsceneTime += dt * 0.22;
      const sway = Math.sin(this.cutsceneTime) * 4.5;
      const cx = targetPos.x + 3.2 + sway;
      const cz = targetPos.z + 11.5;
      const cy = Math.max(getTerrainHeight(cx, cz) + 2.4, targetPos.y + 3.6);
      camera.position.set(cx, cy, cz);
      camera.lookAt(targetPos.x, targetPos.y + 2.8, targetPos.z - 28);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 50, dt * 4);
      camera.updateProjectionMatrix();
      return;
    }

    if (this.cinematicMode) {
      // Sweeping low-angle RDR2 2.39:1 cinematic horseback/frontier tracking shot!
      this.cutsceneTime += dt * 0.28;
      const side = Math.sin(this.cutsceneTime) * 6.5;
      const dist = isMounted ? 8.5 : 6.4;
      const cx = targetPos.x + Math.sin(this.yaw) * dist + Math.cos(this.yaw) * side;
      const cz = targetPos.z + Math.cos(this.yaw) * dist - Math.sin(this.yaw) * side;
      const cy = Math.max(getTerrainHeight(cx, cz) + 1.45, targetPos.y + (isMounted ? 2.1 : 1.55));
      this.currentPos.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 4));
      this.currentLook.lerp(
        new THREE.Vector3(targetPos.x, targetPos.y + (isMounted ? 2.25 : 1.65), targetPos.z - Math.cos(this.yaw) * 14),
        Math.min(1, dt * 5)
      );
      camera.position.copy(this.currentPos);
      camera.lookAt(this.currentLook);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 48, dt * 4);
      camera.updateProjectionMatrix();
      return;
    }

    const targetFov = isBinoculars ? 22 : isAiming ? 44 : isMounted ? 64 : 58;
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 9));
    camera.updateProjectionMatrix();

    const eyeHeight = isMounted ? 2.68 : 1.68;
    const pivot = new THREE.Vector3(targetPos.x, targetPos.y + eyeHeight, targetPos.z);

    let dist = 0;
    let shoulderOffset = 0;
    if (this.mode === 'third_far') {
      dist = isAiming ? 3.4 : isMounted ? 7.4 : 5.4;
      shoulderOffset = isAiming ? 0.95 : 0.72;
    } else if (this.mode === 'third_close') {
      dist = isAiming ? 2.6 : 4.2;
      shoulderOffset = isAiming ? 0.85 : 0.65;
    } else {
      dist = 0;
      shoulderOffset = 0;
    }

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    const sinP = Math.sin(this.pitch);
    const cosP = Math.cos(this.pitch);

    const lookDir = new THREE.Vector3(-sinY * cosP, -sinP, -cosY * cosP).normalize();
    const rightVec = new THREE.Vector3(cosY, 0, -sinY).normalize();

    let desiredPos: THREE.Vector3;
    let desiredLook: THREE.Vector3;

    if (this.mode === 'first_person' || isBinoculars) {
      desiredPos = pivot.clone().addScaledVector(lookDir, 0.25);
      desiredLook = desiredPos.clone().addScaledVector(lookDir, 25);
    } else {
      desiredPos = pivot
        .clone()
        .addScaledVector(lookDir, -dist)
        .addScaledVector(rightVec, shoulderOffset);
      desiredPos.y += isMounted ? 0.8 : 0.4;
      const groundH = getTerrainHeight(desiredPos.x, desiredPos.z);
      if (desiredPos.y < groundH + 1.1) desiredPos.y = groundH + 1.1;
      desiredLook = pivot
        .clone()
        .addScaledVector(lookDir, 22)
        .addScaledVector(rightVec, shoulderOffset * 0.45);
    }

    if (!this.initialized) {
      this.currentPos.copy(desiredPos);
      this.currentLook.copy(desiredLook);
      this.initialized = true;
    } else {
      const alpha = Math.min(1, dt * 11);
      this.currentPos.lerp(desiredPos, alpha);
      this.currentLook.lerp(desiredLook, alpha);
    }

    // Apply recoil/explosion shake
    const sx = (Math.random() - 0.5) * this.shakeIntensity * 0.55;
    const sy = (Math.random() - 0.5) * this.shakeIntensity * 0.55;
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 3.8);

    camera.position.set(this.currentPos.x + sx, this.currentPos.y + sy, this.currentPos.z);
    camera.lookAt(this.currentLook);
  }
}
