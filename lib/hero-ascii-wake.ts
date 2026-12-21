// Adapted from Bencho's AsciiWake by Lorenzo Cabra (MIT License).
import type { BadmintonFieldSample } from './hero-badminton-field.ts';

export const CLASSIC_RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'] as const;

export const ASCII_WAKE_CONFIG = {
  reach: 60,
  trail: 1.2,
  pull: 40,
  desktopSize: 7.6,
  mobileSize: 5.4,
  ringDurationS: 2.2,
  shimmerIntervalS: 0.07,
  coldThreshold: 0.1,
  heatZeroEps: 0.003,
} as const;

export const ACTIVE_ALPHA_THRESHOLD = 0.18;
export const RING_CREST_ACCENT_THRESHOLD = 0.24;
export const RING_CREST_CORE_THRESHOLD = 0.58;
export const DEFAULT_TOP_NAV_HEIGHT_PX = 68;
export const SETTLE_NEAR_EPS = 0.004;
export const MIN_DOT_RADIUS_PX = 0.45;
export const MOBILE_BREAKPOINT_PX = 640;
export const DESKTOP_CONTENT_MAX_WIDTH_PX = 1160;
export const DESKTOP_CONTENT_GUTTER_PX = 32;

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, textarea, select';
const MAX_TRAIL_STEPS = 64;

export interface StageBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface AsciiWakeGrid {
  readonly count: number;
  readonly cols: number;
  readonly rows: number;
  readonly cellSize: number;
  readonly cw: number;
  readonly ch: number;
  readonly dotBase: number;
  readonly stageBox: StageBox;
  readonly xs: Float32Array;
  readonly ys: Float32Array;
  readonly cellKeys: Int32Array;
  readonly masks: Float32Array;
  readonly lums: Float32Array;
  readonly accents: Uint8Array;
  readonly heat: Float32Array;
}

export interface AsciiWakeRing {
  x: number;
  y: number;
  t: number;
}

export interface PreparedRingWave {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly amp: number;
  readonly invBand: number;
  readonly minDist: number;
  readonly minDistSq: number;
  readonly maxDistSq: number;
}

export interface PullOffset {
  dx: number;
  dy: number;
}

export type FieldSampler = (u: number, v: number) => BadmintonFieldSample;

function clampNum(value: number, lo: number, hi: number): number {
  if (!Number.isFinite(value)) return lo;
  return value < lo ? lo : value > hi ? hi : value;
}

function clamp01(value: number): number {
  return clampNum(value, 0, 1);
}

// Murmur3-style integer avalanche hash for deterministic per-cell shimmer in [0, 1).
export function hashCell(k: number, n: number): number {
  let h = Math.imul(((k | 0) ^ Math.imul((n | 0) ^ 0x27d4eb2d, 0x9e3779b1)) | 0, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function computeToneDensity(
  lum: number,
  isDark: boolean,
  isAccent = false
): number {
  const l = clamp01(lum);
  if (isAccent) {
    return 0.86 + 0.14 * l;
  }
  if (isDark) {
    return 0.2 + 0.8 * Math.pow(l, 0.95);
  }
  const inverted = 0.22 + 0.78 * Math.pow(clamp01(1.03 - l), 0.95);
  // Preserve peak highlight contours and slender racket frames as crisp dark ink on light paper.
  if (l >= 0.9) {
    const rimT = clamp01((l - 0.9) / 0.04);
    return inverted + (0.86 - inverted) * rimT;
  }
  return inverted;
}

export function computeBadmintonStageBox(
  cssWidth: number,
  cssHeight: number,
  mobile: boolean,
  fieldAspect: number,
  mobileMaxBottomPx?: number,
  desktopMaxBottomPx?: number
): StageBox {
  if (
    !Number.isFinite(cssWidth) ||
    !Number.isFinite(cssHeight) ||
    !Number.isFinite(fieldAspect) ||
    cssWidth <= 0 ||
    cssHeight <= 0 ||
    fieldAspect <= 0
  ) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const isCompact = mobile || cssWidth < MOBILE_BREAKPOINT_PX;
  const isDesktop = !isCompact && cssWidth >= 1024;

  let left: number;
  let right: number;
  let top: number;
  let bottom: number;
  let biasX: number;
  let biasY: number;

  if (isCompact) {
    left = cssWidth * 0.06;
    right = cssWidth * 0.94;
    top = cssHeight * 0.095;
    bottom = cssHeight * 0.375;
    biasX = 0.52;
    biasY = 0.5;
  } else if (isDesktop) {
    const contentRightX = Math.min(
      cssWidth - DESKTOP_CONTENT_GUTTER_PX,
      (cssWidth + DESKTOP_CONTENT_MAX_WIDTH_PX) * 0.5 - DESKTOP_CONTENT_GUTTER_PX
    );
    left = cssWidth * 0.46;
    right = Math.max(left + 120, contentRightX);
    top = cssHeight * 0.128;
    bottom = cssHeight * 0.79;
    biasX = 1;
    biasY = 0.44;
  } else {
    left = cssWidth * 0.44;
    right = cssWidth * 0.97;
    top = cssHeight * 0.09;
    bottom = cssHeight * 0.78;
    biasX = 0.62;
    biasY = 0.32;
  }

  const navClearance = isCompact ? 80 : DEFAULT_TOP_NAV_HEIGHT_PX + 4;
  if (top < navClearance && bottom - navClearance >= 64) {
    top = navClearance;
  }

  if (isCompact && mobileMaxBottomPx !== undefined && Number.isFinite(mobileMaxBottomPx)) {
    const minBottom = Math.min(bottom, top + 64);
    bottom = Math.min(bottom, Math.max(minBottom, mobileMaxBottomPx));
  } else if (
    isDesktop &&
    desktopMaxBottomPx !== undefined &&
    Number.isFinite(desktopMaxBottomPx)
  ) {
    const minBottom = Math.min(bottom, top + 240);
    bottom = Math.min(bottom, Math.max(minBottom, desktopMaxBottomPx));
  }

  const availW = Math.max(0, right - left);
  const availH = Math.max(0, bottom - top);
  if (availW <= 0 || availH <= 0) {
    return { x: left, y: top, width: 0, height: 0 };
  }

  let width: number;
  let height: number;
  if (availW / availH > fieldAspect) {
    height = availH;
    width = height * fieldAspect;
  } else {
    width = availW;
    height = width / fieldAspect;
  }

  return {
    x: left + (availW - width) * biasX,
    y: top + (availH - height) * biasY,
    width,
    height,
  };
}

export function buildAsciiGrid(
  cssWidth: number,
  cssHeight: number,
  mobile: boolean,
  isDark: boolean,
  sampleFn: FieldSampler,
  fieldAspect: number,
  mobileMaxBottomPx?: number,
  desktopMaxBottomPx?: number
): AsciiWakeGrid {
  const isCompact = mobile || cssWidth < MOBILE_BREAKPOINT_PX;
  const cellSize = isCompact ? ASCII_WAKE_CONFIG.mobileSize : ASCII_WAKE_CONFIG.desktopSize;
  const cw = cellSize * 0.66;
  const ch = cellSize * 0.84;
  const dotBase = Math.min(cw, ch) * 0.44;
  const stageBox = computeBadmintonStageBox(
    cssWidth,
    cssHeight,
    isCompact,
    fieldAspect,
    mobileMaxBottomPx,
    desktopMaxBottomPx
  );

  const cols = stageBox.width > cw ? Math.max(0, Math.floor(stageBox.width / cw - 0.5)) : 0;
  const rows = stageBox.height > ch ? Math.max(0, Math.floor(stageBox.height / ch)) : 0;
  const capacity = cols * rows;

  if (capacity <= 0) {
    return {
      count: 0,
      cols: 0,
      rows: 0,
      cellSize,
      cw,
      ch,
      dotBase,
      stageBox,
      xs: new Float32Array(0),
      ys: new Float32Array(0),
      cellKeys: new Int32Array(0),
      masks: new Float32Array(0),
      lums: new Float32Array(0),
      accents: new Uint8Array(0),
      heat: new Float32Array(0),
    };
  }

  const ox = stageBox.x + (stageBox.width - (cols + 0.5) * cw) * 0.5;
  const oy = stageBox.y + (stageBox.height - rows * ch) * 0.5;
  const invStageW = 1 / stageBox.width;
  const invStageH = 1 / stageBox.height;

  const tmpXs = new Float32Array(capacity);
  const tmpYs = new Float32Array(capacity);
  const tmpKeys = new Int32Array(capacity);
  const tmpMasks = new Float32Array(capacity);
  const tmpLums = new Float32Array(capacity);
  const tmpAccents = new Uint8Array(capacity);

  let count = 0;
  for (let row = 0; row < rows; row++) {
    const cy = oy + (row + 0.5) * ch;
    const v = (cy - stageBox.y) * invStageH;
    const rowStagger = (row & 1) * 0.5;
    const rowOffset = row * cols;

    for (let col = 0; col < cols; col++) {
      const cx = ox + (col + 0.5 + rowStagger) * cw;
      const u = (cx - stageBox.x) * invStageW;
      const sample = sampleFn(u, v);

      if (sample.alpha < ACTIVE_ALPHA_THRESHOLD) {
        continue;
      }

      const lum = clamp01(sample.lum);
      const isAccent = Boolean(sample.isAccent);

      tmpXs[count] = cx;
      tmpYs[count] = cy;
      tmpKeys[count] = rowOffset + col;
      tmpLums[count] = lum;
      tmpAccents[count] = isAccent ? 1 : 0;
      tmpMasks[count] = computeToneDensity(lum, isDark, isAccent);
      count++;
    }
  }

  return {
    count,
    cols,
    rows,
    cellSize,
    cw,
    ch,
    dotBase,
    stageBox,
    xs: tmpXs.slice(0, count),
    ys: tmpYs.slice(0, count),
    cellKeys: tmpKeys.slice(0, count),
    masks: tmpMasks.slice(0, count),
    lums: tmpLums.slice(0, count),
    accents: tmpAccents.slice(0, count),
    heat: new Float32Array(count),
  };
}

export function retoneAsciiGrid(grid: AsciiWakeGrid, isDark: boolean): void {
  const { count, lums, accents, masks } = grid;
  for (let i = 0; i < count; i++) {
    masks[i] = computeToneDensity(lums[i], isDark, accents[i] === 1);
  }
}

export function computeWakeRadius(
  stageBox: StageBox,
  reach: number = ASCII_WAKE_CONFIG.reach
): number {
  const minDim = Math.min(stageBox.width, stageBox.height);
  if (!Number.isFinite(minDim) || minDim <= 0) return 0;
  const baseRad = 12 + (clampNum(reach, 0, 100) / 100) * 58;
  const scale = clampNum(0.55 + minDim / 540, 0.8, 1.62);
  return baseRad * scale;
}

export function computeMaxRingRadius(stageBox: StageBox): number {
  if (
    !Number.isFinite(stageBox.width) ||
    !Number.isFinite(stageBox.height) ||
    stageBox.width <= 0 ||
    stageBox.height <= 0
  ) {
    return 0;
  }
  return Math.max(120, 0.95 * Math.hypot(stageBox.width, stageBox.height));
}

export function computeRingBandWidth(stageBox: StageBox): number {
  const minDim = Math.min(stageBox.width, stageBox.height);
  if (!Number.isFinite(minDim) || minDim <= 0) return 22;
  return clampNum(14 + minDim * 0.022, 16, 26);
}

export function computeMaxPullPx(cw: number, ch: number): number {
  const pitch = Math.min(cw, ch);
  if (!Number.isFinite(pitch) || pitch <= 0) return 0;
  return pitch * 0.18;
}

export function isPointWithinBoxMargin(
  x: number,
  y: number,
  box: StageBox,
  margin: number
): boolean {
  if (box.width <= 0 || box.height <= 0 || !Number.isFinite(margin) || margin < 0) {
    return false;
  }
  const nearestX = clampNum(x, box.x, box.x + box.width);
  const nearestY = clampNum(y, box.y, box.y + box.height);
  const dx = x - nearestX;
  const dy = y - nearestY;
  return dx * dx + dy * dy <= margin * margin;
}

export function stampPointerTrail(
  grid: AsciiWakeGrid,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  rad: number
): boolean {
  const { count, xs, ys, heat, stageBox } = grid;
  if (count === 0 || !Number.isFinite(rad) || rad <= 0) {
    return false;
  }

  const segMinX = Math.min(fromX, toX) - rad;
  const segMaxX = Math.max(fromX, toX) + rad;
  const segMinY = Math.min(fromY, toY) - rad;
  const segMaxY = Math.max(fromY, toY) + rad;

  if (
    segMaxX < stageBox.x ||
    segMinX > stageBox.x + stageBox.width ||
    segMaxY < stageBox.y ||
    segMinY > stageBox.y + stageBox.height
  ) {
    return false;
  }

  const dist = Math.hypot(toX - fromX, toY - fromY);
  const rawSteps = Math.max(1, Math.ceil(dist / Math.max(1, rad / 3)));
  const steps = Math.min(MAX_TRAIL_STEPS, rawSteps);
  const radSq = rad * rad;
  const invRadSq = 1 / radSq;
  const boxMinX = stageBox.x - rad;
  const boxMaxX = stageBox.x + stageBox.width + rad;
  const boxMinY = stageBox.y - rad;
  const boxMaxY = stageBox.y + stageBox.height + rad;

  let stamped = false;

  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const sx = fromX + (toX - fromX) * t;
    const sy = fromY + (toY - fromY) * t;

    if (sx < boxMinX || sx > boxMaxX || sy < boxMinY || sy > boxMaxY) {
      continue;
    }

    for (let i = 0; i < count; i++) {
      const dx = xs[i] - sx;
      if (dx <= -rad || dx >= rad) continue;
      const dy = ys[i] - sy;
      if (dy <= -rad || dy >= rad) continue;

      const distSq = dx * dx + dy * dy;
      if (distSq >= radSq) continue;

      const oneMinusQ = 1 - distSq * invRadSq;
      const next = heat[i] + 0.5 * oneMinusQ * oneMinusQ;
      heat[i] = next > 1 ? 1 : next;
      stamped = true;
    }
  }

  return stamped;
}

export function prepareRingWave(
  ring: AsciiWakeRing,
  maxRingRadius: number,
  bandWidth: number
): PreparedRingWave | null {
  const duration = ASCII_WAKE_CONFIG.ringDurationS;
  if (
    !Number.isFinite(ring.t) ||
    ring.t < 0 ||
    ring.t >= duration ||
    !Number.isFinite(maxRingRadius) ||
    maxRingRadius <= 0 ||
    !Number.isFinite(bandWidth) ||
    bandWidth <= 0
  ) {
    return null;
  }

  const p = ring.t / duration;
  const inv = 1 - p;
  const eased = 1 - inv * inv * inv;
  const radius = 8 + eased * maxRingRadius;
  const amp = 1.15 * Math.pow(inv, 1.7) * Math.min(1, p * 14);
  if (amp <= 0.0005) {
    return null;
  }

  const halfSpan = bandWidth * 2.5;
  const minDist = Math.max(0, radius - halfSpan);
  const maxDist = radius + halfSpan;

  return {
    x: ring.x,
    y: ring.y,
    radius,
    amp,
    invBand: 1 / bandWidth,
    minDist,
    minDistSq: minDist * minDist,
    maxDistSq: maxDist * maxDist,
  };
}

export function evalPreparedRingWave(
  cx: number,
  cy: number,
  wave: PreparedRingWave
): number {
  const dx = cx - wave.x;
  const dy = cy - wave.y;
  const distSq = dx * dx + dy * dy;
  if (distSq >= wave.maxDistSq || (wave.minDist > 0 && distSq <= wave.minDistSq)) {
    return 0;
  }
  const d = (Math.sqrt(distSq) - wave.radius) * wave.invBand;
  if (d <= -2.5 || d >= 2.5) {
    return 0;
  }
  return wave.amp * Math.exp(-d * d);
}

export function evalRingWave(
  cx: number,
  cy: number,
  ring: AsciiWakeRing,
  maxRingRadius: number,
  bandWidth: number
): number {
  const wave = prepareRingWave(ring, maxRingRadius, bandWidth);
  if (!wave) return 0;
  return evalPreparedRingWave(cx, cy, wave);
}

export function computePullOffset(
  cx: number,
  cy: number,
  hx: number,
  hy: number,
  near: number,
  pull: number,
  rad: number,
  maxPullPx: number,
  out: PullOffset = { dx: 0, dy: 0 },
  cellPitch: number = maxPullPx / 0.18
): PullOffset {
  out.dx = 0;
  out.dy = 0;

  if (near <= 0.002 || pull <= 0 || rad <= 0 || maxPullPx <= 0) {
    return out;
  }

  const lean = clamp01(clampNum(pull, 0, 100) / 50) * clamp01(near);
  if (lean <= 0.0005) {
    return out;
  }

  const far = rad * 2;
  const vx = hx - cx;
  const vy = hy - cy;
  const distSq = vx * vx + vy * vy;
  const farSq = far * far;

  if (distSq <= 1e-6 || distSq >= farSq) {
    return out;
  }

  const dist = Math.sqrt(distSq);
  const falloff = 1 - distSq / farSq;
  const safePitch =
    Number.isFinite(cellPitch) && cellPitch > 0 ? cellPitch : maxPullPx / 0.18;
  // Core taper keeps neighbor spacing >= 90% so dense glyphs never collide under the pointer.
  const coreTaper = dist / (dist + safePitch * 1.6);
  const cappedMax = Math.min(maxPullPx, safePitch * 0.18);
  const disp = Math.min(dist * 0.25, cappedMax * lean * falloff * falloff * coreTaper);
  const scale = disp / dist;
  out.dx = vx * scale;
  out.dy = vy * scale;
  return out;
}

export function coolHeatField(
  heat: Float32Array,
  dt: number,
  trail: number
): boolean {
  const safeDt = clampNum(dt, 0, 0.1);
  const keep = Math.exp((-safeDt * 3) / Math.max(0.1, trail));
  const eps = ASCII_WAKE_CONFIG.heatZeroEps;
  let warm = false;

  for (let i = 0; i < heat.length; i++) {
    const next = heat[i] * keep;
    if (next < eps) {
      heat[i] = 0;
    } else {
      heat[i] = next;
      warm = true;
    }
  }

  return warm;
}

export function computeShimmerGlyphIndex(
  heat: number,
  cellKey: number,
  deal: number,
  mask = 0.5,
  isAccent = false,
  isRingCrest = false
): number {
  const h = clamp01(heat);
  const cold = ASCII_WAKE_CONFIG.coldThreshold;
  if (h <= cold) {
    return 0;
  }

  // Feather dot-to-ASCII onset organically across [0.10, 0.18] instead of forming a hard pale moat.
  if (!isRingCrest && h < 0.22) {
    const entryThreshold = cold + hashCell(cellKey, 0) * 0.08;
    if (h < entryThreshold) {
      return 0;
    }
  }

  const m = clamp01(mask);
  const top = CLASSIC_RAMP.length - 1;
  // Never drop warm cells to sparse '.'/':'; match minimum glyph ink mass to local resting dots.
  const minIdx = m >= 0.6 ? 5 : m >= 0.36 ? 4 : 3;
  const wakeProgress = clamp01((h - cold) / (1 - cold));
  const v = clamp01(wakeProgress * 0.62 + m * 0.42);
  const noise = (hashCell(cellKey, deal) - 0.5) * 1.4 * Math.min(1, wakeProgress * 2.2);
  let idx = Math.max(minIdx, Math.floor(v * top + 0.5 + noise));

  if (isRingCrest || isAccent) {
    idx = Math.max(idx, 7);
  }

  return idx < 0 ? 0 : idx > top ? top : idx;
}

export function isInteractiveTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const candidate = target as {
    closest?: (selector: string) => unknown;
    parentElement?: { closest?: (selector: string) => unknown } | null;
  };
  if (typeof candidate.closest === 'function') {
    return Boolean(candidate.closest(INTERACTIVE_SELECTOR));
  }
  if (candidate.parentElement && typeof candidate.parentElement.closest === 'function') {
    return Boolean(candidate.parentElement.closest(INTERACTIVE_SELECTOR));
  }
  return false;
}

export function isAsciiWakeSettled(
  warm: boolean,
  ringCount: number,
  near: number,
  inside: boolean
): boolean {
  return !warm && ringCount === 0 && Math.abs((inside ? 1 : 0) - near) < SETTLE_NEAR_EPS;
}
