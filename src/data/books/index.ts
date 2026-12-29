import type { BookDef, BookId, HorseTier, MissionDef, SideQuestDef, WeaponId } from '../../types';
import { BOOK1_ACTS, BOOK_01_WINNETOU_1, type Book1ActDef } from './book01_winnetou1';

export { BOOK1_ACTS, type Book1ActDef };

export const ALL_BOOKS: BookDef[] = [BOOK_01_WINNETOU_1];

// Normalize sequential global missionNumber & per-book bookMissionIndex
let globalIdx = 1;
for (const book of ALL_BOOKS) {
  book.missions.forEach((m, i) => {
    m.bookMissionIndex = i + 1;
    m.missionNumber = globalIdx++;
  });
}

export const ALL_MISSIONS: MissionDef[] = ALL_BOOKS.flatMap((b) => b.missions);
export const TOTAL_STAGES: number = ALL_MISSIONS.reduce((sum, m) => sum + m.stages.length, 0);
export const ALL_SIDE_QUESTS: SideQuestDef[] = ALL_BOOKS.map((b) => b.sideQuest);

export interface CanonStateSnapshot {
  weapons: WeaponId[];
  horseTier: HorseTier;
  alias: string;
  items: string[];
  defaultEquipped: WeaponId;
}

/**
 * Replays EVERY stateDelta (unlockWeapons, lockWeapons, unlockHorse, setAlias, addItem)
 * from the hard Book 1 start state (fists only, no horse, 'Charley (Greenhorn)')
 * right up to the start of the target mission. Canon bugs are structurally impossible!
 */
export function computeCanonStateBeforeMission(missionId: string): CanonStateSnapshot {
  const weapons = new Set<WeaponId>(['fists']);
  let horseTier: HorseTier = 'none';
  let alias = 'Charley (Greenhorn)';
  const items = new Set<string>();

  for (const m of ALL_MISSIONS) {
    if (m.id === missionId) break;
    for (const s of m.stages) {
      if (s.unlockWeapons) s.unlockWeapons.forEach((w) => weapons.add(w));
      if (s.lockWeapons) s.lockWeapons.forEach((w) => weapons.delete(w));
      if (s.unlockHorse) horseTier = s.unlockHorse;
      if (s.setAlias) alias = s.setAlias;
      if (s.addItem) items.add(s.addItem);
    }
    if (m.rewards.unlockWeapon) weapons.add(m.rewards.unlockWeapon);
    if (m.rewards.unlockWeapons) m.rewards.unlockWeapons.forEach((w) => weapons.add(w));
    if (m.rewards.unlockHorse) horseTier = m.rewards.unlockHorse;
  }

  const arr = Array.from(weapons);
  const defaultEquipped: WeaponId = arr.includes('henrystutzen')
    ? 'henrystutzen'
    : arr.includes('baerentoeter')
      ? 'baerentoeter'
      : arr.includes('colt_revolver')
        ? 'colt_revolver'
        : 'fists';

  return {
    weapons: arr,
    horseTier,
    alias,
    items: Array.from(items),
    defaultEquipped,
  };
}

export function getBookById(bookId: number): BookDef | undefined {
  return ALL_BOOKS.find((b) => b.id === bookId);
}

export function getMissionById(missionId: string): MissionDef | undefined {
  return ALL_MISSIONS.find((m) => m.id === missionId);
}

export function getNextMission(currentMissionId: string): MissionDef | undefined {
  const idx = ALL_MISSIONS.findIndex((m) => m.id === currentMissionId);
  if (idx === -1 || idx + 1 >= ALL_MISSIONS.length) return undefined;
  return ALL_MISSIONS[idx + 1];
}

export function getFirstMissionOfBook(bookId: BookId): MissionDef {
  const book = getBookById(bookId) ?? BOOK_01_WINNETOU_1;
  return book.missions[0];
}
