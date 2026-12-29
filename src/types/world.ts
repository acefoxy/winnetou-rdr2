export type RegionId =
  | 'prairie'
  | 'canyons'
  | 'llano'
  | 'rockies'
  | 'south_sonora'
  | 'sahara';

export type LandmarkType =
  | 'town'
  | 'fort'
  | 'pueblo'
  | 'camp'
  | 'farm'
  | 'mountain'
  | 'oasis'
  | 'fortress'
  | 'castle'
  | 'harbor'
  | 'train_station'
  | 'oil_field'
  | 'lake'
  | 'grave';

export interface Vec2 {
  x: number;
  z: number;
}

export interface LandmarkDef {
  id: string;
  name: string;
  subtitle: string;
  region: RegionId;
  x: number;
  z: number;
  radius: number;
  type: LandmarkType;
  icon: string;
  fastTravel: boolean;
  signboardText?: string;
  description: string;
  discoveredByDefault?: boolean;
  buildings?: string[];
  isShop?: boolean;
  isCamp?: boolean;
}

export interface SkyPalette {
  zenithDay: string;
  horizonDay: string;
  zenithSunset: string;
  horizonSunset: string;
  fogDay: string;
  fogNight: string;
  groundBase: string;
  groundSlope: string;
  groundHigh: string;
}

export interface HuntingZone {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  species: ('bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang' | 'camel')[];
  herdCount?: number;
}

export interface RegionDef {
  id: RegionId;
  name: string;
  subtitle: string;
  description: string;
  atlasCoords: { x: number; y: number }; // 0..100 normalized on Grote Atlas
  climate: 'temperate' | 'arid_canyon' | 'salt_desert' | 'alpine' | 'subtropical' | 'sahara';
  worldSize: number; // 1200x1200 m
  terrainSeed: number;
  waterLevel: number;
  skyPalette: SkyPalette;
  roads: Vec2[][];
  rivers: { width: number; points: Vec2[] }[];
  railPath?: Vec2[];
  boatPath?: Vec2[];
  landmarks: LandmarkDef[];
  huntingZones: HuntingZone[];
  defaultSpawn: Vec2;
  booksFeatured: number[];
}

export interface CustomWaypoint {
  region: RegionId;
  x: number;
  z: number;
  label?: string;
}

export interface DynamicVehiclePos {
  id: 'steam_train' | 'steamboat_dogfish';
  name: string;
  x: number;
  z: number;
  heading: number;
  icon: string;
}

export interface ViewpointDef {
  id: string;
  region: RegionId;
  title: string;
  landmarkId: string;
  x: number;
  z: number;
  towerHeight: number;
  landingX: number;
  landingZ: number;
  landingType: 'haycart' | 'water' | 'snowbank';
  revealLandmarkIds: string[];
}

export interface ClimbableVolume {
  id: string;
  x: number;
  z: number;
  baseY: number;
  topY: number;
  radius: number;
  type: 'tower' | 'ladder' | 'wall' | 'tree' | 'rock';
  viewpointId?: string;
}

export type TribeId =
  | 'mescalero_apaches'
  | 'mimbrenjo_apaches'
  | 'kiowas'
  | 'sioux'
  | 'comanches'
  | 'poncas'
  | 'utahs'
  | 'crows'
  | 'navajos'
  | 'bedouins';

export interface TribeDef {
  id: TribeId;
  name: string;
  leader: string;
  region: RegionId;
  campLandmarkId?: string;
  initialReputation: number; // -100..+100
  description: string;
  warSmokePos: { x: number; z: number };
}

export interface SolidCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}
