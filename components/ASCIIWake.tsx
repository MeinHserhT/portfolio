'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import {
  adaptAsciiColor,
  copyDioramaGridBuffers,
  createDioramaGridBuffers,
  isDioramaLoaded,
  loadDioramaAsset,
  pickAsciiGlyphIndex,
  preloadAllDioramas,
  sampleDioramaGrid,
  subscribeDioramaLoad,
  type DioramaGridBuffers,
  type GridGeometry,
  type RgbColor,
} from '@/lib/hero-diorama-assets';
import {
  HERO_FIELDS,
  HERO_FIELD_ASPECT,
  pickNextHeroField,
} from '@/lib/hero-fields';
import {
  WAVE_BAND_DESKTOP,
  WAVE_BAND_MOBILE,
  WAVE_CREST_PUSH_DESKTOP,
  WAVE_CREST_PUSH_MOBILE,
  WAVE_HEAT_INJECT,
  WAVE_MORPH_DURATION,
  WAVE_RING_UNDULATION_RATIO,
  WAVE_UNDULATION_RATIO,
  computeWaveFrontRadius,
  computeWaveMaxRadius,
  createWaveCellSample,
  evaluateWaveCell,
  organicWaveOffset,
} from '@/lib/hero-wave';

/* == Hybrid Pixel-Backed Colored ASCII Wake ================================
   Adapted from Bencho's AsciiWake by Lorenzo Cabra
   https://bencho.dev/blocks/ascii-wake (MIT License, https://bencho.dev/licence)

   Interactive Colored ASCII stage cycling through 4 floating isometric 2.5D
   Saigon mini-dioramas (badminton default, coding, cycling, coffee) sampled
   from 320x320 RGBA WebP pixel-art assets.
   - Rest state renders a Hybrid Pixel-Backed Colored ASCII surface: a subtle
     seamless pixel-art backing tile under crisp theme-adapted colored ASCII
     glyphs, gentle emissive shimmer on lamps/monitors/glints, and a calm
     breathing vertical float.
   - Pointer hover/touch drags a cooling ASCII wake (TRAIL = 1.2s) that leans
     glyphs toward the hand, scrambles characters deterministically, brightens
     cells, and tints hottest wake cores toward Signal Vermilion.
   - Clicking or tapping the diorama switches scenes via a shuffle-bag and an
     organic Signal Vermilion wave morph (lib/hero-wave.ts) blending alpha,
     RGB, luminance, and emissive state 1:1 with crest glow and radial push.
   - Clicking outside the diorama emits an organic expanding ring wave.
   - Pauses cleanly to 0% CPU whenever off-screen or in a hidden tab; honors
     prefers-reduced-motion with calmer float, pull = 0, push = 0, and
     instant scene swaps. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* lightest to densest; index 0 is blank */
const RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'] as const;
const RAMP_TOP = RAMP.length - 1;

/* system monospace -- zero font downloads */
const MONO = `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace`;

/* character sizing tuned for crisp architectural fidelity & readable glyphs */
const DESKTOP_SIZE = 7.2;
const MOBILE_SIZE = 5.0;
/* transparent edge threshold for diorama cells */
const ALPHA_CUTOFF = 0.12;
/* how wide the wake is, 0..100 */
const REACH = 60;
/* seconds for the wake to cool */
const TRAIL = 1.2;
/* how far glyphs lean toward the hand, 0..100 */
const PULL = 40;
/* below this much heat a cell stays in its resting state */
const COLD = 0.04;
/* how long an off-object ring wave takes to spread and fade, s */
const RING_S = 2.2;

const MOBILE_BREAKPOINT = 640;
const DESKTOP_BREAKPOINT = 1024;
const CONTENT_MAX_WIDTH = 1160;
const CONTENT_GUTTER = 32;
const TOP_NAV_HEIGHT = 68;
const MAX_RINGS = 8;
const MAX_STAMP_STEPS = 64;
const REDUCED_MOTION_TIME_SCALE = 0.45;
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
  phase: number;
}

interface MorphState {
  originX: number;
  originY: number;
  t: number;
  duration: number;
  maxR: number;
  prevR: number;
  band: number;
  undulationAmp: number;
  phase: number;
  fromGrid: DioramaGridBuffers;
  toIdx: number;
  toGrid: DioramaGridBuffers;
}

interface PressState {
  pointerId: number;
  x: number;
  y: number;
  onStage: boolean;
}

function parseCssColorToRgb(
  color: string,
  fallback: readonly [number, number, number]
): [number, number, number] {
  const trimmed = color.trim();
  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return [r, g, b];
      }
    } else if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return [r, g, b];
      }
    }
  }
  const nums = trimmed.match(/[\d.]+/g)?.map(Number);
  if (nums && nums.length >= 3 && nums.slice(0, 3).every(Number.isFinite)) {
    return [
      clamp(Math.round(nums[0]), 0, 255),
      clamp(Math.round(nums[1]), 0, 255),
      clamp(Math.round(nums[2]), 0, 255),
    ];
  }
  return [fallback[0], fallback[1], fallback[2]];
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
      loadSettled: false,
      accentRgb: [232, 74, 39] as [number, number, number],
      crestAccentRgb: [255, 110, 74] as [number, number, number],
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
      /* active diorama, shuffle bag, ambient clock, and reusable buffers */
      activePoseIdx: 0,
      shuffleBag: [] as number[],
      animTime: 0,
      activeGrid: createDioramaGridBuffers(0),
      morphFromGrid: createDioramaGridBuffers(0),
      morphTargetGrid: createDioramaGridBuffers(0),
      /* per-frame Pass 2 glyph scratch buffers (zero heap allocations per frame) */
      visX: new Float32Array(0),
      visY: new Float32Array(0),
      visGlyph: new Uint8Array(0),
      visR: new Uint8ClampedArray(0),
      visG: new Uint8ClampedArray(0),
      visB: new Uint8ClampedArray(0),
      visAlpha: new Float32Array(0),
      geom: {
        cols: 0,
        rows: 0,
        ox: 0,
        oy: 0,
        cw: 0,
        ch: 0,
        stageX: 0,
        stageY: 0,
        stageW: 0,
        stageH: 0,
      } as GridGeometry,
      morph: null as MorphState | null,
      press: null as PressState | null,
      /* pointer tracking & magnetic pull presence */
      hx: -999,
      hy: -999,
      lx: NaN,
      ly: NaN,
      near: 0,
      inside: false,
      /* rings expanding from off-diorama clicks */
      rings: [] as RingWave[],
      deal: 0,
      tick: 0,
      raf: 0,
      ratio: 1,
    };

    const waveCell = createWaveCellSample();
    const adaptedRgb: RgbColor = { r: 0, g: 0, b: 0 };

    const readPalette = () => {
      const inkStr = getComputedStyle(canvas).color;
      const rgb = inkStr.match(/[\d.]+/g)?.map(Number);
      const dark =
        rgb && rgb.length >= 3
          ? rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 128
          : document.documentElement.classList.contains('dark');
      const accentStr =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--accent')
          .trim() || (dark ? '#E84A27' : '#C43414');
      s.dark = dark;
      s.accentRgb = parseCssColorToRgb(
        accentStr,
        dark ? [232, 74, 39] : [196, 52, 20]
      );
      s.crestAccentRgb = dark ? [255, 110, 74] : s.accentRgb;
    };

    const sampleInto = (idx: number, target: DioramaGridBuffers): boolean =>
      sampleDioramaGrid(HERO_FIELDS[idx].id, s.geom, target);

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

    /* living motion runs while visible and active tab; pauses cleanly off-screen or hidden */
    const isSettled = () => false;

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

    /* build aligned orthogonal character grid fitted to the diorama stage */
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
      s.cw = effSize * 0.62;
      s.ch = effSize * 0.86;
      s.font = `600 ${effSize}px ${MONO}`;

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
        box.width > s.cw ? Math.max(0, Math.floor(box.width / s.cw)) : 0;
      s.rows =
        box.height > s.ch ? Math.max(0, Math.floor(box.height / s.ch)) : 0;

      const total = s.cols * s.rows;
      if (s.morph) {
        s.activePoseIdx = s.morph.toIdx;
        s.morph = null;
      }

      s.activeGrid = createDioramaGridBuffers(total);
      s.morphFromGrid = createDioramaGridBuffers(total);
      s.morphTargetGrid = createDioramaGridBuffers(total);
      s.heat = new Float32Array(total);
      s.visX = new Float32Array(total);
      s.visY = new Float32Array(total);
      s.visGlyph = new Uint8Array(total);
      s.visR = new Uint8ClampedArray(total);
      s.visG = new Uint8ClampedArray(total);
      s.visB = new Uint8ClampedArray(total);
      s.visAlpha = new Float32Array(total);

      /* center the character grid cleanly within the stage box */
      s.ox = box.x + (box.width - s.cols * s.cw) / 2;
      s.oy = box.y + (box.height - s.rows * s.ch) / 2;

      s.geom.cols = s.cols;
      s.geom.rows = s.rows;
      s.geom.ox = s.ox;
      s.geom.oy = s.oy;
      s.geom.cw = s.cw;
      s.geom.ch = s.ch;
      s.geom.stageX = s.stageX;
      s.geom.stageY = s.stageY;
      s.geom.stageW = s.stageW;
      s.geom.stageH = s.stageH;

      const sampled = sampleInto(s.activePoseIdx, s.activeGrid);
      if (sampled) s.loadSettled = true;
      canvas.dataset.asciiPose = HERO_FIELDS[s.activePoseIdx].id;

      return true;
    };

    /* drop wake heat in a soft radial brush over visible diorama cells */
    const stamp = (x: number, y: number, rad: number, amt: number) => {
      if (!s.cols || !s.rows || rad <= 0) return;
      const lx = x - s.ox;
      const ly = y - s.oy;
      const c0 = Math.max(0, Math.floor((lx - rad) / s.cw));
      const c1 = Math.min(s.cols - 1, Math.ceil((lx + rad) / s.cw));
      const r0 = Math.max(0, Math.floor((ly - rad) / s.ch));
      const r1 = Math.min(s.rows - 1, Math.ceil((ly + rad) / s.ch));
      const R2 = rad * rad;
      const activeAlpha = s.activeGrid.alpha;
      const morphToAlpha = s.morph ? s.morph.toGrid.alpha : null;
      for (let j = r0; j <= r1; j++) {
        const dy = (j + 0.5) * s.ch - ly;
        const rowOffset = j * s.cols;
        for (let i = c0; i <= c1; i++) {
          const k = rowOffset + i;
          if (
            activeAlpha[k] <= ALPHA_CUTOFF &&
            (!morphToAlpha || morphToAlpha[k] <= ALPHA_CUTOFF)
          ) {
            continue;
          }
          const dx = (i + 0.5) * s.cw - lx;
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

      const dark = s.dark;
      const [ar, ag, ab] = s.accentRgb;
      const [cr, cg, cb] = s.crestAccentRgb;

      /* subtle vertical breathing float (calmer under prefers-reduced-motion) */
      const floatAmp = s.reducedMotion ? 0.8 : s.mobile ? 1.5 : 2.1;
      const floatY = Math.sin(s.animTime * 1.45) * floatAmp;

      const maxPull = s.reducedMotion ? 0 : s.mobile ? 9 : 14;
      const lean = (PULL / 100) * s.near;
      const rad = radius();
      const far = rad * 2;
      const far2 = far * far;
      const R2 = rad * rad;

      const maxRingR = Math.max(260, Math.hypot(s.stageW, s.stageH) * 0.95);
      const ringBand = s.mobile ? 18 : 26;
      const ringUndulationAmp = ringBand * WAVE_RING_UNDULATION_RATIO;
      const ringDampDist = ringBand * 1.5;

      const rings = s.rings.map((r) => {
        const p = r.t / RING_S;
        const e = 1 - Math.pow(1 - p, 3);
        return {
          x: r.x,
          y: r.y,
          R: 8 + e * maxRingR,
          amp: 0.85 * (1 - p) * (1 - p) * Math.min(1, p * 10),
          phase: r.phase,
        };
      });

      const morph = s.morph;
      let morphP = 0;
      let morphFrontR = 0;
      let morphMaxPush = 0;
      if (morph) {
        morphP = clamp(morph.t / morph.duration, 0, 1);
        morphFrontR = computeWaveFrontRadius(morphP, morph.band, morph.maxR);
        morphMaxPush = s.reducedMotion
          ? 0
          : s.mobile
            ? WAVE_CREST_PUSH_MOBILE
            : WAVE_CREST_PUSH_DESKTOP;
      }

      const active = s.activeGrid;
      const baseBackOpacity = dark ? 0.28 : 0.34;
      const hotBackBoost = dark ? 0.22 : 0.16;
      /* slight 0.5px overlap eliminates subpixel seams between adjacent backing tiles */
      const rectW = s.cw + 0.5;
      const rectH = s.ch + 0.5;
      const halfRectW = rectW * 0.5;
      const halfRectH = rectH * 0.5;

      let lastR = -1;
      let lastG = -1;
      let lastB = -1;
      let lastAlpha = -1;
      const setRgbFill = (r: number, gr: number, b: number) => {
        if (r !== lastR || gr !== lastG || b !== lastB) {
          lastR = r;
          lastG = gr;
          lastB = b;
          g.fillStyle = `rgb(${r},${gr},${b})`;
        }
      };
      const setAlpha = (a: number) => {
        if (Math.abs(a - lastAlpha) > 0.004) {
          lastAlpha = a;
          g.globalAlpha = a;
        }
      };

      let visCount = 0;

      /* Pass 1: Evaluate visible cells, draw pixel-art color backing tiles,
         and queue colored ASCII glyph state into scratch typed arrays. */
      for (let j = 0; j < s.rows; j++) {
        const y0 = s.oy + (j + 0.5) * s.ch;
        const cy = y0 + floatY;
        const rowOffset = j * s.cols;

        for (let i = 0; i < s.cols; i++) {
          const k = rowOffset + i;
          const cx = s.ox + (i + 0.5) * s.cw;

          let alpha: number;
          let pr: number;
          let pg: number;
          let pb: number;
          let lum: number;
          let em: number;
          let ringH = 0;
          let wavePushX = 0;
          let wavePushY = 0;

          if (morph) {
            const fromG = morph.fromGrid;
            const toG = morph.toGrid;
            const fa = fromG.alpha[k];
            const ta = toG.alpha[k];
            if (fa <= ALPHA_CUTOFF && ta <= ALPHA_CUTOFF) continue;

            evaluateWaveCell(
              cx - morph.originX,
              y0 - morph.originY,
              morphFrontR,
              morph.band,
              morph.undulationAmp,
              morph.phase,
              morphMaxPush,
              morphP,
              waveCell
            );
            const mu = waveCell.mu;
            if (mu <= 0) {
              alpha = fa;
              pr = fromG.r[k];
              pg = fromG.g[k];
              pb = fromG.b[k];
              lum = fromG.lum[k];
              em = fromG.emissive[k];
            } else if (mu >= 1) {
              alpha = ta;
              pr = toG.r[k];
              pg = toG.g[k];
              pb = toG.b[k];
              lum = toG.lum[k];
              em = toG.emissive[k];
            } else {
              const wf = fa * (1 - mu);
              const wt = ta * mu;
              alpha = wf + wt;
              if (alpha <= ALPHA_CUTOFF) continue;
              const invW = 1 / alpha;
              pr = (fromG.r[k] * wf + toG.r[k] * wt) * invW;
              pg = (fromG.g[k] * wf + toG.g[k] * wt) * invW;
              pb = (fromG.b[k] * wf + toG.b[k] * wt) * invW;
              lum = (fromG.lum[k] * wf + toG.lum[k] * wt) * invW;
              em = wt >= wf ? toG.emissive[k] : fromG.emissive[k];
            }
            if (alpha <= ALPHA_CUTOFF) continue;
            ringH += waveCell.crest;
            if (morphMaxPush > 0) {
              wavePushX = waveCell.pushX;
              wavePushY = waveCell.pushY;
            }
          } else {
            alpha = active.alpha[k];
            if (alpha <= ALPHA_CUTOFF) continue;
            pr = active.r[k];
            pg = active.g[k];
            pb = active.b[k];
            lum = active.lum[k];
            em = active.emissive[k];
          }

          /* wake heat from cooling trail + live hand proximity + expanding rings */
          let h = s.heat[k];
          if (s.near > 0.002 && R2 > 0) {
            const q = ((cx - s.hx) ** 2 + (cy - s.hy) ** 2) / R2;
            if (q < 1) h = Math.max(h, 0.95 * s.near * (1 - q) * (1 - q));
          }
          for (let ri = 0; ri < rings.length; ri++) {
            const r = rings[ri];
            const dx = cx - r.x;
            const dy = cy - r.y;
            const dist = Math.hypot(dx, dy);
            const ringOffset = organicWaveOffset(
              dx,
              dy,
              dist,
              r.phase,
              ringUndulationAmp,
              ringDampDist
            );
            const d = (dist - (r.R + ringOffset)) / ringBand;
            if (d > -2.5 && d < 2.5) ringH += r.amp * Math.exp(-d * d);
          }
          h += ringH;
          h *= 0.65 + 0.35 * alpha;
          const hClamped = h > 1 ? 1 : h < 0 ? 0 : h;

          /* magnetic lean toward pointer */
          let pullX = 0;
          let pullY = 0;
          if (lean > 0.002 && maxPull > 0) {
            const dx = s.hx - cx;
            const dy = s.hy - cy;
            const d2 = dx * dx + dy * dy;
            if (d2 < far2) {
              const f = 1 - d2 / far2;
              const d = Math.sqrt(d2) || 1;
              const pullDist = Math.min(d * 0.6, maxPull * lean * f * f);
              pullX = (dx / d) * pullDist;
              pullY = (dy / d) * pullDist;
            }
          }

          /* subtle ambient shimmer for emissive highlights (lamps, screens, glints) */
          const emPulse =
            em === 1 ? 0.5 + 0.5 * Math.sin(s.animTime * 2.4 + k * 0.731) : 0;

          /* compute adapted Colored ASCII color once for Light backing & glyphs */
          adaptAsciiColor(pr, pg, pb, lum, dark, adaptedRgb);

          /* draw pixel-art color backing tile */
          let backAlpha =
            alpha * (baseBackOpacity + hClamped * hotBackBoost + emPulse * 0.08);
          if (backAlpha > 0.68) backAlpha = 0.68;

          let br = dark ? pr : adaptedRgb.r;
          let bg = dark ? pg : adaptedRgb.g;
          let bb = dark ? pb : adaptedRgb.b;
          if (ringH > 0.16) {
            const ct = clamp((ringH - 0.16) * 0.85, 0, 0.72);
            br += (cr - br) * ct;
            bg += (cg - bg) * ct;
            bb += (cb - bb) * ct;
          } else if (hClamped > 0.45) {
            const wt = clamp((hClamped - 0.45) * 0.55, 0, 0.32);
            br += (ar - br) * wt;
            bg += (ag - bg) * wt;
            bb += (ab - bb) * wt;
          }

          setAlpha(backAlpha);
          setRgbFill(
            clamp(Math.round(br), 0, 255),
            clamp(Math.round(bg), 0, 255),
            clamp(Math.round(bb), 0, 255)
          );
          const bx = cx + pullX * 0.35 + wavePushX;
          const by = cy + pullY * 0.35 + wavePushY;
          g.fillRect(bx - halfRectW, by - halfRectH, rectW, rectH);

          /* compute Colored ASCII glyph color, character, and opacity */
          let gr = adaptedRgb.r;
          let gg = adaptedRgb.g;
          let gb = adaptedRgb.b;

          if (em === 1) {
            if (dark) {
              gr = Math.min(255, gr + emPulse * 18);
              gg = Math.min(255, gg + emPulse * 14);
              gb = Math.min(255, gb + emPulse * 8);
            } else {
              gr = Math.max(0, gr - emPulse * 10);
              gg = Math.max(0, gg - emPulse * 10);
              gb = Math.max(0, gb - emPulse * 12);
            }
          }

          if (h > COLD) {
            const wake = clamp((h - COLD) / (1 - COLD), 0, 1);
            if (dark) {
              gr += (255 - gr) * wake * 0.22;
              gg += (255 - gg) * wake * 0.22;
              gb += (255 - gb) * wake * 0.18;
            } else {
              const deep = 1 - wake * 0.14;
              gr *= deep;
              gg *= deep;
              gb *= deep;
            }
            if (h > 0.42) {
              const coreTint =
                clamp((h - 0.42) / 0.58, 0, 1) * (dark ? 0.55 : 0.62);
              gr += (ar - gr) * coreTint;
              gg += (ag - gg) * coreTint;
              gb += (ab - gb) * coreTint;
            }
          }

          if (ringH > 0.14) {
            const crestTint = clamp((ringH - 0.14) / 0.52, 0, 0.92);
            gr += (cr - gr) * crestTint;
            gg += (cg - gg) * crestTint;
            gb += (cb - gb) * crestTint;
          }

          let idx = pickAsciiGlyphIndex(lum, h, dark, RAMP_TOP);
          if (h > COLD) {
            idx = clamp(
              Math.round(
                idx + (hash(k, s.deal) - 0.5) * 2.0 * Math.min(1, h * 2)
              ),
              1,
              RAMP_TOP
            );
          } else if (em === 1 && emPulse > 0.8 && idx < RAMP_TOP) {
            idx += 1;
          }

          const edgeFade =
            alpha >= 0.42
              ? 1
              : 0.42 + ((alpha - ALPHA_CUTOFF) / (0.42 - ALPHA_CUTOFF)) * 0.58;
          const glyphBase = dark ? 0.9 : 0.94;
          const glyphAlpha = clamp(
            (glyphBase + 0.06 * alpha + hClamped * 0.08 + emPulse * 0.04) *
              edgeFade,
            0.35,
            1
          );

          s.visX[visCount] = cx + pullX + wavePushX;
          s.visY[visCount] = cy + pullY + wavePushY;
          s.visGlyph[visCount] = idx;
          s.visR[visCount] = clamp(Math.round(gr), 0, 255);
          s.visG[visCount] = clamp(Math.round(gg), 0, 255);
          s.visB[visCount] = clamp(Math.round(gb), 0, 255);
          s.visAlpha[visCount] = glyphAlpha;
          visCount++;
        }
      }

      /* Pass 2: Draw all Colored ASCII glyphs cleanly over the backing layer */
      if (visCount > 0) {
        g.font = s.font;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let n = 0; n < visCount; n++) {
          setAlpha(s.visAlpha[n]);
          setRgbFill(s.visR[n], s.visG[n], s.visB[n]);
          g.fillText(RAMP[s.visGlyph[n]], s.visX[n], s.visY[n]);
        }
      }
      g.globalAlpha = 1;

      if (
        (visCount > 0 || s.loadSettled) &&
        canvas.dataset.asciiWake !== 'ready'
      ) {
        canvas.dataset.asciiWake = 'ready';
      }
    };

    const stopLoop = () => {
      if (s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
    };

    /* rAF loop pauses cleanly to 0% CPU off-screen or in hidden tabs */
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
        s.animTime += dt * (s.reducedMotion ? REDUCED_MOTION_TIME_SCALE : 1);

        /* smooth exponential wake cooling */
        const keep = Math.exp((-dt * 3) / TRAIL);
        for (let k = 0; k < s.heat.length; k++) {
          const h = s.heat[k] * keep;
          s.heat[k] = h < 0.003 ? 0 : h;
        }

        /* advance organic wave morph and inject wake heat along newly swept cells */
        if (s.morph) {
          const m = s.morph;
          m.t += dt;
          const p = clamp(m.t / m.duration, 0, 1);
          const frontR = computeWaveFrontRadius(p, m.band, m.maxR);
          const prevR = m.prevR;
          const dampDist = m.band * 1.5;
          const toAlpha = m.toGrid.alpha;

          for (let j = 0; j < s.rows; j++) {
            const y = s.oy + (j + 0.5) * s.ch;
            const dy = y - m.originY;
            const rowOffset = j * s.cols;
            for (let i = 0; i < s.cols; i++) {
              const k = rowOffset + i;
              if (toAlpha[k] <= ALPHA_CUTOFF) continue;
              const cx = s.ox + (i + 0.5) * s.cw;
              const dx = cx - m.originX;
              const dist = Math.hypot(dx, dy);
              const offset = organicWaveOffset(
                dx,
                dy,
                dist,
                m.phase,
                m.undulationAmp,
                dampDist
              );
              const effPrev = prevR + offset;
              const effCurr = frontR + offset;
              if (
                dist >= effPrev &&
                dist <= effCurr &&
                s.heat[k] < WAVE_HEAT_INJECT
              ) {
                s.heat[k] = WAVE_HEAT_INJECT;
              }
            }
          }
          m.prevR = frontR;

          if (p >= 1) {
            s.activePoseIdx = m.toIdx;
            const prevActive = s.activeGrid;
            s.activeGrid = m.toGrid;
            s.morphTargetGrid = prevActive;
            s.morph = null;
          }
        }

        s.rings = s.rings.filter((r) => (r.t += dt) < RING_S);
        s.near += ((s.inside ? 1 : 0) - s.near) * (1 - Math.pow(0.004, dt));
        s.tick += dt;
        if (s.tick > 0.07) {
          s.tick = 0;
          s.deal = (s.deal + 1) | 0;
        }

        paint();
        s.raf = requestAnimationFrame(step);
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
      s.rings.push({ x, y, t: 0, phase: Math.random() * TWO_PI });
    };

    const triggerPoseSwitch = (x: number, y: number) => {
      const currentPoseIdx = s.morph ? s.morph.toIdx : s.activePoseIdx;
      const { nextIndex, nextBag } = pickNextHeroField(
        currentPoseIdx,
        s.shuffleBag,
        HERO_FIELDS.length
      );
      s.shuffleBag = nextBag;
      const nextId = HERO_FIELDS[nextIndex].id;
      canvas.dataset.asciiPose = nextId;
      loadDioramaAsset(nextId);

      if (s.reducedMotion) {
        s.activePoseIdx = nextIndex;
        sampleInto(nextIndex, s.activeGrid);
        s.morph = null;
        pushRing(x, y);
        paint();
        run();
        return;
      }

      const total = s.cols * s.rows;
      const fromGrid = s.morphFromGrid;

      if (!s.morph) {
        copyDioramaGridBuffers(s.activeGrid, fromGrid, total);
      } else {
        /* Bake exact in-flight organic wave state into morphFromGrid in place
           before sampling the new target diorama into morphTargetGrid. */
        const cur = s.morph;
        const curP = clamp(cur.t / cur.duration, 0, 1);
        const curFrontR = computeWaveFrontRadius(curP, cur.band, cur.maxR);
        const toG = cur.toGrid;

        for (let j = 0; j < s.rows; j++) {
          const y0 = s.oy + (j + 0.5) * s.ch;
          const dy = y0 - cur.originY;
          const rowOffset = j * s.cols;
          for (let i = 0; i < s.cols; i++) {
            const k = rowOffset + i;
            const fa = fromGrid.alpha[k];
            const ta = toG.alpha[k];
            if (fa <= ALPHA_CUTOFF && ta <= ALPHA_CUTOFF) {
              fromGrid.alpha[k] = 0;
              fromGrid.r[k] = 0;
              fromGrid.g[k] = 0;
              fromGrid.b[k] = 0;
              fromGrid.lum[k] = 0;
              fromGrid.emissive[k] = 0;
              continue;
            }
            const cx = s.ox + (i + 0.5) * s.cw;
            evaluateWaveCell(
              cx - cur.originX,
              dy,
              curFrontR,
              cur.band,
              cur.undulationAmp,
              cur.phase,
              0,
              curP,
              waveCell
            );
            const mu = waveCell.mu;
            if (mu <= 0) {
              continue;
            } else if (mu >= 1) {
              fromGrid.alpha[k] = ta;
              fromGrid.r[k] = toG.r[k];
              fromGrid.g[k] = toG.g[k];
              fromGrid.b[k] = toG.b[k];
              fromGrid.lum[k] = toG.lum[k];
              fromGrid.emissive[k] = toG.emissive[k];
            } else {
              const wf = fa * (1 - mu);
              const wt = ta * mu;
              const sum = wf + wt;
              if (sum <= 1e-4) {
                fromGrid.alpha[k] = 0;
                fromGrid.r[k] = 0;
                fromGrid.g[k] = 0;
                fromGrid.b[k] = 0;
                fromGrid.lum[k] = 0;
                fromGrid.emissive[k] = 0;
              } else {
                const invW = 1 / sum;
                fromGrid.alpha[k] = sum;
                fromGrid.r[k] = Math.round(
                  (fromGrid.r[k] * wf + toG.r[k] * wt) * invW
                );
                fromGrid.g[k] = Math.round(
                  (fromGrid.g[k] * wf + toG.g[k] * wt) * invW
                );
                fromGrid.b[k] = Math.round(
                  (fromGrid.b[k] * wf + toG.b[k] * wt) * invW
                );
                fromGrid.lum[k] = (fromGrid.lum[k] * wf + toG.lum[k] * wt) * invW;
                fromGrid.emissive[k] =
                  wt >= wf ? toG.emissive[k] : fromGrid.emissive[k];
              }
            }
          }
        }
      }

      sampleInto(nextIndex, s.morphTargetGrid);

      const band = s.mobile ? WAVE_BAND_MOBILE : WAVE_BAND_DESKTOP;
      const undulationAmp = band * WAVE_UNDULATION_RATIO;
      const maxR = computeWaveMaxRadius(
        x,
        y,
        s.stageX,
        s.stageY,
        s.stageW,
        s.stageH,
        band,
        undulationAmp
      );

      s.morph = {
        originX: x,
        originY: y,
        t: 0,
        duration: WAVE_MORPH_DURATION,
        maxR,
        prevR: -band,
        band,
        undulationAmp,
        phase: Math.random() * TWO_PI,
        fromGrid,
        toIdx: nextIndex,
        toGrid: s.morphTargetGrid,
      };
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
      if (s.visible && !document.hidden) {
        run();
      }
    };

    /* theme flip re-adapts palette and ASCII colors live without re-sampling */
    const themeObserver = new MutationObserver(() => {
      if (document.documentElement.classList.contains('dark') === s.dark) return;
      readPalette();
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

    /* re-sample and repaint the moment any diorama asset finishes decoding */
    const unsubscribeLoad = subscribeDioramaLoad((loadedId) => {
      if (disposed || !s.cols || !s.rows) return;
      let dirty = false;
      if (HERO_FIELDS[s.activePoseIdx].id === loadedId) {
        sampleInto(s.activePoseIdx, s.activeGrid);
        s.loadSettled = true;
        dirty = true;
      }
      if (s.morph && HERO_FIELDS[s.morph.toIdx].id === loadedId) {
        sampleInto(s.morph.toIdx, s.morph.toGrid);
        dirty = true;
      }
      if (dirty) {
        paint();
        if (s.visible && !document.hidden) run();
      }
    });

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

    const built = build(true);
    const defaultId = HERO_FIELDS[s.activePoseIdx].id;
    const onDefaultSettled = () => {
      if (disposed) return;
      s.loadSettled = true;
      if (s.cols > 0 && s.rows > 0 && isDioramaLoaded(defaultId)) {
        sampleInto(s.activePoseIdx, s.activeGrid);
      }
      paint();
      preloadAllDioramas(defaultId);
      if (s.visible && !document.hidden) run();
    };

    /* Eagerly load default 'badminton' diorama first, then preload the other 3 */
    loadDioramaAsset(defaultId, onDefaultSettled, onDefaultSettled);

    if (built && isDioramaLoaded(defaultId)) {
      paint();
    }
    if (s.visible && !document.hidden) run();

    return () => {
      disposed = true;
      stopLoop();
      unsubscribeLoad();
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

/* deterministic 0..1 hash per cell per shimmer deal */
function hash(k: number, n: number) {
  let h = (Math.imul(k, 374761393) + Math.imul(n, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export default AsciiWake;
