import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';

const MAX_LOG_BYTES = 5 * 1024 * 1024;
const MAX_BODY_BYTES = 512 * 1024;

interface IncomingLogEntry {
  ts?: string;
  level?: string;
  cat?: string;
  msg?: string;
  data?: Record<string, unknown>;
}

function attachLogRoute(
  middlewares: { use: (route: string, fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void }
): void {
  const logsDir = path.resolve(process.cwd(), 'logs');
  const logFile = path.join(logsDir, 'game-debug.log');
  const prevLogFile = path.join(logsDir, 'game-debug.prev.log');

  try {
    fs.mkdirSync(logsDir, { recursive: true });
    if (fs.existsSync(logFile) && fs.statSync(logFile).size > MAX_LOG_BYTES) {
      fs.renameSync(logFile, prevLogFile);
    }
    fs.appendFileSync(logFile, `\n=== SESSION START ${new Date().toISOString()} ===\n`, 'utf8');
  } catch {
    // Ignore filesystem errors during setup
  }

  middlewares.use('/__diag_log', (req, res, next) => {
    if (req.method !== 'POST') {
      next();
      return;
    }

    const chunks: Buffer[] = [];
    let size = 0;
    let overflow = false;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        overflow = true;
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (overflow) {
        res.statusCode = 413;
        res.end();
        return;
      }

      const raw = Buffer.concat(chunks).toString('utf8');
      const lines: string[] = [];

      try {
        const parsed = JSON.parse(raw) as { lines?: string[]; entries?: IncomingLogEntry[] };
        if (Array.isArray(parsed.entries)) {
          for (const e of parsed.entries) {
            const dataStr = e.data ? ` ${JSON.stringify(e.data)}` : '';
            lines.push(`[${e.ts ?? ''}] [${e.level ?? 'INFO'}] [${e.cat ?? 'GEN'}] ${e.msg ?? ''}${dataStr}`);
          }
        }
        if (Array.isArray(parsed.lines)) {
          for (const l of parsed.lines) {
            if (typeof l === 'string') lines.push(l);
          }
        }
      } catch {
        if (raw.trim().length > 0) {
          lines.push(raw.trim());
        }
      }

      if (lines.length > 0) {
        try {
          if (fs.existsSync(logFile) && fs.statSync(logFile).size > MAX_LOG_BYTES) {
            fs.renameSync(logFile, prevLogFile);
          }
          fs.appendFileSync(logFile, `${lines.join('\n')}\n`, 'utf8');
        } catch {
          // Ignore write failures
        }
      }

      res.statusCode = 204;
      res.end();
    });

    req.on('error', () => {
      res.statusCode = 400;
      res.end();
    });
  });
}

function diagLogPlugin(): Plugin {
  return {
    name: 'winnetou-diag-log-sink',
    configureServer(server) {
      attachLogRoute(server.middlewares);
    },
    configurePreviewServer(server) {
      attachLogRoute(server.middlewares);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [diagLogPlugin()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
