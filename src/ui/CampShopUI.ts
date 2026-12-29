import type { InventoryState } from '../types';

export interface CampCallbacks {
  onClose: () => void;
  onCook: () => void;
  onEat: () => void;
  onCoffee: () => void;
  onCleanWeapons: () => void;
  onRest: () => void;
  onSaveSlot: (slotId: number) => void;
  onBuyAmmo: () => void;
  onBuyTonic: () => void;
  onSellPelts: () => void;
}

export class CampShopUI {
  public readonly element: HTMLElement;
  private panel: HTMLElement;
  private callbacks: CampCallbacks;

  constructor(callbacks: CampCallbacks) {
    this.callbacks = callbacks;
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';
    this.panel = document.createElement('div');
    this.panel.className = 'dark-panel';
    this.element.appendChild(this.panel);
  }

  openCampfire(inventory: InventoryState): void {
    this.element.style.display = 'flex';
    this.panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h2 style="font-family:var(--serif);color:var(--gold)">🔥 Kampvuur &amp; Opslaan</h2>
        <button class="btn-rdr small" id="camp-close">Sluiten [K / Esc]</button>
      </div>
      <p style="color:var(--muted);margin-top:6px;font-size:0.88rem">
        Rauw vlees: ${inventory.provisions.rawMeat} · Gebraden vlees: ${inventory.provisions.cookedMeat} · Koffie: ${inventory.provisions.coffee} · Geld: $${inventory.money}
      </p>
      <div class="camp-grid">
        <div class="camp-item"><strong>🥩 Vlees braden</strong><small>Verandert rauw vlees in voedzaam gebraden vlees.</small><button class="btn-rdr small" id="camp-cook">Braden</button></div>
        <div class="camp-item"><strong>🍖 Gebraden vlees eten</strong><small>Herstelt Leven &amp; Stamina kern.</small><button class="btn-rdr small" id="camp-eat">Eten</button></div>
        <div class="camp-item"><strong>☕ Koffie zetten</strong><small>Herstelt Scherpschutterblik-kern.</small><button class="btn-rdr small" id="camp-coffee">Drinken</button></div>
        <div class="camp-item"><strong>🧼 Wapens reinigen</strong><small>Poets Berendoder, Henrystutzen &amp; Zilverbuks naar 100%.</small><button class="btn-rdr small" id="camp-clean">Reinigen</button></div>
        <div class="camp-item"><strong>🌙 Rusten (+8 uur)</strong><small>Alle kernen van jou en Hatatitla vol.</small><button class="btn-rdr small" id="camp-rest">Rusten</button></div>
        <div class="camp-item"><strong>🛒 Handelspost</strong><small>Koop munitie/tonics of verkoop huiden.</small>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn-rdr small" id="shop-ammo">Munitie ($25)</button>
            <button class="btn-rdr small" id="shop-tonic">Tonic ($20)</button>
            <button class="btn-rdr small" id="shop-sell">Verkoop huiden</button>
          </div>
        </div>
      </div>
      <div style="margin-top:16px;display:flex;gap:8px;align-items:center">
        <span style="font-size:0.86rem;color:var(--gold)">Opslaan:</span>
        <button class="btn-rdr small" id="save-1">Slot 1</button>
        <button class="btn-rdr small" id="save-2">Slot 2</button>
        <button class="btn-rdr small" id="save-3">Slot 3</button>
      </div>
    `;

    this.panel.querySelector('#camp-close')?.addEventListener('click', () => this.callbacks.onClose());
    this.panel.querySelector('#camp-cook')?.addEventListener('click', () => this.callbacks.onCook());
    this.panel.querySelector('#camp-eat')?.addEventListener('click', () => this.callbacks.onEat());
    this.panel.querySelector('#camp-coffee')?.addEventListener('click', () => this.callbacks.onCoffee());
    this.panel.querySelector('#camp-clean')?.addEventListener('click', () => this.callbacks.onCleanWeapons());
    this.panel.querySelector('#camp-rest')?.addEventListener('click', () => this.callbacks.onRest());
    this.panel.querySelector('#shop-ammo')?.addEventListener('click', () => this.callbacks.onBuyAmmo());
    this.panel.querySelector('#shop-tonic')?.addEventListener('click', () => this.callbacks.onBuyTonic());
    this.panel.querySelector('#shop-sell')?.addEventListener('click', () => this.callbacks.onSellPelts());
    this.panel.querySelector('#save-1')?.addEventListener('click', () => this.callbacks.onSaveSlot(1));
    this.panel.querySelector('#save-2')?.addEventListener('click', () => this.callbacks.onSaveSlot(2));
    this.panel.querySelector('#save-3')?.addEventListener('click', () => this.callbacks.onSaveSlot(3));
  }

  close(): void {
    this.element.style.display = 'none';
  }
}
