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
  private damageFlash = 0;

  constructor(container: HTMLElement) {
    this.root = container;
    this.deadEyeEl = this.createLayer('pfx-deadeye');
    this.eagleEyeEl = this.createLayer('pfx-eagleeye');
    this.damageEl = this.createLayer('pfx-damage');
    this.weatherTint = this.createLayer('pfx-weather');
    this.binocularsEl = this.createLayer('pfx-binoculars');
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

  update(
    dt: number,
    opts: {
      deadEye: boolean;
      eagleEye: boolean;
      cinematic: boolean;
      binoculars: boolean;
      weather: WeatherType;
      lowHealth: boolean;
    }
  ): void {
    this.deadEyeEl.classList.toggle('active', opts.deadEye);
    this.eagleEyeEl.classList.toggle('active', opts.eagleEye);
    this.letterboxTop.classList.toggle('active', opts.cinematic);
    this.letterboxBottom.classList.toggle('active', opts.cinematic);
    this.binocularsEl.classList.toggle('active', opts.binoculars);

    this.damageFlash = Math.max(0, this.damageFlash - dt * 1.9);
    const pulse = opts.lowHealth ? 0.32 + Math.sin(performance.now() * 0.006) * 0.14 : 0;
    this.damageEl.style.opacity = String(Math.min(1, Math.max(this.damageFlash, pulse)));

    this.weatherTint.dataset.weather = opts.weather;
  }
}
