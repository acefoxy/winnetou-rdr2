export class EagleScoutSystem {
  public active = false;
  public x = 0;
  public y = 34;
  public z = 0;
  public yaw = 0;
  public pitch = 0.52;
  public taggedIds = new Set<string>();

  toggle(playerPos: { x: number; y: number; z: number }, playerYaw: number): boolean {
    this.active = !this.active;
    if (this.active) {
      this.x = playerPos.x;
      this.y = playerPos.y + 32;
      this.z = playerPos.z;
      this.yaw = playerYaw;
      this.pitch = 0.52;
    }
    return this.active;
  }

  update(
    dt: number,
    moveForward: number,
    moveRight: number,
    moveUp: number,
    minGroundY: number,
    taggableTargets: { id: string; x: number; y: number; z: number }[]
  ): string[] {
    if (!this.active) return [];

    const speed = 42;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw);
    const rz = -Math.sin(this.yaw);

    this.x += (fx * moveForward + rx * moveRight) * speed * dt;
    this.z += (fz * moveForward + rz * moveRight) * speed * dt;
    this.y = Math.max(minGroundY + 12, Math.min(minGroundY + 85, this.y + moveUp * 26 * dt));

    const newlyTagged: string[] = [];
    for (const t of taggableTargets) {
      if (this.taggedIds.has(t.id)) continue;
      const dist = Math.hypot(t.x - this.x, t.z - this.z);
      if (dist <= 65) {
        this.taggedIds.add(t.id);
        newlyTagged.push(t.id);
      }
    }
    return newlyTagged;
  }

  isTagged(id: string): boolean {
    return this.taggedIds.has(id);
  }
}
