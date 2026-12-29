import { gameLogger } from '../engine/GameLogger';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export class DebugLogOverlay {
  public readonly element: HTMLElement;
  private metricsEl: HTMLElement;
  private listEl: HTMLElement;
  private openState = false;
  private lastMetricsHtml = '';
  private lastListHtml = '';

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'diag-overlay';
    this.element.style.display = 'none';

    const header = document.createElement('div');
    header.className = 'diag-header';
    header.innerHTML = `
      <span class="diag-title">📋 Diagnostische Log [F9]</span>
      <div class="diag-actions">
        <button class="diag-btn" id="diag-download" title="Download volledig .log bestand">Download .log</button>
        <button class="diag-btn" id="diag-copy" title="Kopieer log naar klembord">Kopieer</button>
        <button class="diag-btn" id="diag-clear" title="Wis buffer">Wissen</button>
        <button class="diag-btn" id="diag-close" title="Sluit overlay">Sluiten</button>
      </div>
    `;

    this.metricsEl = document.createElement('div');
    this.metricsEl.className = 'diag-metrics';

    this.listEl = document.createElement('div');
    this.listEl.className = 'diag-log-list';

    this.element.append(header, this.metricsEl, this.listEl);

    header.querySelector('#diag-download')?.addEventListener('click', () => {
      gameLogger.downloadLog();
    });
    header.querySelector('#diag-copy')?.addEventListener('click', () => {
      const text = gameLogger.formatAsText();
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
    });
    header.querySelector('#diag-clear')?.addEventListener('click', () => {
      gameLogger.clear();
      this.refresh();
    });
    header.querySelector('#diag-close')?.addEventListener('click', () => {
      this.close();
    });
  }

  isOpen(): boolean {
    return this.openState;
  }

  open(): void {
    this.openState = true;
    this.element.style.display = 'flex';
    this.refresh();
  }

  close(): void {
    this.openState = false;
    this.element.style.display = 'none';
  }

  toggle(): boolean {
    if (this.openState) this.close();
    else this.open();
    return this.openState;
  }

  refresh(): void {
    if (!this.openState) return;
    const snap = gameLogger.getPerfSnapshot();
    const metricsHtml = snap
      ? `
        <div><strong>FPS:</strong> ${snap.fps}</div>
        <div><strong>Frame:</strong> ${snap.lastFrameMs.toFixed(1)} ms (max ${snap.maxFrameMs.toFixed(1)} ms)</div>
        <div><strong>Traagste:</strong> ${escapeHtml(snap.slowestPhase)}</div>
        <div><strong>Draw:</strong> ${snap.calls} calls · ${snap.triangles.toLocaleString()} tris</div>
        <div><strong>GPU:</strong> ${snap.geometries} geo · ${snap.textures} tex · ${snap.programs} prog</div>
        <div><strong>Heap:</strong> ${snap.heapMB !== null ? `${snap.heapMB} MB` : 'n.v.t.'}</div>
        <div><strong>Pos:</strong> ${escapeHtml(snap.pos)}</div>
        <div><strong>Mode:</strong> ${escapeHtml(snap.mode)}</div>
        <div class="diag-wide"><strong>Missie:</strong> ${escapeHtml(snap.mission)} · ${escapeHtml(snap.stage)}</div>
        <div class="diag-wide"><strong>Entities:</strong> NPC ${snap.townNPCsVisible}/${snap.townNPCsTotal} · Wild ${snap.wildlife} · Vijand ${snap.enemies} · Metgezel ${snap.companions}</div>
      `
      : `<div class="diag-wide">Wachten op eerste frame-meting...</div>`;

    if (metricsHtml !== this.lastMetricsHtml) {
      this.lastMetricsHtml = metricsHtml;
      this.metricsEl.innerHTML = metricsHtml;
    }

    const recent = gameLogger.getRecent(50);
    const listHtml = recent
      .map((e) => {
        const line = gameLogger.formatEntry(e);
        return `<div class="diag-row diag-lvl-${e.level}">${escapeHtml(line)}</div>`;
      })
      .join('');

    if (listHtml !== this.lastListHtml) {
      const wasAtBottom =
        this.listEl.scrollHeight - this.listEl.scrollTop - this.listEl.clientHeight < 28;
      this.lastListHtml = listHtml;
      this.listEl.innerHTML = listHtml || '<div class="diag-row diag-lvl-DEBUG">Nog geen logregels.</div>';
      if (wasAtBottom) {
        this.listEl.scrollTop = this.listEl.scrollHeight;
      }
    }
  }
}
