import { ALL_MISSIONS, TOTAL_STAGES } from '../data/books';
import { DIFFICULTY_ORDER, DIFFICULTY_PRESETS } from '../engine/DifficultyManager';
import { QUALITY_ORDER, QUALITY_PRESETS } from '../engine/QualityManager';
import { SaveSystem } from '../systems/SaveSystem';
import { CampShopUI, type CampCallbacks } from './CampShopUI';
import { DebugLogOverlay } from './DebugLogOverlay';
import { DialogueUI } from './DialogueUI';
import { HUD } from './HUD';
import { JournalUI } from './JournalUI';
import { MissionDebriefUI } from './MissionDebriefUI';
import { NarratorUI } from './NarratorUI';
import { WeaponWheelUI } from './WeaponWheelUI';
import { WorldMapUI, type WorldMapCallbacks } from './WorldMapUI';
import type { DialogueChoice, DifficultyLevel, QualityLevel, WeaponId } from '../types';

export interface UIManagerCallbacks {
  onNewGame: () => void;
  onContinue: () => void;
  onOpenBookSelect: () => void;
  onResume: () => void;
  onSaveQuick: () => void;
  onOpenWorldMap: () => void;
  onSelectWeapon: (id: WeaponId) => void;
  onCloseWeaponWheel: () => void;
  onDialogueChoice: (choice: DialogueChoice) => void;
  onDialogueComplete: () => void;
  onStartMission: (missionId: string) => void;
  onPlayNarration?: (blockId: string) => void;
  onSkipNarrationParagraph: () => void;
  onSkipNarrationAll: () => void;
  onCloseJournal: () => void;
  onSetQuality: (level: QualityLevel) => void;
  onCycleQuality: () => void;
  onSetDifficulty: (level: DifficultyLevel) => void;
  onCycleDifficulty: () => void;
  onToggleMute: () => void;
  onToggleDebugLog?: () => void;
  onDebriefNextMission: () => void;
  onDebriefExplore: () => void;
  worldMap: WorldMapCallbacks;
  camp: CampCallbacks;
}

export class UIManager {
  public readonly hud: HUD;
  public readonly worldMap: WorldMapUI;
  public readonly weaponWheel: WeaponWheelUI;
  public readonly dialogue: DialogueUI;
  public readonly journal: JournalUI;
  public readonly narrator: NarratorUI;
  public readonly campShop: CampShopUI;
  public readonly debrief: MissionDebriefUI;
  public readonly debugLog = new DebugLogOverlay();
  private titleEl: HTMLElement;
  private pauseEl: HTMLElement;
  private loadingEl: HTMLElement;
  private loadBarEl: HTMLElement;
  private loadLabelEl: HTMLElement;
  private qualityBars: HTMLElement[] = [];
  private difficultyBars: HTMLElement[] = [];

  constructor(
    root: HTMLElement,
    callbacks: UIManagerCallbacks,
    initialQuality: QualityLevel = 'high',
    initialDifficulty: DifficultyLevel = 'normal'
  ) {
    this.hud = new HUD(
      callbacks.onOpenWorldMap,
      callbacks.onCycleQuality,
      callbacks.onCycleDifficulty,
      callbacks.onToggleMute,
      callbacks.onToggleDebugLog
    );
    this.worldMap = new WorldMapUI(callbacks.worldMap);
    this.weaponWheel = new WeaponWheelUI(callbacks.onSelectWeapon, callbacks.onCloseWeaponWheel);
    this.dialogue = new DialogueUI(callbacks.onDialogueChoice, callbacks.onDialogueComplete);
    this.journal = new JournalUI(callbacks.onStartMission, callbacks.onCloseJournal, callbacks.onPlayNarration);
    this.narrator = new NarratorUI(callbacks.onSkipNarrationParagraph, callbacks.onSkipNarrationAll);
    this.campShop = new CampShopUI(callbacks.camp);
    this.debrief = new MissionDebriefUI({
      onNextMission: callbacks.onDebriefNextMission,
      onExplore: callbacks.onDebriefExplore,
    });

    this.loadingEl = document.createElement('div');
    this.loadingEl.className = 'modal-backdrop';
    this.loadingEl.style.background = 'linear-gradient(180deg, #160e09 0%, #2a1810 100%)';
    this.loadingEl.innerHTML = `
      <div style="text-align:center;max-width:460px;width:90%">
        <h1 style="font-family:var(--serif);color:var(--cream);font-size:2.4rem;letter-spacing:0.1em">WINNETOU</h1>
        <p style="font-family:var(--serif);color:var(--crimson-bright);letter-spacing:0.14em;margin-bottom:24px">KRONIEKEN VAN HET WILDE WESTEN</p>
        <div style="height:6px;background:rgba(255,255,255,0.12);border-radius:3px;overflow:hidden;border:1px solid rgba(212,168,83,0.4)">
          <div id="rdr-load-bar" style="height:100%;width:4%;background:linear-gradient(90deg,#b92b27,#d4a853);transition:width 0.18s"></div>
        </div>
        <p id="rdr-load-label" style="color:var(--muted);font-size:0.86rem;margin-top:10px">3D-wereld &amp; modellen laden...</p>
      </div>
    `;
    this.loadBarEl = this.loadingEl.querySelector('#rdr-load-bar')!;
    this.loadLabelEl = this.loadingEl.querySelector('#rdr-load-label')!;

    this.titleEl = document.createElement('div');
    this.titleEl.className = 'title-screen';
    const hasSave = SaveSystem.hasAnySave();
    this.titleEl.innerHTML = `
      <div class="title-brand">
        <h1>WINNETOU I</h1>
        <div class="title-sub">Prisma Pockets · 6 Actes · ${ALL_MISSIONS.length} Missies · ${TOTAL_STAGES} Minimissies</div>
        <p class="title-desc">
          Begin als ongewapende huisleraar Charley in St. Louis: verdien de Berendoder bij Mr. Henry,
          leer de prairie kennen met Sam Hawkens, Will Parker &amp; Dick Stone, jaag op bizons en grizzly's,
          meet de spoorweg op, overleef het epische 6-fase rivierduel met Intschu-tschuna en sluit bloedbroederschap met Winnetou!
        </p>
      </div>
      <div class="title-menu">
        <button class="btn-rdr primary" id="btn-new">Nieuw Avontuur — Acte 1 (St. Louis)</button>
        ${hasSave ? `<button class="btn-rdr" id="btn-continue">Verder Spelen</button>` : ''}
        <button class="btn-rdr" id="btn-books">Kies Missie (6 Actes · ${ALL_MISSIONS.length} Missies)</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap">
        <div style="font-size:0.8rem;color:var(--muted)">
          WASD Lopen/Rijden · M Landkaart &amp; Atlas · J Kroniekboek · R Scherpschutterblik · G Spoorzoeken · H Fluit Hatatitla
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">
          <div class="quality-bar" data-diff-bar="title">
            <span style="font-size:0.78rem;color:var(--gold);margin-right:4px">Moeilijkheid:</span>
            ${DIFFICULTY_ORDER.map((lvl) => `<button class="quality-btn ${lvl === initialDifficulty ? 'active' : ''}" data-d="${lvl}" title="${DIFFICULTY_PRESETS[lvl].description}">${DIFFICULTY_PRESETS[lvl].label}</button>`).join('')}
          </div>
          <div class="quality-bar" data-quality-bar="title">
            <span style="font-size:0.78rem;color:var(--gold);margin-right:4px">Kwaliteit:</span>
            ${QUALITY_ORDER.map((lvl) => `<button class="quality-btn ${lvl === initialQuality ? 'active' : ''}" data-q="${lvl}" title="${QUALITY_PRESETS[lvl].description}">${QUALITY_PRESETS[lvl].label}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
    this.titleEl.querySelector('#btn-new')?.addEventListener('click', callbacks.onNewGame);
    this.titleEl.querySelector('#btn-continue')?.addEventListener('click', callbacks.onContinue);
    this.titleEl.querySelector('#btn-books')?.addEventListener('click', callbacks.onOpenBookSelect);

    this.pauseEl = document.createElement('div');
    this.pauseEl.className = 'modal-backdrop';
    this.pauseEl.style.display = 'none';
    this.pauseEl.innerHTML = `
      <div class="dark-panel" style="max-width:420px;text-align:center">
        <h2 style="font-family:var(--serif);color:var(--gold);margin-bottom:14px">Gepauzeerd</h2>
        <div style="display:flex;flex-direction:column;gap:10px">
          <button class="btn-rdr primary" id="pause-resume" style="text-align:center">Verder Spelen</button>
          <button class="btn-rdr" id="pause-map" style="text-align:center">Landkaart &amp; Grote Atlas [M]</button>
          <button class="btn-rdr" id="pause-journal" style="text-align:center">Kroniekboek — 6 Actes &amp; Vertellingen [J]</button>
          <button class="btn-rdr" id="pause-save" style="text-align:center">Snel Opslaan [F5]</button>
          <div style="margin-top:8px;padding-top:10px;border-top:1px solid rgba(212,168,83,0.3)">
            <div style="font-size:0.82rem;color:var(--gold);margin-bottom:8px">Moeilijkheidsgraad</div>
            <div class="quality-bar" data-diff-bar="pause" style="justify-content:center;margin-bottom:12px">
              ${DIFFICULTY_ORDER.map((lvl) => `<button class="quality-btn ${lvl === initialDifficulty ? 'active' : ''}" data-d="${lvl}" title="${DIFFICULTY_PRESETS[lvl].description}">${DIFFICULTY_PRESETS[lvl].label}</button>`).join('')}
            </div>
            <div style="font-size:0.82rem;color:var(--gold);margin-bottom:8px">Grafische Kwaliteit (voor lichtere PC's)</div>
            <div class="quality-bar" data-quality-bar="pause" style="justify-content:center">
              ${QUALITY_ORDER.map((lvl) => `<button class="quality-btn ${lvl === initialQuality ? 'active' : ''}" data-q="${lvl}" title="${QUALITY_PRESETS[lvl].description}">${QUALITY_PRESETS[lvl].label}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    this.pauseEl.querySelector('#pause-resume')?.addEventListener('click', callbacks.onResume);
    this.pauseEl.querySelector('#pause-map')?.addEventListener('click', callbacks.onOpenWorldMap);
    this.pauseEl.querySelector('#pause-journal')?.addEventListener('click', callbacks.onOpenBookSelect);
    this.pauseEl.querySelector('#pause-save')?.addEventListener('click', callbacks.onSaveQuick);

    this.qualityBars = [this.titleEl, this.pauseEl]
      .flatMap((el) => Array.from(el.querySelectorAll('[data-quality-bar]')) as HTMLElement[]);
    this.qualityBars.forEach((bar) => {
      bar.querySelectorAll('.quality-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const q = btn.getAttribute('data-q') as QualityLevel | null;
          if (q) callbacks.onSetQuality(q);
        });
      });
    });

    this.difficultyBars = [this.titleEl, this.pauseEl]
      .flatMap((el) => Array.from(el.querySelectorAll('[data-diff-bar]')) as HTMLElement[]);
    this.difficultyBars.forEach((bar) => {
      bar.querySelectorAll('.quality-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const d = btn.getAttribute('data-d') as DifficultyLevel | null;
          if (d) callbacks.onSetDifficulty(d);
        });
      });
    });

    this.hud.element.style.display = 'none';
    this.titleEl.style.display = 'none';
    root.append(
      this.hud.element,
      this.narrator.element,
      this.dialogue.element,
      this.weaponWheel.element,
      this.worldMap.element,
      this.journal.element,
      this.campShop.element,
      this.debrief.element,
      this.pauseEl,
      this.titleEl,
      this.loadingEl,
      this.debugLog.element
    );
  }

  setLoadingProgress(pct: number, label: string): void {
    this.loadBarEl.style.width = `${Math.max(4, Math.min(100, pct))}%`;
    this.loadLabelEl.textContent = label;
    if (pct >= 100) {
      setTimeout(() => {
        this.loadingEl.style.display = 'none';
      }, 220);
    }
  }

  setQualityUI(level: QualityLevel): void {
    this.qualityBars.forEach((bar) => {
      bar.querySelectorAll('.quality-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-q') === level);
      });
    });
  }

  setDifficultyUI(level: DifficultyLevel): void {
    this.difficultyBars.forEach((bar) => {
      bar.querySelectorAll('.quality-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-d') === level);
      });
    });
  }

  setMode(mode: 'title' | 'playing' | 'dialogue' | 'cutscene' | 'weapon_wheel' | 'map' | 'journal' | 'campfire' | 'shop' | 'debrief' | 'paused'): void {
    this.titleEl.style.display = mode === 'title' ? 'flex' : 'none';
    this.hud.element.style.display = mode === 'title' ? 'none' : 'block';
    this.pauseEl.style.display = mode === 'paused' ? 'flex' : 'none';
    if (mode !== 'weapon_wheel') this.weaponWheel.close();
    if (mode !== 'map') this.worldMap.close();
    if (mode !== 'journal') this.journal.close();
    if (mode !== 'campfire' && mode !== 'shop') this.campShop.close();
    if (mode !== 'dialogue' && mode !== 'cutscene') this.dialogue.close();
    if (mode !== 'debrief') this.debrief.close();
  }
}
