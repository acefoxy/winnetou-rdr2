import * as THREE from 'three';
import { TextureFactory } from '../engine/TextureFactory';

export type WildlifeSpecies = 'bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang' | 'camel';

export interface WildlifeOptions {
  isBull?: boolean;
  herdCenter?: { x: number; z: number };
}

export class WildlifeEntity {
  public readonly id: string;
  public readonly species: WildlifeSpecies;
  public readonly name: string;
  public readonly isBull: boolean;
  public hp: number;
  public alive = true;
  public harvested = false;
  public stampeding = false;
  public readonly group = new THREE.Group();
  public readonly position = this.group.position;

  private legPivots: THREE.Group[] = [];
  private bodyGroup = new THREE.Group();
  private tailPivot: THREE.Group | null = null;
  private animTime = Math.random() * 10;
  private wanderAngle = Math.random() * Math.PI * 2;
  private attackCooldown = 1.5;
  private rearingTimer = 0;
  private hasReared = false;
  private stampedeDir = new THREE.Vector2(1, 0);
  private herdCenter: { x: number; z: number } | null;

  constructor(
    id: string,
    species: WildlifeSpecies,
    x: number,
    z: number,
    opts: WildlifeOptions = {}
  ) {
    this.id = id;
    this.species = species;
    this.isBull = Boolean(opts.isBull);
    this.herdCenter = opts.herdCenter ?? null;

    const names: Record<WildlifeSpecies, string> = {
      bison: this.isBull ? 'Grote Bizonstier' : 'Prairiebizon',
      grizzly: 'Grizzlybeer',
      deer: 'Wapiti-hert',
      wolf: 'Prairiewolf',
      mustang: 'Wilde Mustang',
      camel: 'Sahara-kameel',
    };
    this.name = names[species];
    this.hp =
      species === 'grizzly'
        ? 185
        : species === 'bison'
          ? this.isBull
            ? 150
            : 115
          : species === 'wolf'
            ? 55
            : 65;

    this.group.add(this.bodyGroup);
    this.buildSculptedMesh();

    // Grounded contact shadow decal
    const shSize = species === 'bison' ? 3.2 : species === 'grizzly' ? 2.6 : 1.7;
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(shSize, shSize * 1.4),
      new THREE.MeshBasicMaterial({
        map: TextureFactory.getContactShadowTexture(),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    shadow.rotation.x = -Math.PI * 0.5;
    shadow.position.y = 0.04;
    this.group.add(shadow);

    this.position.set(x, 0, z);
  }

  private buildSculptedMesh(): void {
    const s = this.species === 'bison' ? (this.isBull ? 1.24 : 1.06) : this.species === 'grizzly' ? 1.18 : this.species === 'wolf' ? 0.68 : 1.0;

    if (this.species === 'bison') {
      // Anatomically sculpted American Plains Bison (NO Minecraft cubes!)
      const shaggyMat = new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.96, metalness: 0.0 });
      const coatMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.92, metalness: 0.0 });
      const hornMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.52, metalness: 0.05 });
      const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.72 });

      // Slimmer dark-umber hindquarters
      const rump = new THREE.Mesh(new THREE.CapsuleGeometry(0.54 * s, 0.78 * s, 8, 14), coatMat);
      rump.rotation.x = Math.PI * 0.5;
      rump.scale.set(0.96, 1.0, 1.02);
      rump.position.set(0, 1.26 * s, -0.45 * s);
      rump.castShadow = true;

      // Massive shaggy barrel chest & towering shoulder hump
      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.76 * s, 16, 12), shaggyMat);
      chest.scale.set(0.92, 1.08, 1.16);
      chest.position.set(0, 1.38 * s, 0.42 * s);
      chest.castShadow = true;

      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.58 * s, 14, 12), shaggyMat);
      hump.scale.set(0.84, 1.12, 1.22);
      hump.position.set(0, 1.84 * s, 0.42 * s);
      hump.castShadow = true;

      // Low massive shaggy head + chin beard + nostrils
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 14, 12), shaggyMat);
      head.scale.set(0.88, 1.06, 1.18);
      head.position.set(0, 1.18 * s, 1.26 * s);
      head.castShadow = true;

      const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.18 * s, 0.24 * s, 6, 10), hoofMat);
      snout.rotation.x = Math.PI * 0.5 + 0.3;
      snout.position.set(0, 1.0 * s, 1.62 * s);

      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.18 * s, 0.46 * s, 8), shaggyMat);
      beard.rotation.x = Math.PI + 0.15;
      beard.position.set(0, 0.72 * s, 1.3 * s);

      // Curved ivory bison horns
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(
          new THREE.TorusGeometry(0.22 * s, (this.isBull ? 0.052 : 0.04) * s, 6, 12, Math.PI * 0.85),
          hornMat
        );
        horn.position.set(side * 0.28 * s, 1.48 * s, 1.16 * s);
        horn.rotation.set(0.4, side * 0.65, side * -0.55);
        this.bodyGroup.add(horn);
      }

      // 4 articulated tapered legs + hooves
      const legCoords: [number, number, boolean][] = [
        [-0.36 * s, 0.55 * s, true],
        [0.36 * s, 0.55 * s, true],
        [-0.32 * s, -0.68 * s, false],
        [0.32 * s, -0.68 * s, false],
      ];
      for (const [lx, lz, isFront] of legCoords) {
        const pivot = new THREE.Group();
        pivot.position.set(lx, 0.92 * s, lz);
        const upper = new THREE.Mesh(
          new THREE.CylinderGeometry((isFront ? 0.17 : 0.14) * s, 0.085 * s, 0.88 * s, 10),
          isFront ? shaggyMat : coatMat
        );
        upper.position.y = -0.44 * s;
        upper.castShadow = true;
        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * s, 0.1 * s, 0.12 * s, 8), hoofMat);
        hoof.position.y = -0.88 * s;
        pivot.add(upper, hoof);
        this.legPivots.push(pivot);
        this.bodyGroup.add(pivot);
      }

      // Tufted tail
      this.tailPivot = new THREE.Group();
      this.tailPivot.position.set(0, 1.38 * s, -1.04 * s);
      const tailStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.025 * s, 0.56 * s, 6), coatMat);
      tailStem.position.y = -0.28 * s;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.09 * s, 8, 8), shaggyMat);
      tuft.scale.set(0.7, 1.4, 0.7);
      tuft.position.y = -0.58 * s;
      this.tailPivot.add(tailStem, tuft);
      this.tailPivot.rotation.x = 0.25;

      this.bodyGroup.add(rump, chest, hump, head, snout, beard, this.tailPivot);
      return;
    }

    if (this.species === 'grizzly') {
      const furMat = new THREE.MeshStandardMaterial({ color: 0x4c321f, roughness: 0.95 });
      const muzzleMat = new THREE.MeshStandardMaterial({ color: 0x7a5739, roughness: 0.88 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.56 * s, 1.05 * s, 8, 14), furMat);
      body.rotation.x = Math.PI * 0.5;
      body.position.set(0, 1.04 * s, 0);
      body.castShadow = true;
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.46 * s, 12, 10), furMat);
      hump.position.set(0, 1.36 * s, 0.48 * s);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 12, 10), furMat);
      head.position.set(0, 1.24 * s, 1.0 * s);
      const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.14 * s, 0.22 * s, 6, 8), muzzleMat);
      snout.rotation.x = Math.PI * 0.5;
      snout.position.set(0, 1.18 * s, 1.28 * s);
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08 * s, 8, 8), furMat);
        ear.position.set(side * 0.22 * s, 1.48 * s, 0.9 * s);
        this.bodyGroup.add(ear);
      }
      for (const [lx, lz] of [[-0.36 * s, 0.52 * s], [0.36 * s, 0.52 * s], [-0.36 * s, -0.58 * s], [0.36 * s, -0.58 * s]]) {
        const pivot = new THREE.Group();
        pivot.position.set(lx, 0.82 * s, lz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.13 * s, 0.8 * s, 10), furMat);
        leg.position.y = -0.4 * s;
        leg.castShadow = true;
        pivot.add(leg);
        this.legPivots.push(pivot);
        this.bodyGroup.add(pivot);
      }
      this.bodyGroup.add(body, hump, head, snout);
      return;
    }

    // Sculpted deer, wolf, mustang & camel silhouettes
    const color =
      this.species === 'deer'
        ? 0x8f6239
        : this.species === 'wolf'
          ? 0x676b6e
          : this.species === 'camel'
            ? 0xbda06d
            : 0x68452a;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36 * s, 0.96 * s, 8, 12), mat);
    body.rotation.x = Math.PI * 0.5;
    body.position.set(0, 1.05 * s, 0);
    body.castShadow = true;
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.16 * s, 0.52 * s, 6, 10), mat);
    neck.position.set(0, 1.38 * s, 0.62 * s);
    neck.rotation.x = 0.45;
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.13 * s, 0.28 * s, 6, 10), mat);
    head.position.set(0, 1.62 * s, 0.86 * s);
    head.rotation.x = Math.PI * 0.5 + 0.18;

    if (this.species === 'camel') {
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mat);
      hump.scale.set(0.85, 1.1, 1.25);
      hump.position.set(0, 1.56, -0.04);
      this.bodyGroup.add(hump);
    } else if (this.species === 'deer') {
      const antlerMat = new THREE.MeshStandardMaterial({ color: 0xc2b294, roughness: 0.72 });
      for (const side of [-1, 1]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.58, 5), antlerMat);
        ant.position.set(side * 0.18, 1.9, 0.78);
        ant.rotation.set(-0.25, 0, side * -0.42);
        this.bodyGroup.add(ant);
      }
    }

    for (const [lx, lz] of [[-0.24 * s, 0.48 * s], [0.24 * s, 0.48 * s], [-0.24 * s, -0.48 * s], [0.24 * s, -0.48 * s]]) {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 0.84 * s, lz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.055 * s, 0.84 * s, 8), mat);
      leg.position.y = -0.42 * s;
      leg.castShadow = true;
      pivot.add(leg);
      this.legPivots.push(pivot);
      this.bodyGroup.add(pivot);
    }
    this.bodyGroup.add(body, neck, head);
  }

  triggerStampede(dirX: number, dirZ: number): void {
    if (!this.alive) return;
    this.stampeding = true;
    const len = Math.max(0.01, Math.hypot(dirX, dirZ));
    this.stampedeDir.set(dirX / len, dirZ / len);
  }

  takeDamage(amount: number, weakSpot = false): boolean {
    if (!this.alive) return false;
    const dmg = weakSpot ? Math.round(amount * 2.2) : amount;
    this.hp -= dmg;
    if (this.hp <= 0) {
      this.alive = false;
      this.stampeding = false;
      this.bodyGroup.rotation.z = Math.PI * 0.5;
      this.bodyGroup.position.y = 0.42;
      return true;
    }
    return false;
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    getTerrainHeight: (x: number, z: number) => number,
    onAttackPlayer?: (damage: number) => void,
    isCrouching = false
  ): void {
    this.animTime += dt;
    this.position.y = getTerrainHeight(this.position.x, this.position.z);
    if (!this.alive) return;

    const dx = playerPos.x - this.position.x;
    const dz = playerPos.z - this.position.z;
    const dist = Math.hypot(dx, dz);
    let moveSpeed = 0;

    if (this.species === 'grizzly' || this.species === 'wolf') {
      if (dist < 26) {
        const h = Math.atan2(dx, dz);
        this.group.rotation.y = h;
        if (this.species === 'grizzly' && !this.hasReared && dist < 18) {
          this.hasReared = true;
          this.rearingTimer = 1.1;
        }
        if (this.rearingTimer > 0) {
          this.rearingTimer -= dt;
          this.bodyGroup.rotation.x = -0.68 * Math.sin(Math.min(1, this.rearingTimer) * Math.PI * 0.5);
        } else {
          this.bodyGroup.rotation.x = 0;
          if (dist > 2.6) {
            moveSpeed = this.species === 'grizzly' ? 7.2 : 8.5;
            this.position.x += Math.sin(h) * moveSpeed * dt;
            this.position.z += Math.cos(h) * moveSpeed * dt;
          } else {
            this.attackCooldown -= dt;
            if (this.attackCooldown <= 0) {
              this.attackCooldown = 1.4;
              onAttackPlayer?.(this.species === 'grizzly' ? 18 : 9);
            }
          }
        }
      } else {
        this.bodyGroup.rotation.x = 0;
      }
    } else if (this.species === 'bison' && this.stampeding) {
      moveSpeed = 12.2;
      const h = Math.atan2(this.stampedeDir.x, this.stampedeDir.y);
      this.group.rotation.y = h;
      this.position.x += this.stampedeDir.x * moveSpeed * dt;
      this.position.z += this.stampedeDir.y * moveSpeed * dt;
      if (dist > 140) this.stampeding = false;
    } else if (dist < (isCrouching ? 14 : 26) && this.species !== 'bison') {
      moveSpeed = 8.6;
      const h = Math.atan2(-dx, -dz);
      this.group.rotation.y = h;
      this.position.x += Math.sin(h) * moveSpeed * dt;
      this.position.z += Math.cos(h) * moveSpeed * dt;
    } else if (dist < (isCrouching ? 14 : 26) && this.species === 'bison') {
      this.triggerStampede(-dx, -dz);
    } else {
      // Calm grazing wander (gentle tether around herdCenter if set)
      if (Math.sin(this.animTime * 0.55) > 0.94) {
        if (this.herdCenter && Math.hypot(this.position.x - this.herdCenter.x, this.position.z - this.herdCenter.z) > 22) {
          this.wanderAngle = Math.atan2(this.herdCenter.x - this.position.x, this.herdCenter.z - this.position.z);
        } else {
          this.wanderAngle += (Math.random() - 0.5) * 1.2;
        }
      }
      moveSpeed = 1.4;
      this.group.rotation.y = this.wanderAngle;
      this.position.x += Math.sin(this.wanderAngle) * moveSpeed * dt;
      this.position.z += Math.cos(this.wanderAngle) * moveSpeed * dt;
    }

    // Animate 4 legs & tail
    if (this.legPivots.length === 4) {
      const freq = moveSpeed > 8 ? 12 : moveSpeed > 3 ? 8 : 3.5;
      const amp = moveSpeed > 8 ? 0.62 : moveSpeed > 0.5 ? 0.34 : 0;
      const p = Math.sin(this.animTime * freq) * amp;
      this.legPivots[0].rotation.x = p;
      this.legPivots[1].rotation.x = -p;
      this.legPivots[2].rotation.x = -p;
      this.legPivots[3].rotation.x = p;
    }
    if (this.tailPivot) {
      this.tailPivot.rotation.z = Math.sin(this.animTime * 4.2) * 0.25;
    }
  }
}
