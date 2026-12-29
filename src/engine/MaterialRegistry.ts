import * as THREE from 'three';
import { AssetLibrary } from './AssetLibrary';
import { TextureFactory } from './TextureFactory';

/**
 * Central PBR material cache preventing duplicate WebGL textures & materials
 * (replaces per-building set.map.clone() which caused 133 duplicate GPU textures).
 */
export class MaterialRegistry {
  private static cache = new Map<string, THREE.MeshStandardMaterial>();
  private static contactMat: THREE.MeshBasicMaterial | null = null;
  private static darkDoorMat: THREE.MeshStandardMaterial | null = null;
  private static glassMat: THREE.MeshBasicMaterial | null = null;

  static clear(): void {
    this.cache.clear();
    this.contactMat = null;
    this.darkDoorMat = null;
    this.glassMat = null;
  }

  private static getOrBuild(
    key: string,
    texId: string,
    tint: number,
    aoVariant: 'timber' | 'leather' | 'mud' | 'stone' | 'fabric',
    roughness = 0.94,
    metalness = 0.0,
    envMapIntensity = 0.34,
    normalScale = 1.25
  ): THREE.MeshStandardMaterial {
    const existing = this.cache.get(key);
    if (existing) return existing;

    const set = AssetLibrary.instance.getTextureSet(texId);
    const mat = new THREE.MeshStandardMaterial({
      color: tint,
      aoMap: TextureFactory.getWeatheredAOMap(aoVariant),
      aoMapIntensity: 0.46,
      roughness,
      metalness,
      envMapIntensity,
    });
    if (set?.map) mat.map = set.map;
    if (set?.normalMap) {
      mat.normalMap = set.normalMap;
      mat.normalScale = new THREE.Vector2(normalScale, normalScale);
    }
    if (set?.roughnessMap) mat.roughnessMap = set.roughnessMap;

    this.cache.set(key, mat);
    return mat;
  }

  static getWood(
    preferredId: 'weathered_plank_siding' | 'distressed_painted_planks' | 'brown_planks_03' = 'weathered_plank_siding',
    tint = 0xb89670
  ): THREE.MeshStandardMaterial {
    const id = AssetLibrary.instance.getTextureSet(preferredId) ? preferredId : 'brown_planks_03';
    return this.getOrBuild(`wood_${id}_${tint}`, id, tint, 'timber', 0.94, 0.0, 0.32, 1.3);
  }

  static getRoof(tint = 0x463d38): THREE.MeshStandardMaterial {
    const id = AssetLibrary.instance.getTextureSet('roof_slates_03') ? 'roof_slates_03' : 'brown_planks_03';
    return this.getOrBuild(`roof_${id}_${tint}`, id, tint, 'stone', 0.92, 0.04, 0.36, 1.2);
  }

  static getBrick(tint = 0xc9a894): THREE.MeshStandardMaterial {
    const id = AssetLibrary.instance.getTextureSet('red_brick_03') ? 'red_brick_03' : 'plastered_wall_02';
    return this.getOrBuild(`brick_${id}_${tint}`, id, tint, 'stone', 0.93, 0.0, 0.32, 1.35);
  }

  static getWall(
    preferredId: 'red_plaster_weathered' | 'red_sandstone_wall' | 'plastered_wall_02' = 'plastered_wall_02',
    tint = 0xe8ccb0
  ): THREE.MeshStandardMaterial {
    const id = AssetLibrary.instance.getTextureSet(preferredId) ? preferredId : 'plastered_wall_02';
    return this.getOrBuild(`wall_${id}_${tint}`, id, tint, 'stone', 0.95, 0.0, 0.28, 1.2);
  }

  static getThatch(tint = 0xd9be7a): THREE.MeshStandardMaterial {
    return this.getOrBuild(`thatch_${tint}`, 'thatch_roof_angled', tint, 'fabric', 0.96, 0.0, 0.24, 1.25);
  }

  static getLinen(tint = 0xd8cab0): THREE.MeshStandardMaterial {
    const mat = this.getOrBuild(`linen_${tint}`, 'rough_linen', tint, 'fabric', 0.95, 0.0, 0.25, 0.85);
    mat.side = THREE.DoubleSide;
    return mat;
  }

  static getPineBark(tint = 0xffffff): THREE.MeshStandardMaterial {
    const id = AssetLibrary.instance.getTextureSet('knotted_pine_bark')
      ? 'knotted_pine_bark'
      : AssetLibrary.instance.getTextureSet('tree_bark')
        ? 'tree_bark'
        : 'weathered_plank_siding';
    return this.getOrBuild(`bark_${id}_${tint}`, id, tint, 'timber', 0.96, 0.0, 0.24, 1.45);
  }

  static getBrushedSteel(tint = 0x423d39): THREE.MeshStandardMaterial {
    const key = `steel_${tint}`;
    const existing = this.cache.get(key);
    if (existing) return existing;
    const brushed = TextureFactory.getBrushedSteelMaps();
    const mat = new THREE.MeshStandardMaterial({
      color: tint,
      map: brushed.map,
      normalMap: brushed.normalMap,
      roughnessMap: brushed.roughnessMap,
      metalnessMap: brushed.metalnessMap,
      roughness: 0.48,
      metalness: 0.86,
      envMapIntensity: 0.72,
    });
    this.cache.set(key, mat);
    return mat;
  }

  static getRock(texId: 'boulder_rock' | 'canyon_cliff_rock', tint = 0xffffff): THREE.MeshStandardMaterial {
    const id = AssetLibrary.instance.getTextureSet(texId) ? texId : 'aerial_rocks_02';
    return this.getOrBuild(`rock_${id}_${tint}`, id, tint, 'stone', 0.94, 0.0, 0.26, 1.35);
  }

  static getTipiCanvas(): THREE.MeshStandardMaterial {
    const key = 'tipi_canvas_shared';
    const existing = this.cache.get(key);
    if (existing) return existing;
    const linenNor = AssetLibrary.instance.getTextureSet('rough_linen')?.normalMap;
    const mat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getTipiCanvasTexture(),
      aoMap: TextureFactory.getWeatheredAOMap('fabric'),
      aoMapIntensity: 0.35,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.25,
      side: THREE.DoubleSide,
    });
    if (linenNor) {
      mat.normalMap = linenNor;
      mat.normalScale = new THREE.Vector2(0.55, 0.55);
    }
    this.cache.set(key, mat);
    return mat;
  }

  static getWindowPane(): THREE.MeshStandardMaterial {
    const key = 'window_pane_shared';
    const existing = this.cache.get(key);
    if (existing) return existing;
    const paneTex = TextureFactory.getWindowPaneTexture(true);
    const mat = new THREE.MeshStandardMaterial({
      map: paneTex,
      emissiveMap: paneTex,
      emissive: new THREE.Color(0xff9d3a),
      emissiveIntensity: 0.48,
      roughness: 0.22,
      metalness: 0.15,
    });
    this.cache.set(key, mat);
    return mat;
  }

  static getDarkDoor(): THREE.MeshStandardMaterial {
    if (!this.darkDoorMat) {
      this.darkDoorMat = new THREE.MeshStandardMaterial({ color: 0x1b120c, roughness: 0.98 });
    }
    return this.darkDoorMat;
  }

  static getLanternGlass(): THREE.MeshBasicMaterial {
    if (!this.glassMat) {
      this.glassMat = new THREE.MeshBasicMaterial({ color: 0xffd580 });
    }
    return this.glassMat;
  }

  static getContactShadow(): THREE.MeshBasicMaterial {
    if (!this.contactMat) {
      this.contactMat = new THREE.MeshBasicMaterial({
        map: TextureFactory.getContactShadowTexture(),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
    }
    return this.contactMat;
  }

  static getSignboardMaterial(
    title: string,
    subtitle?: string,
    bg = '#3e291b',
    border = '#b58d46'
  ): THREE.MeshStandardMaterial {
    const key = `sign_${title}_${subtitle ?? ''}_${bg}_${border}`;
    const existing = this.cache.get(key);
    if (existing) return existing;
    const mat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getSignboardTexture(title, subtitle, bg, border),
      roughness: 0.84,
      envMapIntensity: 0.25,
    });
    this.cache.set(key, mat);
    return mat;
  }
}
