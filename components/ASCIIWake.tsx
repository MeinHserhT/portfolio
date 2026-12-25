'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import {
  WAKE_DISSOLVE_MAX_ALPHA,
  WAKE_DISSOLVE_THRESHOLD,
  adaptAsciiColor,
  computeWakeDissolveAlpha,
  copyDioramaGridBuffers,
  createDioramaGridBuffers,
  getDioramaImage,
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

/* == Crisp Pixel-Art Diorama + Interactive Colored ASCII Wake ==============
   Wake interaction adapted from Bencho's AsciiWake by Lorenzo Cabra
   https://bencho.dev/blocks/ascii-wake (MIT License, https://bencho.dev/licence)

   Interactive Hero stage cycling through 4 floating isometric 2.5D Saigon
   mini-dioramas (badminton default, coding, cycling, coffee) rendered from
   crisp 320x320 RGBA lossless WebP pixel-art assets.
   - Rest state renders 100% razor-sharp nearest-neighbor pixel art floating
     with a gentle vertical breath and subtle sparse emissive glints on lamps
     and monitors (zero blur, zero obscuring glyphs at rest).
   - Pointer hover/touch drags a cooling Colored ASCII wake (TRAIL = 1.2s):
     heated cells dissolve via cell-sized --bg patches into vivid theme-adapted
     Colored ASCII glyphs that lean toward the hand, shimmer deterministically,
     tint hottest cores toward Signal Vermilion, and cool back (@ -> # -> + -> :)
     to reveal 100% crisp pixel art underneath.
   - Clicking or tapping the diorama switches scenes via a shuffle-bag and an
     organic Signal Vermilion ASCII wave morph (lib/hero-wave.ts) using an
     offscreen Path2D-clipped stage canvas so both outgoing and incoming pixel
     art remain razor-sharp on either side of the glowing ASCII shockwave.
   - Clicking outside the diorama emits an expanding organic ring wave that
     briefly converts touched diorama cells into shimmering Colored ASCII.
   - Pauses cleanly to 0% CPU whenever off-screen or in a hidden tab; honors
     prefers-reduced-motion with calm float, pull = 0, push = 0, and instant
     clean diorama swaps. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* lightest to densest; index 0 is blank */
const RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'] as const;
const RAMP_TOP = RAMP.length - 1;

/* system monospace -- zero font downloads */
const MONO = `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace`;

/* character sizing tuned for crisp, legible Colored ASCII wake & crest glyphs */
const DESKTOP_SIZE = 8.2;
const MOBILE_SIZE = 5.8;
/* transparent edge threshold for diorama cells */
const ALPHA_CUTOFF = 0.12;
/* how wide the wake is, 0..100 */
const REACH = 60;
/* seconds for the wake to cool */
const TRAIL = 1.2;
/* how far glyphs lean toward the hand, 0..100 */
const PULL = 40;
/* below this much heat/crest a cell stays 100% crisp pixel art */
const COLD = WAKE_DISSOLVE_THRESHOLD;
/* how long an off-object ring wave takes to spread and fade, s */
const RING_S = 2.2;
/* angular samples for the organic Path2D morph wavefront contour */
const WAVE_CONTOUR_SAMPLES = 72;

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

type MorphImageSource = HTMLImageElement | HTMLCanvasElement;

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
  fromSource: MorphImageSource | null;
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

function buildWaveClipPath(
  originX: number,
  originY: number,
  frontR: number,
  phase: number,
  undulationAmp: number,
  dampDist: number
): Path2D | null {
  if (frontR <= 0 || typeof Path2D === 'undefined') return null;
  const path = new Path2D();
  for (let i = 0; i < WAVE_CONTOUR_SAMPLES; i++) {
    const theta = (i / WAVE_CONTOUR_SAMPLES) * TWO_PI;
    const ux = Math.cos(theta);
    const uy = Math.sin(theta);
    const r = Math.max(
      0,
      frontR +
        organicWaveOffset(
          ux * frontR,
          uy * frontR,
          frontR,
          phase,
          undulationAmp,
          dampDist
        )
    );
    const px = originX + ux * r;
    const py = originY + uy * r;
    if (i === 0) {
      path.moveTo(px, py);
    } else {
      path.lineTo(px, py);
    }
  }
  path.closePath();
  return path;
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
    left = W * 0.04;
    right = W * 0.96;
    top = Math.max(70, H * 0.08);
    bottom = H * 0.49;
    if (headingTop !== undefined && Number.isFinite(headingTop)) {
      bottom = Math.min(bottom, Math.max(top, headingTop - 24));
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
    left = Math.max(W * 0.45, containerLeft + containerW * 0.49);
    if (headingRight !== undefined && Number.isFinite(headingRight)) {
      left = Math.max(left, headingRight + 24);
    }
    right = rightEdge;
    top = Math.max(72, H * 0.08);
    bottom = H * 0.82;
    if (ctaTop !== undefined && Number.isFinite(ctaTop)) {
      bottom = Math.min(bottom, Math.max(top, ctaTop - 32));
    }
    biasX = 1;
    biasY = 0.48;
  } else {
    left = W * 0.42;
    right = W * 0.96;
    top = Math.max(72, H * 0.085);
    bottom = H * 0.78;
    if (
      headingTop !== undefined &&
      Number.isFinite(headingTop) &&
      headingTop - 28 >= top + 190
    ) {
      left = W * 0.14;
      right = W * 0.92;
      bottom = Math.min(H * 0.56, headingTop - 28);
      biasX = 0.56;
      biasY = 0.5;
    } else {
      if (headingRight !== undefined && Number.isFinite(headingRight)) {
        left = Math.max(left, headingRight + 24);
      }
      biasX = 0.8;
      biasY = 0.36;
    }
  }

  const availW = Math.max(0, right - left);
  const availH = Math.max(0, bottom - top);
  if (availW <= 0 || availH <= 0) return { x: left, y: top, width: 0, height: 0 };

  const fitByHeight = availW / availH > HERO_FIELD_ASPECT;
  const height = Math.floor(fitByHeight ? availH : availW / HERO_FIELD_ASPECT);
  const width = Math.floor(fitByHeight ? height * HERO_FIELD_ASPECT : availW);
  if (width <= 0 || height <= 0) {
    return { x: Math.round(left), y: Math.round(top), width: 0, height: 0 };
  }

  return {
    x: Math.round(left + (availW - width) * biasX),
    y: Math.floor(top + (availH - height) * biasY),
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

    const stageCanvas = document.createElement('canvas');
    const stageCtx = stageCanvas.getContext('2d');
    const snapshotCanvas = document.createElement('canvas');
    const snapshotCtx = snapshotCanvas.getContext('2d');

    const s = {
      W: 0,
      H: 0,
      mobile: false,
      dark: true,
      reducedMotion: motionQuery.matches,
      visible: true,
      loadSettled: false,
      bgRgb: [11, 14, 17] as [number, number, number],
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
      const rootStyle = getComputedStyle(document.documentElement);
      const bgStr =
        rootStyle.getPropertyValue('--bg').trim() ||
        (dark ? '#0B0E11' : '#F7F8FA');
      const accentStr =
        rootStyle.getPropertyValue('--accent').trim() ||
        (dark ? '#E84A27' : '#C43414');
      s.dark = dark;
      s.bgRgb = parseCssColorToRgb(
        bgStr,
        dark ? [11, 14, 17] : [247, 248, 250]
      );
      s.accentRgb = parseCssColorToRgb(
        accentStr,
        dark ? [232, 74, 39] : [196, 52, 20]
      );
      s.crestAccentRgb = dark ? [255, 110, 74] : s.accentRgb;
    };

    const sampleInto = (idx: number, target: DioramaGridBuffers): boolean =>
      sampleDioramaGrid(HERO_FIELDS[idx].id, s.geom, target);

    /* smooth vertical breathing float (+/-2.5px desktop, scaled 0.45x under reduced motion) */
    const currentFloatY = () => {
      const baseAmp = s.mobile ? 1.8 : 2.5;
      const amp = s.reducedMotion ? baseAmp * REDUCED_MOTION_TIME_SCALE : baseAmp;
      return Math.sin(s.animTime * 1.45) * amp;
    };

    /* the wake's width: one cell's worth at 0, a broad swathe at 100 */
    const radius = () =>
      (12 + (REACH / 100) * 58) * clamp(s.stageW / 320, 0.85, 1.55);

    const maxRingRadius = () =>
      Math.max(320, Math.hypot(s.stageW, s.stageH) * 1.1);

    const isNearStage = (x: number, y: number, margin: number) =>
      s.stageW > 0 &&
      s.stageH > 0 &&
      x >= s.stageX - margin &&
      x <= s.stageX + s.stageW + margin &&
      y >= s.stageY - margin &&
      y <= s.stageY + s.stageH + margin;

    /* living motion runs while visible and active tab; pauses cleanly off-screen or hidden */
    const isSettled = () => false;

    /* composites outgoing and incoming crisp pixel-art dioramas across the organic Path2D wavefront */
    const renderMorphStageCanvas = (
      morph: MorphState,
      frontR: number
    ): boolean => {
      if (!stageCtx || s.stageW <= 0 || s.stageH <= 0) return false;
      const toImg = getDioramaImage(HERO_FIELDS[morph.toIdx].id);
      const fromSource = morph.fromSource;
      if (!fromSource && !toImg) return false;

      stageCtx.setTransform(1, 0, 0, 1, 0, 0);
      stageCtx.imageSmoothingEnabled = false;
      stageCtx.clearRect(0, 0, stageCanvas.width, stageCanvas.height);

      if (fromSource === snapshotCanvas) {
        stageCtx.drawImage(snapshotCanvas, 0, 0);
        stageCtx.setTransform(s.ratio, 0, 0, s.ratio, 0, 0);
      } else {
        stageCtx.setTransform(s.ratio, 0, 0, s.ratio, 0, 0);
        if (fromSource) {
          stageCtx.drawImage(fromSource, 0, 0, s.stageW, s.stageH);
        }
      }

      const clipPath = buildWaveClipPath(
        morph.originX - s.stageX,
        morph.originY - s.stageY,
        frontR,
        morph.phase,
        morph.undulationAmp,
        morph.band * 1.5
      );
      if (clipPath) {
        stageCtx.save();
        stageCtx.clip(clipPath);
        stageCtx.clearRect(0, 0, s.stageW + 1, s.stageH + 1);
        stageCtx.imageSmoothingEnabled = false;
        if (toImg) {
          stageCtx.drawImage(toImg, 0, 0, s.stageW, s.stageH);
        }
        stageCtx.restore();
      }
      return true;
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

      const stagePxW = Math.max(1, Math.round(s.stageW * r));
      const stagePxH = Math.max(1, Math.round(s.stageH * r));
      if (stageCanvas.width !== stagePxW || stageCanvas.height !== stagePxH) {
        stageCanvas.width = stagePxW;
        stageCanvas.height = stagePxH;
      }
      if (
        snapshotCanvas.width !== stagePxW ||
        snapshotCanvas.height !== stagePxH
      ) {
        snapshotCanvas.width = stagePxW;
        snapshotCanvas.height = stagePxH;
      }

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
      const ly = y - s.oy - currentFloatY();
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
      if (
        !s.cols ||
        !s.rows ||
        s.W <= 0 ||
        s.H <= 0 ||
        s.stageW <= 0 ||
        s.stageH <= 0
      ) {
        return;
      }
      g.setTransform(s.ratio, 0, 0, s.ratio, 0, 0);
      g.clearRect(0, 0, s.W + 1, s.H + 1);

      const dark = s.dark;
      const [bgr, bgg, bgb] = s.bgRgb;
      const [ar, ag, ab] = s.accentRgb;
      const [cr, cg, cb] = s.crestAccentRgb;

      /* smooth vertical breathing float */
      const floatY = currentFloatY();

      const maxPull = s.reducedMotion ? 0 : s.mobile ? 9 : 14;
      const lean = (PULL / 100) * s.near;
      const rad = radius();
      const far = rad * 2;
      const far2 = far * far;
      const R2 = rad * rad;

      const maxRingR = maxRingRadius();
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
      let hasArtwork = false;

      /* Base layer: 100% crisp nearest-neighbor pixel art (single image at rest,
         or Path2D-clipped outgoing/incoming composite on offscreen stageCanvas during morph). */
      g.globalAlpha = 1;
      g.imageSmoothingEnabled = false;
      if (morph) {
        morphP = clamp(morph.t / morph.duration, 0, 1);
        morphFrontR = computeWaveFrontRadius(morphP, morph.band, morph.maxR);
        morphMaxPush = s.reducedMotion
          ? 0
          : s.mobile
            ? WAVE_CREST_PUSH_MOBILE
            : WAVE_CREST_PUSH_DESKTOP;

        if (renderMorphStageCanvas(morph, morphFrontR)) {
          g.drawImage(
            stageCanvas,
            s.stageX,
            s.stageY + floatY,
            s.stageW,
            s.stageH
          );
          hasArtwork = true;
        }
      } else {
        const activeImg = getDioramaImage(HERO_FIELDS[s.activePoseIdx].id);
        if (activeImg) {
          g.drawImage(
            activeImg,
            s.stageX,
            s.stageY + floatY,
            s.stageW,
            s.stageH
          );
          hasArtwork = true;
        }
      }

      const active = s.activeGrid;
      /* cell-sized --bg dissolve patch with slight overlap prevents subpixel seams */
      const patchW = s.cw + 0.6;
      const patchH = s.ch + 0.6;
      const halfPatchW = patchW * 0.5;
      const halfPatchH = patchH * 0.5;
      const gleamSize = Math.max(1.5, Math.min(2.4, s.cw * 0.42));
      const gleamHalf = gleamSize * 0.5;
      const restGleamCap = s.reducedMotion ? 0.12 : dark ? 0.22 : 0.14;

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

      /* Pass 1: Cold cells stay 100% crisp pixel art (with subtle sparse emissive
         gleam at rest); only warmed or wave-touched cells paint a --bg dissolve
         patch and queue a Colored ASCII glyph for Pass 2. */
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

          /* wake heat from cooling trail + live hand proximity */
          let rawHeat = s.heat[k];
          if (s.near > 0.002 && R2 > 0) {
            const q = ((cx - s.hx) ** 2 + (cy - s.hy) ** 2) / R2;
            if (q < 1) {
              rawHeat = Math.max(rawHeat, 0.95 * s.near * (1 - q) * (1 - q));
            }
          }

          /* expanding organic ring waves from off-diorama clicks */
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

          const edgeWeight = 0.65 + 0.35 * alpha;
          const effHeat = clamp(rawHeat * edgeWeight, 0, 1);
          const effCrest = clamp(ringH * edgeWeight, 0, 1);
          const dissolve = computeWakeDissolveAlpha(effHeat, effCrest);

          if (dissolve <= 0) {
            /* Rest state: keep 100% crisp pixel art untouched; add only a tiny,
               sparse breathing pixel glint on bright lamp/monitor highlights. */
            if (
              !morph &&
              em === 1 &&
              alpha >= 0.55 &&
              (lum >= 0.68 || (pb >= 185 && pg >= 155)) &&
              hash(k, 17) < 0.24
            ) {
              const pulse = 0.5 + 0.5 * Math.sin(s.animTime * 2.0 + k * 1.137);
              const gleam = pulse * pulse * pulse;
              if (gleam > 0.38) {
                const gleamAlpha =
                  ((gleam - 0.38) / 0.62) * restGleamCap * alpha;
                setAlpha(gleamAlpha);
                setRgbFill(
                  Math.min(255, Math.round(pr + 68)),
                  Math.min(255, Math.round(pg + 58)),
                  Math.min(255, Math.round(pb + 48))
                );
                g.fillRect(
                  cx - gleamHalf,
                  cy - gleamHalf,
                  gleamSize,
                  gleamSize
                );
              }
            }
            continue;
          }

          /* Warmed / wave-touched cell: paint --bg dissolve patch anchored to
             the pixel cell so pixel art cleanly converts into ASCII space. */
          setAlpha(dissolve * alpha);
          setRgbFill(bgr, bgg, bgb);
          g.fillRect(cx - halfPatchW, cy - halfPatchH, patchW, patchH);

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

          /* adapt diorama pixel RGB for Dark Studio / Light Paper ASCII legibility */
          adaptAsciiColor(pr, pg, pb, lum, dark, adaptedRgb);
          let gr = adaptedRgb.r;
          let gg = adaptedRgb.g;
          let gb = adaptedRgb.b;

          const totalH = clamp(effHeat + effCrest, 0, 1);
          const wake = clamp((totalH - COLD) / (1 - COLD), 0, 1);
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

          /* blend hottest hover wake core toward Signal Vermilion --accent */
          if (effHeat > 0.42) {
            const coreTint =
              clamp((effHeat - 0.42) / 0.58, 0, 1) * (dark ? 0.55 : 0.62);
            gr += (ar - gr) * coreTint;
            gg += (ag - gg) * coreTint;
            gb += (ab - gb) * coreTint;
          }

          /* glow morph wavefront crest & ring crests vivid Signal Vermilion */
          if (effCrest > 0.08) {
            const crestTint = clamp((effCrest - 0.08) / 0.48, 0, 0.94);
            gr += (cr - gr) * crestTint;
            gg += (cg - gg) * crestTint;
            gb += (cb - gb) * crestTint;
          }

          /* ramp density cools cleanly @ -> # -> + -> : as heat fades back to 0;
             peak wave crests burst into dense @ # % * + shockwave characters. */
          const wakePresence = clamp(dissolve / WAKE_DISSOLVE_MAX_ALPHA, 0, 1);
          const baseIdx = pickAsciiGlyphIndex(lum, totalH, dark, RAMP_TOP);
          const crestFloor =
            effCrest > 0.25
              ? 5 + Math.round(clamp((effCrest - 0.25) / 0.7, 0, 1) * 4)
              : 1;
          const coolScale = clamp(wakePresence * 1.35, 0.22, 1);
          const cooledIdx = 1 + (baseIdx - 1) * coolScale;
          const shimmer =
            (hash(k, s.deal) - 0.5) * 2.0 * Math.min(1, totalH * 2);
          const idx = clamp(
            Math.round(Math.max(cooledIdx, crestFloor) + shimmer),
            1,
            RAMP_TOP
          );

          const edgeFade =
            alpha >= 0.42
              ? 1
              : 0.42 + ((alpha - ALPHA_CUTOFF) / (0.42 - ALPHA_CUTOFF)) * 0.58;
          const glyphFade = Math.pow(wakePresence, 0.65);
          const glyphBase = dark ? 0.94 : 0.96;
          const glyphAlpha = clamp(glyphBase * glyphFade * edgeFade, 0, 1);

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

      /* Pass 2: Draw all Colored ASCII glyphs cleanly over the dissolve patches */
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
        (hasArtwork || visCount > 0 || s.loadSettled) &&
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
        s.heat.fill(0);
        paint();
        run();
        return;
      }

      const total = s.cols * s.rows;
      const fromGrid = s.morphFromGrid;
      const originY = y - currentFloatY();
      let fromSource: MorphImageSource | null;

      if (!s.morph) {
        copyDioramaGridBuffers(s.activeGrid, fromGrid, total);
        fromSource = getDioramaImage(HERO_FIELDS[s.activePoseIdx].id);
      } else {
        /* Snapshot exact in-flight crisp stageCanvas composite into snapshotCanvas
           and bake matching grid buffers into morphFromGrid so rapid clicks
           transition seamlessly with zero flicker or jump. */
        const cur = s.morph;
        const curP = clamp(cur.t / cur.duration, 0, 1);
        const curFrontR = computeWaveFrontRadius(curP, cur.band, cur.maxR);
        const rendered = renderMorphStageCanvas(cur, curFrontR);
        if (rendered && snapshotCtx) {
          snapshotCtx.setTransform(1, 0, 0, 1, 0, 0);
          snapshotCtx.imageSmoothingEnabled = false;
          snapshotCtx.clearRect(
            0,
            0,
            snapshotCanvas.width,
            snapshotCanvas.height
          );
          snapshotCtx.drawImage(stageCanvas, 0, 0);
          fromSource = snapshotCanvas;
        } else {
          fromSource =
            getDioramaImage(HERO_FIELDS[cur.toIdx].id) ?? cur.fromSource;
        }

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
        originY,
        s.stageX,
        s.stageY,
        s.stageW,
        s.stageH,
        band,
        undulationAmp
      );

      s.morph = {
        originX: x,
        originY,
        t: 0,
        duration: WAVE_MORPH_DURATION,
        maxR,
        prevR: -band,
        band,
        undulationAmp,
        phase: Math.random() * TWO_PI,
        fromSource,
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
        const maxRingR = maxRingRadius();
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
      stageCanvas.width = 0;
      stageCanvas.height = 0;
      snapshotCanvas.width = 0;
      snapshotCanvas.height = 0;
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
