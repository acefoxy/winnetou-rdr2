import type { WeaponId } from '../types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private muted = false;
  private musicTimer = 0;
  private musicStep = 0;
  private hoofTimer = 0;
  private mood: 'explore' | 'combat' | 'christmas' | 'ave_maria' = 'explore';

  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.duckGain = this.ctx.createGain();
      this.duckGain.gain.value = 1.0;
      this.masterGain.connect(this.duckGain);
      this.duckGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setNarrationDucking(active: boolean, rampSec = 0.8): void {
    if (!this.ctx || !this.duckGain) return;
    const now = this.ctx.currentTime;
    const target = active ? 0.26 : 1.0;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now);
    this.duckGain.gain.linearRampToValueAtTime(target, now + (active ? rampSec : 1.2));
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 0.28;
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMood(mood: 'explore' | 'combat' | 'christmas' | 'ave_maria'): void {
    this.mood = mood;
  }

  playShot(weaponId: WeaponId): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (weaponId === 'fists') {
      this.playTone(110, 48, 0.14, 'triangle', 0.45);
      return;
    }
    if (weaponId === 'bowie_knife' || weaponId === 'tomahawk') {
      this.playNoise(0.11, 2400, 0.22);
      return;
    }
    if (weaponId === 'lasso') {
      this.playNoise(0.24, 900, 0.2, 1800);
      return;
    }
    if (weaponId === 'bow') {
      this.playBowTwang();
      return;
    }
    if (weaponId === 'smoke_pouch') {
      this.playSmokePoof();
      return;
    }
    if (weaponId === 'binoculars') return;

    const isHeavy = weaponId === 'baerentoeter';
    const isSilver = weaponId === 'silberbuechse';
    const isHenry = weaponId === 'henrystutzen';

    this.playNoise(isHeavy ? 0.38 : 0.22, isHeavy ? 520 : isHenry ? 1150 : 860, isHeavy ? 0.65 : 0.45);
    this.playTone(isHeavy ? 140 : isSilver ? 220 : 185, 38, isHeavy ? 0.32 : 0.15, 'sawtooth', isHeavy ? 0.55 : 0.32);

    if (isHenry) {
      // Crisp lever-action click
      setTimeout(() => {
        if (!this.ctx || !this.masterGain) return;
        this.playTone(1650, 920, 0.04, 'square', 0.08);
      }, 95);
    }
    void now;
  }

  playWhistle(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1640, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.38);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  playDeadEyeEnter(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(140, 62, 0.48, 'sine', 0.45);
    this.playTone(280, 124, 0.4, 'triangle', 0.2);
  }

  playDeadEyeMark(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(940, 1320, 0.08, 'triangle', 0.22);
  }

  playHonorChime(positive: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    if (positive) {
      this.playTone(523, 523, 0.25, 'sine', 0.2);
      setTimeout(() => this.playTone(659, 659, 0.35, 'sine', 0.2), 110);
    } else {
      this.playTone(220, 175, 0.35, 'sawtooth', 0.18);
    }
  }

  playTrainWhistle(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(392, 386, 0.75, 'triangle', 0.16);
    this.playTone(494, 488, 0.75, 'triangle', 0.12);
  }

  playUI(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(420, 310, 0.06, 'sine', 0.1);
  }

  playEagleScreech(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(2150, 1420, 0.58, 'sawtooth', 0.14);
    setTimeout(() => this.playTone(1900, 1250, 0.35, 'triangle', 0.1), 180);
  }

  playStealthWhistle(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1480, 1320, 0.22, 'sine', 0.12);
  }

  playBowTwang(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(180, 92, 0.18, 'triangle', 0.28);
    this.playNoise(0.08, 2200, 0.14);
  }

  playSmokePoof(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoise(0.55, 620, 0.35, 220);
  }

  playLeapOfFaith(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoise(0.95, 1100, 0.24, 340);
    this.playEagleScreech();
  }

  playParryClang(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(880, 440, 0.24, 'square', 0.2);
    this.playTone(1320, 980, 0.18, 'triangle', 0.18);
  }

  update(dt: number, horseSpeed: number, isMounted: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;

    // Rhythmic hoofbeats
    if (isMounted && horseSpeed > 2.2) {
      const interval = Math.max(0.16, 0.56 - horseSpeed * 0.017);
      this.hoofTimer -= dt;
      if (this.hoofTimer <= 0) {
        this.hoofTimer = interval;
        this.playNoise(0.055, 340, 0.15);
      }
    }

    // Gentle procedural Western soundtrack
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      if (this.mood === 'explore') {
        const notes = [146.8, 174.6, 220, 196, 174.6, 164.8, 146.8, 110];
        this.playTone(notes[this.musicStep % notes.length], notes[this.musicStep % notes.length], 1.8, 'triangle', 0.06);
        this.musicTimer = 2.1;
      } else if (this.mood === 'combat') {
        const bass = [110, 110, 130.8, 98, 110, 146.8, 123.5, 98];
        this.playTone(bass[this.musicStep % bass.length], bass[this.musicStep % bass.length] * 0.96, 0.42, 'sawtooth', 0.065);
        this.musicTimer = 0.55;
      } else if (this.mood === 'christmas') {
        // Gentle Silent Night inspired phrase
        const carol = [392, 440, 392, 329.6, 392, 440, 392, 329.6, 587.3, 587.3, 493.9];
        this.playTone(carol[this.musicStep % carol.length], carol[this.musicStep % carol.length], 1.4, 'sine', 0.075);
        this.musicTimer = 1.45;
      } else {
        // Poignant Ave Maria inspired slow chord motif
        const aria = [261.6, 293.7, 329.6, 392, 349.2, 329.6, 293.7, 261.6];
        this.playTone(aria[this.musicStep % aria.length], aria[this.musicStep % aria.length], 2.4, 'sine', 0.08);
        this.musicTimer = 2.5;
      }
      this.musicStep++;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, filterFreq: number, volume: number, endFreq?: number): void {
    if (!this.ctx || !this.masterGain) return;
    const sampleCount = Math.max(128, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const now = this.ctx.currentTime;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFreq) filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration);
  }
}
