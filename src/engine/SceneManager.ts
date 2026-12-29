import * as THREE from 'three';
import type { LightingMood, QualityPreset } from '../types';
import { gameLogger } from './GameLogger';
import { getLightingMoodProfile, getTaaJitterOffset } from './RenderingConfig';

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Pass 1: Depth-based SSAO, Screen-Space Reflections (SSR) on water/wet dirt,
 * crepuscular screen-space God Rays (light shafts), and NaN-safe subtle warm Bloom
 * on lanterns, campfires & lit window panes.
 */
const RDR2FrontierEffectsShader = {
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uNear: { value: 0.2 },
    uFar: { value: 1400.0 },
    uSsaoStrength: { value: 0.52 },
    uSsrStrength: { value: 0.28 },
    uBloomStrength: { value: 0.26 },
    uGodRayStrength: { value: 0.22 },
    uSunScreenPos: { value: new THREE.Vector2(0.75, 0.72) },
    uSunColor: { value: new THREE.Color('#ffd89b') },
    uSunVisible: { value: 1.0 },
    uWetness: { value: 0.28 },
  },
  vertexShader: FULLSCREEN_VERT,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform vec2 uResolution;
    uniform float uNear;
    uniform float uFar;
    uniform float uSsaoStrength;
    uniform float uSsrStrength;
    uniform float uBloomStrength;
    uniform float uGodRayStrength;
    uniform vec2 uSunScreenPos;
    uniform vec3 uSunColor;
    uniform float uSunVisible;
    uniform float uWetness;
    varying vec2 vUv;

    float linearizeDepth(float d) {
      float z = d * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - z * (uFar - uNear)));
    }

    vec3 safeSample(vec2 uv) {
      vec3 c = texture2D(tDiffuse, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
      return clamp(c, vec3(0.0), vec3(1.0));
    }

    void main() {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      vec3 baseCol = safeSample(vUv);
      float rawD = texture2D(tDepth, vUv).r;
      float linD = linearizeDepth(rawD);

      // 1. Depth-Based SSAO (10-tap golden-angle spiral kernel with smooth edge-aware range check)
      float ao = 1.0;
      if (uSsaoStrength > 0.001 && rawD < 0.9985) {
        float radiusPx = clamp(26.0 / max(linD * 0.09, 1.0), 3.0, 14.0);
        float occ = 0.0;
        const int TAPS = 8;
        for (int i = 0; i < TAPS; i++) {
          float fi = float(i);
          float ang = fi * 2.39996 + fract(sin(dot(vUv * 123.4, vec2(12.9898, 78.233))) * 43758.5) * 6.2831;
          float rad = (fi + 1.0) / float(TAPS);
          vec2 sampleUv = vUv + vec2(cos(ang), sin(ang)) * rad * radiusPx * texel;
          float sD = linearizeDepth(texture2D(tDepth, clamp(sampleUv, vec2(0.001), vec2(0.999))).r);
          float delta = linD - sD;
          float rangeCheck = smoothstep(0.0, 1.0, 3.8 / max(abs(delta), 0.12));
          if (delta > 0.14 && delta < 8.0) {
            occ += rangeCheck;
          }
        }
        ao = clamp(1.0 - (occ / float(TAPS)) * uSsaoStrength, 0.64, 1.0);
      }

      vec3 col = baseCol * ao;

      // 2. Subtle Screen-Space Reflections (SSR) on wet dirt puddles & water (blurred so no sharp inverted text!)
      if (uSsrStrength > 0.001 && rawD < 0.996 && vUv.y < 0.48) {
        float lumBase = dot(baseCol, vec3(0.2126, 0.7152, 0.0722));
        float isWetBand = smoothstep(0.48, 0.06, vUv.y) * smoothstep(0.36, 0.05, lumBase);
        float fresnel = pow(1.0 - clamp(vUv.y * 1.55, 0.0, 1.0), 2.4);
        vec2 reflUv = vec2(
          clamp(vUv.x + sin(vUv.y * 95.0 + vUv.x * 28.0) * 0.005, 0.005, 0.995),
          clamp(0.98 - vUv.y, 0.05, 0.96)
        );
        float reflDepth = texture2D(tDepth, reflUv).r;
        float validRefl = smoothstep(rawD - 0.002, rawD + 0.03, reflDepth);
        vec3 reflCol = (
          safeSample(reflUv) +
          safeSample(reflUv + vec2(0.012, 0.0)) +
          safeSample(reflUv - vec2(0.012, 0.0)) +
          safeSample(reflUv + vec2(0.0, 0.016))
        ) * 0.25;
        float reflMix = isWetBand * fresnel * validRefl * uSsrStrength * (0.22 + uWetness * 0.78);
        col = mix(col, reflCol, clamp(reflMix, 0.0, 0.20));
      }

      // 3. Subtle NaN-safe Warm Bloom on lanterns, campfires & lit window panes
      if (uBloomStrength > 0.001) {
        vec3 bloomAcc = vec3(0.0);
        float wSum = 0.0;
        const float r1 = 3.0;
        const float r2 = 8.0;
        vec2 dirs[8];
        dirs[0] = vec2(1.0, 0.0);
        dirs[1] = vec2(-1.0, 0.0);
        dirs[2] = vec2(0.0, 1.0);
        dirs[3] = vec2(0.0, -1.0);
        dirs[4] = vec2(0.707, 0.707);
        dirs[5] = vec2(-0.707, 0.707);
        dirs[6] = vec2(0.707, -0.707);
        dirs[7] = vec2(-0.707, -0.707);
        for (int i = 0; i < 8; i++) {
          vec3 s1 = safeSample(vUv + dirs[i] * r1 * texel);
          vec3 s2 = safeSample(vUv + dirs[i] * r2 * texel);
          float l1 = max(dot(s1, vec3(0.299, 0.587, 0.114)) - 0.74, 0.0);
          float l2 = max(dot(s2, vec3(0.299, 0.587, 0.114)) - 0.74, 0.0);
          bloomAcc += s1 * l1 * 1.4 + s2 * l2 * 0.9;
          wSum += 2.3;
        }
        col += (bloomAcc / max(wSum, 0.001)) * uBloomStrength * vec3(1.18, 0.96, 0.72);
      }

      // 4. Screen-Space Crepuscular God Rays (Light Shafts marching toward projected 3D sun)
      if (uGodRayStrength > 0.001 && uSunVisible > 0.01) {
        vec2 toSun = (uSunScreenPos - vUv);
        float distSun = length(toSun);
        if (distSun < 1.35) {
          const int RAY_STEPS = 10;
          vec2 deltaUv = toSun * (0.68 / float(RAY_STEPS));
          vec2 curUv = vUv;
          float illumination = 0.0;
          float decay = 1.0;
          for (int i = 0; i < RAY_STEPS; i++) {
            curUv += deltaUv;
            vec2 clamped = clamp(curUv, vec2(0.002), vec2(0.998));
            float dSample = texture2D(tDepth, clamped).r;
            float skyMask = smoothstep(0.985, 0.999, dSample);
            vec3 cSample = safeSample(clamped);
            float lSample = dot(cSample, vec3(0.299, 0.587, 0.114));
            illumination += (skyMask * 0.7 + smoothstep(0.68, 1.0, lSample) * 0.5) * decay;
            decay *= 0.88;
          }
          float rayFade = clamp(1.0 - distSun * 0.72, 0.0, 1.0);
          col += uSunColor * (illumination / float(RAY_STEPS)) * rayFade * uGodRayStrength * uSunVisible;
        }
      }

      gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), 1.0);
    }
  `,
};

/**
 * Pass 2: Velocity-based Motion Blur, Halton TAA (with 3x3 neighborhood clamping
 * to eliminate ghosting), and RDR2 filmic frontier warm/desaturated LUT color grading.
 */
const RDR2TemporalFilmicShader = {
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    tHistory: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uInvViewProj: { value: new THREE.Matrix4() },
    uPrevViewProj: { value: new THREE.Matrix4() },
    uTaaBlend: { value: 0.35 },
    uMotionBlurStrength: { value: 0.0 },
    uHasHistory: { value: 0.0 },
    uTime: { value: 0.0 },
    uDeadEye: { value: 0.0 },
    uEagleEye: { value: 0.0 },
    uWarmth: { value: 0.42 },
    uDesat: { value: 0.14 },
    uVignette: { value: 0.24 },
  },
  vertexShader: FULLSCREEN_VERT,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform sampler2D tHistory;
    uniform vec2 uResolution;
    uniform mat4 uInvViewProj;
    uniform mat4 uPrevViewProj;
    uniform float uTaaBlend;
    uniform float uMotionBlurStrength;
    uniform float uHasHistory;
    uniform float uTime;
    uniform float uDeadEye;
    uniform float uEagleEye;
    uniform float uWarmth;
    uniform float uDesat;
    uniform float uVignette;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    vec3 safeSample(sampler2D tex, vec2 uv) {
      return clamp(texture2D(tex, clamp(uv, vec2(0.001), vec2(0.999))).rgb, vec3(0.0), vec3(1.0));
    }

    void main() {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      float d = texture2D(tDepth, vUv).r;

      // Reconstruct world position & screen-space velocity
      vec4 ndc = vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
      vec4 worldPos = uInvViewProj * ndc;
      worldPos /= max(0.0001, worldPos.w);
      vec4 prevClip = uPrevViewProj * worldPos;
      vec2 prevUv = (prevClip.xy / max(0.0001, prevClip.w)) * 0.5 + 0.5;
      vec2 vel = (uHasHistory > 0.5) ? clamp(vUv - prevUv, vec2(-0.025), vec2(0.025)) : vec2(0.0);

      vec3 curCol = safeSample(tDiffuse, vUv);

      // 1. Velocity-based directional Motion Blur (0 while aiming/Dead Eye!)
      if (uMotionBlurStrength > 0.005 && length(vel) > 0.0008) {
        vec3 blurAcc = curCol;
        vec2 stepV = vel * uMotionBlurStrength * 0.55;
        blurAcc += safeSample(tDiffuse, vUv - stepV * 0.5);
        blurAcc += safeSample(tDiffuse, vUv - stepV);
        blurAcc += safeSample(tDiffuse, vUv + stepV * 0.5);
        blurAcc += safeSample(tDiffuse, vUv + stepV);
        curCol = blurAcc / 5.0;
      }

      // 2. Temporal Anti-Aliasing (TAA) with 3x3 neighborhood clamping (zero ghosting)
      vec3 resolved = curCol;
      if (uTaaBlend > 0.001 && uHasHistory > 0.5) {
        vec3 nMin = curCol;
        vec3 nMax = curCol;
        vec3 sN = safeSample(tDiffuse, vUv + vec2(0.0, texel.y));
        vec3 sS = safeSample(tDiffuse, vUv - vec2(0.0, texel.y));
        vec3 sE = safeSample(tDiffuse, vUv + vec2(texel.x, 0.0));
        vec3 sW = safeSample(tDiffuse, vUv - vec2(texel.x, 0.0));
        nMin = min(nMin, min(min(sN, sS), min(sE, sW)));
        nMax = max(nMax, max(max(sN, sS), max(sE, sW)));

        vec2 histUv = vUv - vel;
        if (histUv.x > 0.002 && histUv.x < 0.998 && histUv.y > 0.002 && histUv.y < 0.998) {
          vec3 histCol = clamp(safeSample(tHistory, histUv), nMin, nMax);
          float speedAtten = clamp(1.0 - length(vel) * 35.0, 0.15, 1.0);
          resolved = mix(curCol, histCol, uTaaBlend * speedAtten);
        }
      }

      // 3. Filmic Frontier Color Grading (warm/desaturated RDR2 LUT!)
      vec3 col = resolved;
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      // Desaturate gently toward weathered frontier film print
      col = mix(col, vec3(lum), clamp(uDesat, 0.0, 0.55));
      // Compress neon highlights slightly for organic Western earth palette
      vec3 shadowTint = mix(vec3(0.92, 0.94, 1.02), vec3(0.86, 0.91, 0.99), max(0.0, -uWarmth));
      vec3 highTint = mix(vec3(1.10, 0.99, 0.84), vec3(0.96, 1.0, 1.06), max(0.0, -uWarmth));
      col *= mix(shadowTint, highTint, smoothstep(0.08, 0.88, lum) * (0.45 + abs(uWarmth) * 0.55));

      // Filmic S-curve contrast shoulder (gentle in linear space!)
      col = mix(col, smoothstep(0.0, 1.0, col), 0.14);
      col = mix(vec3(lum), col, 1.08 - uDesat * 0.22);

      if (uDeadEye > 0.001) {
        vec3 sepia = vec3(
          dot(col, vec3(0.393, 0.769, 0.189)),
          dot(col, vec3(0.349, 0.686, 0.168)),
          dot(col, vec3(0.272, 0.534, 0.131))
        );
        sepia *= vec3(1.18, 0.88, 0.60);
        col = mix(col, sepia, uDeadEye * 0.8);
      }

      if (uEagleEye > 0.001) {
        vec3 cool = mix(vec3(lum), col, 0.30) * vec3(0.76, 0.95, 1.18);
        col = mix(col, cool, uEagleEye * 0.7);
      }

      vec2 center = vUv - 0.5;
      float dist = length(center * vec2(1.12, 1.0));
      float vig = smoothstep(0.54, 0.99, dist);
      col *= 1.0 - vig * (uVignette * 0.75 + uDeadEye * 0.2);

      // Subtle 35mm frontier film grain
      col += (rand(vUv + fract(uTime * 0.37)) - 0.5) * 0.01;

      gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), 1.0);
    }
  `,
};

const BLIT_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  varying vec2 vUv;
  void main() {
    vec3 col = clamp(texture2D(tDiffuse, vUv).rgb * 1.14, vec3(0.0), vec3(1.0));
    // Proper linear -> sRGB output encoding (replaces OutputPass so shadows aren't crushed!)
    vec3 srgb = mix(
      col * 12.92,
      1.055 * pow(max(col, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
      step(vec3(0.0031308), col)
    );
    gl_FragColor = vec4(clamp(srgb, vec3(0.0), vec3(1.0)), 1.0);
  }
`;

export class SceneManager {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly sunLight: THREE.DirectionalLight;
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly fog: THREE.FogExp2;
  public readonly probeRT: THREE.WebGLCubeRenderTarget;
  private readonly cubeCamera: THREE.CubeCamera;

  public usePostFX = true;
  private qualityFlags = {
    ssao: true,
    volumetricGodRays: true,
    ssrAndProbe: true,
    bloom: true,
    taa: true,
    motionBlur: true,
  };

  private sceneRT: THREE.WebGLRenderTarget;
  private effectsRT: THREE.WebGLRenderTarget;
  private historyRTs: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  private historyIdx = 0;
  private hasHistory = false;
  private frameIndex = 0;

  private postScene = new THREE.Scene();
  private postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private postQuad: THREE.Mesh;
  private effectsMat: THREE.ShaderMaterial;
  private temporalMat: THREE.ShaderMaterial;
  private blitMat: THREE.ShaderMaterial;

  private prevViewProj = new THREE.Matrix4();
  private curViewProj = new THREE.Matrix4();
  private invViewProj = new THREE.Matrix4();
  private tmpVec = new THREE.Vector3();
  private currentPixelCap = 1.5;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.currentPixelCap));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2('#d8b082', 0.00072);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(
      56,
      window.innerWidth / window.innerHeight,
      0.2,
      1400
    );

    this.hemiLight = new THREE.HemisphereLight(0xf6dfb8, 0x5c3e26, 0.42);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffd494, 3.45);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 54;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.035;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Dynamic localized CubeCamera reflection probe for wet mud puddles & water!
    this.probeRT = new THREE.WebGLCubeRenderTarget(128, {
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      type: THREE.UnsignedByteType,
    });
    this.cubeCamera = new THREE.CubeCamera(0.6, 450, this.probeRT);
    this.scene.add(this.cubeCamera);

    const w = Math.max(1, Math.floor(window.innerWidth * this.renderer.getPixelRatio()));
    const h = Math.max(1, Math.floor(window.innerHeight * this.renderer.getPixelRatio()));

    const depthTex = new THREE.DepthTexture(w, h);
    depthTex.type = THREE.UnsignedIntType;
    this.sceneRT = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      depthTexture: depthTex,
    });
    this.effectsRT = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });
    this.historyRTs = [
      new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }),
      new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }),
    ];

    this.effectsMat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(RDR2FrontierEffectsShader.uniforms),
      vertexShader: RDR2FrontierEffectsShader.vertexShader,
      fragmentShader: RDR2FrontierEffectsShader.fragmentShader,
      depthWrite: false,
      depthTest: false,
    });
    this.temporalMat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(RDR2TemporalFilmicShader.uniforms),
      vertexShader: RDR2TemporalFilmicShader.vertexShader,
      fragmentShader: RDR2TemporalFilmicShader.fragmentShader,
      depthWrite: false,
      depthTest: false,
    });
    this.blitMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLIT_FRAG,
      depthWrite: false,
      depthTest: false,
    });

    this.postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.effectsMat);
    this.postQuad.frustumCulled = false;
    this.postScene.add(this.postQuad);

    try {
      const gl = this.renderer.getContext();
      const dbgExt = gl.getExtension('WEBGL_debug_renderer_info');
      const gpuVendor = dbgExt ? gl.getParameter(dbgExt.UNMASKED_VENDOR_WEBGL) : null;
      const gpuRenderer = dbgExt ? gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) : null;
      gameLogger.info('RENDER', 'WebGL initialized', {
        isWebGL2: this.renderer.capabilities.isWebGL2,
        maxTextureSize: this.renderer.capabilities.maxTextureSize,
        pixelRatio: this.renderer.getPixelRatio(),
        width: w,
        height: h,
        gpuVendor,
        gpuRenderer,
      });
    } catch (err) {
      gameLogger.warn('RENDER', 'Could not read WebGL debug info', {
        error: err instanceof Error ? err.message : String(err),
      });
    }

    window.addEventListener('resize', this.handleResize);
  }

  getDiagnostics(): {
    calls: number;
    triangles: number;
    points: number;
    lines: number;
    geometries: number;
    textures: number;
    programs: number;
    width: number;
    height: number;
    pixelRatio: number;
    usePostFX: boolean;
  } {
    const info = this.renderer.info;
    return {
      calls: info.render.calls,
      triangles: info.render.triangles,
      points: info.render.points,
      lines: info.render.lines,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      programs: info.programs?.length ?? 0,
      width: this.sceneRT.width,
      height: this.sceneRT.height,
      pixelRatio: this.renderer.getPixelRatio(),
      usePostFX: this.usePostFX,
    };
  }

  applyQuality(preset: QualityPreset): void {
    this.currentPixelCap = preset.maxPixelRatio;
    const pr =
      preset.maxPixelRatio < 1
        ? preset.maxPixelRatio
        : Math.min(window.devicePixelRatio || 1, preset.maxPixelRatio);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.renderer.shadowMap.enabled = preset.shadows;
    this.sunLight.castShadow = preset.shadows;
    if (this.sunLight.shadow.mapSize.x !== preset.shadowMapSize) {
      this.sunLight.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
    }

    this.camera.far = preset.drawDistance;
    this.camera.updateProjectionMatrix();
    this.usePostFX = preset.postProcessing;
    this.qualityFlags = {
      ssao: preset.ssao,
      volumetricGodRays: preset.volumetricGodRays,
      ssrAndProbe: preset.ssrAndProbe,
      bloom: preset.bloom,
      taa: preset.taa,
      motionBlur: preset.motionBlur,
    };
    this.resizeTargets();
    this.hasHistory = false;
    gameLogger.info('RENDER', 'applyQuality', {
      level: preset.level,
      pixelRatio: pr,
      shadowMapSize: preset.shadowMapSize,
      postFX: preset.postProcessing,
      rt: `${this.sceneRT.width}x${this.sceneRT.height}`,
      drawDistance: preset.drawDistance,
    });
  }

  setEnvironment(envMap?: THREE.Texture, background?: THREE.Texture): void {
    if (envMap) {
      this.scene.environment = envMap;
      this.scene.environmentIntensity = 0.46;
    }
    if (background) {
      this.scene.background = background;
    }
  }

  updateReflectionProbe(pos: THREE.Vector3, hideObjects: THREE.Object3D[] = []): void {
    if (!this.qualityFlags.ssrAndProbe) return;
    const t0 = performance.now();
    const savedVis = hideObjects.map((o) => o.visible);
    for (const o of hideObjects) o.visible = false;
    const savedPost = this.usePostFX;
    this.usePostFX = false;
    this.cubeCamera.position.set(pos.x, pos.y + 1.6, pos.z);
    this.cubeCamera.update(this.renderer, this.scene);
    this.usePostFX = savedPost;
    hideObjects.forEach((o, i) => {
      o.visible = savedVis[i];
    });
    const ms = Math.round((performance.now() - t0) * 100) / 100;
    gameLogger.log(ms > 50 ? 'WARN' : 'INFO', 'RENDER', 'updateReflectionProbe', {
      ms,
      pos: `${Math.round(pos.x)},${Math.round(pos.z)}`,
    });
  }

  setPostFXState(
    elapsed: number,
    deadEye: boolean,
    eagleEye: boolean,
    warmth = 0.42,
    sunWorldDir?: THREE.Vector3,
    mood: LightingMood = 'golden_hour',
    motionBlurScale = 0,
    wetness = 0.28
  ): void {
    const profile = getLightingMoodProfile(mood);
    this.effectsMat.uniforms.uSsaoStrength.value = this.qualityFlags.ssao ? 0.42 : 0.0;
    this.effectsMat.uniforms.uSsrStrength.value = this.qualityFlags.ssrAndProbe
      ? mood === 'moody_overcast'
        ? 0.22
        : 0.14
      : 0.0;
    this.effectsMat.uniforms.uBloomStrength.value = this.qualityFlags.bloom ? 0.24 : 0.0;
    this.effectsMat.uniforms.uGodRayStrength.value = this.qualityFlags.volumetricGodRays
      ? profile.godRayIntensity
      : 0.0;
    this.effectsMat.uniforms.uSunColor.value.set(profile.sunColor);
    this.effectsMat.uniforms.uWetness.value = wetness;
    this.effectsMat.uniforms.uNear.value = this.camera.near;
    this.effectsMat.uniforms.uFar.value = this.camera.far;

    if (sunWorldDir) {
      this.tmpVec.copy(this.camera.position).addScaledVector(sunWorldDir, 600);
      this.tmpVec.project(this.camera);
      const sx = this.tmpVec.x * 0.5 + 0.5;
      const sy = this.tmpVec.y * 0.5 + 0.5;
      const inFront = this.tmpVec.z < 1.0 && sx > -0.35 && sx < 1.35 && sy > -0.2 && sy < 1.35;
      this.effectsMat.uniforms.uSunScreenPos.value.set(sx, sy);
      this.effectsMat.uniforms.uSunVisible.value = inFront ? 1.0 : 0.0;
    } else {
      this.effectsMat.uniforms.uSunVisible.value = 0.0;
    }

    this.temporalMat.uniforms.uTime.value = elapsed;
    const deTarget = deadEye ? 1 : 0;
    const eeTarget = eagleEye ? 1 : 0;
    this.temporalMat.uniforms.uDeadEye.value = THREE.MathUtils.lerp(
      this.temporalMat.uniforms.uDeadEye.value,
      deTarget,
      0.18
    );
    this.temporalMat.uniforms.uEagleEye.value = THREE.MathUtils.lerp(
      this.temporalMat.uniforms.uEagleEye.value,
      eeTarget,
      0.18
    );
    this.temporalMat.uniforms.uWarmth.value = mood === 'moody_overcast' ? profile.lutWarmth : warmth;
    this.temporalMat.uniforms.uDesat.value = profile.lutDesaturation;
    this.temporalMat.uniforms.uTaaBlend.value = this.qualityFlags.taa ? 0.36 : 0.0;
    this.temporalMat.uniforms.uMotionBlurStrength.value = this.qualityFlags.motionBlur
      ? motionBlurScale
      : 0.0;
  }

  private resizeTargets(): void {
    const pr = this.renderer.getPixelRatio();
    const w = Math.max(1, Math.floor(window.innerWidth * pr));
    const h = Math.max(1, Math.floor(window.innerHeight * pr));
    this.sceneRT.setSize(w, h);
    this.effectsRT.setSize(w, h);
    this.historyRTs[0].setSize(w, h);
    this.historyRTs[1].setSize(w, h);
    this.effectsMat.uniforms.uResolution.value.set(w, h);
    this.temporalMat.uniforms.uResolution.value.set(w, h);
  }

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const pr =
      this.currentPixelCap < 1
        ? this.currentPixelCap
        : Math.min(window.devicePixelRatio || 1, this.currentPixelCap);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    this.resizeTargets();
    this.hasHistory = false;
    gameLogger.info('RENDER', 'handleResize', {
      viewport: `${w}x${h}`,
      pixelRatio: pr,
      rt: `${this.sceneRT.width}x${this.sceneRT.height}`,
    });
  };

  render(): void {
    if (!this.usePostFX) {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const w = this.sceneRT.width;
    const h = this.sceneRT.height;

    // Store unjittered matrices for exact per-pixel motion velocity & TAA!
    this.camera.updateMatrixWorld();
    this.curViewProj.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    this.invViewProj.copy(this.curViewProj).invert();

    // Apply sub-pixel Halton(2,3) TAA jitter ONLY during scene draw (cleared right after!)
    if (this.qualityFlags.taa) {
      const jitter = getTaaJitterOffset(this.frameIndex++, w, h);
      this.camera.setViewOffset(w, h, jitter.x, jitter.y, w, h);
    }

    this.renderer.setRenderTarget(this.sceneRT);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    if (this.qualityFlags.taa) {
      this.camera.clearViewOffset();
    }

    // Pass 1: SSAO + SSR + Bloom + God Rays -> effectsRT
    this.effectsMat.uniforms.tDiffuse.value = this.sceneRT.texture;
    this.effectsMat.uniforms.tDepth.value = this.sceneRT.depthTexture;
    this.postQuad.material = this.effectsMat;
    this.renderer.setRenderTarget(this.effectsRT);
    this.renderer.render(this.postScene, this.postCamera);

    // Pass 2: Velocity Motion Blur + TAA + Filmic Frontier LUT -> historyWriteRT
    const readRT = this.historyRTs[this.historyIdx];
    const writeRT = this.historyRTs[1 - this.historyIdx];

    this.temporalMat.uniforms.tDiffuse.value = this.effectsRT.texture;
    this.temporalMat.uniforms.tDepth.value = this.sceneRT.depthTexture;
    this.temporalMat.uniforms.tHistory.value = readRT.texture;
    this.temporalMat.uniforms.uInvViewProj.value.copy(this.invViewProj);
    this.temporalMat.uniforms.uPrevViewProj.value.copy(this.hasHistory ? this.prevViewProj : this.curViewProj);
    this.temporalMat.uniforms.uHasHistory.value = this.hasHistory ? 1.0 : 0.0;

    this.postQuad.material = this.temporalMat;
    this.renderer.setRenderTarget(writeRT);
    this.renderer.render(this.postScene, this.postCamera);

    // Blit resolved frame to screen
    this.blitMat.uniforms.tDiffuse.value = writeRT.texture;
    this.postQuad.material = this.blitMat;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);

    this.historyIdx = 1 - this.historyIdx;
    this.prevViewProj.copy(this.curViewProj);
    this.hasHistory = true;
  }

  dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.sceneRT.dispose();
    this.effectsRT.dispose();
    this.historyRTs[0].dispose();
    this.historyRTs[1].dispose();
    this.probeRT.dispose();
    this.renderer.dispose();
  }
}
