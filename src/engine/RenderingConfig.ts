import type { LightingMood } from '../types';

export interface LightingMoodProfile {
  mood: LightingMood;
  label: string;
  sunElevation: number;
  sunAzimuthX: number;
  sunAzimuthZ: number;
  sunColor: string;
  sunIntensity: number;
  hemiIntensity: number;
  envIntensity: number;
  backgroundIntensity: number;
  fogColorTint: string;
  fogDensity: number;
  mistColor: string;
  mistOpacity: number;
  godRayIntensity: number;
  lutWarmth: number;
  lutDesaturation: number;
  wetnessBase: number;
}

export const LIGHTING_MOOD_PROFILES: Record<LightingMood, LightingMoodProfile> = {
  golden_hour: {
    mood: 'golden_hour',
    label: 'Gouden Uur',
    sunElevation: 0.34,
    sunAzimuthX: 0.82,
    sunAzimuthZ: 0.32,
    sunColor: '#ffd494',
    sunIntensity: 3.45,
    hemiIntensity: 0.42,
    envIntensity: 0.46,
    backgroundIntensity: 1.02,
    fogColorTint: '#d8b082',
    fogDensity: 0.00072,
    mistColor: '#e4c293',
    mistOpacity: 0.14,
    godRayIntensity: 0.24,
    lutWarmth: 0.42,
    lutDesaturation: 0.14,
    wetnessBase: 0.28,
  },
  moody_overcast: {
    mood: 'moody_overcast',
    label: 'Bewolkt Front',
    sunElevation: 0.48,
    sunAzimuthX: -0.58,
    sunAzimuthZ: -0.42,
    sunColor: '#c2cbd6',
    sunIntensity: 1.65,
    hemiIntensity: 0.56,
    envIntensity: 0.58,
    backgroundIntensity: 0.72,
    fogColorTint: '#7a8591',
    fogDensity: 0.00138,
    mistColor: '#8d99a6',
    mistOpacity: 0.24,
    godRayIntensity: 0.1,
    lutWarmth: -0.18,
    lutDesaturation: 0.34,
    wetnessBase: 0.68,
  },
};

export function getLightingMoodProfile(mood: LightingMood): LightingMoodProfile {
  return LIGHTING_MOOD_PROFILES[mood];
}

export function halton(index: number, base: number): number {
  let f = 1;
  let r = 0;
  let i = index;
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
}

/**
 * 8-sample Halton(2, 3) sub-pixel TAA jitter sequence in pixel units centered in [-0.5, 0.5].
 * Passed into camera.setViewOffset(w, h, j.x, j.y, w, h) and cleared right after scene draw.
 */
export function getTaaJitterOffset(
  frameIndex: number,
  width: number,
  height: number
): { x: number; y: number } {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const sample = (frameIndex % 8) + 1;
  const jx = (halton(sample, 2) - 0.5) * (safeW / safeW);
  const jy = (halton(sample, 3) - 0.5) * (safeH / safeH);
  return { x: jx, y: jy };
}

/**
 * Returns 0 when aiming or in Dead Eye so gunplay stays razor-sharp,
 * and scales smoothly up to 1.0 when sprinting or galloping on horseback.
 */
export function computeMotionBlurScale(
  isAiming: boolean,
  deadEye: boolean,
  speed: number
): number {
  if (isAiming || deadEye) return 0;
  const normalized = Math.max(0, Math.min(1, (speed - 2.0) / 10.5));
  return normalized * normalized * (3 - 2 * normalized);
}
