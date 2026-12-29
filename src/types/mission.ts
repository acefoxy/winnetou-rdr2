import type { WeaponId } from './combat';
import type { HorseTier, PlayerCharacterId, WeatherType } from './game';
import type { RegionId } from './world';

export type BookId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type StageType =
  | 'travel'
  | 'track'
  | 'stealth_eavesdrop'
  | 'dialogue'
  | 'combat'
  | 'disarm_deadeye'
  | 'duel'
  | 'hunt'
  | 'mounted_chase'
  | 'defend'
  | 'investigate'
  | 'cutscene'
  | 'survey'
  | 'target_practice'
  | 'river_swim'
  | 'interact'
  | 'swim_duel';

export type SetPieceId =
  | 'steam_train'
  | 'steamboat_dogfish'
  | 'burning_oil'
  | 'silver_cave_collapse'
  | 'blizzard_prayer_rock'
  | 'mount_winnetou_siege'
  | 'nugget_tsil_explosion';

export interface DialogueChoice {
  label: string;
  honorDelta: number;
  response: string;
  responseSpeaker?: string;
}

export interface DialogueLine {
  speaker: string;
  speakerId?: string;
  role?: string;
  portraitColor?: string;
  text: string;
  choices?: DialogueChoice[];
}

export interface EnemyGroupSpec {
  label: string;
  archetype:
    | 'bandit'
    | 'kiowa'
    | 'sioux'
    | 'comanche'
    | 'ponca'
    | 'utah'
    | 'crow'
    | 'navajo'
    | 'tramp'
    | 'geier'
    | 'bedouin'
    | 'melton_guard'
    | 'boss';
  count: number;
  bossName?: string;
  bossCharacterId?: string;
  nonLethalBonus?: boolean;
  mounted?: boolean;
}

export interface MissionStage {
  id: string;
  type: StageType;
  title: string;
  objectiveText: string;
  targetLocation: {
    x: number;
    z: number;
    landmarkId?: string;
  };
  radius: number;
  enemyGroup?: EnemyGroupSpec;
  wildlifeType?: 'bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang' | 'camel';
  count?: number;
  dialogueLines?: DialogueLine[];
  stealthRequired?: boolean;
  timeOfDay?: number;
  weather?: WeatherType;
  setPiece?: SetPieceId;
  clueText?: string;
  trackStart?: { x: number; z: number };
  unlockWeapons?: WeaponId[];
  unlockHorse?: HorseTier;
  equipWeapon?: WeaponId;
  lockWeapons?: WeaponId[];
  setAlias?: string;
  addItem?: string;
  rep?: Record<string, number>;
  narrationId?: string;
  surveyPoints?: { x: number; z: number; label: string }[];
  herdSize?: number;
  harvestRequired?: boolean;
  targets?: { x: number; z: number; label?: string; style?: 'bullseye' | 'cactus' | 'bottle' }[];
  swimStart?: { x: number; z: number };
  shopBundle?: {
    title: string;
    subtitle: string;
    cost: number;
    items: { name: string; desc: string }[];
  };
}

export interface MissionReward {
  money: number;
  honor: number;
  unlockWeapon?: WeaponId;
  unlockWeapons?: WeaponId[];
  unlockHorse?: HorseTier;
  codexIds?: string[];
  westmanTitle?: string;
}

export interface MissionDef {
  id: string;
  bookId: BookId;
  missionNumber: number; // 1..60 global
  bookMissionIndex: number; // 1..5 inside book
  title: string;
  subtitle: string;
  summary: string;
  region: RegionId;
  protagonist: PlayerCharacterId;
  companions: string[]; // characterIds
  timeOfDay: number;
  weather: WeatherType;
  startPos: { x: number; z: number };
  stages: MissionStage[];
  rewards: MissionReward;
}

export interface SideQuestDef {
  id: string;
  bookId: BookId;
  title: string;
  region: RegionId;
  landmarkId: string;
  description: string;
  type: 'hunt' | 'bounty' | 'rescue' | 'tracking';
  rewardMoney: number;
  rewardHonor: number;
}

export interface BookDef {
  id: BookId;
  number: number;
  title: string;
  originalTitle: string;
  subtitle: string;
  summary: string;
  primaryRegion: RegionId;
  featuredCharacters: string[];
  missions: MissionDef[];
  sideQuest: SideQuestDef;
}

export interface CharacterAppearance {
  skinColor: string;
  coatColor: string;
  pantsColor: string;
  accentColor: string;
  hairColor: string;
  hatStyle: 'wide_brim' | 'fur_cap' | 'feather' | 'apache_headband' | 'mohawk_feathers' | 'turban' | 'bowler' | 'sombrero' | 'none';
  hatColor: string;
  beard?: boolean;
  weapon?: WeaponId;
  heightScale?: number;
  widthScale?: number;
  horseColor?: string;
  horseBlaze?: boolean;
  distinctive?:
    | 'shatterhand'
    | 'winnetou'
    | 'sam_hawkens'
    | 'dick_stone'
    | 'will_parker'
    | 'intschu_tschuna'
    | 'nscho_tschi'
    | 'klekih_petra'
    | 'mr_henry'
    | 'bancroft'
    | 'rattler'
    | 'tangua'
    | 'santer';
  glasses?: boolean;
  apron?: boolean;
  longWhiteBeard?: boolean;
  redNose?: boolean;
  tallBoots?: boolean;
  warPaint?: 'apache' | 'kiowa' | 'none';
  female?: boolean;
  whiskyBottle?: boolean;
  featherCount?: number;
  hairPipes?: boolean;
}

export interface CharacterDef {
  id: string;
  name: string;
  role: string;
  faction: string;
  bio: string;
  appearance: CharacterAppearance;
  isCompanion?: boolean;
  isAntagonist?: boolean;
}

export interface CodexEntry {
  id: string;
  category: 'personage' | 'stam' | 'wapen' | 'plaats' | 'dier';
  title: string;
  subtitle: string;
  text: string;
  relatedBooks: BookId[];
}
