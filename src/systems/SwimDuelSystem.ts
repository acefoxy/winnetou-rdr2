export interface SwimDuelSnapshot {
  active: boolean;
  phase: number; // 1..6
  phaseTitle: string;
  oxygen: number; // 0..100
  stamina: number; // 0..100
  underwater: boolean;
  parryActive: boolean;
  chiefDistance: number; // meters
  chiefUnconscious: boolean;
  carryingChief: boolean;
  progress: number; // 0..100 across river toward cedar
  prompt: string;
}

const PHASE_TITLES: Record<number, string> = {
  1: 'Fase 1 — Sprong & Stroming',
  2: 'Fase 2 — De Achtervolging',
  3: 'Fase 3 — Onderwatergevecht',
  4: 'Fase 4 — De Ontwapening',
  5: 'Fase 5 — De Edele Keuze',
  6: 'Fase 6 — De Overkant & De Ceder',
};

/**
 * Pure, unit-testable engine for the epic 6-phase River Duel against Intschu-tschuna (Winnetou I, M18):
 * current management, diving under the knife, oxygen bar, underwater parry, disarm knockout,
 * diving back to rescue the sinking chief, and dragging him to the great cedar!
 */
export class SwimDuelSystem {
  public active = false;
  public phase = 1;
  public oxygen = 100;
  public stamina = 100;
  public underwater = false;
  public parryWindow = 0;
  public chiefDistance = 12;
  public chiefUnconscious = false;
  public carryingChief = false;
  public progress = 0;
  public disarmed = false;

  startPhase(phaseNum: number): void {
    this.active = true;
    this.phase = Math.max(1, Math.min(6, phaseNum));
    this.underwater = false;
    this.parryWindow = 0;
    if (this.phase === 1) {
      this.oxygen = 100;
      this.stamina = 100;
      this.progress = 0;
      this.chiefDistance = 12;
      this.chiefUnconscious = false;
      this.carryingChief = false;
      this.disarmed = false;
    } else if (this.phase === 2) {
      this.progress = Math.max(this.progress, 22);
      this.chiefDistance = 5.5;
    } else if (this.phase === 3) {
      this.underwater = true;
      this.parryWindow = 1.6;
      this.chiefDistance = 1.8;
      this.progress = Math.max(this.progress, 44);
    } else if (this.phase === 4) {
      this.underwater = false;
      this.chiefDistance = 2.0;
      this.progress = Math.max(this.progress, 60);
    } else if (this.phase === 5) {
      this.chiefUnconscious = true;
      this.carryingChief = false;
      this.chiefDistance = 3.5;
      this.progress = Math.max(this.progress, 74);
    } else if (this.phase === 6) {
      this.chiefUnconscious = true;
      this.carryingChief = true;
      this.chiefDistance = 0;
      this.progress = Math.max(this.progress, 82);
    }
  }

  stop(): void {
    this.active = false;
    this.underwater = false;
    this.parryWindow = 0;
  }

  update(dt: number, swimmingForward: boolean, diving: boolean): { phaseCompleted: boolean; oxygenEmpty: boolean } {
    if (!this.active) return { phaseCompleted: false, oxygenEmpty: false };

    if (this.phase === 3) {
      this.underwater = true;
    } else {
      this.underwater = diving;
    }

    if (this.underwater) {
      this.oxygen = Math.max(0, this.oxygen - 11.5 * dt);
    } else {
      this.oxygen = Math.min(100, this.oxygen + 26 * dt);
    }

    if (this.parryWindow > 0) {
      this.parryWindow = Math.max(0, this.parryWindow - dt);
    }

    if (swimmingForward) {
      this.stamina = Math.max(15, this.stamina - 6 * dt);
      const speed = this.carryingChief ? 7.5 : 13.5;
      this.progress = Math.min(100, this.progress + speed * dt);
    } else {
      this.stamina = Math.min(100, this.stamina + 14 * dt);
    }

    if (this.phase === 2) {
      this.chiefDistance = Math.max(1.5, this.chiefDistance - 1.1 * dt);
    }

    let phaseCompleted = false;
    if (this.phase === 1 && this.progress >= 24) phaseCompleted = true;
    if (this.phase === 2 && (this.underwater || this.progress >= 46)) phaseCompleted = true;
    if (this.phase === 6 && this.progress >= 100) phaseCompleted = true;

    const oxygenEmpty = this.oxygen <= 0;
    if (oxygenEmpty) {
      this.oxygen = 65; // gasp back to surface automatically instead of unfair soft-lock
      this.underwater = false;
    }

    return { phaseCompleted, oxygenEmpty };
  }

  triggerParry(): { ok: boolean; phaseCompleted: boolean } {
    if (!this.active || this.phase !== 3) return { ok: false, phaseCompleted: false };
    this.disarmed = true;
    this.parryWindow = 0;
    return { ok: true, phaseCompleted: true };
  }

  triggerStrike(): { ok: boolean; phaseCompleted: boolean } {
    if (!this.active || this.phase !== 4) return { ok: false, phaseCompleted: false };
    this.chiefUnconscious = true;
    return { ok: true, phaseCompleted: true };
  }

  triggerDiveRescue(): { ok: boolean; phaseCompleted: boolean } {
    if (!this.active || this.phase !== 5) return { ok: false, phaseCompleted: false };
    this.carryingChief = true;
    this.chiefDistance = 0;
    return { ok: true, phaseCompleted: true };
  }

  getPrompt(): string {
    if (!this.active) return '';
    if (this.phase === 1) return '🌊 [W] Zwem schuin tegen de stroming in naar het midden!';
    if (this.phase === 2) return '🔪 Intschu-tschuna nadert! Druk [C] om onder het mes te duiken!';
    if (this.phase === 3) return '⚡ [Q] BLOKKEER MESARM ONDER WATER!';
    if (this.phase === 4) return '👊 [F / Klik] Sla het mes weg & SHATTERHAND-VUISTSLAG!';
    if (this.phase === 5) return '🕊️ [F] DUIK TERUG & RED HET BEWUSTELOZE OPPERHOOFD!';
    return '🌲 [W] Sleep Intschu-tschuna naar de oever & raak de grote ceder aan!';
  }

  getSnapshot(): SwimDuelSnapshot | null {
    if (!this.active) return null;
    return {
      active: true,
      phase: this.phase,
      phaseTitle: PHASE_TITLES[this.phase] ?? 'Rivierduel',
      oxygen: Math.round(this.oxygen),
      stamina: Math.round(this.stamina),
      underwater: this.underwater,
      parryActive: this.parryWindow > 0 || this.phase === 3,
      chiefDistance: Number(this.chiefDistance.toFixed(1)),
      chiefUnconscious: this.chiefUnconscious,
      carryingChief: this.carryingChief,
      progress: Math.round(this.progress),
      prompt: this.getPrompt(),
    };
  }
}
