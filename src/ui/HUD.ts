import { WEAPONS } from '../data/weapons';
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
  private bannerTimer = 0;
  private honorTimer = 0;

  constructor(
    onOpenWorldMap: () => void,
    onCycleQuality?: () => void,
    onCycleDifficulty?: () => void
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

    this.topLeftBar.append(this.qualityBadge, this.diffBadge);

    this.stealthBadge = document.createElement('div');
    this.stealthBadge.style.cssText =
      'position:fixed;top:52px;left:20px;background:rgba(20,44,24,0.88);border:1px solid #69a85a;color:#d6f5cc;padding:4px 10px;border-radius:3px;font-size:0.78rem;display:none;font-weight:bold;';

    this.acPrompt = document.createElement('div');
    this.acPrompt.style.cssText =
      'position:fixed;bottom:78px;left:50%;transform:translateX(-50%);background:rgba(20,14,10,0.92);border:2px solid #d4a853;color:#ffe69e;padding:8px 18px;border-radius:4px;font-family:var(--serif);font-size:0.96rem;font-weight:bold;display:none;box-shadow:0 6px 20px rgba(0,0,0,0.7);';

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
    this.hintChip.innerHTML = `<kbd>F1</kbd> Besturing · <kbd>N</kbd> Cinema · <kbd>L</kbd> Sfeer`;

    this.letterboxTop = document.createElement('div');
    this.letterboxTop.className = 'cinema-bar cinema-top';
    this.letterboxBot = document.createElement('div');
    this.letterboxBot.className = 'cinema-bar cinema-bot';

    this.element.append(
      this.letterboxTop,
      this.letterboxBot,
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

  toggleControlsHint(): void {
    this.controlsVisible = !this.controlsVisible;
    this.promptsBar.classList.toggle('hud-prompts-hidden', !this.controlsVisible);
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

  update(
    dt: number,
    data: {
      stats: CoreStats;
      inventory: InventoryState;
      equippedWeapon: WeaponId;
      mission: MissionDef;
      stage?: MissionStage;
      deadEyeActive: boolean;
      eagleEyeActive: boolean;
      timeOfDay: number;
      weather: WeatherType;
      protagonistName: string;
      squadCommand: SquadCommand;
      isMounted: boolean;
      horseName: string;
      qualityLabel: string;
      difficultyLabel: string;
      fps: number;
      stealthLabel?: string;
      contextPrompt?: string;
      minimap: MinimapRenderData;
    }
  ): void {
    this.qualityBadge.innerHTML = `⚙️ <strong style="color:var(--gold)">${data.qualityLabel}</strong> · <span>${data.fps} FPS</span>`;
    this.diffBadge.innerHTML = `⚔️ <strong style="color:var(--gold)">${data.difficultyLabel}</strong>`;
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
    this.coresBar.innerHTML = `
      <div class="core-ring" title="Leven">❤️<span class="core-val">${Math.round(data.stats.health)}</span></div>
      <div class="core-ring" title="Stamina">⚡<span class="core-val">${Math.round(data.stats.stamina)}</span></div>
      <div class="core-ring" title="Scherpschutterblik">🎯<span class="core-val">${Math.round(data.stats.deadEye)}</span></div>
      <div class="core-ring" title="${data.horseName} Stamina (Band ${data.stats.horseBonding})">🐎<span class="core-val">${Math.round(data.stats.horseStamina)}</span></div>
    `;

    const hrs = Math.floor(data.timeOfDay) % 24;
    const mins = Math.floor((data.timeOfDay % 1) * 60);
    const timeStr = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    const cmdLabel = data.squadCommand === 'follow' ? 'Volg' : data.squadCommand === 'stealth' ? 'Sluip' : 'Aanval';

    this.topRight.innerHTML = `
      <div class="hud-card">
        <div class="book-tag">Boek ${data.mission.bookId}/12 · Missie ${data.mission.missionNumber}/60 · ${data.protagonistName}</div>
        <div class="mission-title">${data.mission.title}</div>
        <div class="objective-text">${data.stage ? data.stage.objectiveText : 'Missie voltooid!'}</div>
      </div>
      <div class="hud-stats-row">
        <span>$${data.inventory.money}</span>
        <span>🕒 ${timeStr}</span>
        <span>👥 ${cmdLabel}</span>
        ${data.isMounted ? `<span>🐎 ${data.horseName}</span>` : ''}
      </div>
    `;

    const w = WEAPONS[data.equippedWeapon];
    const ammoStr =
      w.magazineSize > 0
        ? `${data.inventory.magazine[data.equippedWeapon]} / ${data.inventory.ammo[data.equippedWeapon]}`
        : w.nonLethal
          ? 'Niet-dodelijk'
          : '∞';
    this.weaponBox.innerHTML = `
      <div class="weapon-name">${w.icon} ${w.name}</div>
      <div class="weapon-ammo">${ammoStr}</div>
    `;

    this.minimap.render(data.minimap);
  }
}
