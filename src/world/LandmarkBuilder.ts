import * as THREE from 'three';
import { REGIONS } from '../data/regions';
import { getTribesForRegion } from '../data/tribes';
import { getViewpointsForRegion } from '../data/viewpoints';
import { AssetLibrary } from '../engine/AssetLibrary';
import { MaterialRegistry } from '../engine/MaterialRegistry';
import { TextureFactory } from '../engine/TextureFactory';
import type { ClimbableVolume, LandmarkDef, RegionId, SolidCollider, TribeId } from '../types';
import { batchStaticGroup, buildMesaCliffGeometry, buildOrganicBoulderGeometry } from './StaticBatcher';
import { getTerrainHeight } from './TerrainMath';

export interface CampfireVisual {
  light: THREE.PointLight;
  flame: THREE.Mesh;
  baseIntensity: number;
}

export interface SmokePlumeVisual {
  tribeId: TribeId;
  sprites: THREE.Sprite[];
  baseX: number;
  baseY: number;
  baseZ: number;
}

export interface LandmarkBuildResult {
  group: THREE.Group;
  campfires: CampfireVisual[];
  oilFires: THREE.Mesh[];
  windmills: THREE.Object3D[];
  climbables: ClimbableVolume[];
  colliders: SolidCollider[];
  smokePlumes: SmokePlumeVisual[];
  steamTrain?: { group: THREE.Group; t: number };
  steamboat?: { group: THREE.Group; wheel: THREE.Mesh; t: number };
}

function makeWoodPBRMaterial(
  tint = 0xffffff,
  _repeatX = 2,
  _repeatY = 2,
  preferredId: 'weathered_plank_siding' | 'distressed_painted_planks' | 'brown_planks_03' | 'roof_slates_03' = 'brown_planks_03'
): THREE.MeshStandardMaterial {
  if (preferredId === 'roof_slates_03') return MaterialRegistry.getRoof(tint);
  return MaterialRegistry.getWood(preferredId, tint);
}

function makeWallPBRMaterial(
  tint = 0xd9ccb2,
  _repeatX = 2,
  _repeatY = 2,
  preferredId: 'red_plaster_weathered' | 'red_sandstone_wall' | 'plastered_wall_02' = 'plastered_wall_02'
): THREE.MeshStandardMaterial {
  return MaterialRegistry.getWall(preferredId, tint);
}

function makeThatchMaterial(_repeatX = 3, _repeatY = 3): THREE.MeshStandardMaterial {
  return MaterialRegistry.getThatch(0xd9be7a);
}

function makeLinenMaterial(tint = 0xe0d2b6, _repeatX = 2, _repeatY = 2): THREE.MeshStandardMaterial {
  return MaterialRegistry.getLinen(tint);
}

function addCrateProp(parent: THREE.Group, x: number, y: number, z: number, rotY = 0, scale = 1.0): void {
  const crate = AssetLibrary.instance.getEnvModel('old_military_crate');
  if (crate) {
    const clone = crate.scene.clone(true);
    clone.position.set(x, y, z);
    clone.rotation.y = rotY;
    clone.scale.setScalar(scale * 1.05);
    clone.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = false;
        o.receiveShadow = true;
      }
    });
    parent.add(clone);
  } else {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.95 * scale, 0.65 * scale, 0.72 * scale),
      makeWoodPBRMaterial(0x785838, 1, 1)
    );
    m.position.set(x, y + 0.32 * scale, z);
    m.rotation.y = rotY;
    m.castShadow = true;
    parent.add(m);
  }
}

function addContactShadow(parent: THREE.Group, x: number, y: number, z: number, sx: number, sz: number): void {
  const cs = new THREE.Mesh(
    new THREE.PlaneGeometry(sx, sz),
    new THREE.MeshBasicMaterial({
      map: TextureFactory.getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  cs.rotation.x = -Math.PI * 0.5;
  cs.position.set(x, y + 0.04, z);
  parent.add(cs);
}

function addLanternProp(parent: THREE.Group, x: number, y: number, z: number, withLight = false): void {
  // Lightweight sculpted brushed-steel-and-glass frontier oil lantern!
  const brushed = TextureFactory.getBrushedSteelMaps();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x3b352f,
    normalMap: brushed.normalMap,
    roughnessMap: brushed.roughnessMap,
    metalness: 0.85,
    roughness: 0.4,
  });
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xffd580 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.09, 8), ironMat);
  base.position.set(x, y + 0.045, z);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 8), glassMat);
  glass.position.set(x, y + 0.23, z);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 8), ironMat);
  cap.position.set(x, y + 0.43, z);
  parent.add(base, glass, cap);

  const halo = makeFireGlowSprite(0xffbe63, 2.0);
  halo.position.set(x, y + 0.24, z);
  parent.add(halo);
  if (withLight) {
    const pl = new THREE.PointLight(0xffa947, 14, 22, 1.8);
    pl.position.set(x, y + 0.25, z);
    parent.add(pl);
  }
}

function makeSpokedWheel(radius = 0.72, woodMat: THREE.Material): THREE.Group {
  const wg = new THREE.Group();
  const brushed = TextureFactory.getBrushedSteelMaps();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x423d39,
    map: brushed.map,
    normalMap: brushed.normalMap,
    roughnessMap: brushed.roughnessMap,
    metalnessMap: brushed.metalnessMap,
    roughness: 0.52,
    metalness: 0.84,
  });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 8, 22), woodMat);
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.04, 0.025, 6, 22), ironMat);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 10), woodMat);
  hub.rotation.x = Math.PI * 0.5;
  wg.add(rim, tire, hub);
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, radius * 1.9, 6), woodMat);
    spoke.rotation.z = (i / 8) * Math.PI;
    wg.add(spoke);
  }
  wg.castShadow = true;
  return wg;
}

function makeCoveredWagon(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = makeWoodPBRMaterial(0x6e4b2f, 2, 1, 'weathered_plank_siding');
  const canvasMat = makeLinenMaterial(0xd8cab0, 2, 2);

  // Plank wagon bed & sloped sideboards
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.18, 4.4), woodMat);
  bed.position.y = 0.96;
  bed.castShadow = true;
  bed.receiveShadow = true;
  g.add(bed);
  for (const side of [-1, 1]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 4.4), woodMat);
    board.position.set(side * 1.0, 1.32, 0);
    board.castShadow = true;
    g.add(board);
  }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 0.14), woodMat);
  tail.position.set(0, 1.32, -2.18);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.48), woodMat);
  bench.position.set(0, 1.56, 1.65);
  g.add(tail, bench);

  // 4 spoked wheels (larger rear wheels!)
  const wConfigs: [number, number, number][] = [
    [-1.16, 0.68, 1.45],
    [1.16, 0.68, 1.45],
    [-1.16, 0.82, -1.45],
    [1.16, 0.82, -1.45],
  ];
  for (const [wx, wy, wz] of wConfigs) {
    const w = makeSpokedWheel(wy, woodMat);
    w.rotation.y = Math.PI * 0.5;
    w.position.set(wx, wy, wz);
    g.add(w);
  }
  // Wooden front axles & tongue shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 2.8, 6), woodMat);
  shaft.rotation.x = Math.PI * 0.5;
  shaft.position.set(0, 0.82, 3.2);
  g.add(shaft);

  // Curved Conestoga linen canvas hood over wooden bows
  const hoodGeo = new THREE.CylinderGeometry(1.08, 1.08, 4.1, 16, 1, true, 0, Math.PI);
  hoodGeo.rotateZ(Math.PI * 0.5);
  hoodGeo.rotateY(Math.PI * 0.5);
  const hood = new THREE.Mesh(hoodGeo, canvasMat);
  hood.scale.set(1.02, 1.32, 1.0);
  hood.position.set(0, 1.6, -0.15);
  hood.castShadow = true;
  hood.receiveShadow = true;
  g.add(hood);

  // Subtle wooden hoop ribs framing the ends
  for (const rz of [-2.18, -0.8, 0.6, 1.88]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.09, 0.04, 6, 18, Math.PI), woodMat);
    rib.scale.set(1.02, 1.32, 1.0);
    rib.position.set(0, 1.6, rz);
    g.add(rib);
  }
  addContactShadow(g, 0, 0, 0, 3.6, 5.8);
  g.userData.solidCollider = { halfW: 1.15, halfD: 2.3, height: 2.6 };
  return g;
}

function makeHayWagon(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = makeWoodPBRMaterial(0x6c4c30, 2, 1, 'weathered_plank_siding');
  const thatchMat = makeThatchMaterial(3, 2);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.2, 3.9), woodMat);
  bed.position.y = 0.78;
  bed.castShadow = true;
  bed.receiveShadow = true;
  g.add(bed);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 3.9), woodMat);
    rail.position.set(side * 1.12, 1.18, 0);
    rail.castShadow = true;
    g.add(rail);
  }
  for (const ez of [-1.9, 1.9]) {
    const end = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.72, 0.14), woodMat);
    end.position.set(0, 1.18, ez);
    g.add(end);
  }
  // 4 spoked wheels
  for (const [wx, wz] of [[-1.24, 1.25], [1.24, 1.25], [-1.24, -1.25], [1.24, -1.25]]) {
    const w = makeSpokedWheel(0.62, woodMat);
    w.rotation.y = Math.PI * 0.5;
    w.position.set(wx, 0.62, wz);
    g.add(w);
  }
  // Multi-lobe organic textured hay mound (NOT a flat neon yellow Lego block!)
  const hayOffsets: [number, number, number, number, number, number][] = [
    [0, 1.38, 0, 1.15, 0.62, 1.65],
    [-0.45, 1.32, 0.75, 0.75, 0.52, 0.85],
    [0.42, 1.35, -0.78, 0.78, 0.55, 0.88],
    [0.12, 1.62, 0.08, 0.82, 0.45, 1.05],
  ];
  for (const [hx, hy, hz, sx, sy, sz] of hayOffsets) {
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), thatchMat);
    mound.scale.set(sx, sy, sz);
    mound.position.set(hx, hy, hz);
    mound.rotation.set(hx * 0.2, hz * 0.3, 0);
    mound.castShadow = true;
    mound.receiveShadow = true;
    g.add(mound);
  }
  addContactShadow(g, 0, 0, 0, 3.4, 5.1);
  return g;
}

function makeShutteredWindow(
  width: number,
  height: number,
  trimMat: THREE.Material,
  paneTex: THREE.Texture,
  shutterHex = 0x4b3826
): THREE.Group {
  const wg = new THREE.Group();
  const shutterMat = makeWoodPBRMaterial(shutterHex, 1, 1);
  // Deeply recessed window pane (dark glass with faint warm interior curtain glow)
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.24, height - 0.22),
    new THREE.MeshStandardMaterial({
      map: paneTex,
      emissiveMap: paneTex,
      emissive: new THREE.Color(0xff9d3a),
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.15,
    })
  );
  pane.position.z = 0.04;
  wg.add(pane);

  // Outer timber frame (sill, lintel, left & right jambs)
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.16, 0.34), trimMat);
  sill.position.set(0, -height * 0.5, 0.09);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.32, 0.2, 0.3), trimMat);
  lintel.position.set(0, height * 0.5, 0.08);
  const jambGeo = new THREE.BoxGeometry(0.14, height + 0.06, 0.24);
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(jambGeo, trimMat);
    jamb.position.set(side * (width * 0.5 - 0.04), 0, 0.07);
    wg.add(jamb);
    // Open wooden shutters flanking window
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, height - 0.06, 0.08), shutterMat);
    shutter.position.set(side * (width * 0.5 + width * 0.19), 0, 0.11);
    shutter.rotation.y = side * -0.18;
    shutter.castShadow = true;
    wg.add(shutter);
  }
  wg.add(sill, lintel);
  return wg;
}

const BARREL_BODY_GEO = new THREE.LatheGeometry(
  [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.34, 0.0),
    new THREE.Vector2(0.37, 0.16),
    new THREE.Vector2(0.43, 0.47),
    new THREE.Vector2(0.38, 0.78),
    new THREE.Vector2(0.35, 0.94),
    new THREE.Vector2(0.31, 0.94),
    new THREE.Vector2(0.31, 0.9),
    new THREE.Vector2(0.0, 0.9),
  ],
  12
);
const BARREL_HOOP_LOW = new THREE.TorusGeometry(0.375, 0.016, 6, 14).rotateX(Math.PI * 0.5);
const BARREL_HOOP_MID = new THREE.TorusGeometry(0.428, 0.016, 6, 14).rotateX(Math.PI * 0.5);
const BARREL_HOOP_HIGH = new THREE.TorusGeometry(0.382, 0.016, 6, 14).rotateX(Math.PI * 0.5);
const BARREL_IRON_MAT = new THREE.MeshStandardMaterial({
  color: 0x2a2623,
  metalness: 0.78,
  roughness: 0.48,
});

function addBarrelProp(parent: THREE.Group, x: number, y: number, z: number): void {
  // Authentic 1860s bulging oak stave barrel with 3 forged iron hoops (no modern red/blue drums!)
  const g = new THREE.Group();
  const oakMat = MaterialRegistry.getWood('weathered_plank_siding', 0x6b472b);
  const body = new THREE.Mesh(BARREL_BODY_GEO, oakMat);
  body.castShadow = true;
  body.receiveShadow = true;

  const hoopLow = new THREE.Mesh(BARREL_HOOP_LOW, BARREL_IRON_MAT);
  hoopLow.position.y = 0.16;
  const hoopMid = new THREE.Mesh(BARREL_HOOP_MID, BARREL_IRON_MAT);
  hoopMid.position.y = 0.47;
  const hoopHigh = new THREE.Mesh(BARREL_HOOP_HIGH, BARREL_IRON_MAT);
  hoopHigh.position.y = 0.78;
  hoopLow.castShadow = true;
  hoopMid.castShadow = true;
  hoopHigh.castShadow = true;

  g.position.set(x, y, z);
  g.rotation.y = (x + z) * 0.7;
  g.add(body, hoopLow, hoopMid, hoopHigh);
  parent.add(g);
}

function makeSignboard(
  title: string,
  subtitle?: string,
  width = 8.5,
  height = 2.6,
  bg = '#3e291b',
  border = '#d4a853'
): THREE.Mesh {
  const tex = TextureFactory.getSignboardTexture(title, subtitle, bg, border);
  const geo = new THREE.BoxGeometry(width, height, 0.24);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function makeArchGate(title: string, subtitle?: string, span = 16, height = 7.8): THREE.Group {
  const g = new THREE.Group();
  const postMat = makeWoodPBRMaterial(0x6e4e35, 1, 3);
  const postGeo = new THREE.CylinderGeometry(0.38, 0.48, height, 10);
  const left = new THREE.Mesh(postGeo, postMat);
  left.position.set(-span * 0.5, height * 0.5, 0);
  left.castShadow = true;
  const right = new THREE.Mesh(postGeo, postMat);
  right.position.set(span * 0.5, height * 0.5, 0);
  right.castShadow = true;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 2.6, 0.58, 0.65), postMat);
  beam.position.set(0, height, 0);
  beam.castShadow = true;

  // Cross braces for authentic timber look
  for (const s of [-1, 1]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.26, 0.28), postMat);
    brace.position.set(s * (span * 0.5 - 1.1), height - 1.1, 0);
    brace.rotation.z = s * 0.78;
    g.add(brace);
  }

  const sign = makeSignboard(title, subtitle, Math.min(11.6, span - 1.8), 2.85);
  sign.position.set(0, height + 0.35, 0.25);
  const signBack = sign.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.z = -0.25;
  g.add(left, right, beam, sign, signBack);
  return g;
}

function makeWesternBuilding(
  w: number,
  h: number,
  d: number,
  wallMat: THREE.Material,
  signTitle?: string,
  signSub?: string,
  accentHex = 0x5c3c24,
  twoStory = false
): THREE.Group {
  const b = new THREE.Group();
  const trimMat = makeWoodPBRMaterial(accentHex, 2, 1, 'weathered_plank_siding');
  const roofMat = makeWoodPBRMaterial(0x463d38, 3, 2, 'roof_slates_03');

  // Main structure with weathered stone foundation plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.35, 0.55, d + 0.35),
    makeWallPBRMaterial(0x5e5850, 3, 1)
  );
  plinth.position.y = 0.275;
  plinth.receiveShadow = true;
  b.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  b.add(body);

  // Corner timber pilasters for authentic frontier construction
  const pilGeo = new THREE.BoxGeometry(0.42, h + 0.2, 0.42);
  for (const px of [-w * 0.5, w * 0.5]) {
    for (const pz of [-d * 0.5, d * 0.5]) {
      const pil = new THREE.Mesh(pilGeo, trimMat);
      pil.position.set(px, h * 0.5, pz);
      b.add(pil);
    }
  }

  // True triangular pitched gable roof (ExtrudeGeometry prism, overhanging eaves + brick chimney!)
  const roofShape = new THREE.Shape();
  const rw = w * 0.5 + 0.7;
  const rh = 2.65;
  roofShape.moveTo(-rw, 0);
  roofShape.lineTo(0, rh);
  roofShape.lineTo(rw, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: d + 1.1,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -(d + 1.1) * 0.5);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0, h, 0);
  roof.castShadow = true;
  roof.receiveShadow = true;
  b.add(roof);

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 2.4, 0.95),
    makeWallPBRMaterial(0x7c4333, 1, 2)
  );
  chimney.position.set(w * 0.28, h + 2.1, -d * 0.22);
  chimney.castShadow = true;
  b.add(chimney);

  // Western false-front stepped parapet
  const facade = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 2.1, 0.55), trimMat);
  facade.position.set(0, h + 0.95, d * 0.5 - 0.05);
  facade.castShadow = true;
  b.add(facade);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58, 0.85, 0.62), trimMat);
  crown.position.set(0, h + 2.25, d * 0.5 - 0.05);
  b.add(crown);

  // Raised wooden boardwalk deck & steps
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.36, 3.4), trimMat);
  deck.position.set(0, 0.18, d * 0.5 + 1.65);
  deck.receiveShadow = true;
  b.add(deck);

  // Covered porch overhang, turned columns & diagonal knee braces
  const porchY = 3.55;
  const porch = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.26, 3.45), roofMat);
  porch.position.set(0, porchY, d * 0.5 + 1.65);
  porch.rotation.x = 0.09;
  porch.castShadow = true;
  b.add(porch);

  const colGeo = new THREE.CylinderGeometry(0.11, 0.14, porchY, 8);
  for (const cx of [-w * 0.45, -w * 0.16, w * 0.16, w * 0.45]) {
    const col = new THREE.Mesh(colGeo, trimMat);
    col.position.set(cx, porchY * 0.5, d * 0.5 + 3.05);
    col.castShadow = true;
    b.add(col);
    for (const bs of [-1, 1]) {
      const kBrace = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.09, 0.09), trimMat);
      kBrace.position.set(cx + bs * 0.22, porchY - 0.36, d * 0.5 + 3.05);
      kBrace.rotation.z = bs * -0.78;
      b.add(kBrace);
    }
  }
  // Wooden front boardwalk steps
  for (let st = 0; st < 2; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.45), trimMat);
    step.position.set(0, 0.09 + st * 0.14, d * 0.5 + 3.55 - st * 0.32);
    step.receiveShadow = true;
    b.add(step);
  }
  // Low wooden porch railing flanking the entry steps
  for (const rx of [-w * 0.31, w * 0.31]) {
    const segW = w * 0.32;
    const pRail = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.1, 0.12), trimMat);
    pRail.position.set(rx, 1.15, d * 0.5 + 3.05);
    b.add(pRail);
    for (let bx = -segW * 0.44; bx <= segW * 0.44; bx += 0.55) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), trimMat);
      bal.position.set(rx + bx, 0.72, d * 0.5 + 3.05);
      b.add(bal);
    }
  }

  // Balcony railing for 2-story saloon/hotel
  if (twoStory) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.14, 0.14), trimMat);
    rail.position.set(0, porchY + 1.05, d * 0.5 + 3.05);
    b.add(rail);
    for (let rx = -w * 0.44; rx <= w * 0.45; rx += 0.85) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), trimMat);
      bal.position.set(rx, porchY + 0.58, d * 0.5 + 3.05);
      b.add(bal);
    }
  }

  // Recessed panelled timber door + frame
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.75, 0.24), trimMat);
  doorFrame.position.set(0, 1.5, d * 0.5 + 0.06);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 2.48, 0.16),
    makeWoodPBRMaterial(0x3a2415, 1, 1)
  );
  door.position.set(0, 1.44, d * 0.5 + 0.08);
  b.add(doorFrame, door);

  // Authentic 3D recessed shuttered multi-pane windows (NO flat yellow stickers!)
  const paneTex = TextureFactory.getWindowPaneTexture(true);
  for (const wx of [-w * 0.3, w * 0.3]) {
    const fw = makeShutteredWindow(1.55, 1.65, trimMat, paneTex, accentHex);
    fw.position.set(wx, 2.08, d * 0.5 + 0.02);
    b.add(fw);

    if (twoStory) {
      const ufw = makeShutteredWindow(1.55, 1.6, trimMat, paneTex, accentHex);
      ufw.position.set(wx, 5.28, d * 0.5 + 0.02);
      b.add(ufw);
    }
  }

  // Side wall shuttered windows so NO building wall ever looks like a flat white slab!
  for (const side of [-1, 1]) {
    for (const wz of [-d * 0.25, d * 0.25]) {
      const sw = makeShutteredWindow(1.45, 1.55, trimMat, paneTex, accentHex);
      sw.position.set(side * (w * 0.5 + 0.02), 2.15, wz);
      sw.rotation.y = side * Math.PI * 0.5;
      b.add(sw);
      if (twoStory) {
        const usw = makeShutteredWindow(1.45, 1.5, trimMat, paneTex, accentHex);
        usw.position.set(side * (w * 0.5 + 0.02), 5.28, wz);
        usw.rotation.y = side * Math.PI * 0.5;
        b.add(usw);
      }
    }
  }

  // Hitching rail out front
  for (const hx of [-w * 0.32, w * 0.32]) {
    const hpost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.15, 7), trimMat);
    hpost.position.set(hx, 0.58, d * 0.5 + 3.8);
    b.add(hpost);
  }
  const hbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w * 0.68, 7), trimMat);
  hbar.rotation.z = Math.PI * 0.5;
  hbar.position.set(0, 1.05, d * 0.5 + 3.8);
  b.add(hbar);

  // Poly Haven barrels, military crate, sculpted lantern!
  addBarrelProp(b, -w * 0.38, 0.36, d * 0.5 + 2.15);
  addBarrelProp(b, w * 0.38, 0.36, d * 0.5 + 2.25);
  addCrateProp(b, -w * 0.26, 0.36, d * 0.5 + 1.85, 0.22, 0.92);
  addLanternProp(b, -1.65, 2.55, d * 0.5 + 2.95, false);

  if (signTitle) {
    const sign = makeSignboard(signTitle, signSub, Math.min(w - 0.5, 9.0), 1.95);
    sign.position.set(0, h + 0.95, d * 0.5 + 0.36);
    b.add(sign);
  }
  b.userData.solidCollider = { halfW: w * 0.5, halfD: d * 0.5, height: h };
  return b;
}

function makeFireGlowSprite(colorHex = 0xff9a33, size = 2.4): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 78, 4, 64, 64, 60);
  g.addColorStop(0, 'rgba(255,245,190,1)');
  g.addColorStop(0.32, 'rgba(255,150,35,0.85)');
  g.addColorStop(0.68, 'rgba(180,48,12,0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex,
      color: colorHex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sp.scale.set(size, size * 1.25, 1);
  return sp;
}

function makeCampfire(x: number, y: number, z: number): { group: THREE.Group; visual: CampfireVisual } {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4d453f, roughness: 0.96 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), stoneMat);
    s.scale.set(1.2, 0.72, 1.0);
    s.position.set(Math.cos(a) * 0.92, 0.14, Math.sin(a) * 0.92);
    g.add(s);
  }
  const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2617, roughness: 0.95 });
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 1.35, 8), logMat);
    log.rotation.z = Math.PI * 0.43;
    log.rotation.y = (i / 4) * Math.PI;
    log.position.y = 0.2;
    g.add(log);
  }
  // Layered soft glowing fire sprite (no origami yellow cone!)
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd275, transparent: true, opacity: 0.65 })
  );
  flame.position.y = 0.52;
  const glow = makeFireGlowSprite(0xff9e3d, 2.3);
  glow.position.y = 0.95;
  flame.add(glow);
  g.add(flame);

  const light = new THREE.PointLight(0xff8f33, 28, 36, 1.5);
  light.position.y = 1.65;
  g.add(light);
  return { group: g, visual: { light, flame, baseIntensity: 28 } };
}

function makeTipi(_colorHex = 0xdccaa6, _stripeHex = 0xb92b27): THREE.Group {
  const g = new THREE.Group();
  const canvasTex = TextureFactory.getTipiCanvasTexture();
  const linenNor = AssetLibrary.instance.getTextureSet('rough_linen')?.normalMap;
  const tentMat = new THREE.MeshStandardMaterial({
    map: canvasTex,
    normalMap: linenNor,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.25,
    side: THREE.DoubleSide,
  });
  const tent = new THREE.Mesh(new THREE.ConeGeometry(3.25, 6.4, 14, 1, true), tentMat);
  tent.position.y = 3.2;
  tent.castShadow = true;
  tent.receiveShadow = true;
  g.add(tent);

  // Dark recessed doorway opening + parted leather flaps
  const doorHole = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 2.35, 3),
    new THREE.MeshBasicMaterial({ color: 0x160f0b })
  );
  doorHole.position.set(0, 1.15, 2.62);
  doorHole.rotation.x = -0.45;
  g.add(doorHole);

  const poleMat = makeWoodPBRMaterial(0x5e442c, 1, 2);
  // 10 lodgepoles crossing naturally through the smoke hole
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.075, 8.2, 6), poleMat);
    pole.position.set(Math.cos(a) * 0.18, 4.05, Math.sin(a) * 0.18);
    pole.rotation.z = Math.cos(a) * 0.36;
    pole.rotation.x = Math.sin(a) * 0.36;
    pole.castShadow = true;
    g.add(pole);
  }
  // Wooden anchor pegs ringing base
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.45, 5), poleMat);
    peg.position.set(Math.cos(a) * 3.28, 0.18, Math.sin(a) * 3.28);
    g.add(peg);
  }
  addContactShadow(g, 0, 0, 0, 7.6, 7.6);
  return g;
}

export class LandmarkBuilder {
  static buildRegionLandmarks(regionId: RegionId): LandmarkBuildResult {
    const region = REGIONS[regionId];
    const group = new THREE.Group();
    const campfires: CampfireVisual[] = [];
    const oilFires: THREE.Mesh[] = [];
    const windmills: THREE.Object3D[] = [];
    const climbables: ClimbableVolume[] = [];
    const smokePlumes: SmokePlumeVisual[] = [];

    for (const lm of region.landmarks) {
      const y = getTerrainHeight(regionId, lm.x, lm.z);
      const built = this.buildLandmark(lm, y, campfires, oilFires);
      built.position.set(lm.x, y, lm.z);
      group.add(built);
    }

    // Assassin's Creed Viewpoint Towers + 4-Wheeled Wooden Hay Wagons (Leap of Faith!)
    const viewpoints = getViewpointsForRegion(regionId);
    const towerWood = makeWoodPBRMaterial(0x78563a, 2, 4, 'weathered_plank_siding');
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xbda16a, roughness: 0.95 });
    for (const vp of viewpoints) {
      const y = getTerrainHeight(regionId, vp.x, vp.z);
      const towerGroup = new THREE.Group();
      towerGroup.position.set(vp.x, y, vp.z);

      // 4 sturdy weathered timber legs
      const legGeo = new THREE.CylinderGeometry(0.18, 0.24, vp.towerHeight, 8);
      for (const lx of [-1.5, 1.5]) {
        for (const lz of [-1.5, 1.5]) {
          const leg = new THREE.Mesh(legGeo, towerWood);
          leg.position.set(lx, vp.towerHeight * 0.5, lz);
          leg.castShadow = true;
          towerGroup.add(leg);
        }
      }
      // Top platform, timber parapet railings & iconic eagle perch beam
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 4.2), towerWood);
      deck.position.y = vp.towerHeight;
      deck.castShadow = true;
      for (const rz of [-1.95, 1.95]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 0.12), towerWood);
        rail.position.set(0, vp.towerHeight + 0.95, rz);
        towerGroup.add(rail);
      }
      const perch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.28), towerWood);
      perch.position.set(2.4, vp.towerHeight + 0.15, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 6), towerWood);
      pole.position.set(-1.5, vp.towerHeight + 1.4, 1.5);
      const pennant = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.48, 0.04),
        makeLinenMaterial(0x9e3226, 1, 1)
      );
      pennant.position.set(-0.95, vp.towerHeight + 2.45, 1.5);
      // Wooden ladder (two side rails + spaced horizontal rungs) on south face
      const ladderGroup = new THREE.Group();
      for (const rx of [-0.36, 0.36]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, vp.towerHeight, 6), towerWood);
        rail.position.set(rx, vp.towerHeight * 0.5, 1.72);
        rail.castShadow = true;
        ladderGroup.add(rail);
      }
      const rungCount = Math.max(6, Math.floor(vp.towerHeight / 0.65));
      for (let i = 1; i < rungCount; i++) {
        const ry = (i / rungCount) * vp.towerHeight;
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 6), ropeMat);
        rung.rotation.z = Math.PI * 0.5;
        rung.position.set(0, ry, 1.72);
        ladderGroup.add(rung);
      }
      // Mid-tier cross-braces & wooden windmill water tank + rotating sails (New Austin/Armadillo!)
      const midBrace = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.16), towerWood);
      midBrace.position.set(0, vp.towerHeight * 0.5, -1.5);
      const midBraceL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 3.2), towerWood);
      midBraceL.position.set(-1.5, vp.towerHeight * 0.5, 0);
      const midBraceR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 3.2), towerWood);
      midBraceR.position.set(1.5, vp.towerHeight * 0.5, 0);

      // Slatted wooden water tank cylinder under deck for authentic frontier silhouette
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 2.35, 12), towerWood);
      tank.position.set(0, vp.towerHeight - 1.35, 0);
      tank.castShadow = true;
      const hoopMat = MaterialRegistry.getBrushedSteel(0x2e2a27);
      for (const hy of [-2.1, -1.3, -0.55]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.045, 6, 16), hoopMat);
        hoop.rotation.x = Math.PI * 0.5;
        hoop.position.set(0, vp.towerHeight + hy, 0);
        towerGroup.add(hoop);
      }

      // Slowly rotating wooden windmill turbine on top side mast!
      const rotor = new THREE.Group();
      rotor.userData.dynamic = true;
      rotor.position.set(-1.85, vp.towerHeight + 2.3, 0);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 8), hoopMat);
      hub.rotation.z = Math.PI * 0.5;
      rotor.add(hub);
      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.65, 0.34), ropeMat);
        blade.position.set(0, Math.cos(ang) * 0.95, Math.sin(ang) * 0.95);
        blade.rotation.x = ang;
        blade.rotation.y = 0.28;
        rotor.add(blade);
      }
      windmills.push(rotor);
      towerGroup.add(deck, perch, pole, pennant, ladderGroup, midBrace, midBraceL, midBraceR, tank, rotor);
      group.add(towerGroup);

      // Landing 4-wheeled wooden Hay Wagon / Snowbank right below perch beam!
      const ly = getTerrainHeight(regionId, vp.landingX, vp.landingZ);
      if (vp.landingType === 'haycart') {
        const wagon = makeHayWagon();
        wagon.position.set(vp.landingX, ly, vp.landingZ);
        wagon.rotation.y = Math.PI * 0.5;
        group.add(wagon);
      } else if (vp.landingType === 'snowbank') {
        const snow = new THREE.Mesh(
          new THREE.SphereGeometry(2.0, 12, 8),
          new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.94 })
        );
        snow.scale.set(1.2, 0.45, 1.0);
        snow.position.set(vp.landingX, ly + 0.35, vp.landingZ);
        group.add(snow);
      }

      climbables.push({
        id: `climb_${vp.id}`,
        x: vp.x,
        z: vp.z,
        baseY: y,
        topY: y + vp.towerHeight + 0.3,
        radius: 2.8,
        type: 'tower',
        viewpointId: vp.id,
      });
    }

    // Tribal Camp War Drums, Captive Posts & Visible 3D Smoke Plumes!
    const smokeTex = (() => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
      g.addColorStop(0, 'rgba(255,255,255,0.65)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    for (const tribe of getTribesForRegion(regionId)) {
      const sx = tribe.warSmokePos.x;
      const sz = tribe.warSmokePos.z;
      const sy = getTerrainHeight(regionId, sx, sz);
      const isPeace = tribe.initialReputation >= 25;

      // War drum / smoke brazier
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.72, 1.1, 10),
        new THREE.MeshStandardMaterial({ color: 0x7c2d24, roughness: 0.88 })
      );
      drum.position.set(sx + 4, sy + 0.55, sz + 3);
      group.add(drum);

      // Rising 3D smoke plume sprites (dark war smoke vs white peace smoke!)
      const sprites: THREE.Sprite[] = [];
      for (let i = 0; i < 6; i++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: smokeTex,
            color: isPeace ? 0xf2efe9 : 0x2e2926,
            transparent: true,
            opacity: 0.52,
            depthWrite: false,
          })
        );
        sp.position.set(sx + 4, sy + 2.5 + i * 5.2, sz + 3);
        sp.scale.setScalar(3.5 + i * 1.4);
        sprites.push(sp);
        group.add(sp);
      }
      smokePlumes.push({ tribeId: tribe.id, sprites, baseX: sx + 4, baseY: sy + 2.2, baseZ: sz + 3 });
    }

    let steamTrain: { group: THREE.Group; t: number } | undefined;
    let steamboat: { group: THREE.Group; wheel: THREE.Mesh; t: number } | undefined;

    if (regionId === 'prairie') {
      steamTrain = { group: this.buildSteamTrain(), t: 0.22 };
      group.add(steamTrain.group);
      const boat = this.buildSteamboatDogfish();
      steamboat = { group: boat.group, wheel: boat.wheel, t: 0.18 };
      group.add(steamboat.group);
    }

    // Mark animated flames & dynamic actors before static batching!
    for (const cf of campfires) {
      cf.flame.userData.dynamic = true;
    }
    for (const f of oilFires) {
      f.userData.dynamic = true;
    }
    for (const pl of smokePlumes) {
      for (const sp of pl.sprites) sp.userData.dynamic = true;
    }
    if (steamTrain) steamTrain.group.userData.dynamic = true;
    if (steamboat) steamboat.group.userData.dynamic = true;

    // Collect world-space AABB colliders BEFORE static batching merges the meshes!
    const colliders: SolidCollider[] = [];
    group.updateMatrixWorld(true);
    const corner = new THREE.Vector3();
    group.traverse((obj) => {
      const sc = obj.userData.solidCollider as { halfW: number; halfD: number; height: number } | undefined;
      if (!sc) return;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const sx of [-sc.halfW, sc.halfW]) {
        for (const sz of [-sc.halfD, sc.halfD]) {
          corner.set(sx, 0, sz).applyMatrix4(obj.matrixWorld);
          if (corner.x < minX) minX = corner.x;
          if (corner.x > maxX) maxX = corner.x;
          if (corner.z < minZ) minZ = corner.z;
          if (corner.z > maxZ) maxZ = corner.z;
        }
      }
      corner.set(0, 0, 0).applyMatrix4(obj.matrixWorld);
      colliders.push({ minX, maxX, minZ, maxZ, maxY: corner.y + sc.height });
    });

    // Batch ALL static landmark architecture into ~20 draw calls (was 1,500+!)
    batchStaticGroup(group, true);

    return { group, campfires, oilFires, windmills, climbables, colliders, smokePlumes, steamTrain, steamboat };
  }

  private static buildLandmark(
    lm: LandmarkDef,
    _baseY: number,
    campfires: CampfireVisual[],
    oilFires: THREE.Mesh[]
  ): THREE.Group {
    const g = new THREE.Group();
    g.name = `landmark_${lm.id}`;

    const woodLight = makeWoodPBRMaterial(0xb89670, 2, 2, 'weathered_plank_siding');
    const woodDark = makeWoodPBRMaterial(0x7c5a3e, 2, 2, 'weathered_plank_siding');
    const wallLight = makeWoodPBRMaterial(0xd4c7ad, 2, 2, 'distressed_painted_planks');
    const adobeMat = makeWallPBRMaterial(0xe8ccb0, 3, 2, 'red_plaster_weathered');
    const stoneMat = makeWallPBRMaterial(0x7c766d, 3, 2, 'plastered_wall_02');

    if (lm.id === 'st_louis') {
      // NO giant highway billboard arch! Rustic weathered wooden roadside welcome signpost beside the muddy street.
      const signPostGroup = new THREE.Group();
      signPostGroup.position.set(9.8, 0, 29.5);
      signPostGroup.rotation.y = -0.22;
      const postMat = MaterialRegistry.getWood('weathered_plank_siding', 0x5d4129);
      for (const px of [-1.4, 1.4]) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.0, 7), postMat);
        sp.position.set(px, 1.5, 0);
        sp.castShadow = true;
        signPostGroup.add(sp);
      }
      const rusticBoard = makeSignboard('ST. LOUIS', 'EST. 1764 · MISSOURI', 3.6, 1.25, '#3b2819', '#9d7c46');
      rusticBoard.position.set(0, 2.35, 0.08);
      signPostGroup.add(rusticBoard);
      g.add(signPostGroup);

      const henry = makeWesternBuilding(13, 6.2, 10, woodLight, 'MR. HENRY', 'GEWEERSMEDERIJ', 0x543822, false);
      henry.position.set(-14.5, 0, -6);
      henry.rotation.y = Math.PI * 0.5;
      g.add(henry);

      const saloon = makeWesternBuilding(15, 7.6, 11, woodDark, 'MISSOURI SALOON', 'HOTEL & BILLIARDS', 0x6b2820, true);
      saloon.position.set(14.5, 0, -8);
      saloon.rotation.y = -Math.PI * 0.5;
      g.add(saloon);

      const shop = makeWesternBuilding(12, 5.8, 9.5, woodLight, 'HANDELSPOST', 'MUNITIE & PROVIAND', 0x3b4d36, false);
      shop.position.set(-14.5, 0, 12);
      shop.rotation.y = Math.PI * 0.5;
      g.add(shop);

      // Blackwater-style weathered red-brick Bank van St. Louis!
      const brickMat = MaterialRegistry.getBrick(0xd1b3a0);
      const bank = makeWesternBuilding(13, 7.0, 10, brickMat, 'BANK VAN ST. LOUIS', 'EST. 1848', 0x453b33, true);
      bank.position.set(14.5, 0, 12);
      bank.rotation.y = -Math.PI * 0.5;
      g.add(bank);

      // GRAND EXPANSION: 10 additional Western frontier buildings for a true bustling AC/RDR2 frontier city!
      const hotel = makeWesternBuilding(16, 7.8, 11, brickMat, 'GRAND HOTEL', 'MISSOURI', 0x5c3024, true);
      hotel.position.set(-14.5, 0, -26);
      hotel.rotation.y = Math.PI * 0.5;

      const sheriff = makeWesternBuilding(12, 5.8, 9.5, woodDark, 'SHERIFF', 'GEVANGENIS', 0x3b352f, false);
      sheriff.position.set(14.5, 0, -26);
      sheriff.rotation.y = -Math.PI * 0.5;

      const telegraph = makeWesternBuilding(11, 5.4, 9.0, woodLight, 'TELEGRAAF', 'WESTERN UNION', 0x3b4d36, false);
      telegraph.position.set(-14.5, 0, 30);
      telegraph.rotation.y = Math.PI * 0.5;

      const doctor = makeWesternBuilding(11.5, 5.8, 9.5, wallLight, 'APOTHEEK', 'DOKTER & TONICS', 0x4e5d52, false);
      doctor.position.set(14.5, 0, 30);
      doctor.rotation.y = -Math.PI * 0.5;

      // Iconic St. Louis Frontier Church with towering 18m timber bell steeple!
      const church = makeWesternBuilding(14, 6.8, 10, wallLight, 'ST. LOUIS KERK', 'EST. 1852', 0x543822, false);
      church.position.set(38, 0, 6);
      church.rotation.y = -Math.PI * 0.5;
      const steeple = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.8, 3.2), wallLight);
      steeple.position.set(38, 11.2, 6);
      steeple.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.3, 5.4, 4), makeWoodPBRMaterial(0x463d38, 2, 2, 'roof_slates_03'));
      spire.rotation.y = Math.PI * 0.25;
      spire.position.set(38, 17.6, 6);
      spire.castShadow = true;
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), MaterialRegistry.getBrushedSteel(0xd4a853));
      crossV.position.set(38, 21.0, 6);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 0.18), MaterialRegistry.getBrushedSteel(0xd4a853));
      crossH.position.set(38, 21.3, 6);
      g.add(hotel, sheriff, telegraph, doctor, church, steeple, spire, crossV, crossH);

      const stables = makeWesternBuilding(15, 5.6, 10.5, woodDark, 'STALLEN', 'KOETSHUIS & PAARDEN', 0x4f3520, false);
      stables.position.set(-38, 0, -6);
      stables.rotation.y = Math.PI * 0.5;

      const warehouse = makeWesternBuilding(14, 6.2, 10, woodDark, 'PAKHUIS', 'RIVIERHAVEN', 0x453224, true);
      warehouse.position.set(-38, 0, 18);
      warehouse.rotation.y = Math.PI * 0.5;

      const wheelwright = makeWesternBuilding(13, 5.8, 9.5, woodLight, 'WAGENMAKERIJ', 'HERSTEL & HOUT', 0x5c3e26, false);
      wheelwright.position.set(-38, 0, 36);
      wheelwright.rotation.y = Math.PI * 0.5;

      const homeEast = makeWesternBuilding(11, 5.2, 8.5, wallLight, 'WOONHUIS', undefined, 0x6b4528, false);
      homeEast.position.set(38, 0, 26);
      homeEast.rotation.y = -Math.PI * 0.5;

      const homeWest = makeWesternBuilding(11, 5.2, 8.5, woodLight, 'HERBERG', undefined, 0x5c3c24, false);
      homeWest.position.set(-38, 0, -26);
      homeWest.rotation.y = Math.PI * 0.5;
      g.add(stables, warehouse, wheelwright, homeEast, homeWest);

      // Authentic parked Conestoga covered wagons along St. Louis Main Street!
      const w1 = makeCoveredWagon();
      w1.position.set(-6.2, 0, 17);
      w1.rotation.y = 0.16;
      const w2 = makeCoveredWagon();
      w2.position.set(6.5, 0, -16);
      w2.rotation.y = Math.PI - 0.18;
      g.add(w1, w2);

      // Wooden horse water trough with dark glistening water surface!
      const trough = new THREE.Group();
      trough.position.set(-8.6, 0, 22.8);
      trough.rotation.y = Math.PI * 0.5;
      const tBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 0.95), postMat);
      tBase.position.y = 0.36;
      tBase.castShadow = true;
      const tWater = new THREE.Mesh(
        new THREE.PlaneGeometry(2.9, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x1d343b, roughness: 0.08, metalness: 0.65 })
      );
      tWater.rotation.x = -Math.PI * 0.5;
      tWater.position.y = 0.74;
      trough.add(tBase, tWater);
      g.add(trough);

      // Main Street wooden telegraph poles + sagging black wires crossing into town
      const telePts: THREE.Vector3[] = [];
      for (const tz of [28, 8, -12, -30]) {
        const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 8.2, 7), postMat);
        tp.position.set(-10.8, 4.1, tz);
        tp.castShadow = true;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), postMat);
        arm.position.set(-10.8, 7.6, tz);
        g.add(tp, arm);
        telePts.push(new THREE.Vector3(-10.8, 7.6, tz));
      }
      if (telePts.length >= 2) {
        const sagPts: THREE.Vector3[] = [];
        for (let i = 0; i < telePts.length - 1; i++) {
          const a = telePts[i];
          const b = telePts[i + 1];
          for (let s = 0; s <= 6; s++) {
            const f = s / 6;
            sagPts.push(new THREE.Vector3(a.x, a.y - Math.sin(f * Math.PI) * 0.75, a.z + (b.z - a.z) * f));
          }
        }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(sagPts), new THREE.LineBasicMaterial({ color: 0x1e1a18 })));
      }

      // Leaning wooden spoked wagon wheel prop beside Mr. Henry's porch
      const leanW = makeSpokedWheel(0.75, postMat);
      leanW.position.set(-8.9, 0.72, 23.9);
      leanW.rotation.set(0.15, 0.4, 0);
      g.add(leanW);

      // Stacked Poly Haven supply crates & real oak barrels near town entrance
      addCrateProp(g, -9.8, 0, 26.2, 0.35, 1.15);
      addCrateProp(g, -10.8, 0, 25.0, -0.2, 0.9);
      addBarrelProp(g, 9.8, 0, 25.8);
      addBarrelProp(g, 10.6, 0, 24.8);

      // Street lanterns with soft warm bloom glow along extended Main Street
      const ironPostMat = MaterialRegistry.getBrushedSteel(0x2d2926);
      for (const z of [-28, -14, 4, 22, 34]) {
        for (const x of [-7.5, 7.5]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 4.1, 8), ironPostMat);
          post.position.set(x, 2.05, z);
          post.castShadow = true;
          g.add(post);
          addLanternProp(g, x, 4.08, z, z === 4 || z === 22);
        }
      }

      const cf = makeCampfire(0, 0, -24);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'town' || lm.type === 'harbor') {
      const wallMat = lm.id === 'tunis_harbor' ? wallLight : lm.id === 'sonora_mission' ? adobeMat : woodLight;
      const arch = makeArchGate(lm.signboardText ?? lm.name, lm.subtitle, 16, 7.8);
      arch.position.set(0, 0, 22);
      g.add(arch);

      const mainB = makeWesternBuilding(
        13,
        6.8,
        10,
        wallMat,
        lm.id === 'tunis_harbor' ? 'BAZAAR' : lm.id === 'sonora_mission' ? 'MISSIEKERK' : 'HANDELSPOST',
        lm.name,
        0x543822,
        true
      );
      mainB.position.set(-12.5, 0, 0);
      mainB.rotation.y = Math.PI * 0.5;
      g.add(mainB);

      const sideB = makeWesternBuilding(11.5, 6.0, 9.5, wallMat, lm.id === 'new_orleans' ? 'SALOON' : 'MAGAZIJN');
      sideB.position.set(12.5, 0, -4);
      sideB.rotation.y = -Math.PI * 0.5;
      g.add(sideB);

      if (lm.type === 'harbor') {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.8, 22), woodDark);
        pier.position.set(-18, 0.6, 12);
        pier.receiveShadow = true;
        g.add(pier);
      }
      if (lm.id === 'tunis_harbor') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(5.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.55 })
        );
        dome.position.set(12, 6.2, -16);
        g.add(dome);
      }
      const cf = makeCampfire(0, 0, -14);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'fort' || lm.type === 'farm') {
      const arch = makeArchGate(lm.signboardText ?? lm.name, lm.subtitle, 15, 7.2);
      arch.position.set(0, 0, 20);
      g.add(arch);
      const wallPositions: [number, number, number, number][] = [
        [-28, 3.0, 0, 54],
        [28, 3.0, 0, 54],
      ];
      for (const [wx, wy, wz, len] of wallPositions) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.3, 6.0, len), woodDark);
        w.position.set(wx, wy, wz);
        w.castShadow = true;
        w.userData.solidCollider = { halfW: 0.65, halfD: len * 0.5, height: 6.0 };
        g.add(w);
      }
      const backW = new THREE.Mesh(new THREE.BoxGeometry(56, 6.0, 1.3), woodDark);
      backW.position.set(0, 3.0, -27);
      backW.userData.solidCollider = { halfW: 28, halfD: 0.65, height: 6.0 };
      g.add(backW);
      // 4 tall fort corner bastions / watchtowers!
      for (const [tx, tz] of [[-28, -27], [28, -27], [-28, 26], [28, 26]]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(5.5, 9.2, 5.5), woodDark);
        tower.position.set(tx, 4.6, tz);
        tower.castShadow = true;
        tower.userData.solidCollider = { halfW: 2.75, halfD: 2.75, height: 9.2 };
        g.add(tower);
      }

      const mainHall = makeWesternBuilding(14, 6.4, 10, woodLight, lm.name, lm.type === 'fort' ? 'GARNIZOEN' : 'HOOFDHOEVE', 0x543822, lm.type === 'fort');
      mainHall.position.set(0, 0, -8);
      g.add(mainHall);

      const cf = makeCampfire(0, 0, 7);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'pueblo') {
      // NO highway billboard arch! Authentic Apache stone-cairn & shield entrance totems.
      const beamMat = makeWoodPBRMaterial(0x5c3e26, 1, 2, 'weathered_plank_siding');
      const ropeMat = new THREE.MeshStandardMaterial({ color: 0xbea472, roughness: 0.94 });
      const shieldTex = TextureFactory.getTipiCanvasTexture();
      for (const side of [-1, 1]) {
        const cairn = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.15, 0),
          makeWallPBRMaterial(0x8c5b3e, 1, 1, 'red_sandstone_wall')
        );
        cairn.scale.set(1.2, 0.65, 1.1);
        cairn.position.set(side * 10.5, 0.45, 19.5);
        cairn.castShadow = true;
        const totemPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 5.2, 7), beamMat);
        totemPole.position.set(side * 10.5, 2.6, 19.5);
        totemPole.rotation.z = side * -0.05;
        totemPole.castShadow = true;
        const shield = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 0.75, 0.12, 16),
          new THREE.MeshStandardMaterial({ map: shieldTex, roughness: 0.92 })
        );
        shield.rotation.x = Math.PI * 0.5;
        shield.position.set(side * 10.5, 3.6, 19.72);
        const feathers = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.9, 6),
          new THREE.MeshStandardMaterial({ color: 0x9c2c22, roughness: 0.85 })
        );
        feathers.position.set(side * 10.5, 2.55, 19.75);
        feathers.rotation.z = Math.PI;
        g.add(cairn, totemPole, shield, feathers);
      }

      // Rich asymmetric terraced sun-baked terracotta southwestern adobe architecture!
      const darkDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e140e, roughness: 0.98 });
      const blanketColors = [0x9c2e24, 0x2b6e72, 0xc7913a];
      const tiers = [
        { w: 28, h: 5.4, d: 15, x: 0, y: 2.7, z: -8 },
        { w: 17, h: 4.8, d: 10.5, x: -3.2, y: 7.8, z: -10 },
        { w: 9.5, h: 4.0, d: 7.2, x: 1.5, y: 12.2, z: -11.5 },
        // Asymmetric flanking wing for natural Pueblo silhouette
        { w: 9.0, h: 4.6, d: 11.0, x: 14.5, y: 2.3, z: -2.0 },
      ];
      for (const [idx, t] of tiers.entries()) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), adobeMat);
        m.position.set(t.x, t.y, t.z);
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.solidCollider = { halfW: t.w * 0.5, halfD: t.d * 0.5, height: t.h };
        g.add(m);

        // Low rounded adobe parapet coping along roof edges
        const pH = 0.65;
        const frontP = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.25, pH, 0.55), adobeMat);
        frontP.position.set(t.x, t.y + t.h * 0.5 + pH * 0.4, t.z + t.d * 0.5 - 0.1);
        g.add(frontP);

        // Tapered adobe corner buttresses
        for (const bx of [-t.w * 0.49, t.w * 0.49]) {
          const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.92, t.h, 8), adobeMat);
          butt.position.set(t.x + bx, t.y, t.z + t.d * 0.46);
          butt.castShadow = true;
          g.add(butt);
        }

        // Protruding weathered wooden vigas (ceiling log beams!)
        for (let vx = -t.w * 0.42; vx <= t.w * 0.42; vx += 1.9) {
          const viga = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.35, 6), beamMat);
          viga.rotation.x = Math.PI * 0.5;
          viga.position.set(t.x + vx, t.y + t.h * 0.4, t.z + t.d * 0.5 + 0.48);
          viga.castShadow = true;
          g.add(viga);
        }

        // Deeply recessed shadowed doorways with heavy timber lintels (NO bright yellow stickers!)
        const doorCount = idx === 0 ? 3 : 2;
        for (let di = 0; di < doorCount; di++) {
          const dx = (di - (doorCount - 1) * 0.5) * (t.w * 0.3);
          const dFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.55, 0.24), beamMat);
          dFrame.position.set(t.x + dx, t.y - t.h * 0.5 + 1.28, t.z + t.d * 0.5 + 0.04);
          const hole = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.22, 0.28), darkDoorMat);
          hole.position.set(t.x + dx, t.y - t.h * 0.5 + 1.12, t.z + t.d * 0.5 + 0.08);
          g.add(dFrame, hole);
        }
        // Small deep-set dark timber pueblo window openings
        for (let wi = 0; wi < 2; wi++) {
          const wx = (wi === 0 ? -1 : 1) * (t.w * 0.26);
          const wHole = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.22), darkDoorMat);
          wHole.position.set(t.x + wx, t.y + 0.55, t.z + t.d * 0.5 + 0.06);
          const wLintel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.28), beamMat);
          wLintel.position.set(t.x + wx, t.y + 0.96, t.z + t.d * 0.5 + 0.1);
          g.add(wHole, wLintel);
        }

        // Draped woven Apache blankets over upper terrace parapets!
        if (idx === 0 || idx === 1) {
          const blank = new THREE.Mesh(
            new THREE.BoxGeometry(2.1, 1.55, 0.12),
            makeLinenMaterial(blanketColors[idx % blanketColors.length], 1, 1)
          );
          blank.position.set(t.x + (idx === 0 ? -7.2 : 3.2), t.y + t.h * 0.5 - 0.15, t.z + t.d * 0.5 + 0.28);
          g.add(blank);
        }
      }

      // Wooden Apache ramada shade pergola on the right first terrace
      for (const rx of [6.5, 11.2]) {
        for (const rz of [-12.0, -7.2]) {
          const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.3, 6), beamMat);
          rp.position.set(rx, 5.4 + 1.65, rz);
          rp.castShadow = true;
          g.add(rp);
        }
      }
      const ramadaRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 5.6), makeThatchMaterial(2, 2));
      ramadaRoof.position.set(8.85, 5.4 + 3.3, -9.6);
      ramadaRoof.castShadow = true;
      g.add(ramadaRoof);

      // Authentic multi-rung wooden pole ladders leaning against adobe walls!
      for (const [lx, lz, hLen] of [
        [-5.6, 0.8, 6.2],
        [4.8, 0.8, 6.2],
        [-2.2, -3.5, 5.6],
      ]) {
        const lGroup = new THREE.Group();
        lGroup.position.set(lx, hLen * 0.45, lz);
        lGroup.rotation.x = -0.26;
        for (const rx of [-0.36, 0.36]) {
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, hLen, 6), beamMat);
          rail.position.x = rx;
          rail.castShadow = true;
          lGroup.add(rail);
        }
        for (let r = -2.2; r <= 2.4; r += 0.65) {
          const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.78, 6), ropeMat);
          rung.rotation.z = Math.PI * 0.5;
          rung.position.y = r;
          lGroup.add(rung);
        }
        g.add(lGroup);
      }

      // Leather hide-drying rack & terracotta amphora pottery props near courtyard
      const rack = new THREE.Group();
      rack.position.set(-10.5, 0, 10.5);
      rack.rotation.y = 0.5;
      for (const rx of [-1.2, 1.2]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 6), beamMat);
        p.position.set(rx, 1.2, 0);
        rack.add(p);
      }
      const rTop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 6), beamMat);
      rTop.rotation.z = Math.PI * 0.5;
      rTop.position.y = 2.25;
      const hide = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 1.45, 0.06),
        makeLinenMaterial(0x9e734b, 1, 1)
      );
      hide.position.y = 1.4;
      rack.add(rTop, hide);
      g.add(rack);

      const potMat = new THREE.MeshStandardMaterial({ color: 0xa65c3a, roughness: 0.85, envMapIntensity: 0.28 });
      for (const [px, pz, sc] of [[6.2, 3.8, 1.0], [7.0, 4.4, 0.72], [-7.8, 3.2, 0.85]]) {
        const pot = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.18, 0),
          new THREE.Vector2(0.42, 0.35),
          new THREE.Vector2(0.24, 0.72),
          new THREE.Vector2(0.28, 0.88),
        ], 14), potMat);
        pot.scale.setScalar(sc);
        pot.position.set(px, 0, pz);
        pot.castShadow = true;
        g.add(pot);
      }

      // Dramatic stratified flat-topped red canyon mesas & boulders (~960 tris each, real 1K PBR rock maps!)
      const cliffMat = MaterialRegistry.getRock('canyon_cliff_rock', 0xd0895c);
      const cliffPlacements: [number, number, number, number, number][] = [
        [-38, -32, 16, 22, 0.45],
        [40, -30, 17, 24, -0.75],
        [-18, -46, 20, 28, 1.2],
        [18, -48, 18, 25, 2.4],
      ];
      for (let i = 0; i < cliffPlacements.length; i++) {
        const [cx, cz, rad, h, rot] = cliffPlacements[i];
        const cliff = new THREE.Mesh(buildMesaCliffGeometry(i + 2.1, rad, h), cliffMat);
        cliff.position.set(cx, -1.5, cz);
        cliff.rotation.y = rot;
        cliff.receiveShadow = true;
        g.add(cliff);
      }
      const bMat = MaterialRegistry.getRock('boulder_rock', 0xc97b52);
      for (const [bx, bz, sc, seed] of [
        [-23, 14, 3.2, 1.1],
        [24, 13, 2.9, 2.7],
        [-16, -2, 2.4, 4.2],
        [26, 3, 2.6, 5.5],
      ]) {
        const boulder = new THREE.Mesh(buildOrganicBoulderGeometry(seed, 2, sc, sc * 0.65, sc * 1.1), bMat);
        boulder.position.set(bx, -0.35, bz);
        boulder.receiveShadow = true;
        g.add(boulder);
      }

      for (const tx of [-19, 20]) {
        const tipi = makeTipi();
        tipi.position.set(tx, 0, 8.5);
        tipi.rotation.y = tx < 0 ? 0.55 : -0.55;
        g.add(tipi);
      }
      const cf = makeCampfire(0, 0, 9.5);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'camp') {
      const sign = makeSignboard(lm.signboardText ?? lm.name, lm.subtitle, 8.8, 2.4);
      sign.position.set(0, 4.0, 14);
      g.add(sign);
      const cf = makeCampfire(0, 0, 0);
      campfires.push(cf.visual);
      g.add(cf.group);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const tipi = makeTipi(0xd9c7a3, lm.id.includes('sioux') ? 0x3b6c8f : 0xb92b27);
        tipi.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 11);
        g.add(tipi);
      }
      return g;
    }

    if (lm.type === 'train_station') {
      const arch = makeArchGate(lm.signboardText ?? lm.name, lm.subtitle, 15, 7.0);
      arch.position.set(0, 0, 16);
      g.add(arch);
      const station = makeWesternBuilding(13, 5.6, 8.5, woodLight, lm.name, 'PACIFIC RAILROAD');
      station.position.set(0, 0, -10);
      g.add(station);
      const cf = makeCampfire(10, 0, 4);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'oil_field') {
      const sign = makeSignboard(lm.signboardText ?? lm.name, lm.subtitle, 9.2, 2.5);
      sign.position.set(0, 4.2, 18);
      g.add(sign);
      const derrickMat = new THREE.MeshStandardMaterial({ color: 0x262321, roughness: 0.85 });
      for (const [dx, dz] of [
        [-10, -6],
        [10, -8],
        [0, -14],
      ]) {
        const tower = new THREE.Mesh(new THREE.ConeGeometry(3.2, 15, 4, 1, true), derrickMat);
        tower.position.set(dx, 7.5, dz);
        tower.castShadow = true;
        g.add(tower);
        const fire = new THREE.Mesh(
          new THREE.ConeGeometry(2.0, 5.5, 9),
          new THREE.MeshBasicMaterial({ color: 0xff7b24 })
        );
        fire.position.set(dx, 1.5, dz + 2.5);
        fire.visible = lm.id === 'oil_valley';
        oilFires.push(fire);
        g.add(fire);
      }
      const pool = new THREE.Mesh(
        new THREE.CircleGeometry(14, 24),
        new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.1, metalness: 0.7 })
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.15;
      g.add(pool);
      return g;
    }

    if (lm.type === 'fortress' || lm.type === 'castle') {
      const arch = makeArchGate(lm.signboardText ?? lm.name, lm.subtitle, 16, 8.2);
      arch.position.set(0, 0, 22);
      g.add(arch);
      const isTunis = lm.id === 'kruger_bei_palace';
      const wallMat = isTunis ? wallLight : stoneMat;
      const keep = new THREE.Mesh(new THREE.BoxGeometry(24, 12, 18), wallMat);
      keep.position.set(0, 6, -8);
      keep.castShadow = true;
      keep.receiveShadow = true;
      g.add(keep);

      for (const tx of [-13, 13]) {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, isTunis ? 18 : 16, 14), wallMat);
        tower.position.set(tx, isTunis ? 9 : 8, -8);
        tower.castShadow = true;
        g.add(tower);
        if (isTunis) {
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(3.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
            new THREE.MeshStandardMaterial({ color: 0xd4a853, metalness: 0.7, roughness: 0.3 })
          );
          dome.position.set(tx, 18, -8);
          g.add(dome);
        }
      }
      if (isTunis) {
        const mainDome = new THREE.Mesh(
          new THREE.SphereGeometry(7.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.5 })
        );
        mainDome.position.set(0, 12, -8);
        g.add(mainDome);
      }
      const cf = makeCampfire(0, 0, 10);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'oasis') {
      const sign = makeSignboard(lm.signboardText ?? lm.name, lm.subtitle, 8.8, 2.4);
      sign.position.set(0, 4.0, 16);
      g.add(sign);
      const cf = makeCampfire(8, 0, 8);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    if (lm.type === 'lake') {
      const sign = makeSignboard(lm.signboardText ?? lm.name, lm.subtitle, 9.5, 2.5);
      sign.position.set(0, 4.5, 24);
      g.add(sign);
      const cliff = new THREE.Mesh(new THREE.IcosahedronGeometry(18, 2), stoneMat);
      cliff.scale.set(1.5, 1.1, 0.9);
      cliff.position.set(0, 8, -22);
      cliff.castShadow = true;
      g.add(cliff);
      const cave = new THREE.Mesh(
        new THREE.CylinderGeometry(4.2, 4.2, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0x0d0d10 })
      );
      cave.rotation.x = Math.PI * 0.5;
      cave.position.set(0, 3.0, -10);
      g.add(cave);
      return g;
    }

    if (lm.type === 'grave') {
      const sign = makeSignboard(lm.signboardText ?? lm.name, lm.subtitle, 9.6, 2.5);
      sign.position.set(0, 4.5, 14);
      g.add(sign);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.4, 3.2), stoneMat);
      plinth.position.y = 0.7;
      g.add(plinth);
      const crossMat = new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.5 });
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.2, 0.6), crossMat);
      vBar.position.y = 4.2;
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 0.55), crossMat);
      hBar.position.y = 5.4;
      g.add(vBar, hBar);
      const cf = makeCampfire(6, 0, 4);
      campfires.push(cf.visual);
      g.add(cf.group);
      return g;
    }

    // Mountains (Nugget-tsil, Duivelskop, Prayer Rock)
    const sign = makeSignboard(lm.signboardText ?? lm.name, lm.subtitle, 9.4, 2.6);
    sign.position.set(0, 4.8, 18);
    g.add(sign);
    const boulder = AssetLibrary.instance.getEnvModel('boulder_01');
    if (boulder) {
      const mtn = boulder.scene.clone(true);
      mtn.position.set(0, -1.5, -12);
      mtn.scale.set(16, 18, 14);
      mtn.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      g.add(mtn);
    } else {
      // Dramatic stratified canyon mesa / rocky granite peak (no smooth grey soccer-ball dome!)
      const isMesa = lm.region === 'canyons' || lm.region === 'llano' || lm.region === 'south_sonora' || lm.region === 'sahara';
      const peakGeo = buildMesaCliffGeometry(
        lm.id.length * 13 + 7,
        18 + (lm.id.length % 5) * 2,
        24 + (lm.id.length % 3) * 3
      );
      const peakMat = isMesa
        ? MaterialRegistry.getRock('canyon_cliff_rock', 0xc97048)
        : MaterialRegistry.getRock('boulder_rock', 0x7e786f);
      const peak = new THREE.Mesh(peakGeo, peakMat);
      peak.position.set(0, 10, -10);
      peak.castShadow = true;
      peak.receiveShadow = true;
      g.add(peak);
    }
    if (lm.id === 'prayer_rock') {
      const cf = makeCampfire(0, 0, 6);
      campfires.push(cf.visual);
      g.add(cf.group);
    }
    return g;
  }

  private static buildSteamTrain(): THREE.Group {
    const train = new THREE.Group();
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, metalness: 0.72, roughness: 0.34 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0x8f2420, roughness: 0.6 });
    const woodMat = makeWoodPBRMaterial(0x785032, 2, 1);

    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 7.2, 16), blackMat);
    boiler.rotation.x = Math.PI * 0.5;
    boiler.position.set(0, 2.3, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.4, 3.0), redMat);
    cab.position.set(0, 2.8, -4.4);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 2.2, 12), blackMat);
    stack.position.set(0, 4.1, 2.4);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe49e }));
    lamp.position.set(0, 2.6, 3.7);
    train.add(boiler, cab, stack, lamp);

    for (let i = 1; i <= 3; i++) {
      const car = new THREE.Mesh(
        new THREE.BoxGeometry(2.9, i === 1 ? 2.1 : 3.2, 7.6),
        i === 1 ? blackMat : woodMat
      );
      car.position.set(0, i === 1 ? 1.8 : 2.3, -i * 9.2 - 1.5);
      car.castShadow = true;
      train.add(car);
    }
    return train;
  }

  private static buildSteamboatDogfish(): { group: THREE.Group; wheel: THREE.Mesh } {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 19), makeWoodPBRMaterial(0x523724, 3, 1));
    hull.position.y = 1.0;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 3.2, 13.5),
      new THREE.MeshStandardMaterial({ color: 0xeee6d5, roughness: 0.72 })
    );
    deck.position.set(0, 3.5, 0.5);
    const stackMat = new THREE.MeshStandardMaterial({ color: 0x1e1f22, metalness: 0.7, roughness: 0.35 });
    for (const sx of [-1.6, 1.6]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 6.2, 12), stackMat);
      st.position.set(sx, 7.2, 4.2);
      boat.add(st);
    }
    const sign = makeSignboard('DOGFISH', 'ARKANSAS STEAMER', 6.2, 1.6, '#2e2118');
    sign.position.set(0, 5.4, 7.3);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 5.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xb92b27, roughness: 0.65 })
    );
    wheel.rotation.z = Math.PI * 0.5;
    wheel.position.set(0, 2.2, -9.8);
    boat.add(hull, deck, sign, wheel);
    return { group: boat, wheel };
  }
}
