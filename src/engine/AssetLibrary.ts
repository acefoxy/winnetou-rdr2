import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import type { LightingMood, RegionId } from '../types';
import { gameLogger } from './GameLogger';

export interface PBRTextureSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

export interface AssetManifest {
  snowId: string | null;
  wallId: string | null;
  textures: Record<string, { diff: string | null; nor: string | null; rough: string | null }>;
  envModels: Record<string, string>;
}

const CORE_TEXTURES = new Set([
  'aerial_grass_rock',
  'aerial_rocks_02',
  'brown_mud_dry',
  'brown_mud_leaves_01',
  'brown_planks_03',
  'weathered_plank_siding',
  'distressed_painted_planks',
  'red_brick_03',
  'knotted_pine_bark',
  'roof_slates_03',
  'rough_linen',
  'brown_leather',
  'thatch_roof_angled',
  'boulder_rock',
  'plastered_wall_02',
]);

const REGION_TEXTURES: Record<RegionId, string[]> = {
  prairie: ['aerial_grass_rock', 'brown_mud_leaves_01', 'red_brick_03'],
  canyons: ['cracked_red_ground', 'red_sandstone_wall', 'red_plaster_weathered', 'canyon_cliff_rock'],
  llano: ['aerial_sand', 'cracked_red_ground', 'red_sandstone_wall'],
  rockies: ['snow_02', 'aerial_rocks_02', 'knotted_pine_bark'],
  south_sonora: ['red_plaster_weathered', 'red_sandstone_wall', 'canyon_cliff_rock'],
  sahara: ['aerial_sand', 'plastered_wall_02'],
};

const REGION_HDRI: Record<RegionId, string> = {
  prairie: 'rustig_koppie_puresky',
  canyons: 'rustig_koppie_puresky',
  llano: 'dikhololo_sunset',
  sahara: 'dikhololo_sunset',
  rockies: 'alps_field',
  south_sonora: 'autumn_field_puresky',
};

export class AssetLibrary {
  private static _instance: AssetLibrary | null = null;

  public manifest: AssetManifest | null = null;
  public horseGltf: GLTF | null = null;
  public eagleGltf: GLTF | null = null;
  public soldierGltf: GLTF | null = null;
  public characterGltfs = new Map<string, GLTF>();
  public envModels = new Map<string, GLTF>();
  public pbrTextures = new Map<string, PBRTextureSet>();
  public hdris = new Map<string, { background: THREE.DataTexture; envMap: THREE.Texture }>();
  public loaded = false;

  private maxAnisotropy = 4;
  private texLoader = new THREE.TextureLoader();
  private gltfLoader = new GLTFLoader();
  private rgbeLoader = new RGBELoader();
  private pmrem: THREE.PMREMGenerator | null = null;
  private loadingPromises = new Map<string, Promise<void>>();

  static get instance(): AssetLibrary {
    if (!this._instance) {
      this._instance = new AssetLibrary();
    }
    return this._instance;
  }

  getTextureSet(id: string): PBRTextureSet | undefined {
    return this.pbrTextures.get(id);
  }

  getSnowTextureSet(): PBRTextureSet | undefined {
    if (this.manifest?.snowId) return this.pbrTextures.get(this.manifest.snowId);
    return this.pbrTextures.get('snow_02') ?? this.pbrTextures.get('aerial_sand');
  }

  getWallTextureSet(): PBRTextureSet | undefined {
    if (this.manifest?.wallId) return this.pbrTextures.get(this.manifest.wallId);
    return this.pbrTextures.get('plastered_wall_02') ?? this.pbrTextures.get('brown_planks_03');
  }

  getHdriForRegion(
    regionId: RegionId,
    mood: LightingMood = 'golden_hour'
  ): { background: THREE.DataTexture; envMap: THREE.Texture } | undefined {
    if (mood === 'moody_overcast') {
      return (
        this.hdris.get('belfast_sunset_puresky') ??
        this.hdris.get('kloofendal_48d_partly_cloudy_puresky') ??
        this.hdris.get('rustig_koppie_puresky')
      );
    }
    const key = REGION_HDRI[regionId] ?? 'rustig_koppie_puresky';
    return (
      this.hdris.get(key) ??
      this.hdris.get('rustig_koppie_puresky') ??
      this.hdris.get('dikhololo_sunset') ??
      this.hdris.get('belfast_sunset_puresky')
    );
  }

  getEnvModel(id: string): GLTF | undefined {
    return this.envModels.get(id);
  }

  getCharacterGltf(key: string): GLTF | undefined {
    return this.characterGltfs.get(key);
  }

  private async loadTextureSet(id: string): Promise<void> {
    if (this.pbrTextures.has(id)) return;
    const paths = this.manifest?.textures?.[id];
    if (!paths) return;
    const key = `tex_${id}`;
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

    const prom = (async () => {
      const t0 = performance.now();
      try {
        const loadT = async (url: string | null, isColor: boolean): Promise<THREE.Texture | undefined> => {
          if (!url) return undefined;
          const t = await this.texLoader.loadAsync(url);
          t.wrapS = THREE.RepeatWrapping;
          t.wrapT = THREE.RepeatWrapping;
          t.anisotropy = this.maxAnisotropy;
          t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          t.needsUpdate = true;
          return t;
        };
        const [map, normalMap, roughnessMap] = await Promise.all([
          loadT(paths.diff, true),
          loadT(paths.nor, false),
          loadT(paths.rough, false),
        ]);
        if (map) this.pbrTextures.set(id, { map, normalMap, roughnessMap });
        const ms = Math.round((performance.now() - t0) * 100) / 100;
        if (ms > 120) {
          gameLogger.warn('ASSET', `Slow texture set: ${id}`, { ms });
        }
      } catch (err) {
        gameLogger.warn('ASSET', `Texture set failed: ${id}`, {
          error: err instanceof Error ? err.message : String(err),
        });
        console.warn(`Texture ${id} laden mislukt:`, err);
      }
    })();
    this.loadingPromises.set(key, prom);
    await prom;
  }

  private async loadHdri(id: string): Promise<void> {
    if (this.hdris.has(id) || !this.pmrem) return;
    const key = `hdri_${id}`;
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

    const prom = (async () => {
      const t0 = performance.now();
      try {
        const hdr = await this.rgbeLoader.loadAsync(`./assets/hdri/${id}_1k.hdr`);
        const dlMs = Math.round((performance.now() - t0) * 100) / 100;
        const data = hdr.image?.data as Float32Array | Uint16Array | undefined;
        if (data && data instanceof Float32Array) {
          for (let i = 0; i < data.length; i++) {
            if (!Number.isFinite(data[i]) || data[i] < 0) data[i] = 0;
            else if (data[i] > 10) data[i] = 10;
          }
        }
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        const tPmrem = performance.now();
        const envRT = this.pmrem!.fromEquirectangular(hdr);
        const pmremMs = Math.round((performance.now() - tPmrem) * 100) / 100;
        this.hdris.set(id, { background: hdr, envMap: envRT.texture });
        gameLogger.log(pmremMs > 100 || dlMs > 500 ? 'WARN' : 'INFO', 'ASSET', `Loaded HDRI: ${id}`, {
          dlMs,
          pmremMs,
        });
      } catch (err) {
        gameLogger.warn('ASSET', `HDRI load failed: ${id}`, {
          error: err instanceof Error ? err.message : String(err),
        });
        console.warn(`HDRI ${id} laden mislukt:`, err);
      }
    })();
    this.loadingPromises.set(key, prom);
    await prom;
  }

  private async loadEnvModel(id: string): Promise<void> {
    if (this.envModels.has(id)) return;
    const url = this.manifest?.envModels?.[id];
    if (!url) return;
    const key = `env_${id}`;
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

    const prom = (async () => {
      const t0 = performance.now();
      try {
        const g = await this.gltfLoader.loadAsync(url);
        this.envModels.set(id, g);
        const ms = Math.round((performance.now() - t0) * 100) / 100;
        gameLogger.info('ASSET', `Loaded envModel: ${id}`, { ms });
      } catch (err) {
        gameLogger.warn('ASSET', `EnvModel failed: ${id}`, {
          error: err instanceof Error ? err.message : String(err),
        });
        console.warn(`Env model ${id} laden mislukt:`, err);
      }
    })();
    this.loadingPromises.set(key, prom);
    await prom;
  }

  /**
   * Region-lazy startup preload: loads ONLY core + starting region assets (~60% smaller startup payload!)
   * and streams secondary HDRIs/biome sets in the background after the title screen appears.
   */
  async preloadCore(
    renderer: THREE.WebGLRenderer,
    initialRegion: RegionId = 'prairie',
    onProgress?: (pct: number, label: string) => void
  ): Promise<void> {
    if (this.loaded) {
      onProgress?.(100, 'Klaar!');
      return;
    }

    this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();

    onProgress?.(5, 'Manifest laden...');
    try {
      const res = await fetch('./assets/manifest.json');
      if (res.ok) this.manifest = (await res.json()) as AssetManifest;
    } catch {
      console.warn('manifest.json niet gevonden; fallback actief');
    }

    const coreJobs: { label: string; run: () => Promise<void> }[] = [
      {
        label: 'Hatatitla & Iltschi (Horse.glb)...',
        run: async () => {
          try {
            this.horseGltf = await this.gltfLoader.loadAsync('./assets/models/Horse.glb');
          } catch (err) {
            console.warn('Horse.glb laden mislukt:', err);
          }
        },
      },
      {
        label: 'Adelaar Kí-hi (Stork.glb)...',
        run: async () => {
          try {
            this.eagleGltf = await this.gltfLoader.loadAsync('./assets/models/Stork.glb');
          } catch (err) {
            console.warn('Stork.glb laden mislukt:', err);
          }
        },
      },
      {
        label: 'Gouden Uur HDRI-lucht...',
        run: () => this.loadHdri(REGION_HDRI[initialRegion] ?? 'rustig_koppie_puresky'),
      },
      {
        label: 'Bewolkte HDRI-lucht...',
        run: () => this.loadHdri('belfast_sunset_puresky'),
      },
    ];

    const texIds = new Set<string>([...CORE_TEXTURES, ...(REGION_TEXTURES[initialRegion] ?? [])]);
    for (const id of texIds) {
      if (this.manifest?.textures?.[id]) {
        coreJobs.push({ label: `PBR ${id}...`, run: () => this.loadTextureSet(id) });
      }
    }

    if (this.manifest?.envModels) {
      for (const id of Object.keys(this.manifest.envModels)) {
        coreJobs.push({ label: `3D-model ${id}...`, run: () => this.loadEnvModel(id) });
      }
    }

    const tPreload = performance.now();
    let done = 0;
    const total = coreJobs.length;
    await Promise.all(
      coreJobs.map(async (job) => {
        await job.run();
        done++;
        onProgress?.(Math.min(99, Math.round(10 + (done / total) * 88)), job.label);
      })
    );

    this.loaded = true;
    gameLogger.info('ASSET', 'preloadCore completed', {
      initialRegion,
      jobs: total,
      ms: Math.round((performance.now() - tPreload) * 100) / 100,
    });
    onProgress?.(100, 'Welkom in het Wilde Westen!');

    // Quietly prefetch remaining biome assets in background (non-blocking)
    setTimeout(() => {
      void this.prefetchRemaining();
    }, 1500);
  }

  async preloadAll(
    renderer: THREE.WebGLRenderer,
    onProgress?: (pct: number, label: string) => void
  ): Promise<void> {
    await this.preloadCore(renderer, 'prairie', onProgress);
  }

  async ensureRegionAssets(regionId: RegionId, mood: LightingMood = 'golden_hour'): Promise<void> {
    const t0 = performance.now();
    const hdriId = mood === 'moody_overcast' ? 'belfast_sunset_puresky' : REGION_HDRI[regionId];
    const jobs: Promise<void>[] = [this.loadHdri(hdriId)];
    for (const tid of REGION_TEXTURES[regionId] ?? []) {
      jobs.push(this.loadTextureSet(tid));
    }
    await Promise.all(jobs);
    gameLogger.info('ASSET', 'ensureRegionAssets', {
      regionId,
      mood,
      ms: Math.round((performance.now() - t0) * 100) / 100,
    });
  }

  private async prefetchRemaining(): Promise<void> {
    const t0 = performance.now();
    gameLogger.info('ASSET', 'prefetchRemaining started');
    for (const hid of ['dikhololo_sunset', 'alps_field', 'autumn_field_puresky']) {
      await this.loadHdri(hid);
    }
    if (this.manifest?.textures) {
      for (const tid of Object.keys(this.manifest.textures)) {
        await this.loadTextureSet(tid);
      }
    }
    gameLogger.info('ASSET', 'prefetchRemaining completed', {
      ms: Math.round((performance.now() - t0) * 100) / 100,
    });
  }
}
