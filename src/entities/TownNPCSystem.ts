import * as THREE from 'three';
import { gameLogger } from '../engine/GameLogger';
import type { CharacterAppearance, RegionId, SolidCollider } from '../types';
import { resolveHorizontalCollision } from '../world/Collision';
import { animateCharacter, buildCharacterMesh, type RiggedCharacter } from './CharacterMeshBuilder';

export interface TownNPCActor {
  id: string;
  name: string;
  role: string;
  homeX: number;
  homeZ: number;
  waypoints: { x: number; z: number }[];
  wpIndex: number;
  pauseTimer: number;
  panicTimer: number;
  panicDirX: number;
  panicDirZ: number;
  greetings: string[];
  rig?: RiggedCharacter;
  group?: THREE.Group;
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
}

interface NPCSpec {
  name: string;
  role: string;
  x: number;
  z: number;
  waypoints?: { x: number; z: number }[];
  appearance: CharacterAppearance;
  greetings: string[];
}

const CITIZEN_OUTFITS: CharacterAppearance[] = [
  { skinColor: '#e2b896', coatColor: '#4f4338', pantsColor: '#2d2823', accentColor: '#8d6e4c', hairColor: '#423022', hatStyle: 'wide_brim', hatColor: '#3a2d22', heightScale: 1.0 },
  { skinColor: '#e5bea0', coatColor: '#6d352e', pantsColor: '#3e2d25', accentColor: '#d9ccb2', hairColor: '#5c3c24', hatStyle: 'none', hatColor: '#3b2c20', female: true, heightScale: 0.94 },
  { skinColor: '#d9ad8c', coatColor: '#4d5c45', pantsColor: '#342c24', accentColor: '#a84132', hairColor: '#2e2218', hatStyle: 'wide_brim', hatColor: '#4d3b2c', beard: true, heightScale: 1.03 },
  { skinColor: '#e3b999', coatColor: '#2e4a5e', pantsColor: '#25282e', accentColor: '#d4a853', hairColor: '#4e3927', hatStyle: 'bowler', hatColor: '#262321', heightScale: 0.99 },
  { skinColor: '#e4be9e', coatColor: '#44586a', pantsColor: '#36322d', accentColor: '#ece0c4', hairColor: '#3a2a1e', hatStyle: 'none', hatColor: '#3b2c20', female: true, heightScale: 0.93 },
  { skinColor: '#d8aa86', coatColor: '#7c5534', pantsColor: '#3a2e22', accentColor: '#b83c32', hairColor: '#5a3f28', hatStyle: 'wide_brim', hatColor: '#5c4128', heightScale: 1.02 },
];

const APACHE_OUTFITS: CharacterAppearance[] = [
  { skinColor: '#c78c62', coatColor: '#b08657', pantsColor: '#7c5936', accentColor: '#3c8596', hairColor: '#1b1410', hatStyle: 'apache_headband', hatColor: '#b03025', featherCount: 2, heightScale: 1.01 },
  { skinColor: '#ca8f66', coatColor: '#c2a67a', pantsColor: '#85613d', accentColor: '#9c2e24', hairColor: '#1a120e', hatStyle: 'none', hatColor: '#1a120e', female: true, heightScale: 0.92 },
  { skinColor: '#bf845a', coatColor: '#966c42', pantsColor: '#66492d', accentColor: '#d4a853', hairColor: '#18120e', hatStyle: 'feather', hatColor: '#8c2d22', featherCount: 2, heightScale: 1.04 },
];

const KIOWA_OUTFITS: CharacterAppearance[] = [
  { skinColor: '#c2835a', coatColor: '#8a5836', pantsColor: '#5d3d25', accentColor: '#c94a38', hairColor: '#19130f', hatStyle: 'mohawk_feathers', hatColor: '#a82d20', warPaint: 'kiowa', heightScale: 1.02 },
  { skinColor: '#c88c63', coatColor: '#a3754d', pantsColor: '#6c492d', accentColor: '#d4a853', hairColor: '#1b1510', hatStyle: 'feather', hatColor: '#b03828', featherCount: 1, heightScale: 0.98 },
];

const SOLDIER_OUTFIT: CharacterAppearance = {
  skinColor: '#dfb493',
  coatColor: '#2d3f5a',
  pantsColor: '#3b4e68',
  accentColor: '#d4a853',
  hairColor: '#423022',
  hatStyle: 'wide_brim',
  hatColor: '#222e42',
  beard: true,
  weapon: 'colt_revolver',
  heightScale: 1.01,
};

function buildSpecsForRegion(regionId: RegionId): NPCSpec[] {
  const specs: NPCSpec[] = [];

  if (regionId === 'prairie') {
    // ST. LOUIS (-120, 350): 24 living AC-style NPCs!
    const sx = -120;
    const sz = 350;
    specs.push(
      {
        name: 'Handelaar',
        role: 'Handelspost',
        x: sx - 8.2,
        z: sz + 11.5,
        appearance: { ...CITIZEN_OUTFITS[0], apron: true, beard: true },
        greetings: ['Beste uitrusting van heel Missouri, meneer!', 'Vergeet je veldfles en Colt niet voor de prairie!'],
      },
      {
        name: 'Smidsknecht',
        role: 'Mr. Henry Smederij',
        x: sx - 8.0,
        z: sz - 5.2,
        appearance: { ...CITIZEN_OUTFITS[2], apron: true },
        greetings: ['Mr. Henry smeedt weer aan een meesterwerk.', 'Zo’n zware Berendoder zie je nergens anders!'],
      },
      {
        name: 'Sheriff',
        role: 'Ordebewaarder',
        x: sx + 8.0,
        z: sz - 25.5,
        appearance: { skinColor: '#dfb08c', coatColor: '#3a342e', pantsColor: '#282420', accentColor: '#d4a853', hairColor: '#5c4632', hatStyle: 'wide_brim', hatColor: '#2b241e', beard: true, weapon: 'colt_revolver' },
        greetings: ['Houd het kruit droog en de rust bewaard in St. Louis.', 'Een nieuwe landmeter? Pas op voor de Kiowa’s.'],
      },
      {
        name: 'Waard',
        role: 'Missouri Saloon',
        x: sx + 8.0,
        z: sz - 7.5,
        appearance: { ...CITIZEN_OUTFITS[3], apron: true, hatStyle: 'none' },
        greetings: ['Binnen is het koel en staat de koffie klaar!', 'Rattler was hier gisteravond weer lastig...'],
      },
      {
        name: 'Bankier',
        role: 'Bank van St. Louis',
        x: sx + 8.2,
        z: sz + 12.2,
        appearance: { ...CITIZEN_OUTFITS[3] },
        greetings: ['Goedendag, meneer. Spoorweg-aandelen doen het prima!'],
      },
      {
        name: 'Predikant',
        role: 'St. Louis Kerk',
        x: sx + 28.0,
        z: sz + 6.0,
        appearance: { skinColor: '#e5bea0', coatColor: '#222224', pantsColor: '#1a1a1c', accentColor: '#f0ece0', hairColor: '#7a7268', hatStyle: 'bowler', hatColor: '#1a1a1c' },
        greetings: ['Vrede op uw reis door het grote Westen.'],
      },
      {
        name: 'Stalknecht',
        role: 'Stallen & Koetshuis',
        x: sx - 28.0,
        z: sz - 5.5,
        appearance: { ...CITIZEN_OUTFITS[5] },
        greetings: ['Goede mustangs daarbuiten bij de kraal!'],
      },
      {
        name: 'Apotheker',
        role: 'Apotheek',
        x: sx + 8.2,
        z: sz + 29.5,
        appearance: { ...CITIZEN_OUTFITS[3], glasses: true, coatColor: '#5c584c' },
        greetings: ['Neem verband en tonic mee — de prairie kent geen genade.'],
      }
    );

    // 16 strolling townspeople & cowboys along St. Louis Main Street & side avenues
    const walkRoutes: { x: number; z: number }[][] = [
      [{ x: sx - 4, z: sz + 34 }, { x: sx - 4, z: sz - 24 }],
      [{ x: sx + 4, z: sz - 22 }, { x: sx + 4, z: sz + 32 }],
      [{ x: sx - 6, z: sz + 18 }, { x: sx + 6, z: sz + 18 }, { x: sx + 6, z: sz - 2 }, { x: sx - 6, z: sz - 2 }],
      [{ x: sx - 26, z: sz + 22 }, { x: sx + 26, z: sz + 22 }],
      [{ x: sx - 26, z: sz - 16 }, { x: sx + 26, z: sz - 16 }],
      [{ x: sx - 2, z: sz + 28 }, { x: sx - 2, z: sz + 6 }],
      [{ x: sx + 2, z: sz + 4 }, { x: sx + 2, z: sz + 26 }],
      [{ x: sx - 24, z: sz - 30 }, { x: sx - 24, z: sz + 10 }],
    ];
    for (let i = 0; i < 16; i++) {
      const route = walkRoutes[i % walkRoutes.length];
      const startWp = route[i % route.length];
      const jitterX = (i % 3 - 1) * 1.4;
      const jitterZ = ((i >> 1) % 3 - 1) * 1.8;
      const outfit = CITIZEN_OUTFITS[i % CITIZEN_OUTFITS.length];
      specs.push({
        name: outfit.female ? 'Stadsbewoonster' : i % 3 === 0 ? 'Cowboy' : 'Stadsbewoner',
        role: 'Burger van St. Louis',
        x: startWp.x + jitterX,
        z: startWp.z + jitterZ,
        waypoints: route,
        appearance: outfit,
        greetings: [
          'Goedendag, vreemdeling!',
          'Wat een mooie dag in St. Louis.',
          'Gaat u echt op weg naar de Rocky Mountains?',
          'Let goed op uw paard bij zonsondergang.',
        ],
      });
    }

    // Spoorwegkamp (110, 40): 10 workers & surveyors
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const rx = 110 + Math.cos(ang) * 18;
      const rz = 40 + Math.sin(ang) * 18;
      specs.push({
        name: i % 2 === 0 ? 'Spoorwegarbeider' : 'Landmeter',
        role: 'Pacific Railroad',
        x: rx,
        z: rz,
        waypoints: [{ x: rx, z: rz }, { x: 110 + Math.cos(ang + 1.2) * 20, z: 40 + Math.sin(ang + 1.2) * 20 }],
        appearance: CITIZEN_OUTFITS[i % CITIZEN_OUTFITS.length],
        greetings: ['We leggen het ijzeren spoor dwars door de prairie!', 'Heeft iemand verse koffie?'],
      });
    }

    // Butler's Farm (20, -120): 6 farmhands
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      specs.push({
        name: 'Boerenknecht',
        role: "Butler's Farm",
        x: 20 + Math.cos(ang) * 11,
        z: -120 + Math.sin(ang) * 11,
        waypoints: [{ x: 20 + Math.cos(ang) * 10, z: -120 + Math.sin(ang) * 10 }, { x: 20 + Math.cos(ang + 1.5) * 10, z: -120 + Math.sin(ang + 1.5) * 10 }],
        appearance: CITIZEN_OUTFITS[(i + 2) % CITIZEN_OUTFITS.length],
        greetings: ['Welkom op Butler’s Farm!'],
      });
    }

    // Kiowa-kamp (-220, 110): 10 Kiowa villagers & warriors
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      specs.push({
        name: i % 2 === 0 ? 'Kiowa-krijger' : 'Kiowa-bewoner',
        role: 'Kiowa-stam',
        x: -220 + Math.cos(ang) * 16,
        z: 110 + Math.sin(ang) * 16,
        waypoints: [{ x: -220 + Math.cos(ang) * 15, z: 110 + Math.sin(ang) * 15 }, { x: -220 + Math.cos(ang + 0.9) * 18, z: 110 + Math.sin(ang + 0.9) * 18 }],
        appearance: KIOWA_OUTFITS[i % KIOWA_OUTFITS.length],
        greetings: ['De Kiowa’s waken over de prairie.', 'Tangua vertrouwt bleekgezichten niet.'],
      });
    }
  } else if (regionId === 'canyons') {
    // Mescalero Pueblo (-40, 220): 16 Apache villagers & scouts
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const r = 14 + (i % 3) * 6;
      const ax = -40 + Math.cos(ang) * r;
      const az = 220 + 10 + Math.sin(ang) * r * 0.7;
      specs.push({
        name: i % 3 === 0 ? 'Apache-verkenner' : 'Mescalero-bewoner',
        role: 'Mescalero-Apachen',
        x: ax,
        z: az,
        waypoints: [{ x: ax, z: az }, { x: -40 + Math.cos(ang + 1.0) * r, z: 230 + Math.sin(ang + 1.0) * r * 0.65 }],
        appearance: APACHE_OUTFITS[i % APACHE_OUTFITS.length],
        greetings: ['Uff, welkom in het pueblo, broeder van Winnetou.', 'De canyons bewaren onze geheimen.'],
      });
    }

    // Fort Niobrara (260, -245): 10 soldiers & guards
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      specs.push({
        name: 'Cavalerie-soldaat',
        role: 'Fort Niobrara',
        x: 260 + Math.cos(ang) * 14,
        z: -245 + Math.sin(ang) * 14,
        waypoints: [{ x: 260 + Math.cos(ang) * 14, z: -245 + Math.sin(ang) * 14 }, { x: 260 + Math.cos(ang + 1.2) * 14, z: -245 + Math.sin(ang + 1.2) * 14 }],
        appearance: SOLDIER_OUTFIT,
        greetings: ['Blijf alert — de bergpassen zijn onrustig.'],
      });
    }
  }

  return specs;
}

/**
 * Living Assassin's Creed-style crowd & town NPC manager.
 * Populates St. Louis, camps, pueblos, and forts with strolling, greeting, colliding, and gunshot-reacting NPCs.
 */
export class TownNPCSystem {
  public npcs: TownNPCActor[] = [];
  public visibleCount = 0;
  private group = new THREE.Group();
  private scene?: THREE.Scene;
  private chatterCooldown = 0;

  constructor(scene?: THREE.Scene) {
    this.scene = scene;
    if (scene) scene.add(this.group);
  }

  clear(): void {
    while (this.group.children.length > 0) this.group.remove(this.group.children[0]);
    this.npcs = [];
  }

  populateRegion(
    regionId: RegionId,
    getTerrainHeight: (x: number, z: number) => number,
    colliders: SolidCollider[] = [],
    buildMeshes = true
  ): number {
    const t0 = performance.now();
    this.clear();
    const specs = buildSpecsForRegion(regionId);

    specs.forEach((sp, i) => {
      const safe = colliders.length > 0 ? resolveHorizontalCollision(sp.x, sp.z, 0, 0.55, colliders) : { x: sp.x, z: sp.z };
      const y = getTerrainHeight(safe.x, safe.z);
      const actor: TownNPCActor = {
        id: `npc_${regionId}_${i}`,
        name: sp.name,
        role: sp.role,
        homeX: safe.x,
        homeZ: safe.z,
        waypoints: sp.waypoints ?? [],
        wpIndex: 0,
        pauseTimer: (i % 4) * 1.1,
        panicTimer: 0,
        panicDirX: 1,
        panicDirZ: 0,
        greetings: sp.greetings,
        x: safe.x,
        y,
        z: safe.z,
        heading: (i * 1.37) % (Math.PI * 2),
        speed: 0,
      };

      if (buildMeshes && this.scene) {
        const rig = buildCharacterMesh(sp.appearance);
        rig.group.position.set(safe.x, y, safe.z);
        rig.group.rotation.y = actor.heading;
        actor.rig = rig;
        actor.group = rig.group;
        this.group.add(rig.group);
      }

      this.npcs.push(actor);
    });

    this.visibleCount = 0;
    const ms = Math.round((performance.now() - t0) * 100) / 100;
    gameLogger.log(ms > 100 ? 'WARN' : 'INFO', 'SCENE', 'TownNPCSystem.populateRegion', {
      regionId,
      count: this.npcs.length,
      buildMeshes,
      ms,
    });
    return this.npcs.length;
  }

  triggerGunshotPanic(originX: number, originZ: number, radius = 40): number {
    let panicked = 0;
    for (const npc of this.npcs) {
      const dx = npc.x - originX;
      const dz = npc.z - originZ;
      const dist = Math.hypot(dx, dz);
      if (dist <= radius) {
        const len = Math.max(0.01, dist);
        npc.panicDirX = dx / len;
        npc.panicDirZ = dz / len;
        npc.panicTimer = 6.0;
        panicked++;
      }
    }
    return panicked;
  }

  update(
    dt: number,
    playerPos: { x: number; y: number; z: number },
    getTerrainHeight: (x: number, z: number) => number,
    colliders: SolidCollider[] = [],
    onAmbientChatter?: (speaker: string, line: string) => void
  ): void {
    this.chatterCooldown = Math.max(0, this.chatterCooldown - dt);
    let visCount = 0;

    for (const npc of this.npcs) {
      const dxP = playerPos.x - npc.x;
      const dzP = playerPos.z - npc.z;
      const distP = Math.hypot(dxP, dzP);

      if (npc.group) {
        const isVis = distP < 150;
        npc.group.visible = isVis;
        if (isVis) visCount++;
      }
      if (distP > 130 && npc.panicTimer <= 0) continue;

      let moveSpeed = 0;
      if (npc.panicTimer > 0) {
        npc.panicTimer -= dt;
        moveSpeed = 5.4;
        npc.x += npc.panicDirX * moveSpeed * dt;
        npc.z += npc.panicDirZ * moveSpeed * dt;
        npc.heading = Math.atan2(npc.panicDirX, npc.panicDirZ);
      } else if (distP < 5.5) {
        // Turn gently to face passing player & occasionally greet them (AC-style living town!)
        npc.heading = Math.atan2(dxP, dzP);
        if (this.chatterCooldown <= 0 && onAmbientChatter && npc.greetings.length > 0) {
          this.chatterCooldown = 14;
          const line = npc.greetings[Math.floor(Math.random() * npc.greetings.length)];
          onAmbientChatter(npc.name, line);
        }
      } else if (npc.waypoints.length >= 2) {
        if (npc.pauseTimer > 0) {
          npc.pauseTimer -= dt;
        } else {
          const wp = npc.waypoints[npc.wpIndex];
          const wx = wp.x - npc.x;
          const wz = wp.z - npc.z;
          const wDist = Math.hypot(wx, wz);
          if (wDist < 1.2) {
            npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
            npc.pauseTimer = 2.0 + ((npc.x + npc.z) % 3);
          } else {
            moveSpeed = 1.65;
            npc.x += (wx / wDist) * moveSpeed * dt;
            npc.z += (wz / wDist) * moveSpeed * dt;
            npc.heading = Math.atan2(wx, wz);
          }
        }
      }

      if (colliders.length > 0) {
        const res = resolveHorizontalCollision(npc.x, npc.z, npc.y, 0.5, colliders);
        npc.x = res.x;
        npc.z = res.z;
      }
      npc.y = getTerrainHeight(npc.x, npc.z);
      npc.speed = moveSpeed;

      if (npc.group && npc.rig) {
        npc.group.position.set(npc.x, npc.y, npc.z);
        npc.group.rotation.y = npc.heading;
        if (distP < 110) {
          animateCharacter(npc.rig, dt, moveSpeed, false, false, false);
        }
      }
    }
    this.visibleCount = visCount;
  }
}
