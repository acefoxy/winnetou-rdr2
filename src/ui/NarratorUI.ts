import type { NarrationBlock } from '../types';

export class NarratorUI {
  public readonly element: HTMLElement;
  private onSkipParagraph: () => void;
  private onSkipAll: () => void;

  constructor(onSkipParagraph: () => void, onSkipAll: () => void) {
    this.onSkipParagraph = onSkipParagraph;
    this.onSkipAll = onSkipAll;
    this.element = document.createElement('div');
    this.element.className = 'narrator-layer';
    this.element.style.display = 'none';
  }

  render(block: NarrationBlock | null, paragraphIndex: number): void {
    if (!block) {
      this.element.style.display = 'none';
      this.element.className = 'narrator-layer';
      return;
    }

    const text = block.paragraphs[paragraphIndex] ?? '';
    const isCinema = block.mode === 'cinematic_reading';
    this.element.style.display = 'flex';
    this.element.className = isCinema ? 'narrator-layer cinematic' : 'narrator-layer voiceover';

    this.element.innerHTML = isCinema
      ? `
        <div class="narrator-cinema-top">
          <div class="narrator-eyebrow">${block.speaker}</div>
          <div class="narrator-title">${block.title}</div>
        </div>
        <div class="narrator-cinema-bot">
          <p class="narrator-text">“${text}”</p>
          <div class="narrator-controls">
            <span class="narrator-progress">${paragraphIndex + 1} / ${block.paragraphs.length}</span>
            <button class="narrator-btn" id="nar-next">Volgende alinea [→]</button>
            <button class="narrator-btn skip" id="nar-skip">Overslaan [X]</button>
          </div>
        </div>
      `
      : `
        <div class="narrator-subtitle-box">
          <div class="narrator-sub-head">
            <span>🎙️ <strong>${block.speaker}</strong> · ${block.title}</span>
            <span class="narrator-progress">${paragraphIndex + 1} / ${block.paragraphs.length}</span>
          </div>
          <p class="narrator-sub-text">“${text}”</p>
          <div class="narrator-sub-hint">
            <button class="narrator-mini-btn" id="nar-next">[→] Volgende</button>
            <button class="narrator-mini-btn" id="nar-skip">[X] Overslaan</button>
          </div>
        </div>
      `;

    this.element.querySelector('#nar-next')?.addEventListener('click', () => this.onSkipParagraph());
    this.element.querySelector('#nar-skip')?.addEventListener('click', () => this.onSkipAll());
  }
}
