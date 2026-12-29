import * as THREE from 'three';
import { REGIONS } from '../data/regions';
import { AssetLibrary } from '../engine/AssetLibrary';
import { MaterialRegistry } from '../engine/MaterialRegistry';
import { TextureFactory } from '../engine/TextureFactory';
import type { QualityPreset, RegionId } from '../types';
import { batchStaticGroup } from './StaticBatcher';
import { distToPolyline, getTerrainHeight, getTerrainSlope } from './TerrainMath';

function makeWaterNormals(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const u = (x / 512) * Math.PI * 2;
      const v = (y / 512) * Math.PI * 2;
      const nx =
        Math.sin(u * 6 + Math.sin(v * 3)) * 0.28 +
        Math.sin(u * 13 - v * 9) * 0.14 +
        Math.cos(u * 21 + v * 17) * 0.08;
      const ny =
        Math.cos(v * 5 + Math.cos(u * 4)) * 0.28 +
        Math.cos(v * 11 + u * 8) * 0.14 +
        Math.sin(v * 19 - u * 15) * 0.08;
      const i = (y * 512 + x) * 4;
      img.data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      img.data[i + 2] = 240;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

export interface TerrainBuildResult {
  group: THREE.Group;
  waterUniforms?: { uTime: { value: number }; uSunDir: { value: THREE.Vector3 }; uSunColor: { value: THREE.Color }; uSkyColor: { value: THREE.Color } };
  wetnessUniform: { value: number };
  terrainMat: THREE.MeshStandardMaterial;
}

export class TerrainGenerator {
  static buildRegionTerrain(regionId: RegionId, quality?: QualityPreset): TerrainBuildResult {
    const region = REGIONS[regionId];
    const lib = AssetLibrary.instance;
    const group = new THREE.Group();
    const size = region.worldSize;
    const segments = quality?.terrainSegments ?? 180;

    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const splatWeights = new Float32Array(pos.count * 4);

    // Rich RDR2-inspired biome tints blended over real 1K PBR textures
    const cPrairie = new THREE.Color(
      regionId === 'canyons'
        ? '#c78a5c'
        : regionId === 'llano'
          ? '#d6b680'
          : regionId === 'sahara'
            ? '#e3c083'
            : regionId === 'rockies'
              ? '#8c9472'
              : '#bda062' // Warm golden dry prairie grass!
    );
    const cCliff = new THREE.Color(
      regionId === 'canyons' ? '#a65432' : regionId === 'rockies' ? '#858585' : '#9c6e46'
    );
    const cRoad = new THREE.Color('#a8845c');
    const cHigh = new THREE.Color(regionId === 'rockies' ? '#eef3f7' : '#d69d67');
    const cOasis = new THREE.Color('#5f8743');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = getTerrainHeight(regionId, x, z);
      pos.setY(i, h);

      const slope = getTerrainSlope(regionId, x, z);
      let wRock = THREE.MathUtils.clamp((slope - 0.16) / 0.34, 0, 1);
      let wRoad = 0;
      let wHigh = THREE.MathUtils.clamp((h - (regionId === 'rockies' ? 16 : 14)) / 18, 0, 1);

      for (const road of region.roads) {
        const d = distToPolyline(x, z, road);
        if (d < 10) {
          wRoad = Math.max(wRoad, THREE.MathUtils.clamp(1 - d / 10, 0, 1));
        }
      }
      // Make St. Louis & town centers dusty wagon ground
      for (const lm of region.landmarks) {
        if (lm.type === 'town' || lm.type === 'fort' || lm.type === 'farm' || lm.type === 'train_station') {
          const d = Math.hypot(x - lm.x, z - lm.z);
          if (d < lm.radius * 0.72) {
            wRoad = Math.max(wRoad, THREE.MathUtils.clamp(1 - d / (lm.radius * 0.72), 0, 0.92));
          }
        }
      }

      if (h < region.waterLevel + 1.2) {
        wRoad = Math.max(wRoad, 0.75);
      }

      const wBase = Math.max(0.05, 1 - Math.min(1, wRock + wRoad + wHigh));
      const sum = wBase + wRock + wRoad + wHigh;
      splatWeights[i * 4] = wBase / sum;
      splatWeights[i * 4 + 1] = wRock / sum;
      splatWeights[i * 4 + 2] = wRoad / sum;
      splatWeights[i * 4 + 3] = wHigh / sum;

      tmp.copy(cPrairie).lerp(cCliff, wRock).lerp(cRoad, wRoad * 0.85).lerp(cHigh, wHigh * 0.72);
      for (const lm of region.landmarks) {
        if (lm.type === 'oasis') {
          const d = Math.hypot(x - lm.x, z - lm.z);
          if (d < lm.radius * 0.85) {
            tmp.lerp(cOasis, THREE.MathUtils.clamp(1 - d / (lm.radius * 0.85), 0, 0.8));
          }
        }
      }

      // Subtle macro color variation so no large flat patches appear
      const macro = 0.88 + 0.24 * (0.5 + 0.5 * Math.sin(x * 0.017) * Math.cos(z * 0.019));
      colors[i * 3] = Math.min(1, tmp.r * macro);
      colors[i * 3 + 1] = Math.min(1, tmp.g * macro);
      colors[i * 3 + 2] = Math.min(1, tmp.b * macro);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSplat', new THREE.BufferAttribute(splatWeights, 4));
    geo.computeVertexNormals();
    TextureFactory.ensureAOChannel(geo);

    // Real Poly Haven 1K PBR Texture Sets (cracked_red_ground for canyons!)
    const grassSet =
      regionId === 'sahara' || regionId === 'llano'
        ? lib.getTextureSet('aerial_sand') ?? lib.getTextureSet('aerial_grass_rock')
        : regionId === 'canyons'
          ? lib.getTextureSet('cracked_red_ground') ?? lib.getTextureSet('aerial_rocks_02') ?? lib.getTextureSet('aerial_grass_rock')
          : lib.getTextureSet('aerial_grass_rock');
    const rockSet =
      regionId === 'canyons'
        ? lib.getTextureSet('red_sandstone_wall') ?? lib.getTextureSet('aerial_rocks_02')
        : lib.getTextureSet('aerial_rocks_02');
    const roadSet =
      regionId === 'prairie'
        ? lib.getTextureSet('brown_mud_leaves_01') ?? lib.getTextureSet('brown_mud_dry')
        : lib.getTextureSet('brown_mud_dry');
    const highSet =
      regionId === 'rockies'
        ? lib.getSnowTextureSet()
        : regionId === 'canyons'
          ? lib.getTextureSet('red_sandstone_wall') ?? lib.getTextureSet('aerial_rocks_02')
          : lib.getTextureSet('aerial_rocks_02');

    const baseMap = grassSet?.map;
    const baseNor = grassSet?.normalMap;
    const baseRough = grassSet?.roughnessMap;

    const repeat = 128;
    if (baseMap) baseMap.repeat.set(repeat, repeat);
    if (baseNor) baseNor.repeat.set(repeat, repeat);
    if (baseRough) baseRough.repeat.set(repeat, repeat);

    const mudAO = TextureFactory.getWeatheredAOMap('mud');
    mudAO.repeat.set(64, 64);
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: baseMap,
      normalMap: baseNor,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: baseRough,
      aoMap: mudAO,
      aoMapIntensity: 0.52,
      roughness: 0.94,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });
    const wetnessUniform = { value: 0.28 };

    // Multi-splat anti-tiling + wet mud puddle roughness/albedo shader using real 1K Poly Haven maps
    if (rockSet?.map && roadSet?.map && highSet?.map) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uRockMap = { value: rockSet.map };
        shader.uniforms.uRoadMap = { value: roadSet.map };
        shader.uniforms.uHighMap = { value: highSet.map };
        shader.uniforms.uWetness = wetnessUniform;
        shader.uniforms.uWaterLevel = { value: region.waterLevel };

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
             attribute vec4 aSplat;
             varying vec4 vSplat;
             varying vec3 vTerrainWorldPos;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vSplat = aSplat;
             vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
             uniform sampler2D uRockMap;
             uniform sampler2D uRoadMap;
             uniform sampler2D uHighMap;
             uniform float uWetness;
             uniform float uWaterLevel;
             varying vec4 vSplat;
             varying vec3 vTerrainWorldPos;`
          )
          .replace(
            '#include <map_fragment>',
            `
             vec2 uvNear = vTerrainWorldPos.xz * 0.065;
             vec2 uvFar  = vTerrainWorldPos.xz * 0.017;
             vec3 gSample = mix(texture2D(map, uvNear).rgb, texture2D(map, uvFar).rgb, 0.38);
             vec3 rSample = mix(texture2D(uRockMap, uvNear * 0.85).rgb, texture2D(uRockMap, uvFar * 0.9).rgb, 0.4);
             vec3 dSample = mix(texture2D(uRoadMap, uvNear * 1.1).rgb, texture2D(uRoadMap, uvFar * 1.1).rgb, 0.35);
             vec3 hSample = mix(texture2D(uHighMap, uvNear * 0.7).rgb, texture2D(uHighMap, uvFar * 0.7).rgb, 0.4);
             vec3 splatCol = gSample * vSplat.r + rSample * vSplat.g + dSample * vSplat.b + hSample * vSplat.a;
             // Stratified horizontal sedimentary rock bands on canyon cliffs & mesas!
             float strata = 0.86 + 0.14 * sin(vTerrainWorldPos.y * 1.45 + sin(vTerrainWorldPos.x * 0.04) * 1.8);
             vec3 strataTint = mix(vec3(1.0), vec3(strata * 1.06, strata * 0.92, strata * 0.84), vSplat.g);
             // Procedural wet dirt puddles near riverbanks & wagon wheel ruts
             float pNoise = sin(vTerrainWorldPos.x * 0.16) * cos(vTerrainWorldPos.z * 0.19) + 0.5 * sin(vTerrainWorldPos.x * 0.43 + vTerrainWorldPos.z * 0.37);
             float nearRiver = smoothstep(uWaterLevel + 2.6, uWaterLevel + 0.3, vTerrainWorldPos.y);
             float puddle = clamp(smoothstep(0.35, 0.85, pNoise) * vSplat.b * uWetness + nearRiver * 0.85, 0.0, 1.0);
             diffuseColor.rgb *= mix(vec3(1.0), splatCol * 1.45, 0.82) * strataTint;
             diffuseColor.rgb *= mix(1.0, 0.62, puddle);
            `
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
             float rPNoise = sin(vTerrainWorldPos.x * 0.16) * cos(vTerrainWorldPos.z * 0.19) + 0.5 * sin(vTerrainWorldPos.x * 0.43 + vTerrainWorldPos.z * 0.37);
             float rNearRiver = smoothstep(uWaterLevel + 2.6, uWaterLevel + 0.3, vTerrainWorldPos.y);
             float rPuddle = clamp(smoothstep(0.35, 0.85, rPNoise) * vSplat.b * uWetness + rNearRiver * 0.85, 0.0, 1.0);
             roughnessFactor = mix(roughnessFactor, 0.09, rPuddle);`
          );
      };
      mat.customProgramCacheKey = () => `rdr2_splat_wet_${regionId}`;
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.name = 'terrain';
    group.add(mesh);

    // Single-pass RDR2 Fresnel/Specular Animated Water Shader (1 draw call, 0 double scene-renders!)
    let waterUniforms: TerrainBuildResult['waterUniforms'];
    const hasWater =
      region.rivers.length > 0 || region.landmarks.some((l) => l.type === 'lake' || l.type === 'oasis');
    if (hasWater) {
      const waterGeo = new THREE.PlaneGeometry(size, size, 1, 1);
      waterUniforms = {
        uTime: { value: 0 },
        uSunDir: { value: new THREE.Vector3(0.82, 0.34, 0.32).normalize() },
        uSunColor: { value: new THREE.Color(0xffd594) },
        uSkyColor: { value: new THREE.Color(regionId === 'rockies' ? '#6c90ad' : '#9ab4c9') },
      };
      const waterMat = new THREE.ShaderMaterial({
        uniforms: {
          uNormals: { value: makeWaterNormals() },
          uTime: waterUniforms.uTime,
          uSunDir: waterUniforms.uSunDir,
          uSunColor: waterUniforms.uSunColor,
          uSkyColor: waterUniforms.uSkyColor,
          uWaterColor: { value: new THREE.Color(regionId === 'rockies' ? 0x163d52 : 0x1e424c) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uNormals;
          uniform float uTime;
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          uniform vec3 uSkyColor;
          uniform vec3 uWaterColor;
          varying vec3 vWorldPos;
          void main() {
            vec2 uv1 = vWorldPos.xz * 0.045 + vec2(uTime * 0.035, uTime * 0.02);
            vec2 uv2 = vWorldPos.xz * 0.08 - vec2(uTime * 0.025, -uTime * 0.03);
            vec3 n1 = texture2D(uNormals, uv1).rgb * 2.0 - 1.0;
            vec3 n2 = texture2D(uNormals, uv2).rgb * 2.0 - 1.0;
            vec3 N = normalize(vec3((n1.x + n2.x) * 0.28, 1.0, (n1.y + n2.y) * 0.28));
            vec3 V = normalize(cameraPosition - vWorldPos);
            vec3 L = normalize(uSunDir);
            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
            vec3 H = normalize(L + V);
            float spec = pow(max(dot(N, H), 0.0), 140.0) * 1.4;
            float glint = pow(max(dot(N, H), 0.0), 22.0) * 0.22;
            vec3 col = mix(uWaterColor, uSkyColor, clamp(fresnel * 0.85 + 0.12, 0.0, 0.92));
            col += uSunColor * (spec + glint);
            // Distance atmospheric haze fade
            float dist = length(cameraPosition - vWorldPos);
            col = mix(col, uSkyColor * 0.85, clamp(dist / 900.0, 0.0, 0.72));
            gl_FragColor = vec4(col, 0.92);
          }
        `,
        transparent: true,
        depthWrite: true,
      });
      const waterMesh = new THREE.Mesh(waterGeo, waterMat);
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.y = region.waterLevel;
      waterMesh.name = 'water';
      group.add(waterMesh);
    }

    // Railroad tracks + wooden telegraph poles (batched into ~3 draw calls!)
    if (region.railPath && region.railPath.length >= 2) {
      group.add(this.buildRailroad(regionId, region.railPath));
    }

    return { group, waterUniforms, wetnessUniform, terrainMat: mat };
  }

  private static buildRailroad(regionId: RegionId, railPath: { x: number; z: number }[]): THREE.Group {
    const railGroup = new THREE.Group();
    const tieMat = MaterialRegistry.getWood('brown_planks_03', 0x4b3523);
    const steelMat = MaterialRegistry.getBrushedSteel(0x5d6268);
    const tieGeo = new THREE.BoxGeometry(3.8, 0.16, 0.38);
    const poleGeo = new THREE.CylinderGeometry(0.14, 0.18, 7.6, 8);
    const crossGeo = new THREE.BoxGeometry(2.8, 0.18, 0.18);
    const wirePoints: THREE.Vector3[] = [];

    for (let i = 0; i < railPath.length - 1; i++) {
      const a = railPath[i];
      const b = railPath[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const angle = Math.atan2(b.x - a.x, b.z - a.z);
      const steps = Math.max(2, Math.floor(len / 3.8));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        const y = getTerrainHeight(regionId, x, z) + 0.08;
        const tie = new THREE.Mesh(tieGeo, tieMat);
        tie.position.set(x, y, z);
        tie.rotation.y = angle;
        tie.receiveShadow = true;
        railGroup.add(tie);
      }

      const segGeo = new THREE.BoxGeometry(0.14, 0.22, len);
      for (const offset of [-1.05, 1.05]) {
        const mx = (a.x + b.x) * 0.5 + Math.cos(angle) * offset;
        const mz = (a.z + b.z) * 0.5 - Math.sin(angle) * offset;
        const my = getTerrainHeight(regionId, mx, mz) + 0.22;
        const rail = new THREE.Mesh(segGeo, steelMat);
        rail.position.set(mx, my, mz);
        rail.rotation.y = angle;
        railGroup.add(rail);
      }

      const poleSteps = Math.max(1, Math.floor(len / 52));
      for (let p = 0; p < poleSteps; p++) {
        const t = p / poleSteps;
        const px = a.x + (b.x - a.x) * t + Math.cos(angle) * 5.2;
        const pz = a.z + (b.z - a.z) * t - Math.sin(angle) * 5.2;
        const py = getTerrainHeight(regionId, px, pz);
        const pole = new THREE.Mesh(poleGeo, tieMat);
        pole.position.set(px, py + 3.8, pz);
        pole.castShadow = true;
        const cross = new THREE.Mesh(crossGeo, tieMat);
        cross.position.set(px, py + 6.9, pz);
        cross.rotation.y = angle;
        railGroup.add(pole, cross);
        wirePoints.push(new THREE.Vector3(px, py + 6.9, pz));
      }
    }

    batchStaticGroup(railGroup, true);

    if (wirePoints.length >= 2) {
      const wireGeo = new THREE.BufferGeometry().setFromPoints(wirePoints);
      railGroup.add(
        new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x26211d, transparent: true, opacity: 0.72 }))
      );
    }

    return railGroup;
  }
}
