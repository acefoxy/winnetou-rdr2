import './ui/styles.css';
import { GameEngine } from './engine/GameEngine';
import { gameLogger } from './engine/GameLogger';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
const postFxRoot = document.getElementById('postfx-layer');
const uiRoot = document.getElementById('ui-root');

if (!canvas || !postFxRoot || !uiRoot) {
  throw new Error('Kan benodigde DOM-containers voor Winnetou: Kronieken van het Wilde Westen niet vinden.');
}

gameLogger.installGlobalHooks(canvas);
const nav = navigator as Navigator & { deviceMemory?: number };
gameLogger.info('BOOT', 'Startup environment', {
  userAgent: navigator.userAgent,
  viewport: `${window.innerWidth}x${window.innerHeight}`,
  dpr: window.devicePixelRatio || 1,
  hardwareConcurrency: navigator.hardwareConcurrency ?? null,
  deviceMemoryGB: nav.deviceMemory ?? null,
});

try {
  const engine = new GameEngine(canvas, postFxRoot, uiRoot);
  window.addEventListener('beforeunload', () => engine.dispose());
} catch (err) {
  gameLogger.error('ERROR', 'WebGL initialisatiefout', {
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });
  console.error('WebGL initialisatiefout:', err);
  uiRoot.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#1a120d;color:#f5ebd6;font-family:Georgia,serif;padding:24px;text-align:center;">
      <div>
        <h1 style="color:#d4a853;margin-bottom:12px;">Winnetou: Kronieken van het Wilde Westen</h1>
        <p>Kon de 3D-renderer (WebGL2) niet starten in deze browser. Controleer of hardwareversnelling aan staat.</p>
      </div>
    </div>
  `;
}
