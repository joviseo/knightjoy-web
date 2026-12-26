// joy.js — original pixel-art knight puppy "Joy" drawn entirely in code (Canvas 2D).
// No external art assets. Logical grid: 64 × 56 pixels, integer-scaled for crisp pixels.

export const JOY_W = 64;
export const JOY_H = 56;
const SCALE = 10;
const CX = 32;

const COL = {
  line: '#241b33',
  fur: '#eda961',
  furShade: '#c9823f',
  furLight: '#fbd196',
  cream: '#fdeed3',
  creamShade: '#e2bf92',
  nose: '#1d1728',
  white: '#ffffff',
  glint2: '#6c7fb8',
  pink: '#ff7d9c',
  pinkSoft: 'rgba(255,150,170,0.55)',
  tongue: '#ff7d92',
  mouth: '#3a2233',
  cape: '#dd484f',
  capeShade: '#a52c3e',
  capeLight: '#f37a6a',
  gold: '#ffc64d',
  goldShade: '#c98a22',
  steel: '#adc0d4',
  steelShade: '#6f87a0',
  steelLight: '#eef5fb',
  visorGlow: '#a8e4ff',
  keyboard: '#2a3350',
  key: '#dbe4f4',
  keyShade: '#98a5c4',
  blue: '#4472d8',
  blueShade: '#2c4ea6',
  blueLight: '#8ab2f8',
  shadow: 'rgba(4,6,18,0.50)',
};

// ---------------------------------------------------------------------------
// Low-level pixel painter (works in logical 64×56 coordinates)
// ---------------------------------------------------------------------------
class Painter {
  constructor(ctx) {
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
  }
  clear() {
    this.ctx.clearRect(0, 0, JOY_W, JOY_H);
  }
  rect(x, y, w, h, color, alpha = 1) {
    if (w <= 0 || h <= 0) return;
    const ctx = this.ctx;
    const prev = ctx.globalAlpha;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    if (alpha !== 1) ctx.globalAlpha = prev;
  }
  dot(x, y, color, alpha = 1) {
    this.rect(Math.round(x), Math.round(y), 1, 1, color, alpha);
  }
  // Filled ellipse on pixel centres. Optional clip: only rows with (y+0.5) <= yMax.
  ell(cx, cy, rx, ry, color, opts = {}) {
    const ctx = this.ctx;
    const { yMax = Infinity, yMin = -Infinity, alpha = 1 } = opts;
    const prev = ctx.globalAlpha;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const yc = y + 0.5;
      if (yc < yMin || yc > yMax) continue;
      const dy = (yc - cy) / ry;
      if (Math.abs(dy) >= 1) continue;
      const half = rx * Math.sqrt(1 - dy * dy);
      const xa = Math.ceil(cx - half - 0.5);
      const xb = Math.floor(cx + half - 0.5);
      if (xb >= xa) ctx.fillRect(xa, y, xb - xa + 1, 1);
    }
    if (alpha !== 1) ctx.globalAlpha = prev;
  }
  // Scanline polygon fill.
  poly(pts, color, alpha = 1) {
    const ctx = this.ctx;
    const prev = ctx.globalAlpha;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    let yMin = Infinity;
    let yMax = -Infinity;
    for (const p of pts) {
      if (p[1] < yMin) yMin = p[1];
      if (p[1] > yMax) yMax = p[1];
    }
    for (let y = Math.floor(yMin); y <= Math.ceil(yMax); y++) {
      const yc = y + 0.5;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 <= yc && y2 > yc) || (y2 <= yc && y1 > yc)) {
          xs.push(x1 + ((yc - y1) / (y2 - y1)) * (x2 - x1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.ceil(xs[i] - 0.5);
        const xb = Math.floor(xs[i + 1] - 0.5);
        if (xb >= xa) ctx.fillRect(xa, y, xb - xa + 1, 1);
      }
    }
    if (alpha !== 1) ctx.globalAlpha = prev;
  }
}

const mirrorPts = (pts) => pts.map(([x, y]) => [64 - x, y]);
const offsetPts = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

// ---------------------------------------------------------------------------
// Static shape definitions
// ---------------------------------------------------------------------------
const EAR_FLOPPY = {
  outer: [
    [22, 9.5], [15, 11.5], [11, 18.5], [10.8, 25], [14.5, 28.5], [18.5, 26], [20.5, 19],
  ],
  inner: [
    [20.6, 11.5], [16, 13.2], [12.8, 19], [12.7, 24.4], [15.2, 26.6], [17.4, 24.6], [18.8, 19],
  ],
};
const EAR_PERKY = {
  outer: [
    [22, 10], [16.5, 0.5], [11.2, 7.5], [12.8, 16.5], [19, 16],
  ],
  inner: [
    [20.4, 10.2], [16.6, 3.6], [13.4, 8.2], [14.6, 14.4], [18.2, 14],
  ],
};

const SHIELD_OUTLINE = [
  [-1, 0], [14, 0], [14, 8], [12.8, 10.8], [9.6, 14], [6.5, 16.8], [3.4, 14], [0.2, 10.8], [-1, 8],
];
const SHIELD_OUTER = [
  [0, 0.8], [13, 0.8], [13, 8], [11.9, 10.3], [9, 13.2], [6.5, 15.6], [4, 13.2], [1.1, 10.3], [0, 8],
];
const SHIELD_INNER = [
  [1.4, 2.2], [11.6, 2.2], [11.6, 8], [10.8, 9.7], [8.4, 12.2], [6.5, 14.2], [4.6, 12.2], [2.2, 9.7], [1.4, 8],
];

const HEART_ROWS = ['.#.#.', '#####', '.###.', '..#..'];
// Happy closed eyes — a chunky little arch (7 wide, 3 tall).
const HAPPY_EYE = ['..###..', '.#...#.', '#.....#'];

// ---------------------------------------------------------------------------
// Joy — the live pixel puppy knight
// ---------------------------------------------------------------------------
export class Joy {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    canvas.width = JOY_W * SCALE;
    canvas.height = JOY_H * SCALE;
    this.ctx = canvas.getContext('2d');
    this.ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.p = new Painter(this.ctx);

    this.state = 'idle';
    this.t0 = performance.now();
    this.lastNow = this.t0;
    this.pointer = { x: 0, y: 0, inside: false };
    this.patUntil = 0;
    this.nextBlink = this.t0 + 2200;
    this.blinkUntil = 0;
    this.hearts = [];

    this.autoCycle = !!opts.autoCycle;
    this.cycleStates = opts.cycleStates || ['idle', 'thinking', 'typing', 'done', 'luck'];
    this.cycleIdx = 0;
    this.nextCycleAt = this.t0 + 2300;
    this.autoPausedUntil = 0;

    this.onStateChange = opts.onStateChange || null;
    this.onPat = opts.onPat || null;

    this._onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const lx = ((e.clientX - r.left) / r.width) * JOY_W;
      const ly = ((e.clientY - r.top) / r.height) * JOY_H;
      this.pointer.x = lx - CX;
      this.pointer.y = ly - 22;
      this.pointer.inside = true;
    };
    this._onLeave = () => {
      this.pointer.inside = false;
    };
    this._onDown = (e) => {
      this.pat();
      if (e.pointerType === 'mouse') e.preventDefault();
    };

    canvas.addEventListener('pointermove', this._onMove);
    canvas.addEventListener('pointerleave', this._onLeave);
    canvas.addEventListener('pointerdown', this._onDown);

    this._loop = this._loop.bind(this);
    this._raf = requestAnimationFrame(this._loop);
  }

  setState(state, opts = {}) {
    if (!state) return;
    this.state = state;
    this.t0 = performance.now();
    if (opts.fromUser) {
      // keep auto-play from immediately overwriting a manual pick
      this.autoPausedUntil = this.t0 + 9000;
    }
    if (this.onStateChange) this.onStateChange(state);
  }

  pat() {
    const now = performance.now();
    this.patUntil = now + 1250;
    const colors = [COL.pink, '#ffb3c4', '#ffd166', COL.pink];
    // hearts pop out of the two top corners, clear of Joy's face and ears
    for (let i = 0; i < 6; i++) {
      const size = i === 1 ? 2 : 1;
      const left = i % 2 === 0;
      this.hearts.push({
        x: left ? 0.5 + Math.random() * 5 : 64 - size * 5 - 0.5 - Math.random() * 3,
        y: 11 + Math.random() * 8,
        vx: (left ? -1 : 1) * (0.6 + Math.random() * 1.0),
        vy: -5 - Math.random() * 3.5,
        age: 0,
        life: 1.0 + Math.random() * 0.35,
        size,
        color: colors[i % colors.length],
      });
    }
    if (this.onPat) this.onPat();
  }

  destroy() {
    cancelAnimationFrame(this._raf);
    this.canvas.removeEventListener('pointermove', this._onMove);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
    this.canvas.removeEventListener('pointerdown', this._onDown);
  }

  _loop(now) {
    const dt = Math.min(0.05, (now - this.lastNow) / 1000);
    this.lastNow = now;
    this._update(now, dt);
    this._draw(now);
    this._raf = requestAnimationFrame(this._loop);
  }

  _update(now, dt) {
    if (this.autoCycle && now > this.nextCycleAt && now > this.autoPausedUntil) {
      this.cycleIdx = (this.cycleIdx + 1) % this.cycleStates.length;
      this.setState(this.cycleStates[this.cycleIdx]);
      this.nextCycleAt = now + (this.state === 'done' ? 2700 : 2500);
    }
    // random blink
    if (now > this.nextBlink) {
      this.blinkUntil = now + 140;
      this.nextBlink = now + 2300 + Math.random() * 2800;
    }
    // hearts
    for (const h of this.hearts) {
      h.age += dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += 14 * dt;
    }
    this.hearts = this.hearts.filter((h) => h.age < h.life);
  }

  // -------------------------------------------------------------------------
  _draw(now) {
    const p = this.p;
    const t = (now - this.t0) / 1000;
    const st = this.state;
    const patting = now < this.patUntil;
    const hover = this.pointer.inside && !patting;

    p.clear();

    // --- mood flags ---------------------------------------------------------
    const visorDown = st === 'typing';
    const perky = st === 'thinking' || hover || patting || st === 'done';
    const happy = patting || st === 'done';

    // --- jump (Done state loops a victory hop) -----------------------------
    let jump = 0;
    if (st === 'done') {
      const cycle = 1.75;
      const c = ((t % cycle) + cycle) % cycle / cycle;
      if (c < 0.42) jump = Math.round(Math.sin((c / 0.42) * Math.PI) * 6);
    }
    if (patting) {
      const c = ((now - (this.patUntil - 1250)) % 560) / 560;
      jump += Math.round(Math.sin(c * Math.PI) * 2);
    }
    const dy = -jump;

    const breath = Math.sin(t * 2.1) > 0.35 ? -1 : 0;
    const blinking = now < this.blinkUntil && !happy && !visorDown;

    // --- where Joy looks ------------------------------------------------------
    let lkX = 0;
    let lkY = 0;
    if (this.pointer.inside) {
      lkX = Math.max(-1, Math.min(1, Math.round(this.pointer.x / 14)));
      lkY = Math.max(-1, Math.min(1, Math.round(this.pointer.y / 11)));
    }
    if (st === 'thinking' && !this.pointer.inside) {
      lkX = 1;
      lkY = -1;
    } else if (st === 'thinking') {
      lkY = Math.min(lkY, -1);
    }
    if (st === 'luck' && !this.pointer.inside) {
      lkX = 0;
      lkY = 1;
    }

    // --- tail wag ---------------------------------------------------------------
    let wagSpeed = 3.4;
    let wagAmp = 1.7;
    if (st === 'thinking') { wagSpeed = 1.5; wagAmp = 1.2; }
    if (st === 'done') { wagSpeed = 13; wagAmp = 3.2; }
    if (hover) { wagSpeed = 11; wagAmp = 3; }
    if (patting) { wagSpeed = 14; wagAmp = 3.4; }
    const tw = Math.sin(t * wagSpeed + (wagSpeed > 8 ?0.4:0)) * wagAmp;

    // --- 1. ground shadow -------------------------------------------------------
    p.ell(32, 53.6, 17 - jump * 0.65, 2.7, COL.shadow);

    // --- 2. tail ------------------------------------------------------------------
    const tailPts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x =
        (1 - u) * (1 - u) * 43 + 2 * (1 - u) * u * (52 + tw * 0.3) + u * u * (55.5 + tw);
      const y =
        (1 - u) * (1 - u) * (45 + dy) +
        2 * (1 - u) * u * (44 + dy - tw * 0.4) +
        u * u * (31.5 + dy - tw * 1.15);
      const r = 1.2 + 2.3 * Math.sin(Math.PI * Math.min(1, u * 1.12));
      tailPts.push([x, y, r, u]);
    }
    for (const [x, y, r] of tailPts) p.ell(x, y, r + 1, r + 1, COL.line);
    for (const [x, y, r, u] of tailPts) {
      const c = u > 0.72 ? COL.cream : u > 0.45 ? COL.furLight : COL.fur;
      p.ell(x, y, r, r, c);
    }

    // --- 3. cape (behind body) ----------------------------------------------------
    const flut = st === 'done' ? 2.2 : hover ? 1.2 : 0.7;
    const fSpeed = st === 'done' ? 9 : 2.4;
    const w1 = Math.round(Math.sin(t * fSpeed) * flut);
    const w2 = Math.round(Math.sin(t * fSpeed + 1.3) * flut);
    const capeOuter = [
      [19, 30 + dy], [45, 30 + dy],
      [50 + w1, 39 + dy], [54.5 + w1 * 2, 48 + dy + w2],
      [48 + w1, 52 + dy], [40 + w2, 51 + dy], [32, 54 + dy], [24 - w2, 51 + dy], [16 + w1, 52 + dy],
      [9.5 - w1 * 2, 48 + dy + w2], [14 - w1, 39 + dy],
    ];
    const capeInner = [
      [20.5, 31.5 + dy], [43.5, 31.5 + dy],
      [48.8 + w1, 39.5 + dy], [53 + w1 * 2, 47.4 + dy + w2],
      [47 + w1, 50.4 + dy], [40 + w2, 49.4 + dy], [32, 52.4 + dy], [24 - w2, 49.4 + dy], [17 + w1, 50.4 + dy],
      [11.4 - w1 * 2, 47.4 + dy + w2], [15.2 - w1, 39.5 + dy],
    ];
    p.poly(capeOuter, COL.line);
    p.poly(capeInner, COL.cape);
    // fold shadows
    p.poly([[44.5, 33 + dy], [47.5 + w1, 39 + dy], [51 + w1 * 2, 46.5 + dy + w2], [47 + w1, 49 + dy], [43.5, 41 + dy]], COL.capeShade);
    p.poly([[19, 33 + dy], [16 + w1, 39 + dy], [12.6 - w1 * 2, 46.5 + dy + w2], [16.4 + w1, 49 + dy], [20, 41 + dy]], COL.capeShade);
    // rim light
    p.poly([[16, 35 + dy], [18.4, 32 + dy], [18.6, 39 + dy], [15.4 - w1, 42 + dy]], COL.capeLight);

    // --- 4. body ---------------------------------------------------------------------
    p.ell(32, 42 + dy, 14.2, 12.5, COL.line);
    p.ell(32, 42 + dy, 13.2, 11.6, COL.fur);
    p.ell(36.4, 45.5 + dy, 8.8, 7.4, COL.furShade);
    p.ell(32, 45.2 + dy, 6.4, 7.3, COL.cream);
    p.ell(32, 50.4 + dy, 4.4, 2.0, COL.creamShade);

    // --- 5. haunches + feet ---------------------------------------------------------------
    for (const side of [-1, 1]) {
      const hx = 32 + side * 11.6;
      p.ell(hx, 47.6 + dy, 5.6, 5.8, COL.line);
      p.ell(hx, 47.6 + dy, 4.7, 4.9, COL.fur);
      p.ell(hx + side * 1.6, 49.6 + dy, 2.9, 2.7, COL.furShade);
      const fx = hx - side * 0.6;
      p.ell(fx, 51.8 + dy, 4.7, 2.5, COL.line);
      p.ell(fx, 51.8 + dy, 3.9, 1.8, COL.cream);
      p.rect(fx - 1.8, 52.2 + dy, 1, 1.6, COL.creamShade);
      p.rect(fx + 0.8, 52.2 + dy, 1, 1.6, COL.creamShade);
    }

    // --- 6. front legs / paws ---------------------------------------------------------------
    const tapL = st === 'typing' ? (Math.floor(t * 9) % 2 === 0 ? -1 : 0) : 0;
    const tapR = st === 'typing' ? (Math.floor(t * 9) % 2 === 0 ? 0 : -1) : 0;

    if (st === 'typing') {
      // legs tucked behind the keyboard
      for (const side of [-1, 1]) {
        const cx = 32 + side * 5.6;
        p.rect(cx - 4, 42 + dy, 8, 7, COL.line);
        p.rect(cx - 3, 42 + dy, 6, 7, COL.fur);
      }
    } else {
      for (const side of [-1, 1]) {
        const cx = 32 + side * 5.6;
        p.rect(cx - 4.2, 41 + dy, 8.4, 11, COL.line);
        p.rect(cx - 3.2, 41 + dy, 6.4, 11, COL.fur);
        if (st === 'thinking' && side === -1) continue; // left paw goes up to the chin
        p.ell(cx, 51.2 + dy, 4.7, 3.1, COL.line);
        p.ell(cx, 51.2 + dy, 3.8, 2.3, COL.cream);
        p.rect(cx - 2.4, 51.4 + dy, 0.9, 2, COL.creamShade);
        p.rect(cx + 1.5, 51.4 + dy, 0.9, 2, COL.creamShade);
      }
    }

    // --- 7. collar + tag ----------------------------------------------------------------------
    p.rect(21, 28.6 + dy, 22, 4.6, COL.line);
    p.rect(22, 29.2 + dy, 20, 3.0, COL.gold);
    p.rect(22, 31.4 + dy, 20, 0.8, COL.goldShade);
    p.ell(32, 32.1 + dy, 2.5, 2.6, COL.line);
    p.ell(32, 32.1 + dy, 2.0, 2.1, COL.gold);
    p.dot(31.4, 31.4 + dy, COL.steelLight);

    // --- 8. ears (behind head) -----------------------------------------------------------------
    const ear = perky ? EAR_PERKY : EAR_FLOPPY;
    for (const pts of [ear.outer, mirrorPts(ear.outer)]) p.poly(pts, COL.line);
    for (const pts of [ear.inner, mirrorPts(ear.inner)]) p.poly(pts, COL.furShade);
    // inner-ear fluff
    p.poly([[15.6, 17.5], [17.4, 14.6], [17.6, 18.8], [16.4, 20.4]], COL.fur, perky ? 0 : 0.55);
    p.poly(mirrorPts([[15.6, 17.5], [17.4, 14.6], [17.6, 18.8], [16.4, 20.4]]), COL.fur, perky ? 0 : 0.55);

    // --- 9. head -----------------------------------------------------------------------------------
    const hy = dy + breath;
    p.ell(32, 19.5 + hy, 14.4, 12.0, COL.line);
    p.ell(32, 19.5 + hy, 13.5, 11.0, COL.fur);
    // forehead light (mostly under the helmet)
    p.ell(29, 13 + hy, 7.4, 3.6, COL.furLight);
    // cheek fluff
    p.poly([[19.1, 22 + hy], [16.6, 25.4 + hy], [21, 27.4 + hy], [22.4, 24 + hy]], COL.fur);
    p.poly(mirrorPts([[19.1, 22 + hy], [16.6, 25.4 + hy], [21, 27.4 + hy], [22.4, 24 + hy]]), COL.fur);

    // muzzle
    p.ell(32, 24.5 + hy, 6.9, 5.3, COL.cream);
    p.ell(32, 28.6 + hy, 4.4, 1.3, COL.creamShade, { alpha: 0.7 });

    // nose
    p.ell(32, 21.8 + hy, 2.6, 2.0, COL.nose);
    p.rect(30.6, 20.9 + hy, 1.4, 1.0, COL.steelLight);

    // mouth
    if (happy) {
      p.ell(32, 26.1 + hy, 2.3, 1.9, COL.mouth);
      p.ell(32, 26.9 + hy, 1.4, 1.4, COL.tongue);
      p.rect(31.5, 26 + hy, 1, 2, COL.capeShade, 0.7);
    } else if (st === 'thinking') {
      // tiny "hmm" mouth — off-centre
      p.rect(30.4, 25.4 + hy, 3.2, 1, COL.mouth);
      p.dot(33.4, 25 + hy, COL.mouth);
    } else {
      p.rect(31.4, 23.3 + hy, 1.2, 2.0, COL.mouth);
      p.rect(29.6, 25.0 + hy, 1, 1, COL.mouth);
      p.rect(30.6, 25.7 + hy, 1.4, 1, COL.mouth);
      p.rect(32.2, 25.7 + hy, 1.4, 1, COL.mouth);
      p.rect(33.6, 25.0 + hy, 1, 1, COL.mouth);
    }

    // blush
    p.rect(21.4, 23.1 + hy, 3.6, 1.6, COL.pinkSoft);
    p.rect(39, 23.1 + hy, 3.6, 1.6, COL.pinkSoft);

    // --- 10. helmet (dome + brim + cheek guards) ---------------------------------------------------
    // dome
    p.ell(32, 13 + hy, 14.6, 8.4, COL.line, { yMax: 12.8 });
    p.ell(32, 13 + hy, 13.6, 7.4, COL.steel, { yMax: 12.2 });
    p.ell(27.4, 9.4 + hy, 4.6, 2.7, COL.steelLight, { yMax: 11.2 });
    p.ell(38.6, 10.6 + hy, 4.2, 2.8, COL.steelShade, { yMax: 12.2 });
    // brim
    p.rect(17, 12.4 + hy, 30, 4.0, COL.line);
    p.rect(18, 12.8 + hy, 28, 2.6, COL.gold);
    p.rect(18, 14.8 + hy, 28, 0.8, COL.goldShade);
    // rivets + gem
    p.dot(22.6, 13.4 + hy, COL.steelLight);
    p.dot(41.2, 13.4 + hy, COL.steelLight);
    p.rect(30.4, 12.7 + hy, 3.2, 2.4, COL.cape);
    p.dot(30.9, 13.1 + hy, COL.white);
    // cheek guards
    for (const side of [-1, 1]) {
      const gx = side === -1 ? 15.2 : 42.2;
      p.rect(gx, 13.8 + hy, 6.6, 9.4, COL.line);
      p.ell(gx + 3.3, 22.6 + hy, 3.3, 2.8, COL.line);
      p.rect(gx + 1, 14.4 + hy, 4.6, 8.4, COL.steel);
      p.ell(gx + 3.3, 22.2 + hy, 2.3, 1.9, COL.steel);
      p.rect(side === -1 ? gx + 4.6 : gx + 1, 14.6 + hy, 1.0, 7.6, COL.steelShade);
      p.dot(gx + 2.4, 17.6 + hy, COL.steelLight);
    }

    // --- 11. eyes (drawn over the face; hidden when the visor is down) ----------------------------
    if (!visorDown) {
      const eyeY = 19.4 + hy;
      for (const side of [-1, 1]) {
        const ex = 32 + side * 5.4;
        if (happy) {
          // happy "^" arch eyes — stamped pixel mask so the shape stays crisp
          const x0 = Math.round(ex) - 3;
          const y0 = Math.round(eyeY) - 1;
          for (let ry = 0; ry < HAPPY_EYE.length; ry++) {
            for (let rx = 0; rx < HAPPY_EYE[ry].length; rx++) {
              if (HAPPY_EYE[ry][rx] === '#') p.dot(x0 + rx, y0 + ry, COL.nose);
            }
          }
        } else if (blinking) {
          p.rect(ex - 2.5, eyeY + 0.6, 5, 1.3, COL.nose);
        } else {
          p.ell(ex + lkX, eyeY + lkY, 2.4, 2.9, COL.nose);
          p.rect(ex + lkX - 1.3, eyeY + lkY - 1.8, 1.4, 1.4, COL.white);
          p.rect(ex + lkX + 0.7, eyeY + lkY + 1.1, 1, 1, COL.glint2);
        }
      }
    }

    // --- 12. visor plate when "typing" -------------------------------------------------------------
    if (visorDown) {
      p.rect(17.6, 15.6 + hy, 28.8, 9.2, COL.line);
      p.ell(21.4, 24.2 + hy, 3.8, 2.6, COL.line);
      p.ell(42.6, 24.2 + hy, 3.8, 2.6, COL.line);
      p.rect(18.6, 16.2 + hy, 26.8, 7.6, COL.steel);
      p.ell(21.4, 23.4 + hy, 2.8, 1.8, COL.steel);
      p.ell(42.6, 23.4 + hy, 2.8, 1.8, COL.steel);
      p.rect(18.6, 23.2 + hy, 26.8, 0.8, COL.steelShade);
      // eye slit + glowing eyes
      p.rect(22.6, 18.4 + hy, 18.8, 2.6, COL.nose);
      p.rect(25.6, 19.0 + hy, 3.2, 1.5, COL.visorGlow);
      p.rect(35.4, 19.0 + hy, 3.2, 1.5, COL.visorGlow);
      p.dot(26.2, 19.2 + hy, COL.white);
      p.dot(36.0, 19.2 + hy, COL.white);
    }

    // --- 13. plume --------------------------------------------------------------------------------
    const plumeSway = Math.sin(t * (st === 'done' ? 10 : 2.6) + 0.5) * (st === 'done' ? 2.4 : 1.1);
    // when Joy jumps the feather streams back/down in the wind (also keeps it inside the frame)
    const plumeDrop = jump * 1.5;
    const pl = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const x = (1 - u) * (1 - u) * 31 + 2 * (1 - u) * u * 36 + u * u * (43 + plumeSway);
      const y =
        (1 - u) * (1 - u) * (6.8 + hy) +
        2 * (1 - u) * u * (2.6 + hy + plumeDrop * 0.55) +
        u * u * (5.0 + hy + plumeDrop + plumeSway * 0.4);
      const r = 2.5 - 1.5 * u;
      pl.push([x, y, r, u]);
    }
    for (const [x, y, r] of pl) p.ell(x, y, r + 0.9, r + 0.9, COL.line);
    for (const [x, y, r, u] of pl) p.ell(x, y, r, r, u > 0.6 ? COL.capeLight : COL.cape);

    // --- 14. thinking paw at the chin ----------------------------------------------------------------
    if (st === 'thinking' && !patting) {
      p.ell(25.2, 31.2 + dy, 3.4, 3.2, COL.line);
      p.ell(25.2, 31.2 + dy, 2.6, 2.4, COL.cream);
      p.dot(24.4, 30.2 + dy, COL.creamShade);
    }

    // --- 15. typing: keyboard + tapping paws + floating code -------------------------------------------
    if (st === 'typing') {
      const kx = 20.5;
      const ky = 48.6 + dy;
      p.rect(kx, ky, 29, 6.2, COL.line);
      p.rect(kx + 1, ky + 1, 27, 4.2, COL.keyboard);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 8; c++) {
          const kxn = kx + 2 + c * 3.2 + (r === 1 ? 1.2 : 0);
          const kyn = ky + 1.2 + r * 2.0;
          const pressed =
            (r === 0 && c % 2 === 0 && Math.floor(t * 9) % 2 === 0) ||
            (r === 1 && c % 2 === 1 && Math.floor(t * 9) % 2 === 1);
          p.rect(kxn, kyn + (pressed ? 0.5 : 0), 2.4, 1.5, pressed ? COL.gold : COL.key);
        }
      }
      for (const [cx, tap] of [[26.6, tapL], [37.4, tapR]]) {
        p.ell(cx, 48.2 + dy + tap, 4.4, 2.9, COL.line);
        p.ell(cx, 48.2 + dy + tap, 3.5, 2.1, COL.cream);
        p.rect(cx - 2.2, 48.3 + dy + tap, 0.9, 1.8, COL.creamShade);
        p.rect(cx + 1.3, 48.3 + dy + tap, 0.9, 1.8, COL.creamShade);
      }
      // floating code glyphs
      const glyphColors = ['#8de6a3', '#ffd166', '#8fc4ff', '#ff9fb3', '#c9a0ff', '#7fe1d6'];
      for (let i = 0; i < 7; i++) {
        const ph = ((t * 0.42 + i / 7) % 1 + 1) % 1;
        const gx = 22 + ((i * 9 + 3) % 24) + Math.sin(ph * 7 + i) * 1.4;
        const gy = 47 + dy - ph * 18;
        const a = ph < 0.15 ? ph / 0.15 : ph > 0.8 ? (1 - ph) / 0.2 : 1;
        const colr = glyphColors[i % glyphColors.length];
        if (i % 3 === 0) {
          p.rect(gx, gy, 2.2, 1.1, colr, 0.9 * a);
          p.rect(gx + 0.6, gy + 1.4, 1.1, 1.4, colr, 0.9 * a);
        } else if (i % 3 === 1) {
          p.rect(gx - 1.2, gy, 1.1, 1.1, colr, 0.9 * a);
          p.rect(gx, gy + 1.1, 1.1, 1.1, colr, 0.9 * a);
          p.rect(gx + 1.2, gy, 1.1, 1.1, colr, 0.9 * a);
        } else {
          p.rect(gx, gy, 2.4, 1.1, colr, 0.9 * a);
          p.rect(gx, gy + 1.6, 1.5, 1.1, colr, 0.9 * a);
        }
      }
    }

    // --- 16. shield (held on the viewer's left) ------------------------------------------------------------
    let shieldY = 34.5 + dy;
    if (st === 'done') shieldY = 27.4 + dy;
    const shieldX = st === 'done' ? 4.4 : 6.0;
    p.poly(offsetPts(SHIELD_OUTLINE, shieldX, shieldY), COL.line);
    p.poly(offsetPts(SHIELD_OUTER, shieldX, shieldY), COL.gold);
    p.poly(offsetPts(SHIELD_INNER, shieldX, shieldY), COL.blue);
    p.poly(offsetPts([[2.4, 3.0], [5.2, 3.0], [3.4, 8.2], [2.4, 8.2]], shieldX, shieldY), COL.blueLight);
    p.poly(offsetPts([[8.6, 9.2], [10.8, 9.2], [10.4, 11.6], [8.2, 11.6]], shieldX, shieldY), COL.blueShade);
    // emblem: little gold star
    p.ell(shieldX + 6.5, shieldY + 6.4, 2.2, 2.7, COL.gold);
    p.rect(shieldX + 6, shieldY + 4.6, 1.2, 3.6, COL.steelLight);
    p.rect(shieldX + 4.8, shieldY + 5.8, 3.6, 1.2, COL.steelLight);

    // --- 17. Daily Luck: fortune card held in both paws ------------------------------------------------------
    if (st === 'luck') {
      const cx = 32;
      const cy = 46.6 + dy;
      p.rect(cx - 7.6, cy - 7.6, 15.2, 13.4, COL.line);
      p.rect(cx - 6.6, cy - 6.6, 13.2, 11.4, COL.cream);
      p.rect(cx - 6.6, cy - 6.6, 13.2, 1.6, COL.gold);
      p.rect(cx - 6.6, cy - 5.0, 13.2, 0.7, COL.goldShade);
      for (let i = 0; i < 3; i++) {
        p.rect(cx - 4.6, cy - 2.6 + i * 2.2, i === 2 ? 4.5 : 7.2, 1.1, '#7d6b93');
      }
      p.ell(cx + 3.4, cy + 2.5, 1.9, 1.9, COL.cape);
      p.dot(cx + 2.9, cy + 2.0, COL.capeLight);
      // paws holding the card
      for (const side of [-1, 1]) {
        const px = cx + side * 7.8;
        p.ell(px, cy + 1.2, 2.7, 2.8, COL.line);
        p.ell(px, cy + 1.2, 2.0, 2.1, COL.cream);
        p.dot(px + side * 0.2, cy + 0.6, COL.creamShade);
      }
      // lucky sparkles (kept clear of the collar tag above the card)
      const pulse = 0.7 + 0.3 * Math.sin(t * 4.2);
      this._sparkle(cx + 10.2, cy - 8.6 + Math.sin(t * 3) * 0.8, 3.6 * pulse, COL.gold, 0.95);
      this._sparkle(cx - 2.8, cy - 10.0, 1.3, COL.steelLight, 0.55 + 0.35 * Math.sin(t * 3.4 + 1));
      this._sparkle(cx + 13.4, cy - 1.6, 1.5, COL.steelLight, 0.5 + 0.35 * Math.sin(t * 3.4 + 2.2));
    }

    // --- 18. Thinking: thought dots ---------------------------------------------------------------------------
    if (st === 'thinking' && !patting) {
      const dots = [[45.2, 11.4, 1.4], [50.2, 7.6, 2.0], [55.4, 4.2, 2.7]];
      dots.forEach(([x, y, r], i) => {
        const s = 0.88 + 0.12 * Math.sin(t * 4.2 - i * 0.9);
        p.ell(x, y + dy * 0.3, r * s + 0.8, r * s + 0.8, COL.line);
        p.ell(x, y + dy * 0.3, r * s, r * s, COL.steelLight);
      });
    }

    // --- 19. Done: sparkles ------------------------------------------------------------------------------------
    if (st === 'done') {
      const sp = [[9.5, 12.5, 2.6], [55.5, 15.5, 2.2], [6.5, 31, 1.8], [58.5, 30.5, 2.4], [24, 2.5, 2.2], [46, 2.5, 1.8]];
      sp.forEach(([x, y, r], i) => {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.6 + i * 1.1));
        this._sparkle(x, y + Math.sin(t * 2 + i) * 1.2, r * (0.7 + 0.3 * a), i % 2 ? COL.gold : COL.steelLight, a);
      });
    }

    // --- 20. pat hearts ------------------------------------------------------------------------------------------
    for (const h of this.hearts) {
      const a = Math.min(1, (h.life - h.age) / 0.35);
      const s = h.size;
      for (let ry = 0; ry < HEART_ROWS.length; ry++) {
        for (let rx = 0; rx < 5; rx++) {
          if (HEART_ROWS[ry][rx] === '#') {
            p.rect(h.x + rx * s, h.y + ry * s, s, s, h.color, a);
          }
        }
      }
      p.rect(h.x + s, h.y + s * 0, s, s, COL.white, a * 0.8);
    }
  }

  _sparkle(cx, cy, r, color, alpha) {
    const p = this.p;
    const b = Math.max(0.8, r * 0.6);
    p.rect(cx - b / 2, cy - r, b, r * 2, color, alpha);
    p.rect(cx - r, cy - b / 2, r * 2, b, color, alpha);
    if (r >= 2) {
      p.dot(cx - r * 0.9, cy - r * 0.9, color, alpha * 0.7);
      p.dot(cx + r * 0.9 - 1, cy - r * 0.9, color, alpha * 0.7);
      p.dot(cx - r * 0.9, cy + r * 0.9 - 1, color, alpha * 0.7);
      p.dot(cx + r * 0.9 - 1, cy + r * 0.9 - 1, color, alpha * 0.7);
    }
    p.rect(cx - b, cy - b, b * 2, b * 2, COL.white, alpha);
  }
}
