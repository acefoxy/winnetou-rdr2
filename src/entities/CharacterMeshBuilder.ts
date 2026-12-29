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
  head: THREE.Group;
  coatSkirt: THREE.Mesh;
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

  // Anatomically proportioned sculpted legs with articulated knee pivots + tall weathered leather boots
  const makeLeg = (side: number): { leg: THREE.Group; knee: THREE.Group } => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.125, 0.86, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.28, 8, 14), pantsMat);
    thigh.position.y = -0.19;
    thigh.castShadow = true;

    const knee = new THREE.Group();
    knee.position.set(0, -0.36, 0);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 8, 14), bootMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    const bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.13, 6, 12), bootMat);
    bootFoot.rotation.x = Math.PI * 0.5;
    bootFoot.position.set(0, -0.42, 0.065);
    bootFoot.castShadow = true;
    knee.add(calf, bootFoot);

    leg.rotation.y = side * 0.08;
    leg.add(thigh, knee);
    return { leg, knee };
  };
  const { leg: leftLeg, knee: leftKnee } = makeLeg(-1);
  const { leg: rightLeg, knee: rightKnee } = makeLeg(1);
  body.add(leftLeg, rightLeg);

  // Pelvis / hips
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.185, 0.2, 18), pantsMat);
  hips.scale.set(1.12, 1.0, 0.74);
  hips.position.y = 0.88;
  body.add(hips);

  // Sculpted frontier torso (natural sloped shoulders — NO Playmobil shoulder balls!)
  const torsoPts = [
    new THREE.Vector2(0.155, 0.0),
    new THREE.Vector2(0.175, 0.12),
    new THREE.Vector2(0.215, 0.36),
    new THREE.Vector2(0.23, 0.49),
    new THREE.Vector2(0.175, 0.56),
    new THREE.Vector2(0.082, 0.62),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), coatMat);
  torso.scale.set(1.18, 1.0, 0.76);
  torso.rotation.y = Math.PI; // align waistcoat buttons / Apache yoke to +Z front
  torso.position.y = 0.88;
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // Raised coat collar / shoulder capelet (smooth organic silhouette)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.036, 8, 22), sleeveMat);
  collar.rotation.x = Math.PI * 0.5 + 0.12;
  collar.scale.set(1.25, 0.92, 1.0);
  collar.position.set(0, 1.44, -0.01);
  body.add(collar);

  // Split multi-panel duster coat / fringed buckskin hem (back + left/right flaps)
  const coatSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.245, 0.38, 18, 1, true, Math.PI * 0.18, Math.PI * 1.64),
    makeFabricMaterial(appearance.coatColor, 0.95, true, coatTex)
  );
  coatSkirt.scale.set(1.14, 1.0, 0.78);
  coatSkirt.rotation.y = Math.PI;
  coatSkirt.position.y = 0.72;
  (coatSkirt.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  coatSkirt.castShadow = true;
  body.add(coatSkirt);

  // Gunbelt with brass buckle, cartridge loops & leather pistol holster on right hip
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.028, 10, 24), bootMat);
  belt.rotation.x = Math.PI * 0.5 + 0.09;
  belt.scale.set(1.08, 0.76, 1.0);
  belt.position.set(0, 0.9, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.05, 0.03), brassMat);
  buckle.position.set(0, 0.89, 0.165);
  const holster = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.15, 6, 10), bootMat);
  holster.position.set(0.225, 0.75, 0.02);
  holster.rotation.z = -0.14;
  body.add(belt, buckle, holster);

  // Diagonal leather bandolier + knotted neckerchief
  const bandolier = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.019, 8, 24), bootMat);
  bandolier.position.set(0, 1.2, 0);
  bandolier.rotation.set(0.2, 0.62, 0.82);
  bandolier.scale.set(0.95, 1.12, 0.68);
  body.add(bandolier);

  if (!isApache) {
    const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.03, 10, 20), accentMat);
    bandana.rotation.x = Math.PI * 0.5 + 0.12;
    bandana.position.set(0, 1.48, 0.01);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.12, 8), accentMat);
    knot.rotation.x = Math.PI;
    knot.position.set(0, 1.41, 0.125);
    body.add(bandana, knot);
  } else {
    // Apache beaded shoulder mantle + brass chest pendant
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), brassMat);
    pendant.position.set(0, 1.29, 0.175);
    body.add(pendant);
  }

  // Smooth sculpted head with painted face UV map (eyes, brows, nose bridge, beard/war paint!)
  const head = new THREE.Group();
  head.position.set(0, 1.62, 0.01);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.14, 14), skinMat);
  neck.position.y = -0.1;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.122, 24, 18), faceMat);
  cranium.rotation.y = -Math.PI * 0.5; // put u=0.5 painted face center toward +Z forward
  cranium.scale.set(0.96, 1.08, 0.92);
  cranium.castShadow = true;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.048, 8), skinMat);
  nose.rotation.x = Math.PI * 0.5;
  nose.position.set(0, -0.008, 0.118);
  // Sculpted ears catching warm sunlit Subsurface Scattering!
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
    ear.scale.set(0.38, 1.05, 0.78);
    ear.position.set(side * 0.115, 0.005, -0.005);
    head.add(ear);
  }
  head.add(neck, cranium, nose);

  // Sculpted hair / long braided Apache hair
  if (isApache) {
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.24, 8, 14), hairMat);
    backHair.position.set(0, -0.1, -0.065);
    head.add(backHair);
    for (const side of [-1, 1]) {
      const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.28, 6, 10), hairMat);
      braid.position.set(side * 0.1, -0.14, 0.02);
      head.add(braid);
    }
  } else {
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.108, 0.06, 8, 14), hairMat);
    backHair.position.set(0, 0.02, -0.05);
    head.add(backHair);
  }

  if (appearance.beard) {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 10), hairMat);
    beard.scale.set(0.88, 0.7, 0.82);
    beard.position.set(0, -0.085, 0.048);
    head.add(beard);
  }

  const hat = makeSmoothHat(appearance);
  hat.position.set(0, 0.082, 0.0);
  head.add(hat);
  body.add(head);

  // Naturally bent two-segment articulated arms (upper arm + bent forearm, tucked neatly into shoulders!)
  const makeArm = (side: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.225, 1.385, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.22, 8, 12), sleeveMat);
    upper.position.set(side * 0.025, -0.12, 0);
    upper.rotation.z = side * 0.12;
    upper.castShadow = true;

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(side * 0.045, -0.25, 0);
    forearmPivot.rotation.x = -0.32; // relaxed natural Western elbow bend!
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.2, 8, 12), sleeveMat);
    forearm.position.y = -0.11;
    forearm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), skinMat);
    hand.position.y = -0.25;
    forearmPivot.add(forearm, hand);

    if (isApache) {
      // Subtle buckskin arm fringe strip
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.04, 10), accentMat);
      cuff.position.y = -0.21;
      forearmPivot.add(cuff);
    }
    arm.add(upper, forearmPivot);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const weaponMesh = new THREE.Group();
  weaponMesh.position.set(0.045, -0.44, 0.21);
  rightArm.add(weaponMesh);

  body.add(leftArm, rightArm);

  const setWeapon = (weaponId: WeaponId): void => {
    while (weaponMesh.children.length > 0) weaponMesh.remove(weaponMesh.children[0]);
    weaponMesh.add(buildWeaponGeometry(weaponId));
  };
  setWeapon(appearance.weapon ?? 'henrystutzen');

  // Grounded contact shadow decal for crisp boot/ground AO
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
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
  isAiming: boolean
): void {
  const t = performance.now() * 0.001;
  void elapsedOrDt;

  rig.contactShadow.visible = !isMounted;

  if (isMounted) {
    // Pelvis sits directly on saddle seat (no +0.36 hover!), legs straddle OUTWARD around flanks,
    // bent knees drop boots straight into brushed-steel stirrups!
    rig.leftLeg.position.x = -0.22;
    rig.rightLeg.position.x = 0.22;
    rig.leftLeg.rotation.set(-0.44, 0, -0.28);
    rig.rightLeg.rotation.set(-0.44, 0, 0.28);
    rig.leftKnee.rotation.x = 0.56;
    rig.rightKnee.rotation.x = 0.56;
    rig.coatSkirt.rotation.x = -0.22;
    rig.body.position.y = Math.sin(t * 9.5) * (speed > 1.5 ? 0.042 : 0.008);
    rig.leftArm.rotation.x = -0.66;
    rig.leftArm.rotation.z = 0.16;
    if (!isAiming) {
      rig.rightArm.rotation.x = -0.32;
      rig.rightArm.rotation.z = -0.08;
    }
  } else if (speed > 0.3) {
    rig.leftLeg.position.x = -0.125;
    rig.rightLeg.position.x = 0.125;
    rig.leftKnee.rotation.x = 0;
    rig.rightKnee.rotation.x = 0;
    rig.leftArm.rotation.z = 0;
    rig.rightArm.rotation.z = 0;
    const freq = speed > 6 ? 11 : 7;
    const amp = Math.min(0.62, speed * 0.085);
    rig.leftLeg.rotation.x = Math.sin(t * freq) * amp;
    rig.leftLeg.rotation.z = 0;
    rig.rightLeg.rotation.x = -Math.sin(t * freq) * amp;
    rig.rightLeg.rotation.z = 0;
    rig.leftArm.rotation.x = -Math.sin(t * freq) * amp * 0.65;
    if (!isAiming) rig.rightArm.rotation.x = Math.sin(t * freq) * amp * 0.55;
    rig.coatSkirt.rotation.x = 0.1 + Math.abs(Math.sin(t * freq)) * 0.12;
    rig.body.position.y = isCrouching ? -0.34 : Math.abs(Math.sin(t * freq)) * 0.05;
  } else {
    rig.leftLeg.position.x = -0.125;
    rig.rightLeg.position.x = 0.125;
    rig.leftKnee.rotation.x *= 0.8;
    rig.rightKnee.rotation.x *= 0.8;
    rig.leftLeg.rotation.x *= 0.85;
    rig.leftLeg.rotation.z *= 0.85;
    rig.rightLeg.rotation.x *= 0.85;
    rig.rightLeg.rotation.z *= 0.85;
    rig.leftArm.rotation.x *= 0.85;
    rig.leftArm.rotation.z *= 0.8;
    if (!isAiming) {
      rig.rightArm.rotation.x *= 0.85;
      rig.rightArm.rotation.z *= 0.8;
    }
    rig.coatSkirt.rotation.x *= 0.88;
    rig.body.position.y = (isCrouching ? -0.36 : 0) + Math.sin(t * 2.2) * 0.012;
  }

  if (isAiming) {
    rig.rightArm.rotation.x = -Math.PI * 0.45;
    rig.leftArm.rotation.x = -Math.PI * 0.32;
  }
}
