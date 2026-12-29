import { getTribeById, TRIBES } from '../data/tribes';
import type { TribeDef, TribeId } from '../types';

export function getTribeStatusLabel(rep: number): string {
  if (rep >= 70) return 'Bloedbroeders';
  if (rep >= 25) return 'Bondgenoot';
  if (rep > -20) return 'Neutraal';
  if (rep > -50) return 'Wantrouwend';
  return 'Vijandig';
}

export class TribeSystem {
  public reputations = new Map<TribeId, number>();
  public sabotagedCamps = new Set<TribeId>();
  public liberatedCaptives = new Set<TribeId>();

  constructor() {
    for (const t of TRIBES) {
      this.reputations.set(t.id, t.initialReputation);
    }
  }

  getAllTribes(): (TribeDef & { reputation: number; status: string; sabotaged: boolean; liberated: boolean })[] {
    return TRIBES.map((t) => {
      const rep = this.reputations.get(t.id) ?? t.initialReputation;
      return {
        ...t,
        reputation: rep,
        status: getTribeStatusLabel(rep),
        sabotaged: this.sabotagedCamps.has(t.id),
        liberated: this.liberatedCaptives.has(t.id),
      };
    });
  }

  getReputation(tribeId: TribeId): number {
    return this.reputations.get(tribeId) ?? 0;
  }

  adjustReputation(tribeId: TribeId, delta: number): number {
    const next = Math.max(-100, Math.min(100, this.getReputation(tribeId) + delta));
    this.reputations.set(tribeId, next);
    return next;
  }

  sabotageWarDrum(tribeId: TribeId): { ok: boolean; honorDelta: number; name: string } {
    const tribe = getTribeById(tribeId);
    if (!tribe || this.sabotagedCamps.has(tribeId)) {
      return { ok: false, honorDelta: 0, name: tribe?.name ?? '' };
    }
    this.sabotagedCamps.add(tribeId);
    return { ok: true, honorDelta: 10, name: tribe.name };
  }

  liberateCaptive(tribeId: TribeId): { ok: boolean; honorDelta: number; repDelta: number; name: string } {
    const tribe = getTribeById(tribeId);
    if (!tribe || this.liberatedCaptives.has(tribeId)) {
      return { ok: false, honorDelta: 0, repDelta: 0, name: tribe?.name ?? '' };
    }
    this.liberatedCaptives.add(tribeId);
    this.adjustReputation(tribeId, 20);
    return { ok: true, honorDelta: 15, repDelta: 20, name: tribe.name };
  }

  isCampPeaceful(tribeId: TribeId): boolean {
    return this.liberatedCaptives.has(tribeId) || this.getReputation(tribeId) >= 25;
  }

  exportState(): {
    tribeReputations: Record<string, number>;
    sabotagedCamps: string[];
    liberatedCaptives: string[];
  } {
    const reps: Record<string, number> = {};
    this.reputations.forEach((v, k) => {
      reps[k] = v;
    });
    return {
      tribeReputations: reps,
      sabotagedCamps: Array.from(this.sabotagedCamps),
      liberatedCaptives: Array.from(this.liberatedCaptives),
    };
  }

  importState(data: {
    tribeReputations?: Record<string, number>;
    sabotagedCamps?: string[];
    liberatedCaptives?: string[];
  }): void {
    if (data.tribeReputations) {
      for (const [k, v] of Object.entries(data.tribeReputations)) {
        this.reputations.set(k as TribeId, v);
      }
    }
    if (data.sabotagedCamps) this.sabotagedCamps = new Set(data.sabotagedCamps as TribeId[]);
    if (data.liberatedCaptives) this.liberatedCaptives = new Set(data.liberatedCaptives as TribeId[]);
  }
}
