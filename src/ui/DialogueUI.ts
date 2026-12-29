import type { DialogueChoice, DialogueLine } from '../types';

export class DialogueUI {
  public readonly element: HTMLElement;
  private lines: DialogueLine[] = [];
  private index = 0;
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
    this.element.style.display = 'block';
    this.renderCurrent();
  }

  advance(): void {
    const cur = this.lines[this.index];
    if (cur?.choices && cur.choices.length > 0) return;
    this.index++;
    if (this.index >= this.lines.length) {
      this.close();
      this.onComplete();
    } else {
      this.renderCurrent();
    }
  }

  close(): void {
    this.element.style.display = 'none';
  }

  private renderCurrent(): void {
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
      cur.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'btn-rdr small';
        btn.style.textAlign = 'left';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => {
          this.onChoice(ch);
          this.index++;
          if (this.index >= this.lines.length) {
            this.close();
            this.onComplete();
          } else {
            this.renderCurrent();
          }
        });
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
