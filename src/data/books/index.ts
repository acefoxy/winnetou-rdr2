import type { BookDef, BookId, MissionDef, SideQuestDef } from '../../types';
import { BOOK_01_WINNETOU_1 } from './book01_winnetou1';
import { BOOK_02_OLD_SHATTERHAND } from './book02_old_shatterhand';
import { BOOK_03_BEREJAGER } from './book03_berejager';
import { BOOK_04_ZWARTE_MUSTANG } from './book04_zwarte_mustang';
import { BOOK_05_OASE_LLANO } from './book05_oase_llano';
import { BOOK_06_GEHEIM_SUREHAND } from './book06_geheim_surehand';
import { BOOK_07_ZILVERMEER } from './book07_zilvermeer';
import { BOOK_08_GOUDZOEKERS } from './book08_goudzoekers';
import { BOOK_09_OLIEKONING } from './book09_oliekoning';
import { BOOK_10_ROTSVESTING } from './book10_rotsvesting';
import { BOOK_11_BEDOEIENEN } from './book11_bedoeienen';
import { BOOK_12_WINNETOU_DOOD } from './book12_winnetou_dood';

export const ALL_BOOKS: BookDef[] = [
  BOOK_01_WINNETOU_1,
  BOOK_02_OLD_SHATTERHAND,
  BOOK_03_BEREJAGER,
  BOOK_04_ZWARTE_MUSTANG,
  BOOK_05_OASE_LLANO,
  BOOK_06_GEHEIM_SUREHAND,
  BOOK_07_ZILVERMEER,
  BOOK_08_GOUDZOEKERS,
  BOOK_09_OLIEKONING,
  BOOK_10_ROTSVESTING,
  BOOK_11_BEDOEIENEN,
  BOOK_12_WINNETOU_DOOD,
];

// Normalize sequential global missionNumber & per-book bookMissionIndex across all 12 books
let globalIdx = 1;
for (const book of ALL_BOOKS) {
  book.missions.forEach((m, i) => {
    m.bookMissionIndex = i + 1;
    m.missionNumber = globalIdx++;
  });
}

export const ALL_MISSIONS: MissionDef[] = ALL_BOOKS.flatMap((b) => b.missions);

export const ALL_SIDE_QUESTS: SideQuestDef[] = ALL_BOOKS.map((b) => b.sideQuest);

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
