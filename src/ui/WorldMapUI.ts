import { REGION_ORDER, REGIONS } from '../data/regions';
import { getViewpointsForRegion } from '../data/viewpoints';
import type { CustomWaypoint, DynamicVehiclePos, LandmarkDef, RegionId } from '../types';
import { canFastTravelTo, mapUVToWorld, worldToMapUV } from '../world/MapProjection';

export interface WorldMapCallbacks {
  onClose: () => void;
  onFastTravel: (landmark: LandmarkDef) => void;
  onTravelRegion: (regionId: RegionId) => void;
  onSetWaypoint: (wp: CustomWaypoint | null) => void;
}

export interface WorldMapState {
  currentRegion: RegionId;
  playerX: number;
  playerZ: number;
  playerHeading: number;
  horseX: number;
  horseZ: number;
  missionTarget?: { region: RegionId; x: number; z: number; label: string };
  customWaypoint: CustomWaypoint | null;
  discoveredLandmarks: Set<string>;
  syncedViewpoints?: Set<string>;
  vehicles: DynamicVehiclePos[];
}

export class WorldMapUI {
  public readonly element: HTMLElement;
  private tab: 'region' | 'atlas' = 'region';
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sidebar: HTMLElement;
  private selectedLandmark: LandmarkDef | null = null;
  private callbacks: WorldMapCallbacks;
  private lastState: WorldMapState | null = null;

  constructor(callbacks: WorldMapCallbacks) {
    this.callbacks = callbacks;
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';

    const panel = document.createElement('div');
    panel.className = 'parchment-panel';

    const header = document.createElement('div');
    header.className = 'panel-header';
    header.innerHTML = `<h2>🗺️ Landkaart &amp; Grote Atlas</h2>`;

    const tabs = document.createElement('div');
    tabs.className = 'panel-tabs';
    const btnRegion = document.createElement('button');
    btnRegion.className = 'tab-btn active';
    btnRegion.textContent = 'Regiokaart (Detail)';
    const btnAtlas = document.createElement('button');
    btnAtlas.className = 'tab-btn';
    btnAtlas.textContent = 'Grote Atlas (6 Regio\'s)';
    const btnClose = document.createElement('button');
    btnClose.className = 'btn-rdr small';
    btnClose.textContent = 'Sluiten [M / Esc]';
    btnClose.addEventListener('click', () => this.callbacks.onClose());

    btnRegion.addEventListener('click', () => {
      this.tab = 'region';
      btnRegion.classList.add('active');
      btnAtlas.classList.remove('active');
      if (this.lastState) this.render(this.lastState);
    });
    btnAtlas.addEventListener('click', () => {
      this.tab = 'atlas';
      btnAtlas.classList.add('active');
      btnRegion.classList.remove('active');
      if (this.lastState) this.render(this.lastState);
    });

    tabs.append(btnRegion, btnAtlas, btnClose);
    header.appendChild(tabs);

    const body = document.createElement('div');
    body.className = 'map-body';

    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'map-canvas-wrap';
    this.canvas = document.createElement('canvas');
    this.canvas.width = 760;
    this.canvas.height = 560;
    this.ctx = this.canvas.getContext('2d')!;
    this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
    canvasWrap.appendChild(this.canvas);

    this.sidebar = document.createElement('div');
    this.sidebar.className = 'map-sidebar';

    body.append(canvasWrap, this.sidebar);
    panel.append(header, body);
    this.element.appendChild(panel);
  }

  open(state: WorldMapState): void {
    this.element.style.display = 'flex';
    this.render(state);
  }

  close(): void {
    this.element.style.display = 'none';
  }

  render(state: WorldMapState): void {
    this.lastState = state;
    if (this.tab === 'region') {
      this.drawRegionMap(state);
      this.renderRegionSidebar(state);
    } else {
      this.drawAtlasMap(state);
      this.renderAtlasSidebar(state);
    }
  }

  private drawRegionMap(state: WorldMapState): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const region = REGIONS[state.currentRegion];

    // Antique parchment base
    const grad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.72);
    grad.addColorStop(0, state.currentRegion === 'rockies' ? '#d8e0e4' : '#ead8b0');
    grad.addColorStop(1, state.currentRegion === 'rockies' ? '#aebac2' : '#c8ae7b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(74, 49, 30, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo((w / 8) * i, 0);
      ctx.lineTo((w / 8) * i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (h / 8) * i);
      ctx.lineTo(w, (h / 8) * i);
      ctx.stroke();
    }

    const pad = 42;
    const toPx = (wx: number, wz: number): [number, number] => {
      const uv = worldToMapUV(state.currentRegion, wx, wz);
      return [pad + uv.u * (w - pad * 2), pad + uv.v * (h - pad * 2)];
    };

    // Rivers
    ctx.strokeStyle = '#3f7f9e';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const river of region.rivers) {
      ctx.lineWidth = Math.max(8, river.width * 0.45);
      ctx.beginPath();
      river.points.forEach((p, i) => {
        const [px, py] = toPx(p.x, p.z);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Roads
    ctx.strokeStyle = '#755436';
    ctx.lineWidth = 4;
    for (const road of region.roads) {
      ctx.beginPath();
      road.forEach((p, i) => {
        const [px, py] = toPx(p.x, p.z);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Railroad
    if (region.railPath) {
      ctx.strokeStyle = '#241c18';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      region.railPath.forEach((p, i) => {
        const [px, py] = toPx(p.x, p.z);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Custom waypoint
    if (state.customWaypoint && state.customWaypoint.region === state.currentRegion) {
      const [wx, wy] = toPx(state.customWaypoint.x, state.customWaypoint.z);
      const [px, py] = toPx(state.playerX, state.playerZ);
      ctx.strokeStyle = '#b92b27';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#b92b27';
      ctx.beginPath();
      ctx.arc(wx, wy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MARKERING', wx, wy - 11);
    }

    // Landmarks with VERY CLEAR names & icons
    for (const lm of region.landmarks) {
      const [lx, ly] = toPx(lm.x, lm.z);
      const discovered = Boolean(lm.discoveredByDefault) || state.discoveredLandmarks.has(lm.id);

      // Highlight badge
      ctx.fillStyle = lm.id === 'st_louis' ? '#8f2420' : discovered ? '#3e291b' : 'rgba(62,41,27,0.65)';
      ctx.beginPath();
      ctx.arc(lx, ly, lm.id === 'st_louis' ? 12 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5ebd6';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lm.icon, lx, ly + 1);

      // Banner label pill
      const label = lm.name.toUpperCase();
      ctx.font = lm.id === 'st_louis' ? 'bold 13px Georgia, serif' : 'bold 11px Georgia, serif';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(245, 232, 200, 0.92)';
      ctx.strokeStyle = '#4a311e';
      ctx.lineWidth = 1;
      ctx.fillRect(lx - tw / 2, ly - 32, tw, 18);
      ctx.strokeRect(lx - tw / 2, ly - 32, tw, 18);
      ctx.fillStyle = lm.id === 'st_louis' ? '#8f2420' : '#26170d';
      ctx.fillText(label, lx, ly - 23);
    }

    // Viewpoints (🦅 icons — gold synced, bronze unsynced)
    for (const vp of getViewpointsForRegion(state.currentRegion)) {
      const [vx, vy] = toPx(vp.x, vp.z);
      const synced = state.syncedViewpoints?.has(vp.id) ?? false;
      ctx.fillStyle = synced ? '#f5c236' : '#8c6b3a';
      ctx.beginPath();
      ctx.arc(vx, vy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#24160c';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦅', vx, vy + 1);
    }

    // Moving vehicles
    for (const v of state.vehicles) {
      const [vx, vy] = toPx(v.x, v.z);
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(v.icon, vx, vy);
    }

    // Mission target
    if (state.missionTarget && state.missionTarget.region === state.currentRegion) {
      const [mx, my] = toPx(state.missionTarget.x, state.missionTarget.z);
      ctx.fillStyle = 'rgba(242, 193, 78, 0.35)';
      ctx.beginPath();
      ctx.arc(mx, my, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.strokeStyle = '#2b1d12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Player "JIJ BENT HIER" marker
    const [px, py] = toPx(state.playerX, state.playerZ);
    ctx.strokeStyle = '#b92b27';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-state.playerHeading + Math.PI);
    ctx.fillStyle = '#b92b27';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#8f2420';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('JIJ BENT HIER', px, py + 24);

    // Map Title Header
    ctx.fillStyle = 'rgba(43, 29, 18, 0.9)';
    ctx.fillRect(16, 14, 310, 46);
    ctx.fillStyle = '#f5ebd6';
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(region.name.toUpperCase(), 28, 32);
    ctx.fillStyle = '#d4a853';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillText('Klik op de kaart om een rode route-markering te plaatsen', 28, 49);

    // Compass rose
    ctx.fillStyle = '#3e291b';
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('N', w - 42, 34);
    ctx.font = '24px serif';
    ctx.fillText('✦', w - 42, 56);
  }

  private drawAtlasMap(state: WorldMapState): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Antique Ocean
    const ocean = ctx.createLinearGradient(0, 0, w, h);
    ocean.addColorStop(0, '#9db9bf');
    ocean.addColorStop(1, '#799aa3');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Stylized North America landmass
    ctx.fillStyle = '#dfd0a8';
    ctx.strokeStyle = '#5c4128';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, h * 0.16);
    ctx.lineTo(w * 0.44, h * 0.14);
    ctx.lineTo(w * 0.48, h * 0.34);
    ctx.lineTo(w * 0.36, h * 0.56);
    ctx.lineTo(w * 0.34, h * 0.78);
    ctx.lineTo(w * 0.22, h * 0.76);
    ctx.lineTo(w * 0.12, h * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stylized North Africa / Tunis / Sahara landmass
    ctx.beginPath();
    ctx.moveTo(w * 0.68, h * 0.32);
    ctx.lineTo(w * 0.96, h * 0.32);
    ctx.lineTo(w * 0.96, h * 0.76);
    ctx.lineTo(w * 0.66, h * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sea voyage dashed line from New Orleans to Tunis (Book 11!)
    ctx.strokeStyle = 'rgba(143, 36, 32, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.66);
    ctx.quadraticCurveTo(w * 0.54, h * 0.52, w * 0.8, h * 0.46);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#5c1e18';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Oversteek naar Tunis (Boek 11)', w * 0.54, h * 0.5);

    // Region nodes
    for (const rid of REGION_ORDER) {
      const reg = REGIONS[rid];
      const rx = (reg.atlasCoords.x / 100) * w;
      const ry = (reg.atlasCoords.y / 100) * h;
      const isCurrent = rid === state.currentRegion;

      if (isCurrent) {
        ctx.fillStyle = 'rgba(185, 43, 39, 0.28)';
        ctx.beginPath();
        ctx.arc(rx, ry, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isCurrent ? '#b92b27' : '#3e291b';
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5ebd6';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#24160c';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(reg.name.split('&')[0].trim(), rx, ry - 18);
      if (isCurrent) {
        ctx.fillStyle = '#8f2420';
        ctx.font = 'bold 10px Georgia, serif';
        ctx.fillText('● HUIDIGE REGIO', rx, ry + 22);
      }
    }

    ctx.fillStyle = '#24160c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('GROTE ATLAS VAN KARL MAY (12 BOEKEN)', 24, 34);
  }

  private renderRegionSidebar(state: WorldMapState): void {
    const region = REGIONS[state.currentRegion];
    this.sidebar.innerHTML = '';

    const title = document.createElement('div');
    title.innerHTML = `<h3 style="font-family:var(--serif);color:#5c1e18">Plaatsen in deze regio</h3>
      <small style="color:#5c4028">${region.description}</small>`;
    this.sidebar.appendChild(title);

    if (state.customWaypoint) {
      const clearBtn = document.createElement('button');
      clearBtn.className = 'btn-rdr small';
      clearBtn.textContent = 'Rode Markering Wissen';
      clearBtn.addEventListener('click', () => {
        this.callbacks.onSetWaypoint(null);
      });
      this.sidebar.appendChild(clearBtn);
    }

    for (const lm of region.landmarks) {
      const item = document.createElement('div');
      item.className = `landmark-item ${this.selectedLandmark?.id === lm.id ? 'selected' : ''}`;
      const canTravel = canFastTravelTo(lm, state.discoveredLandmarks);
      item.innerHTML = `<strong>${lm.icon} ${lm.name}</strong>
        <small>${lm.subtitle}</small>
        <div style="margin-top:6px;display:flex;gap:6px;">
          ${canTravel ? `<button class="btn-rdr small ft-btn" style="padding:3px 8px;font-size:0.72rem">Snelreizen</button>` : `<small style="color:#7a5b3e">Nog te ontdekken</small>`}
        </div>`;

      item.addEventListener('click', () => {
        this.selectedLandmark = lm;
        this.callbacks.onSetWaypoint({ region: lm.region, x: lm.x, z: lm.z, label: lm.name });
        this.renderRegionSidebar(state);
      });

      const ftBtn = item.querySelector('.ft-btn');
      if (ftBtn) {
        ftBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onFastTravel(lm);
        });
      }
      this.sidebar.appendChild(item);
    }
  }

  private renderAtlasSidebar(state: WorldMapState): void {
    this.sidebar.innerHTML = `<h3 style="font-family:var(--serif);color:#5c1e18">Alle 6 Wereldregio's</h3>
      <small style="color:#5c4028">Reis direct naar elk continent van de 12 Karl May-boeken.</small>`;

    for (const rid of REGION_ORDER) {
      const reg = REGIONS[rid];
      const item = document.createElement('div');
      item.className = `landmark-item ${rid === state.currentRegion ? 'selected' : ''}`;
      item.innerHTML = `<strong>${reg.name}</strong>
        <small>Boeken: ${reg.booksFeatured.join(', ')} — ${reg.landmarks.length} plaatsen</small>
        <div style="margin-top:6px;">
          ${rid === state.currentRegion
            ? `<small style="color:#8f2420;font-weight:bold">Je bent hier</small>`
            : `<button class="btn-rdr small go-reg" style="padding:4px 10px;font-size:0.74rem">Reis hierheen</button>`}
        </div>`;
      const goBtn = item.querySelector('.go-reg');
      if (goBtn) {
        goBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onTravelRegion(rid);
        });
      }
      this.sidebar.appendChild(item);
    }
  }

  private handleCanvasClick(e: MouseEvent): void {
    if (!this.lastState) return;
    const rect = this.canvas.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width;
    const v = (e.clientY - rect.top) / rect.height;

    if (this.tab === 'region') {
      const pad = 42;
      const px = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      const py = (e.clientY - rect.top) * (this.canvas.height / rect.height);
      const clampedU = Math.max(0, Math.min(1, (px - pad) / (this.canvas.width - pad * 2)));
      const clampedV = Math.max(0, Math.min(1, (py - pad) / (this.canvas.height - pad * 2)));
      const world = mapUVToWorld(this.lastState.currentRegion, clampedU, clampedV);
      this.callbacks.onSetWaypoint({
        region: this.lastState.currentRegion,
        x: world.x,
        z: world.z,
      });
    } else {
      // Check click on atlas region node
      const px = u * 100;
      const py = v * 100;
      for (const rid of REGION_ORDER) {
        const reg = REGIONS[rid];
        if (Math.hypot(px - reg.atlasCoords.x, py - reg.atlasCoords.y) < 7) {
          this.callbacks.onTravelRegion(rid);
          return;
        }
      }
    }
  }
}
