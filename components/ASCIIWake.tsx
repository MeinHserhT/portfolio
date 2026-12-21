'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import {
  BADMINTON_FIELD_ASPECT,
  sampleBadmintonField,
} from '@/lib/hero-badminton-field';

/* == ASCII wake ===========================================
   Adapted from Bencho's AsciiWake by Lorenzo Cabra
   https://bencho.dev/blocks/ascii-wake (MIT License, https://bencho.dev/licence)

   A badminton jump-smash silhouette drawn in ink dots, the dots
   varying with directional studio shading like a halftone. The
   pointer drags a wake through it: right under the hand the
   characters thicken to their densest and stay that way while
   the hand rests, and along the path it came from they thin back
   out, @ to # to + to a dot, as the wake cools. The glyphs lean
   toward the hand while it is near. Press and a ring goes out
   from the press.

   -- A GRID OF NUMBERS, THEN A RAMP -----------------------
   Every cell holds one number. The hand adds to it along the
   line it moved, so a fast stroke leaves no gaps; every frame
   the whole grid cools by the same fraction. The number picks a
   character off a ramp of glyphs, lightest to densest. That is
   the whole effect -- the same field-then-palette idea as the
   Heat map, with characters where the heat map has colours.

   -- THE SHIMMER ------------------------------------------
   A cell that is in the wake picks its glyph with a little
   noise, re-dealt every few frames, so the warm part of the wake
   flickers between neighbouring characters the way a terminal
   redraw does. The cold field never flickers. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* lightest to densest; the first is always a blank */
export const RAMPS = {
  Classic: [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'],
  Blocks: [' ', '·', '░', '▒', '▓', '█'],
  Dots: [' ', '·', '•', '●'],
  Binary: [' ', '.', ':', '0', '1'],
} as const;

/* the face is the system's own monospace -- nothing downloaded */
const MONO = `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace`;

/* below this much heat a cell is the field: a dot */
const COLD = 0.04;
/* how long a press's ring takes to spread and fade, s */
const RING_S = 2.2;

const ACTIVE_ALPHA = 0.18;
const MOBILE_BREAKPOINT = 640;
const DESKTOP_BREAKPOINT = 1024;
const CONTENT_MAX_WIDTH = 1160;
const CONTENT_GUTTER = 32;
const TOP_NAV_HEIGHT = 68;
const MAX_RINGS = 8;
const MAX_STAMP_STEPS = 64;
const TWO_PI = Math.PI * 2;
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select';

export interface AsciiWakeProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
  glyphs?: keyof typeof RAMPS | string;
  size?: number;
  reach?: number;
  trail?: number;
  pull?: number;
}

interface StageBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RingWave {
  x: number;
  y: number;
  t: number;
}

/* -- the shape: badminton jump-smash silhouette -----------
   The dots are the ink, so which plane is dense depends on the
   page: on dark the dots are light and the lit plane is the
   dense one; on light they are dark, so it is printed like a
   halftone -- the lit plane sparse, the shaded side dense, while
   preserving crisp dark ink along the slender racket rim and
   shaft. The shuttlecock stays vivid in the accent colour. */
function toneDensity(lum: number, dark: boolean, isAccent: boolean): number {
  const l = clamp(lum, 0, 1);
  if (isAccent) return 0.86 + 0.14 * l;
  if (dark) return 0.24 + 0.76 * l;
  let density = 0.26 + 0.74 * clamp(1.05 - l, 0, 1);
  if (l >= 0.9) {
    const rimT = clamp((l - 0.9) / 0.04, 0, 1);
    density += (0.86 - density) * rimT;
  }
  return density;
}

function computeStageBox(
  W: number,
  H: number,
  mobile: boolean,
  headingTop?: number,
  ctaTop?: number
): StageBox {
  if (W <= 0 || H <= 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  let left: number;
  let right: number;
  let top: number;
  let bottom: number;
  let biasX: number;
  let biasY: number;

  if (mobile) {
    left = W * 0.06;
    right = W * 0.94;
    top = Math.max(80, H * 0.095);
    bottom = H * 0.375;
    if (headingTop !== undefined && Number.isFinite(headingTop)) {
      const minBottom = Math.min(bottom, top + 64);
      bottom = Math.min(bottom, Math.max(minBottom, headingTop - 32));
    }
    biasX = 0.52;
    biasY = 0.5;
  } else if (W >= DESKTOP_BREAKPOINT) {
    const rightEdge = Math.min(
      W - CONTENT_GUTTER,
      (W + CONTENT_MAX_WIDTH) * 0.5 - CONTENT_GUTTER
    );
    left = W * 0.46;
    right = Math.max(left + 120, rightEdge);
    top = Math.max(72, H * 0.11);
    bottom = H * 0.8;
    if (ctaTop !== undefined && Number.isFinite(ctaTop)) {
      const minBottom = Math.min(bottom, top + 180);
      bottom = Math.min(bottom, Math.max(minBottom, ctaTop - 44));
    }
    biasX = 1;
    biasY = 0.44;
  } else {
    left = W * 0.44;
    right = W * 0.97;
    top = Math.max(72, H * 0.09);
    bottom = H * 0.78;
    biasX = 0.62;
    biasY = 0.32;
  }

  const availW = Math.max(0, right - left);
  const availH = Math.max(0, bottom - top);
  if (availW <= 0 || availH <= 0) {
    return { x: left, y: top, width: 0, height: 0 };
  }

  let width: number;
  let height: number;
  if (availW / availH > BADMINTON_FIELD_ASPECT) {
    height = availH;
    width = height * BADMINTON_FIELD_ASPECT;
  } else {
    width = availW;
    height = width / BADMINTON_FIELD_ASPECT;
  }

  return {
    x: left + (availW - width) * biasX,
    y: top + (availH - height) * biasY,
    width,
    height,
  };
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!target) return false;
  if (target instanceof Element) {
    return Boolean(target.closest(INTERACTIVE_SELECTOR));
  }
  if (target instanceof Node && target.parentElement) {
    return Boolean(target.parentElement.closest(INTERACTIVE_SELECTOR));
  }
  return false;
}

function resolveRamp(glyphs: keyof typeof RAMPS | string): readonly string[] {
  if (Object.prototype.hasOwnProperty.call(RAMPS, glyphs)) {
    return RAMPS[glyphs as keyof typeof RAMPS];
  }
  return RAMPS.Classic;
}

export function AsciiWake({
  sectionRef,
  /* the ramp of glyphs */
  glyphs = 'Classic',
  /* how big a character is, px */
  size = 10,
  /* how wide the wake is, 0..100 */
  reach = 60,
  /* seconds for the wake to cool */
  trail = 1.2,
  /* how far the glyphs lean toward the hand, 0..100 */
  pull = 40,
}: AsciiWakeProps = {}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const knobs = useRef({ glyphs, size, reach, trail, pull });
  const actionsRef = useRef<{
    rebuild: () => void;
    paint: () => void;
  } | null>(null);

  const st = useRef({
    W: 0,
    H: 0,
    mobile: false,
    dark: true,
    reducedMotion: false,
    visible: true,
    ink: '#F2F4F7',
    accent: '#E84A27',
    crestAccent: '#FF6E4A',
    stageX: 0,
    stageY: 0,
    stageW: 0,
    stageH: 0,
    cols: 0,
    rows: 0,
    cw: 0,
    ch: 0,
    ox: 0,
    oy: 0,
    font: '',
    activeCells: 0,
    lastHeadingTop: undefined as number | undefined,
    lastCtaTop: undefined as number | undefined,
    lastSize: size,
    /* the wake, one number per cell */
    heat: new Float32Array(0),
    /* how far inside the shape each cell is, 0 outside to 1 */
    mask: new Float32Array(0),
    /* normalized studio luminance and shuttlecock accent flag per cell */
    lums: new Float32Array(0),
    accents: new Uint8Array(0),
    /* the hand: where it is, where it was last stamped, and how
       present it is (for the lean, which follows it out) */
    hx: -999,
    hy: -999,
    lx: NaN,
    ly: NaN,
    near: 0,
    inside: false,
    /* rings going out from presses */
    rings: [] as RingWave[],
    deal: 0,
    tick: 0,
    raf: 0,
    ratio: 1,
  });

  useEffect(() => {
    const prevSize = knobs.current.size;
    knobs.current = { glyphs, size, reach, trail, pull };
    const actions = actionsRef.current;
    if (!actions) return;
    if (prevSize !== size) {
      actions.rebuild();
    }
    actions.paint();
  }, [glyphs, size, reach, trail, pull]);

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const host =
      sectionRef?.current ?? canvas.closest('section') ?? canvas.parentElement;
    if (!host) return;
    const g = canvas.getContext('2d');
    if (!g) return;

    const s = st.current;
    let disposed = false;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    s.reducedMotion = motionQuery.matches;
    canvas.dataset.reducedMotion = s.reducedMotion ? 'true' : 'false';
    canvas.dataset.rafActive = 'false';

    /* which way round the shading reads: is the ink light (a dark page)? */
    const readPalette = () => {
      const inkStr = getComputedStyle(canvas).color;
      const rgb = inkStr.match(/[\d.]+/g)?.map(Number);
      const dark =
        rgb && rgb.length >= 3
          ? rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 128
          : document.documentElement.classList.contains('dark');
      const rootStyles = getComputedStyle(document.documentElement);
      const accent =
        rootStyles.getPropertyValue('--accent').trim() ||
        (dark ? '#E84A27' : '#C43414');
      s.dark = dark;
      s.ink = inkStr || (dark ? '#F2F4F7' : '#0E1318');
      s.accent = accent;
      s.crestAccent = dark ? '#FF6E4A' : accent;
      canvas.dataset.theme = dark ? 'dark' : 'light';
    };

    const retone = () => {
      for (let k = 0; k < s.mask.length; k++) {
        if (s.mask[k] <= 0) continue;
        s.mask[k] = toneDensity(s.lums[k], s.dark, s.accents[k] === 1);
      }
    };

    /* the wake's width: one cell's worth at 0, a broad swathe at 100 */
    const radius = () =>
      (12 + (clamp(knobs.current.reach, 0, 100) / 100) * 58) *
      clamp(s.stageW / 320, 0.85, 1.55);

    const isNearStage = (x: number, y: number, margin: number) =>
      s.stageW > 0 &&
      s.stageH > 0 &&
      x >= s.stageX - margin &&
      x <= s.stageX + s.stageW + margin &&
      y >= s.stageY - margin &&
      y <= s.stageY + s.stageH + margin;

    const isSettled = () => {
      let warm = 0;
      for (let k = 0; k < s.heat.length; k++) {
        if (s.heat[k] > warm) {
          warm = s.heat[k];
          break;
        }
      }
      return (
        warm === 0 &&
        s.rings.length === 0 &&
        Math.abs((s.inside ? 1 : 0) - s.near) < 0.004
      );
    };

    /* the grid for a character size, cut to the shape */
    const build = (force = false): boolean => {
      const rect = canvas.getBoundingClientRect();
      const W = Math.max(0, Math.round(rect.width));
      const H = Math.max(0, Math.round(rect.height));
      if (W <= 0 || H <= 0) return false;

      const r = Math.min(2, window.devicePixelRatio || 1);
      const mobile = W < MOBILE_BREAKPOINT;

      let headingTop: number | undefined;
      let ctaTop: number | undefined;
      if (mobile) {
        const headingEl = host.querySelector<HTMLElement>('#hero-heading');
        if (headingEl) {
          const top = headingEl.getBoundingClientRect().top - rect.top;
          if (Number.isFinite(top) && top > 0) headingTop = Math.round(top);
        }
      } else if (W >= DESKTOP_BREAKPOINT) {
        const ctaEl = host.querySelector<HTMLElement>('a[href="#projects"]');
        if (ctaEl) {
          const top = ctaEl.getBoundingClientRect().top - rect.top;
          if (Number.isFinite(top) && top > 0) ctaTop = Math.round(top);
        }
      }

      if (
        !force &&
        W === s.W &&
        H === s.H &&
        r === s.ratio &&
        headingTop === s.lastHeadingTop &&
        ctaTop === s.lastCtaTop &&
        knobs.current.size === s.lastSize &&
        s.cols > 0
      ) {
        return false;
      }

      s.W = W;
      s.H = H;
      s.ratio = r;
      s.mobile = mobile;
      s.lastHeadingTop = headingTop;
      s.lastCtaTop = ctaTop;
      s.lastSize = knobs.current.size;

      canvas.width = Math.round(W * r);
      canvas.height = Math.round(H * r);

      readPalette();

      const effSize = mobile ? 6.4 : knobs.current.size;
      /* rows a little tighter than the face's own leading, so the
         resting dots sit on an even grid rather than in stripes */
      s.ch = effSize * 0.82;
      s.cw = effSize * 0.62;
      s.font = `500 ${effSize}px ${MONO}`;

      const box = computeStageBox(W, H, mobile, headingTop, ctaTop);
      s.stageX = box.x;
      s.stageY = box.y;
      s.stageW = box.width;
      s.stageH = box.height;

      s.cols =
        box.width > s.cw ? Math.max(0, Math.floor(box.width / s.cw - 0.5)) : 0;
      s.rows = box.height > s.ch ? Math.max(0, Math.floor(box.height / s.ch)) : 0;

      const total = s.cols * s.rows;
      s.heat = new Float32Array(total);
      s.mask = new Float32Array(total);
      s.lums = new Float32Array(total);
      s.accents = new Uint8Array(total);

      /* the grid centred in the stage, whatever is left over split */
      const ox = (s.ox = box.x + (box.width - (s.cols + 0.5) * s.cw) / 2);
      const oy = (s.oy = box.y + (box.height - s.rows * s.ch) / 2);

      let active = 0;
      if (total > 0 && box.width > 0 && box.height > 0) {
        const invW = 1 / box.width;
        const invH = 1 / box.height;
        for (let j = 0; j < s.rows; j++) {
          const y = oy + (j + 0.5) * s.ch;
          const v = (y - box.y) * invH;
          const rowShift = (j & 1) * 0.5;
          for (let i = 0; i < s.cols; i++) {
            const cx = ox + (i + 0.5 + rowShift) * s.cw;
            const u = (cx - box.x) * invW;
            const sample = sampleBadmintonField(u, v);
            if (sample.alpha < ACTIVE_ALPHA) continue;
            const k = j * s.cols + i;
            const lum = clamp(sample.lum, 0, 1);
            const isAccent = Boolean(sample.isAccent);
            s.lums[k] = lum;
            s.accents[k] = isAccent ? 1 : 0;
            s.mask[k] = toneDensity(lum, s.dark, isAccent);
            active++;
          }
        }
      }

      s.activeCells = active;
      canvas.dataset.activeCells = String(active);
      return true;
    };

    /* heat dropped on the grid in a soft round at a point */
    const stamp = (x: number, y: number, rad: number, amt: number) => {
      if (!s.cols || !s.rows || rad <= 0) return;
      const lx = x - s.ox;
      const ly = y - s.oy;
      const c0 = Math.max(0, Math.floor((lx - rad) / s.cw) - 1);
      const c1 = Math.min(s.cols - 1, Math.ceil((lx + rad) / s.cw));
      const r0 = Math.max(0, Math.floor((ly - rad) / s.ch));
      const r1 = Math.min(s.rows - 1, Math.ceil((ly + rad) / s.ch));
      const R2 = rad * rad;
      for (let j = r0; j <= r1; j++) {
        const dy = (j + 0.5) * s.ch - ly;
        const rowShift = (j & 1) * 0.5;
        for (let i = c0; i <= c1; i++) {
          const k = j * s.cols + i;
          if (s.mask[k] <= 0) continue;
          const dx = (i + 0.5 + rowShift) * s.cw - lx;
          const q = (dx * dx + dy * dy) / R2;
          if (q >= 1) continue;
          const t = 1 - q;
          s.heat[k] = Math.min(1, s.heat[k] + amt * t * t);
        }
      }
    };

    const paint = () => {
      if (!s.cols || !s.rows || s.W <= 0 || s.H <= 0) return;
      g.setTransform(s.ratio, 0, 0, s.ratio, 0, 0);
      g.clearRect(0, 0, s.W + 1, s.H + 1);
      /* one ink for everything, the theme's own, with Signal Vermilion
         reserved for the shuttlecock and expanding press-ring crest */
      const ink = s.ink;
      const accent = s.accent;
      const crestAccent = s.crestAccent;
      /* the resting dot: a real circle rather than a full stop, so
         it can be bigger than the face draws one */
      /* a halftone: the dot's AREA follows the density, up to nearly
         touching its neighbours where the shape is fullest */
      const dot = Math.min(s.cw, s.ch) * 0.44;
      g.font = s.font;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const ramp = resolveRamp(knobs.current.glyphs);
      const top = ramp.length - 1;
      /* the lean: up to most of a cell toward the hand, fading with
         distance over twice the wake's width; disabled under reduced
         motion so characters swap cleanly in place */
      const maxPull = s.reducedMotion ? 0 : s.mobile ? 9 : 14;
      const lean = (clamp(knobs.current.pull, 0, 100) / 100) * s.near;
      const rad = radius();
      const far = rad * 2;
      const far2 = far * far;
      /* the hand's own heat, worked out fresh each frame rather than
         stored, so it never cools: a hand at rest keeps its patch */
      const R2 = rad * rad;
      const maxRingR = Math.max(260, Math.hypot(s.stageW, s.stageH) * 0.95);
      const ringBand = s.mobile ? 18 : 26;
      /* the rings, as a band that passes rather than heat that stays:
         a press leaves nothing behind it, only the wave going out */
      const rings = s.rings.map((r) => {
        /* slow and smooth: it eases out as it spreads, a soft wide band
           that fades over its whole life rather than snapping off */
        const p = r.t / RING_S;
        const e = 1 - Math.pow(1 - p, 3);
        return {
          x: r.x,
          y: r.y,
          R: 8 + e * maxRingR,
          amp: 0.85 * (1 - p) * (1 - p) * Math.min(1, p * 10),
        };
      });

      g.globalAlpha = 1;
      let currentFill = '';
      const setFill = (color: string) => {
        if (currentFill !== color) {
          currentFill = color;
          g.fillStyle = color;
        }
      };

      for (let j = 0; j < s.rows; j++) {
        const y = s.oy + (j + 0.5) * s.ch;
        const rowShift = (j & 1) * 0.5;
        for (let i = 0; i < s.cols; i++) {
          const k = j * s.cols + i;
          const m = s.mask[k];
          if (m <= 0) continue;
          /* odd rows sit half a cell over: a halftone screen */
          const cx = s.ox + (i + 0.5 + rowShift) * s.cw;
          let h = s.heat[k];
          if (s.near > 0.002 && R2 > 0) {
            const q = ((cx - s.hx) ** 2 + (y - s.hy) ** 2) / R2;
            if (q < 1) h = Math.max(h, 0.95 * s.near * (1 - q) * (1 - q));
          }
          let ringH = 0;
          for (const r of rings) {
            /* a wide band, so the ring is a soft swell rather than a line */
            const d = (Math.hypot(cx - r.x, y - r.y) - r.R) / ringBand;
            if (d > -2.5 && d < 2.5) ringH += r.amp * Math.exp(-d * d);
          }
          h += ringH;
          /* the faint planes take a little less of the wake, but only a
             little: scaled by the density outright, the lightest areas
             never got warm enough to show a glyph at all */
          h *= 0.55 + 0.45 * m;
          const v = Math.min(1, h);
          /* the warm part shimmers, the cold field holds still */
          let u = v * top + 0.5;
          if (h > COLD) u += (hash(k, s.deal) - 0.5) * 1.6 * Math.min(1, h * 2);
          const idx = clamp(Math.floor(u), 1, top);
          let x = cx;
          let yy = y;
          if (lean > 0.002 && maxPull > 0) {
            const dx = s.hx - x;
            const dy = s.hy - yy;
            const d2 = dx * dx + dy * dy;
            if (d2 < far2) {
              const f = 1 - d2 / far2;
              const d = Math.sqrt(d2) || 1;
              /* toward the hand by a share of the gap, never past it */
              const pullDist = Math.min(d * 0.6, maxPull * lean * f * f);
              x += (dx / d) * pullDist;
              yy += (dy / d) * pullDist;
            }
          }
          const isAccent = s.accents[k] === 1;
          /* cold, or the lightest step: the dot, smaller toward the
             shape's edge, so the wake fades back into the field
             without a glyph popping in or out */
          if (h <= COLD || idx === 1) {
            setFill(isAccent ? accent : ink);
            g.beginPath();
            g.arc(x, yy, Math.max(0.45, dot * Math.sqrt(m)), 0, TWO_PI);
            g.fill();
            continue;
          }
          setFill(ringH > 0.24 ? crestAccent : isAccent ? accent : ink);
          g.fillText(ramp[idx], x, yy);
        }
      }

      if (canvas.dataset.asciiWake !== 'ready') {
        canvas.dataset.asciiWake = 'ready';
      }
    };

    const stopLoop = () => {
      if (s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
      canvas.dataset.rafActive = 'false';
    };

    /* the loop runs only while the wake is warm or the hand is moving */
    const run = () => {
      if (disposed || !s.visible || document.hidden || !s.cols || s.raf) return;
      let prev = performance.now();
      canvas.dataset.rafActive = 'true';
      const step = (t: number) => {
        if (disposed || !s.visible || document.hidden || !s.cols) {
          s.raf = 0;
          canvas.dataset.rafActive = 'false';
          return;
        }
        const dt = Math.min(0.05, Math.max(0, (t - prev) / 1000));
        prev = t;
        /* the cooling: the same fraction off every cell, so a trail
           of seconds T is down to a twentieth after T */
        const keep = Math.exp((-dt * 3) / Math.max(0.1, knobs.current.trail));
        let warm = 0;
        for (let k = 0; k < s.heat.length; k++) {
          const h = s.heat[k] * keep;
          s.heat[k] = h < 0.003 ? 0 : h;
          if (s.heat[k] > warm) warm = s.heat[k];
        }
        /* the rings run outward for RING_S and are gone */
        s.rings = s.rings.filter((r) => (r.t += dt) < RING_S);
        /* the lean follows the hand in and out */
        s.near += ((s.inside ? 1 : 0) - s.near) * (1 - Math.pow(0.004, dt));
        s.tick += dt;
        if (s.tick > 0.07) {
          s.tick = 0;
          s.deal = (s.deal + 1) | 0;
        }
        const still =
          warm === 0 &&
          !s.rings.length &&
          Math.abs((s.inside ? 1 : 0) - s.near) < 0.004;
        if (still) {
          s.near = s.inside ? 1 : 0;
        }
        paint();
        if (still) {
          s.raf = 0;
          canvas.dataset.rafActive = 'false';
        } else {
          s.raf = requestAnimationFrame(step);
        }
      };
      s.raf = requestAnimationFrame(step);
    };

    const where = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const stampStroke = (
      fromX: number,
      fromY: number,
      toX: number,
      toY: number,
      rad: number
    ) => {
      const d = Math.hypot(toX - fromX, toY - fromY);
      const n = Math.min(
        MAX_STAMP_STEPS,
        Math.max(1, Math.ceil(d / Math.max(1, rad / 3)))
      );
      for (let k = 1; k <= n; k++) {
        const f = k / n;
        stamp(fromX + (toX - fromX) * f, fromY + (toY - fromY) * f, rad, 0.5);
      }
    };

    /* the hand stamps along the whole line since its last frame, a
       stamp every third of a radius, so a flick is one stroke */
    const onPointerMove = (e: PointerEvent) => {
      if (!s.cols) return;
      const { x, y } = where(e);

      if (isInteractiveTarget(e.target) || y < TOP_NAV_HEIGHT) {
        delete host.dataset.ascHover;
        const wasInside = s.inside;
        s.inside = false;
        s.lx = NaN;
        s.ly = NaN;
        if (wasInside || !isSettled()) run();
        return;
      }

      const rad = radius();
      const overFigure = isNearStage(x, y, rad * 0.4);
      if (overFigure) {
        host.dataset.ascHover = 'true';
      } else {
        delete host.dataset.ascHover;
      }

      const nearStage = isNearStage(x, y, rad * 2);
      if (!nearStage) {
        if (!Number.isNaN(s.lx)) {
          stampStroke(s.lx, s.ly, x, y, rad);
        }
        const wasInside = s.inside;
        s.inside = false;
        s.lx = NaN;
        s.ly = NaN;
        if (wasInside || !isSettled()) run();
        return;
      }

      if (Number.isNaN(s.lx)) {
        s.lx = x;
        s.ly = y;
      }
      stampStroke(s.lx, s.ly, x, y, rad);
      s.lx = x;
      s.ly = y;
      s.hx = x;
      s.hy = y;
      s.inside = true;
      run();
    };

    const onPointerEnter = (e: PointerEvent) => {
      s.lx = NaN;
      s.ly = NaN;
      onPointerMove(e);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!s.cols) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;

      const { x, y } = where(e);
      if (y < TOP_NAV_HEIGHT) return;

      const rad = radius();
      const maxRingR = Math.max(260, Math.hypot(s.stageW, s.stageH) * 0.95);
      const ringBand = s.mobile ? 18 : 26;
      let shouldRun = false;

      if (e.pointerType === 'touch' && isNearStage(x, y, rad)) {
        s.hx = x;
        s.hy = y;
        s.lx = x;
        s.ly = y;
        stamp(x, y, rad, 0.5);
        shouldRun = true;
      }

      if (isNearStage(x, y, maxRingR + ringBand * 2.5)) {
        if (s.rings.length >= MAX_RINGS) {
          s.rings.shift();
        }
        s.rings.push({ x, y, t: 0 });
        shouldRun = true;
      }

      if (shouldRun) run();
    };

    const releasePointer = () => {
      delete host.dataset.ascHover;
      s.inside = false;
      s.lx = NaN;
      s.ly = NaN;
      if (!isSettled()) run();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        releasePointer();
      }
    };

    const onResize = () => {
      if (build()) {
        paint();
        if (!isSettled()) run();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (s.visible && !isSettled()) {
        run();
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      s.reducedMotion = e.matches;
      canvas.dataset.reducedMotion = s.reducedMotion ? 'true' : 'false';
      paint();
    };

    /* a theme flip turns the shading round, so the field is re-toned */
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark');
      if (nextDark === s.dark) return;
      readPalette();
      retone();
      paint();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(host);
      const headingEl = host.querySelector<HTMLElement>('#hero-heading');
      if (headingEl) {
        resizeObserver.observe(headingEl);
        if (headingEl.parentElement && headingEl.parentElement !== host) {
          resizeObserver.observe(headingEl.parentElement);
        }
      }
      const ctaEl = host.querySelector<HTMLElement>('a[href="#projects"]');
      if (ctaEl) {
        resizeObserver.observe(ctaEl);
      }
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          s.visible = entry.isIntersecting;
          if (!s.visible) {
            stopLoop();
          } else if (!document.hidden && !isSettled()) {
            run();
          }
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(host);
    }

    actionsRef.current = {
      rebuild: () => {
        build(true);
      },
      paint,
    };

    host.addEventListener('pointerenter', onPointerEnter, { passive: true });
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerdown', onPointerDown, { passive: true });
    host.addEventListener('pointerup', onPointerUp, { passive: true });
    host.addEventListener('pointerleave', releasePointer, { passive: true });
    host.addEventListener('pointercancel', releasePointer, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    if (build(true)) {
      paint();
    }

    return () => {
      disposed = true;
      actionsRef.current = null;
      stopLoop();
      delete host.dataset.ascHover;
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      host.removeEventListener('pointerenter', onPointerEnter);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointerup', onPointerUp);
      host.removeEventListener('pointerleave', releasePointer);
      host.removeEventListener('pointercancel', releasePointer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [sectionRef]);

  return (
    <div aria-hidden="true" className="asc pointer-events-none w-full h-full">
      <canvas
        ref={cv}
        aria-hidden="true"
        className="asc-canvas pointer-events-none select-none w-full h-full opacity-0 data-[ascii-wake=ready]:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />
    </div>
  );
}

/* a stable 0..1 per cell per deal, so the shimmer is noise that
   holds for a few frames rather than flicker every frame */
function hash(k: number, n: number) {
  let h = (Math.imul(k, 374761393) + Math.imul(n, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export default AsciiWake;
