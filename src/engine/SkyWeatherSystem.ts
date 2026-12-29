import * as THREE from 'three';
import type { LightingMood, SkyPalette, WeatherType } from '../types';
import { getLightingMoodProfile } from './RenderingConfig';
import { TextureFactory } from './TextureFactory';

function makeGlowTexture(inner = 'rgba(255,244,210,1)', mid = 'rgba(255,190,95,0.45)'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, mid);
  g.addColorStop(0.65, 'rgba(255,150,60,0.12)');
  g.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

export class SkyWeatherSystem {
  public readonly group = new THREE.Group();
  private skyMesh: THREE.Mesh;
  private skyUniforms: Record<string, THREE.IUniform>;
  private cloudUniforms: Record<string, THREE.IUniform>;
  private sunSprite: THREE.Sprite;
  private stars: THREE.Points;
  private dustMotes: THREE.Points;
  private mistSprites: { sprite: THREE.Sprite; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }[] = [];
  private mistGroup = new THREE.Group();
  private rainPoints: THREE.Points;
  private snowPoints: THREE.Points;
  private dustPoints: THREE.Points;
  private currentWeather: WeatherType = 'clear';
  public mood: LightingMood = 'golden_hour';
  private palette: SkyPalette;
  private hasHdriBg = false;
  public readonly sunDirection = new THREE.Vector3(0.82, 0.34, 0.32).normalize();

  constructor(palette: SkyPalette) {
    this.palette = palette;
    this.skyUniforms = {
      uZenith: { value: new THREE.Color(palette.zenithDay) },
      uHorizon: { value: new THREE.Color(palette.horizonDay) },
      uSunDir: { value: this.sunDirection.clone() },
      uSunColor: { value: new THREE.Color('#ffebc2') },
      uSunsetAmount: { value: 0.7 },
    };

    const skyGeo = new THREE.SphereGeometry(1200, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uSunsetAmount;
        varying vec3 vWorldPos;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunColor * pow(sunDot, 180.0) * 1.6;
          col += uSunColor * pow(sunDot, 7.0) * (0.28 + 0.45 * uSunsetAmount);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyMesh);

    // Animated Volumetric RDR2 Cumulus Cloud Dome (FBM backlit clouds, 1 draw call!)
    this.cloudUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: this.sunDirection.clone() },
      uLightCol: { value: new THREE.Color('#ffebc4') },
      uShadowCol: { value: new THREE.Color('#6f7a8a') },
      uCoverage: { value: 0.48 },
      uOpacity: { value: 0.76 },
    };
    const cloudGeo = new THREE.SphereGeometry(1060, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const cloudMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: this.cloudUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uLightCol;
        uniform vec3 uShadowCol;
        uniform float uCoverage;
        uniform float uOpacity;
        varying vec3 vDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.07;
            a *= 0.5;
          }
          return v;
        }
        void main() {
          float elev = max(vDir.y, 0.02);
          vec2 uv = (vDir.xz / (elev + 0.16)) * 1.15 + vec2(uTime * 0.009, uTime * 0.004);
          float d = fbm(uv);
          float alpha = smoothstep(1.0 - uCoverage, 1.0 - uCoverage + 0.34, d);
          alpha *= smoothstep(0.02, 0.24, elev);
          if (alpha < 0.01) discard;
          // Sunlit silver/gold rim facing sun vs cool shadowed cloud belly
          float sunAlign = max(dot(vDir, normalize(uSunDir)), 0.0);
          float lightF = smoothstep(0.25, 0.85, fbm(uv + normalize(uSunDir).xz * 0.18)) * 0.55 + 0.45;
          vec3 col = mix(uShadowCol, uLightCol, clamp(lightF + pow(sunAlign, 4.0) * 0.55, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha * uOpacity);
        }
      `,
    });
    const cloudDome = new THREE.Mesh(cloudGeo, cloudMat);
    cloudDome.frustumCulled = false;
    this.group.add(cloudDome);

    // Warm volumetric sun glow sprite
    const sunMat = new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: 0xffd28c,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sunSprite = new THREE.Sprite(sunMat);
    this.sunSprite.scale.set(280, 280, 1);
    this.group.add(this.sunSprite);

    // Stars
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.85 + 0.15);
      const r = 980;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r;
      starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, transparent: true, opacity: 0 })
    );
    this.group.add(this.stars);

    // Ambient golden dust motes floating in sunlit air
    this.dustMotes = this.createParticles(320, 0xffe0a3, 0.24, 48, 12, 0.48);
    this.dustMotes.visible = true;
    this.rainPoints = this.createParticles(1200, 0xadcde6, 0.42, 70, 38, 0.52);
    this.snowPoints = this.createParticles(1000, 0xffffff, 0.72, 75, 36, 0.88);
    this.dustPoints = this.createParticles(850, 0xd9a86c, 1.15, 85, 22, 0.42);
    this.group.add(this.dustMotes, this.rainPoints, this.snowPoints, this.dustPoints);

    // Dense 3D volumetric ground fog & drifting frontier dust layers!
    const mistTex = TextureFactory.getVolumetricMistTexture();
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mistTex,
        color: 0xe4c293,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const ang = (i / 22) * Math.PI * 2 + (i % 3) * 0.4;
      const dist = 36 + (i % 4) * 32;
      const baseX = Math.cos(ang) * dist;
      const baseZ = Math.sin(ang) * dist;
      const baseY = 3.5 + (i % 5) * 2.4;
      sp.position.set(baseX, baseY, baseZ);
      const s = 26 + (i % 4) * 14;
      sp.scale.set(s * 1.9, s * 0.55, 1);
      this.mistSprites.push({ sprite: sp, baseX, baseY, baseZ, phase: i * 1.37, speed: 0.12 + (i % 3) * 0.06 });
      this.mistGroup.add(sp);
    }
    this.group.add(this.mistGroup);
  }

  private createParticles(
    count: number,
    color: number,
    size: number,
    spread: number,
    height: number,
    opacity: number
  ): THREE.Points {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = Math.random() * height;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const softDot = makeGlowTexture('rgba(255,255,255,0.95)', 'rgba(255,255,255,0.35)');
    const mat = new THREE.PointsMaterial({
      color,
      map: softDot,
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.visible = false;
    return pts;
  }

  setUsingHdriBackground(active: boolean): void {
    this.hasHdriBg = active;
    this.skyMesh.visible = !active;
  }

  setPalette(palette: SkyPalette): void {
    this.palette = palette;
  }

  setMood(mood: LightingMood): void {
    this.mood = mood;
  }

  setWeather(weather: WeatherType): void {
    this.currentWeather = weather;
  }

  update(
    dt: number,
    timeOfDay: number,
    playerPos: THREE.Vector3,
    scene: THREE.Scene,
    sunLight: THREE.DirectionalLight,
    hemiLight: THREE.HemisphereLight,
    fog: THREE.FogExp2
  ): number {
    this.group.position.set(playerPos.x, 0, playerPos.z);
    const profile = getLightingMoodProfile(this.mood);

    // Dramatic raking Western sun driven by active LightingMood (golden_hour vs moody_overcast!)
    const angle = ((timeOfDay - 6) / 24) * Math.PI * 2;
    const sunY =
      this.mood === 'moody_overcast'
        ? profile.sunElevation
        : Math.max(0.28, Math.sin(angle) * 0.65 + 0.12);
    const sunX = profile.sunAzimuthX;
    const sunZ = profile.sunAzimuthZ;
    this.sunDirection.set(sunX, sunY, sunZ).normalize();
    this.skyUniforms.uSunDir.value.copy(this.sunDirection);
    this.sunSprite.position.copy(this.sunDirection).multiplyScalar(780);
    this.sunSprite.visible = sunY > -0.08 && this.mood === 'golden_hour';

    const dayFactor = THREE.MathUtils.clamp((sunY + 0.16) / 0.52, 0, 1);
    const sunsetBand = Math.exp(-Math.pow((sunY - 0.12) / 0.24, 2));
    this.skyUniforms.uSunsetAmount.value = this.mood === 'moody_overcast' ? 0.1 : sunsetBand;

    const zenithDay = new THREE.Color(this.palette.zenithDay);
    const horizonDay = new THREE.Color(this.palette.horizonDay);
    const zenithSunset = new THREE.Color(this.palette.zenithSunset);
    const horizonSunset = new THREE.Color(this.palette.horizonSunset);
    const nightZenith = new THREE.Color('#091020');
    const nightHorizon = new THREE.Color('#1a2335');

    const zCol = nightZenith.clone().lerp(zenithDay, dayFactor).lerp(zenithSunset, sunsetBand * 0.72);
    const hCol = nightHorizon.clone().lerp(horizonDay, dayFactor).lerp(horizonSunset, sunsetBand * 0.82);
    if (this.mood === 'moody_overcast') {
      zCol.lerp(new THREE.Color('#4a5460'), 0.78);
      hCol.lerp(new THREE.Color(profile.fogColorTint), 0.84);
    }

    if (this.currentWeather === 'sandstorm' || this.currentWeather === 'dust_storm') {
      hCol.lerp(new THREE.Color('#d4a162'), 0.48);
      zCol.lerp(new THREE.Color('#9c7244'), 0.35);
    } else if (this.currentWeather === 'snowstorm') {
      hCol.lerp(new THREE.Color('#cfdde8'), 0.55);
      zCol.lerp(new THREE.Color('#7f92a8'), 0.45);
    } else if (this.currentWeather === 'rain') {
      hCol.lerp(new THREE.Color('#5d6e7d'), 0.52);
      zCol.lerp(new THREE.Color('#34404d'), 0.58);
    }

    this.skyUniforms.uZenith.value.copy(zCol);
    this.skyUniforms.uHorizon.value.copy(hCol);

    const sunColor = new THREE.Color(profile.sunColor);
    this.skyUniforms.uSunColor.value.copy(sunColor);

    if (this.hasHdriBg) {
      scene.backgroundIntensity = profile.backgroundIntensity * (0.65 + dayFactor * 0.35);
      scene.environmentIntensity = profile.envIntensity * (0.72 + dayFactor * 0.28);
    }

    // Main directional key sun light
    const lightDir = sunY >= -0.05 ? this.sunDirection : this.sunDirection.clone().negate();
    sunLight.position.copy(playerPos).addScaledVector(lightDir, 95);
    sunLight.target.position.copy(playerPos);
    sunLight.target.updateMatrixWorld();
    sunLight.color.copy(sunY >= -0.05 ? sunColor : new THREE.Color('#7c9ec7'));
    sunLight.intensity = sunY >= -0.05 ? profile.sunIntensity : 0.42;

    hemiLight.color.copy(hCol);
    hemiLight.intensity = profile.hemiIntensity;

    // Dense atmospheric depth haze & volumetric fog
    fog.color.copy(hCol);
    const baseFog = profile.fogDensity + (1 - dayFactor) * 0.0002;
    fog.density =
      this.currentWeather === 'sandstorm'
        ? 0.0055
        : this.currentWeather === 'snowstorm'
          ? 0.0048
          : this.currentWeather === 'rain'
            ? 0.0028
            : this.currentWeather === 'dust_storm'
              ? 0.0022
              : baseFog;

    // Animate volumetric FBM cumulus clouds!
    const t = performance.now() * 0.001;
    this.cloudUniforms.uTime.value = t;
    this.cloudUniforms.uSunDir.value.copy(this.sunDirection);
    this.cloudUniforms.uLightCol.value.set(this.mood === 'moody_overcast' ? '#adb6bf' : '#ffe6be');
    this.cloudUniforms.uShadowCol.value.set(this.mood === 'moody_overcast' ? '#48515c' : '#6c7a8e');
    this.cloudUniforms.uCoverage.value = this.mood === 'moody_overcast' ? 0.78 : 0.48;
    this.cloudUniforms.uOpacity.value = this.mood === 'moody_overcast' ? 0.84 : 0.72;

    // Animate drifting 3D volumetric ground fog & sunlit dust clouds
    const mistCol = new THREE.Color(profile.mistColor);
    for (const m of this.mistSprites) {
      const drift = Math.sin(t * m.speed + m.phase) * 9.0;
      m.sprite.position.set(m.baseX + drift, m.baseY + Math.cos(t * m.speed * 0.7 + m.phase) * 0.8, m.baseZ);
      const sm = m.sprite.material as THREE.SpriteMaterial;
      sm.color.copy(mistCol);
      sm.opacity = profile.mistOpacity * (this.currentWeather === 'rain' ? 1.3 : 1.0);
    }

    (this.stars.material as THREE.PointsMaterial).opacity = THREE.MathUtils.clamp(1 - dayFactor * 1.45, 0, 0.85);

    // Floating sunlit dust motes
    this.dustMotes.visible = dayFactor > 0.25;
    this.animateParticles(this.dustMotes, dt, 0.65, 0.12, 0.45, 12, 46);

    // Weather particles
    this.rainPoints.visible = this.currentWeather === 'rain';
    this.snowPoints.visible = this.currentWeather === 'snowstorm';
    this.dustPoints.visible = this.currentWeather === 'sandstorm' || this.currentWeather === 'dust_storm';

    if (this.rainPoints.visible) this.animateParticles(this.rainPoints, dt, 2.5, -26, 0.8, 38, 70);
    if (this.snowPoints.visible) this.animateParticles(this.snowPoints, dt, 3.8, -4.5, 2.4, 36, 75);
    if (this.dustPoints.visible) {
      const speed = this.currentWeather === 'sandstorm' ? 18 : 9;
      this.animateParticles(this.dustPoints, dt, speed, -1.2, 4.5, 22, 85);
    }

    return sunsetBand;
  }

  private animateParticles(
    pts: THREE.Points,
    dt: number,
    vx: number,
    vy: number,
    vz: number,
    height: number,
    spread: number
  ): void {
    const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const half = spread * 0.5;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] += vx * dt;
      arr[i + 1] += vy * dt;
      arr[i + 2] += vz * dt;
      if (arr[i + 1] < 0) arr[i + 1] += height;
      if (arr[i + 1] > height) arr[i + 1] -= height;
      if (arr[i] > half) arr[i] -= spread;
      if (arr[i] < -half) arr[i] += spread;
      if (arr[i + 2] > half) arr[i + 2] -= spread;
      if (arr[i + 2] < -half) arr[i + 2] += spread;
    }
    attr.needsUpdate = true;
  }
}
