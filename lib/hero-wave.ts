/**
 * Pure, zero-allocation organic wave math for the hero ASCII/halftone
 * pose-switch transition (`components/ASCIIWake.tsx`).
 */

export const WAVE_MORPH_DURATION = 1.05;
export const WAVE_BAND_DESKTOP = 34;
export const WAVE_BAND_MOBILE = 24;
export const WAVE_CREST_PUSH_DESKTOP = 6.5;
export const WAVE_CREST_PUSH_MOBILE = 4.2;
export const WAVE_UNDULATION_RATIO = 0.28;
export const WAVE_RING_UNDULATION_RATIO = 0.24;
export const WAVE_HEAT_INJECT = 0.78;

export interface WaveCellSample {
  dist: number;
  effFrontR: number;
  delta: number; // dist - effFrontR (>0 ahead/old pose, <0 behind/new pose)
  mu: number; // 0..1 smoothstep transition from old pose (0) to new pose (1)
  crest: number; // 0..0.95 Signal Vermilion crest glow strength
  pushX: number; // radial displacement X in px
  pushY: number; // radial displacement Y in px
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function createWaveCellSample(): WaveCellSample {
  return {
    dist: 0,
    effFrontR: 0,
    delta: 0,
    mu: 0,
    crest: 0,
    pushX: 0,
    pushY: 0,
  };
}

export function easeWaveProgress(p: number): number {
  const clamped = clamp01(p);
  return 1 - Math.pow(1 - clamped, 2.4);
}

/**
 * Azimuthal harmonic displacement of the wavefront radius, damped smoothly to 0
 * near the click origin so the contour has no angular singularity at dist = 0.
 */
export function organicWaveOffset(
  dx: number,
  dy: number,
  dist: number,
  phase: number,
  amp: number,
  dampDist: number
): number {
  if (amp <= 0 || dist <= 1e-6) return 0;
  const theta = Math.atan2(dy, dx);
  const raw =
    0.55 * Math.sin(3 * theta + phase) +
    0.30 * Math.cos(5 * theta - phase * 1.4) +
    0.15 * Math.sin(7 * theta + phase * 0.8);
  const damp = dampDist > 0 ? smoothstep(0, dampDist, dist) : 1;
  return raw * amp * damp;
}

/**
 * Computes the sweep radius required so even the deepest organic trough clears
 * all four corners of the stage box past the 2.2 * band crest/push cutoff.
 */
export function computeWaveMaxRadius(
  originX: number,
  originY: number,
  stageX: number,
  stageY: number,
  stageW: number,
  stageH: number,
  band: number,
  undulationAmp: number
): number {
  const x0 = stageX - originX;
  const x1 = stageX + stageW - originX;
  const y0 = stageY - originY;
  const y1 = stageY + stageH - originY;
  const maxCornerDist = Math.max(
    Math.hypot(x0, y0),
    Math.hypot(x1, y0),
    Math.hypot(x0, y1),
    Math.hypot(x1, y1)
  );
  return maxCornerDist + band * 2.4 + Math.max(0, undulationAmp);
}

/**
 * Maps normalized wave progress [0, 1] onto front radius [-band, maxR].
 * Starting at -band ensures delta >= band (mu === 0) even at the click origin.
 */
export function computeWaveFrontRadius(
  progress: number,
  band: number,
  maxR: number
): number {
  const eased = easeWaveProgress(progress);
  if (eased <= 0) return -band;
  if (eased >= 1) return maxR;
  return -band + eased * (maxR + band);
}

/**
 * Evaluates pose blend (mu), Signal Vermilion crest glow, and radial push for
 * a single cell into the caller-owned scratch sample (zero heap allocations).
 */
export function evaluateWaveCell(
  dx: number,
  dy: number,
  frontR: number,
  band: number,
  undulationAmp: number,
  phase: number,
  maxPush: number,
  progress: number,
  out: WaveCellSample
): void {
  const dist = Math.hypot(dx, dy);
  const offset = organicWaveOffset(
    dx,
    dy,
    dist,
    phase,
    undulationAmp,
    band * 1.5
  );
  const effFrontR = frontR + offset;
  const delta = dist - effFrontR;

  out.dist = dist;
  out.effFrontR = effFrontR;
  out.delta = delta;

  if (band <= 0) {
    out.mu = delta <= 0 ? 1 : 0;
    out.crest = 0;
    out.pushX = 0;
    out.pushY = 0;
    return;
  }

  if (delta >= band) {
    out.mu = 0;
  } else if (delta <= -band) {
    out.mu = 1;
  } else {
    const t = (band - delta) / (2 * band);
    out.mu = t * t * (3 - 2 * t);
  }

  // Smoothly swell crest glow and radial push over the initial 8% of progress.
  const entry = smoothstep(0, 0.08, progress);
  const cutoff = band * 2.2;
  const absDelta = Math.abs(delta);

  if (entry > 0 && absDelta < cutoff) {
    const dNorm = delta / (band * 0.75);
    out.crest = 0.95 * entry * Math.exp(-dNorm * dNorm);
  } else {
    out.crest = 0;
  }

  if (maxPush > 0 && entry > 0 && dist > 1e-3 && absDelta < cutoff) {
    const pNorm = delta / (band * 0.85);
    const mag =
      maxPush *
      entry *
      (1 - clamp01(progress) * 0.25) *
      Math.exp(-pNorm * pNorm);
    out.pushX = (dx / dist) * mag;
    out.pushY = (dy / dist) * mag;
  } else {
    out.pushX = 0;
    out.pushY = 0;
  }
}
