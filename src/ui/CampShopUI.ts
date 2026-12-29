import type { InventoryState, MissionStage } from '../types';

export type QuestShopBundle = NonNullable<MissionStage['shopBundle']>;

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

  openCampfire(
    inventory: InventoryState,
    activeQuestShop?: { bundle: QuestShopBundle; onBuy: () => void }
  ): void {
    this.element.style.display = 'flex';
    const questBanner = activeQuestShop
      ? `
      <div style="margin-top:12px;background:rgba(143,36,32,0.28);border:2px solid var(--gold);border-radius:4px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <strong style="color:var(--gold)">🛒 Actieve Opdracht: ${activeQuestShop.bundle.title}</strong>
          <div style="font-size:0.8rem;color:var(--cream)">${activeQuestShop.bundle.subtitle} — $${activeQuestShop.bundle.cost}</div>
        </div>
        <button class="btn-rdr primary small" id="camp-quest-buy">Koop Basisuitrusting ($${activeQuestShop.bundle.cost})</button>
      </div>`
      : '';
    this.panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h2 style="font-family:var(--serif);color:var(--gold)">🔥 Kampvuur &amp; Opslaan</h2>
        <button class="btn-rdr small" id="camp-close">Sluiten [K / Esc]</button>
      </div>
      ${questBanner}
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
    if (activeQuestShop) {
      this.panel.querySelector('#camp-quest-buy')?.addEventListener('click', () => activeQuestShop.onBuy());
    }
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

  openQuestShop(
    bundle: QuestShopBundle,
    money: number,
    onPurchase: () => void,
    onClose: () => void
  ): void {
    this.element.style.display = 'flex';
    const charge = Math.min(money, bundle.cost);
    const creditNote =
      money < bundle.cost
        ? ` (te weinig contant — op krediet voor $${charge})`
        : '';
    const rows = bundle.items
      .map(
        (it) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:rgba(255,255,255,0.06);border:1px solid rgba(212,168,83,0.28);border-radius:4px">
          <div>
            <strong style="color:var(--cream);font-size:0.9rem">✓ ${it.name}</strong>
            <div style="font-size:0.76rem;color:var(--muted)">${it.desc}</div>
          </div>
          <span style="color:var(--gold);font-size:0.78rem">Inbegrepen</span>
        </div>`
      )
      .join('');

    this.panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
        <div>
          <h2 style="font-family:var(--serif);color:var(--gold)">🛒 ${bundle.title}</h2>
          <p style="color:var(--muted);font-size:0.84rem;margin-top:2px">${bundle.subtitle}</p>
        </div>
        <div style="text-align:right">
          <div style="font-size:0.75rem;color:var(--muted)">Jouw geld</div>
          <strong style="color:var(--gold);font-size:1.15rem">$${money}</strong>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;margin:16px 0">${rows}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid rgba(212,168,83,0.3)">
        <button class="btn-rdr small" id="quest-shop-close">Sluiten [Esc]</button>
        <button class="btn-rdr primary" id="quest-shop-buy" style="text-align:center">
          Koop Basisuitrusting ($${bundle.cost})${creditNote} &amp; Voltooi Opdracht [Enter]
        </button>
      </div>
    `;
    this.panel.querySelector('#quest-shop-buy')?.addEventListener('click', () => onPurchase());
    this.panel.querySelector('#quest-shop-close')?.addEventListener('click', () => onClose());
  }

  close(): void {
    this.element.style.display = 'none';
  }
}
