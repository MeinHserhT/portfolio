'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import { toneDensity } from '@/lib/hero-field-codec';
import {
  HERO_FIELDS,
  HERO_FIELD_ASPECT,
  createPoseGridBuffers,
  evaluateHeroPoseGrid,
  invalidateHeroMotionCache,
  pickNextHeroField,
  retoneHeroMotionCache,
  type GridGeometry,
  type PoseGridBuffers,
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

/* == ASCII wake ===========================================
   Adapted from Bencho's AsciiWake by Lorenzo Cabra
   https://bencho.dev/blocks/ascii-wake (MIT License, https://bencho.dev/licence)

   Interactive halftone-to-ASCII stage cycling through 4 pure 3D
   studio-lit objects (badminton default, coding, cycling, coffee)
   with continuous editorial living motion drawn in ink dots that
   vary with directional shading. The rAF clock pauses cleanly to
   0% CPU off-screen or in hidden tabs and runs a calm 0.45x living
   loop under prefers-reduced-motion (pull = 0, push = 0, instant pose swap).
   The pointer drags a wake through it:
   right under the hand the characters thicken to their densest and
   stay that way while the hand rests, and along the path it came
   from they thin back out, @ to # to + to a dot, as the wake cools.
   The glyphs lean toward the hand while it is near. Press off-object
   for an organic expanding ring; click or tap the object to shuffle-bag
   switch via one unified organic Signal Vermilion wave morph (lib/hero-wave.ts)
   that reveals the next pose 1:1 with crest glow, radial push, and a cooling
   ASCII trail.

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
  fromMask: Float32Array;
  fromLums: Float32Array;
  fromAccents: Uint8Array;
  toIdx: number;
  toGrid: PoseGridBuffers;
}

interface PressState {
  pointerId: number;
  x: number;
  y: number;
  onStage: boolean;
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
      /* active object pose, shuffle bag, living motion clock, and reusable buffers */
      activePoseIdx: 0,
      shuffleBag: [] as number[],
      animTime: 0,
      activeGrid: createPoseGridBuffers(0),
      morphTargetGrid: createPoseGridBuffers(0),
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

    const waveCell = createWaveCellSample();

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

    const bindActivePose = (grid: PoseGridBuffers) => {
      s.activeGrid = grid;
      s.mask = grid.mask;
      s.lums = grid.lums;
      s.accents = grid.accents;
    };

    const evaluateInto = (idx: number, t: number, target: PoseGridBuffers) => {
      evaluateHeroPoseGrid(HERO_FIELDS[idx].id, t, s.dark, s.geom, target);
    };

    const retone = () => {
      retoneHeroMotionCache(s.dark);
      const t = s.animTime;
      evaluateInto(s.activePoseIdx, t, s.activeGrid);
      if (s.morph) {
        evaluateInto(s.morph.toIdx, t, s.morph.toGrid);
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
      invalidateHeroMotionCache();
      s.activeGrid = createPoseGridBuffers(total);
      s.morphTargetGrid = createPoseGridBuffers(total);
      s.heat = new Float32Array(total);

      /* the grid centred in the stage, whatever is left over split */
      s.ox = box.x + (box.width - (s.cols + 0.5) * s.cw) / 2;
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

      evaluateInto(s.activePoseIdx, s.animTime, s.activeGrid);
      bindActivePose(s.activeGrid);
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
      const ringUndulationAmp = ringBand * WAVE_RING_UNDULATION_RATIO;
      const ringDampDist = ringBand * 1.5;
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
          let wavePushX = 0;
          let wavePushY = 0;

          if (morph) {
            const fm = morph.fromMask[k];
            const tm = morph.toGrid.mask[k];
            if (fm <= 0 && tm <= 0) continue;
            evaluateWaveCell(
              cx - morph.originX,
              y - morph.originY,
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
              m = fm;
              isAccent = morph.fromAccents[k] === 1;
            } else if (mu >= 1) {
              m = tm;
              isAccent = morph.toGrid.accents[k] === 1;
            } else {
              m = fm * (1 - mu) + tm * mu;
              isAccent =
                mu >= 0.5
                  ? morph.toGrid.accents[k] === 1
                  : morph.fromAccents[k] === 1;
            }
            if (m <= 0) continue;
            ringH += waveCell.crest;
            if (morphMaxPush > 0) {
              wavePushX = waveCell.pushX;
              wavePushY = waveCell.pushY;
            }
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
          for (let ri = 0; ri < rings.length; ri++) {
            const r = rings[ri];
            /* a wide band, so the ring is a soft swell rather than a line */
            const dx = cx - r.x;
            const dy = y - r.y;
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
          x += wavePushX;
          yy += wavePushY;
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

    /* the loop runs continuously for living motion while visible and active tab (0.45x under reduced motion) */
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
        let morphCompleted = false;
        s.animTime += dt * (s.reducedMotion ? REDUCED_MOTION_TIME_SCALE : 1);
        /* the cooling: the same fraction off every cell, so a trail
           of seconds T is down to a twentieth after T */
        const keep = Math.exp((-dt * 3) / TRAIL);
        for (let k = 0; k < s.heat.length; k++) {
          const h = s.heat[k] * keep;
          s.heat[k] = h < 0.003 ? 0 : h;
        }
        /* advance active organic wave morph and inject wake heat along newly swept cells */
        if (s.morph) {
          const m = s.morph;
          evaluateInto(m.toIdx, s.animTime, m.toGrid);
          m.t += dt;
          const p = clamp(m.t / m.duration, 0, 1);
          const frontR = computeWaveFrontRadius(p, m.band, m.maxR);
          const prevR = m.prevR;
          const dampDist = m.band * 1.5;
          const toMask = m.toGrid.mask;
          for (let j = 0; j < s.rows; j++) {
            const y = s.oy + (j + 0.5) * s.ch;
            const dy = y - m.originY;
            const rowShift = (j & 1) * 0.5;
            for (let i = 0; i < s.cols; i++) {
              const k = j * s.cols + i;
              if (toMask[k] <= 0) continue;
              const cx = s.ox + (i + 0.5 + rowShift) * s.cw;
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
            s.morphTargetGrid = prevActive;
            bindActivePose(m.toGrid);
            s.morph = null;
            morphCompleted = true;
          }
        }
        if (!morphCompleted) {
          evaluateInto(s.activePoseIdx, s.animTime, s.activeGrid);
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
        const still = false;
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
      canvas.dataset.asciiPose = HERO_FIELDS[nextIndex].id;

      if (s.reducedMotion) {
        s.activePoseIdx = nextIndex;
        evaluateInto(nextIndex, s.animTime, s.activeGrid);
        bindActivePose(s.activeGrid);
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
        const curP = clamp(cur.t / cur.duration, 0, 1);
        const curFrontR = computeWaveFrontRadius(curP, cur.band, cur.maxR);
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
              fromMask[k] = fm;
              fromLums[k] = cur.fromLums[k];
              fromAccents[k] = cur.fromAccents[k];
            } else if (mu >= 1) {
              fromMask[k] = tm;
              fromLums[k] = cur.toGrid.lums[k];
              fromAccents[k] = cur.toGrid.accents[k];
            } else {
              fromMask[k] = fm * (1 - mu) + tm * mu;
              fromLums[k] = mu >= 0.5 ? cur.toGrid.lums[k] : cur.fromLums[k];
              fromAccents[k] =
                mu >= 0.5 ? cur.toGrid.accents[k] : cur.fromAccents[k];
            }
          }
        }
      }

      /* Evaluate target after baking from* so an in-flight morph's toGrid is never clobbered early */
      evaluateInto(nextIndex, s.animTime, s.morphTargetGrid);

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
        fromMask,
        fromLums,
        fromAccents,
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
      if (s.visible && !document.hidden) {
        run();
      }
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
    if (s.visible && !document.hidden) run();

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
