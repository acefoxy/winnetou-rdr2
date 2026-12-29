import { ALL_MISSIONS, BOOK1_ACTS, TOTAL_STAGES } from '../data/books';
import { CHARACTER_LIST } from '../data/characters';
import { CODEX_ENTRIES } from '../data/codex';
import { VIEWPOINTS } from '../data/viewpoints';
import type { NarrationBlock, TribeDef } from '../types';

export interface JournalTribeEntry extends TribeDef {
  reputation: number;
  status: string;
  sabotaged: boolean;
  liberated: boolean;
}

export class JournalUI {
  public readonly element: HTMLElement;
  private content: HTMLElement;
  private tab: 'books' | 'narration' | 'tribes' | 'characters' | 'codex' | 'controls' = 'books';
  private completedIds = new Set<string>();
  private missionMedals: Record<string, { medal: 'bronze' | 'silver' | 'gold'; completedChallenges: string[] }> = {};
  private syncedViewpoints = new Set<string>();
  private tribes: JournalTribeEntry[] = [];
  private narratorBlocks: NarrationBlock[] = [];
  private unlockedNarrationIds = new Set<string>();
  private completedNarrationIds = new Set<string>();
  private currentMissionId = '';
  private onStartMission: (missionId: string) => void;
  private onPlayNarration?: (blockId: string) => void;
  private onClose: () => void;

  constructor(
    onStartMission: (missionId: string) => void,
    onClose: () => void,
    onPlayNarration?: (blockId: string) => void
  ) {
    this.onStartMission = onStartMission;
    this.onClose = onClose;
    this.onPlayNarration = onPlayNarration;
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';

    const panel = document.createElement('div');
    panel.className = 'parchment-panel';

    const header = document.createElement('div');
    header.className = 'panel-header';
    header.innerHTML = `<h2>📖 Kroniekboek — Winnetou I (Prisma Pockets)</h2>`;

    const tabs = document.createElement('div');
    tabs.className = 'panel-tabs';
    const tabDefs: [typeof this.tab, string][] = [
      ['books', `6 Actes · ${ALL_MISSIONS.length} Missies`],
      ['narration', 'Vertellingen'],
      ['tribes', 'Stammen & Uitkijkpunten'],
      ['characters', 'Personages'],
      ['codex', 'Encyclopedie'],
      ['controls', 'Besturing'],
    ];
    tabDefs.forEach(([key, label]) => {
      const btn = document.createElement('button');
      btn.className = `tab-btn ${key === this.tab ? 'active' : ''}`;
      btn.textContent = label;
      btn.addEventListener('click', () => {
        this.tab = key;
        tabs.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.render();
      });
      tabs.appendChild(btn);
    });
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn-rdr small';
    closeBtn.textContent = 'Sluiten [J / Esc]';
    closeBtn.addEventListener('click', () => this.onClose());
    tabs.appendChild(closeBtn);
    header.appendChild(tabs);

    this.content = document.createElement('div');
    this.content.className = 'journal-content';

    panel.append(header, this.content);
    this.element.appendChild(panel);
  }

  open(
    completedMissionIds: Set<string>,
    currentMissionId: string,
    syncedViewpoints: Set<string> = new Set(),
    tribes: JournalTribeEntry[] = [],
    narration?: {
      blocks: NarrationBlock[];
      unlockedIds: Set<string>;
      completedIds: Set<string>;
    },
    missionMedals?: Record<string, { medal: 'bronze' | 'silver' | 'gold'; completedChallenges: string[] }>
  ): void {
    this.completedIds = completedMissionIds;
    this.currentMissionId = currentMissionId;
    this.syncedViewpoints = syncedViewpoints;
    this.tribes = tribes;
    if (missionMedals) this.missionMedals = missionMedals;
    if (narration) {
      this.narratorBlocks = narration.blocks;
      this.unlockedNarrationIds = narration.unlockedIds;
      this.completedNarrationIds = narration.completedIds;
    }
    this.element.style.display = 'flex';
    this.render();
  }

  close(): void {
    this.element.style.display = 'none';
  }

  private render(): void {
    this.content.innerHTML = '';
    if (this.tab === 'books') {
      const summary = document.createElement('p');
      summary.style.marginBottom = '12px';
      summary.innerHTML = `<strong>Winnetou I (Prisma Pockets / Het Spectrum): 6 Actes · ${ALL_MISSIONS.length} Missies · ${TOTAL_STAGES} Minimissies</strong> — Voortgang: ${this.completedIds.size}/${ALL_MISSIONS.length} missies voltooid.`;
      this.content.appendChild(summary);

      const grid = document.createElement('div');
      grid.className = 'book-grid';
      for (const act of BOOK1_ACTS) {
        const card = document.createElement('div');
        card.className = 'book-card';
        const doneCount = act.missions.filter((m) => this.completedIds.has(m.id)).length;
        const stageCount = act.missions.reduce((sum, m) => sum + m.stages.length, 0);
        card.innerHTML = `
          <h3>${act.title}</h3>
          <div class="book-meta">${act.subtitle} · ${doneCount}/${act.missions.length} missies · ${stageCount} etappes</div>
        `;
        for (const m of act.missions) {
          const isDone = this.completedIds.has(m.id);
          const isCur = m.id === this.currentMissionId;
          const medalEntry = this.missionMedals[m.id];
          const medalIcon = medalEntry
            ? medalEntry.medal === 'gold'
              ? '🥇 '
              : medalEntry.medal === 'silver'
                ? '🥈 '
                : '🥉 '
            : '';
          const row = document.createElement('div');
          row.className = 'mission-row';
          row.innerHTML = `<span>${medalIcon}${isDone ? '✓ ' : isCur ? '▶ ' : ''}${m.missionNumber}. ${m.title} <em style="color:#6b4b2e">(${m.stages.length} etappes)</em></span>`;
          const btn = document.createElement('button');
          btn.textContent = isCur ? 'Huidig' : 'Start';
          btn.addEventListener('click', () => {
            this.onStartMission(m.id);
            this.close();
          });
          row.appendChild(btn);
          card.appendChild(row);
        }
        grid.appendChild(card);
      }
      this.content.appendChild(grid);
    } else if (this.tab === 'narration') {
      const intro = document.createElement('p');
      intro.style.marginBottom = '12px';
      const unlockedCount = this.narratorBlocks.filter((b) => this.unlockedNarrationIds.has(b.id)).length;
      intro.innerHTML = `<strong>📖 Vertellingen (Tekstfragmenten) — ${unlockedCount} / ${this.narratorBlocks.length} ontgrendeld</strong> — Lees fragmenten in klassieke Prisma-pocketstijl terug op het scherm. Gebruik <strong>[→]</strong> voor volgende alinea of <strong>[X]</strong> om over te slaan.`;
      this.content.appendChild(intro);

      const grid = document.createElement('div');
      grid.className = 'book-grid';
      for (const b of this.narratorBlocks) {
        const unlocked = this.unlockedNarrationIds.has(b.id) || b.mode === 'optional_lore';
        const done = this.completedNarrationIds.has(b.id);
        const card = document.createElement('div');
        card.className = 'book-card';
        const modeLabel =
          b.mode === 'cinematic_reading'
            ? 'Filmisch fragment'
            : b.mode === 'ride_voiceover'
              ? 'Rit-vertelling'
              : 'Achtergrond (Lore)';
        card.innerHTML = `
          <h3>${done ? '✓ ' : unlocked ? '🎙️ ' : '🔒 '}${b.title}</h3>
          <div class="book-meta">${modeLabel} · ${b.paragraphs.length} alinea's</div>
          <p style="font-size:0.78rem;line-height:1.4;margin-bottom:8px;opacity:${unlocked ? 1 : 0.6}">${unlocked ? `“${b.paragraphs[0].slice(0, 120)}…”` : 'Ontgrendel door verder te spelen in Winnetou I.'}</p>
        `;
        if (this.onPlayNarration) {
          const btn = document.createElement('button');
          btn.className = 'btn-rdr small';
          btn.style.cssText = 'padding:4px 10px;font-size:0.74rem;background:#8f2420;color:#fff;border:1px solid #d4a853;border-radius:3px;cursor:pointer;';
          btn.textContent = done ? 'Herlees' : 'Lees';
          btn.addEventListener('click', () => {
            this.onPlayNarration?.(b.id);
            this.close();
          });
          card.appendChild(btn);
        }
        grid.appendChild(card);
      }
      this.content.appendChild(grid);
    } else if (this.tab === 'tribes') {
      const vpHeader = document.createElement('p');
      vpHeader.style.marginBottom = '12px';
      vpHeader.innerHTML = `<strong>🦅 Uitkijkpunten gesynchroniseerd: ${this.syncedViewpoints.size} / ${VIEWPOINTS.length}</strong> — Beklim torens &amp; pieken en druk <strong>[F]</strong> (daarna <strong>[Spatie]</strong> voor een <em>Vertrouwenssprong</em>!).`;
      this.content.appendChild(vpHeader);

      const grid = document.createElement('div');
      grid.className = 'book-grid';
      for (const t of this.tribes) {
        const pct = Math.round(((t.reputation + 100) / 200) * 100);
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
          <h3>${t.name}</h3>
          <div class="book-meta">${t.leader} · ${t.status} (${t.reputation > 0 ? '+' : ''}${t.reputation})</div>
          <div style="height:8px;background:#4a311e33;border-radius:4px;overflow:hidden;margin:6px 0">
            <div style="height:100%;width:${pct}%;background:${t.reputation >= 25 ? '#4c8f43' : t.reputation <= -25 ? '#b92b27' : '#d4a853'}"></div>
          </div>
          <p style="font-size:0.78rem">${t.description}</p>
          <div style="font-size:0.72rem;margin-top:6px;color:#5c1e18">
            ${t.sabotaged ? '✓ Rooksein gesaboteerd' : 'Rooksein actief'} · ${t.liberated ? '✓ Gevangene bevrijd' : 'Gevangene aanwezig'}
          </div>
        `;
        grid.appendChild(card);
      }
      this.content.appendChild(grid);
    } else if (this.tab === 'characters') {
      const grid = document.createElement('div');
      grid.className = 'book-grid';
      for (const c of CHARACTER_LIST) {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `<h3>${c.name}</h3><div class="book-meta">${c.role} · ${c.faction}</div><p style="font-size:0.8rem">${c.bio}</p>`;
        grid.appendChild(card);
      }
      this.content.appendChild(grid);
    } else if (this.tab === 'codex') {
      const grid = document.createElement('div');
      grid.className = 'book-grid';
      for (const entry of CODEX_ENTRIES) {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `<h3>${entry.title}</h3><div class="book-meta">${entry.category.toUpperCase()} · ${entry.subtitle}</div><p style="font-size:0.8rem">${entry.text}</p>`;
        grid.appendChild(card);
      }
      this.content.appendChild(grid);
    } else {
      this.content.innerHTML = `
        <div class="book-card" style="max-width:680px">
          <h3>Besturing van Winnetou: Kronieken van het Wilde Westen</h3>
          <p style="margin-top:8px;line-height:1.8;font-size:0.9rem">
            <strong>WASD</strong>: Lopen / Paardrijden<br/>
            <strong>Shift</strong>: Sprinten / Volle galop op Hatatitla<br/>
            <strong>Muis / Rechtermuisknop</strong>: Richten &amp; Rondkijken<br/>
            <strong>Linkermuisknop</strong>: Schieten / Vuistslag / Lasso<br/>
            <strong>R</strong>: Scherpschutterblik (Dead Eye — slow motion + salvo)<br/>
            <strong>G</strong>: Spoorzoekersblik (Eagle Eye — oplichtende sporen)<br/>
            <strong>H</strong>: Fluiten om Hatatitla te roepen<br/>
            <strong>I / ?</strong>: Besturingsoverzicht tonen/verbergen (i.p.v. F1)<br/>
            <strong>O</strong>: Geluidseffecten aan/uit<br/>
            <strong>F / E</strong>: Interactie, Handelspost-winkel, op-/afstijgen, huid villen<br/>
            <strong>C</strong>: Hurken / Sluipen<br/>
            <strong>Tab</strong>: Wapenwiel (Berendoder, Henrystutzen, Zilverbuks, enz.)<br/>
            <strong>M</strong>: Interactieve Landkaart &amp; Grote Atlas (6 regio's &amp; snelreizen)<br/>
            <strong>J</strong>: Kroniekboek (6 Actes · ${ALL_MISSIONS.length} missies · Vertellingen)<br/>
            <strong>→ / X</strong>: Volgende alinea / Vertelling overslaan<br/>
            <strong>K</strong>: Kampvuur aanleggen (eten braden, wapens reinigen, opslaan)<br/>
            <strong>1 / 2 / 3</strong>: Metgezel-commando (Volg / Sluip / Aanval)<br/>
            <strong>V</strong>: Camerastandpunt wisselen (3e persoon / dichtbij / 1e persoon)<br/>
            <strong>F5</strong>: Snel opslaan
          </p>
        </div>`;
    }
  }
}
