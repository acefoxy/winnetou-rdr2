import type { HorseTier, WeaponDef, WeaponId } from '../types';

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  fists: {
    id: 'fists',
    name: 'Shatterhand-vuistslag',
    shortName: 'Vuistslag',
    category: 'melee',
    description:
      'De legendarische vuistslag van Old Shatterhand op de slaap — schakelt zelfs de sterkste tegenstander zonder dodelijk geweld uit.',
    damage: 18,
    knockoutPower: 95,
    range: 2.6,
    fireRate: 1.8,
    magazineSize: 0,
    reloadTime: 0,
    spread: 0,
    nonLethal: true,
    honorBonusOnUse: 5,
    defaultUnlocked: true,
    icon: '👊',
    wheelAngle: 0,
    color: '#d4a853',
  },
  bowie_knife: {
    id: 'bowie_knife',
    name: 'Bowie-mes',
    shortName: 'Mes',
    category: 'melee',
    description: 'Zwaar jachtmes voor nabijgevechten, stille uitschakelingen en de ereproef der Apachen.',
    damage: 42,
    knockoutPower: 25,
    range: 2.8,
    fireRate: 2.1,
    magazineSize: 0,
    reloadTime: 0,
    spread: 0,
    nonLethal: false,
    honorBonusOnUse: 0,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij Mr. Henry (Boek 1, Missie 2)',
    icon: '🗡️',
    wheelAngle: 33,
    color: '#a8b0b8',
  },
  colt_revolver: {
    id: 'colt_revolver',
    name: 'Colt Revolver',
    shortName: 'Colt',
    category: 'sidearm',
    description: 'Betrouwbare zesschots revolver uit het Wilde Westen. Snel te trekken vanuit het holster.',
    damage: 36,
    knockoutPower: 15,
    range: 55,
    fireRate: 2.4,
    magazineSize: 6,
    reloadTime: 1.6,
    spread: 0.025,
    nonLethal: false,
    honorBonusOnUse: 0,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij Sam Hawkens (Boek 1, Missie 3)',
    icon: '🔫',
    wheelAngle: 65,
    color: '#c08e52',
  },
  henrystutzen: {
    id: 'henrystutzen',
    name: 'Henrystutzen (25-schots)',
    shortName: 'Henrystutzen',
    category: 'repeater',
    description:
      'Het beroemde repeteergeweer van geweermaker Mr. Henry in St. Louis. 25 schoten zonder herladen — onverslaanbaar in Scherpschutterblik.',
    damage: 48,
    knockoutPower: 22,
    range: 95,
    fireRate: 3.4,
    magazineSize: 25,
    reloadTime: 2.4,
    spread: 0.012,
    nonLethal: false,
    honorBonusOnUse: 2,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel na schietproef bij Mr. Henry (Boek 1, Missie 2)',
    icon: '🎯',
    wheelAngle: 98,
    color: '#d9a441',
  },
  baerentoeter: {
    id: 'baerentoeter',
    name: 'Berendoder (Bärentöter)',
    shortName: 'Berendoder',
    category: 'rifle',
    description:
      'De zware dubbelloops buks van Old Shatterhand, gebouwd door Mr. Henry. Dondert als een kanon en stopt elke grizzlybeer.',
    damage: 115,
    knockoutPower: 65,
    range: 140,
    fireRate: 0.9,
    magazineSize: 2,
    reloadTime: 2.1,
    spread: 0.006,
    nonLethal: false,
    honorBonusOnUse: 1,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij Mr. Henry in St. Louis (Boek 1, Missie 2)',
    icon: '💥',
    wheelAngle: 131,
    color: '#8c5a36',
  },
  silberbuechse: {
    id: 'silberbuechse',
    name: 'Zilverbuks (Silberbüchse)',
    shortName: 'Zilverbuks',
    category: 'rifle',
    description:
      'Winnetou\'s legendarische dubbelloops geweer, ingelegd met zilveren nagels. Ongeëvenaarde precisie en het symbool van zijn broederschap.',
    damage: 105,
    knockoutPower: 55,
    range: 160,
    fireRate: 1.2,
    magazineSize: 2,
    reloadTime: 1.7,
    spread: 0.003,
    nonLethal: false,
    honorBonusOnUse: 4,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel na Winnetou\'s dood (Boek 12)',
    icon: '✨',
    wheelAngle: 164,
    color: '#dfe6ee',
  },
  bow: {
    id: 'bow',
    name: 'Apachen-Jachtboog',
    shortName: 'Boog',
    category: 'thrown',
    description:
      'Volledig geruisloze jachtboog der Mescalero-Apachen. Ideaal voor sluipen rond indianenkampen en stille jacht zonder alarm te slaan.',
    damage: 72,
    knockoutPower: 35,
    range: 75,
    fireRate: 1.2,
    magazineSize: 1,
    reloadTime: 0.65,
    spread: 0.008,
    nonLethal: false,
    honorBonusOnUse: 3,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij de Bloedbroederschap (Boek 1, Missie 11)',
    icon: '🏹',
    wheelAngle: 196,
    color: '#8f5e34',
  },
  tomahawk: {
    id: 'tomahawk',
    name: 'Apachen-Tomahawk',
    shortName: 'Tomahawk',
    category: 'thrown',
    description: 'Scherpe strijdbijl van de Mescalero-Apachen — ideaal voor stille takedowns en AC III Counters!',
    damage: 78,
    knockoutPower: 30,
    range: 34,
    fireRate: 1.4,
    magazineSize: 1,
    reloadTime: 0.8,
    spread: 0.015,
    nonLethal: false,
    honorBonusOnUse: 0,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij de Bloedbroederschap (Boek 1, Missie 11)',
    icon: '🪓',
    wheelAngle: 229,
    color: '#b04d36',
  },
  smoke_pouch: {
    id: 'smoke_pouch',
    name: 'Rookbuidel',
    shortName: 'Rookbuidel',
    category: 'tool',
    description: 'Werpt een dichte rookwolk die nabije vijanden 6 seconden verblindt zodat je kunt verdwijnen of ongemerkt toeslaan.',
    damage: 0,
    knockoutPower: 0,
    range: 14,
    fireRate: 0.7,
    magazineSize: 1,
    reloadTime: 1.2,
    spread: 0,
    nonLethal: true,
    honorBonusOnUse: 4,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij de Bloedbroederschap (Boek 1, Missie 11)',
    icon: '💨',
    wheelAngle: 262,
    color: '#9aa5b0',
  },
  lasso: {
    id: 'lasso',
    name: 'Vanglasso',
    shortName: 'Lasso',
    category: 'tool',
    description: 'Bind vijanden levend vast voor maximale Eer of tem wilde mustangs op de prairie en de Llano.',
    damage: 5,
    knockoutPower: 100,
    range: 18,
    fireRate: 1.0,
    magazineSize: 0,
    reloadTime: 0,
    spread: 0,
    nonLethal: true,
    honorBonusOnUse: 8,
    defaultUnlocked: false,
    unlockHint: 'Ontgrendel bij Sam Hawkens (Boek 1, Missie 3)',
    icon: '🪢',
    wheelAngle: 295,
    color: '#c9ad76',
  },
  binoculars: {
    id: 'binoculars',
    name: 'Verrekijker',
    shortName: 'Verrekijker',
    category: 'tool',
    description: 'Verken vijandelijke kampen, rivieren en bergpassen van grote afstand.',
    damage: 0,
    knockoutPower: 0,
    range: 350,
    fireRate: 1,
    magazineSize: 0,
    reloadTime: 0,
    spread: 0,
    nonLethal: true,
    honorBonusOnUse: 0,
    defaultUnlocked: true,
    icon: '🔭',
    wheelAngle: 328,
    color: '#6b7e8e',
  },
};

export const WEAPON_ORDER: WeaponId[] = [
  'fists',
  'bowie_knife',
  'colt_revolver',
  'henrystutzen',
  'baerentoeter',
  'silberbuechse',
  'bow',
  'tomahawk',
  'smoke_pouch',
  'lasso',
  'binoculars',
];

export function createDefaultAmmo(): Record<WeaponId, number> {
  return {
    fists: 999,
    bowie_knife: 999,
    colt_revolver: 60,
    henrystutzen: 150,
    baerentoeter: 32,
    silberbuechse: 36,
    bow: 36,
    tomahawk: 8,
    smoke_pouch: 6,
    lasso: 999,
    binoculars: 999,
  };
}

export function createDefaultMagazines(): Record<WeaponId, number> {
  return {
    fists: 0,
    bowie_knife: 0,
    colt_revolver: 6,
    henrystutzen: 25,
    baerentoeter: 2,
    silberbuechse: 2,
    bow: 1,
    tomahawk: 1,
    smoke_pouch: 1,
    lasso: 0,
    binoculars: 0,
  };
}

export function createDefaultCleanliness(): Record<WeaponId, number> {
  return {
    fists: 100,
    bowie_knife: 100,
    colt_revolver: 95,
    henrystutzen: 98,
    baerentoeter: 100,
    silberbuechse: 100,
    bow: 100,
    tomahawk: 100,
    smoke_pouch: 100,
    lasso: 100,
    binoculars: 100,
  };
}

export interface CanonLoadout {
  weapons: WeaponId[];
  horseTier: HorseTier;
  defaultEquipped: WeaponId;
}

export function getCanonLoadoutForMission(bookId: number, bookMissionIndex: number): CanonLoadout {
  const base: WeaponId[] = ['fists', 'binoculars'];
  if (bookId === 1) {
    // M1 (Huisleraar) & M2 (start van Mr. Henry's smederij): ongewapend te voet!
    if (bookMissionIndex <= 2) {
      return { weapons: [...base], horseTier: 'none', defaultEquipped: 'fists' };
    }
    const afterHenry: WeaponId[] = [...base, 'bowie_knife', 'baerentoeter', 'henrystutzen'];
    // M3 (Sam Hawkens): heeft de geweren van Mr. Henry, krijgt Colt/lasso/mustang tijdens M3
    if (bookMissionIndex === 3) {
      return { weapons: afterHenry, horseTier: 'none', defaultEquipped: 'henrystutzen' };
    }
    const afterSam: WeaponId[] = [...afterHenry, 'colt_revolver', 'lasso'];
    if (bookMissionIndex === 6) {
      return { weapons: afterSam, horseTier: 'mustang', defaultEquipped: 'baerentoeter' };
    }
    if (bookMissionIndex === 10) {
      // Rivierduel met Intschu-tschuna: alleen vuisten/mes tijdens de ereproef!
      return { weapons: afterSam, horseTier: 'mustang', defaultEquipped: 'fists' };
    }
    if (bookMissionIndex <= 11) {
      return { weapons: afterSam, horseTier: 'mustang', defaultEquipped: 'henrystutzen' };
    }
    // M12 (Nugget-tsil, ná Bloedbroederschap in M11!)
    return {
      weapons: [...afterSam, 'bow', 'tomahawk', 'smoke_pouch'],
      horseTier: 'hatatitla',
      defaultEquipped: 'henrystutzen',
    };
  }

  const fullWestman: WeaponId[] = [
    ...base,
    'bowie_knife',
    'baerentoeter',
    'henrystutzen',
    'colt_revolver',
    'lasso',
    'bow',
    'tomahawk',
    'smoke_pouch',
  ];
  if (bookId === 12 && bookMissionIndex >= 10) {
    return {
      weapons: [...fullWestman, 'silberbuechse'],
      horseTier: 'hatatitla',
      defaultEquipped: 'silberbuechse',
    };
  }
  return {
    weapons: fullWestman,
    horseTier: 'hatatitla',
    defaultEquipped: 'henrystutzen',
  };
}
