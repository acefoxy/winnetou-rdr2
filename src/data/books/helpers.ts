import type {
  DialogueLine,
  EnemyGroupSpec,
  MissionStage,
  RegionId,
  SetPieceId,
  StageType,
  WeatherType,
} from '../../types';
import { getLandmarkById } from '../regions';

export function lmPos(landmarkId: string, ox = 0, oz = 0): { x: number; z: number; landmarkId: string } {
  const lm = getLandmarkById(landmarkId);
  if (!lm) {
    return { x: ox, z: oz, landmarkId };
  }
  return { x: lm.x + ox, z: lm.z + oz, landmarkId };
}

export function line(
  speaker: string,
  text: string,
  role?: string,
  portraitColor = '#d4a853',
  choices?: DialogueLine['choices']
): DialogueLine {
  return { speaker, role, portraitColor, text, choices };
}

export function stage(
  id: string,
  type: StageType,
  title: string,
  objectiveText: string,
  targetLocation: { x: number; z: number; landmarkId?: string },
  opts: Partial<Omit<MissionStage, 'id' | 'type' | 'title' | 'objectiveText' | 'targetLocation'>> = {}
): MissionStage {
  return {
    id,
    type,
    title,
    objectiveText,
    targetLocation,
    radius: opts.radius ?? (type === 'dialogue' || type === 'cutscene' ? 14 : type === 'combat' || type === 'defend' ? 28 : 18),
    ...opts,
  };
}

export function enemies(
  label: string,
  archetype: EnemyGroupSpec['archetype'],
  count: number,
  extra: Partial<EnemyGroupSpec> = {}
): EnemyGroupSpec {
  return { label, archetype, count, ...extra };
}

export type StageOpts = {
  region?: RegionId;
  weather?: WeatherType;
  setPiece?: SetPieceId;
};
