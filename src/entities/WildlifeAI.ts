import * as THREE from 'three';

export type WildlifeSpecies = 'bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang' | 'camel';

export class WildlifeEntity {
  public readonly id: string;
  public readonly species: WildlifeSpecies;
  public readonly name: string;
  public hp: number;
  public alive = true;
  public harvested = false;
  public readonly group = new THREE.Group();
  public readonly position = this.group.position;
  private animTime = Math.random() * 10;
  private wanderAngle = Math.random() * Math.PI * 2;
  private attackCooldown = 1.5;

  constructor(id: string, species: WildlifeSpecies, x: number, z: number) {
    this.id = id;
    this.species = species;
    const names: Record<WildlifeSpecies, string> = {
      bison: 'Bizon',
      grizzly: 'Grizzlybeer',
      deer: 'Hert',
      wolf: 'Prairiewolf',
      mustang: 'Wilde Mustang',
      camel: 'Sahara-kameel',
    };
    this.name = names[species];
    this.hp = species === 'grizzly' ? 160 : species === 'bison' ? 110 : 50;

    const color =
      species === 'bison'
        ? 0x452d1f
        : species === 'grizzly'
          ? 0x5c3e26
          : species === 'deer'
            ? 0x9c6d42
            : species === 'wolf'
              ? 0x737678
              : species === 'camel'
                ? 0xc9a672
                : 0x6b472d;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });

    const scale = species === 'bison' ? 1.35 : species === 'grizzly' ? 1.25 : species === 'wolf' ? 0.65 : 1.0;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1 * scale, 0.95 * scale, 2.0 * scale), mat);
    body.position.y = 1.05 * scale;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.65 * scale, 0.65 * scale, 0.72 * scale), mat);
    head.position.set(0, 1.25 * scale, 1.2 * scale);
    this.group.add(body, head);

    if (species === 'camel') {
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), mat);
      hump.position.set(0, 1.78, 0);
      this.group.add(hump);
    }

    const legGeo = new THREE.BoxGeometry(0.22 * scale, 0.8 * scale, 0.22 * scale);
    for (const [lx, lz] of [
      [-0.38 * scale, 0.7 * scale],
      [0.38 * scale, 0.7 * scale],
      [-0.38 * scale, -0.7 * scale],
      [0.38 * scale, -0.7 * scale],
    ]) {
      const leg = new THREE.Mesh(legGeo, mat);
      leg.position.set(lx, 0.4 * scale, lz);
      this.group.add(leg);
    }

    this.position.set(x, 0, z);
  }

  takeDamage(amount: number): boolean {
    if (!this.alive) return false;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.alive = false;
      this.group.rotation.z = Math.PI * 0.5;
      return true;
    }
    return false;
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    getTerrainHeight: (x: number, z: number) => number,
    onAttackPlayer?: (damage: number) => void
  ): void {
    this.animTime += dt;
    this.position.y = getTerrainHeight(this.position.x, this.position.z);
    if (!this.alive) return;

    const dx = playerPos.x - this.position.x;
    const dz = playerPos.z - this.position.z;
    const dist = Math.hypot(dx, dz);

    if ((this.species === 'grizzly' || this.species === 'wolf') && dist < 24) {
      const h = Math.atan2(dx, dz);
      this.group.rotation.y = h;
      if (dist > 2.4) {
        const spd = this.species === 'grizzly' ? 6.8 : 8.2;
        this.position.x += Math.sin(h) * spd * dt;
        this.position.z += Math.cos(h) * spd * dt;
      } else {
        this.attackCooldown -= dt;
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.4;
          onAttackPlayer?.(this.species === 'grizzly' ? 16 : 9);
        }
      }
    } else if (dist < 16 && this.species !== 'grizzly') {
      // Flee from player
      const h = Math.atan2(-dx, -dz);
      this.group.rotation.y = h;
      this.position.x += Math.sin(h) * 8.5 * dt;
      this.position.z += Math.cos(h) * 8.5 * dt;
    } else {
      if (Math.sin(this.animTime * 0.5) > 0.95) {
        this.wanderAngle += (Math.random() - 0.5) * 1.2;
      }
      this.group.rotation.y = this.wanderAngle;
      this.position.x += Math.sin(this.wanderAngle) * 1.6 * dt;
      this.position.z += Math.cos(this.wanderAngle) * 1.6 * dt;
    }
  }
}
