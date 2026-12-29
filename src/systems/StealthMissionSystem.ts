import type { MissionStage } from '../types';

export interface EavesdropUpdateResult {
  active: boolean;
  progress: number; // 0..1
  needsCrouch: boolean;
  inRange: boolean;
  newLine?: { speaker: string; text: string };
  completed: boolean;
}

export interface WindStalkUpdateResult {
  active: boolean;
  windLabel: string;
  windDirX: number;
  windDirZ: number;
  angleDeg: number;
  isDownwindSafe: boolean;
  spookProgress: number; // 0..1
  spooked: boolean;
}

export interface HoldActionUpdateResult {
  active: boolean;
  progress: number; // 0..1
  stepLabel: string;
  verb: string;
  inRange: boolean;
  completed: boolean;
}

/**
 * Pure TypeScript mission-stage interaction logic (Node-testable, zero DOM/THREE dependencies):
 * - Eavesdrop hold timer + live overheard dialogue cues
 * - Upwind / downwind bison stalking calculator
 * - Multi-step hold / tap-assisted [F] action bar
 * - Investigate clue range/action gate
 */
export class StealthMissionSystem {
  public eavesdropProgress = 0;
  public lastOverheardIndex = -1;
  public eavesdropCompleted = false;

  public windAlertTimer = 0;
  public windSpooked = false;

  public holdProgress = 0;
  public holdCompleted = false;

  public clueInspected = false;
  public lassoTameProgress = 0;
  public lassoTameCompleted = false;

  private activeStage: MissionStage | null = null;

  startStage(stage: MissionStage | undefined): void {
    this.activeStage = stage ?? null;
    this.eavesdropProgress = 0;
    this.lastOverheardIndex = -1;
    this.eavesdropCompleted = false;
    this.windAlertTimer = 0;
    this.windSpooked = false;
    this.holdProgress = 0;
    this.holdCompleted = false;
    this.clueInspected = false;
    this.lassoTameProgress = 0;
    this.lassoTameCompleted = false;
  }

  updateEavesdrop(
    dt: number,
    playerX: number,
    playerZ: number,
    isCrouching: boolean
  ): EavesdropUpdateResult {
    const spec = this.activeStage?.eavesdrop;
    if (!spec || !this.activeStage) {
      return { active: false, progress: 0, needsCrouch: false, inRange: false, completed: false };
    }
    const dist = Math.hypot(
      playerX - this.activeStage.targetLocation.x,
      playerZ - this.activeStage.targetLocation.z
    );
    const inRange = dist <= Math.max(this.activeStage.radius, 18);
    const needsCrouch = Boolean(spec.requireCrouch && !isCrouching);

    if (inRange && !needsCrouch && !this.eavesdropCompleted) {
      this.eavesdropProgress = Math.min(1, this.eavesdropProgress + dt / Math.max(0.5, spec.durationSec));
      if (this.eavesdropProgress >= 1) {
        this.eavesdropCompleted = true;
      }
    }

    let newLine: { speaker: string; text: string } | undefined;
    if (spec.overheardLines.length > 0 && inRange && !needsCrouch) {
      const idx = Math.min(
        spec.overheardLines.length - 1,
        Math.floor(this.eavesdropProgress * spec.overheardLines.length)
      );
      if (idx > this.lastOverheardIndex) {
        this.lastOverheardIndex = idx;
        newLine = spec.overheardLines[idx];
      }
    }

    return {
      active: true,
      progress: this.eavesdropProgress,
      needsCrouch,
      inRange,
      newLine,
      completed: this.eavesdropCompleted,
    };
  }

  updateWindStalk(dt: number, playerX: number, playerZ: number): WindStalkUpdateResult {
    const spec = this.activeStage?.windStalk;
    if (!spec || !this.activeStage) {
      return {
        active: false,
        windLabel: '',
        windDirX: 0,
        windDirZ: 0,
        angleDeg: 0,
        isDownwindSafe: true,
        spookProgress: 0,
        spooked: false,
      };
    }

    const toTargetX = this.activeStage.targetLocation.x - playerX;
    const toTargetZ = this.activeStage.targetLocation.z - playerZ;
    const tLen = Math.hypot(toTargetX, toTargetZ) || 1;
    const wLen = Math.hypot(spec.windDirX, spec.windDirZ) || 1;
    // Scent travels from player toward target along windDir.
    // Safe (downwind) when player->target opposes wind (dot <= cos(tolerance))
    const dot = (toTargetX / tLen) * (spec.windDirX / wLen) + (toTargetZ / tLen) * (spec.windDirZ / wLen);
    const angleDeg = Math.round((Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI);
    const isDownwindSafe = dot < 0.35;

    if (!isDownwindSafe && tLen < 85) {
      this.windAlertTimer = Math.min(3.5, this.windAlertTimer + dt);
      if (this.windAlertTimer >= 3.2) {
        this.windSpooked = true;
      }
    } else {
      this.windAlertTimer = Math.max(0, this.windAlertTimer - dt * 0.8);
    }

    return {
      active: true,
      windLabel: spec.windLabel,
      windDirX: spec.windDirX / wLen,
      windDirZ: spec.windDirZ / wLen,
      angleDeg,
      isDownwindSafe,
      spookProgress: this.windAlertTimer / 3.2,
      spooked: this.windSpooked,
    };
  }

  updateHoldAction(
    dt: number,
    playerX: number,
    playerZ: number,
    holdingF: boolean
  ): HoldActionUpdateResult {
    const spec = this.activeStage?.holdAction;
    if (!spec || !this.activeStage) {
      return { active: false, progress: 0, stepLabel: '', verb: '', inRange: false, completed: false };
    }
    const dist = Math.hypot(
      playerX - this.activeStage.targetLocation.x,
      playerZ - this.activeStage.targetLocation.z
    );
    const inRange = dist <= Math.max(this.activeStage.radius, 14);
    if (inRange && holdingF && !this.holdCompleted) {
      this.holdProgress = Math.min(1, this.holdProgress + dt / Math.max(0.4, spec.durationSec));
      if (this.holdProgress >= 1) {
        this.holdCompleted = true;
      }
    }

    const steps = spec.steps && spec.steps.length > 0 ? spec.steps : [spec.verb];
    const stepIdx = Math.min(steps.length - 1, Math.floor(this.holdProgress * steps.length));
    return {
      active: true,
      progress: this.holdProgress,
      stepLabel: steps[stepIdx],
      verb: spec.verb,
      inRange,
      completed: this.holdCompleted,
    };
  }

  /** Responsive tap-assisted boost when player presses [F] on a holdAction stage. */
  nudgeHoldAction(): HoldActionUpdateResult {
    const spec = this.activeStage?.holdAction;
    if (!spec || !this.activeStage) {
      return { active: false, progress: 0, stepLabel: '', verb: '', inRange: false, completed: false };
    }
    const stepCount = Math.max(1, spec.steps?.length ?? 2);
    this.holdProgress = Math.min(1, this.holdProgress + 1 / stepCount);
    if (this.holdProgress >= 0.99) {
      this.holdProgress = 1;
      this.holdCompleted = true;
    }
    const steps = spec.steps && spec.steps.length > 0 ? spec.steps : [spec.verb];
    const stepIdx = Math.min(steps.length - 1, Math.floor(this.holdProgress * steps.length));
    return {
      active: true,
      progress: this.holdProgress,
      stepLabel: steps[stepIdx],
      verb: spec.verb,
      inRange: true,
      completed: this.holdCompleted,
    };
  }

  inspectClue(playerX: number, playerZ: number, usingBinoculars = false): boolean {
    if (!this.activeStage || this.activeStage.type !== 'investigate') return false;
    const cx = this.activeStage.cluePos?.x ?? this.activeStage.targetLocation.x;
    const cz = this.activeStage.cluePos?.z ?? this.activeStage.targetLocation.z;
    const dist = Math.hypot(playerX - cx, playerZ - cz);
    const maxDist = usingBinoculars ? 75 : Math.max(this.activeStage.radius, 12);
    if (dist <= maxDist) {
      this.clueInspected = true;
      return true;
    }
    return false;
  }

  advanceLassoTame(amount = 0.36): boolean {
    if (!this.activeStage?.lassoTameRequired) return false;
    this.lassoTameProgress = Math.min(1, this.lassoTameProgress + amount);
    if (this.lassoTameProgress >= 1) {
      this.lassoTameCompleted = true;
    }
    return this.lassoTameCompleted;
  }
}
