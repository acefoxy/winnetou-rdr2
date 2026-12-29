import type {
  DialogueLine,
  EnemyGroupSpec,
  MissionDef,
  MissionStage,
  RegionId,
  StageType,
  WeatherType,
} from '../../types';
import { lmPos } from '../books/helpers';

/**
 * Compacte step-DSL voor Boek 1: één regel per minimissie.
 * Wapens/paard/naam/items komen UITSLUITEND uit stap-effecten (Fx), nooit uit losse tabellen.
 */
export type Step = Omit<MissionStage, 'id'>;
export type Pos = { x: number; z: number; landmarkId?: string };
export type Fx = Partial<
  Pick<
    MissionStage,
    | 'unlockWeapons'
    | 'lockWeapons'
    | 'unlockHorse'
    | 'equipWeapon'
    | 'setAlias'
    | 'addItem'
    | 'rep'
    | 'narrationId'
    | 'shopBundle'
    | 'timeOfDay'
    | 'weather'
    | 'radius'
  >
>;

export const at = (landmark: string, dx = 0, dz = 0): Pos => lmPos(landmark, dx, dz);

const COLORS: Record<string, string> = {
  'Mr. Henry': '#d4a853',
  'Sam Hawkens': '#a38252',
  'Will Parker': '#859472',
  'Dick Stone': '#9c6b4e',
  Bancroft: '#b89c68',
  Rattler: '#a8322d',
  Winnetou: '#c93a32',
  'Intschu-tschuna': '#d4a853',
  'Nscho-tschi': '#3c8596',
  'Klekih-petra': '#cfd4d9',
  Tangua: '#a9442d',
  Santer: '#6b3a3a',
  Verteller: '#e8dcc0',
};

export function lines(pairs: [string, string][]): DialogueLine[] {
  return pairs.map(([speaker, text]) => ({
    speaker,
    text,
    portraitColor: COLORS[speaker] ?? '#d4a853',
    role: speaker.startsWith('Old Shatterhand') || speaker === 'Charley' ? 'Westman' : undefined,
  }));
}

function mk(type: StageType, title: string, objectiveText: string, pos: Pos, extra: Partial<Step> = {}, fx: Fx = {}): Step {
  const radius =
    fx.radius ?? extra.radius ?? (type === 'dialogue' || type === 'cutscene' || type === 'interact' ? 14 : type === 'combat' || type === 'defend' ? 28 : 18);
  return { type, title, objectiveText, targetLocation: pos, ...extra, ...fx, radius } as Step;
}

export const say = (title: string, obj: string, pos: Pos, dl: [string, string][], fx: Fx = {}): Step =>
  mk('dialogue', title, obj, pos, { dialogueLines: lines(dl) }, fx);
export const cut = (title: string, obj: string, pos: Pos, dl: [string, string][], fx: Fx = {}): Step =>
  mk('cutscene', title, obj, pos, { dialogueLines: lines(dl) }, fx);
export const go = (title: string, obj: string, pos: Pos, fx: Fx = {}): Step => mk('travel', title, obj, pos, {}, { radius: 20, ...fx });
export const ride = (title: string, obj: string, pos: Pos, fx: Fx = {}): Step => mk('mounted_chase', title, obj, pos, {}, { radius: 24, ...fx });
export const act = (title: string, obj: string, pos: Pos, fx: Fx = {}): Step => mk('interact', title, obj, pos, {}, fx);
export const look = (title: string, obj: string, pos: Pos, clue: string, fx: Fx = {}): Step =>
  mk('investigate', title, obj, pos, { clueText: clue }, fx);
export const track = (title: string, obj: string, pos: Pos, from: { x: number; z: number }, fx: Fx = {}): Step =>
  mk('track', title, obj, pos, { trackStart: from }, { radius: 22, ...fx });
export const stalk = (title: string, obj: string, pos: Pos, fx: Fx = {}): Step =>
  mk('stealth_eavesdrop', title, obj, pos, { stealthRequired: true }, fx);
export const survey = (title: string, obj: string, pos: Pos, points: { x: number; z: number; label: string }[], fx: Fx = {}): Step =>
  mk('survey', title, obj, pos, { surveyPoints: points }, { radius: 18, ...fx });
export const shoot = (
  title: string,
  obj: string,
  pos: Pos,
  n: number,
  fx: Fx = {},
  style: 'bullseye' | 'cactus' | 'bottle' = 'bullseye'
): Step =>
  mk(
    'target_practice',
    title,
    obj,
    pos,
    { targets: Array.from({ length: n }, (_, i) => ({ x: pos.x + (i - (n - 1) / 2) * 5, z: pos.z - 16 - i * 7, label: `Doel ${i + 1}`, style })) },
    { radius: 30, ...fx }
  );
export const duel = (
  title: string,
  obj: string,
  pos: Pos,
  boss: string,
  charId: string | undefined,
  fx: Fx = {},
  extra = 0
): Step =>
  mk(
    'duel',
    title,
    obj,
    pos,
    { enemyGroup: { label: boss, archetype: 'bandit', count: 1 + extra, bossName: boss, bossCharacterId: charId, nonLethalBonus: true } },
    fx
  );
export const fight = (
  title: string,
  obj: string,
  pos: Pos,
  archetype: EnemyGroupSpec['archetype'],
  count: number,
  label: string,
  opts: Partial<EnemyGroupSpec> = {},
  fx: Fx = {}
): Step => mk('combat', title, obj, pos, { enemyGroup: { label, archetype, count, nonLethalBonus: true, ...opts } }, fx);
export const hunt = (
  title: string,
  obj: string,
  pos: Pos,
  species: 'bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang',
  count: number,
  opts: { herd?: number; skin?: boolean } = {},
  fx: Fx = {}
): Step =>
  mk(
    'hunt',
    title,
    obj,
    pos,
    { wildlifeType: species, count, herdSize: opts.herd, harvestRequired: opts.skin },
    { radius: 46, ...fx }
  );
export const swimDuel = (title: string, obj: string, pos: Pos, fx: Fx = {}): Step =>
  mk('swim_duel', title, obj, pos, {}, { radius: 16, ...fx });

export interface MissionSpec {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  region: RegionId;
  start: { x: number; z: number };
  time: number;
  weather?: WeatherType;
  companions?: string[];
  money?: number;
  honor?: number;
  codex?: string[];
}

export function mission(spec: MissionSpec, steps: Step[]): MissionDef {
  return {
    id: spec.id,
    bookId: 1,
    missionNumber: 0,
    bookMissionIndex: 0,
    title: spec.title,
    subtitle: spec.subtitle,
    summary: spec.summary,
    region: spec.region,
    protagonist: 'old_shatterhand',
    companions: spec.companions ?? [],
    timeOfDay: spec.time,
    weather: spec.weather ?? 'clear',
    startPos: spec.start,
    rewards: { money: spec.money ?? 40, honor: spec.honor ?? 8, codexIds: spec.codex },
    stages: steps.map((s, i) => ({ ...s, id: `${spec.id}_s${i + 1}` })),
  };
}
