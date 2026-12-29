import type { CoreStats, HonorState, InventoryState, WeaponId } from '../types';
import {
  createDefaultAmmo,
  createDefaultCleanliness,
  createDefaultMagazines,
  WEAPON_ORDER,
  WEAPONS,
} from '../data/weapons';

export function getHonorRankTitle(value: number): string {
  if (value >= 75) return 'Edele Westman';
  if (value >= 40) return 'Eervolle Verkenner';
  if (value >= 15) return 'Rechtschapen Reiziger';
  if (value > -15) return 'Vrije Zwerver';
  if (value > -45) return 'Harde Revolverheld';
  return 'Vogelvrij';
}

export function createDefaultStats(): CoreStats {
  return {
    health: 100,
    healthCore: 100,
    stamina: 100,
    staminaCore: 100,
    deadEye: 100,
    deadEyeCore: 100,
    horseHealth: 100,
    horseStamina: 100,
    horseBonding: 1,
    horseBondingXp: 0,
  };
}

export function createDefaultHonor(): HonorState {
  return {
    value: 20,
    rankTitle: getHonorRankTitle(20),
    westmanTitle: 'Greenhorn',
  };
}

export function createDefaultInventory(): InventoryState {
  return {
    money: 120,
    ammo: createDefaultAmmo(),
    magazine: createDefaultMagazines(),
    provisions: {
      rawMeat: 2,
      cookedMeat: 3,
      coffee: 3,
      tonic: 2,
      bandage: 4,
      herb: 2,
    },
    pelts: {
      bison: 0,
      grizzly: 0,
      deer: 1,
      wolf: 0,
    },
    unlockedWeapons: WEAPON_ORDER.filter((id) => WEAPONS[id].defaultUnlocked),
    weaponCleanliness: createDefaultCleanliness(),
  };
}

export class HonorSurvivalSystem {
  static adjustHonor(honor: HonorState, delta: number): HonorState {
    honor.value = Math.max(-100, Math.min(100, honor.value + delta));
    honor.rankTitle = getHonorRankTitle(honor.value);
    return honor;
  }

  static updateCores(
    stats: CoreStats,
    dt: number,
    isSprinting: boolean,
    isDeadEyeActive: boolean,
    coreDrainMult = 1.0,
    deadEyeRegenMult = 1.0
  ): void {
    // Gentle core drain
    stats.healthCore = Math.max(10, stats.healthCore - 0.04 * coreDrainMult * dt);
    stats.staminaCore = Math.max(10, stats.staminaCore - 0.06 * coreDrainMult * dt);

    if (isSprinting) {
      stats.stamina = Math.max(0, stats.stamina - 14 * coreDrainMult * dt);
    } else {
      const regen = 12 * (0.4 + stats.staminaCore / 100);
      stats.stamina = Math.min(100, stats.stamina + regen * dt);
    }

    if (isDeadEyeActive) {
      stats.deadEye = Math.max(0, stats.deadEye - 13 * coreDrainMult * dt);
    } else {
      stats.deadEye = Math.min(100, stats.deadEye + 4.5 * deadEyeRegenMult * dt);
    }

    if (stats.health < 100 && stats.healthCore > 50) {
      stats.health = Math.min(100, stats.health + 1.5 * dt);
    }
  }

  static cookMeat(inventory: InventoryState): boolean {
    if (inventory.provisions.rawMeat <= 0) return false;
    inventory.provisions.rawMeat--;
    inventory.provisions.cookedMeat++;
    return true;
  }

  static eatCookedMeat(stats: CoreStats, inventory: InventoryState): boolean {
    if (inventory.provisions.cookedMeat <= 0) return false;
    inventory.provisions.cookedMeat--;
    stats.health = Math.min(100, stats.health + 45);
    stats.healthCore = Math.min(100, stats.healthCore + 50);
    stats.stamina = Math.min(100, stats.stamina + 35);
    return true;
  }

  static drinkCoffee(stats: CoreStats, inventory: InventoryState): boolean {
    if (inventory.provisions.coffee <= 0) return false;
    inventory.provisions.coffee--;
    stats.deadEye = Math.min(100, stats.deadEye + 45);
    stats.deadEyeCore = Math.min(100, stats.deadEyeCore + 55);
    stats.staminaCore = Math.min(100, stats.staminaCore + 35);
    return true;
  }

  static useBandage(stats: CoreStats, inventory: InventoryState): boolean {
    if (inventory.provisions.bandage <= 0) return false;
    inventory.provisions.bandage--;
    stats.health = Math.min(100, stats.health + 55);
    return true;
  }

  static useTonic(stats: CoreStats, inventory: InventoryState): boolean {
    if (inventory.provisions.tonic <= 0) return false;
    inventory.provisions.tonic--;
    stats.health = 100;
    stats.stamina = 100;
    stats.deadEye = 100;
    return true;
  }

  static cleanAllWeapons(inventory: InventoryState): void {
    for (const id of Object.keys(inventory.weaponCleanliness) as WeaponId[]) {
      inventory.weaponCleanliness[id] = 100;
    }
  }

  static restAtCampfire(stats: CoreStats): void {
    stats.health = 100;
    stats.healthCore = 100;
    stats.stamina = 100;
    stats.staminaCore = 100;
    stats.deadEye = 100;
    stats.deadEyeCore = 100;
    stats.horseHealth = 100;
    stats.horseStamina = 100;
  }

  static harvestAnimal(
    inventory: InventoryState,
    species: 'bison' | 'grizzly' | 'deer' | 'wolf' | 'mustang' | 'camel'
  ): string {
    inventory.provisions.rawMeat += species === 'bison' || species === 'grizzly' ? 3 : 1;
    if (species === 'bison') inventory.pelts.bison++;
    else if (species === 'grizzly') inventory.pelts.grizzly++;
    else if (species === 'deer') inventory.pelts.deer++;
    else if (species === 'wolf') inventory.pelts.wolf++;
    return species === 'bison'
      ? 'Bizonhuid & 3× vlees verzameld'
      : species === 'grizzly'
        ? 'Grizzlypels & 3× vlees verzameld'
        : `${species} vlees verzameld`;
  }
}
