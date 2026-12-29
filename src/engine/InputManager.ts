export class InputManager {
  public readonly keys = new Set<string>();
  public readonly justPressed = new Set<string>();
  public mouseDeltaX = 0;
  public mouseDeltaY = 0;
  public leftDown = false;
  public rightDown = false;
  public leftClicked = false;
  public rightClicked = false;
  public scrollDelta = 0;
  public isPointerLocked = false;
  private canvas: HTMLCanvasElement;
  private allowLock = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('contextmenu', this.onContextMenu);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
  }

  setAllowLock(allow: boolean): void {
    this.allowLock = allow;
    if (!allow && document.pointerLockElement === this.canvas) {
      document.exitPointerLock?.();
    }
  }

  requestLock(): void {
    if (this.allowLock && document.pointerLockElement !== this.canvas) {
      try {
        this.canvas.requestPointerLock?.();
      } catch {
        // Ignore in restricted browsers/headless environments
      }
    }
  }

  consumeJustPressed(code: string): boolean {
    if (this.justPressed.has(code)) {
      this.justPressed.delete(code);
      return true;
    }
    return false;
  }

  isDown(code: string): boolean {
    return this.keys.has(code);
  }

  endFrame(): void {
    this.justPressed.clear();
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.leftClicked = false;
    this.rightClicked = false;
    this.scrollDelta = 0;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Tab' || e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      if (this.allowLock) e.preventDefault();
    }
    if (!this.keys.has(e.code)) {
      this.justPressed.add(e.code);
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.isPointerLocked || (this.allowLock && this.rightDown)) {
      this.mouseDeltaX += e.movementX || 0;
      this.mouseDeltaY += e.movementY || 0;
    }
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (e.target === this.canvas && this.allowLock && !this.isPointerLocked) {
      this.requestLock();
    }
    if (e.button === 0) {
      if (!this.leftDown) this.leftClicked = true;
      this.leftDown = true;
    } else if (e.button === 2) {
      if (!this.rightDown) this.rightClicked = true;
      this.rightDown = true;
    }
  };

  private onMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) this.leftDown = false;
    if (e.button === 2) this.rightDown = false;
  };

  private onWheel = (e: WheelEvent): void => {
    this.scrollDelta += Math.sign(e.deltaY);
  };

  private onContextMenu = (e: MouseEvent): void => {
    if (this.allowLock) e.preventDefault();
  };

  private onPointerLockChange = (): void => {
    this.isPointerLocked = document.pointerLockElement === this.canvas;
  };

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('contextmenu', this.onContextMenu);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
  }
}
