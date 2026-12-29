import type { MissionChallengeSpec, MissionDef, MissionMedal } from '../types';

export interface ChallengeEvalResult {
  id: string;
  label: string;
  passed: boolean;
}

export interface MissionDebriefSummary {
  medal: MissionMedal;
  results: ChallengeEvalResult[];
}

export interface SavedMedalEntry {
  medal: MissionMedal;
  completedChallenges: string[];
}

const MEDAL_RANK: Record<MissionMedal, number> = {
  bronze: 1,
  silver: 2,
  gold: 3,
};

/**
 * Node-testable tracker for RDR2-style optional Gold Medal mission challenges.
 */
export class MissionChallengeSystem {
  public alarms = 0;
  public apacheKills = 0;
  public shotsFired = 0;
  public shotsHit = 0;
  public duelDamageTaken = 0;
  public windSpooked = false;
  public whistleUsed = false;
  public counterParryCount = 0;
  public deadeyeDualKneeDone = false;
  public minOxygen = 100;
  public lethalKills = 0;
  public elapsedSec = 0;

  private medals = new Map<string, SavedMedalEntry>();

  startMission(): void {
    this.alarms = 0;
    this.apacheKills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.duelDamageTaken = 0;
    this.windSpooked = false;
    this.whistleUsed = false;
    this.counterParryCount = 0;
    this.deadeyeDualKneeDone = false;
    this.minOxygen = 100;
    this.lethalKills = 0;
    this.elapsedSec = 0;
  }

  update(dt: number): void {
    this.elapsedSec += dt;
  }

  recordAlarm(): void {
    this.alarms++;
  }

  recordShot(hit: boolean): void {
    this.shotsFired++;
    if (hit) this.shotsHit++;
  }

  recordKill(isApache: boolean, nonLethal: boolean): void {
    if (!nonLethal) {
      this.lethalKills++;
      if (isApache) this.apacheKills++;
    }
  }

  recordDuelDamage(): void {
    this.duelDamageTaken++;
  }

  recordWindSpook(): void {
    this.windSpooked = true;
  }

  recordWhistle(): void {
    this.whistleUsed = true;
  }

  recordCounterParry(): void {
    this.counterParryCount++;
  }

  recordDeadeyeDualKnee(): void {
    this.deadeyeDualKneeDone = true;
  }

  recordOxygen(pct: number): void {
    this.minOxygen = Math.min(this.minOxygen, pct);
  }

  evaluateChallenge(spec: MissionChallengeSpec): boolean {
    switch (spec.kind) {
      case 'no_alarm':
        return this.alarms === 0;
      case 'no_apache_kill':
        return this.apacheKills === 0;
      case 'accuracy_100':
        return this.shotsFired === 0 || this.shotsHit >= this.shotsFired;
      case 'time_under':
        return this.elapsedSec <= (spec.threshold ?? 180);
      case 'no_damage_duel':
        return this.duelDamageTaken === 0;
      case 'wind_clean':
        return !this.windSpooked;
      case 'single_shot_bison':
        return this.shotsFired <= Math.max(1, spec.threshold ?? 2) && this.shotsHit >= 1;
      case 'whistle_used':
        return this.whistleUsed;
      case 'counter_parry':
        return this.counterParryCount >= (spec.threshold ?? 1);
      case 'deadeye_dual_knee':
        return this.deadeyeDualKneeDone;
      case 'oxygen_safe':
        return this.minOxygen >= (spec.threshold ?? 25);
      case 'non_lethal_all':
        return this.lethalKills === 0;
    }
  }

  evaluate(mission: MissionDef, record = true): MissionDebriefSummary {
    const specs = mission.challenges ?? [];
    const results: ChallengeEvalResult[] = specs.map((c) => ({
      id: c.id,
      label: c.label,
      passed: this.evaluateChallenge(c),
    }));
    const passedCount = results.filter((r) => r.passed).length;
    const medal: MissionMedal =
      specs.length === 0
        ? 'gold'
        : passedCount >= specs.length
          ? 'gold'
          : passedCount >= 1
            ? 'silver'
            : 'bronze';

    if (record) {
      const prev = this.medals.get(mission.id);
      if (!prev || MEDAL_RANK[medal] > MEDAL_RANK[prev.medal]) {
        this.medals.set(mission.id, {
          medal,
          completedChallenges: results.filter((r) => r.passed).map((r) => r.id),
        });
      }
    }

    return { medal, results };
  }

  getMedal(missionId: string): SavedMedalEntry | undefined {
    return this.medals.get(missionId);
  }

  exportMedals(): Record<string, SavedMedalEntry> {
    const out: Record<string, SavedMedalEntry> = {};
    this.medals.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }

  importMedals(data?: Record<string, SavedMedalEntry>): void {
    this.medals.clear();
    if (!data) return;
    Object.entries(data).forEach(([k, v]) => {
      this.medals.set(k, v);
    });
  }
}
