import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { NarratorSystem, type NarrationAudioAdapter } from '../src/systems/NarratorSystem';
import { SwimDuelSystem } from '../src/systems/SwimDuelSystem';
import { TargetPracticeSystem } from '../src/systems/TargetPracticeSystem';
import type { NarrationBlock } from '../src/types';

class MockAudioAdapter implements NarrationAudioAdapter {
  public played: string[] = [];
  public stopped = 0;
  public preloaded: string[] = [];
  public shouldReject = false;
  private endedCb: (() => void) | null = null;

  async play(url: string): Promise<void> {
    this.played.push(url);
    if (this.shouldReject) throw new Error('Audio unavailable');
  }
  pause(): void {}
  resume(): void {}
  stop(): void {
    this.stopped++;
  }
  onEnded(cb: () => void): void {
    this.endedCb = cb;
  }
  preload(url: string): void {
    this.preloaded.push(url);
  }
  simulateEnd(): void {
    this.endedCb?.();
  }
}

describe('Book 1 Core Systems (SwimDuel, TargetPractice, Narrator)', () => {
  it('completes all 6 phases of the Intschu-tschuna River Duel', () => {
    const sd = new SwimDuelSystem();

    // Phase 1: swim against current
    sd.startPhase(1);
    expect(sd.getSnapshot()?.phase).toBe(1);
    let done = false;
    for (let i = 0; i < 40 && !done; i++) {
      done = sd.update(0.1, true, false).phaseCompleted;
    }
    expect(done).toBe(true);

    // Phase 2: dive under the knife (oxygen drains underwater, recovers at surface)
    sd.startPhase(2);
    const o2Start = sd.oxygen;
    const rDive = sd.update(1.0, true, true);
    expect(sd.oxygen).toBeLessThan(o2Start);
    expect(rDive.phaseCompleted).toBe(true);

    // Phase 3: underwater parry [Q]
    sd.startPhase(3);
    expect(sd.underwater).toBe(true);
    const pr = sd.triggerParry();
    expect(pr.ok).toBe(true);
    expect(pr.phaseCompleted).toBe(true);
    expect(sd.disarmed).toBe(true);

    // Phase 4: disarm & Shatterhand knockout [F / Click]
    sd.startPhase(4);
    const sr = sd.triggerStrike();
    expect(sr.ok).toBe(true);
    expect(sr.phaseCompleted).toBe(true);
    expect(sd.chiefUnconscious).toBe(true);

    // Phase 5: noble rescue of sinking chief [F]
    sd.startPhase(5);
    const rr = sd.triggerDiveRescue();
    expect(rr.ok).toBe(true);
    expect(rr.phaseCompleted).toBe(true);
    expect(sd.carryingChief).toBe(true);

    // Phase 6: drag chief to cedar
    sd.startPhase(6);
    done = false;
    for (let i = 0; i < 50 && !done; i++) {
      done = sd.update(0.1, true, false).phaseCompleted;
    }
    expect(done).toBe(true);
    expect(sd.progress).toBe(100);
  });

  it('tracks shooting targets in TargetPracticeSystem', () => {
    const tp = new TargetPracticeSystem();
    tp.setup(
      [
        { x: 0, z: -20, style: 'bullseye', label: '100m' },
        { x: 5, z: -25, style: 'bottle', label: 'Fles' },
      ],
      () => 0
    );
    expect(tp.hasActiveTargets()).toBe(true);
    const hit = tp.findAimTarget(new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(0, 0, -1), 100, 0.95);
    expect(hit?.label).toBe('100m');

    const r1 = tp.hitTarget(hit!.id);
    expect(r1.ok).toBe(true);
    expect(r1.completedAll).toBe(false);

    const r2 = tp.hitTarget(tp.targets[1].id);
    expect(r2.ok).toBe(true);
    expect(r2.completedAll).toBe(true);
    expect(tp.hasActiveTargets()).toBe(false);
  });

  it('handles NarratorSystem ducking, skipping, combat interrupt, and subtitle fallback', async () => {
    const blocks: NarrationBlock[] = [
      {
        id: 'test_ride',
        bookId: 1,
        missionId: 'b1_m01_huisleraar',
        mode: 'ride_voiceover',
        title: 'Test Rit',
        speaker: 'Verteller',
        skippable: true,
        paragraphs: ['Eerste alinea.', 'Tweede alinea.'],
      },
      {
        id: 'test_lore',
        bookId: 1,
        missionId: 'b1_m02_proef_henry',
        mode: 'optional_lore',
        title: 'Lore',
        speaker: 'Verteller',
        skippable: true,
        paragraphs: ['Alleen in Kroniekboek.'],
      },
    ];
    const audio = new MockAudioAdapter();
    const duckChanges: boolean[] = [];
    const onNotify = vi.fn();
    const sys = new NarratorSystem(blocks, audio, {
      onDuckChange: (a) => duckChanges.push(a),
      onNotify,
    });
    sys.setManifest({
      entries: {
        test_ride: {
          id: 'test_ride',
          chunks: [
            { index: 0, file: 'a0.mp3', hash: 'h0' },
            { index: 1, file: 'a1.mp3', hash: 'h1' },
          ],
        },
      },
    });

    // Optional lore unlocks without auto-playing
    expect(sys.startBlock('test_lore')).toBe(false);
    expect(sys.unlockedIds.has('test_lore')).toBe(true);

    // Start ride voiceover: ducks music and preloads next chunk
    expect(sys.startBlock('test_ride')).toBe(true);
    expect(duckChanges.at(-1)).toBe(true);
    expect(audio.played).toContain('a0.mp3');
    expect(audio.preloaded).toContain('a1.mp3');

    // Skip paragraph moves to index 1
    sys.skipParagraph();
    expect(sys.paragraphIndex).toBe(1);

    // Interrupt by combat pauses & unlocks fragment
    sys.interruptByCombat();
    expect(sys.activeBlock).toBeNull();
    expect(duckChanges.at(-1)).toBe(false);
    expect(sys.unlockedIds.has('test_ride')).toBe(true);
    expect(onNotify).toHaveBeenCalledTimes(1);

    // Fallback gracefully when audio rejects
    audio.shouldReject = true;
    sys.startBlock('test_ride');
    await Promise.resolve();
    sys.update(10); // advances timed subtitle fallback
    expect(sys.paragraphIndex).toBe(1);
    sys.skipAll();
    expect(sys.activeBlock).toBeNull();
  });
});
