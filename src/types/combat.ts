export type WeaponId =
  | 'fists'
  | 'bowie_knife'
  | 'colt_revolver'
  | 'henrystutzen'
  | 'baerentoeter'
  | 'silberbuechse'
  | 'tomahawk'
  | 'bow'
  | 'smoke_pouch'
  | 'lasso'
  | 'binoculars';

export type EnemyAlertState = 'unaware' | 'investigating' | 'alert';

export type WeaponCategory = 'melee' | 'sidearm' | 'repeater' | 'rifle' | 'thrown' | 'tool';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  shortName: string;
  category: WeaponCategory;
  description: string;
  damage: number;
  knockoutPower: number;
  range: number;
  fireRate: number;      // shots per second
  magazineSize: number;  // 0 for melee/tool
  reloadTime: number;    // seconds
  spread: number;        // radians
  nonLethal: boolean;
  honorBonusOnUse: number;
  defaultUnlocked: boolean;
  unlockHint?: string;
  icon: string;
  wheelAngle: number;    // degrees for radial wheel
  color: string;
}

export type HitZone = 'weapon' | 'limb' | 'torso' | 'head';

export interface DeadEyeMark {
  id: string;
  targetId: string;
  targetName: string;
  hitZone: HitZone;
  screenX?: number;
  screenY?: number;
  worldOffsetY: number;
}

export type EnemyStatus = 'alive' | 'disarmed' | 'knocked_out' | 'hogtied' | 'dead';

export interface CombatTarget {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  status: EnemyStatus;
  canBeDisarmed: boolean;
  isBoss?: boolean;
  isHostile: boolean;
  position: { x: number; y: number; z: number };
}

export interface ShotResult {
  hit: boolean;
  targetId?: string;
  hitZone?: HitZone;
  damage: number;
  newStatus?: EnemyStatus;
  honorDelta: number;
  message?: string;
}
