import { clampGaze, type EyeRegionBounds } from './hero-eye-contract.ts';

export const LIQUID_GLASS_SETTLE_EPS = 0.001;
export const LENS_ACTIVE_THRESHOLD = 0.28;
export const DEFAULT_TOP_NAV_HEIGHT_PX = 68;
export const INTERACTIVE_DAMPING_MULTIPLIER = 0.22;

export interface InteractiveDampingInput {
  /** Pointer Y relative to the hero section's top edge (CSS px). */
  localY: number;
  /** True when the pointer is currently over an interactive control (`a, button, [role="button"]`). */
  hoveringInteractive: boolean;
  /** True when the pointer is inside the hero section bounds. */
  pointerInsideHero: boolean;
  /** Clearance band below the fixed TopNav header (defaults to 68 CSS px). */
  topNavHeightPx?: number;
}

export interface DropletRadiusInput {
  cssWidth: number;
  cssHeight: number;
  pointerX: number;
  pointerY: number;
  irisCenterX: number;
  irisCenterY: number;
  mobile: boolean;
  lensStrength: number;
}

export interface DropletKinematics {
  /** Elongation factor along motion direction in [0, 0.28]; strictly 0 when stationary. */
  stretch: number;
  /** Normalized motion direction X in isotropic (aspect-corrected) space. */
  stretchDirX: number;
  /** Normalized motion direction Y in isotropic (aspect-corrected) space. */
  stretchDirY: number;
  /** Harmonic boundary ripple amplitude; strictly 0 when wobbleEnergy is 0. */
  wobbleAmp: number;
  /** Current wobble phase angle (radians). */
  wobblePhase: number;
}

export interface LiquidGlassSettleState {
  reducedMotion: boolean;
  sweepElapsed: number;
  sweepDuration: number;
  focalX: number;
  focalY: number;
  targetFocalX: number;
  targetFocalY: number;
  focalVelX: number;
  focalVelY: number;
  tilt: number;
  targetTilt: number;
  scroll: number;
  targetScroll: number;
  lensX: number;
  lensY: number;
  targetLensX: number;
  targetLensY: number;
  lensVelX: number;
  lensVelY: number;
  lensStrength: number;
  targetLensStrength: number;
  lensStrengthVel: number;
  gazeX: number;
  gazeY: number;
  targetGazeX: number;
  targetGazeY: number;
  eyeReveal: number;
  targetEyeReveal: number;
  wobbleEnergy: number;
  pulseActive: boolean;
}

interface ClosestCapable {
  closest: (selector: string) => unknown;
}

export function clampNum(value: number, lo: number, hi: number): number {
  if (!Number.isFinite(value)) return lo;
  return value < lo ? lo : value > hi ? hi : value;
}

export function smoothstepNum(edge0: number, edge1: number, x: number): number {
  if (!Number.isFinite(x) || edge0 === edge1) return 0;
  const t = clampNum((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Spatial activation mask for the liquid glass droplet portal:
 * - Desktop: 0 for x <= 0.34 (protecting left typography), smooth ramp across 0.34..0.46,
 *   full 1.0 over the right visual stage (x >= 0.46).
 * - Mobile (< 640px): strictly confined to the upper glass band (ny < 0.36) above <h1>.
 */
export function computeStageActivation(nx: number, ny: number, mobile: boolean): number {
  if (!Number.isFinite(nx) || !Number.isFinite(ny)) return 0;
  const x = clampNum(nx, 0, 1);
  const y = clampNum(ny, 0, 1);

  if (mobile) {
    if (y >= 0.36) return 0;
    const verticalRamp = 1 - smoothstepNum(0.28, 0.36, y);
    const horizontalRamp = smoothstepNum(0.06, 0.2, x);
    return clampNum(verticalRamp * horizontalRamp, 0, 1);
  }

  if (x <= 0.34) return 0;
  return smoothstepNum(0.34, 0.46, x);
}

/**
 * Interactive control & TopNav boundary damping multiplier in [0, 1].
 * Softly shrinks/calms the liquid droplet when hovering CTA links/buttons,
 * approaching the fixed TopNav header (y < 68px), or leaving the hero.
 */
export function computeInteractiveDamping(input: InteractiveDampingInput): number {
  if (!input.pointerInsideHero) return 0;

  const topHeight =
    Number.isFinite(input.topNavHeightPx) && (input.topNavHeightPx ?? 0) > 0
      ? (input.topNavHeightPx as number)
      : DEFAULT_TOP_NAV_HEIGHT_PX;

  const localY = Number.isFinite(input.localY) ? input.localY : topHeight;
  const topRampStart = topHeight * 0.48;
  const topDamp = localY >= topHeight ? 1 : smoothstepNum(topRampStart, topHeight, localY);
  const interactiveFactor = input.hoveringInteractive ? INTERACTIVE_DAMPING_MULTIPLIER : 1;

  return clampNum(topDamp * interactiveFactor, 0, 1);
}

/**
 * Checks whether an event target belongs to an interactive hero control (`a, button, [role="button"]`).
 */
export function isInteractiveTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const candidate = target as Partial<ClosestCapable>;
  if (typeof candidate.closest !== 'function') return false;
  return Boolean(candidate.closest('a, button, [role="button"]'));
}

/**
 * Computes clamped normalized eye gaze target relative to the eye's resting iris center.
 */
export function computeTargetGaze(
  nx: number,
  ny: number,
  bounds: EyeRegionBounds,
  activation: number,
  mobile: boolean,
  reducedMotion: boolean
): { gazeX: number; gazeY: number } {
  if (reducedMotion || !Number.isFinite(activation) || activation <= 0.001) {
    return { gazeX: 0, gazeY: 0 };
  }

  const safeX = Number.isFinite(nx) ? clampNum(nx, 0, 1) : bounds.irisCenterX;
  const safeY = Number.isFinite(ny) ? clampNum(ny, 0, 1) : bounds.irisCenterY;
  const weight = clampNum(activation, 0, 1);

  const spanX = mobile ? 0.32 : 0.24;
  const spanY = mobile ? 0.16 : 0.3;

  const rawX = ((safeX - bounds.irisCenterX) / spanX) * weight;
  const rawY = ((safeY - bounds.irisCenterY) / spanY) * weight;

  return clampGaze(rawX, rawY, reducedMotion);
}

/**
 * Computes direct eye reveal intensity in [0, 1] for iris luminance bloom & subtle micro-dilation
 * when the liquid glass droplet opens near or directly over the iris.
 */
export function computeEyeRevealIntensity(
  lensStrength: number,
  lensX: number,
  lensY: number,
  bounds: EyeRegionBounds,
  aspect: number,
  reducedMotion = false
): number {
  if (reducedMotion || !Number.isFinite(lensStrength) || lensStrength <= 0.001) {
    return 0;
  }

  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? clampNum(aspect, 0.4, 2.4) : 1.6;
  const dx = (clampNum(lensX, 0, 1) - bounds.irisCenterX) * safeAspect;
  const dy = clampNum(lensY, 0, 1) - bounds.irisCenterY;
  const dist = Math.hypot(dx, dy);
  const proximity = 1 - smoothstepNum(0.06, 0.42, dist);

  return clampNum(clampNum(lensStrength, 0, 1) * (0.28 + 0.72 * proximity), 0, 1);
}

/**
 * Computes liquid glass droplet radius in CSS pixels:
 * - Desktop: ~240-280px diameter (radius ~120-140px) with ~+10% expansion near iris center.
 * - Mobile touch: ~155-175px diameter (radius ~77.5-87.5px) with subtle iris proximity expansion.
 * Softly contracts when lensStrength is damped (e.g., over CTA or while closing).
 */
export function computeDropletRadiusPx(input: DropletRadiusInput): number {
  const safeW = Number.isFinite(input.cssWidth) && input.cssWidth > 0 ? input.cssWidth : 1440;
  const safeH = Number.isFinite(input.cssHeight) && input.cssHeight > 0 ? input.cssHeight : 900;
  const aspect = clampNum(safeW / safeH, 0.45, 2.2);

  const px = Number.isFinite(input.pointerX) ? clampNum(input.pointerX, 0, 1) : input.irisCenterX;
  const py = Number.isFinite(input.pointerY) ? clampNum(input.pointerY, 0, 1) : input.irisCenterY;

  const dIris = Math.hypot((px - input.irisCenterX) * Math.min(aspect, 1.85), py - input.irisCenterY);
  const irisProximity = 1 - smoothstepNum(0, input.mobile ? 0.22 : 0.28, dIris);
  const irisBoost = 1 + (input.mobile ? 0.09 : 0.1) * irisProximity;

  const baseRadius = input.mobile
    ? clampNum(safeW * 0.205, 77.5, 80.5)
    : clampNum(safeW * 0.088, 120, 127.2);

  const strength = clampNum(input.lensStrength, 0, 1);
  const strengthScale = 0.62 + 0.38 * strength;

  return baseRadius * irisBoost * strengthScale;
}

/**
 * Converts CSS-pixel droplet radius into hero-height normalized radius for aspect-corrected shaders.
 */
export function computeDropletRadiusNorm(radiusPx: number, cssHeight: number): number {
  if (!Number.isFinite(radiusPx) || radiusPx <= 0) return 0;
  const safeH = Number.isFinite(cssHeight) && cssHeight > 0 ? cssHeight : 900;
  const out = radiusPx / safeH;
  return Number.isFinite(out) ? clampNum(out, 0, 10) : 0;
}

/**
 * Computes velocity-driven droplet elongation & damped harmonic boundary wobble.
 * Strictly settles to stretch = 0 and wobbleAmp = 0 at rest so idle GPU reaches 0%.
 */
export function computeDropletKinematics(
  velX: number,
  velY: number,
  aspect: number,
  wobbleEnergy: number,
  wobblePhase: number
): DropletKinematics {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? clampNum(aspect, 0.2, 5.0) : 1.6;
  const vxIso = (Number.isFinite(velX) ? velX : 0) * safeAspect;
  const vyIso = Number.isFinite(velY) ? velY : 0;
  const speed = Math.hypot(vxIso, vyIso);

  let stretch = 0;
  let stretchDirX = 1;
  let stretchDirY = 0;

  if (Number.isFinite(vxIso) && Number.isFinite(vyIso) && Number.isFinite(speed) && speed > 1e-5) {
    stretch = clampNum(0.26 * (1 - Math.exp(-speed * 0.68)), 0, 0.26);
    stretchDirX = vxIso / speed;
    stretchDirY = vyIso / speed;
  }

  const cleanEnergy = Number.isFinite(wobbleEnergy) && wobbleEnergy > 0 ? wobbleEnergy : 0;
  const wobbleAmp = cleanEnergy > 0 ? clampNum(cleanEnergy * 0.052, 0, 0.062) : 0;
  const cleanPhase = Number.isFinite(wobblePhase) ? wobblePhase : 0;

  return {
    stretch,
    stretchDirX,
    stretchDirY,
    wobbleAmp,
    wobblePhase: cleanPhase,
  };
}

/**
 * Returns whether the liquid glass portal should report `data-lens-active="true"`.
 * Under `prefers-reduced-motion: reduce`, the static hover/touch reveal still reports active
 * while kinetic springs, wobble, parallax, ripples, and gaze motion remain disabled.
 */
export function isLensVisuallyActive(lensStrength: number, _reducedMotion = false): boolean {
  void _reducedMotion;
  if (!Number.isFinite(lensStrength)) return false;
  return lensStrength >= LENS_ACTIVE_THRESHOLD;
}

/**
 * Strict settle predicate ensuring zero idle `requestAnimationFrame` churn once all
 * entrance sweeps, fluted glass springs, liquid droplet springs, gaze, wobble, and ripples settle.
 */
export function isLiquidGlassSettled(
  state: LiquidGlassSettleState,
  eps = LIQUID_GLASS_SETTLE_EPS
): boolean {
  if (state.reducedMotion) return true;
  if (state.pulseActive) return false;
  if (
    !Number.isFinite(state.sweepElapsed) ||
    !Number.isFinite(state.sweepDuration) ||
    state.sweepElapsed < state.sweepDuration
  ) {
    return false;
  }

  const focalPosDone = Math.hypot(state.targetFocalX - state.focalX, state.targetFocalY - state.focalY) < eps;
  const focalVelDone = Math.hypot(state.focalVelX, state.focalVelY) < eps;
  const tiltDone = Math.abs(state.targetTilt - state.tilt) < eps;
  const scrollDone = Math.abs(state.targetScroll - state.scroll) < eps;

  const lensPosDone = Math.hypot(state.targetLensX - state.lensX, state.targetLensY - state.lensY) < eps;
  const lensVelDone = Math.hypot(state.lensVelX, state.lensVelY) < eps;
  const lensStrengthDone =
    Math.abs(state.targetLensStrength - state.lensStrength) < eps &&
    Math.abs(state.lensStrengthVel) < eps;

  const gazeDone = Math.hypot(state.targetGazeX - state.gazeX, state.targetGazeY - state.gazeY) < eps;
  const revealDone = Math.abs(state.targetEyeReveal - state.eyeReveal) < eps;
  const wobbleDone = state.wobbleEnergy < eps;

  return (
    focalPosDone &&
    focalVelDone &&
    tiltDone &&
    scrollDone &&
    lensPosDone &&
    lensVelDone &&
    lensStrengthDone &&
    gazeDone &&
    revealDone &&
    wobbleDone
  );
}
