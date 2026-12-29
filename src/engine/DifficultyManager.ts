import type { DifficultyLevel, DifficultyPreset } from '../types';

export const DIFFICULTY_ORDER: DifficultyLevel[] = ['story', 'normal', 'hard', 'legend'];

export const DIFFICULTY_PRESETS: Record<DifficultyLevel, DifficultyPreset> = {
  story: {
    level: 'story',
    label: 'Verhaal',
    description: 'Makkelijk — geniet ontspannen van alle 12 boeken',
    enemyDamageMult: 0.5,
    enemyHpMult: 0.7,
    enemyFireRateMult: 0.72,
    playerDamageMult: 1.45,
    deadEyeRegenMult: 1.6,
    coreDrainMult: 0.4,
    stealthDetectMult: 0.55,
    aimConeDot: 0.84,
    rewardMult: 1.0,
  },
  normal: {
    level: 'normal',
    label: 'Westman',
    description: 'Standaard — gebalanceerd Karl May-avontuur',
    enemyDamageMult: 1.0,
    enemyHpMult: 1.0,
    enemyFireRateMult: 1.0,
    playerDamageMult: 1.0,
    deadEyeRegenMult: 1.0,
    coreDrainMult: 1.0,
    stealthDetectMult: 1.0,
    aimConeDot: 0.89,
    rewardMult: 1.0,
  },
  hard: {
    level: 'hard',
    label: 'Zwaar',
    description: 'Uitdagend — scherpere vijanden, hogere beloning',
    enemyDamageMult: 1.5,
    enemyHpMult: 1.25,
    enemyFireRateMult: 1.3,
    playerDamageMult: 0.85,
    deadEyeRegenMult: 0.7,
    coreDrainMult: 1.4,
    stealthDetectMult: 1.35,
    aimConeDot: 0.93,
    rewardMult: 1.15,
  },
  legend: {
    level: 'legend',
    label: 'Legende',
    description: 'Realistisch — dodelijke gevechten (+35% beloning)',
    enemyDamageMult: 2.1,
    enemyHpMult: 1.45,
    enemyFireRateMult: 1.55,
    playerDamageMult: 0.75,
    deadEyeRegenMult: 0.5,
    coreDrainMult: 1.8,
    stealthDetectMult: 1.65,
    aimConeDot: 0.955,
    rewardMult: 1.35,
  },
};

const STORAGE_KEY = 'winnetou_rdr2_difficulty';
let fallbackLevel: DifficultyLevel = 'normal';

export function isValidDifficultyLevel(v: unknown): v is DifficultyLevel {
  return typeof v === 'string' && DIFFICULTY_ORDER.includes(v as DifficultyLevel);
}

export class DifficultyManager {
  private level: DifficultyLevel;

  constructor(initialLevel?: DifficultyLevel) {
    if (initialLevel && isValidDifficultyLevel(initialLevel)) {
      this.level = initialLevel;
    } else {
      this.level = DifficultyManager.loadSavedLevel();
    }
  }

  static loadSavedLevel(): DifficultyLevel {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (isValidDifficultyLevel(raw)) return raw;
      }
    } catch {
      // ignore storage errors
    }
    return fallbackLevel;
  }

  static saveLevel(level: DifficultyLevel): void {
    fallbackLevel = level;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, level);
      }
    } catch {
      // ignore storage errors
    }
  }

  getLevel(): DifficultyLevel {
    return this.level;
  }

  getPreset(level: DifficultyLevel = this.level): DifficultyPreset {
    return DIFFICULTY_PRESETS[level];
  }

  setLevel(level: DifficultyLevel): DifficultyPreset {
    this.level = level;
    DifficultyManager.saveLevel(level);
    return DIFFICULTY_PRESETS[level];
  }
}
