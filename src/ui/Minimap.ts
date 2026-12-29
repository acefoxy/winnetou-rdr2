import { REGIONS } from '../data/regions';
import type { CustomWaypoint, DynamicVehiclePos, RegionId } from '../types';
import { findLandmarkAt, findNearestLandmark } from '../world/MapProjection';

export interface MinimapRenderData {
  regionId: RegionId;
  playerX: number;
  playerZ: number;
  playerHeading: number;
  horseX: number;
  horseZ: number;
  companions: { x: number; z: number }[];
  enemies: { x: number; z: number; alive: boolean; tagged?: boolean; heading?: number }[];
  viewpoints?: { id: string; x: number; z: number; synced: boolean }[];
  stealthMode?: boolean;
  missionTarget?: { x: number; z: number };
  customWaypoint: CustomWaypoint | null;
  vehicles: DynamicVehiclePos[];
}

export class Minimap {
  public readonly element: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private locationEl: HTMLElement;

  constructor(onOpenWorldMap: () => void) {
    this.element = document.createElement('div');
    this.element.className = 'minimap-wrap';

    const circle = document.createElement('div');
    circle.className = 'minimap-circle';
    circle.title = 'Klik om de grote landkaart en atlas te openen [M]';
    circle.addEventListener('click', onOpenWorldMap);

    this.canvas = document.createElement('canvas');
    this.canvas.width = 240;
    this.canvas.height = 240;
    this.ctx = this.canvas.getContext('2d')!;
    circle.appendChild(this.canvas);

    this.locationEl = document.createElement('div');
    this.locationEl.className = 'minimap-location-pill';
    this.locationEl.addEventListener('click', onOpenWorldMap);

    this.element.append(circle, this.locationEl);
  }

  render(data: MinimapRenderData): void {
    const region = REGIONS[data.regionId];
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radarRange = 230; // meters visible from center to edge
    const scale = (w * 0.5) / radarRange;

    // Antique parchment background
    const bg =
      data.regionId === 'rockies'
        ? '#cad3d9'
        : data.regionId === 'sahara' || data.regionId === 'llano'
          ? '#e6cfa0'
          : '#d6c398';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const toPx = (wx: number, wz: number): [number, number] => [
      cx + (wx - data.playerX) * scale,
      cy + (wz - data.playerZ) * scale,
    ];

    // Subtle compass rings
    ctx.strokeStyle = 'rgba(74, 49, 30, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.25, 0, Math.PI * 2);
    ctx.stroke();

    // Rivers
    ctx.strokeStyle = '#4e8ca6';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const river of region.rivers) {
      ctx.lineWidth = Math.max(4, river.width * scale * 0.8);
      ctx.beginPath();
      river.points.forEach((p, idx) => {
        const [px, py] = toPx(p.x, p.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Roads
    ctx.strokeStyle = 'rgba(110, 80, 48, 0.7)';
    ctx.lineWidth = 3;
    for (const road of region.roads) {
      ctx.beginPath();
      road.forEach((p, idx) => {
        const [px, py] = toPx(p.x, p.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Railroad
    if (region.railPath) {
      ctx.strokeStyle = '#2d2420';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      region.railPath.forEach((p, idx) => {
        const [px, py] = toPx(p.x, p.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // GPS route line to mission target
    if (data.missionTarget) {
      const [tx, ty] = toPx(data.missionTarget.x, data.missionTarget.z);
      ctx.strokeStyle = 'rgba(218, 165, 32, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Custom player waypoint route (red)
    if (data.customWaypoint && data.customWaypoint.region === data.regionId) {
      const [wx, wy] = toPx(data.customWaypoint.x, data.customWaypoint.z);
      ctx.strokeStyle = '#c92a2a';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Clamp marker inside minimap ring
      const dx = wx - cx;
      const dy = wy - cy;
      const d = Math.hypot(dx, dy);
      const maxR = w * 0.44;
      const mx = d > maxR ? cx + (dx / d) * maxR : wx;
      const my = d > maxR ? cy + (dy / d) * maxR : wy;
      ctx.fillStyle = '#c92a2a';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Landmarks + legible names!
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    for (const lm of region.landmarks) {
      const [lx, ly] = toPx(lm.x, lm.z);
      const dist = Math.hypot(lx - cx, ly - cy);
      if (dist > w * 0.56) continue;
      ctx.fillStyle = '#3e291b';
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#24160c';
      ctx.fillText(lm.signboardText ?? lm.name, lx, ly - 8);
    }

    // Moving vehicles (train / Dogfish)
    for (const v of data.vehicles) {
      const [vx, vy] = toPx(v.x, v.z);
      if (Math.hypot(vx - cx, vy - cy) > w * 0.48) continue;
      ctx.font = '13px sans-serif';
      ctx.fillText(v.icon, vx, vy + 4);
    }

    // Horse
    const [hx, hy] = toPx(data.horseX, data.horseZ);
    if (Math.hypot(hx - cx, hy - cy) < w * 0.45) {
      ctx.fillStyle = '#2e2218';
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5ebd6';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Companions (blue-green dots)
    for (const c of data.companions) {
      const [px, py] = toPx(c.x, c.z);
      ctx.fillStyle = '#2b7fb8';
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Viewpoint eagle icons
    if (data.viewpoints) {
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      for (const vp of data.viewpoints) {
        const [vx, vy] = toPx(vp.x, vp.z);
        if (Math.hypot(vx - cx, vy - cy) > w * 0.48) continue;
        ctx.fillStyle = vp.synced ? '#f5c236' : '#8c6b3a';
        ctx.beginPath();
        ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1b1410';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillText('🦅', vx, vy + 3);
      }
    }

    // Enemies (crimson dots + AC vision cones in stealth mode!)
    for (const e of data.enemies) {
      if (!e.alive) continue;
      const [ex, ey] = toPx(e.x, e.z);
      if (data.stealthMode && e.heading !== undefined) {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(-e.heading + Math.PI * 0.5);
        ctx.fillStyle = 'rgba(204, 36, 36, 0.22)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 26, -0.45, 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = e.tagged ? '#ffae00' : '#cc2424';
      ctx.beginPath();
      ctx.arc(ex, ey, e.tagged ? 5.2 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      if (e.tagged) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // Mission objective marker (clamped to edge)
    if (data.missionTarget) {
      const [tx, ty] = toPx(data.missionTarget.x, data.missionTarget.z);
      const dx = tx - cx;
      const dy = ty - cy;
      const d = Math.hypot(dx, dy);
      const maxR = w * 0.43;
      const mx = d > maxR ? cx + (dx / d) * maxR : tx;
      const my = d > maxR ? cy + (dy / d) * maxR : ty;
      ctx.fillStyle = '#f5c236';
      ctx.strokeStyle = '#2b1d12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Player directional arrow (always centered!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-data.playerHeading + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1b1410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6.5, 7);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-6.5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // North indicator
    ctx.fillStyle = '#8f2420';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, 16);

    // Update live location pill below minimap
    const inside = findLandmarkAt(data.regionId, data.playerX, data.playerZ, 8);
    if (inside) {
      this.locationEl.innerHTML = `<strong>📍 ${inside.name}</strong><span>${region.name.split('&')[0].trim()} · [M] Kaart</span>`;
    } else {
      const near = findNearestLandmark(data.regionId, data.playerX, data.playerZ);
      const distStr = near ? ` · ${Math.round(near.distance)}m v. ${near.landmark.signboardText ?? near.landmark.name}` : '';
      this.locationEl.innerHTML = `<strong>${region.name.split('&')[0].trim()}</strong><span>Wildernis${distStr} · [M] Kaart</span>`;
    }
  }
}
