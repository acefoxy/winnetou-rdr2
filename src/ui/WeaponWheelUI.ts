import { WEAPON_ORDER, WEAPONS } from '../data/weapons';
import type { InventoryState, WeaponId } from '../types';

export class WeaponWheelUI {
  public readonly element: HTMLElement;
  private ring: HTMLElement;
  private centerInfo: HTMLElement;
  private onSelect: (id: WeaponId) => void;
  private onClose: () => void;

  constructor(onSelect: (id: WeaponId) => void, onClose: () => void) {
    this.onSelect = onSelect;
    this.onClose = onClose;
    this.element = document.createElement('div');
    this.element.className = 'wheel-overlay';
    this.element.style.display = 'none';
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.onClose();
    });

    this.ring = document.createElement('div');
    this.ring.className = 'wheel-ring';
    this.centerInfo = document.createElement('div');
    this.centerInfo.className = 'wheel-center';
    this.ring.appendChild(this.centerInfo);
    this.element.appendChild(this.ring);
  }

  open(equipped: WeaponId, inventory: InventoryState): void {
    this.element.style.display = 'flex';
    this.ring.querySelectorAll('.wheel-slot').forEach((n) => n.remove());

    const radius = 162;
    WEAPON_ORDER.forEach((id) => {
      const def = WEAPONS[id];
      const unlocked = inventory.unlockedWeapons.includes(id);
      const rad = ((def.wheelAngle - 90) * Math.PI) / 180;
      const x = 220 + Math.cos(rad) * radius;
      const y = 220 + Math.sin(rad) * radius;

      const slot = document.createElement('button');
      slot.className = `wheel-slot ${id === equipped ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
      slot.style.left = `${x}px`;
      slot.style.top = `${y}px`;
      slot.innerHTML = `<div style="font-size:1.3rem">${def.icon}</div><div>${def.shortName}</div>`;
      slot.addEventListener('mouseenter', () => {
        this.centerInfo.innerHTML = `<strong>${def.name}</strong><small style="color:var(--muted)">${unlocked ? def.description.slice(0, 75) + '...' : (def.unlockHint ?? 'Ontgrendel verderop in het verhaal')}</small>`;
      });
      slot.addEventListener('click', () => {
        if (!unlocked) return;
        this.onSelect(id);
        this.onClose();
      });
      this.ring.appendChild(slot);
    });

    const cur = WEAPONS[equipped];
    this.centerInfo.innerHTML = `<strong>${cur.name}</strong><small style="color:var(--muted)">Kies een wapen</small>`;
  }

  close(): void {
    this.element.style.display = 'none';
  }
}
