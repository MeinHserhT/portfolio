import { BADMINTON_ANCHORS, BADMINTON_FIELD_B64 } from './hero-badminton-field';
import { CODING_ANCHORS, CODING_FIELD_B64 } from './hero-coding-field';
import { COFFEE_ANCHORS, COFFEE_FIELD_B64 } from './hero-coffee-field';
import { CYCLING_ANCHORS, CYCLING_FIELD_B64 } from './hero-cycling-field';
import {
  HERO_FIELD_ASPECT,
  createDecodedFieldCache,
  sampleDecodedFieldInto,
  toneDensity,
  type HeroFieldId,
  type MutableHeroFieldSample,
} from './hero-field-codec';

export interface PoseGridBuffers {
  mask: Float32Array;
  lums: Float32Array;
  accents: Uint8Array;
}

export interface GridGeometry {
  cols: number;
  rows: number;
  ox: number;
  oy: number;
  cw: number;
  ch: number;
  stageX: number;
  stageY: number;
  stageW: number;
  stageH: number;
}

interface StaticBaseCacheEntry {
  key: string;
  buffers: PoseGridBuffers;
}

const ACTIVE_ALPHA = 0.18;
const ACCENT_ALPHA = 0.42;
const TWO_PI = Math.PI * 2;
const INV_ASPECT = 1 / HERO_FIELD_ASPECT;

// Cycle durations (seconds)
const BADMINTON_CYCLE_S = 1.85;
const BADMINTON_REST_PHASE = 0.36;
const COFFEE_CYCLE_S = 1.65;
const COFFEE_REST_PHASE = 0.56;
const CODING_CYCLE_S = 5.6;
const CODING_CODE_S = 3.2;
const CODING_TERM_S = 2.4;
const CODING_STEP_S = 1.6;
const CODING_TOKEN_GAP = 0.035;
const CYCLING_OMEGA = 3.2;
const CYCLING_BOB_FREQ = 4.2;
const CYCLING_BOB_AMP = 0.0055;

// 6 varied indented code-line specs for the coding pose: [indent, ...tokenLengths]
const DEV_CODE_LINES: readonly (readonly number[])[] = [
  [0.0, 0.22, 0.30, 0.16],
  [0.10, 0.18, 0.28, 0.18],
  [0.18, 0.24, 0.22],
  [0.10, 0.16, 0.32, 0.14],
  [0.18, 0.20, 0.26, 0.12],
  [0.0, 0.26, 0.20],
];

// Decoded field caches (lazy, decoded once per pose)
const getBadmintonGrid = createDecodedFieldCache(BADMINTON_FIELD_B64);
const getCodingGrid = createDecodedFieldCache(CODING_FIELD_B64);
const getCoffeeGrid = createDecodedFieldCache(COFFEE_FIELD_B64);
const getCyclingGrid = createDecodedFieldCache(CYCLING_FIELD_B64);

// Reusable scratch sample to guarantee zero heap allocations in per-cell hot loops
const _sample: MutableHeroFieldSample = {
  alpha: 0,
  lum: 0,
  isAccent: false,
};

// Reusable scratch pair for inverse bilinear solve
const _quadUV = { sx: 0, sy: 0 };

// Static base caches for poses with localized animated overlays (coffee, coding)
const _staticBaseCache: Partial<Record<HeroFieldId, StaticBaseCacheEntry>> = {};

// Wind streak parameters for cycling [baseV, phase, speed, lengthU]
const WIND_STREAKS: readonly (readonly number[])[] = [
  [0.37, 0.12, 0.92, 0.095],
  [0.44, 0.54, 1.18, 0.12],
  [0.52, 0.81, 0.96, 0.085],
  [0.60, 0.35, 1.26, 0.11],
  [0.67, 0.68, 1.04, 0.09],
];

function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function wrap01(v: number): number {
  const r = v % 1;
  return r < 0 ? r + 1 : r;
}

function geometryKey(g: GridGeometry): string {
  return `${g.cols},${g.rows},${g.ox.toFixed(2)},${g.oy.toFixed(2)},${g.cw.toFixed(3)},${g.ch.toFixed(3)},${g.stageX.toFixed(2)},${g.stageY.toFixed(2)},${g.stageW.toFixed(2)},${g.stageH.toFixed(2)}`;
}

function writeCell(
  out: PoseGridBuffers,
  k: number,
  lum: number,
  dark: boolean,
  isAccent: boolean
): void {
  const l = clamp01(lum);
  out.lums[k] = l;
  out.accents[k] = isAccent ? 1 : 0;
  out.mask[k] = toneDensity(l, dark, isAccent);
}

function rowStart(geom: GridGeometry, vMin: number): number {
  const y = geom.stageY + vMin * geom.stageH;
  return clamp(Math.floor((y - geom.oy) / geom.ch - 0.5), 0, geom.rows - 1);
}

function rowEnd(geom: GridGeometry, vMax: number): number {
  const y = geom.stageY + vMax * geom.stageH;
  return clamp(Math.ceil((y - geom.oy) / geom.ch - 0.5), 0, geom.rows - 1);
}

function colStart(geom: GridGeometry, uMin: number): number {
  const x = geom.stageX + uMin * geom.stageW;
  return clamp(Math.floor((x - geom.ox) / geom.cw - 1.0), 0, geom.cols - 1);
}

function colEnd(geom: GridGeometry, uMax: number): number {
  const x = geom.stageX + uMax * geom.stageW;
  return clamp(Math.ceil((x - geom.ox) / geom.cw), 0, geom.cols - 1);
}

function clearBuffers(out: PoseGridBuffers): void {
  out.mask.fill(0);
  out.lums.fill(0);
  out.accents.fill(0);
}

function sampleFullBase(
  grid: Uint8Array,
  dark: boolean,
  geom: GridGeometry,
  out: PoseGridBuffers
): void {
  clearBuffers(out);
  const { cols, rows, ox, oy, cw, ch, stageX, stageY, stageW, stageH } = geom;
  if (cols <= 0 || rows <= 0 || stageW <= 0 || stageH <= 0) return;

  const invW = 1 / stageW;
  const invH = 1 / stageH;

  for (let j = 0; j < rows; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    if (v < 0 || v > 1) continue;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;
    for (let i = 0; i < cols; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      if (u < 0 || u > 1) continue;
      if (!sampleDecodedFieldInto(grid, u, v, _sample)) continue;
      const isAccent = _sample.isAccent;
      if (_sample.alpha < (isAccent ? ACCENT_ALPHA : ACTIVE_ALPHA)) continue;
      writeCell(out, rowOff + i, _sample.lum, dark, isAccent);
    }
  }
}

function getStaticBase(
  poseId: 'coffee' | 'coding',
  grid: Uint8Array,
  dark: boolean,
  geom: GridGeometry
): PoseGridBuffers {
  const total = geom.cols * geom.rows;
  const key = geometryKey(geom);
  const existing = _staticBaseCache[poseId];
  if (existing && existing.key === key && existing.buffers.mask.length === total) {
    return existing.buffers;
  }

  const buffers = createPoseGridBuffers(total);
  sampleFullBase(grid, dark, geom, buffers);
  _staticBaseCache[poseId] = { key, buffers };
  return buffers;
}

function copyBuffers(src: PoseGridBuffers, dst: PoseGridBuffers): void {
  dst.mask.set(src.mask);
  dst.lums.set(src.lums);
  dst.accents.set(src.accents);
}

/**
 * Exact inverse bilinear mapping for a convex screen quad using 4 damped
 * Newton-Raphson iterations. Writes result into module-level `_quadUV`.
 */
function inverseBilinearQuad(
  u: number,
  v: number,
  tlU: number,
  tlV: number,
  trU: number,
  trV: number,
  brU: number,
  brV: number,
  blU: number,
  blV: number
): boolean {
  let s = 0.5;
  let t = 0.5;

  for (let iter = 0; iter < 5; iter++) {
    const omS = 1 - s;
    const omT = 1 - t;

    const pu = omS * omT * tlU + s * omT * trU + s * t * brU + omS * t * blU;
    const pv = omS * omT * tlV + s * omT * trV + s * t * brV + omS * t * blV;

    const fu = pu - u;
    const fv = pv - v;
    if (Math.abs(fu) < 1e-5 && Math.abs(fv) < 1e-5) break;

    const dpuDs = omT * (trU - tlU) + t * (brU - blU);
    const dpvDs = omT * (trV - tlV) + t * (brV - blV);
    const dpuDt = omS * (blU - tlU) + s * (brU - trU);
    const dpvDt = omS * (blV - tlV) + s * (brV - trV);

    const det = dpuDs * dpvDt - dpuDt * dpvDs;
    if (Math.abs(det) < 1e-9) return false;

    const invDet = 1 / det;
    s -= (fu * dpvDt - fv * dpuDt) * invDet;
    t -= (dpuDs * fv - dpvDs * fu) * invDet;
  }

  if (s < 0 || s > 1 || t < 0 || t > 1) return false;
  _quadUV.sx = s;
  _quadUV.sy = t;
  return true;
}

// ---------------------------------------------------------------------------
// 1. BADMINTON: Gentle racket sway + elastic recoil + 3D Signal Vermilion shuttlecock
// ---------------------------------------------------------------------------
function evaluateBadminton(
  timeSec: number,
  dark: boolean,
  geom: GridGeometry,
  out: PoseGridBuffers
): void {
  const { cols, rows, ox, oy, cw, ch, stageX, stageY, stageW, stageH } = geom;
  clearBuffers(out);
  if (cols <= 0 || rows <= 0 || stageW <= 0 || stageH <= 0) return;

  const grid = getBadmintonGrid();
  const pivot = BADMINTON_ANCHORS.pivot;
  const impact = BADMINTON_ANCHORS.impactPoint;
  const apex = BADMINTON_ANCHORS.apexPoint;

  const phase = wrap01(timeSec / BADMINTON_CYCLE_S + BADMINTON_REST_PHASE);

  // Gravity-eased parabolic arc: 0 at impact, 1 at apex, 0 at next impact
  const h = 4 * phase * (1 - phase);
  const su = lerp(impact.u, apex.u, h);
  const sv = lerp(impact.v, apex.v, h) - 0.055 * h * (1 - h);

  // Clear ready-juggle swing (±0.072 rad) + elastic tap & recoil around impact
  const idleSway = 0.072 * Math.sin(phase * TWO_PI + 0.2);
  const recoil =
    phase < 0.28
      ? -0.052 * Math.exp(-phase * 10.5) * Math.sin(phase * 22)
      : 0;
  const racketAngle = clamp(idleSway + recoil, -0.092, 0.092);
  const cosA = Math.cos(racketAngle);
  const sinA = Math.sin(racketAngle);

  const invW = 1 / stageW;
  const invH = 1 / stageH;

  // 1a. Rotated racket field
  for (let j = 0; j < rows; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    if (v < 0 || v > 1) continue;
    const dy = v - pivot.v;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = 0; i < cols; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      if (u < 0 || u > 1) continue;

      const dx = (u - pivot.u) * HERO_FIELD_ASPECT;
      const srcU = pivot.u + (dx * cosA + dy * sinA) * INV_ASPECT;
      const srcV = pivot.v + (-dx * sinA + dy * cosA);

      if (!sampleDecodedFieldInto(grid, srcU, srcV, _sample)) continue;
      if (_sample.alpha < ACTIVE_ALPHA) continue;
      writeCell(out, rowOff + i, _sample.lum, dark, false);
    }
  }

  // 1b. Brief Signal Vermilion impact glint ring on string bed right after strike
  if (phase < 0.15) {
    const ip = phase / 0.15;
    const ringR = lerp(0.012, 0.052, 1 - (1 - ip) * (1 - ip));
    const fade = 1 - ip;
    const rj0 = rowStart(geom, impact.v - ringR - 0.016);
    const rj1 = rowEnd(geom, impact.v + ringR + 0.016);
    const ri0 = colStart(geom, impact.u - (ringR + 0.016) * INV_ASPECT);
    const ri1 = colEnd(geom, impact.u + (ringR + 0.016) * INV_ASPECT);

    for (let j = rj0; j <= rj1; j++) {
      const v = (oy + (j + 0.5) * ch - stageY) * invH;
      const dy = v - impact.v;
      const rowShift = (j & 1) * 0.5;
      const rowOff = j * cols;
      for (let i = ri0; i <= ri1; i++) {
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        const dx = (u - impact.u) * HERO_FIELD_ASPECT;
        const dist = Math.abs(Math.sqrt(dx * dx + dy * dy) - ringR);
        if (dist < 0.011) {
          const lum = clamp01((0.72 + 0.25 * (1 - dist / 0.011)) * fade + 0.18);
          if (fade > 0.15) {
            writeCell(out, rowOff + i, lum, dark, true);
          }
        }
      }
    }
  }

  // 1c. Procedural 3D-shaded Signal Vermilion shuttlecock (~1.3x bolder, oriented along arc)
  const toImpU = (impact.u - apex.u) * HERO_FIELD_ASPECT;
  const toImpV = impact.v - apex.v;
  const velTilt = (1 - 2 * phase) * 0.42; // visibly pivots nose-up on rise, nose-down on fall
  const baseDirAngle = Math.atan2(toImpV, toImpU) + velTilt;
  // Shuttle axis points from cork toward skirt tail
  const tailDirX = -Math.cos(baseDirAngle);
  const tailDirY = -Math.sin(baseDirAngle);
  const perpX = -tailDirY;
  const perpY = tailDirX;

  const corkR = 0.021;
  const collarStart = 0.015;
  const collarEnd = 0.024;
  const skirtEnd = 0.12;
  const neckHalfW = 0.016;
  const tailHalfW = 0.054;
  const bboxPad = 0.145;

  const j0 = rowStart(geom, sv - bboxPad);
  const j1 = rowEnd(geom, sv + bboxPad);
  const i0 = colStart(geom, su - bboxPad);
  const i1 = colEnd(geom, su + bboxPad);

  for (let j = j0; j <= j1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const dy = v - sv;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = i0; i <= i1; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      const dx = (u - su) * HERO_FIELD_ASPECT;

      // Local coordinates: ax along cork->tail axis, ay perpendicular
      const ax = dx * tailDirX + dy * tailDirY;
      const ay = dx * perpX + dy * perpY;
      const absY = Math.abs(ay);

      // Solid rounded cork hemisphere (lum 0.90–0.98)
      if (ax >= -corkR && ax <= collarStart) {
        const distSq = ax * ax + ay * ay;
        if (distSq <= corkR * corkR) {
          const nz = Math.sqrt(Math.max(0, 1 - distSq / (corkR * corkR)));
          const sideLit = clamp01(0.5 - ay / (corkR * 2.2));
          const corkLum = 0.9 + 0.08 * clamp01(nz * 0.65 + sideLit * 0.35);
          writeCell(out, rowOff + i, corkLum, dark, true);
          continue;
        }
      }

      // Crisp open collar gap between cork and feathers
      if (ax > collarStart && ax < collarEnd) {
        continue;
      }

      // Fluted conical skirt with 7 sculpted feather ribs (lum 0.42–0.88)
      if (ax >= collarEnd && ax <= skirtEnd) {
        const tAx = (ax - collarEnd) / (skirtEnd - collarEnd);
        const halfW = lerp(neckHalfW, tailHalfW, Math.pow(tAx, 0.92));
        if (absY <= halfW) {
          const wNorm = ay / Math.max(1e-4, halfW); // [-1, 1]
          const ribWave = Math.cos(wNorm * 6.5 * Math.PI);
          const ribShade = 0.5 + 0.5 * ribWave;
          if (tAx > 0.88 && ribWave < -0.35) continue;

          const cylLit = clamp01(0.62 - wNorm * 0.38);
          const tipFade = 1 - tAx * 0.16;
          const skirtLum =
            (0.45 + 0.31 * cylLit + 0.14 * ribShade) * tipFade +
            (tAx < 0.08 ? 0.07 : 0);
          writeCell(out, rowOff + i, clamp(skirtLum, 0.42, 0.88), dark, true);
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 2. COFFEE: Static phin base + gravity drop + impact ripple + 3 steam wisps
// ---------------------------------------------------------------------------
function evaluateCoffee(
  timeSec: number,
  dark: boolean,
  geom: GridGeometry,
  out: PoseGridBuffers
): void {
  const { cols, rows, ox, oy, cw, ch, stageX, stageY, stageW, stageH } = geom;
  if (cols <= 0 || rows <= 0 || stageW <= 0 || stageH <= 0) {
    clearBuffers(out);
    return;
  }

  const base = getStaticBase('coffee', getCoffeeGrid(), dark, geom);
  copyBuffers(base, out);

  const invW = 1 / stageW;
  const invH = 1 / stageH;

  const { dripStart, dripEnd, surfaceRx, surfaceRy, steamOrigin } =
    COFFEE_ANCHORS;
  const steamTopV = 0.025;
  const phase = wrap01(timeSec / COFFEE_CYCLE_S + COFFEE_REST_PHASE);

  // 2a. Bolder coffee drop (swells [0..0.32], falls under gravity [0.32..0.76])
  if (phase < 0.76) {
    let dropV: number;
    let dropR: number;
    let stretchY: number;

    if (phase < 0.32) {
      const sp = phase / 0.32;
      dropV = dripStart.v + 0.014 * sp * sp;
      dropR = lerp(0.007, 0.0165, smoothstep(0, 1, sp));
      stretchY = lerp(1.0, 1.42, sp);
    } else {
      const fp = (phase - 0.32) / 0.44;
      dropV = lerp(dripStart.v + 0.014, dripEnd.v, fp * fp);
      dropR = 0.016;
      stretchY = lerp(1.42, 2.05, fp);
    }

    const rU = dropR * INV_ASPECT;
    const rV = dropR * stretchY;
    const j0 = rowStart(geom, dropV - rV * 1.4);
    const j1 = rowEnd(geom, dropV + rV * 1.15);
    const i0 = colStart(geom, dripStart.u - rU * 1.25);
    const i1 = colEnd(geom, dripStart.u + rU * 1.25);

    for (let j = j0; j <= j1; j++) {
      const v = (oy + (j + 0.5) * ch - stageY) * invH;
      const ny = (v - dropV) / rV;
      if (ny < -1.25 || ny > 1.0) continue;
      const taper = ny < 0 ? Math.max(0.22, 1 + ny * 0.6) : 1.0;
      const rowShift = (j & 1) * 0.5;
      const rowOff = j * cols;

      for (let i = i0; i <= i1; i++) {
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        const nx = (u - dripStart.u) / (rU * taper);
        const dSq = nx * nx + ny * ny;
        if (dSq <= 1.0) {
          const nz = Math.sqrt(Math.max(0, 1 - dSq));
          const lum = 0.88 + 0.1 * clamp01(nz * 0.7 - nx * 0.25);
          writeCell(out, rowOff + i, lum, dark, true);
        }
      }
    }
  }

  // 2b. Bolder surface impact ripple + brief central splash dot
  const ripT = wrap01(phase - 0.76);
  if (ripT < 0.44) {
    const rp = ripT / 0.44;
    const rScale = lerp(0.16, 0.96, 1 - (1 - rp) * (1 - rp));
    const curRx = surfaceRx * rScale;
    const curRy = surfaceRy * rScale;
    const fade = Math.pow(1 - rp, 1.25);

    const j0 = rowStart(geom, dripEnd.v - curRy * 1.4 - 0.025);
    const j1 = rowEnd(geom, dripEnd.v + curRy * 1.4);
    const i0 = colStart(geom, dripEnd.u - curRx * 1.3);
    const i1 = colEnd(geom, dripEnd.u + curRx * 1.3);

    for (let j = j0; j <= j1; j++) {
      const v = (oy + (j + 0.5) * ch - stageY) * invH;
      const dy = (v - dripEnd.v) / curRy;
      const rowShift = (j & 1) * 0.5;
      const rowOff = j * cols;

      for (let i = i0; i <= i1; i++) {
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        const dx = (u - dripEnd.u) / curRx;
        const er = Math.sqrt(dx * dx + dy * dy);
        const ringDist = Math.abs(er - 1.0);
        if (ringDist < 0.28) {
          const ringStrength = (1 - ringDist / 0.28) * fade;
          const lum = clamp01(0.8 + 0.18 * ringStrength);
          writeCell(out, rowOff + i, lum, dark, true);
        }
      }
    }

    if (ripT < 0.14) {
      const sp = ripT / 0.14;
      const splashV = dripEnd.v - 0.028 * Math.sin(sp * Math.PI);
      const sr = 0.013 * (1 - sp * 0.3);
      const sj0 = rowStart(geom, splashV - sr);
      const sj1 = rowEnd(geom, splashV + sr);
      const si0 = colStart(geom, dripEnd.u - sr * INV_ASPECT);
      const si1 = colEnd(geom, dripEnd.u + sr * INV_ASPECT);
      for (let j = sj0; j <= sj1; j++) {
        const v = (oy + (j + 0.5) * ch - stageY) * invH;
        const rowShift = (j & 1) * 0.5;
        const rowOff = j * cols;
        for (let i = si0; i <= si1; i++) {
          const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
          const dx = (u - dripEnd.u) * HERO_FIELD_ASPECT;
          const dy = v - splashV;
          if (dx * dx + dy * dy <= sr * sr) {
            writeCell(out, rowOff + i, 0.96, dark, true);
          }
        }
      }
    }
  }

  // 2c. 3 bold rising billowing Signal Vermilion steam plumes + detached rising puffs
  const steamSpanV = steamOrigin.v - steamTopV;
  const j0 = rowStart(geom, steamTopV - 0.015);
  const j1 = rowEnd(geom, steamOrigin.v + 0.008);
  const i0 = colStart(geom, steamOrigin.u - 0.16);
  const i1 = colEnd(geom, steamOrigin.u + 0.16);

  for (let j = j0; j <= j1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const normH = (steamOrigin.v - v) / steamSpanV;
    if (normH < 0 || normH > 1) continue;

    // Smooth entry above phin lid and dissolve near top
    const env = smoothstep(0.0, 0.16, normH) * smoothstep(1.0, 0.72, normH);
    const wispCenter0 =
      steamOrigin.u - 0.056 + 0.028 * Math.sin(normH * 8.5 - timeSec * 3.4);
    const wispCenter1 =
      steamOrigin.u + 0.03 * Math.sin(normH * 8.8 - timeSec * 3.7 + 2.09);
    const wispCenter2 =
      steamOrigin.u + 0.056 + 0.026 * Math.sin(normH * 8.2 - timeSec * 3.2 + 4.19);

    // Upward-traveling density packets make steam unmistakably rise in a seamless loop
    const puff0 = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(normH * 11.0 - timeSec * 4.6));
    const puff1 = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(normH * 11.0 - timeSec * 4.9 + 1.7));
    const puff2 = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(normH * 11.0 - timeSec * 4.3 + 3.4));

    const halfW0 = lerp(0.02, 0.028, normH) * (0.72 + 0.28 * puff0);
    const halfW1 = lerp(0.021, 0.03, normH) * (0.72 + 0.28 * puff1);
    const halfW2 = lerp(0.02, 0.027, normH) * (0.72 + 0.28 * puff2);

    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = i0; i <= i1; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      let best = 0;

      const d0 = Math.abs(u - wispCenter0);
      if (d0 < halfW0) {
        const s0 = (1 - d0 / halfW0) * puff0 * env;
        if (s0 > best) best = s0;
      }
      const d1 = Math.abs(u - wispCenter1);
      if (d1 < halfW1) {
        const s1 = (1 - d1 / halfW1) * puff1 * env;
        if (s1 > best) best = s1;
      }
      const d2 = Math.abs(u - wispCenter2);
      if (d2 < halfW2) {
        const s2 = (1 - d2 / halfW2) * puff2 * env;
        if (s2 > best) best = s2;
      }

      if (best > 0.14) {
        const lum = clamp(0.45 + 0.5 * best, 0.4, 0.95);
        writeCell(out, rowOff + i, lum, dark, true);
      }
    }
  }

  // 3 detached soft rising steam puffs along the curling paths
  for (let p = 0; p < 3; p++) {
    const pp = wrap01(timeSec * 0.52 + p * 0.333 + 0.2);
    const puffV = lerp(steamOrigin.v - 0.02, steamTopV + 0.01, pp);
    const laneOffset = p === 0 ? -0.056 : p === 1 ? 0 : 0.056;
    const puffU =
      steamOrigin.u +
      laneOffset +
      0.028 * Math.sin(pp * 8.5 - timeSec * 3.4 + p * 2.09);
    const puffR = lerp(0.018, 0.032, pp);
    const puffFade = Math.sin(pp * Math.PI);
    if (puffFade < 0.15) continue;

    const pj0 = rowStart(geom, puffV - puffR);
    const pj1 = rowEnd(geom, puffV + puffR);
    const pi0 = colStart(geom, puffU - puffR * INV_ASPECT);
    const pi1 = colEnd(geom, puffU + puffR * INV_ASPECT);

    for (let j = pj0; j <= pj1; j++) {
      const v = (oy + (j + 0.5) * ch - stageY) * invH;
      const dy = v - puffV;
      const rowShift = (j & 1) * 0.5;
      const rowOff = j * cols;
      for (let i = pi0; i <= pi1; i++) {
        const k = rowOff + i;
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        const dx = (u - puffU) * HERO_FIELD_ASPECT;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < puffR) {
          const strength = (1 - d / puffR) * puffFade;
          const lum = clamp(0.42 + 0.5 * strength, 0.4, 0.94);
          if (strength > 0.22 && (out.mask[k] <= 0 || out.lums[k] < lum)) {
            writeCell(out, k, lum, dark, true);
          }
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 3. CODING: Static laptop base + ambient screen breath + scrolling syntax lines & cursor
// ---------------------------------------------------------------------------
function evaluateCoding(
  timeSec: number,
  dark: boolean,
  geom: GridGeometry,
  out: PoseGridBuffers
): void {
  const { cols, rows, ox, oy, cw, ch, stageX, stageY, stageW, stageH } = geom;
  if (cols <= 0 || rows <= 0 || stageW <= 0 || stageH <= 0) {
    clearBuffers(out);
    return;
  }

  const base = getStaticBase('coding', getCodingGrid(), dark, geom);
  copyBuffers(base, out);

  const invW = 1 / stageW;
  const invH = 1 / stageH;

  const { tl, tr, br, bl } = CODING_ANCHORS.screenQuad;
  const uMin = Math.min(tl.u, bl.u);
  const uMax = Math.max(tr.u, br.u);
  const vMin = Math.min(tl.v, tr.v);
  const vMax = Math.max(bl.v, br.v);

  const j0 = rowStart(geom, vMin);
  const j1 = rowEnd(geom, vMax);
  const i0 = colStart(geom, uMin);
  const i1 = colEnd(geom, uMax);

  // Ambient screen breath + gentle glass scanline sweep (every 2.4s)
  const breath = 0.03 * Math.sin(timeSec * 1.4);
  const scanPos = wrap01(timeSec / 2.4);

  // Pure developer 2-scene loop (5.6s total):
  // Scene 0 (0.0..3.2s): Code Editor typing & scrolling
  // Scene 1 (3.2..5.6s): Terminal Build/Deploy progress bar + completion badge
  const cycleT = wrap01(timeSec / CODING_CYCLE_S) * CODING_CYCLE_S;
  const sceneIdx = cycleT < CODING_CODE_S ? 0 : 1;
  const cursorOn = Math.sin(timeSec * TWO_PI * 2.0 + 0.5) >= 0;
  const statusOn = Math.sin(timeSec * TWO_PI * 1.5 + 0.4) >= 0;

  // Scene 0 precomputation (two 1.6s line steps)
  const codeT = sceneIdx === 0 ? cycleT : 0;
  const stepIdx = Math.floor(codeT / CODING_STEP_S);
  const stepFrac = (codeT - stepIdx * CODING_STEP_S) / CODING_STEP_S;
  const scrollEase = smoothstep(0.72, 1.0, stepFrac);
  const activeTypeFrac = timeSec === 0 ? 0.65 : clamp01(stepFrac / 0.72);
  const lineCount = DEV_CODE_LINES.length;

  // Scene 1 precomputation (terminal progress bar 0 -> 1)
  const termT = sceneIdx === 1 ? (cycleT - CODING_CODE_S) / CODING_TERM_S : 0;
  const termRaw = clamp01(termT / 0.70);
  const termProg = 1 - (1 - termRaw) * (1 - termRaw);
  const termDone = termT >= 0.70;
  const termPulse = 0.76 + 0.18 * (0.5 + 0.5 * Math.sin(timeSec * TWO_PI * 3.0));

  for (let j = j0; j <= j1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = i0; i <= i1; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      if (
        !inverseBilinearQuad(
          u,
          v,
          tl.u,
          tl.v,
          tr.u,
          tr.v,
          br.u,
          br.v,
          bl.u,
          bl.v
        )
      ) {
        continue;
      }

      const sx = _quadUV.sx;
      const sy = _quadUV.sy;
      const k = rowOff + i;

      // Clear matte screen interior with subtle breathing sheen
      if (base.mask[k] > 0 && base.accents[k] === 0) {
        const scanDist = Math.abs(sy - scanPos);
        const scanBoost = scanDist < 0.08 ? 0.09 * (1 - scanDist / 0.08) : 0;
        writeCell(out, k, base.lums[k] + breath + scanBoost, dark, false);
      }

      // Top window chrome bar: blinking activity dot + 2 scene indicator pills
      if (sy >= 0.055 && sy <= 0.125 && sx >= 0.07 && sx <= 0.93) {
        if (sx >= 0.08 && sx <= 0.14) {
          if (statusOn) writeCell(out, k, 0.96, dark, true);
          continue;
        }
        for (let p = 0; p < 2; p++) {
          const px0 = 0.78 + p * 0.08;
          if (sx >= px0 && sx <= px0 + 0.055 && sy >= 0.072 && sy <= 0.108) {
            writeCell(out, k, p === sceneIdx ? 0.96 : 0.40, dark, p === sceneIdx);
          }
        }
        continue;
      }

      if (sx < 0.08 || sx > 0.92 || sy < 0.18 || sy > 0.90) continue;
      const ux = (sx - 0.08) / 0.84;
      const uy = (sy - 0.18) / 0.72;

      if (sceneIdx === 0) {
        // SCENE 0: 5-line Code Editor typing & smoothly scrolling upward
        const scrolledY = uy * 5 + scrollEase;
        const slot = Math.floor(scrolledY);
        if (slot < 0 || slot > 4) continue;
        const localY = scrolledY - slot;
        if (localY < 0.20 || localY > 0.76) continue;

        const spec = DEV_CODE_LINES[(stepIdx + slot) % lineCount];
        const indent = spec[0];

        // Compute full line end from token specs
        let fullEnd = indent;
        for (let t = 1; t < spec.length; t++) {
          fullEnd += spec[t];
          if (t < spec.length - 1) fullEnd += CODING_TOKEN_GAP;
        }

        const isActive = slot === 4;
        const typeEnd = isActive
          ? lerp(indent + 0.06, fullEnd, activeTypeFrac)
          : fullEnd;

        // Bold bright white blinking block cursor at end of active bottom line
        if (isActive && cursorOn && ux >= typeEnd + 0.02 && ux <= typeEnd + 0.11) {
          writeCell(out, k, 0.98, dark, false);
          continue;
        }

        // Render indented syntax tokens in Signal Vermilion
        let curX = indent;
        for (let t = 1; t < spec.length; t++) {
          const tokEnd = curX + spec[t];
          const drawEnd = tokEnd < typeEnd ? tokEnd : typeEnd;
          if (ux >= curX && ux <= drawEnd) {
            const tokLum = t === 1 ? 0.95 : t === 2 ? 0.84 : 0.74;
            writeCell(out, k, tokLum, dark, true);
            break;
          }
          curX = tokEnd + CODING_TOKEN_GAP;
          if (curX > typeEnd) break;
        }
      } else {
        // SCENE 1: Terminal Build / Deploy progress bar + completion badge
        if (uy >= 0.06 && uy <= 0.20 && ux <= 0.54) {
          if (ux <= 0.09) {
            writeCell(out, k, 0.96, dark, true);
          } else {
            writeCell(out, k, 0.88, dark, false);
          }
          continue;
        }

        // Bold progress bar track (0 -> 100%)
        if (uy >= 0.34 && uy <= 0.60) {
          if (ux <= termProg) {
            const isLeadEdge = ux >= termProg - 0.06;
            writeCell(out, k, isLeadEdge ? 0.98 : 0.95, dark, !isLeadEdge);
          } else {
            writeCell(out, k, 0.34, dark, false);
          }
          continue;
        }

        // Completion status row
        if (uy >= 0.74 && uy <= 0.90) {
          if (!termDone) {
            if (ux <= 0.16 + termProg * 0.36) {
              writeCell(out, k, termPulse, dark, true);
            }
          } else if (ux <= 0.14) {
            writeCell(out, k, 0.98, dark, false);
          } else if (ux >= 0.20 && ux <= 0.72) {
            writeCell(out, k, 0.94, dark, true);
          } else if (cursorOn && ux >= 0.76 && ux <= 0.85) {
            writeCell(out, k, 0.98, dark, false);
          }
        }
      }
    }
  }

  // Subtle pulsing screen-light reflection over the keyboard deck
  const kg = CODING_ANCHORS.keyboardGlow;
  const glowPulse = 0.055 * (0.5 + 0.5 * Math.sin(timeSec * 2.2));
  const kj0 = rowStart(geom, kg.v - kg.ry);
  const kj1 = rowEnd(geom, kg.v + kg.ry);
  const ki0 = colStart(geom, kg.u - kg.rx);
  const ki1 = colEnd(geom, kg.u + kg.rx);
  for (let j = kj0; j <= kj1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const dy = (v - kg.v) / kg.ry;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;
    for (let i = ki0; i <= ki1; i++) {
      const k = rowOff + i;
      if (base.mask[k] <= 0 || base.accents[k] === 1) continue;
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      const dx = (u - kg.u) / kg.rx;
      const dSq = dx * dx + dy * dy;
      if (dSq < 1.0) {
        const falloff = 1 - dSq;
        writeCell(out, k, base.lums[k] + glowPulse * falloff, dark, false);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 4. CYCLING: Vertical road bob + rotating spokes & crank + airflow streaks
// ---------------------------------------------------------------------------
function evaluateCycling(
  timeSec: number,
  dark: boolean,
  geom: GridGeometry,
  out: PoseGridBuffers
): void {
  const { cols, rows, ox, oy, cw, ch, stageX, stageY, stageW, stageH } = geom;
  clearBuffers(out);
  if (cols <= 0 || rows <= 0 || stageW <= 0 || stageH <= 0) return;

  const grid = getCyclingGrid();
  const {
    rearHub,
    frontHub,
    spokeInnerR,
    spokeOuterR,
    crankHub,
    crankR,
    windMinU,
    windMaxU,
    windMinV,
    windMaxV,
  } = CYCLING_ANCHORS;

  // Gentle road-glide vertical bob (0 at t = 0)
  const dv = CYCLING_BOB_AMP * Math.sin(timeSec * CYCLING_BOB_FREQ);
  const wheelAngle = timeSec * CYCLING_OMEGA;
  const cosC = Math.cos(wheelAngle);
  const sinC = Math.sin(wheelAngle);

  const invW = 1 / stageW;
  const invH = 1 / stageH;

  // 4a. Base bike sampled with vertical bob offset
  for (let j = 0; j < rows; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const srcV = v - dv;
    if (srcV < 0 || srcV > 1) continue;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = 0; i < cols; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      if (u < 0 || u > 1) continue;
      if (!sampleDecodedFieldInto(grid, u, srcV, _sample)) continue;
      const isAccent = _sample.isAccent;
      if (_sample.alpha < (isAccent ? ACCENT_ALPHA : ACTIVE_ALPHA)) continue;
      writeCell(out, rowOff + i, _sample.lum, dark, isAccent);
    }
  }

  // 4b. 5 bold rotating radial spokes + 2 opposite spinning Signal Vermilion aero-rim decals per wheel
  const spokeCount = 5;
  const spokeStep = TWO_PI / spokeCount;
  const spokeHalfThick = 0.0105;
  const decalOuterR = 0.168;
  const decalInnerR = spokeOuterR - 0.002;
  const decalHalfAng = 0.22;

  for (let w = 0; w < 2; w++) {
    const hub = w === 0 ? rearHub : frontHub;
    const hu = hub.u;
    const hv = hub.v + dv;

    const j0 = rowStart(geom, hv - decalOuterR - 0.008);
    const j1 = rowEnd(geom, hv + decalOuterR + 0.008);
    const i0 = colStart(geom, hu - (decalOuterR + 0.008) * INV_ASPECT);
    const i1 = colEnd(geom, hu + (decalOuterR + 0.008) * INV_ASPECT);

    for (let j = j0; j <= j1; j++) {
      const v = (oy + (j + 0.5) * ch - stageY) * invH;
      const dy = v - hv;
      const rowShift = (j & 1) * 0.5;
      const rowOff = j * cols;

      for (let i = i0; i <= i1; i++) {
        const k = rowOff + i;
        if (out.accents[k] === 1) continue;

        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        const dx = (u - hu) * HERO_FIELD_ASPECT;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r < spokeInnerR || r > decalOuterR) continue;

        const rawAng = Math.atan2(dy, dx) - wheelAngle;

        // Spinning Signal Vermilion aero-rim decals on deep-section rim (2 opposite marks)
        if (r >= decalInnerR && r <= decalOuterR) {
          if (out.mask[k] > 0) {
            const decalFold = wrap01(rawAng / Math.PI);
            const distDecal = Math.min(decalFold, 1 - decalFold) * Math.PI;
            if (distDecal <= decalHalfAng) {
              writeCell(out, k, 0.92, dark, true);
              continue;
            }
          }
          continue;
        }

        // Bold unbroken radial spokes
        const folded = wrap01(rawAng / spokeStep);
        const distAngle = Math.min(folded, 1 - folded) * spokeStep;
        const perpDist = r * distAngle;
        if (perpDist < spokeHalfThick) {
          const aa = 1 - perpDist / spokeHalfThick;
          const lum = 0.72 + 0.18 * aa;
          if (out.mask[k] <= 0 || out.lums[k] < lum) {
            writeCell(out, k, lum, dark, false);
          }
        }
      }
    }
  }

  // 4c. Bold rotating crank arm & pedal bars around crankHub (in sync with wheels)
  const cu = crankHub.u;
  const cv = crankHub.v + dv;
  const crankPad = crankR + 0.032;
  const cj0 = rowStart(geom, cv - crankPad);
  const cj1 = rowEnd(geom, cv + crankPad);
  const ci0 = colStart(geom, cu - crankPad * INV_ASPECT);
  const ci1 = colEnd(geom, cu + crankPad * INV_ASPECT);

  const p1x = cosC * crankR;
  const p1y = sinC * crankR;
  const p2x = -p1x;
  const p2y = -p1y;

  for (let j = cj0; j <= cj1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const dy = v - cv;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = ci0; i <= ci1; i++) {
      const k = rowOff + i;
      if (out.accents[k] === 1) continue;

      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      const dx = (u - cu) * HERO_FIELD_ASPECT;

      const tSeg = clamp((dx * cosC + dy * sinC) / crankR, -1, 1);
      const ax = dx - cosC * crankR * tSeg;
      const ay = dy - sinC * crankR * tSeg;
      const armDist = Math.sqrt(ax * ax + ay * ay);

      const pedal1 =
        Math.abs(dx - p1x) <= 0.021 && Math.abs(dy - p1y) <= 0.0085;
      const pedal2 =
        Math.abs(dx - p2x) <= 0.021 && Math.abs(dy - p2y) <= 0.0085;

      if (armDist < 0.011 || pedal1 || pedal2) {
        writeCell(out, k, pedal1 || pedal2 ? 0.88 : 0.78, dark, false);
      }
    }
  }

  // 4d. Crisp horizontal airflow streaks behind bike (subtle Signal Vermilion glint)
  const wj0 = rowStart(geom, windMinV);
  const wj1 = rowEnd(geom, windMaxV);
  const wi0 = colStart(geom, windMinU);
  const wi1 = colEnd(geom, windMaxU);
  const windSpanU = windMaxU - windMinU;

  for (let j = wj0; j <= wj1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let s = 0; s < WIND_STREAKS.length; s++) {
      const streak = WIND_STREAKS[s];
      const baseV = streak[0];
      if (Math.abs(v - baseV) > 0.0095) continue;

      const phase = streak[1];
      const speed = streak[2];
      const lenU = streak[3];
      const prog = wrap01(phase + timeSec * speed);
      const headU = windMaxU - prog * (windSpanU + lenU);
      const tailU = headU + lenU;
      const fadeEnv = Math.sin(prog * Math.PI);

      for (let i = wi0; i <= wi1; i++) {
        const k = rowOff + i;
        if (out.mask[k] > 0) continue;
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        if (u >= headU && u <= tailU) {
          const along = (u - headU) / lenU;
          const streakLum = clamp01((0.42 + 0.54 * (1 - along)) * fadeEnv);
          if (streakLum > 0.14) {
            writeCell(out, k, streakLum, dark, true);
          }
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export function createPoseGridBuffers(total: number): PoseGridBuffers {
  const len = Math.max(0, total | 0);
  return {
    mask: new Float32Array(len),
    lums: new Float32Array(len),
    accents: new Uint8Array(len),
  };
}

export function evaluateHeroPoseGrid(
  poseId: HeroFieldId,
  timeSec: number,
  dark: boolean,
  geom: GridGeometry,
  out: PoseGridBuffers
): void {
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  switch (poseId) {
    case 'badminton':
      evaluateBadminton(t, dark, geom, out);
      break;
    case 'coffee':
      evaluateCoffee(t, dark, geom, out);
      break;
    case 'coding':
      evaluateCoding(t, dark, geom, out);
      break;
    case 'cycling':
      evaluateCycling(t, dark, geom, out);
      break;
  }
}

export function invalidateHeroMotionCache(): void {
  delete _staticBaseCache.coffee;
  delete _staticBaseCache.coding;
}

export function retoneHeroMotionCache(dark: boolean): void {
  const ids: readonly ('coffee' | 'coding')[] = ['coffee', 'coding'];
  for (let idx = 0; idx < ids.length; idx++) {
    const entry = _staticBaseCache[ids[idx]];
    if (!entry) continue;
    const { mask, lums, accents } = entry.buffers;
    for (let k = 0; k < mask.length; k++) {
      if (mask[k] <= 0) continue;
      mask[k] = toneDensity(lums[k], dark, accents[k] === 1);
    }
  }
}
