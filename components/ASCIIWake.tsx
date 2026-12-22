'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import {
  HERO_FIELDS,
  HERO_FIELD_ASPECT,
  pickNextHeroField,
} from '@/lib/hero-fields';

/* == ASCII wake ===========================================
   Adapted from Bencho's AsciiWake by Lorenzo Cabra
   https://bencho.dev/blocks/ascii-wake (MIT License, https://bencho.dev/licence)

   Interactive halftone-to-ASCII silhouette stage cycling through 4
   characters (badminton default, coding, cycling, coffee) drawn in
   ink dots that vary with directional studio shading. The pointer
   drags a wake through it: right under the hand the characters
   thicken to their densest and stay that way while the hand rests,
   and along the path it came from they thin back out, @ to # to +
   to a dot, as the wake cools. The glyphs lean toward the hand while
   it is near. Press off-character for an expanding ring; click or tap
   the character to shuffle-bag switch via a Signal Vermilion shockwave
   morph.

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
const RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'] as const;
const RAMP_TOP = RAMP.length - 1;

/* the face is the system's own monospace -- nothing downloaded */
const MONO = `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace`;

/* how big a character is, px */
const DESKTOP_SIZE = 7.6;
const MOBILE_SIZE = 5.1;
/* how wide the wake is, 0..100 */
const REACH = 60;
/* seconds for the wake to cool */
const TRAIL = 1.2;
/* how far the glyphs lean toward the hand, 0..100 */
const PULL = 40;
/* below this much heat a cell is the field: a dot */
const COLD = 0.04;
/* how long a press's ring takes to spread and fade, s */
const RING_S = 2.2;

const ACTIVE_ALPHA = 0.18;
const ACCENT_ALPHA = 0.42;
const MOBILE_BREAKPOINT = 640;
const DESKTOP_BREAKPOINT = 1024;
const CONTENT_MAX_WIDTH = 1160;
const CONTENT_GUTTER = 32;
const TOP_NAV_HEIGHT = 68;
const MAX_RINGS = 8;
const MAX_STAMP_STEPS = 64;
const MORPH_DURATION = 0.52;
const TAP_SLOP = 8;
const TWO_PI = Math.PI * 2;
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select';

export interface AsciiWakeProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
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

interface PoseGrid {
  mask: Float32Array;
  lums: Float32Array;
  accents: Uint8Array;
}

interface MorphState {
  originX: number;
  originY: number;
  t: number;
  duration: number;
  maxR: number;
  prevR: number;
  band: number;
  fromMask: Float32Array;
  fromLums: Float32Array;
  fromAccents: Uint8Array;
  toIdx: number;
  toGrid: PoseGrid;
}

interface PressState {
  pointerId: number;
  x: number;
  y: number;
  onStage: boolean;
}

/* -- the shape: upper-body badminton ready-to-strike ------
   The dots are the ink, so which plane is dense depends on the
   page: on dark the dots are light and the lit plane is the
   dense one; on light they are dark, so it is printed like a
   halftone -- the lit plane sparse, the shaded side dense, while
   preserving crisp dark ink along the slender racket rim and
   shaft and keeping the internal string-bed sheen subtle in both
   themes. The shuttlecock keeps a sculpted accent tone range so
   the solid cork, collar gap, and fluted feather ribs stay crisp. */
function toneDensity(lum: number, dark: boolean, isAccent: boolean): number {
  const l = clamp(lum, 0, 1);
  if (isAccent) {
    const t = Math.pow(l, 1.25);
    return dark ? 0.14 + 0.86 * t : 0.18 + 0.82 * t;
  }
  if (l <= 0.06) {
    return dark ? 0.11 : 0.13;
  }
  if (dark) {
    return 0.15 + 0.85 * Math.pow(l, 1.06);
  }
  let density = 0.2 + 0.8 * clamp(1.02 - l, 0, 1);
  if (l >= 0.91) {
    const rimT = clamp((l - 0.91) / 0.04, 0, 1);
    density += (0.88 - density) * rimT;
  }
  return density;
}

function computeStageBox(
  W: number,
  H: number,
  mobile: boolean,
  headingTop?: number,
  ctaTop?: number,
  headingRight?: number
): StageBox {
  if (W <= 0 || H <= 0) return { x: 0, y: 0, width: 0, height: 0 };

  let left: number;
  let right: number;
  let top: number;
  let bottom: number;
  let biasX: number;
  let biasY: number;

  if (mobile) {
    left = W * 0.05;
    right = W * 0.95;
    top = Math.max(72, H * 0.086);
    bottom = H * 0.43;
    if (headingTop !== undefined && Number.isFinite(headingTop)) {
      const minBottom = Math.min(bottom, top + 64);
      bottom = Math.min(bottom, Math.max(minBottom, headingTop - 39));
    }
    biasX = 0.5;
    biasY = 0.5;
  } else if (W >= DESKTOP_BREAKPOINT) {
    const containerLeft = Math.max(
      CONTENT_GUTTER,
      (W - CONTENT_MAX_WIDTH) * 0.5 + CONTENT_GUTTER
    );
    const rightEdge = Math.min(
      W - CONTENT_GUTTER,
      (W + CONTENT_MAX_WIDTH) * 0.5 - CONTENT_GUTTER
    );
    const containerW = Math.max(0, rightEdge - containerLeft);
    left = Math.max(W * 0.48, containerLeft + containerW * 0.54);
    if (headingRight !== undefined && Number.isFinite(headingRight)) {
      left = Math.max(left, Math.min(rightEdge - 140, headingRight + 24));
    }
    right = Math.max(left + 120, rightEdge);
    top = Math.max(76, H * 0.095);
    bottom = H * 0.8;
    if (ctaTop !== undefined && Number.isFinite(ctaTop)) {
      const minBottom = Math.min(bottom, top + 180);
      bottom = Math.min(bottom, Math.max(minBottom, ctaTop - 44));
    }
    biasX = 1;
    biasY = 0.48;
  } else {
    left = W * 0.44;
    right = W * 0.96;
    top = Math.max(76, H * 0.09);
    bottom = H * 0.76;
    if (
      headingTop !== undefined &&
      Number.isFinite(headingTop) &&
      headingTop - 39 >= top + 190
    ) {
      left = W * 0.16;
      right = W * 0.92;
      bottom = Math.min(H * 0.54, headingTop - 39);
      biasX = 0.58;
      biasY = 0.5;
    } else {
      if (headingRight !== undefined && Number.isFinite(headingRight)) {
        left = Math.max(left, Math.min(right - 140, headingRight + 24));
      }
      biasX = 0.8;
      biasY = 0.36;
    }
  }

  const availW = Math.max(0, right - left);
  const availH = Math.max(0, bottom - top);
  if (availW <= 0 || availH <= 0) return { x: left, y: top, width: 0, height: 0 };

  const fitByHeight = availW / availH > HERO_FIELD_ASPECT;
  const height = fitByHeight ? availH : availW / HERO_FIELD_ASPECT;
  const width = fitByHeight ? height * HERO_FIELD_ASPECT : availW;

  return {
    x: left + (availW - width) * biasX,
    y: top + (availH - height) * biasY,
    width,
    height,
  };
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  const el =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;
  return Boolean(el?.closest(INTERACTIVE_SELECTOR));
}

export function AsciiWake({ sectionRef }: AsciiWakeProps = {}) {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const host =
      sectionRef?.current ?? canvas.closest('section') ?? canvas.parentElement;
    if (!host) return;
    const g = canvas.getContext('2d');
    if (!g) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;

    const s = {
      W: 0,
      H: 0,
      mobile: false,
      dark: true,
      reducedMotion: motionQuery.matches,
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
      lastHeadingTop: undefined as number | undefined,
      lastHeadingRight: undefined as number | undefined,
      lastCtaTop: undefined as number | undefined,
      /* the wake, one number per cell */
      heat: new Float32Array(0),
      /* how far inside the shape each cell is, 0 outside to 1 */
      mask: new Float32Array(0) as Float32Array,
      /* normalized studio luminance and accent flag per cell */
      lums: new Float32Array(0) as Float32Array,
      accents: new Uint8Array(0) as Uint8Array,
      /* active character pose, shuffle bag, and lazy per-grid pose cache */
      activePoseIdx: 0,
      shuffleBag: [] as number[],
      poseCache: HERO_FIELDS.map(() => null) as Array<PoseGrid | null>,
      morph: null as MorphState | null,
      press: null as PressState | null,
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
    };

    /* which way round the shading reads: is the ink light (a dark page)? */
    const readPalette = () => {
      const inkStr = getComputedStyle(canvas).color;
      const rgb = inkStr.match(/[\d.]+/g)?.map(Number);
      const dark =
        rgb && rgb.length >= 3
          ? rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 128
          : document.documentElement.classList.contains('dark');
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--accent')
          .trim() || (dark ? '#E84A27' : '#C43414');
      s.dark = dark;
      s.ink = inkStr || (dark ? '#F2F4F7' : '#0E1318');
      s.accent = accent;
      s.crestAccent = dark ? '#FF6E4A' : accent;
    };

    const bindActivePose = (grid: PoseGrid) => {
      s.mask = grid.mask;
      s.lums = grid.lums;
      s.accents = grid.accents;
    };

    const getPoseGrid = (idx: number): PoseGrid => {
      const cached = s.poseCache[idx];
      if (cached) return cached;

      const total = s.cols * s.rows;
      const mask = new Float32Array(total);
      const lums = new Float32Array(total);
      const accents = new Uint8Array(total);

      if (total > 0 && s.stageW > 0 && s.stageH > 0) {
        const sampleFn = HERO_FIELDS[idx].sample;
        const invW = 1 / s.stageW;
        const invH = 1 / s.stageH;
        for (let j = 0; j < s.rows; j++) {
          const y = s.oy + (j + 0.5) * s.ch;
          const v = (y - s.stageY) * invH;
          const rowShift = (j & 1) * 0.5;
          for (let i = 0; i < s.cols; i++) {
            const cx = s.ox + (i + 0.5 + rowShift) * s.cw;
            const sample = sampleFn((cx - s.stageX) * invW, v);
            const isAccent = Boolean(sample.isAccent);
            if (sample.alpha < (isAccent ? ACCENT_ALPHA : ACTIVE_ALPHA)) continue;
            const k = j * s.cols + i;
            const lum = clamp(sample.lum, 0, 1);
            lums[k] = lum;
            accents[k] = isAccent ? 1 : 0;
            mask[k] = toneDensity(lum, s.dark, isAccent);
          }
        }
      }

      const grid: PoseGrid = { mask, lums, accents };
      s.poseCache[idx] = grid;
      return grid;
    };

    const retone = () => {
      for (let p = 0; p < s.poseCache.length; p++) {
        const grid = s.poseCache[p];
        if (!grid) continue;
        for (let k = 0; k < grid.mask.length; k++) {
          if (grid.mask[k] <= 0) continue;
          grid.mask[k] = toneDensity(grid.lums[k], s.dark, grid.accents[k] === 1);
        }
      }
      if (s.morph) {
        const { fromMask, fromLums, fromAccents } = s.morph;
        for (let k = 0; k < fromMask.length; k++) {
          if (fromMask[k] <= 0) continue;
          fromMask[k] = toneDensity(fromLums[k], s.dark, fromAccents[k] === 1);
        }
      }
    };

    /* the wake's width: one cell's worth at 0, a broad swathe at 100 */
    const radius = () =>
      (12 + (REACH / 100) * 58) * clamp(s.stageW / 320, 0.85, 1.55);

    const isNearStage = (x: number, y: number, margin: number) =>
      s.stageW > 0 &&
      s.stageH > 0 &&
      x >= s.stageX - margin &&
      x <= s.stageX + s.stageW + margin &&
      y >= s.stageY - margin &&
      y <= s.stageY + s.stageH + margin;

    const isSettled = () => {
      if (s.morph !== null) return false;
      for (let k = 0; k < s.heat.length; k++) {
        if (s.heat[k] > 0) return false;
      }
      return (
        s.rings.length === 0 &&
        Math.abs((s.inside ? 1 : 0) - s.near) < 0.004
      );
    };

    const measureHeadingRight = (
      el: HTMLElement,
      canvasLeft: number
    ): number | undefined => {
      let maxRight = 0;
      if (typeof document.createRange === 'function') {
        try {
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = range.getClientRects();
          for (let i = 0; i < rects.length; i++) {
            const r = rects[i];
            if (r.width > 0 && r.right > maxRight) maxRight = r.right;
          }
        } catch {
          maxRight = 0;
        }
      }
      if (maxRight <= 0) maxRight = el.getBoundingClientRect().right;
      const right = maxRight - canvasLeft;
      return Number.isFinite(right) && right > 0 ? Math.round(right) : undefined;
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
      let headingRight: number | undefined;
      let ctaTop: number | undefined;
      const headingEl = host.querySelector<HTMLElement>('#hero-heading');
      if (headingEl) {
        if (W < DESKTOP_BREAKPOINT) {
          const top = headingEl.getBoundingClientRect().top - rect.top;
          if (Number.isFinite(top) && top > 0) headingTop = Math.round(top);
        }
        if (!mobile) {
          headingRight = measureHeadingRight(headingEl, rect.left);
        }
      }
      if (W >= DESKTOP_BREAKPOINT) {
        const el = host.querySelector<HTMLElement>('a[href="#projects"]');
        if (el) {
          const top = el.getBoundingClientRect().top - rect.top;
          if (Number.isFinite(top) && top > 0) ctaTop = Math.round(top);
        }
      }

      if (
        !force &&
        W === s.W &&
        H === s.H &&
        r === s.ratio &&
        headingTop === s.lastHeadingTop &&
        headingRight === s.lastHeadingRight &&
        ctaTop === s.lastCtaTop &&
        s.cols > 0
      ) {
        return false;
      }

      s.W = W;
      s.H = H;
      s.ratio = r;
      s.mobile = mobile;
      s.lastHeadingTop = headingTop;
      s.lastHeadingRight = headingRight;
      s.lastCtaTop = ctaTop;

      canvas.width = Math.round(W * r);
      canvas.height = Math.round(H * r);

      readPalette();

      const effSize = mobile ? MOBILE_SIZE : DESKTOP_SIZE;
      /* rows a little tighter than the face's own leading, so the
         resting dots sit on an even grid rather than in stripes */
      s.ch = effSize * 0.82;
      s.cw = effSize * 0.62;
      s.font = `500 ${effSize}px ${MONO}`;

      const box = computeStageBox(
        W,
        H,
        mobile,
        headingTop,
        ctaTop,
        headingRight
      );
      s.stageX = box.x;
      s.stageY = box.y;
      s.stageW = box.width;
      s.stageH = box.height;

      s.cols =
        box.width > s.cw ? Math.max(0, Math.floor(box.width / s.cw - 0.5)) : 0;
      s.rows =
        box.height > s.ch ? Math.max(0, Math.floor(box.height / s.ch)) : 0;

      const total = s.cols * s.rows;
      if (s.morph) {
        s.activePoseIdx = s.morph.toIdx;
        s.morph = null;
      }
      s.poseCache = HERO_FIELDS.map(() => null);
      s.heat = new Float32Array(total);

      /* the grid centred in the stage, whatever is left over split */
      s.ox = box.x + (box.width - (s.cols + 0.5) * s.cw) / 2;
      s.oy = box.y + (box.height - s.rows * s.ch) / 2;

      bindActivePose(getPoseGrid(s.activePoseIdx));
      canvas.dataset.asciiPose = HERO_FIELDS[s.activePoseIdx].id;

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
      const morphToMask = s.morph ? s.morph.toGrid.mask : null;
      for (let j = r0; j <= r1; j++) {
        const dy = (j + 0.5) * s.ch - ly;
        const rowShift = (j & 1) * 0.5;
        for (let i = c0; i <= c1; i++) {
          const k = j * s.cols + i;
          if (s.mask[k] <= 0 && (!morphToMask || morphToMask[k] <= 0)) continue;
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
         reserved for character accents and expanding ring/morph crests */
      const { ink, accent, crestAccent } = s;
      /* the resting dot: a real circle rather than a full stop, so
         it can be bigger than the face draws one */
      /* a halftone: the dot's AREA follows the density, up to nearly
         touching its neighbours where the shape is fullest */
      const dot = Math.min(s.cw, s.ch) * 0.45;
      g.font = s.font;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      /* the lean: up to most of a cell toward the hand, fading with
         distance over twice the wake's width; disabled under reduced
         motion so characters swap cleanly in place */
      const maxPull = s.reducedMotion ? 0 : s.mobile ? 9 : 14;
      const lean = (PULL / 100) * s.near;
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

      const morph = s.morph;
      let morphFrontR = 0;
      let morphBand = 0;
      let morphInv2Band = 0;
      let morphInvBandScaled = 0;
      if (morph) {
        const mp = clamp(morph.t / morph.duration, 0, 1);
        const me = 1 - Math.pow(1 - mp, 2.2);
        morphFrontR = me * morph.maxR;
        morphBand = morph.band;
        morphInv2Band = 1 / (2 * morphBand);
        morphInvBandScaled = 1 / (morphBand * 0.72);
      }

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
          /* odd rows sit half a cell over: a halftone screen */
          const cx = s.ox + (i + 0.5 + rowShift) * s.cw;
          let m: number;
          let isAccent: boolean;
          let ringH = 0;

          if (morph) {
            const fm = morph.fromMask[k];
            const tm = morph.toGrid.mask[k];
            if (fm <= 0 && tm <= 0) continue;
            const delta = Math.hypot(cx - morph.originX, y - morph.originY) - morphFrontR;
            if (delta > morphBand) {
              m = fm;
              isAccent = morph.fromAccents[k] === 1;
            } else if (delta < -morphBand) {
              m = tm;
              isAccent = morph.toGrid.accents[k] === 1;
            } else {
              const mu = clamp(0.5 - delta * morphInv2Band, 0, 1);
              m = fm * (1 - mu) + tm * mu;
              isAccent =
                mu >= 0.5
                  ? morph.toGrid.accents[k] === 1
                  : morph.fromAccents[k] === 1;
              const dNorm = delta * morphInvBandScaled;
              ringH += 0.95 * Math.exp(-dNorm * dNorm);
            }
            if (m <= 0) continue;
          } else {
            m = s.mask[k];
            if (m <= 0) continue;
            isAccent = s.accents[k] === 1;
          }

          let h = s.heat[k];
          if (s.near > 0.002 && R2 > 0) {
            const q = ((cx - s.hx) ** 2 + (y - s.hy) ** 2) / R2;
            if (q < 1) h = Math.max(h, 0.95 * s.near * (1 - q) * (1 - q));
          }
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
          let u = v * RAMP_TOP + 0.5;
          if (h > COLD) u += (hash(k, s.deal) - 0.5) * 1.6 * Math.min(1, h * 2);
          const idx = clamp(Math.floor(u), 1, RAMP_TOP);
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
          g.fillText(RAMP[idx], x, yy);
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
    };

    /* the loop runs only while the wake is warm, morphing, or the hand is moving */
    const run = () => {
      if (disposed || !s.visible || document.hidden || !s.cols || s.raf) return;
      let prev = performance.now();
      const step = (t: number) => {
        if (disposed || !s.visible || document.hidden || !s.cols) {
          s.raf = 0;
          return;
        }
        const dt = Math.min(0.05, Math.max(0, (t - prev) / 1000));
        prev = t;
        /* the cooling: the same fraction off every cell, so a trail
           of seconds T is down to a twentieth after T */
        const keep = Math.exp((-dt * 3) / TRAIL);
        let warm = 0;
        for (let k = 0; k < s.heat.length; k++) {
          const h = s.heat[k] * keep;
          s.heat[k] = h < 0.003 ? 0 : h;
          if (s.heat[k] > warm) warm = s.heat[k];
        }
        /* advance active shockwave morph and inject wake heat along newly swept cells */
        if (s.morph) {
          const m = s.morph;
          m.t += dt;
          const p = clamp(m.t / m.duration, 0, 1);
          const e = 1 - Math.pow(1 - p, 2.2);
          const frontR = e * m.maxR;
          const prevR = m.prevR;
          const toMask = m.toGrid.mask;
          for (let j = 0; j < s.rows; j++) {
            const y = s.oy + (j + 0.5) * s.ch;
            const dy = y - m.originY;
            const rowShift = (j & 1) * 0.5;
            for (let i = 0; i < s.cols; i++) {
              const k = j * s.cols + i;
              if (toMask[k] <= 0) continue;
              const cx = s.ox + (i + 0.5 + rowShift) * s.cw;
              const dist = Math.hypot(cx - m.originX, dy);
              if (dist >= prevR && dist <= frontR && s.heat[k] < 0.72) {
                s.heat[k] = 0.72;
                warm = Math.max(warm, 0.72);
              }
            }
          }
          m.prevR = frontR;
          if (p >= 1) {
            s.activePoseIdx = m.toIdx;
            bindActivePose(m.toGrid);
            s.morph = null;
          }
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
          !s.morph &&
          warm === 0 &&
          !s.rings.length &&
          Math.abs((s.inside ? 1 : 0) - s.near) < 0.004;
        if (still) s.near = s.inside ? 1 : 0;
        paint();
        s.raf = still ? 0 : requestAnimationFrame(step);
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

    const pushRing = (x: number, y: number) => {
      if (s.rings.length >= MAX_RINGS) s.rings.shift();
      s.rings.push({ x, y, t: 0 });
    };

    const triggerPoseSwitch = (x: number, y: number) => {
      const { nextIndex, nextBag } = pickNextHeroField(
        s.activePoseIdx,
        s.shuffleBag,
        HERO_FIELDS.length
      );
      s.shuffleBag = nextBag;
      const toGrid = getPoseGrid(nextIndex);
      canvas.dataset.asciiPose = HERO_FIELDS[nextIndex].id;

      if (s.reducedMotion) {
        s.activePoseIdx = nextIndex;
        bindActivePose(toGrid);
        s.morph = null;
        pushRing(x, y);
        paint();
        run();
        return;
      }

      const total = s.cols * s.rows;
      let fromMask: Float32Array;
      let fromLums: Float32Array;
      let fromAccents: Uint8Array;

      if (!s.morph) {
        fromMask = s.mask.slice();
        fromLums = s.lums.slice();
        fromAccents = s.accents.slice();
      } else {
        const cur = s.morph;
        const p = clamp(cur.t / cur.duration, 0, 1);
        const e = 1 - Math.pow(1 - p, 2.2);
        const frontR = e * cur.maxR;
        const band = cur.band;
        const inv2Band = 1 / (2 * band);
        fromMask = new Float32Array(total);
        fromLums = new Float32Array(total);
        fromAccents = new Uint8Array(total);
        for (let j = 0; j < s.rows; j++) {
          const cyY = s.oy + (j + 0.5) * s.ch;
          const dy = cyY - cur.originY;
          const rowShift = (j & 1) * 0.5;
          for (let i = 0; i < s.cols; i++) {
            const k = j * s.cols + i;
            const fm = cur.fromMask[k];
            const tm = cur.toGrid.mask[k];
            if (fm <= 0 && tm <= 0) continue;
            const cx = s.ox + (i + 0.5 + rowShift) * s.cw;
            const delta = Math.hypot(cx - cur.originX, dy) - frontR;
            if (delta > band) {
              fromMask[k] = fm;
              fromLums[k] = cur.fromLums[k];
              fromAccents[k] = cur.fromAccents[k];
            } else if (delta < -band) {
              fromMask[k] = tm;
              fromLums[k] = cur.toGrid.lums[k];
              fromAccents[k] = cur.toGrid.accents[k];
            } else {
              const mu = clamp(0.5 - delta * inv2Band, 0, 1);
              fromMask[k] = fm * (1 - mu) + tm * mu;
              fromLums[k] = mu >= 0.5 ? cur.toGrid.lums[k] : cur.fromLums[k];
              fromAccents[k] =
                mu >= 0.5 ? cur.toGrid.accents[k] : cur.fromAccents[k];
            }
          }
        }
      }

      const maxDist = Math.max(
        Math.hypot(x - s.stageX, y - s.stageY),
        Math.hypot(x - (s.stageX + s.stageW), y - s.stageY),
        Math.hypot(x - s.stageX, y - (s.stageY + s.stageH)),
        Math.hypot(x - (s.stageX + s.stageW), y - (s.stageY + s.stageH))
      );
      const band = s.mobile ? 22 : 32;
      const maxR = maxDist + band * 2;

      s.morph = {
        originX: x,
        originY: y,
        t: 0,
        duration: MORPH_DURATION,
        maxR,
        prevR: 0,
        band,
        fromMask,
        fromLums,
        fromAccents,
        toIdx: nextIndex,
        toGrid,
      };
      pushRing(x, y);
      run();
    };

    const releasePointer = () => {
      delete host.dataset.ascHover;
      const wasInside = s.inside;
      s.inside = false;
      s.lx = NaN;
      s.ly = NaN;
      if (wasInside || !isSettled()) run();
    };

    /* the hand stamps along the whole line since its last frame, a
       stamp every third of a radius, so a flick is one stroke */
    const onPointerMove = (e: PointerEvent) => {
      if (!s.cols) return;
      const { x, y } = where(e);

      if (isInteractiveTarget(e.target) || y < TOP_NAV_HEIGHT) {
        releasePointer();
        return;
      }

      const rad = radius();
      if (isNearStage(x, y, rad * 0.4)) {
        host.dataset.ascHover = 'true';
      } else {
        delete host.dataset.ascHover;
      }

      if (!isNearStage(x, y, rad * 2)) {
        if (!Number.isNaN(s.lx)) stampStroke(s.lx, s.ly, x, y, rad);
        releasePointer();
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

    const onPointerDown = (e: PointerEvent) => {
      if (!s.cols) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;

      const { x, y } = where(e);
      if (y < TOP_NAV_HEIGHT) return;

      const rad = radius();
      const onStage = isNearStage(x, y, rad * 0.4);
      s.press = { pointerId: e.pointerId, x, y, onStage };

      if (!onStage) {
        const maxRingR = Math.max(260, Math.hypot(s.stageW, s.stageH) * 0.95);
        const ringBand = s.mobile ? 18 : 26;
        if (isNearStage(x, y, maxRingR + ringBand * 2.5)) {
          pushRing(x, y);
          run();
        }
        return;
      }

      if (e.pointerType === 'touch') {
        s.hx = x;
        s.hy = y;
        s.lx = x;
        s.ly = y;
        stamp(x, y, rad, 0.5);
        run();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') releasePointer();
      const press = s.press;
      s.press = null;
      if (!press || press.pointerId !== e.pointerId || !press.onStage) return;
      if (isInteractiveTarget(e.target)) return;

      const { x, y } = where(e);
      if (y < TOP_NAV_HEIGHT) return;
      if (Math.hypot(x - press.x, y - press.y) > TAP_SLOP) return;
      if (!isNearStage(x, y, radius() * 0.6)) return;
      if (window.getSelection()?.toString().trim()) return;

      triggerPoseSwitch(x, y);
    };

    const onPointerCancel = () => {
      s.press = null;
      releasePointer();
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
      paint();
    };

    /* a theme flip turns the shading round, so the field is re-toned */
    const themeObserver = new MutationObserver(() => {
      if (document.documentElement.classList.contains('dark') === s.dark) return;
      readPalette();
      retone();
      paint();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const headingEl = host.querySelector<HTMLElement>('#hero-heading');
    let headingObserver: MutationObserver | null = null;
    if (headingEl && typeof MutationObserver !== 'undefined') {
      headingObserver = new MutationObserver(onResize);
      headingObserver.observe(headingEl, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(host);
      if (headingEl) {
        resizeObserver.observe(headingEl);
        if (headingEl.parentElement && headingEl.parentElement !== host) {
          resizeObserver.observe(headingEl.parentElement);
        }
      }
      const ctaEl = host.querySelector<HTMLElement>('a[href="#projects"]');
      if (ctaEl) resizeObserver.observe(ctaEl);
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

    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerdown', onPointerDown, { passive: true });
    host.addEventListener('pointerup', onPointerUp, { passive: true });
    host.addEventListener('pointerleave', releasePointer, { passive: true });
    host.addEventListener('pointercancel', onPointerCancel, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) onResize();
      });
    }

    if (build(true)) paint();

    return () => {
      disposed = true;
      stopLoop();
      delete host.dataset.ascHover;
      themeObserver.disconnect();
      headingObserver?.disconnect();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointerup', onPointerUp);
      host.removeEventListener('pointerleave', releasePointer);
      host.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [sectionRef]);

  return (
    <canvas
      ref={cv}
      aria-hidden="true"
      className="asc-canvas pointer-events-none select-none w-full h-full opacity-0 data-[ascii-wake=ready]:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    />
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
