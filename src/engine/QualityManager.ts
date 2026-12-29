import type { QualityLevel, QualityPreset } from '../types';

export const QUALITY_ORDER: QualityLevel[] = ['low', 'medium', 'high', 'ultra'];

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  low: {
    level: 'low',
    label: 'Laag',
    description: 'Slechtere PC / maximale FPS',
    maxPixelRatio: 0.75,
    shadows: false,
    shadowMapSize: 512,
    postProcessing: false,
    reflectiveWater: false,
    grassDensity: 0.12,
    treeDensity: 0.4,
    terrainSegments: 96,
    drawDistance: 1150,
    particlesScale: 0.35,
    useHdriSky: false,
    ssao: false,
    volumetricGodRays: false,
    ssrAndProbe: false,
    bloom: false,
    taa: false,
    motionBlur: false,
    sss: true,
  },
  medium: {
    level: 'medium',
    label: 'Gemiddeld',
    description: 'Laptop / gebalanceerd',
    maxPixelRatio: 1.0,
    shadows: true,
    shadowMapSize: 1024,
    postProcessing: false,
    reflectiveWater: false,
    grassDensity: 0.35,
    treeDensity: 0.65,
    terrainSegments: 140,
    drawDistance: 1650,
    particlesScale: 0.65,
    useHdriSky: true,
    ssao: false,
    volumetricGodRays: false,
    ssrAndProbe: false,
    bloom: false,
    taa: false,
    motionBlur: false,
    sss: true,
  },
  high: {
    level: 'high',
    label: 'Hoog',
    description: 'Standaard / scherp & vloeiend',
    maxPixelRatio: 1.5,
    shadows: true,
    shadowMapSize: 2048,
    postProcessing: true,
    reflectiveWater: true,
    grassDensity: 0.75,
    treeDensity: 0.85,
    terrainSegments: 180,
    drawDistance: 2200,
    particlesScale: 1.0,
    useHdriSky: true,
    ssao: true,
    volumetricGodRays: true,
    ssrAndProbe: true,
    bloom: true,
    taa: true,
    motionBlur: true,
    sss: true,
  },
  ultra: {
    level: 'ultra',
    label: 'Ultra',
    description: 'RDR2 Cinema / hoogste detail',
    maxPixelRatio: 2.0,
    shadows: true,
    shadowMapSize: 2048,
    postProcessing: true,
    reflectiveWater: true,
    grassDensity: 1.0,
    treeDensity: 1.0,
    terrainSegments: 210,
    drawDistance: 2600,
    particlesScale: 1.25,
    useHdriSky: true,
    ssao: true,
    volumetricGodRays: true,
    ssrAndProbe: true,
    bloom: true,
    taa: true,
    motionBlur: true,
    sss: true,
  },
};

const STORAGE_KEY = 'winnetou_rdr2_quality';
let fallbackLevel: QualityLevel = 'high';

export function isValidQualityLevel(v: unknown): v is QualityLevel {
  return typeof v === 'string' && QUALITY_ORDER.includes(v as QualityLevel);
}

export class QualityManager {
  private level: QualityLevel;

  constructor(initialLevel?: QualityLevel) {
    if (initialLevel && isValidQualityLevel(initialLevel)) {
      this.level = initialLevel;
    } else {
      this.level = QualityManager.loadSavedLevel();
    }
  }

  static loadSavedLevel(): QualityLevel {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (isValidQualityLevel(raw)) return raw;
      }
    } catch {
      // ignore storage errors
    }
    return fallbackLevel;
  }

  static saveLevel(level: QualityLevel): void {
    fallbackLevel = level;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, level);
      }
    } catch {
      // ignore storage errors
    }
  }

  getLevel(): QualityLevel {
    return this.level;
  }

  getPreset(level: QualityLevel = this.level): QualityPreset {
    return QUALITY_PRESETS[level];
  }

  setLevel(level: QualityLevel): QualityPreset {
    this.level = level;
    QualityManager.saveLevel(level);
    return QUALITY_PRESETS[level];
  }
}
