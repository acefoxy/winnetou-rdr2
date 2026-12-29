import { describe, expect, it } from 'vitest';
import { SurveySystem } from '../src/systems/SurveySystem';

describe('SurveySystem (Railroad Landmeten)', () => {
  it('requires aligning the brass theodolite sight before confirming each stake', () => {
    const sys = new SurveySystem();
    sys.setup(
      [
        { x: 0, z: 0, label: 'Punt A' },
        { x: 25, z: 0, label: 'Punt B' },
      ],
      (x) => x * 0.1
    );

    expect(sys.hasActiveSurvey()).toBe(true);
    expect(sys.enterTransit(0, 0)).toBe(true);
    expect(sys.isAligned()).toBe(false);
    expect(sys.confirmStake().ok).toBe(false);

    // Zero out sight offset to simulate player aligning reticle on ranging pole
    sys.adjustSight(-sys.sightYawOffset, -sys.sightPitchOffset);
    expect(sys.isAligned()).toBe(true);

    const first = sys.confirmStake();
    expect(first.ok).toBe(true);
    expect(first.completedAll).toBe(false);
    expect(sys.completedCount).toBe(1);

    // Complete second stake
    sys.enterTransit(25, 0);
    sys.adjustSight(-sys.sightYawOffset, -sys.sightPitchOffset);
    const second = sys.confirmStake();
    expect(second.ok).toBe(true);
    expect(second.completedAll).toBe(true);
    expect(sys.isComplete()).toBe(true);
  });
});
