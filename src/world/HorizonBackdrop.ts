import * as THREE from 'three';
import type { LightingMood, RegionId } from '../types';

interface HorizonPalette {
  nearLit: string;
  nearShadow: string;
  farLit: string;
  farShadow: string;
  snow: string;
  haze: string;
  nearHazeMix: number;
  farHazeMix: number;
}

function getHorizonPalette(regionId: RegionId, mood: LightingMood): HorizonPalette {
  const mesaMode =
    regionId === 'canyons' ||
    regionId === 'llano' ||
    regionId === 'south_sonora' ||
    regionId === 'sahara';

  if (mesaMode) {
    if (mood === 'moody_overcast') {
      return {
        nearLit: '#8d624d',
        nearShadow: '#4a3533',
        farLit: '#8b7369',
        farShadow: '#55494a',
        snow: '#b08972',
        haze: '#7e8389',
        nearHazeMix: 0.45,
        farHazeMix: 0.68,
      };
    }
    return {
      nearLit: '#b8653f',
      nearShadow: '#5c352d',
      farLit: '#c9835b',
      farShadow: '#6b4540',
      snow: '#d99262',
      haze: '#dfa878',
      nearHazeMix: 0.22,
      farHazeMix: 0.50,
    };
  }

  if (mood === 'moody_overcast') {
    return {
      nearLit: '#606b74',
      nearShadow: '#343d48',
      farLit: '#687482',
      farShadow: '#44505e',
      snow: '#c2cad1',
      haze: '#7a8591',
      nearHazeMix: 0.48,
      farHazeMix: 0.70,
    };
  }

  return {
    nearLit: regionId === 'rockies' ? '#6d7379' : '#7e7665',
    nearShadow: regionId === 'rockies' ? '#364150' : '#404a59',
    farLit: '#627082',
    farShadow: '#384658',
    snow: '#eae6dd',
    haze: '#cfc6b4',
    nearHazeMix: 0.18,
    farHazeMix: 0.42,
  };
}

const HORIZON_VERT = /* glsl */ `
  attribute float aNormH;
  varying float vNormH;
  varying float vAngle;
  varying vec3 vWorldNormal;

  void main() {
    vNormH = aNormH;
    vAngle = atan(position.z, position.x);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HORIZON_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uLitColor;
  uniform vec3 uShadowColor;
  uniform vec3 uSnowColor;
  uniform vec3 uHazeColor;
  uniform float uHazeMix;
  uniform float uMesaMode;

  varying float vNormH;
  varying float vAngle;
  varying vec3 vWorldNormal;

  void main() {
    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) N = -N;

    float ridges =
      sin(vAngle * 68.0 + vNormH * 22.0) * 0.24 +
      cos(vAngle * 136.0 - vNormH * 36.0) * 0.14;

    float ndl = clamp(dot(N, normalize(uSunDir)) * 0.75 + 0.32 + ridges, 0.0, 1.0);
    vec3 col = mix(uShadowColor, uLitColor, smoothstep(0.12, 0.88, ndl));

    if (uMesaMode > 0.5) {
      float strata = sin(vNormH * 44.0) * 0.08 + sin(vNormH * 92.0) * 0.04;
      col *= (1.0 + strata);
      float rim = smoothstep(0.76, 0.96, vNormH) * smoothstep(0.35, 0.85, ndl);
      col = mix(col, uSnowColor, rim * 0.42);
    } else {
      vec3 foothillTint = mix(uShadowColor, vec3(0.16, 0.21, 0.15), 0.42);
      float foothill = smoothstep(0.38, 0.08, vNormH);
      col = mix(col, foothillTint, foothill * 0.55);

      float snow = smoothstep(0.74, 0.96, vNormH + ridges * 0.35) * smoothstep(0.28, 0.80, ndl);
      col = mix(col, uSnowColor, snow * 0.65);
    }

    float baseHaze = smoothstep(0.38, 0.0, vNormH) * 0.65;
    float totalHaze = clamp(uHazeMix + baseHaze * (1.0 - uHazeMix), 0.0, 0.96);
    col = mix(col, uHazeColor, totalHaze);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function makeRidgeRing(
  radius: number,
  baseY: number,
  maxHeight: number,
  segments: number,
  mesaMode: boolean,
  seed: number,
  litHex: string,
  shadowHex: string,
  snowHex: string,
  hazeHex: string,
  hazeMix: number
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius, radius, 1, segments, 12, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const normH = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const t = THREE.MathUtils.clamp(y + 0.5, 0, 1);
    normH[i] = t;

    let h: number;
    if (mesaMode) {
      h =
        Math.pow(0.5 + 0.5 * Math.sin(ang * 4 + seed), 1.4) * 0.52 +
        (0.5 + 0.5 * Math.cos(ang * 9 - seed * 1.7)) * 0.28 +
        (0.5 + 0.5 * Math.sin(ang * 17 + seed * 0.9)) * 0.14 +
        (0.5 + 0.5 * Math.cos(ang * 31 + seed * 2.3)) * 0.06;
      // Monument Valley / Nuevo Paraíso flat-topped desert mesas & dramatic notches
      h = h > 0.62 ? 0.72 + (h - 0.62) * 0.16 : h < 0.34 ? h * 0.42 : h * 0.95;
    } else {
      // Grizzlies / Rockies craggy multi-frequency alpine peaks
      h =
        Math.pow(0.5 + 0.5 * Math.sin(ang * 4 + seed), 1.35) * 0.44 +
        Math.abs(Math.sin(ang * 9 - seed * 1.7)) * 0.28 +
        Math.abs(Math.cos(ang * 19 + seed * 0.9)) * 0.18 +
        (0.5 + 0.5 * Math.sin(ang * 33 + seed * 2.3)) * 0.1;
      h = Math.pow(h, 1.3);
    }

    const posY = baseY - 24 + t * (24 + maxHeight * (0.22 + h * 0.85));
    const rDisp =
      -t * (mesaMode ? 18 : 34) +
      Math.sin(ang * 23 + t * 5.0 + seed) * (1.0 - Math.abs(t - 0.5) * 1.6) * 14;
    const r = radius + rDisp;
    pos.setXYZ(i, Math.cos(ang) * r, posY, Math.sin(ang) * r);
  }

  geo.setAttribute('aNormH', new THREE.BufferAttribute(normH, 1));
  geo.computeVertexNormals();

  const mat = new THREE.ShaderMaterial({
    vertexShader: HORIZON_VERT,
    fragmentShader: HORIZON_FRAG,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.82, 0.34, 0.32).normalize() },
      uLitColor: { value: new THREE.Color(litHex) },
      uShadowColor: { value: new THREE.Color(shadowHex) },
      uSnowColor: { value: new THREE.Color(snowHex) },
      uHazeColor: { value: new THREE.Color(hazeHex) },
      uHazeMix: { value: hazeMix },
      uMesaMode: { value: mesaMode ? 1.0 : 0.0 },
    },
    side: THREE.BackSide,
    fog: false,
    depthWrite: true,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * 360-degree layered distant mountain/mesa horizon (2 draw calls total)
 * with directional sun lighting, alpine snowcaps / desert mesa strata, and vertical aerial haze.
 */
export class HorizonBackdrop {
  public readonly group = new THREE.Group();
  private nearMat: THREE.ShaderMaterial | null = null;
  private farMat: THREE.ShaderMaterial | null = null;
  private regionId: RegionId = 'prairie';

  constructor(regionId: RegionId) {
    this.build(regionId, 'golden_hour');
  }

  build(regionId: RegionId, mood: LightingMood = 'golden_hour'): void {
    this.regionId = regionId;
    while (this.group.children.length > 0) this.group.remove(this.group.children[0]);

    const mesaMode =
      regionId === 'canyons' ||
      regionId === 'llano' ||
      regionId === 'south_sonora' ||
      regionId === 'sahara';
    const pal = getHorizonPalette(regionId, mood);

    const nearRing = makeRidgeRing(
      1060,
      -10,
      mesaMode ? 148 : 178,
      112,
      mesaMode,
      1.3 + regionId.length,
      pal.nearLit,
      pal.nearShadow,
      pal.snow,
      pal.haze,
      pal.nearHazeMix
    );
    const farRing = makeRidgeRing(
      1320,
      -14,
      mesaMode ? 215 : 245,
      128,
      mesaMode,
      4.7 + regionId.length * 0.8,
      pal.farLit,
      pal.farShadow,
      pal.snow,
      pal.haze,
      pal.farHazeMix
    );

    this.nearMat = nearRing.material as THREE.ShaderMaterial;
    this.farMat = farRing.material as THREE.ShaderMaterial;
    this.group.add(farRing, nearRing);
  }

  updateMood(mood: LightingMood): void {
    if (!this.nearMat || !this.farMat) return;
    const pal = getHorizonPalette(this.regionId, mood);

    this.nearMat.uniforms.uLitColor.value.set(pal.nearLit);
    this.nearMat.uniforms.uShadowColor.value.set(pal.nearShadow);
    this.nearMat.uniforms.uSnowColor.value.set(pal.snow);
    this.nearMat.uniforms.uHazeColor.value.set(pal.haze);
    this.nearMat.uniforms.uHazeMix.value = pal.nearHazeMix;

    this.farMat.uniforms.uLitColor.value.set(pal.farLit);
    this.farMat.uniforms.uShadowColor.value.set(pal.farShadow);
    this.farMat.uniforms.uSnowColor.value.set(pal.snow);
    this.farMat.uniforms.uHazeColor.value.set(pal.haze);
    this.farMat.uniforms.uHazeMix.value = pal.farHazeMix;
  }

  updateSunDir(sunDir: THREE.Vector3): void {
    if (!this.nearMat || !this.farMat) return;
    this.nearMat.uniforms.uSunDir.value.copy(sunDir).normalize();
    this.farMat.uniforms.uSunDir.value.copy(sunDir).normalize();
  }
}
