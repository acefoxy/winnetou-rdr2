import type { SaveSlotData } from '../types';

const STORAGE_PREFIX = 'winnetou_rdr2_slot_';
const memoryFallback = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback for restricted storage
  }
  return memoryFallback.get(key) ?? null;
}

function writeRaw(key: string, val: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val);
      return;
    }
  } catch {
    // Fallback
  }
  memoryFallback.set(key, val);
}

function removeRaw(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
      return;
    }
  } catch {
    // Fallback
  }
  memoryFallback.delete(key);
}

export class SaveSystem {
  static save(slotId: number, data: SaveSlotData): boolean {
    try {
      const payload: SaveSlotData = { ...data, slotId, timestamp: Date.now() };
      writeRaw(`${STORAGE_PREFIX}${slotId}`, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  static load(slotId: number): SaveSlotData | null {
    const raw = readRaw(`${STORAGE_PREFIX}${slotId}`);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as SaveSlotData;
      if (!parsed || typeof parsed.currentBookId !== 'number' || !parsed.currentMissionId) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  static listSlots(): (SaveSlotData | null)[] {
    return [this.load(0), this.load(1), this.load(2), this.load(3)];
  }

  static hasAnySave(): boolean {
    return this.listSlots().some((s) => s !== null);
  }

  static deleteSlot(slotId: number): void {
    removeRaw(`${STORAGE_PREFIX}${slotId}`);
  }
}
