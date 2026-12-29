import * as THREE from 'three';

function hash2D(x: number, y: number, seed: number): number {
  let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export class TextureFactory {
  private static cache = new Map<string, THREE.CanvasTexture>();

  private static makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    return [canvas, ctx];
  }

  private static finalize(key: string, canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  static getTerrainDetailMap(seed = 1): THREE.CanvasTexture {
    const key = `terrain_detail_${seed}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.fillStyle = '#d8d4c8';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i++) {
      const x = Math.floor(hash2D(i, 1, seed) * 256);
      const y = Math.floor(hash2D(i, 2, seed) * 256);
      const w = 1 + Math.floor(hash2D(i, 3, seed) * 4);
      const v = 185 + Math.floor(hash2D(i, 4, seed) * 65);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 8})`;
      ctx.fillRect(x, y, w, w);
    }
    // subtle wind ripples / blades
    ctx.strokeStyle = 'rgba(130, 120, 95, 0.16)';
    for (let i = 0; i < 360; i++) {
      const x = hash2D(i, 7, seed) * 256;
      const y = hash2D(i, 9, seed) * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 8, y + (hash2D(i, 11, seed) - 0.5) * 4);
      ctx.stroke();
    }
    return this.finalize(key, canvas, 28, 28);
  }

  static getWoodPlanks(dark = false): THREE.CanvasTexture {
    const key = dark ? 'wood_dark' : 'wood_light';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.fillStyle = dark ? '#4c3422' : '#7b5537';
    ctx.fillRect(0, 0, 256, 256);

    const plankCount = 8;
    const ph = 256 / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const tone = (hash2D(p, 5, dark ? 2 : 1) - 0.5) * 22;
      const r = Math.min(255, Math.max(0, (dark ? 78 : 124) + tone));
      const g = Math.min(255, Math.max(0, (dark ? 54 : 86) + tone * 0.7));
      const b = Math.min(255, Math.max(0, (dark ? 36 : 56) + tone * 0.5));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, p * ph, 256, ph - 2);
      ctx.fillStyle = 'rgba(20,12,6,0.65)';
      ctx.fillRect(0, (p + 1) * ph - 2, 256, 2);

      // wood grain lines
      ctx.strokeStyle = 'rgba(30,18,8,0.22)';
      for (let gLine = 0; gLine < 10; gLine++) {
        ctx.beginPath();
        const y0 = p * ph + (gLine / 10) * ph;
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(85, y0 + 2, 170, y0 - 2, 256, y0);
        ctx.stroke();
      }
    }
    return this.finalize(key, canvas, 1, 1);
  }

  static getAdobeTexture(whitewash = false): THREE.CanvasTexture {
    const key = whitewash ? 'adobe_white' : 'adobe_terracotta';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.fillStyle = whitewash ? '#ede4cf' : '#c9885b';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = hash2D(i, 3, whitewash ? 8 : 4) * 256;
      const y = hash2D(i, 6, whitewash ? 8 : 4) * 256;
      ctx.fillStyle = whitewash
        ? `rgba(195,180,152,${0.08 + hash2D(i, 9, 2) * 0.12})`
        : `rgba(120,62,32,${0.08 + hash2D(i, 9, 2) * 0.15})`;
      ctx.fillRect(x, y, 4, 3);
    }
    // faint brick joints
    ctx.strokeStyle = whitewash ? 'rgba(155,140,120,0.16)' : 'rgba(90,45,22,0.22)';
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    return this.finalize(key, canvas, 1, 1);
  }

  static getStoneTexture(colorHex = '#6c6862'): THREE.CanvasTexture {
    const key = `stone_${colorHex}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const offset = (Math.floor(y / 32) % 2) * 24;
      for (let x = -24; x < 280; x += 48) {
        const shade = (hash2D(x, y, 17) - 0.5) * 32;
        ctx.fillStyle = shade > 0 ? `rgba(255,250,240,${shade / 240})` : `rgba(20,18,16,${-shade / 180})`;
        ctx.fillRect(x + offset + 2, y + 2, 44, 28);
        ctx.strokeStyle = 'rgba(20,18,15,0.45)';
        ctx.strokeRect(x + offset, y, 48, 32);
      }
    }
    return this.finalize(key, canvas, 1, 1);
  }

  static getSignboardTexture(
    title: string,
    subtitle?: string,
    bg = '#3e291b',
    border = '#d4a853',
    textCol = '#f7ebd2'
  ): THREE.CanvasTexture {
    const key = `sign_${title}_${subtitle ?? ''}_${bg}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    // Wood background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < 160; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Ornate border
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 472, 120);

    // Text
    ctx.fillStyle = textCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = title.length > 18 ? 38 : title.length > 13 ? 46 : 56;
    ctx.font = `bold ${fontSize}px Georgia, "Times New Roman", serif`;
    ctx.fillText(title.toUpperCase(), 256, subtitle ? 64 : 82);

    if (subtitle) {
      ctx.fillStyle = border;
      ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
      ctx.fillText(subtitle, 256, 114);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  static getWaterTexture(): THREE.CanvasTexture {
    const key = 'water_ripples';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.fillStyle = '#336b7a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(180, 225, 240, 0.28)';
    for (let y = 0; y < 256; y += 14) {
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 8) {
        const wy = y + Math.sin((x / 256) * Math.PI * 4 + y) * 3;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    return this.finalize(key, canvas, 16, 16);
  }

  static getFaceTexture(
    skinHex: string,
    hairHex: string,
    beard = false,
    isApache = false,
    opts?: { redNose?: boolean; warPaint?: 'apache' | 'kiowa' | 'none'; female?: boolean }
  ): THREE.CanvasTexture {
    const wp = opts?.warPaint ?? (isApache ? 'apache' : 'none');
    const key = `face_${skinHex}_${hairHex}_${beard ? 'b' : 'n'}_${wp}_${opts?.redNose ? 'r' : ''}_${opts?.female ? 'f' : ''}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(512);

    // Base skin tone across full sphere UV (Three.js SphereGeometry: u=0.25 or 0.5 faces +Z/+X)
    ctx.fillStyle = skinHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle organic weathered skin mottling
    for (let i = 0; i < 1600; i++) {
      const x = hash2D(i, 1, 17) * 512;
      const y = hash2D(i, 2, 17) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(110,60,35,0.055)' : 'rgba(255,220,190,0.045)';
      ctx.beginPath();
      ctx.arc(x, y, 4 + hash2D(i, 3, 17) * 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center face features at u=0.5 (x=256) so we rotate head sphere -PI/2 on Y to face +Z
    const cx = 256;

    // Hairline shading at top
    ctx.fillStyle = hairHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(20,12,8,0.22)';
    ctx.fillRect(0, 128, 512, 18);

    // Warm sunburned cheek & forehead blush
    const cheekGradL = ctx.createRadialGradient(cx - 58, 278, 6, cx - 58, 278, 44);
    cheekGradL.addColorStop(0, 'rgba(165,78,55,0.28)');
    cheekGradL.addColorStop(1, 'rgba(165,78,55,0)');
    ctx.fillStyle = cheekGradL;
    ctx.fillRect(cx - 108, 232, 100, 96);

    const cheekGradR = ctx.createRadialGradient(cx + 58, 278, 6, cx + 58, 278, 44);
    cheekGradR.addColorStop(0, 'rgba(165,78,55,0.28)');
    cheekGradR.addColorStop(1, 'rgba(165,78,55,0)');
    ctx.fillStyle = cheekGradR;
    ctx.fillRect(cx + 8, 232, 100, 96);

    // Eye socket shadow & deep expressive brows
    for (const side of [-1, 1]) {
      const ex = cx + side * 42;
      const sock = ctx.createRadialGradient(ex, 224, 4, ex, 224, 34);
      sock.addColorStop(0, 'rgba(42,24,14,0.42)');
      sock.addColorStop(1, 'rgba(42,24,14,0)');
      ctx.fillStyle = sock;
      ctx.fillRect(ex - 36, 190, 72, 68);

      // Eyebrow
      ctx.strokeStyle = hairHex;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - side * 24, 200);
      ctx.quadraticCurveTo(ex, 192, ex + side * 24, 203);
      ctx.stroke();

      // Sclera, iris, pupil, tiny catchlight
      ctx.fillStyle = '#e8dfd0';
      ctx.beginPath();
      ctx.ellipse(ex, 224, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3b2c1e';
      ctx.beginPath();
      ctx.arc(ex, 224, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#120d0a';
      ctx.beginPath();
      ctx.arc(ex, 224, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(ex - 2, 221, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle nose bridge shading
    ctx.strokeStyle = 'rgba(65,36,20,0.34)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 10, 226);
    ctx.lineTo(cx - 12, 274);
    ctx.lineTo(cx, 282);
    ctx.lineTo(cx + 12, 274);
    ctx.stroke();

    // War paint stripes (Kiowa bold black & crimson, Apache subtle ochre/red)
    if (wp === 'kiowa') {
      ctx.fillStyle = 'rgba(20,16,16,0.82)';
      ctx.fillRect(cx - 102, 244, 62, 16);
      ctx.fillRect(cx + 40, 244, 62, 16);
      ctx.fillStyle = 'rgba(182,32,26,0.82)';
      ctx.fillRect(cx - 98, 266, 56, 12);
      ctx.fillRect(cx + 42, 266, 56, 12);
      ctx.fillRect(cx - 14, 152, 28, 34);
    } else if (wp === 'apache') {
      ctx.fillStyle = 'rgba(178,48,32,0.48)';
      ctx.fillRect(cx - 88, 258, 42, 10);
      ctx.fillRect(cx + 46, 258, 42, 10);
      ctx.fillStyle = 'rgba(218,170,68,0.42)';
      ctx.fillRect(cx - 82, 270, 34, 6);
      ctx.fillRect(cx + 48, 270, 34, 6);
    }

    // Ruddy nose tip (Sam Hawkens / Rattler)
    if (opts?.redNose) {
      const rn = ctx.createRadialGradient(cx, 274, 4, cx, 274, 24);
      rn.addColorStop(0, 'rgba(190,48,38,0.68)');
      rn.addColorStop(1, 'rgba(190,48,38,0)');
      ctx.fillStyle = rn;
      ctx.fillRect(cx - 28, 248, 56, 52);
    }

    // Weathered mouth line
    ctx.strokeStyle = opts?.female ? 'rgba(148,58,52,0.75)' : 'rgba(85,38,30,0.72)';
    ctx.lineWidth = opts?.female ? 6 : 7;
    ctx.beginPath();
    ctx.moveTo(cx - 26, 314);
    ctx.quadraticCurveTo(cx, 320, cx + 26, 314);
    ctx.stroke();

    // Stubble / Beard (never on female characters!)
    if (beard && !opts?.female) {
      ctx.fillStyle = hairHex;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(cx, 366, 86, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - 18, 304, 28, 12, -0.18, 0, Math.PI * 2);
      ctx.ellipse(cx + 18, 304, 28, 12, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    } else if (!opts?.female) {
      // Rugged frontier stubble dots
      ctx.fillStyle = 'rgba(50,35,24,0.22)';
      for (let i = 0; i < 420; i++) {
        const sx = cx + (hash2D(i, 4, 33) - 0.5) * 140;
        const sy = 296 + hash2D(i, 5, 33) * 110;
        ctx.fillRect(sx, sy, 2.5, 2.5);
      }
    }

    return this.finalize(key, canvas, 1, 1);
  }

  static getFabricCoatTexture(
    baseHex: string,
    accentHex: string,
    isApache = false
  ): THREE.CanvasTexture {
    const key = `coat_${baseHex}_${accentHex}_${isApache ? 'a' : 'w'}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(512);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Woven wool / weathered buckskin texture grain
    for (let i = 0; i < 5500; i++) {
      const x = hash2D(i, 1, 51) * 512;
      const y = hash2D(i, 2, 51) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(20,12,6,0.08)' : 'rgba(255,240,210,0.05)';
      ctx.fillRect(x, y, 2 + (i % 3), 2 + ((i + 1) % 2));
    }

    // Dirt & dust weathering along bottom hem
    const hemGrad = ctx.createLinearGradient(0, 340, 0, 512);
    hemGrad.addColorStop(0, 'rgba(62,42,24,0)');
    hemGrad.addColorStop(1, 'rgba(42,28,16,0.48)');
    ctx.fillStyle = hemGrad;
    ctx.fillRect(0, 340, 512, 172);

    // Panel stitching seams
    ctx.strokeStyle = 'rgba(28,18,10,0.34)';
    ctx.lineWidth = 4;
    for (const sx of [64, 160, 256, 352, 448]) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, 512);
      ctx.stroke();
    }

    if (isApache) {
      // Authentic Apache beaded yoke band (turquoise, crimson, ochre, cream)
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(0, 68, 512, 74);
      const colors = ['#2c8a8c', '#a82c24', '#d4a342', '#ece2c8'];
      for (let x = 0; x < 512; x += 32) {
        ctx.fillStyle = colors[(x / 32) % 4];
        ctx.beginPath();
        ctx.moveTo(x + 16, 74);
        ctx.lineTo(x + 30, 105);
        ctx.lineTo(x + 16, 136);
        ctx.lineTo(x + 2, 105);
        ctx.closePath();
        ctx.fill();
      }
      // Fringe notches along lower edge
      ctx.strokeStyle = 'rgba(24,14,8,0.52)';
      ctx.lineWidth = 3;
      for (let x = 8; x < 512; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, 454);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
    } else {
      // Darker buttoned waistcoat / shirt front & coat lapel trim
      ctx.fillStyle = 'rgba(30,22,16,0.32)';
      ctx.fillRect(224, 0, 64, 512);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 5;
      ctx.strokeRect(222, 0, 68, 512);
      // Brass buttons down front
      ctx.fillStyle = '#c89b46';
      for (let y = 78; y < 440; y += 52) {
        ctx.beginPath();
        ctx.arc(256, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return this.finalize(key, canvas, 1, 1);
  }

  static getTipiCanvasTexture(): THREE.CanvasTexture {
    const key = 'tipi_rawhide';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(512);

    // Aged sun-baked buffalo rawhide base
    const base = ctx.createLinearGradient(0, 0, 0, 512);
    base.addColorStop(0, '#5a4332'); // soot-stained smoke crown
    base.addColorStop(0.24, '#8f7254');
    base.addColorStop(0.55, '#c2a67f');
    base.addColorStop(0.88, '#ab8c64');
    base.addColorStop(1, '#70553c'); // ground dirt staining
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle hide mottling & vertical stitched hide seams
    for (let i = 0; i < 3500; i++) {
      const x = hash2D(i, 1, 88) * 512;
      const y = hash2D(i, 2, 88) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(65,42,24,0.09)' : 'rgba(240,222,190,0.06)';
      ctx.fillRect(x, y, 4, 4);
    }
    ctx.strokeStyle = 'rgba(54,36,20,0.35)';
    ctx.lineWidth = 3;
    for (let x = 32; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    // Authentic painted Apache geometric mid-band (crimson, ochre, charcoal, turquoise)
    ctx.fillStyle = '#8b2921';
    ctx.fillRect(0, 290, 512, 22);
    ctx.fillStyle = '#241f1c';
    ctx.fillRect(0, 312, 512, 10);
    ctx.fillStyle = '#c8953e';
    ctx.fillRect(0, 322, 512, 24);
    ctx.fillStyle = '#2b7074';
    ctx.fillRect(0, 346, 512, 12);

    // Zig-zag mountain peaks motif around band
    ctx.fillStyle = '#2e1d16';
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 290);
      ctx.lineTo(x + 32, 232);
      ctx.lineTo(x + 64, 290);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9e3326';
      ctx.beginPath();
      ctx.moveTo(x + 14, 290);
      ctx.lineTo(x + 32, 255);
      ctx.lineTo(x + 50, 290);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2e1d16';
    }

    // Lower earth border triangles
    ctx.fillStyle = '#6b2a20';
    for (let x = 0; x < 512; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x + 21, 456);
      ctx.lineTo(x + 42, 512);
      ctx.closePath();
      ctx.fill();
    }

    return this.finalize(key, canvas, 1, 1);
  }

  static getWindowPaneTexture(lit = true): THREE.CanvasTexture {
    const key = lit ? 'win_pane_lit' : 'win_pane_dark';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);

    // Deep interior shadow background with subtle warm oil-lamp glow
    const grad = ctx.createRadialGradient(128, 168, 14, 128, 140, 150);
    if (lit) {
      grad.addColorStop(0, '#c88c44');
      grad.addColorStop(0.38, '#5a3a1e');
      grad.addColorStop(0.85, '#1d1510');
      grad.addColorStop(1, '#120d0a');
    } else {
      grad.addColorStop(0, '#2a3338');
      grad.addColorStop(1, '#101417');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle fabric curtain silhouettes inside left & right
    ctx.fillStyle = 'rgba(20,12,8,0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(68, 0);
    ctx.quadraticCurveTo(36, 128, 52, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(188, 0);
    ctx.quadraticCurveTo(220, 128, 204, 256);
    ctx.lineTo(256, 256);
    ctx.closePath();
    ctx.fill();

    // Subtle glass reflection diagonal
    ctx.fillStyle = 'rgba(220,230,245,0.08)';
    ctx.beginPath();
    ctx.moveTo(24, 256);
    ctx.lineTo(118, 0);
    ctx.lineTo(154, 0);
    ctx.lineTo(60, 256);
    ctx.closePath();
    ctx.fill();

    // Wooden outer sash & inner 4-pane mullions
    ctx.strokeStyle = '#332215';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 238, 238);
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.moveTo(0, 128);
    ctx.lineTo(256, 128);
    ctx.stroke();

    return this.finalize(key, canvas, 1, 1);
  }

  /**
   * Copies uv -> uv1 if uv1 is missing so Three.js 0.172 aoMap samples properly on procedural meshes.
   */
  static ensureAOChannel(geo: THREE.BufferGeometry): void {
    const uv = geo.getAttribute('uv');
    if (uv && !geo.getAttribute('uv1')) {
      geo.setAttribute('uv1', uv.clone());
    }
  }

  /**
   * 256x256 tileable procedural Ambient Occlusion map for crevices, plank gaps, leather pores, mud ruts, stone mortar.
   */
  static getWeatheredAOMap(
    variant: 'timber' | 'leather' | 'mud' | 'stone' | 'fabric'
  ): THREE.CanvasTexture {
    const key = `ao_${variant}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, 256, 256);

    if (variant === 'timber') {
      const plankH = 32;
      for (let y = 0; y < 256; y += plankH) {
        ctx.fillStyle = 'rgba(70,70,70,0.58)';
        ctx.fillRect(0, y, 256, 3);
        ctx.fillStyle = 'rgba(130,130,130,0.22)';
        ctx.fillRect(0, y + 3, 256, 4);
      }
      for (let i = 0; i < 420; i++) {
        const x = hash2D(i, 1, 21) * 256;
        const y = hash2D(i, 2, 21) * 256;
        ctx.fillStyle = 'rgba(110,110,110,0.12)';
        ctx.fillRect(x, y, 16 + hash2D(i, 3, 21) * 28, 1.5);
      }
    } else if (variant === 'leather') {
      for (let i = 0; i < 2400; i++) {
        const x = hash2D(i, 1, 41) * 256;
        const y = hash2D(i, 2, 41) * 256;
        const v = 135 + Math.floor(hash2D(i, 3, 41) * 95);
        ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
        ctx.fillRect(x, y, 2 + (i % 3), 2 + ((i + 1) % 2));
      }
      ctx.strokeStyle = 'rgba(85,85,85,0.28)';
      for (let i = 0; i < 24; i++) {
        const y = hash2D(i, 5, 42) * 256;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + 6, 170, y - 6, 256, y);
        ctx.stroke();
      }
    } else if (variant === 'mud') {
      for (let i = 0; i < 1900; i++) {
        const x = hash2D(i, 1, 61) * 256;
        const y = hash2D(i, 2, 61) * 256;
        const r = 3 + hash2D(i, 3, 61) * 14;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const dark = i % 3 === 0 ? 115 : 185;
        g.addColorStop(0, `rgba(${dark},${dark},${dark},0.28)`);
        g.addColorStop(1, 'rgba(232,232,232,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    } else if (variant === 'stone') {
      ctx.strokeStyle = 'rgba(80,80,80,0.48)';
      ctx.lineWidth = 4;
      for (let y = 0; y < 256; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
        const off = (y / 64) % 2 === 0 ? 0 : 48;
        for (let x = off; x < 256; x += 96) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 64);
          ctx.stroke();
        }
      }
    } else {
      // Woven frontier fabric AO
      ctx.fillStyle = 'rgba(155,155,155,0.26)';
      for (let i = 0; i < 256; i += 6) {
        ctx.fillRect(i, 0, 2, 256);
        ctx.fillRect(0, i, 256, 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.NoColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  /**
   * Directional brushed gunmetal/steel PBR set (map, normalMap, roughnessMap, metalnessMap)
   * for rifles, revolvers, bowie knife, tomahawk, rails, iron wagon rims & lantern frames.
   */
  static getBrushedSteelMaps(): {
    map: THREE.CanvasTexture;
    normalMap: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
    metalnessMap: THREE.CanvasTexture;
  } {
    const key = 'brushed_steel_map';
    if (this.cache.has(key)) {
      return {
        map: this.cache.get(key)!,
        normalMap: this.cache.get('brushed_steel_nor')!,
        roughnessMap: this.cache.get('brushed_steel_rough')!,
        metalnessMap: this.cache.get('brushed_steel_metal')!,
      };
    }

    const [cMap, mCtx] = this.makeCanvas(256);
    const [cNor, nCtx] = this.makeCanvas(256);
    const [cRough, rCtx] = this.makeCanvas(256);
    const [cMetal, mtCtx] = this.makeCanvas(256);

    mCtx.fillStyle = '#5c6268';
    mCtx.fillRect(0, 0, 256, 256);
    nCtx.fillStyle = 'rgb(128,128,255)';
    nCtx.fillRect(0, 0, 256, 256);
    rCtx.fillStyle = 'rgb(88,88,88)';
    rCtx.fillRect(0, 0, 256, 256);
    mtCtx.fillStyle = 'rgb(228,228,228)';
    mtCtx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y++) {
      const n = hash2D(y, 7, 103);
      const streak = Math.floor(72 + n * 48);
      mCtx.fillStyle = `rgb(${streak},${streak + 3},${streak + 7})`;
      mCtx.fillRect(0, y, 256, 1);

      const ny = Math.floor(118 + n * 20);
      nCtx.fillStyle = `rgb(128,${ny},255)`;
      nCtx.fillRect(0, y, 256, 1);

      const rv = Math.floor(58 + n * 68);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(0, y, 256, 1);
    }

    // Subtle oil-rubbed edge wear & micro-scratches
    for (let i = 0; i < 65; i++) {
      const x = hash2D(i, 3, 109) * 256;
      const y = hash2D(i, 4, 109) * 256;
      const len = 18 + hash2D(i, 5, 109) * 55;
      const ang = (hash2D(i, 6, 109) - 0.5) * 0.4;
      mCtx.strokeStyle = 'rgba(185,192,200,0.22)';
      mCtx.beginPath();
      mCtx.moveTo(x, y);
      mCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      mCtx.stroke();
      rCtx.strokeStyle = 'rgba(40,40,40,0.35)';
      rCtx.beginPath();
      rCtx.moveTo(x, y);
      rCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      rCtx.stroke();
    }

    const map = this.finalize(key, cMap, 2, 2);
    const makeLinear = (k: string, c: HTMLCanvasElement): THREE.CanvasTexture => {
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 2);
      t.colorSpace = THREE.NoColorSpace;
      t.needsUpdate = true;
      this.cache.set(k, t);
      return t;
    };
    const normalMap = makeLinear('brushed_steel_nor', cNor);
    const roughnessMap = makeLinear('brushed_steel_rough', cRough);
    const metalnessMap = makeLinear('brushed_steel_metal', cMetal);
    return { map, normalMap, roughnessMap, metalnessMap };
  }

  /**
   * Feathered soft ground contact shadow decal (fake ray-traced contact AO beneath boots, hooves, wagons, tipis, barrels).
   */
  static getContactShadowTexture(): THREE.CanvasTexture {
    const key = 'contact_shadow_decal';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.clearRect(0, 0, 256, 256);
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    g.addColorStop(0, 'rgba(10, 7, 4, 0.72)');
    g.addColorStop(0.45, 'rgba(14, 10, 6, 0.42)');
    g.addColorStop(0.78, 'rgba(16, 12, 8, 0.14)');
    g.addColorStop(1, 'rgba(16, 12, 8, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  /**
   * Soft multi-octave volumetric dust/mist puff sprite for ground fog & sunlit drifting dust layers.
   */
  static getVolumetricMistTexture(): THREE.CanvasTexture {
    const key = 'volumetric_mist_puff';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 9; i++) {
      const cx = 84 + hash2D(i, 1, 211) * 88;
      const cy = 92 + hash2D(i, 2, 211) * 72;
      const r = 52 + hash2D(i, 3, 211) * 56;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, 'rgba(255,250,240,0.28)');
      g.addColorStop(0.55, 'rgba(245,235,220,0.11)');
      g.addColorStop(1, 'rgba(240,230,215,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  /**
   * Soft organic flame tongue sprite for bonfires, prairie fires, and riverbank torches.
   */
  static getFlameTexture(): THREE.CanvasTexture {
    const key = 'organic_flame_sprite';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.clearRect(0, 0, 256, 256);

    const halo = ctx.createRadialGradient(128, 172, 12, 128, 152, 118);
    halo.addColorStop(0, 'rgba(255, 226, 128, 0.9)');
    halo.addColorStop(0.28, 'rgba(255, 128, 30, 0.72)');
    halo.addColorStop(0.62, 'rgba(185, 42, 12, 0.25)');
    halo.addColorStop(1, 'rgba(120, 16, 4, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 256, 256);

    const tongues = [
      { cx: 128, by: 222, ty: 34, w: 62, c0: '#fff6be', c1: '#ff9c24', c2: 'rgba(220,52,14,0)' },
      { cx: 98, by: 218, ty: 78, w: 40, c0: '#ffe48a', c1: '#ff6f1c', c2: 'rgba(180,35,8,0)' },
      { cx: 158, by: 218, ty: 82, w: 42, c0: '#ffe48a', c1: '#ff681a', c2: 'rgba(180,35,8,0)' },
    ];
    for (const tg of tongues) {
      const grad = ctx.createLinearGradient(tg.cx, tg.by, tg.cx, tg.ty);
      grad.addColorStop(0, tg.c0);
      grad.addColorStop(0.45, tg.c1);
      grad.addColorStop(1, tg.c2);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(tg.cx - tg.w, tg.by);
      ctx.bezierCurveTo(tg.cx - tg.w * 0.9, tg.by - 80, tg.cx - tg.w * 0.25, tg.ty + 45, tg.cx, tg.ty);
      ctx.bezierCurveTo(tg.cx + tg.w * 0.25, tg.ty + 45, tg.cx + tg.w * 0.9, tg.by - 80, tg.cx + tg.w, tg.by);
      ctx.quadraticCurveTo(tg.cx, tg.by + 20, tg.cx - tg.w, tg.by);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  /**
   * Soft smoky donut ring sprite for rhythmic Apache/Kiowa smoke signals and peace-pipe smoke.
   */
  static getSmokeRingTexture(): THREE.CanvasTexture {
    const key = 'smoke_ring_sprite';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const [canvas, ctx] = this.makeCanvas(256);
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const rad = 74 + (hash2D(i, 1, 77) - 0.5) * 14;
      const px = 128 + Math.cos(a) * rad;
      const py = 128 + Math.sin(a) * rad;
      const r = 28 + hash2D(i, 2, 77) * 18;
      const g = ctx.createRadialGradient(px, py, 2, px, py, r);
      g.addColorStop(0, 'rgba(220,214,204,0.34)');
      g.addColorStop(0.55, 'rgba(185,178,168,0.14)');
      g.addColorStop(1, 'rgba(160,152,142,0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - r, py - r, r * 2, r * 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  /**
   * Procedural 512x512 shaggy American Plains Bison PBR fur set (albedo + hair-strand normal + roughness).
   * Dark-espresso matted wool on shoulder hump & mane transitioning to warm chestnut-umber hindquarters.
   */
  static getBisonFurMaps(): {
    map: THREE.CanvasTexture;
    normalMap: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
  } {
    const key = 'bison_fur_albedo';
    if (this.cache.has(key)) {
      return {
        map: this.cache.get(key)!,
        normalMap: this.cache.get('bison_fur_normal')!,
        roughnessMap: this.cache.get('bison_fur_rough')!,
      };
    }

    const size = 512;
    const [aC, aCtx] = this.makeCanvas(size);
    const [nC, nCtx] = this.makeCanvas(size);
    const [rC, rCtx] = this.makeCanvas(size);

    // Base coat gradient: V=0 tail-rump (chestnut umber) -> V=1 shoulder cape (deep espresso)
    const grad = aCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#5a3a24');
    grad.addColorStop(0.45, '#472c1a');
    grad.addColorStop(0.7, '#2d1c12');
    grad.addColorStop(1.0, '#20130c');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);

    nCtx.fillStyle = 'rgb(128,128,255)';
    nCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(232,232,232)';
    rCtx.fillRect(0, 0, size, size);

    // 9000 overlapping matted wool tuft strokes for unmistakable shaggy bison depth
    for (let i = 0; i < 9000; i++) {
      const x = hash2D(i, 1, 307) * size;
      const y = hash2D(i, 2, 307) * size;
      const vNorm = y / size;
      const len = (10 + hash2D(i, 3, 307) * 20) * (0.7 + vNorm * 0.65);
      const sway = (hash2D(i, 4, 307) - 0.5) * 9;
      const tone = hash2D(i, 5, 307);

      if (vNorm > 0.56) {
        aCtx.strokeStyle =
          tone < 0.35
            ? 'rgba(26,15,9,0.55)'
            : tone < 0.72
              ? 'rgba(46,27,16,0.48)'
              : 'rgba(72,45,27,0.40)';
      } else {
        aCtx.strokeStyle =
          tone < 0.35
            ? 'rgba(58,36,22,0.48)'
            : tone < 0.75
              ? 'rgba(96,62,38,0.44)'
              : 'rgba(122,82,50,0.36)';
      }
      aCtx.lineWidth = 2.0 + tone * 3.0;
      aCtx.beginPath();
      aCtx.moveTo(x, y);
      aCtx.lineTo(x + sway, y + len);
      aCtx.stroke();

      // Hair-strand normal tilt
      const nx = Math.round(128 + (sway / 9) * 38);
      const ny = Math.round(128 + (tone - 0.5) * 44);
      nCtx.strokeStyle = `rgb(${nx},${ny},225)`;
      nCtx.lineWidth = 2.2;
      nCtx.beginPath();
      nCtx.moveTo(x, y);
      nCtx.lineTo(x + sway, y + len);
      nCtx.stroke();

      const rv = Math.round(205 + tone * 45);
      rCtx.strokeStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.lineWidth = 2.4;
      rCtx.beginPath();
      rCtx.moveTo(x, y);
      rCtx.lineTo(x + sway, y + len);
      rCtx.stroke();
    }

    const map = this.finalize(key, aC, 1, 1);
    const normalMap = new THREE.CanvasTexture(nC);
    normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
    normalMap.needsUpdate = true;
    this.cache.set('bison_fur_normal', normalMap);

    const roughnessMap = new THREE.CanvasTexture(rC);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.needsUpdate = true;
    this.cache.set('bison_fur_rough', roughnessMap);

    return { map, normalMap, roughnessMap };
  }
}
