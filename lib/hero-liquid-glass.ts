import { clampGaze, type EyeRegionBounds } from './hero-eye-contract.ts';

export const LIQUID_GLASS_SETTLE_EPS = 0.001;
export const LENS_ACTIVE_THRESHOLD = 0.28;
export const DEFAULT_TOP_NAV_HEIGHT_PX = 68;
export const INTERACTIVE_DAMPING_MULTIPLIER = 0.22;

export const TIME_WARP_DWELL_S = 0.85;
export const TIME_WARP_OVERLOAD_DELAY_S = 2.6;
export const TIME_WARP_OVERLOAD_RAMP_S = 2.0;
export const PUPIL_DWELL_RADIUS_DESKTOP = 0.21;
export const PUPIL_BURST_KEEP_RADIUS_DESKTOP = 0.29;
export const PUPIL_DWELL_RADIUS_MOBILE = 0.16;
export const PUPIL_BURST_KEEP_RADIUS_MOBILE = 0.24;

export type ClockWarpMode = 'armed' | 'dwelling' | 'spinning' | 'overloading' | 'aborting';

export interface ClockWarpState {
  mode: ClockWarpMode;
  dwellElapsed: number;
  spinElapsed: number;
  /** Counter-clockwise hour hand offset during continuous time-warp (radians). */
  hourOffsetRad: number;
  /** Clockwise minute hand offset during continuous time-warp (radians). */
  minuteOffsetRad: number;
  /** Counter-clockwise second hand offset during continuous time-warp (radians). */
  secondOffsetRad: number;
  /** Combined dwell-charge + spin luminous intensity in [0, 1]. */
  intensity: number;
  /** Temporal overload intensity in [0, 1] when cursor stays over the eye too long. */
  overloadIntensity: number;
  /** Signed horizontal micro-vibration offset in [-1, 1] during overload. */
  shakeX: number;
  /** Signed vertical micro-vibration offset in [-1, 1] during overload. */
  shakeY: number;
}

export interface ClockWarpStepInput {
  dt: number;
  inPupilZone: boolean;
  inBurstKeepZone: boolean;
  reducedMotion: boolean;
}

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
  /** True while the liquid glass portal actively reveals the eye (keeps living second hand & glow pulse running). */
  clockLivingActive?: boolean;
  /** True while time-warp dwell, counter-rotation burst, or abort damping is in progress. */
  warpActive?: boolean;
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

const TWO_PI = Math.PI * 2;
const TIME_WARP_CHARGE_PEAK = 0.36;
const TIME_WARP_HOUR_RPS = -1.05;
const TIME_WARP_MINUTE_RPS = 1.75;
const TIME_WARP_SECOND_RPS = -3.4;

/** Wraps a signed angle into (-PI, PI] so mid-spin aborts take the shortest path back to real time. */
export function wrapSignedPi(rad: number): number {
  if (!Number.isFinite(rad)) return 0;
  let wrapped = ((rad + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
  if (wrapped <= -Math.PI) wrapped += TWO_PI;
  return wrapped === 0 ? 0 : wrapped;
}

function wrapPreserveSignTwoPi(rad: number): number {
  if (!Number.isFinite(rad)) return 0;
  const mod = rad % TWO_PI;
  return mod === 0 ? 0 : mod;
}

/**
 * Checks whether the active liquid-glass pointer is positioned over the eye's pupil/iris zone.
 * Uses a slightly wider hysteresis radius when keeping an already-triggered spin alive.
 */
export function isPointerOverPupilZone(
  nx: number,
  ny: number,
  bounds: EyeRegionBounds,
  aspect: number,
  mobile: boolean,
  lensStrength: number,
  hoveringInteractive: boolean,
  expandedForBurst = false
): boolean {
  if (hoveringInteractive || !Number.isFinite(nx) || !Number.isFinite(ny)) {
    return false;
  }
  const minStrength = expandedForBurst ? 0.22 : LENS_ACTIVE_THRESHOLD;
  if (!Number.isFinite(lensStrength) || lensStrength < minStrength) {
    return false;
  }

  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? clampNum(aspect, 0.4, 2.4) : 1.6;
  const dx = (clampNum(nx, 0, 1) - bounds.irisCenterX) * Math.min(safeAspect, 1.85);
  const dy = clampNum(ny, 0, 1) - bounds.irisCenterY;
  const dist = Math.hypot(dx, dy);
  const threshold = mobile
    ? expandedForBurst
      ? PUPIL_BURST_KEEP_RADIUS_MOBILE
      : PUPIL_DWELL_RADIUS_MOBILE
    : expandedForBurst
      ? PUPIL_BURST_KEEP_RADIUS_DESKTOP
      : PUPIL_DWELL_RADIUS_DESKTOP;

  return dist <= threshold;
}

export function createClockWarpState(): ClockWarpState {
  return {
    mode: 'armed',
    dwellElapsed: 0,
    spinElapsed: 0,
    hourOffsetRad: 0,
    minuteOffsetRad: 0,
    secondOffsetRad: 0,
    intensity: 0,
    overloadIntensity: 0,
    shakeX: 0,
    shakeY: 0,
  };
}

/**
 * Advances the pupil hover continuous time-warp & overload tremor state machine:
 * - Dwell ~0.85s on the pupil/iris shows real local time while charging the golden chrono-ring.
 * - Transitions into continuous counter-rotation (`spinning`): hour & second CCW, minute CW,
 *   continuing indefinitely while the pointer remains over the eye.
 * - Holding past ~2.6s of continuous spinning enters `overloading`: angular speed builds further
 *   and the clockwork iris begins to tremble with organic multi-harmonic vibration (`shakeX`/`shakeY`).
 * - Moving off the eye (`aborting`) damps tremor swiftly and returns all 3 hands along the shortest
 *   angular arc smoothly back onto exact real local time.
 */
export function stepClockWarpState(
  state: ClockWarpState,
  input: ClockWarpStepInput
): ClockWarpState {
  const dt = clampNum(input.dt, 0, 0.25);

  if (state.mode === 'armed') {
    if (!input.inPupilZone) {
      return state;
    }
    const nextDwell = dt;
    if (nextDwell >= TIME_WARP_DWELL_S) {
      return {
        mode: 'spinning',
        dwellElapsed: TIME_WARP_DWELL_S,
        spinElapsed: 0,
        hourOffsetRad: 0,
        minuteOffsetRad: 0,
        secondOffsetRad: 0,
        intensity: TIME_WARP_CHARGE_PEAK,
        overloadIntensity: 0,
        shakeX: 0,
        shakeY: 0,
      };
    }
    return {
      mode: 'dwelling',
      dwellElapsed: nextDwell,
      spinElapsed: 0,
      hourOffsetRad: 0,
      minuteOffsetRad: 0,
      secondOffsetRad: 0,
      intensity: smoothstepNum(0.18, TIME_WARP_DWELL_S, nextDwell) * TIME_WARP_CHARGE_PEAK,
      overloadIntensity: 0,
      shakeX: 0,
      shakeY: 0,
    };
  }

  if (state.mode === 'dwelling') {
    if (input.inPupilZone) {
      const nextDwell = state.dwellElapsed + dt;
      if (nextDwell >= TIME_WARP_DWELL_S) {
        return {
          mode: 'spinning',
          dwellElapsed: TIME_WARP_DWELL_S,
          spinElapsed: 0,
          hourOffsetRad: 0,
          minuteOffsetRad: 0,
          secondOffsetRad: 0,
          intensity: TIME_WARP_CHARGE_PEAK,
          overloadIntensity: 0,
          shakeX: 0,
          shakeY: 0,
        };
      }
      return {
        mode: 'dwelling',
        dwellElapsed: nextDwell,
        spinElapsed: 0,
        hourOffsetRad: 0,
        minuteOffsetRad: 0,
        secondOffsetRad: 0,
        intensity: smoothstepNum(0.18, TIME_WARP_DWELL_S, nextDwell) * TIME_WARP_CHARGE_PEAK,
        overloadIntensity: 0,
        shakeX: 0,
        shakeY: 0,
      };
    }

    const nextDwell = Math.max(0, state.dwellElapsed - dt * 3.0);
    if (nextDwell <= LIQUID_GLASS_SETTLE_EPS) {
      return createClockWarpState();
    }
    return {
      mode: 'dwelling',
      dwellElapsed: nextDwell,
      spinElapsed: 0,
      hourOffsetRad: 0,
      minuteOffsetRad: 0,
      secondOffsetRad: 0,
      intensity: smoothstepNum(0.18, TIME_WARP_DWELL_S, nextDwell) * TIME_WARP_CHARGE_PEAK,
      overloadIntensity: 0,
      shakeX: 0,
      shakeY: 0,
    };
  }

  if (state.mode === 'spinning' || state.mode === 'overloading') {
    if (!input.inBurstKeepZone) {
      return {
        mode: 'aborting',
        dwellElapsed: 0,
        spinElapsed: 0,
        hourOffsetRad: wrapSignedPi(state.hourOffsetRad),
        minuteOffsetRad: wrapSignedPi(state.minuteOffsetRad),
        secondOffsetRad: wrapSignedPi(state.secondOffsetRad),
        intensity: clampNum(state.intensity, 0, 1),
        overloadIntensity: clampNum(state.overloadIntensity, 0, 1),
        shakeX: clampNum(state.shakeX, -1, 1),
        shakeY: clampNum(state.shakeY, -1, 1),
      };
    }

    const nextSpin = state.spinElapsed + dt;
    const ramp = 0.22 + 0.78 * smoothstepNum(0, 0.72, nextSpin);
    const overloadAge = Math.max(0, nextSpin - TIME_WARP_OVERLOAD_DELAY_S);
    const isOverloading = nextSpin >= TIME_WARP_OVERLOAD_DELAY_S;
    const overloadIntensity = isOverloading
      ? smoothstepNum(0, TIME_WARP_OVERLOAD_RAMP_S, overloadAge)
      : 0;

    const motionScale = input.reducedMotion ? 0.62 : 1.0;
    const speedFactor = ramp * (1 + 0.45 * overloadIntensity) * motionScale;

    const nextHour = wrapPreserveSignTwoPi(
      state.hourOffsetRad + TIME_WARP_HOUR_RPS * TWO_PI * speedFactor * dt
    );
    const nextMinute = wrapPreserveSignTwoPi(
      state.minuteOffsetRad + TIME_WARP_MINUTE_RPS * TWO_PI * speedFactor * dt
    );
    const nextSecond = wrapPreserveSignTwoPi(
      state.secondOffsetRad + TIME_WARP_SECOND_RPS * TWO_PI * speedFactor * dt
    );

    const baseSpinIntensity =
      TIME_WARP_CHARGE_PEAK + (0.85 - TIME_WARP_CHARGE_PEAK) * smoothstepNum(0, 0.65, nextSpin);
    const nextIntensity = clampNum(baseSpinIntensity + 0.15 * overloadIntensity, 0, 1);

    let shakeX = 0;
    let shakeY = 0;
    if (overloadIntensity > 0) {
      const tremAmp = overloadIntensity * (input.reducedMotion ? 0.38 : 1.0);
      shakeX =
        clampNum(
          Math.sin(nextSpin * 59.0) * 0.56 + Math.cos(nextSpin * 97.0 + 1.1) * 0.44,
          -1,
          1
        ) * tremAmp;
      shakeY =
        clampNum(
          Math.cos(nextSpin * 67.0 + 0.4) * 0.56 + Math.sin(nextSpin * 109.0 + 2.3) * 0.44,
          -1,
          1
        ) * tremAmp;
    }

    return {
      mode: isOverloading ? 'overloading' : 'spinning',
      dwellElapsed: TIME_WARP_DWELL_S,
      spinElapsed: nextSpin,
      hourOffsetRad: nextHour,
      minuteOffsetRad: nextMinute,
      secondOffsetRad: nextSecond,
      intensity: nextIntensity,
      overloadIntensity,
      shakeX,
      shakeY,
    };
  }

  // mode === 'aborting'
  const angleDecay = Math.exp(-6.2 * dt);
  const intensityDecay = Math.exp(-7.0 * dt);
  const overloadDecay = Math.exp(-9.5 * dt);
  const shakeDecay = Math.exp(-11.5 * dt);

  const nextHour = state.hourOffsetRad * angleDecay;
  const nextMinute = state.minuteOffsetRad * angleDecay;
  const nextSecond = state.secondOffsetRad * angleDecay;
  const nextIntensity = state.intensity * intensityDecay;
  const nextOverload = state.overloadIntensity * overloadDecay;
  const nextShakeX = state.shakeX * shakeDecay;
  const nextShakeY = state.shakeY * shakeDecay;

  const maxResidual = Math.max(
    Math.abs(nextHour),
    Math.abs(nextMinute),
    Math.abs(nextSecond),
    nextIntensity,
    nextOverload,
    Math.abs(nextShakeX),
    Math.abs(nextShakeY)
  );

  if (maxResidual < LIQUID_GLASS_SETTLE_EPS) {
    return createClockWarpState();
  }

  return {
    mode: 'aborting',
    dwellElapsed: 0,
    spinElapsed: 0,
    hourOffsetRad: nextHour,
    minuteOffsetRad: nextMinute,
    secondOffsetRad: nextSecond,
    intensity: nextIntensity,
    overloadIntensity: nextOverload,
    shakeX: nextShakeX,
    shakeY: nextShakeY,
  };
}

export function isClockWarpActive(
  state: ClockWarpState,
  eps = LIQUID_GLASS_SETTLE_EPS
): boolean {
  return (
    state.mode === 'dwelling' ||
    state.mode === 'spinning' ||
    state.mode === 'overloading' ||
    state.mode === 'aborting' ||
    state.intensity >= eps ||
    state.overloadIntensity >= eps ||
    Math.abs(state.shakeX) >= eps ||
    Math.abs(state.shakeY) >= eps ||
    Math.abs(state.hourOffsetRad) >= eps ||
    Math.abs(state.minuteOffsetRad) >= eps ||
    Math.abs(state.secondOffsetRad) >= eps
  );
}

/**
 * Strict settle predicate ensuring zero idle `requestAnimationFrame` churn once all
 * entrance sweeps, fluted glass springs, liquid droplet springs, gaze, wobble, ripples,
 * and interactive clock animations settle.
 */
export function isLiquidGlassSettled(
  state: LiquidGlassSettleState,
  eps = LIQUID_GLASS_SETTLE_EPS
): boolean {
  if (state.reducedMotion) return !state.warpActive;
  if (state.pulseActive) return false;
  if (state.warpActive || state.clockLivingActive) return false;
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
