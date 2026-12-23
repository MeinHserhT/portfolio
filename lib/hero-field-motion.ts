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
const BADMINTON_CYCLE_S = 2.4;
const BADMINTON_REST_PHASE = 0.38;
const COFFEE_CYCLE_S = 2.2;
const COFFEE_REST_PHASE = 0.58;
const CODING_SCROLL_S = 4.5;
const CYCLING_OMEGA = 2.6;
const CYCLING_BOB_FREQ = 3.5;
const CYCLING_BOB_AMP = 0.0038;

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

// Indented syntax-like line definitions: [indent, ...tokenLengths] in [0..1] screen width units
const CODE_LINES: readonly (readonly number[])[] = [
  [0.0, 0.16, 0.22, 0.14],
  [0.08, 0.12, 0.28, 0.18],
  [0.08, 0.20, 0.15],
  [0.16, 0.14, 0.24, 0.12],
  [0.08, 0.18, 0.22],
  [0.0, 0.10, 0.19, 0.16],
  [0.08, 0.15, 0.26, 0.12],
  [0.08, 0.22, 0.18, 0.10],
];

// Wind streak parameters for cycling [baseV, phase, speed, lengthU]
const WIND_STREAKS: readonly (readonly number[])[] = [
  [0.39, 0.12, 0.62, 0.085],
  [0.47, 0.54, 0.78, 0.105],
  [0.56, 0.81, 0.55, 0.075],
  [0.64, 0.35, 0.71, 0.09],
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
  const sv = lerp(impact.v, apex.v, h) - 0.045 * h * (1 - h);

  // Idle ready sway (±0.042 rad) + quick damped recoil right after impact
  const idleSway = 0.04 * Math.sin(phase * TWO_PI + 0.3);
  const recoil =
    phase < 0.3
      ? -0.036 * Math.exp(-phase * 13) * Math.sin(phase * 26)
      : 0;
  const racketAngle = clamp(idleSway + recoil, -0.048, 0.048);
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

  // 1b. Procedural 3D-shaded Signal Vermilion shuttlecock oriented along arc tangent
  // Cork faces toward racket impact point with gentle tilt from vertical velocity
  const toImpU = (impact.u - apex.u) * HERO_FIELD_ASPECT;
  const toImpV = impact.v - apex.v;
  const velTilt = (1 - 2 * phase) * 0.22; // gentle swing across apex
  const baseDirAngle = Math.atan2(toImpV, toImpU) + velTilt;
  // Shuttle axis points from cork toward skirt tail (opposite to direction toward impact)
  const tailDirX = -Math.cos(baseDirAngle);
  const tailDirY = -Math.sin(baseDirAngle);
  const perpX = -tailDirY;
  const perpY = tailDirX;

  const corkR = 0.017;
  const collarStart = 0.012;
  const collarEnd = 0.020;
  const skirtEnd = 0.095;
  const neckHalfW = 0.0135;
  const tailHalfW = 0.043;
  const bboxPad = 0.115;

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
          // Curved feather tip edge scalloping
          const ribWave = Math.cos(wNorm * 6.5 * Math.PI);
          const ribShade = 0.5 + 0.5 * ribWave;
          if (tAx > 0.88 && ribWave < -0.35) continue;

          // Cylindrical 3D shading (lit top-left side) + subtle feather fade toward tip
          const cylLit = clamp01(0.62 - wNorm * 0.38);
          const tipFade = 1 - tAx * 0.18;
          const skirtLum =
            (0.42 + 0.32 * cylLit + 0.14 * ribShade) * tipFade +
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

  const { dripStart, dripEnd, surfaceRx, surfaceRy, steamOrigin, steamTopV } =
    COFFEE_ANCHORS;
  const phase = wrap01(timeSec / COFFEE_CYCLE_S + COFFEE_REST_PHASE);

  // 2a. Coffee drop (swells [0..0.34], falls under gravity [0.34..0.78])
  if (phase < 0.78) {
    let dropV: number;
    let dropR: number;
    let stretchY: number;

    if (phase < 0.34) {
      const sp = phase / 0.34;
      dropV = dripStart.v + 0.012 * sp * sp;
      dropR = lerp(0.0055, 0.0135, smoothstep(0, 1, sp));
      stretchY = lerp(1.0, 1.38, sp);
    } else {
      const fp = (phase - 0.34) / 0.44;
      dropV = lerp(dripStart.v + 0.012, dripEnd.v, fp * fp);
      dropR = 0.013;
      stretchY = lerp(1.38, 1.95, fp);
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
      // Taper upper tail of teardrop smoothly
      const taper = ny < 0 ? Math.max(0.18, 1 + ny * 0.62) : 1.0;
      const rowShift = (j & 1) * 0.5;
      const rowOff = j * cols;

      for (let i = i0; i <= i1; i++) {
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        const nx = (u - dripStart.u) / (rU * taper);
        const dSq = nx * nx + ny * ny;
        if (dSq <= 1.0) {
          const nz = Math.sqrt(Math.max(0, 1 - dSq));
          const lum = 0.85 + 0.13 * clamp01(nz * 0.7 - nx * 0.25);
          writeCell(out, rowOff + i, lum, dark, true);
        }
      }
    }
  }

  // 2b. Surface impact ripple (starts at phase 0.78, decays over 0.42 of cycle)
  const ripT = wrap01(phase - 0.78);
  if (ripT < 0.42) {
    const rp = ripT / 0.42;
    const rScale = lerp(0.15, 0.92, 1 - (1 - rp) * (1 - rp));
    const curRx = surfaceRx * rScale;
    const curRy = surfaceRy * rScale;
    const fade = Math.pow(1 - rp, 1.35);

    const j0 = rowStart(geom, dripEnd.v - curRy * 1.35);
    const j1 = rowEnd(geom, dripEnd.v + curRy * 1.35);
    const i0 = colStart(geom, dripEnd.u - curRx * 1.25);
    const i1 = colEnd(geom, dripEnd.u + curRx * 1.25);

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
        if (ringDist < 0.22) {
          const ringStrength = (1 - ringDist / 0.22) * fade;
          const lum = clamp01(0.76 + 0.22 * ringStrength);
          writeCell(out, rowOff + i, lum, dark, true);
        }
      }
    }
  }

  // 2c. 3 curling Signal Vermilion steam wisps
  const steamSpanV = steamOrigin.v - steamTopV;
  const j0 = rowStart(geom, steamTopV - 0.01);
  const j1 = rowEnd(geom, steamOrigin.v + 0.005);
  const i0 = colStart(geom, steamOrigin.u - 0.14);
  const i1 = colEnd(geom, steamOrigin.u + 0.14);

  for (let j = j0; j <= j1; j++) {
    const v = (oy + (j + 0.5) * ch - stageY) * invH;
    const normH = (steamOrigin.v - v) / steamSpanV;
    if (normH < 0 || normH > 1) continue;

    // Fade smoothly at bottom and top ends
    const env = Math.sin(normH * Math.PI);
    const wispCenter0 =
      steamOrigin.u - 0.044 + 0.018 * Math.sin(normH * 8.2 - timeSec * 1.85);
    const wispCenter1 =
      steamOrigin.u + 0.022 * Math.sin(normH * 9.1 - timeSec * 2.15 + 2.09);
    const wispCenter2 =
      steamOrigin.u + 0.044 + 0.017 * Math.sin(normH * 7.8 - timeSec * 1.68 + 4.19);
    const halfW = lerp(0.014, 0.008, normH) * (0.6 + 0.4 * env);
    const rowShift = (j & 1) * 0.5;
    const rowOff = j * cols;

    for (let i = i0; i <= i1; i++) {
      const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
      const d0 = Math.abs(u - wispCenter0);
      const d1 = Math.abs(u - wispCenter1);
      const d2 = Math.abs(u - wispCenter2);
      const dMin = d0 < d1 ? (d0 < d2 ? d0 : d2) : d1 < d2 ? d1 : d2;
      if (dMin < halfW) {
        const core = 1 - dMin / halfW;
        const strength = core * env;
        if (strength > 0.16) {
          const lum = clamp(0.42 + 0.5 * strength, 0.35, 0.92);
          writeCell(out, rowOff + i, lum, dark, true);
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

  // Ambient screen breath (±0.025)
  const breath = 0.025 * Math.sin(timeSec * 1.1);

  // Scrolling line index & active typing progress
  // At t = 0: 6 crisp lines visible (indices 0..5), cursor ON at line 5
  const totalLines = CODE_LINES.length;
  const scrollSteps = Math.floor(timeSec / CODING_SCROLL_S);
  const stepFrac = wrap01(timeSec / CODING_SCROLL_S);
  // Subtle upward scroll easing during the last 12% of each 4.5s window
  const scrollEase = smoothstep(0.88, 1.0, stepFrac);
  const visibleSlots = 6;
  const activeTypeFrac = timeSec === 0 ? 0.72 : clamp01(stepFrac / 0.72);
  // Smooth step blink (~1.0s period), ON at t = 0
  const cursorOn = Math.sin(timeSec * TWO_PI * 1.0 + 0.5) >= 0;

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

      // Apply ambient breath to existing matte screen luminance
      if (base.mask[k] > 0 && base.accents[k] === 0) {
        writeCell(out, k, base.lums[k] + breath, dark, false);
      }

      // Inner screen text safe area
      if (sx < 0.08 || sx > 0.92 || sy < 0.1 || sy > 0.9) continue;

      const lineFloat = ((sy - 0.12) / 0.76) * visibleSlots + scrollEase;
      const slot = Math.floor(lineFloat);
      const localY = lineFloat - slot;

      // Crisp vertical gap between lines
      if (slot < 0 || slot >= visibleSlots || localY < 0.18 || localY > 0.72) {
        continue;
      }

      const lineIdx = ((scrollSteps + slot) % totalLines + totalLines) % totalLines;
      const spec = CODE_LINES[lineIdx];
      const indent = spec[0];
      const tx = (sx - 0.09) / 0.8; // normalized horizontal position inside margins

      // Compute full line end for active typing clipping
      let cursorX = indent;
      for (let t = 1; t < spec.length; t++) {
        cursorX += spec[t] + 0.04;
      }
      const isActiveLine = slot === visibleSlots - 1;
      const typedLimit = isActiveLine ? lerp(indent, cursorX, activeTypeFrac) : 1.0;

      // Blinking block cursor at the end of the active line
      if (isActiveLine && cursorOn) {
        if (tx >= typedLimit + 0.008 && tx <= typedLimit + 0.042) {
          writeCell(out, k, 0.96, dark, true);
          continue;
        }
      }

      if (tx < indent || tx > typedLimit) continue;

      // Check segmented syntax tokens
      let xCur = indent;
      for (let t = 1; t < spec.length; t++) {
        const tokLen = spec[t];
        if (tx >= xCur && tx <= xCur + tokLen) {
          // Vary token brightness slightly so lines feel like real syntax highlighting
          const tokLum = t === 1 ? 0.9 : t === 2 ? 0.74 : 0.6;
          writeCell(out, k, tokLum, dark, true);
          break;
        }
        xCur += tokLen + 0.04;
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

  // 4b. Rotating radial spokes inside both wheels (8 spokes each, monochrome --ink)
  // Never overwrite Signal Vermilion frame/fork accent cells!
  const spokeCount = 8;
  const spokeStep = Math.PI / (spokeCount * 0.5);
  const spokeHalfThick = 0.0055;

  for (let w = 0; w < 2; w++) {
    const hub = w === 0 ? rearHub : frontHub;
    const hu = hub.u;
    const hv = hub.v + dv;

    const j0 = rowStart(geom, hv - spokeOuterR);
    const j1 = rowEnd(geom, hv + spokeOuterR);
    const i0 = colStart(geom, hu - spokeOuterR * INV_ASPECT);
    const i1 = colEnd(geom, hu + spokeOuterR * INV_ASPECT);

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
        if (r < spokeInnerR || r > spokeOuterR) continue;

        const ang = Math.atan2(dy, dx) - wheelAngle;
        const folded = wrap01(ang / spokeStep);
        const distAngle = Math.min(folded, 1 - folded) * spokeStep;
        const perpDist = r * distAngle;
        if (perpDist < spokeHalfThick) {
          const aa = 1 - perpDist / spokeHalfThick;
          const lum = 0.55 + 0.23 * aa;
          // Only fill if empty or dimmer than spoke highlight
          if (out.mask[k] <= 0 || out.lums[k] < lum) {
            writeCell(out, k, lum, dark, false);
          }
        }
      }
    }
  }

  // 4c. Rotating crank arm & pedal bars around crankHub (in sync with wheels)
  const cu = crankHub.u;
  const cv = crankHub.v + dv;
  const crankPad = crankR + 0.025;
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

      // Distance to crank arm segment [p2 -> p1]
      const tSeg = clamp((dx * cosC + dy * sinC) / crankR, -1, 1);
      const ax = dx - cosC * crankR * tSeg;
      const ay = dy - sinC * crankR * tSeg;
      const armDist = Math.sqrt(ax * ax + ay * ay);

      // Horizontal pedal bars at both ends
      const pedal1 =
        Math.abs(dx - p1x) <= 0.017 && Math.abs(dy - p1y) <= 0.0065;
      const pedal2 =
        Math.abs(dx - p2x) <= 0.017 && Math.abs(dy - p2y) <= 0.0065;

      if (armDist < 0.0085 || pedal1 || pedal2) {
        writeCell(out, k, pedal1 || pedal2 ? 0.84 : 0.72, dark, false);
      }
    }
  }

  // 4d. Slender horizontal airflow streaks behind bike (subtle Signal Vermilion glint)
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
      if (Math.abs(v - baseV) > 0.0068) continue;

      const phase = streak[1];
      const speed = streak[2];
      const lenU = streak[3];
      // Drift leftward and wrap cleanly within wind zone
      const prog = wrap01(phase + timeSec * speed);
      const headU = windMaxU - prog * (windSpanU + lenU);
      const tailU = headU + lenU;
      const fadeEnv = Math.sin(prog * Math.PI);

      for (let i = wi0; i <= wi1; i++) {
        const k = rowOff + i;
        if (out.mask[k] > 0) continue; // keep behind bike
        const u = (ox + (i + 0.5 + rowShift) * cw - stageX) * invW;
        if (u >= headU && u <= tailU) {
          const along = (u - headU) / lenU; // 0 at leading tip, 1 at trailing tail
          const streakLum = clamp01((0.35 + 0.55 * (1 - along)) * fadeEnv);
          if (streakLum > 0.12) {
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
