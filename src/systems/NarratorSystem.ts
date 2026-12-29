import type { NarrationBlock, NarrationManifest, NarrationState } from '../types';

export interface NarrationAudioAdapter {
  play(url: string): Promise<void>;
  pause(): void;
  resume(): void;
  stop(): void;
  onEnded(cb: () => void): void;
  preload(url: string): void;
}

export class BrowserNarrationAudioAdapter implements NarrationAudioAdapter {
  private audio: HTMLAudioElement;
  private endedCb: (() => void) | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audio.addEventListener('ended', () => this.endedCb?.());
  }

  async play(url: string): Promise<void> {
    this.audio.src = url;
    await this.audio.play();
  }

  pause(): void {
    this.audio.pause();
  }

  resume(): void {
    this.audio.play().catch(() => {});
  }

  stop(): void {
    this.audio.pause();
    this.audio.currentTime = 0;
  }

  onEnded(cb: () => void): void {
    this.endedCb = cb;
  }

  preload(url: string): void {
    const p = new Audio();
    p.preload = 'auto';
    p.src = url;
  }
}

/**
 * Skippable Karl May narrator system (DOM-free testable via injectable NarrationAudioAdapter).
 * Supports ride_voiceover (non-blocking), cinematic_reading (2.39:1 bars), and optional_lore (Kroniekboek).
 * Automatically checks manifest.json first so missing MP3s fall back cleanly to timed subtitles with ZERO 404s!
 */
export class NarratorSystem {
  public blocks = new Map<string, NarrationBlock>();
  public manifest: NarrationManifest = { entries: {} };
  public activeBlock: NarrationBlock | null = null;
  public paragraphIndex = 0;
  public status: NarrationState['status'] = 'idle';
  public unlockedIds = new Set<string>();
  public completedIds = new Set<string>();

  private audio: NarrationAudioAdapter;
  private onDuckChange?: (active: boolean) => void;
  private onNotify?: (msg: string) => void;
  private fallbackTimer = 0;
  private usingFallback = false;
  private speechFallbackEnabled = false;

  constructor(
    blocks: NarrationBlock[],
    audio: NarrationAudioAdapter,
    opts?: {
      onDuckChange?: (active: boolean) => void;
      onNotify?: (msg: string) => void;
    }
  ) {
    for (const b of blocks) this.blocks.set(b.id, b);
    this.audio = audio;
    this.onDuckChange = opts?.onDuckChange;
    this.onNotify = opts?.onNotify;
    this.audio.onEnded(() => this.handleChunkEnded());
  }

  setManifest(manifest: NarrationManifest): void {
    this.manifest = manifest;
  }

  setSpeechFallback(enabled: boolean): void {
    this.speechFallbackEnabled = enabled;
  }

  getAllBlocks(): NarrationBlock[] {
    return Array.from(this.blocks.values());
  }

  getState(): NarrationState {
    return {
      activeBlock: this.activeBlock,
      paragraphIndex: this.paragraphIndex,
      status: this.status,
      unlockedIds: Array.from(this.unlockedIds),
      completedIds: Array.from(this.completedIds),
    };
  }

  getCurrentParagraph(): string {
    if (!this.activeBlock) return '';
    return this.activeBlock.paragraphs[this.paragraphIndex] ?? '';
  }

  startBlock(id: string, force = false): boolean {
    const block = this.blocks.get(id);
    if (!block) return false;
    if (!force && block.mode === 'optional_lore') {
      this.unlockedIds.add(id);
      return false;
    }
    this.unlockedIds.add(id);
    this.activeBlock = block;
    this.paragraphIndex = 0;
    this.status = 'playing';
    this.onDuckChange?.(true);
    this.playCurrentParagraph();
    return true;
  }

  private playCurrentParagraph(): void {
    if (!this.activeBlock) return;
    const text = this.getCurrentParagraph();
    if (!text) {
      this.finishBlock(true);
      return;
    }

    const entry = this.manifest.entries[this.activeBlock.id];
    const chunk = entry?.chunks.find((c) => c.index === this.paragraphIndex);
    if (chunk?.file) {
      this.usingFallback = false;
      this.fallbackTimer = 0;
      const nextChunk = entry.chunks.find((c) => c.index === this.paragraphIndex + 1);
      if (nextChunk?.file) this.audio.preload(nextChunk.file);
      this.audio.play(chunk.file).catch(() => {
        // Autoplay blocked or file missing: fall back smoothly to timed subtitles with zero errors
        this.startSubtitleFallback(text);
      });
    } else {
      this.startSubtitleFallback(text);
    }
  }

  private startSubtitleFallback(text: string): void {
    this.usingFallback = true;
    this.fallbackTimer = Math.max(4.2, text.length * 0.055);
    if (this.speechFallbackEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'nl-NL';
        u.rate = 0.96;
        window.speechSynthesis.speak(u);
      } catch {
        // silent fallback
      }
    }
  }

  private handleChunkEnded(): void {
    if (!this.activeBlock || this.status !== 'playing') return;
    this.skipParagraph();
  }

  skipParagraph(): void {
    if (!this.activeBlock) return;
    this.audio.stop();
    if (this.paragraphIndex + 1 < this.activeBlock.paragraphs.length) {
      this.paragraphIndex++;
      this.playCurrentParagraph();
    } else {
      this.finishBlock(true);
    }
  }

  skipAll(): void {
    if (!this.activeBlock) return;
    this.finishBlock(false);
  }

  private finishBlock(completed: boolean): void {
    if (this.activeBlock) {
      this.unlockedIds.add(this.activeBlock.id);
      if (completed) this.completedIds.add(this.activeBlock.id);
    }
    this.audio.stop();
    if (this.speechFallbackEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.activeBlock = null;
    this.paragraphIndex = 0;
    this.status = 'idle';
    this.usingFallback = false;
    this.fallbackTimer = 0;
    this.onDuckChange?.(false);
  }

  interruptByCombat(): void {
    if (!this.activeBlock || this.activeBlock.mode !== 'ride_voiceover') return;
    this.unlockedIds.add(this.activeBlock.id);
    this.finishBlock(false);
    this.onNotify?.('Vertelling gepauzeerd — terug te luisteren in Kroniekboek');
  }

  interruptByDialogue(): void {
    if (!this.activeBlock) return;
    this.unlockedIds.add(this.activeBlock.id);
    this.finishBlock(false);
  }

  update(dt: number): void {
    if (!this.activeBlock || this.status !== 'playing' || !this.usingFallback) return;
    this.fallbackTimer -= dt;
    if (this.fallbackTimer <= 0) {
      this.skipParagraph();
    }
  }

  exportState(): { unlockedNarrationIds: string[]; completedNarrationIds: string[] } {
    return {
      unlockedNarrationIds: Array.from(this.unlockedIds),
      completedNarrationIds: Array.from(this.completedIds),
    };
  }

  importState(data?: { unlockedNarrationIds?: string[]; completedNarrationIds?: string[] }): void {
    if (data?.unlockedNarrationIds) this.unlockedIds = new Set(data.unlockedNarrationIds);
    if (data?.completedNarrationIds) this.completedIds = new Set(data.completedNarrationIds);
  }
}
