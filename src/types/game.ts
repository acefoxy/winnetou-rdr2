import type { WeaponId } from './combat';
import type { RegionId } from './world';

export type GameMode =
  | 'title'
  | 'playing'
  | 'dialogue'
  | 'cutscene'
  | 'weapon_wheel'
  | 'map'
  | 'journal'
  | 'campfire'
  | 'shop'
  | 'debrief'
  | 'paused';

export type WeatherType = 'clear' | 'dust_storm' | 'rain' | 'snowstorm' | 'sandstorm';

export type LightingMood = 'golden_hour' | 'moody_overcast';

export type PlayerCharacterId = 'old_shatterhand' | 'old_firehand' | 'winnetou';

export type HorseTier = 'none' | 'mustang' | 'hatatitla' | 'iltschi';

export type SquadCommand = 'follow' | 'stealth' | 'attack';

export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export interface QualityPreset {
  level: QualityLevel;
  label: string;
  description: string;
  maxPixelRatio: number;
  shadows: boolean;
  shadowMapSize: number;
  postProcessing: boolean;
  reflectiveWater: boolean;
  grassDensity: number;
  treeDensity: number;
  terrainSegments: number;
  drawDistance: number;
  particlesScale: number;
  useHdriSky: boolean;
  ssao: boolean;
  volumetricGodRays: boolean;
  ssrAndProbe: boolean;
  bloom: boolean;
  taa: boolean;
  motionBlur: boolean;
  sss: boolean;
}

export type DifficultyLevel = 'story' | 'normal' | 'hard' | 'legend';

export interface DifficultyPreset {
  level: DifficultyLevel;
  label: string;
  description: string;
  enemyDamageMult: number;
  enemyHpMult: number;
  enemyFireRateMult: number;
  playerDamageMult: number;
  deadEyeRegenMult: number;
  coreDrainMult: number;
  stealthDetectMult: number;
  aimConeDot: number;
  rewardMult: number;
}

export interface CoreStats {
  health: number;        // 0..100 outer ring
  healthCore: number;    // 0..100 inner core
  stamina: number;       // 0..100 outer ring
  staminaCore: number;   // 0..100 inner core
  deadEye: number;       // 0..100 outer ring
  deadEyeCore: number;   // 0..100 inner core
  horseHealth: number;   // 0..100
  horseStamina: number;  // 0..100
  horseBonding: number;  // 1..4 level
  horseBondingXp: number;// 0..100 toward next level
}

export interface HonorState {
  value: number;         // -100..100
  rankTitle: string;     // 'Vogelvrij' .. 'Edele Westman'
  westmanTitle: string;  // 'Greenhorn' -> 'Old Shatterhand'
}

export interface BountyState {
  amount: number;
  wantedLevel: number;   // 0..5
  region: RegionId | null;
}

export interface InventoryState {
  money: number;
  ammo: Record<WeaponId, number>;
  magazine: Record<WeaponId, number>;
  provisions: {
    rawMeat: number;
    cookedMeat: number;
    coffee: number;
    tonic: number;
    bandage: number;
    herb: number;
  };
  pelts: {
    bison: number;
    grizzly: number;
    deer: number;
    wolf: number;
  };
  unlockedWeapons: WeaponId[];
  weaponCleanliness: Record<WeaponId, number>; // 0..100
}

export interface SaveSlotData {
  slotId: number;
  timestamp: number;
  label: string;
  currentBookId: number;
  currentMissionId: string;
  completedMissionIds: string[];
  completedSideQuestIds: string[];
  region: RegionId;
  playerPos: { x: number; z: number };
  protagonist: PlayerCharacterId;
  timeOfDay: number;
  weather: WeatherType;
  stats: CoreStats;
  honor: HonorState;
  bounty: BountyState;
  inventory: InventoryState;
  discoveredLandmarks: string[];
  unlockedCodexIds: string[];
  horseTier?: HorseTier;
  canonAlias?: string;
  canonItems?: string[];
  unlockedNarrationIds?: string[];
  completedNarrationIds?: string[];
  syncedViewpoints?: string[];
  tribeReputations?: Record<string, number>;
  sabotagedCamps?: string[];
  liberatedCaptives?: string[];
  missionMedals?: Record<string, { medal: 'bronze' | 'silver' | 'gold'; completedChallenges: string[] }>;
}

export interface NotificationMessage {
  id: string;
  text: string;
  accent?: 'gold' | 'crimson' | 'green' | 'blue';
  duration: number;
}
