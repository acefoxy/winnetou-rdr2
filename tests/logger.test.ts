import { describe, expect, it, vi } from 'vitest';
import { GameLogger } from '../src/engine/GameLogger';

describe('GameLogger', () => {
  it('enforces bounded ring buffer eviction at maxEntries', () => {
    const logger = new GameLogger(5);
    for (let i = 1; i <= 8; i++) {
      logger.debug('PERF', `msg-${i}`, { i });
    }
    const entries = logger.getEntries();
    expect(entries).toHaveLength(5);
    expect(entries.map((e) => e.msg)).toEqual(['msg-4', 'msg-5', 'msg-6', 'msg-7', 'msg-8']);
    expect(logger.getRecent(2).map((e) => e.msg)).toEqual(['msg-7', 'msg-8']);
  });

  it('throttles rapid repeated calls and allows after interval', () => {
    vi.useFakeTimers();
    try {
      const logger = new GameLogger(20);
      const first = logger.logThrottled('slow', 500, 'DEBUG', 'PERF', 'hitch 1');
      const second = logger.logThrottled('slow', 500, 'DEBUG', 'PERF', 'hitch 2');
      expect(first).not.toBeNull();
      expect(second).toBeNull();

      vi.advanceTimersByTime(550);
      const third = logger.logThrottled('slow', 500, 'DEBUG', 'PERF', 'hitch 3');
      expect(third).not.toBeNull();
      expect(logger.getEntries().map((e) => e.msg)).toEqual(['hitch 1', 'hitch 3']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('times sync and async operations and records ms', async () => {
    const logger = new GameLogger(20);
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const syncVal = logger.time('SCENE', 'buildProp', () => 42, { id: 'bench' });
      expect(syncVal).toBe(42);

      const asyncVal = await logger.timeAsync('ASSET', 'loadStub', async () => 'ok', { id: 'hdr' });
      expect(asyncVal).toBe('ok');

      const entries = logger.getEntries();
      expect(entries).toHaveLength(2);
      expect(typeof entries[0].data?.ms).toBe('number');
      expect(entries[0].data?.id).toBe('bench');
      expect(typeof entries[1].data?.ms).toBe('number');
      expect(entries[1].data?.id).toBe('hdr');
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it('formats readable timestamped lines and notifies subscribers/clears cleanly', () => {
    const logger = new GameLogger(20);
    const seen: string[] = [];
    const unsub = logger.subscribe((entry) => seen.push(entry.msg));

    logger.debug('STAGE', 'entered', { stage: 'm01_henry' });
    unsub();
    logger.debug('STAGE', 'after-unsub');

    expect(seen).toEqual(['entered']);
    const text = logger.formatAsText();
    expect(text).toMatch(/^\[\d{2}:\d{2}:\d{2}\.\d{3}\] \[DEBUG\] \[STAGE\] entered \{"stage":"m01_henry"\}/);

    logger.clear();
    expect(logger.getEntries()).toHaveLength(0);
    expect(logger.formatAsText()).toBe('');
  });

  it('is safe to call browser hooks in Node environment', () => {
    const logger = new GameLogger(10);
    expect(() => logger.installGlobalHooks()).not.toThrow();
    expect(() => logger.downloadLog()).not.toThrow();
  });
});
