export type HorseGait = 0 | 1 | 2 | 3 | 4; // idle, walk, trot, canter, gallop

export const GAIT_SPEEDS: Record<HorseGait, number> = {
  0: 0,
  1: 5.5,
  2: 10.5,
  3: 16.5,
  4: 23.0,
};

export const GAIT_NAMES: Record<HorseGait, string> = {
  0: 'Stil',
  1: 'Stap',
  2: 'Draf',
  3: 'Handgalop',
  4: 'Volle Galop',
};

export class HorseState {
  public gait: HorseGait = 0;
  public stamina = 100;
  public health = 100;
  public bondingLevel = 1;
  public bondingXp = 0;
  public isCalled = false;

  speedUp(): HorseGait {
    if (this.gait < 4) this.gait = (this.gait + 1) as HorseGait;
    return this.gait;
  }

  slowDown(): HorseGait {
    if (this.gait > 0) this.gait = (this.gait - 1) as HorseGait;
    return this.gait;
  }

  call(): void {
    this.isCalled = true;
    this.gait = 3;
  }

  addBonding(amount: number): boolean {
    if (this.bondingLevel >= 4) return false;
    this.bondingXp += amount;
    if (this.bondingXp >= 100) {
      this.bondingXp -= 100;
      this.bondingLevel++;
      return true;
    }
    return false;
  }

  updateStamina(dt: number, isMoving: boolean): void {
    if (isMoving && this.gait === 4) {
      const drain = Math.max(2.5, 8.5 - this.bondingLevel * 1.4);
      this.stamina = Math.max(0, this.stamina - drain * dt);
      if (this.stamina <= 1) {
        this.gait = 2; // tired down to trot
      }
    } else if (isMoving && this.gait === 3) {
      this.stamina = Math.max(0, this.stamina - 2.0 * dt);
    } else {
      const regen = 11 + this.bondingLevel * 2.5;
      this.stamina = Math.min(100, this.stamina + regen * dt);
    }
  }
}
