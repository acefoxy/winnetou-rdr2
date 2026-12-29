import { ALL_MISSIONS } from '../data/books';
import { WEAPONS } from '../data/weapons';
import type { SurveyTransitState } from '../systems/SurveySystem';
import type { SwimDuelSnapshot } from '../systems/SwimDuelSystem';
import type { CoreStats, HonorState, InventoryState, MissionDef, MissionStage, SquadCommand, WeatherType, WeaponId } from '../types';
import { Minimap, type MinimapRenderData } from './Minimap';

export class HUD {
  public readonly element: HTMLElement;
  public readonly minimap: Minimap;
  private coresBar: HTMLElement;
  private topRight: HTMLElement;
  private topLeftBar: HTMLElement;
  private qualityBadge: HTMLElement;
  private diffBadge: HTMLElement;
  private muteBtn: HTMLElement;
  private diagBtn: HTMLElement;
  private htmlCache = new WeakMap<HTMLElement, string>();
  private stealthBadge: HTMLElement;
  private acPrompt: HTMLElement;
  private promptsBar: HTMLElement;
  private hintChip: HTMLElement;
  private letterboxTop: HTMLElement;
  private letterboxBot: HTMLElement;
  private controlsVisible = false;
  private weaponBox: HTMLElement;
  private crosshair: HTMLElement;
  private locationBanner: HTMLElement;
  private honorWrap: HTMLElement;
  private toastStack: HTMLElement;
  private surveyOverlay: HTMLElement;
  private swimDuelOverlay: HTMLElement;
  private missionActionBar: HTMLElement;
  private windCompass: HTMLElement;
  private banterBox: HTMLElement;
  private banterTimer = 0;
  private bannerTimer = 0;
  private honorTimer = 0;

  constructor(
    onOpenWorldMap: () => void,
    onCycleQuality?: () => void,
    onCycleDifficulty?: () => void,
    onToggleMute?: () => void,
    onToggleDebugLog?: () => void
  ) {
    this.element = document.createElement('div');
    this.element.className = 'hud-layer';

    this.crosshair = document.createElement('div');
    this.crosshair.className = 'hud-crosshair';

    this.topLeftBar = document.createElement('div');
    this.topLeftBar.className = 'hud-topleft-bar';

    this.qualityBadge = document.createElement('button');
    this.qualityBadge.className = 'hud-quality-badge';
    this.qualityBadge.title = 'Klik om grafische kwaliteit te wisselen (Laag / Gemiddeld / Hoog / Ultra)';
    this.qualityBadge.addEventListener('click', () => onCycleQuality?.());

    this.diffBadge = document.createElement('button');
    this.diffBadge.className = 'hud-quality-badge';
    this.diffBadge.title = 'Klik om moeilijkheidsgraad te wisselen (Verhaal / Westman / Zwaar / Legende)';
    this.diffBadge.addEventListener('click', () => onCycleDifficulty?.());

    this.muteBtn = document.createElement('button');
    this.muteBtn.id = 'hud-mute-btn';
    this.muteBtn.className = 'hud-quality-badge';
    this.muteBtn.title = 'Klik of druk [O] om geluidseffecten aan/uit te zetten';
    this.muteBtn.textContent = '🔊';
    this.muteBtn.addEventListener('click', () => onToggleMute?.());

    this.diagBtn = document.createElement('button');
    this.diagBtn.id = 'hud-diag-btn';
    this.diagBtn.className = 'hud-quality-badge';
    this.diagBtn.title = 'Diagnostische log & performance [F9]';
    this.diagBtn.textContent = '📋';
    this.diagBtn.addEventListener('click', () => onToggleDebugLog?.());

    this.topLeftBar.append(this.qualityBadge, this.diffBadge, this.muteBtn, this.diagBtn);

    this.stealthBadge = document.createElement('div');
    this.stealthBadge.style.cssText =
      'position:fixed;top:52px;left:20px;background:rgba(20,44,24,0.88);border:1px solid #69a85a;color:#d6f5cc;padding:4px 10px;border-radius:3px;font-size:0.78rem;display:none;font-weight:bold;';

    this.acPrompt = document.createElement('div');
    this.acPrompt.style.cssText =
      'position:fixed;bottom:96px;left:50%;transform:translateX(-50%);background:rgba(20,14,10,0.92);border:2px solid #d4a853;color:#ffe69e;padding:7px 16px;border-radius:4px;font-family:var(--serif);font-size:0.92rem;font-weight:bold;display:none;box-shadow:0 6px 20px rgba(0,0,0,0.7);';

    this.minimap = new Minimap(onOpenWorldMap);
    this.coresBar = document.createElement('div');
    this.coresBar.className = 'cores-bar';
    this.minimap.element.prepend(this.coresBar);

    this.topRight = document.createElement('div');
    this.topRight.className = 'hud-topright';

    this.weaponBox = document.createElement('div');
    this.weaponBox.className = 'hud-weapon';

    this.locationBanner = document.createElement('div');
    this.locationBanner.className = 'location-banner';

    this.honorWrap = document.createElement('div');
    this.honorWrap.className = 'honor-bar-wrap';

    this.toastStack = document.createElement('div');
    this.toastStack.className = 'toast-stack';

    this.promptsBar = document.createElement('div');
    this.promptsBar.className = 'hud-prompts hud-prompts-hidden';
    this.promptsBar.innerHTML = [
      ['E', 'Paard'],
      ['H', 'Fluit'],
      ['T', 'Adelaar'],
      ['F', 'Sync/Takedown'],
      ['B', 'Lokfluit'],
      ['Q', 'Pareer'],
      ['U', 'Winnetou'],
      ['L', 'Sfeer'],
      ['N', 'Cinema'],
      ['M', 'Kaart'],
      ['J', 'Boeken'],
      ['Tab', 'Wapens'],
    ]
      .map(([k, l]) => `<span class="key-pill"><kbd>${k}</kbd>${l}</span>`)
      .join('');

    this.hintChip = document.createElement('div');
    this.hintChip.className = 'hud-hint-chip';
    this.hintChip.title = 'Klik of druk [I] voor besturingsoverzicht';
    this.hintChip.innerHTML = `<kbd>I</kbd> Besturing · <kbd>N</kbd> Cinema · <kbd>L</kbd> Sfeer · <kbd>O</kbd> Geluid`;
    this.hintChip.addEventListener('click', () => this.toggleControlsHint());

    this.letterboxTop = document.createElement('div');
    this.letterboxTop.className = 'cinema-bar cinema-top';
    this.letterboxBot = document.createElement('div');
    this.letterboxBot.className = 'cinema-bar cinema-bot';

    this.surveyOverlay = document.createElement('div');
    this.surveyOverlay.className = 'survey-transit-overlay';
    this.surveyOverlay.style.display = 'none';

    this.swimDuelOverlay = document.createElement('div');
    this.swimDuelOverlay.className = 'swim-duel-overlay';
    this.swimDuelOverlay.style.display = 'none';

    this.missionActionBar = document.createElement('div');
    this.missionActionBar.className = 'mission-action-bar';
    this.missionActionBar.style.display = 'none';

    this.windCompass = document.createElement('div');
    this.windCompass.className = 'wind-compass';
    this.windCompass.style.display = 'none';

    this.banterBox = document.createElement('div');
    this.banterBox.className = 'banter-subtitle';
    this.banterBox.style.display = 'none';

    this.element.append(
      this.letterboxTop,
      this.letterboxBot,
      this.surveyOverlay,
      this.swimDuelOverlay,
      this.windCompass,
      this.missionActionBar,
      this.banterBox,
      this.crosshair,
      this.topLeftBar,
      this.stealthBadge,
      this.acPrompt,
      this.minimap.element,
      this.topRight,
      this.weaponBox,
      this.locationBanner,
      this.honorWrap,
      this.toastStack,
      this.promptsBar,
      this.hintChip
    );
  }

  private setHtml(el: HTMLElement, html: string): void {
    if (this.htmlCache.get(el) === html) return;
    this.htmlCache.set(el, html);
    el.innerHTML = html;
  }

  toggleControlsHint(): void {
    this.controlsVisible = !this.controlsVisible;
    this.promptsBar.classList.toggle('hud-prompts-hidden', !this.controlsVisible);
  }

  setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
  }

  setCinematicMode(active: boolean): void {
    this.letterboxTop.classList.toggle('active', active);
    this.letterboxBot.classList.toggle('active', active);
    this.minimap.element.style.opacity = active ? '0' : '1';
    this.topRight.style.opacity = active ? '0' : '1';
    this.weaponBox.style.opacity = active ? '0' : '1';
    this.crosshair.style.opacity = active ? '0' : '1';
    this.locationBanner.style.opacity = active ? '0' : '';
    this.toastStack.style.opacity = active ? '0' : '1';
    this.topLeftBar.style.opacity = active ? '0' : '1';
    this.hintChip.style.opacity = active ? '0.45' : '0.82';
  }

  setNarrationCinema(active: boolean): void {
    const o = active ? '0' : '1';
    this.locationBanner.style.opacity = active ? '0' : '';
    this.toastStack.style.opacity = o;
    this.minimap.element.style.opacity = o;
    this.topRight.style.opacity = o;
    this.weaponBox.style.opacity = o;
    this.crosshair.style.opacity = o;
    this.topLeftBar.style.opacity = o;
    this.hintChip.style.opacity = active ? '0' : '0.82';
    this.acPrompt.style.opacity = o;
  }

  showLocationBanner(title: string, subtitle: string): void {
    this.locationBanner.innerHTML = `<h2>${title}</h2><p>${subtitle}</p>`;
    this.locationBanner.classList.add('visible');
    this.bannerTimer = 3.2;
  }

  showHonorChange(honor: HonorState, delta: number): void {
    const pct = ((honor.value + 100) / 200) * 100;
    const sign = delta >= 0 ? `+${delta}` : `${delta}`;
    this.honorWrap.innerHTML = `<div style="font-size:0.78rem;color:var(--gold)">EER ${sign} — ${honor.rankTitle}</div>
      <div class="honor-track"><div class="honor-thumb" style="left:${pct}%"></div></div>`;
    this.honorWrap.classList.add('visible');
    this.honorTimer = 3.2;
  }

  showToast(text: string, accent: 'gold' | 'crimson' | 'green' | 'blue' = 'gold'): void {
    const t = document.createElement('div');
    t.className = `toast ${accent}`;
    t.textContent = text;
    this.toastStack.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  showBanter(speaker: string, text: string, duration = 4.6): void {
    this.banterBox.innerHTML = `<span class="banter-speaker">${speaker}:</span> <span class="banter-text">“${text}”</span>`;
    this.banterBox.style.display = 'block';
    this.banterTimer = duration;
  }

  clearBanter(): void {
    this.banterTimer = 0;
    this.banterBox.style.display = 'none';
  }

  update(
    dt: number,
    data: {
      stats: CoreStats;
      inventory: InventoryState;
      equippedWeapon: WeaponId;
      mission: MissionDef;
      stage?: MissionStage;
      stageIndex?: number;
      deadEyeActive: boolean;
      eagleEyeActive: boolean;
      timeOfDay: number;
      weather: WeatherType;
      protagonistName: string;
      alias?: string;
      squadCommand: SquadCommand;
      isMounted: boolean;
      horseName: string;
      qualityLabel: string;
      difficultyLabel: string;
      fps: number;
      stealthLabel?: string;
      contextPrompt?: string;
      targetDistance?: number;
      inInteractRange?: boolean;
      surveyTransit?: SurveyTransitState | null;
      swimDuel?: SwimDuelSnapshot | null;
      missionAction?: { label: string; progress: number; tone?: 'gold' | 'green' | 'blue' } | null;
      windStatus?: { windLabel: string; safe: boolean; spookProgress: number } | null;
      minimap: MinimapRenderData;
    }
  ): void {
    if (data.surveyTransit?.active) {
      const st = data.surveyTransit;
      const pct = Math.round((1 - st.alignmentError) * 100);
      const bx = Math.round(st.sightYawOffset * 180);
      const by = Math.round(st.sightPitchOffset * 140);
      this.surveyOverlay.style.display = 'flex';
      this.setHtml(this.surveyOverlay, `
        <div class="transit-scope ${st.aligned ? 'aligned' : ''}">
          <div class="transit-cross-h"></div>
          <div class="transit-cross-v"></div>
          <div class="transit-target-dot" style="transform:translate(${-bx}px,${-by}px)"></div>
          <div class="transit-bearing">${st.bearingDeg}° · ${st.distanceYd} yd · ${st.elevationFt >= 0 ? '+' : ''}${st.elevationFt} ft</div>
        </div>
        <div class="transit-panel">
          <div><strong>📐 Landmeten (${st.pointIndex}/${st.totalPoints})</strong> — ${st.label}</div>
          <div class="transit-bar"><div class="transit-fill ${st.aligned ? 'aligned' : ''}" style="width:${pct}%"></div></div>
          <div style="font-size:0.8rem;color:${st.aligned ? '#9af084' : '#f0d8a0'}">
            ${st.aligned ? '✓ Uitgelijnd! Druk [Spatie] of klik om piketpaal te slaan' : 'Richt met muis of [WASD] op de jalonstok · [Esc/F] Sluiten'}
          </div>
        </div>
      `);
    } else {
      this.surveyOverlay.style.display = 'none';
    }
    if (data.swimDuel?.active) {
      const sd = data.swimDuel;
      const o2Low = sd.oxygen < 35 ? 'low' : '';
      const flash = sd.phase >= 3 && sd.phase <= 5 ? 'flash' : '';
      this.locationBanner.classList.remove('visible');
      this.toastStack.style.top = '166px';
      this.swimDuelOverlay.style.display = 'flex';
      this.setHtml(this.swimDuelOverlay, `
        <div class="swim-duel-head">
          <span>🌊 <strong>${sd.phaseTitle}</strong></span>
          <span>${sd.carryingChief ? 'Opperhoofd vast' : `${sd.chiefDistance} m`}</span>
        </div>
        <div class="swim-row">
          <span>Zuurstof (O₂)</span>
          <div class="swim-bar"><div class="swim-fill oxygen ${o2Low}" style="width:${sd.oxygen}%"></div></div>
          <span>${sd.oxygen}%</span>
        </div>
        <div class="swim-row">
          <span>Naar de ceder</span>
          <div class="swim-bar"><div class="swim-fill" style="width:${sd.progress}%"></div></div>
          <span>${sd.progress}%</span>
        </div>
        <div class="swim-prompt ${flash}">${sd.prompt}</div>
      `);
    } else {
      this.swimDuelOverlay.style.display = 'none';
      this.toastStack.style.top = '';
    }
    this.setHtml(this.qualityBadge, `⚙️ <strong style="color:var(--gold)">${data.qualityLabel}</strong> · <span>${data.fps} FPS</span>`);
    this.setHtml(this.diffBadge, `⚔️ <strong style="color:var(--gold)">${data.difficultyLabel}</strong>`);
    if (data.stealthLabel) {
      this.stealthBadge.style.display = 'block';
      this.stealthBadge.textContent = data.stealthLabel;
    } else {
      this.stealthBadge.style.display = 'none';
    }
    if (data.contextPrompt) {
      this.acPrompt.style.display = 'block';
      this.acPrompt.textContent = data.contextPrompt;
    } else {
      this.acPrompt.style.display = 'none';
    }
    if (data.windStatus) {
      this.windCompass.style.display = 'flex';
      this.windCompass.classList.toggle('danger', !data.windStatus.safe);
      const icon = data.windStatus.safe ? '💨' : '⚠️';
      const stateText = data.windStatus.safe
        ? 'Tegen de wind in — veilig!'
        : `Met de wind mee! (${Math.round(data.windStatus.spookProgress * 100)}%)`;
      this.setHtml(this.windCompass, `<span>${icon} <strong>${data.windStatus.windLabel}</strong></span><span class="wind-state">${stateText}</span>`);
    } else {
      this.windCompass.style.display = 'none';
    }

    if (data.missionAction) {
      const pct = Math.max(0, Math.min(100, Math.round(data.missionAction.progress * 100)));
      const cls = data.missionAction.tone ?? 'gold';
      this.missionActionBar.style.display = 'flex';
      this.setHtml(this.missionActionBar, `
        <div class="mission-action-label">${data.missionAction.label} <span>${pct}%</span></div>
        <div class="mission-action-track"><div class="mission-action-fill ${cls}" style="width:${pct}%"></div></div>
      `);
    } else {
      this.missionActionBar.style.display = 'none';
    }

    if (this.banterTimer > 0) {
      this.banterTimer -= dt;
      if (this.banterTimer <= 0) this.banterBox.style.display = 'none';
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.locationBanner.classList.remove('visible');
    }
    if (this.honorTimer > 0) {
      this.honorTimer -= dt;
      if (this.honorTimer <= 0) this.honorWrap.classList.remove('visible');
    }

    this.crosshair.classList.toggle('deadeye', data.deadEyeActive);

    // Cores above minimap
    this.setHtml(this.coresBar, `
      <div class="core-ring" title="Leven">❤️<span class="core-val">${Math.round(data.stats.health)}</span></div>
      <div class="core-ring" title="Stamina">⚡<span class="core-val">${Math.round(data.stats.stamina)}</span></div>
      <div class="core-ring" title="Scherpschutterblik">🎯<span class="core-val">${Math.round(data.stats.deadEye)}</span></div>
      <div class="core-ring" title="${data.horseName} Stamina (Band ${data.stats.horseBonding})">🐎<span class="core-val">${Math.round(data.stats.horseStamina)}</span></div>
    `);

    const hrs = Math.floor(data.timeOfDay) % 24;
    const mins = Math.floor((data.timeOfDay % 1) * 60);
    const timeStr = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    const cmdLabel = data.squadCommand === 'follow' ? 'Volg' : data.squadCommand === 'stealth' ? 'Sluip' : 'Aanval';

    const displayAlias = data.alias ?? data.protagonistName;
    const etappeLine = data.stage
      ? `<div style="font-size:0.74rem;color:var(--gold);margin-top:2px">Etappe ${(data.stageIndex ?? 0) + 1}/${data.mission.stages.length} · ${data.stage.title}</div>`
      : '';
    const distPill = data.inInteractRange
      ? `<div style="margin-top:5px;font-size:0.76rem;font-weight:bold;color:#9af084">📍 Hier — druk [F] of [E]</div>`
      : data.targetDistance !== undefined
        ? `<div style="margin-top:5px;font-size:0.75rem;color:var(--gold)">📍 ${Math.round(data.targetDistance)} m</div>`
        : '';
    this.setHtml(this.topRight, `
      <div class="hud-card">
        <div class="book-tag">Winnetou I · Missie ${data.mission.missionNumber}/${ALL_MISSIONS.length} · ${displayAlias}</div>
        <div class="mission-title">${data.mission.title}</div>
        ${etappeLine}
        <div class="objective-text">${data.stage ? data.stage.objectiveText : 'Missie voltooid!'}</div>
        ${distPill}
      </div>
      <div class="hud-stats-row">
        <span>$${data.inventory.money}</span>
        <span>🕒 ${timeStr}</span>
        <span>👥 ${cmdLabel}</span>
        ${data.isMounted ? `<span>🐎 ${data.horseName}</span>` : ''}
      </div>
    `);

    const w = WEAPONS[data.equippedWeapon];
    const ammoStr =
      w.magazineSize > 0
        ? `${data.inventory.magazine[data.equippedWeapon]} / ${data.inventory.ammo[data.equippedWeapon]}`
        : w.nonLethal
          ? 'Niet-dodelijk'
          : '∞';
    this.setHtml(this.weaponBox, `
      <div class="weapon-name">${w.icon} ${w.name}</div>
      <div class="weapon-ammo">${ammoStr}</div>
    `);

    this.minimap.render(data.minimap);
  }
}
