/**
 * Sakuga VFX button engine (without manga SFX lettering).
 *
 * Adapted from Sakuga VFX (core.js & button/button.js) by Justin Finkelman
 * https://finktheartist.tech/sakuga-vfx
 * https://github.com/finktheartist/sakuga-vfx
 *
 * MIT License — Copyright (c) 2026 Justin Finkelman
 *
 * Adaptations for this portfolio:
 * - Omits all traced Japanese SFX lettering paths (ドン!, カチッ, etc.).
 * - Runs on native semantic <button> / <a> elements without replacing their
 *   resting appearance or requiring Shadow DOM custom elements.
 * - Stops the requestAnimationFrame loop completely (0% idle CPU/GPU) whenever
 *   no springs, timers, or canvas particles are active.
 * - Supports viewport-fixed buttons (sticky header, floating back-to-top) and
 *   edge-aware secondary tick placement so effects never clip off-screen.
 */

export const TAU = Math.PI * 2;

export const SAKUGA_PALETTE = {
  fill: '#ffffff',
  shade: '#b8b3ff',
  line: '#5a4fd8',
  accent: '#ff5fa8',
  ink: '#1d1a4a',
} as const;

export const SAKUGA_IMPACT_MS = 190;
export const SAKUGA_HERO_SCROLL_DELAY_MS = 180;

export type SakugaButtonVariant = 'primary' | 'secondary';

export interface SakugaButtonOptions {
  variant: SakugaButtonVariant;
  /** Keep front-canvas particles anchored in viewport coordinates (for position: fixed controls). */
  fixed?: boolean;
  /** Optional behind-the-button canvas element for the primary impact burst. */
  backCanvas?: HTMLCanvasElement | null;
}

export interface PointRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SecondaryTickAnchor {
  fx: number;
  fy: number;
  offsetX: number;
  offsetY: number;
  dir: number;
}

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function rnd(a = 1, b?: number): number {
  return b === undefined ? Math.random() * a : a + Math.random() * (b - a);
}

export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function easeInCubic(t: number): number {
  return t * t * t;
}

export function easeOutBack(t: number): number {
  return 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
}

export class Spring {
  x: number;
  v: number;
  to: number;
  k: number;
  d: number;

  constructor(x = 0, k = 300, d = 20) {
    this.x = x;
    this.v = 0;
    this.to = x;
    this.k = k;
    this.d = d;
  }

  step(dt: number): number {
    if (!(dt > 0)) return this.x;
    const steps = Math.ceil(dt / 0.008);
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.v += (-this.k * (this.x - this.to) - this.d * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}

export function isSpringSettled(
  spring: Pick<Spring, 'x' | 'v' | 'to'>,
  posTolerance = 0.001,
  velTolerance = 0.01
): boolean {
  return (
    Math.abs(spring.x - spring.to) < posTolerance &&
    Math.abs(spring.v) < velTolerance
  );
}

export function formatSquashTransform(
  y: number,
  pop: number,
  tilt: number,
  wide: number,
  atRest: boolean
): string {
  if (atRest) return '';
  const scaleX = (1 + (1 - y) * wide) * pop;
  const scaleY = y * pop;
  return `rotate(${tilt.toFixed(3)}deg) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
}

/**
 * Picks a visible corner & fan direction for secondary button ticks so buttons
 * hugging the top header or right viewport edge never launch ticks off-screen.
 */
export function resolveSecondaryTickAnchor(
  rect: { top: number; right: number; bottom: number; left: number },
  viewportWidth: number,
  viewportHeight: number
): SecondaryTickAnchor {
  const nearTop = rect.top < 36;
  const nearRight = viewportWidth - rect.right < 32;
  const nearBottom = viewportHeight - rect.bottom < 36;

  if (nearTop && !nearBottom) {
    return nearRight
      ? { fx: 0, fy: 1, offsetX: 8, offsetY: 4, dir: Math.PI - 1.05 }
      : { fx: 1, fy: 1, offsetX: -8, offsetY: 4, dir: 1.05 };
  }

  if (nearRight) {
    return { fx: 0, fy: 0, offsetX: 8, offsetY: -4, dir: -Math.PI + 1.05 };
  }

  return { fx: 1, fy: 0, offsetX: -8, offsetY: -4, dir: -1.05 };
}

type DrawCallback = (
  ctx: CanvasRenderingContext2D,
  progress: number,
  elapsed: number,
  dt: number
) => void;

interface Particle {
  t: number;
  life: number;
  fixed: boolean;
  dead?: boolean;
  draw: DrawCallback;
}

interface Layer {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  live: Particle[];
  dirty: boolean;
  isFront: boolean;
}

interface ScheduledTimer {
  at: number;
  fn: () => void;
}

/** Return true to keep stepping on the next frame, false when settled. */
type Stepper = (dt: number) => boolean;

class SakugaRuntime {
  private now = 0;
  private lastFrameMs = 0;
  private running = false;
  private rafId = 0;
  private dpr = 1;
  private resizeBound = false;

  private readonly front: Layer = {
    canvas: null,
    ctx: null,
    live: [],
    dirty: false,
    isFront: true,
  };

  private readonly layers: Layer[] = [this.front];
  private readonly steppers = new Set<Stepper>();
  private readonly timers: ScheduledTimer[] = [];

  get isRunning(): boolean {
    return this.running;
  }

  get activeParticleCount(): number {
    let count = 0;
    for (const layer of this.layers) count += layer.live.length;
    return count;
  }

  get activeStepperCount(): number {
    return this.steppers.size;
  }

  get pendingTimerCount(): number {
    return this.timers.length;
  }

  private ensureFront(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!this.front.canvas && document.body) {
      const canvas = document.createElement('canvas');
      canvas.className = 'sakuga-fx';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.append(canvas);
      this.front.canvas = canvas;
      this.front.ctx = canvas.getContext('2d');
      this.resizeFront();
    }
    if (!this.resizeBound) {
      this.resizeBound = true;
      window.addEventListener('resize', this.resizeFront, { passive: true });
    }
  }

  private readonly resizeFront = (): void => {
    if (typeof window === 'undefined') return;
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (this.front.canvas) {
      this.front.canvas.width = Math.round(window.innerWidth * this.dpr);
      this.front.canvas.height = Math.round(window.innerHeight * this.dpr);
    }
  };

  registerBackLayer(canvas: HTMLCanvasElement): Layer {
    if (typeof window !== 'undefined') {
      this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    }
    const layer: Layer = {
      canvas,
      ctx: canvas.getContext('2d'),
      live: [],
      dirty: false,
      isFront: false,
    };
    this.layers.push(layer);
    return layer;
  }

  unregisterBackLayer(layer: Layer): void {
    layer.live = [];
    layer.dirty = false;
    const idx = this.layers.indexOf(layer);
    if (idx > 0) this.layers.splice(idx, 1);
  }

  addParticle(
    life: number,
    draw: DrawCallback,
    options?: { layer?: Layer; fixed?: boolean }
  ): Particle {
    const layer = options?.layer ?? this.front;
    const particle: Particle = {
      t: 0,
      life,
      fixed: Boolean(options?.fixed && layer.isFront),
      draw,
    };
    if (layer.isFront) this.ensureFront();
    layer.live.push(particle);
    this.start();
    return particle;
  }

  later(ms: number, fn: () => void): void {
    this.timers.push({ at: this.now + ms / 1000, fn });
    this.start();
  }

  wakeStepper(stepper: Stepper): void {
    this.steppers.add(stepper);
    this.start();
  }

  removeStepper(stepper: Stepper): void {
    this.steppers.delete(stepper);
  }

  advance(dt: number): void {
    this.now += dt;

    if (this.timers.length > 0) {
      const due = this.timers
        .filter((entry) => entry.at <= this.now)
        .sort((a, b) => a.at - b.at);
      if (due.length > 0) {
        for (const entry of due) {
          const idx = this.timers.indexOf(entry);
          if (idx !== -1) this.timers.splice(idx, 1);
        }
        for (const entry of due) entry.fn();
      }
    }

    for (const stepper of [...this.steppers]) {
      const keepGoing = stepper(dt);
      if (!keepGoing) this.steppers.delete(stepper);
    }

    this.renderLayers(dt);
  }

  private renderLayers(dt: number): void {
    const scrollX = typeof window !== 'undefined' ? window.scrollX : 0;
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;

    for (let i = this.layers.length - 1; i >= 0; i--) {
      const layer = this.layers[i];
      if (layer.live.length === 0 && !layer.dirty) continue;

      if (!layer.canvas || !layer.ctx) {
        layer.live = layer.live.filter((p) => !p.dead && (p.t += dt) < p.life);
        layer.dirty = layer.live.length > 0;
        continue;
      }

      let ox = scrollX;
      let oy = scrollY;

      if (!layer.isFront) {
        if (!layer.canvas.isConnected) {
          layer.live = [];
          layer.dirty = false;
          continue;
        }
        const rect = layer.canvas.getBoundingClientRect();
        const width = Math.round(rect.width * this.dpr);
        const height = Math.round(rect.height * this.dpr);
        if (width <= 0 || height <= 0) {
          layer.live = layer.live.filter((p) => !p.dead && (p.t += dt) < p.life);
          layer.dirty = layer.live.length > 0;
          continue;
        }
        if (layer.canvas.width !== width) layer.canvas.width = width;
        if (layer.canvas.height !== height) layer.canvas.height = height;
        ox += rect.left;
        oy += rect.top;
      }

      const ctx = layer.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, layer.canvas.width / this.dpr, layer.canvas.height / this.dpr);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      layer.live = layer.live.filter((p) => !p.dead && (p.t += dt) < p.life);
      for (const p of layer.live) {
        ctx.save();
        if (!p.fixed) ctx.translate(-ox, -oy);
        p.draw(ctx, p.t / p.life, p.t, dt);
        ctx.restore();
      }

      layer.dirty = layer.live.length > 0;
    }
  }

  private isIdle(): boolean {
    return (
      this.steppers.size === 0 &&
      this.timers.length === 0 &&
      this.layers.every((layer) => layer.live.length === 0 && !layer.dirty)
    );
  }

  private readonly loop = (ms: number): void => {
    if (!this.running) return;
    const dt = clamp((ms - this.lastFrameMs) / 1000, 0, 0.034);
    this.lastFrameMs = ms;
    this.advance(dt);
    if (this.isIdle()) {
      this.running = false;
      this.rafId = 0;
      return;
    }
    this.rafId = window.requestAnimationFrame(this.loop);
  };

  private start(): void {
    if (this.running || typeof window === 'undefined') return;
    this.running = true;
    this.lastFrameMs = performance.now();
    this.rafId = window.requestAnimationFrame(this.loop);
  }
}

let sharedRuntime: SakugaRuntime | null = null;

function getRuntime(): SakugaRuntime {
  if (!sharedRuntime) sharedRuntime = new SakugaRuntime();
  return sharedRuntime;
}

// ───────── Cel-shaded drawing primitives (adapted from Sakuga VFX core.js) ─────────

function drawBlob(
  ctx: CanvasRenderingContext2D,
  circles: Array<[number, number, number]>,
  lineWidth = 1.5,
  { lx = -1, arcs = false, deep = 1 } = {}
): void {
  const path = new Path2D();
  for (const [x, y, r] of circles) {
    if (r > 0.3) {
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, TAU);
    }
  }

  ctx.save();
  ctx.lineWidth = lineWidth * 2;
  ctx.strokeStyle = SAKUGA_PALETTE.line;
  ctx.stroke(path);
  ctx.restore();

  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = SAKUGA_PALETTE.shade;
  ctx.fillRect(-1e4, -1e4, 2e4, 2e4);

  const baseRadius = circles[0] ? circles[0][2] : 8;
  ctx.save();
  ctx.translate(lx * baseRadius * 0.2 * deep, -baseRadius * 0.26 * deep);
  ctx.fillStyle = SAKUGA_PALETTE.fill;
  ctx.fill(path);
  ctx.restore();

  if (arcs) {
    ctx.strokeStyle = SAKUGA_PALETTE.line;
    ctx.lineWidth = lineWidth * 0.75;
    ctx.beginPath();
    for (const [x, y, rr] of circles) {
      if (rr > 3) {
        ctx.moveTo(x + Math.cos(-2.7) * rr, y + Math.sin(-2.7) * rr);
        ctx.arc(x, y, rr, -2.7, -0.5);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawShadedShape(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  lineWidth = 1.5,
  offset = 3,
  fill: string = SAKUGA_PALETTE.fill
): void {
  ctx.save();
  ctx.lineWidth = lineWidth * 2;
  ctx.strokeStyle = SAKUGA_PALETTE.line;
  ctx.stroke(path);
  ctx.restore();

  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = SAKUGA_PALETTE.shade;
  ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
  ctx.translate(-offset * 0.7, -offset);
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.restore();
}

function spawnPuff(
  rt: SakugaRuntime,
  x: number,
  y: number,
  {
    n = 5,
    size = 13,
    vx = 0,
    vy = -18,
    life = 0.8,
    spread = 1,
    fixed = false,
  } = {}
): void {
  const lobes = Array.from({ length: n }, (_, i) => ({
    a: (i / n) * TAU + rnd(0.6),
    d: rnd(0.25, 0.9) * size * spread,
    r: rnd(0.55, 1) * size,
    ph: rnd(TAU),
    sp: rnd(0.6, 1.3),
  }));
  lobes.unshift({ a: 0, d: 0, r: size, ph: 0, sp: 1 });

  rt.addParticle(
    life,
    (ctx, k, t) => {
      const grow = easeOutBack(clamp(t / 0.22));
      const die = 1 - easeInCubic(clamp((k - 0.55) / 0.45));
      const px = x + vx * easeOutCubic(k) * life;
      const py = y + vy * easeOutCubic(k) * life;

      drawBlob(
        ctx,
        lobes.map((l) => [
          px + Math.cos(l.a + t * 0.9 * l.sp) * l.d * (0.5 + easeOutCubic(k) * 0.9),
          py +
            Math.sin(l.a + t * 0.9 * l.sp) * l.d * (0.5 + easeOutCubic(k) * 0.9) -
            easeOutCubic(k) * 5 * l.sp,
          l.r * grow * die * (1 + Math.sin(t * 9 + l.ph) * 0.05),
        ]),
        1.5,
        { lx: 0.5, arcs: size > 6.5, deep: 1.5 }
      );
    },
    { fixed }
  );
}

function spawnBurst(
  rt: SakugaRuntime,
  x: number,
  y: number,
  {
    r = 44,
    spikes = 13,
    life = 0.34,
    layer,
    fixed = false,
  }: { r?: number; spikes?: number; life?: number; layer?: Layer; fixed?: boolean } = {}
): void {
  const jitter = Array.from({ length: spikes * 2 }, (_, i) =>
    i % 2 ? rnd(0.34, 0.5) : rnd(0.75, 1.15)
  );
  const rot = rnd(TAU);
  const pins = Array.from({ length: 8 }, (_, i) => ({
    a: (i / 8) * TAU + rnd(0.5),
    l: rnd(1.25, 1.75),
    w: rnd(0.03, 0.055),
  }));

  const buildStar = (radius: number, turn: number, inner = 1): Path2D => {
    const path = new Path2D();
    jitter.forEach((m, i) => {
      const angle = rot + turn + (i / jitter.length) * TAU;
      const rr = radius * (i % 2 ? m * inner : m);
      const px = x + Math.cos(angle) * rr;
      const py = y + Math.sin(angle) * rr;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    });
    path.closePath();
    return path;
  };

  rt.addParticle(
    life,
    (ctx, k) => {
      const R = r * easeOutCubic(clamp(k / 0.3));
      const hollow = 1 + easeInCubic(clamp((k - 0.35) / 0.65)) * 1.3;
      const r0 = R * 0.6 * Math.min(1.9, hollow);

      ctx.save();
      ctx.fillStyle = SAKUGA_PALETTE.accent;
      ctx.beginPath();
      for (const pin of pins) {
        const len = R * pin.l;
        if (len <= r0) continue;
        ctx.moveTo(x + Math.cos(pin.a - pin.w) * r0, y + Math.sin(pin.a - pin.w) * r0);
        ctx.lineTo(x + Math.cos(pin.a) * len, y + Math.sin(pin.a) * len);
        ctx.lineTo(x + Math.cos(pin.a + pin.w) * r0, y + Math.sin(pin.a + pin.w) * r0);
      }
      ctx.fill();
      ctx.restore();

      const bigStar = buildStar(R * 1.16, 0.19, hollow);
      ctx.save();
      ctx.fillStyle = SAKUGA_PALETTE.shade;
      ctx.fill(bigStar);
      ctx.strokeStyle = SAKUGA_PALETTE.line;
      ctx.lineWidth = 1.2;
      ctx.stroke(bigStar);
      ctx.restore();

      drawShadedShape(ctx, buildStar(R * 0.84, 0, hollow), 1.4, 3);
    },
    { layer, fixed }
  );
}

function spawnShards(
  rt: SakugaRuntime,
  x: number,
  y: number,
  {
    n = 7,
    speed = 190,
    size = 5,
    life = 0.75,
    dir = -Math.PI / 2,
    arc = Math.PI,
    grav = 420,
    fixed = false,
  } = {}
): void {
  const baseShape: Array<[number, number]> = [
    [-1.4, 0.1],
    [-0.6, -0.7],
    [1.2, -0.45],
    [1.5, 0.15],
    [0.4, 0.75],
  ];

  for (let i = 0; i < n; i++) {
    const angle = dir + rnd(-arc, arc) / 2;
    const velocity = speed * rnd(0.5, 1.15);
    const scale = size * rnd(0.6, 1.4);
    const spin = rnd(-7, 7);
    const pts = baseShape.map(([px, py]): [number, number] => [
      px * rnd(0.8, 1.2),
      py * rnd(0.8, 1.2),
    ]);

    rt.addParticle(
      life * rnd(0.7, 1),
      (ctx, k, t) => {
        const px = x + Math.cos(angle) * velocity * t;
        const py = y + Math.sin(angle) * velocity * t + grav * t * t;
        const sc = scale * (1 - easeInCubic(clamp((k - 0.6) / 0.4)));
        if (sc <= 0.1) return;

        ctx.translate(px, py);
        ctx.rotate(spin * t + angle);
        const path = new Path2D();
        pts.forEach(([u, w], idx) => {
          if (idx === 0) path.moveTo(u * sc, w * sc);
          else path.lineTo(u * sc, w * sc);
        });
        path.closePath();
        drawShadedShape(ctx, path, 1.1, sc * 0.45, SAKUGA_PALETTE.fill);

        if (sc > 2.5) {
          ctx.strokeStyle = SAKUGA_PALETTE.line;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(pts[1][0] * sc, pts[1][1] * sc);
          ctx.lineTo(pts[4][0] * sc, pts[4][1] * sc);
          ctx.stroke();
        }
      },
      { fixed }
    );
  }
}

function spawnLines(
  rt: SakugaRuntime,
  x: number,
  y: number,
  { n = 7, dir = Math.PI, len = 46, spread = 26, life = 0.3, fixed = false } = {}
): void {
  for (let i = 0; i < n; i++) {
    const offset = rnd(-spread, spread);
    const length = len * rnd(0.5, 1.3);
    const delay = rnd(0, 0.25);
    const width = rnd(1, 2.6);

    rt.addParticle(
      life,
      (ctx, k) => {
        const kk = clamp((k - delay) / (1 - delay));
        if (kk <= 0) return;
        const a = easeOutCubic(kk);
        const b = easeInCubic(kk);
        const px = x - Math.sin(dir) * offset;
        const py = y + Math.cos(dir) * offset;
        ctx.strokeStyle = SAKUGA_PALETTE.line;
        ctx.lineWidth = width * (1 - b);
        ctx.beginPath();
        ctx.moveTo(
          px + Math.cos(dir) * length * b * 1.4,
          py + Math.sin(dir) * length * b * 1.4
        );
        ctx.lineTo(
          px + Math.cos(dir) * length * (0.2 + a * 1.2),
          py + Math.sin(dir) * length * (0.2 + a * 1.2)
        );
        ctx.stroke();
      },
      { fixed }
    );
  }
}

function spawnTicks(
  rt: SakugaRuntime,
  x: number,
  y: number,
  { n = 3, r = 16, len = 9, dir = -0.9, life = 0.4, fan = 0.42, fixed = false } = {}
): void {
  rt.addParticle(
    life,
    (ctx, k) => {
      const a = easeOutCubic(clamp(k / 0.5));
      const b = easeInCubic(clamp((k - 0.4) / 0.6));
      ctx.save();
      ctx.fillStyle = SAKUGA_PALETTE.accent;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const angle = dir + (i - (n - 1) / 2) * fan;
        const r0 = r + len * b * 1.25;
        const r1 = r + len * a * 1.25;
        const hw = 0.07 + 2.2 / (r1 + 8);
        if (r1 - r0 < 0.6) continue;
        ctx.moveTo(x + Math.cos(angle) * r0, y + Math.sin(angle) * r0);
        ctx.lineTo(x + Math.cos(angle - hw) * r1, y + Math.sin(angle - hw) * r1);
        ctx.lineTo(x + Math.cos(angle + hw) * r1, y + Math.sin(angle + hw) * r1);
        ctx.closePath();
      }
      ctx.fill();
      ctx.restore();
    },
    { fixed }
  );
}

function spawnDonut(
  rt: SakugaRuntime,
  x: number,
  y: number,
  { r = 20, vx = 30, vy = -50, life = 1, tilt = -0.25, fixed = false } = {}
): void {
  const phase = rnd(TAU);
  rt.addParticle(
    life,
    (ctx, k, t) => {
      const scale =
        easeOutBack(clamp(t / 0.22)) * (1 - easeInCubic(clamp((k - 0.6) / 0.4)));
      if (scale < 0.03) return;
      const px = x + vx * easeOutCubic(k) * life;
      const py = y + vy * easeOutCubic(k) * life;
      const hole = 0.42 + 0.22 * k;
      const path = new Path2D();

      for (const [mult, bump] of [
        [1, 0.09],
        [hole, 0.05],
      ] as const) {
        for (let i = 0; i <= 48; i++) {
          const angle = (i / 48) * TAU;
          const rr = r * scale * mult * (1 + bump * Math.sin(angle * 9 + phase + t * 2));
          const ex = Math.cos(angle) * rr;
          const ey = Math.sin(angle) * rr * 0.52;
          const rx = px + ex * Math.cos(tilt) - ey * Math.sin(tilt);
          const ry = py + ex * Math.sin(tilt) + ey * Math.cos(tilt);
          if (i === 0) path.moveTo(rx, ry);
          else path.lineTo(rx, ry);
        }
      }

      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = SAKUGA_PALETTE.line;
      ctx.stroke(path);
      ctx.restore();

      ctx.save();
      ctx.clip(path, 'evenodd');
      ctx.fillStyle = SAKUGA_PALETTE.shade;
      ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
      ctx.translate(r * 0.06, -r * 0.2);
      ctx.fillStyle = SAKUGA_PALETTE.fill;
      ctx.fill(path, 'evenodd');
      ctx.restore();
    },
    { fixed }
  );
}

function spawnWobble(
  rt: SakugaRuntime,
  x: number,
  y: number,
  { dir = 1, r = 16, life = 0.45, fixed = false } = {}
): void {
  rt.addParticle(
    life,
    (ctx, k) => {
      const lw = 2.2 * (1 - k);
      if (lw < 0.2) return;
      ctx.strokeStyle = SAKUGA_PALETTE.line;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (const delta of [0, 7]) {
        const rr = r + delta + easeOutCubic(k) * 8;
        const centerAngle = dir > 0 ? 0 : Math.PI;
        ctx.moveTo(
          x - dir * r + Math.cos(centerAngle - 0.45) * rr,
          y + Math.sin(centerAngle - 0.45) * rr
        );
        ctx.arc(x - dir * r, y, rr, centerAngle - 0.45, centerAngle + 0.45);
      }
      ctx.stroke();
    },
    { fixed }
  );
}

// ───────── Element attachment ─────────

function measurePoint(
  el: HTMLElement,
  fx = 0.5,
  fy = 0.5,
  fixed = false
): PointRect {
  const rect = el.getBoundingClientRect();
  const ox = fixed ? 0 : window.scrollX;
  const oy = fixed ? 0 : window.scrollY;
  return {
    x: rect.left + ox + rect.width * fx,
    y: rect.top + oy + rect.height * fy,
    w: rect.width,
    h: rect.height,
  };
}

function isElementDisabled(el: HTMLElement): boolean {
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return true;
  return el.getAttribute('aria-disabled') === 'true';
}

/**
 * Attaches Sakuga VFX spring physics and drawn Canvas 2D impact effects
 * (without Japanese SFX lettering) to an existing button or link element.
 * Returns a cleanup function that removes listeners and restores clean state.
 */
export function attachSakugaButton(
  el: HTMLElement,
  options: SakugaButtonOptions
): () => void {
  const rt = getRuntime();
  const isPrimary = options.variant === 'primary';
  const fixed = Boolean(options.fixed);

  const low = isPrimary ? 0.5 : 0.72;
  const wide = isPrimary ? 0.24 : 0.3;

  const s = new Spring(1, 520, 15);
  const pop = new Spring(1, 300, 12);
  const tilt = new Spring(0, 260, 10);

  const backLayer =
    isPrimary && options.backCanvas ? rt.registerBackLayer(options.backCanvas) : undefined;

  let seq = 0;

  const stepper: Stepper = (dt) => {
    if (!el.isConnected) return false;
    const y = s.step(dt);
    const p = pop.step(dt);
    const r = tilt.step(dt);

    const settled =
      isSpringSettled(s, 0.001, 0.01) &&
      isSpringSettled(pop, 0.001, 0.01) &&
      isSpringSettled(tilt, 0.02, 0.05);

    const atRest = settled && s.to === 1 && pop.to === 1 && tilt.to === 0;
    el.style.transform = formatSquashTransform(y, p, r, wide, atRest);

    return !settled;
  };

  const wake = () => rt.wakeStepper(stepper);

  const onPointerDown = (event: PointerEvent) => {
    if (isElementDisabled(el)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    s.to = low;
    wake();

    if (isPrimary) {
      const c = measurePoint(el, 0.5, 0.5, fixed);
      spawnTicks(rt, c.x, c.y - c.h / 2 - 6, {
        dir: -Math.PI / 2,
        n: 3,
        r: 4,
        len: 14,
        fan: 0.5,
        fixed,
      });
      spawnWobble(rt, c.x - c.w / 2 - 6, c.y, { dir: -1, r: 10, life: 0.3, fixed });
      spawnWobble(rt, c.x + c.w / 2 + 6, c.y, { dir: 1, r: 10, life: 0.3, fixed });
      spawnLines(rt, c.x, c.y + c.h / 2 + 10, {
        n: 3,
        dir: 0,
        len: 16,
        spread: 0.1,
        life: 0.25,
        fixed,
      });
    }
  };

  const onRelease = () => {
    if (s.to !== 1) {
      s.to = 1;
      wake();
    }
  };

  const onClick = () => {
    if (isElementDisabled(el)) return;
    s.to = 1;

    if (!isPrimary) {
      s.x = Math.min(s.x, 0.8);
      s.v += 4;
      wake();

      const rect = el.getBoundingClientRect();
      const anchor = resolveSecondaryTickAnchor(
        rect,
        window.innerWidth,
        window.innerHeight
      );
      const c = measurePoint(el, anchor.fx, anchor.fy, fixed);
      spawnTicks(rt, c.x + anchor.offsetX, c.y + anchor.offsetY, {
        dir: anchor.dir,
        n: 3,
        r: 5,
        len: 17,
        fan: 0.36,
        life: 0.5,
        fixed,
      });
      return;
    }

    // Primary impact reaction (exact Sakuga VFX sequence minus ドン! lettering)
    const c = measurePoint(el, 0.5, 0.5, fixed);
    const n = ++seq;

    s.x = Math.min(s.x, 0.6);
    pop.x = 1.24;
    tilt.x = -5;
    wake();

    el.setAttribute('data-sakuga-impact', 'true');
    rt.later(SAKUGA_IMPACT_MS, () => {
      if (n === seq && el.isConnected) {
        el.removeAttribute('data-sakuga-impact');
      }
    });

    spawnBurst(rt, c.x, c.y, {
      r: 98,
      spikes: 17,
      life: 0.48,
      layer: backLayer,
      fixed,
    });
    spawnShards(rt, c.x, c.y, {
      n: 11,
      speed: 260,
      size: 9,
      life: 0.95,
      arc: TAU,
      grav: 300,
      fixed,
    });

    const corners: Array<[number, number]> = [
      [-1, -0.5],
      [1, -1],
      [-1, 0.9],
      [1, 1],
    ];
    for (const [dx, dy] of corners) {
      spawnPuff(rt, c.x + dx * (c.w / 2 + 6), c.y + dy * 26, {
        size: rnd(12, 16),
        n: 5,
        vx: dx * 46,
        vy: dy * 30 - 6,
        life: rnd(0.75, 1.05),
        fixed,
      });
    }

    const leftTickOffset = Math.max(96, c.w / 2 + 22);
    const rightTickOffset = Math.max(110, c.w / 2 + 30);
    spawnTicks(rt, c.x - leftTickOffset, c.y - 70, {
      dir: -2.4,
      n: 2,
      r: 4,
      len: 22,
      life: 0.45,
      fixed,
    });
    spawnTicks(rt, c.x + rightTickOffset, c.y - 60, {
      dir: -0.7,
      n: 2,
      r: 4,
      len: 22,
      life: 0.45,
      fixed,
    });

    rt.later(200, () => {
      if (n !== seq || !el.isConnected) return;
      s.x = 1.22;
      wake();

      spawnWobble(rt, c.x - c.w / 2 - 8, c.y, { dir: -1, fixed });
      spawnWobble(rt, c.x + c.w / 2 + 8, c.y, { dir: 1, fixed });
      spawnDonut(rt, c.x + 6, c.y - 44, {
        r: 30,
        vx: 22,
        vy: -52,
        life: 1.25,
        fixed,
      });
      rt.later(90, () =>
        spawnDonut(rt, c.x + 54, c.y - 50, {
          r: 18,
          vx: 34,
          vy: -40,
          life: 1.1,
          fixed,
        })
      );
      rt.later(170, () =>
        spawnDonut(rt, c.x + 86, c.y - 46, {
          r: 10,
          vx: 40,
          vy: -30,
          life: 0.95,
          fixed,
        })
      );
      spawnShards(rt, c.x - 30, c.y + 30, {
        n: 2,
        speed: 20,
        size: 6,
        dir: Math.PI / 2,
        arc: 1,
        grav: 380,
        fixed,
      });
      spawnShards(rt, c.x + 34, c.y + 30, {
        n: 2,
        speed: 20,
        size: 6,
        dir: Math.PI / 2,
        arc: 1,
        grav: 380,
        fixed,
      });
    });
  };

  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('pointerup', onRelease);
  el.addEventListener('pointerleave', onRelease);
  el.addEventListener('pointercancel', onRelease);
  el.addEventListener('blur', onRelease);
  el.addEventListener('click', onClick);

  return () => {
    seq++;
    rt.removeStepper(stepper);
    if (backLayer) rt.unregisterBackLayer(backLayer);
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('pointerup', onRelease);
    el.removeEventListener('pointerleave', onRelease);
    el.removeEventListener('pointercancel', onRelease);
    el.removeEventListener('blur', onRelease);
    el.removeEventListener('click', onClick);
    el.removeAttribute('data-sakuga-impact');
    el.style.transform = '';
  };
}

/** Factory exported for unit testing clock/particle lifecycle without touching the global DOM. */
export function createSakugaRuntimeForTest(): SakugaRuntime {
  return new SakugaRuntime();
}
