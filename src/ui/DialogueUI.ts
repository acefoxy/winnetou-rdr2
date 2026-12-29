import { gameLogger } from '../engine/GameLogger';
import type { DialogueChoice, DialogueLine } from '../types';

export class DialogueUI {
  public readonly element: HTMLElement;
  private lines: DialogueLine[] = [];
  private index = 0;
  private showingChoiceResponse: { speaker: string; text: string; color: string } | null = null;
  private onChoice: (choice: DialogueChoice) => void;
  private onComplete: () => void;

  constructor(onChoice: (choice: DialogueChoice) => void, onComplete: () => void) {
    this.onChoice = onChoice;
    this.onComplete = onComplete;
    this.element = document.createElement('div');
    this.element.className = 'dialogue-box';
    this.element.style.display = 'none';
  }

  start(lines: DialogueLine[]): void {
    this.lines = lines;
    this.index = 0;
    this.showingChoiceResponse = null;
    this.element.style.display = 'block';
    gameLogger.info('DIALOGUE', 'Dialogue started', {
      lineCount: lines.length,
      firstSpeaker: lines[0]?.speaker ?? null,
    });
    this.renderCurrent();
  }

  selectChoice(choiceIndex: number): boolean {
    if (this.showingChoiceResponse) return false;
    const cur = this.lines[this.index];
    const ch = cur?.choices?.[choiceIndex];
    if (!ch || !cur) return false;
    gameLogger.info('DIALOGUE', 'Choice selected', {
      choiceIndex,
      label: ch.label,
    });
    this.onChoice(ch);
    if (ch.response) {
      this.showingChoiceResponse = {
        speaker: ch.responseSpeaker ?? cur.speaker,
        text: ch.response,
        color: cur.portraitColor ?? '#d4a853',
      };
      this.renderCurrent();
    } else {
      this.index++;
      if (this.index >= this.lines.length) {
        this.close();
        gameLogger.info('DIALOGUE', 'Dialogue completed');
        this.onComplete();
      } else {
        this.renderCurrent();
      }
    }
    return true;
  }

  advance(): void {
    if (this.showingChoiceResponse) {
      this.showingChoiceResponse = null;
      this.index++;
      if (this.index >= this.lines.length) {
        this.close();
        gameLogger.info('DIALOGUE', 'Dialogue completed');
        this.onComplete();
      } else {
        this.renderCurrent();
      }
      return;
    }
    const cur = this.lines[this.index];
    if (cur?.choices && cur.choices.length > 0) return;
    this.index++;
    if (this.index >= this.lines.length) {
      this.close();
      gameLogger.info('DIALOGUE', 'Dialogue completed');
      this.onComplete();
    } else {
      this.renderCurrent();
    }
  }

  close(): void {
    this.showingChoiceResponse = null;
    this.element.style.display = 'none';
  }

  private renderCurrent(): void {
    if (this.showingChoiceResponse) {
      const resp = this.showingChoiceResponse;
      this.element.innerHTML = `
        <div>
          <span class="dialogue-speaker" style="color:${resp.color}">${resp.speaker}</span>
        </div>
        <div class="dialogue-text">“${resp.text}”</div>
      `;
      const footer = document.createElement('div');
      footer.className = 'dialogue-footer';
      const nextBtn = document.createElement('button');
      nextBtn.className = 'btn-rdr small primary';
      nextBtn.textContent = this.index + 1 < this.lines.length ? 'Volgende [Spatie]' : 'Verder [Spatie]';
      nextBtn.addEventListener('click', () => this.advance());
      footer.appendChild(nextBtn);
      this.element.appendChild(footer);
      return;
    }

    const cur = this.lines[this.index];
    if (!cur) {
      this.close();
      this.onComplete();
      return;
    }

    this.element.innerHTML = `
      <div>
        <span class="dialogue-speaker" style="color:${cur.portraitColor ?? '#d4a853'}">${cur.speaker}</span>
        ${cur.role ? `<span class="dialogue-role">${cur.role}</span>` : ''}
      </div>
      <div class="dialogue-text">“${cur.text}”</div>
    `;

    if (cur.choices && cur.choices.length > 0) {
      const choicesWrap = document.createElement('div');
      choicesWrap.className = 'dialogue-choices';
      cur.choices.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-rdr small dialogue-choice-btn';
        btn.style.textAlign = 'left';
        const keyTag = `<kbd class="choice-key">${idx + 1}</kbd>`;
        btn.innerHTML = `${keyTag} <span>${ch.label}</span>`;
        btn.addEventListener('click', () => this.selectChoice(idx));
        choicesWrap.appendChild(btn);
      });
      this.element.appendChild(choicesWrap);
    } else {
      const footer = document.createElement('div');
      footer.className = 'dialogue-footer';
      const nextBtn = document.createElement('button');
      nextBtn.className = 'btn-rdr small primary';
      nextBtn.textContent = this.index + 1 < this.lines.length ? 'Volgende [Spatie]' : 'Verder [Spatie]';
      nextBtn.addEventListener('click', () => this.advance());
      footer.appendChild(nextBtn);
      this.element.appendChild(footer);
    }
  }
}
