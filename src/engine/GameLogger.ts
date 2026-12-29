export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

export type LogCategory =
  | 'BOOT'
  | 'ASSET'
  | 'MISSION'
  | 'STAGE'
  | 'MODE'
  | 'INPUT'
  | 'PERF'
  | 'RENDER'
  | 'SCENE'
  | 'DIALOGUE'
  | 'ERROR'
  | 'HEARTBEAT';

export interface LogEntry {
  seq: number;
  ts: string;
  tMs: number;
  level: LogLevel;
  cat: LogCategory;
  msg: string;
  data?: Record<string, unknown>;
}

export interface PerfSnapshot {
  fps: number;
  lastFrameMs: number;
  maxFrameMs: number;
  slowestPhase: string;
  phases: Record<string, number>;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number;
  heapMB: number | null;
  pos: string;
  mode: string;
  mission: string;
  stage: string;
  townNPCsVisible: number;
  townNPCsTotal: number;
  wildlife: number;
  enemies: number;
  companions: number;
}

const STORAGE_KEY = 'winnetou_rdr2_diag_log';
const DISK_ENDPOINT = '/__diag_log';
const MAX_PERSIST_ENTRIES = 200;
const MAX_DISK_QUEUE = 500;
const PERSIST_DEBOUNCE_MS = 2000;
const DISK_FLUSH_INTERVAL_MS = 1500;

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function formatTimeStamp(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

function safeJson(data: Record<string, unknown> | undefined): string {
  if (!data) return '';
  try {
    return JSON.stringify(data);
  } catch {
    return '[unserializable]';
  }
}

function hasBrowserWindow(): boolean {
  return typeof window !== 'undefined';
}

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export class GameLogger {
  private readonly maxEntries: number;
  private entries: LogEntry[] = [];
  private seq = 0;
  private readonly startTime = nowMs();
  private lastLoggedByKey = new Map<string, number>();
  private subscribers = new Set<(entry: LogEntry) => void>();
  private perfSnapshot: PerfSnapshot | null = null;

  private persistTimer: ReturnType<typeof setTimeout> | null = null;
  private diskQueue: LogEntry[] = [];
  private diskFlushTimer: ReturnType<typeof setTimeout> | null = null;
  private diskSinkDisabled = false;
  private diskFlushing = false;
  private hooksInstalled = false;
  private canvasHooked: HTMLCanvasElement | null = null;

  constructor(maxEntries = 1000) {
    this.maxEntries = Math.max(1, maxEntries);
  }

  log(level: LogLevel, cat: LogCategory, msg: string, data?: Record<string, unknown>): LogEntry {
    const entry: LogEntry = {
      seq: ++this.seq,
      ts: formatTimeStamp(new Date()),
      tMs: Math.round((nowMs() - this.startTime) * 10) / 10,
      level,
      cat,
      msg,
      ...(data ? { data } : {}),
    };

    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries.splice(0, this.entries.length - this.maxEntries);
    }

    // Console output (single concise line; skip DEBUG console spam)
    if (level !== 'DEBUG' && typeof console !== 'undefined') {
      const prefix = `[${entry.ts}] [${entry.level}] [${entry.cat}] ${entry.msg}`;
      if (level === 'ERROR') {
        if (data) console.error(prefix, data);
        else console.error(prefix);
      } else if (level === 'WARN') {
        if (data) console.warn(prefix, data);
        else console.warn(prefix);
      } else {
        if (data) console.log(prefix, data);
        else console.log(prefix);
      }
    }

    // Persistence & dev-server disk sink
    if (hasLocalStorage()) {
      if (level === 'ERROR') {
        this.flushLocalStorage();
      } else {
        this.scheduleLocalStorageFlush();
      }
    }

    this.enqueueDiskSink(entry, level === 'ERROR');

    for (const fn of this.subscribers) {
      try {
        fn(entry);
      } catch {
        // Never break logging from subscriber error
      }
    }

    return entry;
  }

  debug(cat: LogCategory, msg: string, data?: Record<string, unknown>): LogEntry {
    return this.log('DEBUG', cat, msg, data);
  }

  info(cat: LogCategory, msg: string, data?: Record<string, unknown>): LogEntry {
    return this.log('INFO', cat, msg, data);
  }

  warn(cat: LogCategory, msg: string, data?: Record<string, unknown>): LogEntry {
    return this.log('WARN', cat, msg, data);
  }

  error(cat: LogCategory, msg: string, data?: Record<string, unknown>): LogEntry {
    return this.log('ERROR', cat, msg, data);
  }

  logThrottled(
    key: string,
    minIntervalMs: number,
    level: LogLevel,
    cat: LogCategory,
    msg: string,
    data?: Record<string, unknown>
  ): LogEntry | null {
    const t = nowMs();
    const prev = this.lastLoggedByKey.get(key);
    if (prev !== undefined && t - prev < minIntervalMs) {
      return null;
    }
    this.lastLoggedByKey.set(key, t);
    return this.log(level, cat, msg, data);
  }

  time<T>(
    cat: LogCategory,
    label: string,
    fn: () => T,
    data?: Record<string, unknown>
  ): T {
    const t0 = nowMs();
    try {
      const result = fn();
      const ms = Math.round((nowMs() - t0) * 100) / 100;
      this.log(ms > 100 ? 'WARN' : 'INFO', cat, label, { ...(data ?? {}), ms });
      return result;
    } catch (err) {
      const ms = Math.round((nowMs() - t0) * 100) / 100;
      this.error('ERROR', `${label} failed`, {
        ...(data ?? {}),
        ms,
        error: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  async timeAsync<T>(
    cat: LogCategory,
    label: string,
    fn: () => Promise<T>,
    data?: Record<string, unknown>
  ): Promise<T> {
    const t0 = nowMs();
    try {
      const result = await fn();
      const ms = Math.round((nowMs() - t0) * 100) / 100;
      this.log(ms > 100 ? 'WARN' : 'INFO', cat, label, { ...(data ?? {}), ms });
      return result;
    } catch (err) {
      const ms = Math.round((nowMs() - t0) * 100) / 100;
      this.error('ERROR', `${label} failed`, {
        ...(data ?? {}),
        ms,
        error: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  updatePerfSnapshot(snap: PerfSnapshot): void {
    this.perfSnapshot = snap;
  }

  getPerfSnapshot(): PerfSnapshot | null {
    return this.perfSnapshot;
  }

  getEntries(): LogEntry[] {
    return this.entries.slice();
  }

  getRecent(n: number): LogEntry[] {
    if (n <= 0) return [];
    return this.entries.slice(-n);
  }

  formatEntry(e: LogEntry): string {
    const tail = e.data ? ` ${safeJson(e.data)}` : '';
    return `[${e.ts}] [${e.level}] [${e.cat}] ${e.msg}${tail}`;
  }

  formatAsText(): string {
    return this.entries.map((e) => this.formatEntry(e)).join('\n');
  }

  downloadLog(): void {
    if (!hasBrowserWindow() || typeof document === 'undefined' || typeof Blob === 'undefined') {
      return;
    }
    const text = this.formatAsText();
    const d = new Date();
    const pad = (v: number) => String(v).padStart(2, '0');
    const filename = `winnetou-debug-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.log`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  clear(): void {
    this.entries = [];
    this.diskQueue = [];
    this.lastLoggedByKey.clear();
    if (hasLocalStorage()) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }

  subscribe(fn: (entry: LogEntry) => void): () => void {
    this.subscribers.add(fn);
    return () => {
      this.subscribers.delete(fn);
    };
  }

  installGlobalHooks(canvas?: HTMLCanvasElement): void {
    if (!hasBrowserWindow()) return;

    if (!this.hooksInstalled) {
      this.hooksInstalled = true;

      window.addEventListener('error', (ev) => {
        this.error('ERROR', ev.message || 'Uncaught window error', {
          filename: ev.filename,
          lineno: ev.lineno,
          colno: ev.colno,
          stack: ev.error instanceof Error ? ev.error.stack : undefined,
        });
      });

      window.addEventListener('unhandledrejection', (ev) => {
        const reason = ev.reason;
        this.error('ERROR', 'Unhandled promise rejection', {
          reason: reason instanceof Error ? reason.message : String(reason),
          stack: reason instanceof Error ? reason.stack : undefined,
        });
      });

      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          this.info('MODE', 'Visibility changed', { state: document.visibilityState });
          if (document.visibilityState === 'hidden') {
            this.flushDiskSink(true);
          }
        });
      }

      window.addEventListener('pagehide', () => this.flushDiskSink(true));
      window.addEventListener('beforeunload', () => this.flushDiskSink(true));

      const w = window as unknown as Record<string, unknown>;
      w.__WINNETOU_LOG__ = {
        entries: () => this.getEntries(),
        text: () => this.formatAsText(),
        download: () => this.downloadLog(),
        clear: () => this.clear(),
        perf: () => this.getPerfSnapshot(),
      };
    }

    if (canvas && canvas !== this.canvasHooked) {
      this.canvasHooked = canvas;
      canvas.addEventListener('webglcontextlost', (ev) => {
        this.error('RENDER', 'WebGL context lost', { cancelable: ev.cancelable });
      });
      canvas.addEventListener('webglcontextrestored', () => {
        this.warn('RENDER', 'WebGL context restored');
      });
    }
  }

  private scheduleLocalStorageFlush(): void {
    if (this.persistTimer !== null) return;
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      this.flushLocalStorage();
    }, PERSIST_DEBOUNCE_MS);
  }

  private flushLocalStorage(): void {
    if (this.persistTimer !== null) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    if (!hasLocalStorage()) return;
    try {
      const slice = this.entries.slice(-MAX_PERSIST_ENTRIES);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
    } catch {
      // Ignore quota / security errors
    }
  }

  private canUseDiskSink(): boolean {
    if (this.diskSinkDisabled) return false;
    if (!hasBrowserWindow()) return false;
    if (typeof fetch !== 'function') return false;
    const proto = window.location?.protocol ?? '';
    if (proto !== 'http:' && proto !== 'https:') return false;
    const host = window.location?.hostname ?? '';
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
  }

  private enqueueDiskSink(entry: LogEntry, immediate: boolean): void {
    if (!this.canUseDiskSink()) return;
    this.diskQueue.push(entry);
    if (this.diskQueue.length > MAX_DISK_QUEUE) {
      this.diskQueue.splice(0, this.diskQueue.length - MAX_DISK_QUEUE);
    }
    if (immediate) {
      this.flushDiskSink(false);
    } else if (this.diskFlushTimer === null) {
      this.diskFlushTimer = setTimeout(() => {
        this.diskFlushTimer = null;
        this.flushDiskSink(false);
      }, DISK_FLUSH_INTERVAL_MS);
    }
  }

  private flushDiskSink(useBeacon: boolean): void {
    if (this.diskFlushTimer !== null) {
      clearTimeout(this.diskFlushTimer);
      this.diskFlushTimer = null;
    }
    if (!this.canUseDiskSink() || this.diskQueue.length === 0) return;

    const batch = this.diskQueue.splice(0, this.diskQueue.length);
    const body = JSON.stringify({ entries: batch });

    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      try {
        const blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon(DISK_ENDPOINT, blob)) {
          return;
        }
      } catch {
        // Fall through to fetch
      }
    }

    if (this.diskFlushing) {
      // Re-queue if an async flush is currently in flight
      this.diskQueue.unshift(...batch);
      if (this.diskQueue.length > MAX_DISK_QUEUE) {
        this.diskQueue.splice(0, this.diskQueue.length - MAX_DISK_QUEUE);
      }
      return;
    }

    this.diskFlushing = true;
    fetch(DISK_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    })
      .then((res) => {
        if (res.status === 404 || res.status === 405) {
          this.diskSinkDisabled = true;
        }
      })
      .catch(() => {
        this.diskSinkDisabled = true;
      })
      .finally(() => {
        this.diskFlushing = false;
      });
  }
}

export const gameLogger = new GameLogger();
