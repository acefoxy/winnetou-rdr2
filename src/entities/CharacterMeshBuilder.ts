import * as THREE from 'three';
import { AssetLibrary } from '../engine/AssetLibrary';
import { TextureFactory } from '../engine/TextureFactory';
import type { CharacterAppearance, WeaponId } from '../types';

export const SHARED_CHAR_SUN_DIR = { value: new THREE.Vector3(0.82, 0.34, 0.32).normalize() };

function applySkinSSS(mat: THREE.MeshStandardMaterial, tintHex = 0xd96848, strength = 0.38): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = SHARED_CHAR_SUN_DIR;
    shader.uniforms.uSssColor = { value: new THREE.Color(tintHex) };
    shader.uniforms.uSssStrength = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vSssWorldNormal;\nvarying vec3 vSssWorldPos;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vSssWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
         vSssWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nuniform vec3 uSunDir;\nuniform vec3 uSssColor;\nuniform float uSssStrength;\nvarying vec3 vSssWorldNormal;\nvarying vec3 vSssWorldPos;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
         vec3 sssView = normalize(cameraPosition - vSssWorldPos);
         float backLight = pow(clamp(dot(sssView, -normalize(uSunDir)), 0.0, 1.0), 2.5);
         float rimLight = pow(1.0 - max(dot(normalize(vSssWorldNormal), sssView), 0.0), 2.2);
         reflectedLight.directDiffuse += uSssColor * (backLight * 0.65 + rimLight * 0.35) * uSssStrength;`
      );
  };
  mat.customProgramCacheKey = () => `rdr2_skin_sss_${tintHex}`;
}

export interface RiggedCharacter {
  group: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  head: THREE.Group;
  coatSkirt: THREE.Group;
  contactShadow: THREE.Mesh;
  weaponMesh: THREE.Group;
  setWeapon: (weaponId: WeaponId) => void;
}

function makeFabricMaterial(
  hex: string,
  roughness = 0.94,
  useLeatherNormal = true,
  map?: THREE.Texture
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: map ? 0xffffff : hex,
    roughness,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });
  if (map) mat.map = map;
  if (useLeatherNormal) {
    const tex =
      AssetLibrary.instance.getTextureSet('rough_linen') ??
      AssetLibrary.instance.getTextureSet('brown_leather') ??
      AssetLibrary.instance.getTextureSet('brown_mud_dry');
    if (tex?.normalMap) {
      mat.normalMap = tex.normalMap;
      mat.normalScale = new THREE.Vector2(0.32, 0.32);
    }
  }
  return mat;
}

function makeSmoothHat(appearance: CharacterAppearance): THREE.Group {
  const g = new THREE.Group();
  const hatMat = makeFabricMaterial(appearance.hatColor, 0.78, true);
  const bandMat = new THREE.MeshStandardMaterial({ color: appearance.accentColor, roughness: 0.55 });

  if (appearance.hatStyle === 'wide_brim') {
    // Authentic curved Stetson cowboy hat using LatheGeometry!
    const brimPts = [
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.18, 0.005),
      new THREE.Vector2(0.26, 0.025),
      new THREE.Vector2(0.295, 0.052),
      new THREE.Vector2(0.295, 0.062),
      new THREE.Vector2(0.18, 0.015),
      new THREE.Vector2(0.11, 0.008),
    ];
    const brim = new THREE.Mesh(new THREE.LatheGeometry(brimPts, 28), hatMat);
    brim.scale.set(0.95, 1.0, 1.15);
    brim.castShadow = true;

    const crownPts = [
      new THREE.Vector2(0.115, 0.0),
      new THREE.Vector2(0.125, 0.05),
      new THREE.Vector2(0.112, 0.13),
      new THREE.Vector2(0.088, 0.165),
      new THREE.Vector2(0.0, 0.15),
    ];
    const crown = new THREE.Mesh(new THREE.LatheGeometry(crownPts, 24), hatMat);
    crown.scale.set(0.96, 1.0, 1.12);
    crown.castShadow = true;

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.127, 0.026, 24), bandMat);
    band.position.y = 0.022;
    band.scale.set(0.98, 1.0, 1.13);
    g.add(brim, crown, band);
  } else if (appearance.hatStyle === 'sombrero') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.025, 28), hatMat);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.21, 22), hatMat);
    crown.position.y = 0.1;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.148, 0.028, 22), bandMat);
    band.position.y = 0.025;
    g.add(brim, crown, band);
  } else if (appearance.hatStyle === 'fur_cap') {
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.08, 8, 18), hatMat);
    cap.rotation.x = Math.PI * 0.5;
    cap.scale.set(1.02, 1.05, 0.85);
    cap.position.y = 0.05;
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 6, 10), hatMat);
    tail.position.set(0, -0.06, -0.18);
    tail.rotation.x = 0.35;
    g.add(cap, tail);
  } else if (appearance.hatStyle === 'bowler') {
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 10, 24), hatMat);
    brim.rotation.x = Math.PI * 0.5;
    brim.scale.set(0.95, 1.12, 0.45);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.132, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hatMat);
    dome.position.y = 0.01;
    dome.scale.set(0.96, 1.08, 1.08);
    g.add(brim, dome);
  } else if (appearance.hatStyle === 'turban') {
    const turb = new THREE.Mesh(new THREE.SphereGeometry(0.175, 22, 16), hatMat);
    turb.scale.set(1.06, 0.72, 1.08);
    turb.position.y = 0.055;
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.032, 10, 24), bandMat);
    sash.rotation.x = Math.PI * 0.5 - 0.18;
    sash.position.y = 0.04;
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.9, roughness: 0.18 }));
    jewel.position.set(0, 0.07, 0.165);
    g.add(turb, sash, jewel);
  } else if (appearance.hatStyle === 'apache_headband' || appearance.hatStyle === 'feather') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.132, 0.052, 24), bandMat);
    band.position.y = 0.01;
    g.add(band);
    const count = appearance.hatStyle === 'feather' ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const feather = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.018, 0.22, 5, 8),
        new THREE.MeshStandardMaterial({ color: i === 0 ? 0xf5f0e6 : 0xb92b27, roughness: 0.65 })
      );
      feather.scale.set(0.55, 1.0, 1.25);
      feather.position.set((i - (count - 1) * 0.5) * 0.052, 0.13, -0.11);
      feather.rotation.x = -0.45;
      feather.rotation.z = (i - (count - 1) * 0.5) * -0.18;
      g.add(feather);
    }
  }
  return g;
}

function buildWeaponGeometry(weaponId: WeaponId): THREE.Group {
  const g = new THREE.Group();
  const brushed = TextureFactory.getBrushedSteelMaps();
  const steel = new THREE.MeshStandardMaterial({
    color: 0x9aa2ab,
    map: brushed.map,
    normalMap: brushed.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: brushed.roughnessMap,
    metalnessMap: brushed.metalnessMap,
    metalness: 0.92,
    roughness: 0.34,
  });
  const silver = new THREE.MeshStandardMaterial({
    color: 0xeef3f8,
    normalMap: brushed.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: brushed.roughnessMap,
    metalness: 0.96,
    roughness: 0.16,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xd9aa4c,
    normalMap: brushed.normalMap,
    normalScale: new THREE.Vector2(0.4, 0.4),
    metalness: 0.88,
    roughness: 0.28,
  });
  const wood = new THREE.MeshStandardMaterial({
    color: 0x5c361d,
    aoMap: TextureFactory.getWeatheredAOMap('timber'),
    aoMapIntensity: 0.45,
    roughness: 0.78,
  });

  if (weaponId === 'fists') return g;
  if (weaponId === 'binoculars') {
    for (const bx of [-0.045, 0.045]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.14, 10), steel);
      tube.rotation.x = Math.PI * 0.5;
      tube.position.x = bx;
      g.add(tube);
    }
    return g;
  }
  if (weaponId === 'bowie_knife') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.12, 10), wood);
    handle.rotation.x = Math.PI * 0.5;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.016), brass);
    guard.position.z = 0.06;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.042, 0.3), silver);
    blade.position.z = 0.22;
    g.add(handle, guard, blade);
    return g;
  }
  if (weaponId === 'tomahawk') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.46, 10), wood);
    handle.rotation.x = Math.PI * 0.5;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.11), steel);
    head.position.set(0, 0.06, 0.18);
    g.add(handle, head);
    return g;
  }
  if (weaponId === 'lasso') {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.022, 8, 22),
      new THREE.MeshStandardMaterial({ color: 0xc9ad76, roughness: 0.88 })
    );
    g.add(coil);
    return g;
  }
  if (weaponId === 'bow') {
    const bowArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.022, 8, 20, Math.PI * 1.15),
      wood
    );
    bowArc.rotation.z = Math.PI * 0.42;
    bowArc.rotation.y = Math.PI * 0.5;
    const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6), wood);
    arrow.rotation.x = Math.PI * 0.5;
    arrow.position.z = 0.24;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 6), steel);
    tip.rotation.x = Math.PI * 0.5;
    tip.position.z = 0.55;
    g.add(bowArc, arrow, tip);
    return g;
  }
  if (weaponId === 'smoke_pouch') {
    const pouch = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x6f7a82, roughness: 0.9 })
    );
    g.add(pouch);
    return g;
  }
  if (weaponId === 'colt_revolver') {
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.09, 5, 8), wood);
    grip.rotation.x = -0.35;
    const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 10), steel);
    cylinder.rotation.x = Math.PI * 0.5;
    cylinder.position.set(0, 0.06, 0.05);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.22, 10), steel);
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.065, 0.16);
    g.add(grip, cylinder, barrel);
    return g;
  }

  // Iconic rifles: Henrystutzen (brass receiver), Berendoder (double heavy barrels), Zilverbuks (silver!)
  const len = weaponId === 'baerentoeter' ? 1.15 : weaponId === 'silberbuechse' ? 1.08 : 0.96;
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.092, len * 0.36), wood);
  stock.position.set(0, -0.025, -len * 0.14);
  stock.rotation.x = -0.14;
  const receiver = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.072, 0.16),
    weaponId === 'henrystutzen' ? brass : weaponId === 'silberbuechse' ? silver : steel
  );
  receiver.position.set(0, 0.02, 0.06);
  const barrelMat = weaponId === 'silberbuechse' ? silver : steel;
  if (weaponId === 'baerentoeter' || weaponId === 'silberbuechse') {
    for (const bx of [-0.018, 0.018]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, len * 0.68, 10), barrelMat);
      b.rotation.x = Math.PI * 0.5;
      b.position.set(bx, 0.036, len * 0.35);
      g.add(b);
    }
  } else {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, len * 0.66, 10), barrelMat);
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.036, len * 0.35);
    g.add(barrel);
  }
  g.add(stock, receiver);
  return g;
}

export function buildCharacterMesh(appearance: CharacterAppearance): RiggedCharacter {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const hScale = appearance.heightScale ?? 1;
  const wScale = appearance.widthScale ?? 1;
  group.scale.set(wScale, hScale, wScale);

  const isApache = appearance.hatStyle === 'apache_headband' || appearance.hatStyle === 'feather';
  const coatTex = TextureFactory.getFabricCoatTexture(
    appearance.coatColor,
    appearance.accentColor,
    isApache
  );
  const faceTex = TextureFactory.getFaceTexture(
    appearance.skinColor,
    appearance.hairColor,
    appearance.beard,
    isApache
  );

  const skinMat = new THREE.MeshStandardMaterial({
    color: appearance.skinColor,
    roughness: 0.74,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  applySkinSSS(skinMat, 0xd86644, 0.45);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.74,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  applySkinSSS(faceMat, 0xd86644, 0.32);
  const coatMat = makeFabricMaterial(appearance.coatColor, 0.94, true, coatTex);
  coatMat.aoMap = TextureFactory.getWeatheredAOMap('fabric');
  coatMat.aoMapIntensity = 0.48;
  const sleeveMat = makeFabricMaterial(appearance.coatColor, 0.94, true);
  sleeveMat.aoMap = TextureFactory.getWeatheredAOMap('fabric');
  sleeveMat.aoMapIntensity = 0.42;
  const pantsMat = makeFabricMaterial(appearance.pantsColor, 0.95, true);
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x2c1c12,
    aoMap: TextureFactory.getWeatheredAOMap('leather'),
    aoMapIntensity: 0.55,
    roughness: 0.68,
    metalness: 0.04,
    envMapIntensity: 0.36,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: appearance.accentColor,
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: appearance.hairColor,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.2,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99c42, metalness: 0.85, roughness: 0.32 });

  // Anatomically proportioned 1:7.8 adult legs & Western riding boots (pelvisLocalY = 0.94)
  const makeLeg = (side: number): { leg: THREE.Group; knee: THREE.Group } => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.105, 0.94, 0);

    const thighGeo = new THREE.CylinderGeometry(0.078, 0.058, 0.44, 12);
    thighGeo.translate(0, -0.22, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = true;
    thigh.receiveShadow = true;

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), pantsMat);
    kneeCap.position.set(0, -0.44, 0.008);

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);

    const calfGeo = new THREE.CylinderGeometry(0.056, 0.042, 0.42, 12);
    calfGeo.translate(0, -0.21, 0);
    const calf = new THREE.Mesh(calfGeo, bootMat);
    calf.castShadow = true;
    calf.receiveShadow = true;

    // Shaped Western riding boot: vamp + tapered toe + distinct riding heel
    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.062, 0.19), bootMat);
    bootFoot.position.set(0, -0.455, 0.05);
    bootFoot.castShadow = true;
    const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), bootMat);
    bootToe.scale.set(0.95, 0.72, 1.35);
    bootToe.position.set(0, -0.46, 0.145);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.036, 0.068), bootMat);
    heel.position.set(0, -0.482, -0.02);
    knee.add(calf, bootFoot, bootToe, heel);

    leg.rotation.y = side * 0.05;
    leg.add(thigh, kneeCap, knee);
    return { leg, knee };
  };
  const { leg: leftLeg, knee: leftKnee } = makeLeg(-1);
  const { leg: rightLeg, knee: rightKnee } = makeLeg(1);
  body.add(leftLeg, rightLeg);

  // Narrow athletic pelvis / hips (0.31m wide, 0.21m deep)
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.146, 0.15, 18), pantsMat);
  hips.scale.set(1.08, 1.0, 0.72);
  hips.position.y = 0.94;
  body.add(hips);

  // Heroic V-taper adult torso (waist 0.30m -> shoulders 0.44m, trapezius into neck)
  const torsoPts = [
    new THREE.Vector2(0.132, 0.0),
    new THREE.Vector2(0.138, 0.12),
    new THREE.Vector2(0.168, 0.28),
    new THREE.Vector2(0.205, 0.44),
    new THREE.Vector2(0.195, 0.52),
    new THREE.Vector2(0.128, 0.57),
    new THREE.Vector2(0.056, 0.62),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), coatMat);
  torso.scale.set(1.12, 1.0, 0.68);
  torso.rotation.y = Math.PI;
  torso.position.y = 0.94;
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // Inner shirt/waistcoat front vest panel & coat lapels (breaks up flat cylinder look)
  const vestColor = isApache ? appearance.accentColor : '#3e3328';
  const vestMat = makeFabricMaterial(vestColor, 0.92, true);
  const vestPanel = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.44, 0.05), vestMat);
  vestPanel.position.set(0, 1.21, 0.118);
  body.add(vestPanel);
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.24, 0.032), sleeveMat);
    lapel.position.set(side * 0.072, 1.35, 0.13);
    lapel.rotation.set(-0.08, side * -0.22, side * 0.24);
    body.add(lapel);
  }

  // Raised coat collar / shoulder capelet
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.028, 8, 22), sleeveMat);
  collar.rotation.x = Math.PI * 0.5 + 0.14;
  collar.scale.set(1.22, 0.88, 1.0);
  collar.position.set(0, 1.5, -0.008);
  body.add(collar);

  // Two split hanging duster coat tails + back vent panel (NO Playmobil bell-skirt!)
  const coatSkirt = new THREE.Group();
  coatSkirt.position.y = 0.94;
  const tailMat = makeFabricMaterial(appearance.coatColor, 0.95, true, coatTex);
  tailMat.side = THREE.DoubleSide;
  const backTail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.028), tailMat);
  backTail.position.set(0, -0.18, -0.108);
  backTail.rotation.x = 0.06;
  backTail.castShadow = true;
  coatSkirt.add(backTail);
  for (const side of [-1, 1]) {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.38, 0.028), tailMat);
    tail.position.set(side * 0.12, -0.19, -0.01);
    tail.rotation.y = side * 0.38;
    tail.rotation.z = side * -0.06;
    tail.castShadow = true;
    coatSkirt.add(tail);
  }
  body.add(coatSkirt);

  // Gunbelt with brass buckle & leather pistol holster on right hip
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 10, 24), bootMat);
  belt.rotation.x = Math.PI * 0.5 + 0.08;
  belt.scale.set(1.06, 0.72, 1.0);
  belt.position.set(0, 0.945, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.042, 0.026), brassMat);
  buckle.position.set(0, 0.935, 0.128);
  const holster = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 6, 10), bootMat);
  holster.position.set(0.19, 0.80, 0.01);
  holster.rotation.z = -0.12;
  body.add(belt, buckle, holster);

  // Diagonal leather bandolier + knotted neckerchief
  const bandolier = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 24), bootMat);
  bandolier.position.set(0, 1.24, 0);
  bandolier.rotation.set(0.18, 0.62, 0.82);
  bandolier.scale.set(0.92, 1.08, 0.62);
  body.add(bandolier);

  if (!isApache) {
    const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.024, 10, 20), accentMat);
    bandana.rotation.x = Math.PI * 0.5 + 0.14;
    bandana.position.set(0, 1.535, 0.008);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.1, 8), accentMat);
    knot.rotation.x = Math.PI;
    knot.position.set(0, 1.47, 0.105);
    body.add(bandana, knot);
  } else {
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), brassMat);
    pendant.position.set(0, 1.33, 0.148);
    body.add(pendant);
  }

  // Sculpted realistic adult head (~0.215m tall, cranium + jaw/chin + brow ridge)
  const head = new THREE.Group();
  head.position.set(0, 1.68, 0.01);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.14, 14), skinMat);
  neck.position.y = -0.1;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.098, 22, 16), faceMat);
  cranium.rotation.y = -Math.PI * 0.5;
  cranium.scale.set(0.9, 1.04, 0.98);
  cranium.castShadow = true;
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.074, 16, 12), skinMat);
  jaw.scale.set(0.86, 0.92, 0.94);
  jaw.position.set(0, -0.052, 0.015);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.032), skinMat);
  brow.position.set(0, 0.026, 0.088);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.044, 8), skinMat);
  nose.rotation.x = Math.PI * 0.5;
  nose.position.set(0, -0.008, 0.104);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
    ear.scale.set(0.36, 1.05, 0.72);
    ear.position.set(side * 0.088, 0.004, -0.006);
    head.add(ear);
  }
  head.add(neck, cranium, jaw, brow, nose);

  // Sculpted hair / long braided Apache hair
  if (isApache) {
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.24, 8, 14), hairMat);
    backHair.position.set(0, -0.09, -0.055);
    head.add(backHair);
    for (const side of [-1, 1]) {
      const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.26, 6, 10), hairMat);
      braid.position.set(side * 0.082, -0.13, 0.02);
      head.add(braid);
    }
  } else {
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 0.05, 8, 14), hairMat);
    backHair.position.set(0, 0.015, -0.042);
    head.add(backHair);
  }

  if (appearance.beard) {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), hairMat);
    beard.scale.set(0.84, 0.68, 0.8);
    beard.position.set(0, -0.074, 0.042);
    head.add(beard);
  }

  const hat = makeSmoothHat(appearance);
  hat.scale.setScalar(0.84);
  hat.position.set(0, 0.068, 0.0);
  hat.rotation.x = -0.05;
  head.add(hat);
  body.add(head);

  // Anatomically tapered articulated arms with elbow pivots & sculpted hands (no sphere balls!)
  const makeArm = (side: number): { arm: THREE.Group; elbow: THREE.Group } => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.205, 1.44, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), sleeveMat);
    const upperGeo = new THREE.CylinderGeometry(0.056, 0.046, 0.3, 10);
    upperGeo.translate(0, -0.15, 0);
    const upper = new THREE.Mesh(upperGeo, sleeveMat);
    upper.castShadow = true;

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.3, 0);
    elbow.rotation.x = -0.26;

    const forearmGeo = new THREE.CylinderGeometry(0.046, 0.035, 0.28, 10);
    forearmGeo.translate(0, -0.14, 0);
    const forearm = new THREE.Mesh(forearmGeo, sleeveMat);
    forearm.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.034, 10), isApache ? accentMat : bootMat);
    cuff.position.y = -0.26;

    // Sculpted palm + thumb + curled fingers
    const hand = new THREE.Group();
    hand.position.y = -0.305;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.068, 0.058), skinMat);
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.045, 0.05), skinMat);
    fingers.position.set(side * -0.008, -0.042, 0.012);
    fingers.rotation.z = side * -0.28;
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.036, 0.02), skinMat);
    thumb.position.set(side * -0.01, -0.008, 0.034);
    thumb.rotation.x = -0.4;
    hand.add(palm, fingers, thumb);

    elbow.add(forearm, cuff, hand);
    arm.add(shoulder, upper, elbow);
    return { arm, elbow };
  };
  const { arm: leftArm, elbow: leftElbow } = makeArm(-1);
  const { arm: rightArm, elbow: rightElbow } = makeArm(1);

  const weaponMesh = new THREE.Group();
  weaponMesh.position.set(0.01, -0.31, 0.06);
  rightElbow.add(weaponMesh);

  body.add(leftArm, rightArm);

  const setWeapon = (weaponId: WeaponId): void => {
    while (weaponMesh.children.length > 0) weaponMesh.remove(weaponMesh.children[0]);
    weaponMesh.add(buildWeaponGeometry(weaponId));
  };
  setWeapon(appearance.weapon ?? 'fists');

  // Grounded contact shadow decal for crisp boot/ground AO
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.85),
    new THREE.MeshBasicMaterial({
      map: TextureFactory.getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  contact.rotation.x = -Math.PI * 0.5;
  contact.position.y = 0.03;
  group.add(contact);

  // Ensure uv1 exists for Three.js 0.172 aoMap sampling
  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      TextureFactory.ensureAOChannel((o as THREE.Mesh).geometry);
    }
  });

  return {
    group,
    body,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    head,
    coatSkirt,
    contactShadow: contact,
    weaponMesh,
    setWeapon,
  };
}

export function animateCharacter(
  rig: RiggedCharacter,
  elapsedOrDt: number,
  speed: number,
  isMounted: boolean,
  isCrouching: boolean,
  isAiming: boolean,
  isSwimming = false
): void {
  const t = performance.now() * 0.001;
  void elapsedOrDt;

  rig.contactShadow.visible = !isMounted && !isSwimming;

  if (isSwimming) {
    // Prone swimming stroke (used in the epic Intschu-tschuna river crossing ordeal!)
    rig.body.rotation.x = 1.15;
    rig.body.position.y = -0.18 + Math.sin(t * 4.5) * 0.06;
    const stroke = Math.sin(t * 6.5);
    rig.leftArm.rotation.set(-1.35 + stroke * 0.85, 0, 0.28);
    rig.rightArm.rotation.set(-1.35 - stroke * 0.85, 0, -0.28);
    rig.leftElbow.rotation.x = -0.25;
    rig.rightElbow.rotation.x = -0.25;
    rig.leftLeg.rotation.set(stroke * 0.42, 0, 0);
    rig.rightLeg.rotation.set(-stroke * 0.42, 0, 0);
    rig.leftKnee.rotation.set(0.28, 0, 0);
    rig.rightKnee.rotation.set(0.28, 0, 0);
    rig.coatSkirt.rotation.x = 0.35;
    return;
  }

  if (isMounted) {
    // Ground-truth equestrian pose matched to Horse.glb (spineTopY=1.65, halfWidth=0.33, stirrups at y=1.06)
    rig.body.rotation.x = 0.09;
    rig.body.position.y = Math.sin(t * 9.5) * (speed > 1.5 ? 0.04 : 0.006);
    rig.leftLeg.position.x = -0.155;
    rig.rightLeg.position.x = 0.155;
    rig.leftLeg.rotation.set(-0.56, 0.14, -0.46);
    rig.rightLeg.rotation.set(-0.56, -0.14, 0.46);
    rig.leftKnee.rotation.set(0.76, 0, 0.24);
    rig.rightKnee.rotation.set(0.76, 0, -0.24);
    rig.coatSkirt.rotation.x = 0.26;
    rig.leftArm.rotation.set(-0.62, 0, 0.14);
    rig.leftElbow.rotation.x = -0.42;
    if (!isAiming) {
      rig.rightArm.rotation.set(-0.28, 0, -0.1);
      rig.rightElbow.rotation.x = -0.48;
    }
  } else if (speed > 0.3) {
    rig.body.rotation.x = isCrouching ? 0.22 : 0.04;
    rig.leftLeg.position.x = -0.105;
    rig.rightLeg.position.x = 0.105;
    const freq = speed > 6 ? 10.5 : 6.8;
    const amp = Math.min(0.58, speed * 0.08);
    const swing = Math.sin(t * freq);
    rig.leftLeg.rotation.set(swing * amp, 0.05, 0);
    rig.rightLeg.rotation.set(-swing * amp, -0.05, 0);
    rig.leftKnee.rotation.set(Math.max(0, -swing * amp * 0.65), 0, 0);
    rig.rightKnee.rotation.set(Math.max(0, swing * amp * 0.65), 0, 0);
    rig.leftArm.rotation.set(-swing * amp * 0.58, 0, 0.06);
    rig.leftElbow.rotation.x = -0.35;
    if (!isAiming) {
      rig.rightArm.rotation.set(swing * amp * 0.48, 0, -0.06);
      rig.rightElbow.rotation.x = -0.35;
    }
    rig.coatSkirt.rotation.x = 0.12 + Math.abs(swing) * 0.1;
    rig.body.position.y = isCrouching ? -0.3 : Math.abs(swing) * 0.04;
  } else {
    rig.body.rotation.x = isCrouching ? 0.24 : 0;
    rig.leftLeg.position.x = -0.105;
    rig.rightLeg.position.x = 0.105;
    rig.leftKnee.rotation.set(isCrouching ? 0.48 : 0, 0, 0);
    rig.rightKnee.rotation.set(isCrouching ? 0.48 : 0, 0, 0);
    rig.leftLeg.rotation.set(isCrouching ? -0.26 : 0, 0.05, 0);
    rig.rightLeg.rotation.set(isCrouching ? -0.26 : 0, -0.05, 0);
    rig.leftArm.rotation.set(0, 0, 0.05);
    rig.leftElbow.rotation.x = -0.24;
    if (!isAiming) {
      rig.rightArm.rotation.set(0, 0, -0.05);
      rig.rightElbow.rotation.x = -0.24;
    }
    rig.coatSkirt.rotation.x *= 0.88;
    rig.body.position.y = (isCrouching ? -0.3 : 0) + Math.sin(t * 2.2) * 0.008;
  }

  if (isAiming) {
    rig.rightArm.rotation.set(-Math.PI * 0.44, 0, -0.05);
    rig.rightElbow.rotation.x = -0.14;
    rig.leftArm.rotation.set(-Math.PI * 0.34, 0.18, 0.12);
    rig.leftElbow.rotation.x = -0.4;
  }
}
