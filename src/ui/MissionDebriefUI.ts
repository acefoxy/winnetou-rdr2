import type { MissionDebriefSummary } from '../systems/MissionChallengeSystem';
import type { MissionDef } from '../types';

export interface DebriefCallbacks {
  onNextMission: () => void;
  onExplore: () => void;
}

/**
 * RDR2-style mission completion debrief card displaying Medal (Gold/Silver/Bronze),
 * optional Eer-Uitdagingen checklist, rewards, and smooth Next Mission / Free Roam buttons.
 */
export class MissionDebriefUI {
  public readonly element: HTMLElement;
  private card: HTMLElement;
  private callbacks: DebriefCallbacks;
  private hasNext = false;

  constructor(callbacks: DebriefCallbacks) {
    this.callbacks = callbacks;
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';

    this.card = document.createElement('div');
    this.card.className = 'dark-panel debrief-card';
    this.element.appendChild(this.card);
  }

  open(
    mission: MissionDef,
    summary: MissionDebriefSummary,
    moneyReward: number,
    honorReward: number,
    nextMissionTitle?: string,
    unlockLabels: string[] = []
  ): void {
    this.hasNext = Boolean(nextMissionTitle);
    const medalMeta =
      summary.medal === 'gold'
        ? { icon: '🥇', text: 'GOUD', cls: 'medal-gold' }
        : summary.medal === 'silver'
          ? { icon: '🥈', text: 'ZILVER', cls: 'medal-silver' }
          : { icon: '🥉', text: 'BRONS', cls: 'medal-bronze' };

    const challengesHtml = summary.results
      .map(
        (r) =>
          `<div class="debrief-challenge ${r.passed ? 'passed' : 'missed'}">
            <span>${r.passed ? '✓' : '✗'}</span>
            <span>${r.label}</span>
          </div>`
      )
      .join('');

    const unlocksHtml =
      unlockLabels.length > 0
        ? `<div class="debrief-unlocks">🔓 Ontgrendeld: ${unlockLabels.join(' · ')}</div>`
        : '';

    this.card.innerHTML = `
      <div class="debrief-eyebrow">MISSIE VOLTOOID · WINNETOU I</div>
      <h2 class="debrief-title">${mission.title}</h2>
      <p class="debrief-sub">${mission.subtitle}</p>
      <div class="debrief-medal ${medalMeta.cls}">
        <span class="debrief-medal-icon">${medalMeta.icon}</span>
        <span>${medalMeta.text}</span>
      </div>
      <div class="debrief-rewards">
        <span>💰 +$${moneyReward}</span>
        <span>⚖️ +${honorReward} Eer</span>
      </div>
      ${unlocksHtml}
      ${
        summary.results.length > 0
          ? `<div class="debrief-section-title">Eer-Uitdagingen</div><div class="debrief-challenges">${challengesHtml}</div>`
          : ''
      }
      <div class="debrief-actions">
        ${
          nextMissionTitle
            ? `<button class="btn-rdr primary" id="debrief-next">Volgende: ${nextMissionTitle} [Spatie]</button>`
            : `<button class="btn-rdr primary" id="debrief-next">Einde van Winnetou I [Spatie]</button>`
        }
        <button class="btn-rdr" id="debrief-explore">Blijf vrij verkennen [Esc]</button>
      </div>
    `;

    this.card.querySelector('#debrief-next')?.addEventListener('click', () => this.callbacks.onNextMission());
    this.card.querySelector('#debrief-explore')?.addEventListener('click', () => this.callbacks.onExplore());
    this.element.style.display = 'flex';
  }

  triggerNext(): void {
    if (this.hasNext) {
      this.callbacks.onNextMission();
    } else {
      this.callbacks.onExplore();
    }
  }

  close(): void {
    this.element.style.display = 'none';
  }
}
