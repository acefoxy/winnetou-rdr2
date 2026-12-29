import * as THREE from 'three';
import { TextureFactory } from '../engine/TextureFactory';

export type BisonVariant = 'bull' | 'cow' | 'calf';

interface TorsoRing {
  z: number;
  yCenter: number;
  rx: number;
  ryTop: number;
  ryBot: number;
  shag: number;
}

// 18 anatomical cross-section rings from tail-root (-1.32) -> towering shoulder hump (+0.52) -> lowered neck (+1.38)
const BISON_RINGS: TorsoRing[] = [
  { z: -1.32, yCenter: 1.24, rx: 0.08, ryTop: 0.08, ryBot: 0.08, shag: 0.0 },
  { z: -1.18, yCenter: 1.26, rx: 0.28, ryTop: 0.24, ryBot: 0.28, shag: 0.01 },
  { z: -0.96, yCenter: 1.28, rx: 0.44, ryTop: 0.34, ryBot: 0.42, shag: 0.02 },
  { z: -0.72, yCenter: 1.30, rx: 0.50, ryTop: 0.36, ryBot: 0.48, shag: 0.02 },
  { z: -0.45, yCenter: 1.30, rx: 0.52, ryTop: 0.38, ryBot: 0.50, shag: 0.025 },
  { z: -0.18, yCenter: 1.32, rx: 0.55, ryTop: 0.44, ryBot: 0.52, shag: 0.03 },
  { z: 0.05, yCenter: 1.36, rx: 0.59, ryTop: 0.58, ryBot: 0.56, shag: 0.05 },
  { z: 0.26, yCenter: 1.40, rx: 0.64, ryTop: 0.72, ryBot: 0.62, shag: 0.075 },
  { z: 0.46, yCenter: 1.43, rx: 0.68, ryTop: 0.80, ryBot: 0.68, shag: 0.095 },
  { z: 0.64, yCenter: 1.42, rx: 0.68, ryTop: 0.78, ryBot: 0.70, shag: 0.10 },
  { z: 0.80, yCenter: 1.38, rx: 0.64, ryTop: 0.70, ryBot: 0.68, shag: 0.095 },
  { z: 0.94, yCenter: 1.32, rx: 0.57, ryTop: 0.56, ryBot: 0.62, shag: 0.085 },
  { z: 1.08, yCenter: 1.24, rx: 0.49, ryTop: 0.44, ryBot: 0.52, shag: 0.07 },
  { z: 1.20, yCenter: 1.18, rx: 0.40, ryTop: 0.34, ryBot: 0.42, shag: 0.05 },
  { z: 1.32, yCenter: 1.12, rx: 0.28, ryTop: 0.24, ryBot: 0.28, shag: 0.025 },
  { z: 1.40, yCenter: 1.10, rx: 0.10, ryTop: 0.09, ryBot: 0.09, shag: 0.0 },
];

let cachedTorsoGeo: THREE.BufferGeometry | null = null;
let cachedCapeGeo: THREE.BufferGeometry | null = null;

/**
 * Pure, cached continuous multi-ring lofted organic 3D bison torso/hump/cape/neck geometry.
 * No primitive stacked spheres! Guaranteed finite positions, normals, and UVs.
 */
export function buildBisonTorsoGeometry(): THREE.BufferGeometry {
  if (cachedTorsoGeo) return cachedTorsoGeo;

  const radialSegs = 20;
  const ringCount = BISON_RINGS.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < ringCount; i++) {
    const r = BISON_RINGS[i];
    const v = i / (ringCount - 1);
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const ang = u * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      // Slight dorsal ridge + organic shaggy wool displacement (never smooth plastic!)
      const dorsal = sa > 0.35 ? 1.0 + Math.pow(sa, 2.2) * 0.12 : 1.0;
      const tuft =
        r.shag *
        (0.5 + 0.5 * Math.sin(ang * 7.0 + i * 2.1)) *
        (sa < -0.2 ? 1.45 : 0.85);

      const ry = sa >= 0 ? r.ryTop * dorsal : r.ryBot;
      const x = ca * (r.rx + tuft * 0.72);
      const y = r.yCenter + sa * (ry + tuft);
      positions.push(x, y, r.z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + j + 1;
      const d = i * stride + j + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  cachedTorsoGeo = geo;
  return geo;
}

function getCapeGeo(): THREE.BufferGeometry {
  if (cachedCapeGeo) return cachedCapeGeo;
  // Shaggy hanging chest apron / shoulder fleece skirt ("pantalons")
  const g = new THREE.CylinderGeometry(0.52, 0.36, 0.62, 16, 4, true);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const ang = Math.atan2(pz, px);
    const jag = py < -0.1 ? Math.sin(ang * 9) * 0.09 + Math.cos(ang * 5) * 0.05 : 0;
    pos.setXYZ(i, px * (1.04 + jag * 0.4), py + jag, pz * 1.18);
  }
  g.computeVertexNormals();
  cachedCapeGeo = g;
  return g;
}

export interface BisonRig {
  bodyGroup: THREE.Group;
  headPivot: THREE.Group;
  legPivots: THREE.Group[];
  tailPivot: THREE.Group;
}

export function buildBisonMesh(variant: BisonVariant = 'cow'): BisonRig {
  const s = variant === 'bull' ? 1.38 : variant === 'calf' ? 0.70 : 1.08;
  const furMaps = TextureFactory.getBisonFurMaps();

  const torsoMat = new THREE.MeshStandardMaterial({
    map: furMaps.map,
    normalMap: furMaps.normalMap,
    roughnessMap: furMaps.roughnessMap,
    color: variant === 'calf' ? 0x9c6e4b : variant === 'bull' ? 0xd9cbbd : 0xebe0d4,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    map: furMaps.map,
    normalMap: furMaps.normalMap,
    color: variant === 'calf' ? 0x6b4528 : 0x26160e,
    roughness: 0.97,
    metalness: 0.0,
    side: THREE.DoubleSide,
    envMapIntensity: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a130f, roughness: 0.65, metalness: 0.05 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.38, metalness: 0.14 });
  const legRearMat = new THREE.MeshStandardMaterial({ color: 0x452b1a, roughness: 0.93 });

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(s);

  // Unified lofted muscular torso + towering shoulder hump + neck
  const torso = new THREE.Mesh(buildBisonTorsoGeometry(), torsoMat);
  torso.castShadow = variant === 'bull';
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Shaggy chest/shoulder mane skirt
  const cape = new THREE.Mesh(getCapeGeo(), capeMat);
  cape.position.set(0, 0.96, 0.66);
  cape.scale.set(1.06, 0.95, 1.0);
  bodyGroup.add(cape);

  // Articulated grazing head pivot (lowers gently when grazing!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.18, 1.24);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), capeMat);
  skull.scale.set(0.96, 1.08, 1.14);
  skull.position.set(0, 0.02, 0.14);
  skull.castShadow = variant === 'bull';

  // Broad fluffy brow crown
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), capeMat);
  crown.scale.set(1.1, 0.72, 0.85);
  crown.position.set(0, 0.26, 0.10);

  // Tapered dark leather muzzle & glossy eyes
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.38, 10), darkMat);
  muzzle.rotation.x = Math.PI * 0.5 + 0.38;
  muzzle.position.set(0, -0.18, 0.44);

  const chinBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.46, 8), capeMat);
  chinBeard.rotation.x = Math.PI + 0.2;
  chinBeard.position.set(0, -0.44, 0.22);

  // True curved tapered 3D horns (TubeGeometry along CatmullRomCurve3!)
  const hornScale = variant === 'bull' ? 1.0 : variant === 'calf' ? 0.28 : 0.72;
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.24, 0.14, 0.08),
      new THREE.Vector3(side * (0.24 + 0.20 * hornScale), 0.14 + 0.04 * hornScale, 0.06),
      new THREE.Vector3(side * (0.24 + 0.26 * hornScale), 0.14 + 0.22 * hornScale, 0.12),
      new THREE.Vector3(side * (0.24 + 0.18 * hornScale), 0.14 + 0.34 * hornScale, 0.18),
    ]);
    const horn = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 10, (variant === 'bull' ? 0.045 : 0.032) * hornScale, 7, false),
      hornMat
    );
    headPivot.add(horn);

    // Side ear & glossy dark eye
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), capeMat);
    ear.scale.set(1.2, 0.65, 0.5);
    ear.position.set(side * 0.34, 0.12, 0.0);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x0a0705, roughness: 0.15, metalness: 0.2 })
    );
    eye.position.set(side * 0.27, 0.03, 0.28);
    headPivot.add(ear, eye);
  }
  headPivot.add(skull, crown, muzzle, chinBeard);
  bodyGroup.add(headPivot);

  // 4 articulated 2-segment legs (muscular upper shaggy thigh/forearm + slim cannon bone + cloven hoof)
  const legPivots: THREE.Group[] = [];
  const legDefs: [number, number, boolean][] = [
    [-0.36, 0.56, true],
    [0.36, 0.56, true],
    [-0.31, -0.74, false],
    [0.31, -0.74, false],
  ];
  for (const [lx, lz, isFront] of legDefs) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.94, lz);
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isFront ? 0.20 : 0.16, 0.10, 0.52, 9),
      isFront ? capeMat : legRearMat
    );
    upper.position.y = -0.24;
    upper.castShadow = variant === 'bull';
    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.065, 0.42, 8),
      legRearMat
    );
    lower.position.y = -0.68;
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.12, 7), darkMat);
    hoof.position.y = -0.90;
    pivot.add(upper, lower, hoof);
    legPivots.push(pivot);
    bodyGroup.add(pivot);
  }

  // Tufted tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.24, -1.24);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.58, 6), legRearMat);
  stem.position.y = -0.28;
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 7), capeMat);
  tuft.scale.set(0.65, 1.5, 0.65);
  tuft.position.y = -0.60;
  tailPivot.add(stem, tuft);
  tailPivot.rotation.x = 0.22;
  bodyGroup.add(tailPivot);

  return { bodyGroup, headPivot, legPivots, tailPivot };
}
