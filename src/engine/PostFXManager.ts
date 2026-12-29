import type { WeatherType } from '../types';

export class PostFXManager {
  private root: HTMLElement;
  private deadEyeEl: HTMLElement;
  private eagleEyeEl: HTMLElement;
  private damageEl: HTMLElement;
  private letterboxTop: HTMLElement;
  private letterboxBottom: HTMLElement;
  private weatherTint: HTMLElement;
  private binocularsEl: HTMLElement;
  private underwaterEl: HTMLElement;
  private fireGlowEl: HTMLElement;
  private impactEl: HTMLElement;
  private damageFlash = 0;
  private impactFlash = 0;

  constructor(container: HTMLElement) {
    this.root = container;
    this.deadEyeEl = this.createLayer('pfx-deadeye');
    this.eagleEyeEl = this.createLayer('pfx-eagleeye');
    this.damageEl = this.createLayer('pfx-damage');
    this.weatherTint = this.createLayer('pfx-weather');
    this.binocularsEl = this.createLayer('pfx-binoculars');
    this.underwaterEl = this.createLayer('pfx-underwater');
    this.fireGlowEl = this.createLayer('pfx-fireglow');
    this.impactEl = this.createLayer('pfx-impact');
    this.letterboxTop = this.createLayer('pfx-letterbox-top');
    this.letterboxBottom = this.createLayer('pfx-letterbox-bottom');
  }

  private createLayer(className: string): HTMLElement {
    const el = document.createElement('div');
    el.className = `pfx-layer ${className}`;
    this.root.appendChild(el);
    return el;
  }

  triggerDamageFlash(amount = 0.75): void {
    this.damageFlash = Math.min(1, this.damageFlash + amount);
  }

  triggerImpactFlash(amount = 0.82): void {
    this.impactFlash = Math.min(1, this.impactFlash + amount);
  }

  update(
    dt: number,
    opts: {
      deadEye: boolean;
      eagleEye: boolean;
      cinematic: boolean;
      binoculars: boolean;
      weather: WeatherType;
      lowHealth: boolean;
      underwater?: boolean;
      fireGlow?: number;
    }
  ): void {
    this.deadEyeEl.classList.toggle('active', opts.deadEye);
    this.eagleEyeEl.classList.toggle('active', opts.eagleEye);
    this.letterboxTop.classList.toggle('active', opts.cinematic);
    this.letterboxBottom.classList.toggle('active', opts.cinematic);
    this.binocularsEl.classList.toggle('active', opts.binoculars);
    this.underwaterEl.classList.toggle('active', Boolean(opts.underwater));

    this.damageFlash = Math.max(0, this.damageFlash - dt * 1.9);
    const pulse = opts.lowHealth ? 0.32 + Math.sin(performance.now() * 0.006) * 0.14 : 0;
    this.damageEl.style.opacity = String(Math.min(1, Math.max(this.damageFlash, pulse)));

    this.impactFlash = Math.max(0, this.impactFlash - dt * 3.4);
    this.impactEl.style.opacity = String(this.impactFlash);

    const fg = opts.fireGlow ?? 0;
    this.fireGlowEl.style.opacity = String(Math.max(0, Math.min(0.82, fg)));

    this.weatherTint.dataset.weather = opts.weather;
  }
}
