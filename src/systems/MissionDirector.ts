import { ALL_MISSIONS, getBookById, getMissionById, getNextMission } from '../data/books';
import type { BookDef, MissionDef, MissionStage } from '../types';

export interface MissionProgressSnapshot {
  missionId: string;
  bookId: number;
  stageIndex: number;
  completedMissionIds: string[];
  huntCounter: number;
}

export class MissionDirector {
  public currentMission: MissionDef;
  public stageIndex = 0;
  public completedMissionIds = new Set<string>();
  public completedSideQuestIds = new Set<string>();
  public huntCounter = 0;
  public stageEntered = false;

  constructor(initialMissionId = 'b1_m01_huisleraar') {
    this.currentMission = getMissionById(initialMissionId) ?? getMissionById('b1_m01_huisleraar')!;
  }

  getCurrentBook(): BookDef {
    return getBookById(this.currentMission.bookId)!;
  }

  getCurrentStage(): MissionStage | undefined {
    return this.currentMission.stages[this.stageIndex];
  }

  startMission(missionId: string): MissionDef | undefined {
    const m = getMissionById(missionId);
    if (!m) return undefined;
    this.currentMission = m;
    this.stageIndex = 0;
    this.huntCounter = 0;
    this.stageEntered = false;
    return m;
  }

  advanceStage(): { stage?: MissionStage; missionCompleted: boolean; nextMission?: MissionDef; bookChanged: boolean } {
    const prevBookId = this.currentMission.bookId;
    this.stageIndex++;
    this.huntCounter = 0;
    this.stageEntered = false;

    if (this.stageIndex < this.currentMission.stages.length) {
      return {
        stage: this.currentMission.stages[this.stageIndex],
        missionCompleted: false,
        bookChanged: false,
      };
    }

    // Completed current mission!
    this.completedMissionIds.add(this.currentMission.id);
    const next = getNextMission(this.currentMission.id);
    if (next) {
      return {
        missionCompleted: true,
        nextMission: next,
        bookChanged: next.bookId !== prevBookId,
      };
    }
    return { missionCompleted: true, bookChanged: false };
  }

  getCompletionPercent(): number {
    return Math.round((this.completedMissionIds.size / Math.max(1, ALL_MISSIONS.length)) * 100);
  }

  exportCompleted(): string[] {
    return Array.from(this.completedMissionIds);
  }

  importCompleted(ids: string[]): void {
    this.completedMissionIds = new Set(ids);
  }
}
