export interface EyeRegionBounds {
  /** Normalized [0..1] hero-stage rect (CSS top-left origin: x=0 left, y=0 top). */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Normalized [0..1] iris resting focal center on the hero stage. */
  irisCenterX: number;
  irisCenterY: number;
}

export interface EyeRenderState {
  /** Clamped normalized horizontal gaze offset in [-1, 1]. */
  gazeX: number;
  /** Clamped normalized vertical gaze offset in [-1, 1]. */
  gazeY: number;
  /** Liquid-glass direct reveal intensity in [0, 1] (drives subtle iris luminance & micro-dilation). */
  reveal: number;
  /** True when Light Studio theme is active. */
  lightMode: boolean;
  /** True under prefers-reduced-motion: reduce (forces resting gaze [0, 0], static render). */
  reducedMotion: boolean;
  /** True when hero CSS width < 640px (upper-band mobile framing). */
  mobile: boolean;
  /** Hour hand angle in radians clockwise from 12 o'clock (0 = XII, PI/2 = III). */
  clockHourRad?: number;
  /** Minute hand angle in radians clockwise from 12 o'clock (0 = XII, PI/2 = III). */
  clockMinuteRad?: number;
  /** Second hand angle in radians clockwise from 12 o'clock (0 = XII, PI/2 = III). */
  clockSecondRad?: number;
  /** Living ambient glow breathing phase intensity in [0, 1] while liquid glass is active. */
  clockGlowPulse?: number;
  /** Counter-rotating continuous time-warp intensity in [0, 1]. */
  timeWarpIntensity?: number;
  /** Temporal overload tremor intensity in [0, 1] when held over the eye for too long. */
  overloadIntensity?: number;
  /** Signed horizontal clock/eye micro-vibration offset in [-1, 1]. */
  clockShakeX?: number;
  /** Signed vertical clock/eye micro-vibration offset in [-1, 1]. */
  clockShakeY?: number;
  /** Click/tap radiant starburst flare intensity in [0, 1]. */
  clickFlare?: number;
}

export interface ClockAngles {
  hourRad: number;
  minuteRad: number;
  secondRad: number;
}

export interface HeroEyeRenderer {
  /** Compact 2x-DPR offscreen ROI <canvas> ready for WebGL texImage2D/texSubImage2D & Canvas2D drawImage. */
  readonly canvas: HTMLCanvasElement;
  /** Current hero-normalized ROI mapping rect & iris focal center. */
  getBounds(): EyeRegionBounds;
  /** Resize ROI canvas for hero viewport & DPR (clamped to keep texSubImage2D < 0.3ms). */
  resize(heroCssWidth: number, heroCssHeight: number, dpr: number, mobile: boolean): void;
  /**
   * Render eye layers ONLY if quantized state or dimensions changed.
   * Returns `true` iff pixels were redrawn (dirty flag for WebGL texture upload).
   */
  render(state: EyeRenderState): boolean;
  /** Release canvas backing store on unmount. */
  dispose(): void;
}

const DESKTOP_BOUNDS: Readonly<EyeRegionBounds> = Object.freeze({
  x: 0.5,
  y: 0.04,
  width: 0.48,
  height: 0.88,
  irisCenterX: 0.76,
  irisCenterY: 0.44,
});

const MOBILE_BOUNDS: Readonly<EyeRegionBounds> = Object.freeze({
  x: 0.22,
  y: 0.01,
  width: 0.74,
  height: 0.34,
  irisCenterX: 0.7,
  irisCenterY: 0.16,
});

const TWO_PI = Math.PI * 2;
const GAZE_QUANT_STEPS = 120;
const REVEAL_QUANT_STEPS = 60;
const CLOCK_ANGLE_QUANT_STEPS = 720;
const EFFECT_QUANT_STEPS = 60;

/** Balanced fallback pose (10:10:00) used when explicit clock angles are omitted. */
export const DEFAULT_CLOCK_ANGLES: Readonly<ClockAngles> = Object.freeze({
  hourRad: ((10 + 10 / 60) / 12) * TWO_PI,
  minuteRad: (10 / 60) * TWO_PI,
  secondRad: 0,
});

function sanitizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

/** Normalizes any finite radian angle into [0, 2*PI). */
export function normalizeAngleRad(rad: number, fallback = 0): number {
  if (!Number.isFinite(rad)) {
    return fallback;
  }
  const mod = ((rad % TWO_PI) + TWO_PI) % TWO_PI;
  return sanitizeZero(mod >= TWO_PI ? 0 : mod);
}

/** Computes smooth clockwise hand angles (radians from 12 o'clock) for a local Date. */
export function computeRealClockAngles(date: Date = new Date()): ClockAngles {
  const ms = Number.isFinite(date.getMilliseconds()) ? date.getMilliseconds() : 0;
  const seconds = (Number.isFinite(date.getSeconds()) ? date.getSeconds() : 0) + ms / 1000;
  const minutes = (Number.isFinite(date.getMinutes()) ? date.getMinutes() : 0) + seconds / 60;
  const hours = ((Number.isFinite(date.getHours()) ? date.getHours() : 10) % 12) + minutes / 60;

  return {
    hourRad: normalizeAngleRad((hours / 12) * TWO_PI, DEFAULT_CLOCK_ANGLES.hourRad),
    minuteRad: normalizeAngleRad((minutes / 60) * TWO_PI, DEFAULT_CLOCK_ANGLES.minuteRad),
    secondRad: normalizeAngleRad((seconds / 60) * TWO_PI, DEFAULT_CLOCK_ANGLES.secondRad),
  };
}

export function computeEyeRegionBounds(mobile: boolean): EyeRegionBounds {
  const source = mobile ? MOBILE_BOUNDS : DESKTOP_BOUNDS;
  return {
    x: source.x,
    y: source.y,
    width: source.width,
    height: source.height,
    irisCenterX: source.irisCenterX,
    irisCenterY: source.irisCenterY,
  };
}

export function clampGaze(
  rawX: number,
  rawY: number,
  reducedMotion = false
): { gazeX: number; gazeY: number } {
  if (reducedMotion) {
    return { gazeX: 0, gazeY: 0 };
  }

  const x = Number.isFinite(rawX) ? rawX : 0;
  const y = Number.isFinite(rawY) ? rawY : 0;
  const magnitude = Math.hypot(x, y);

  if (magnitude > 1) {
    return {
      gazeX: sanitizeZero(x / magnitude),
      gazeY: sanitizeZero(y / magnitude),
    };
  }

  return {
    gazeX: sanitizeZero(x),
    gazeY: sanitizeZero(y),
  };
}

function quantizeAngle(rad: number | undefined, fallback: number): number {
  const norm = normalizeAngleRad(rad ?? fallback, fallback);
  const step = Math.round((norm / TWO_PI) * CLOCK_ANGLE_QUANT_STEPS) % CLOCK_ANGLE_QUANT_STEPS;
  return sanitizeZero(step);
}

function clampSignedUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(-1, Math.min(1, value));
}

export function computeEyeQuantizedKey(
  state: EyeRenderState,
  pixelWidth: number,
  pixelHeight: number
): string {
  const { gazeX, gazeY } = clampGaze(state.gazeX, state.gazeY, state.reducedMotion);
  const effectiveReveal = state.reducedMotion ? 0 : clampUnit(state.reveal);
  const effectiveGlowPulse = state.reducedMotion ? 0 : clampUnit(state.clockGlowPulse ?? 0);
  const effectiveWarp = clampUnit(state.timeWarpIntensity ?? 0);
  const effectiveOverload = clampUnit(state.overloadIntensity ?? 0);
  const effectiveShakeX = clampSignedUnit(state.clockShakeX ?? 0);
  const effectiveShakeY = clampSignedUnit(state.clockShakeY ?? 0);
  const effectiveFlare = state.reducedMotion ? 0 : clampUnit(state.clickFlare ?? 0);

  const qx = sanitizeZero(Math.round(gazeX * GAZE_QUANT_STEPS));
  const qy = sanitizeZero(Math.round(gazeY * GAZE_QUANT_STEPS));
  const qr = sanitizeZero(Math.round(effectiveReveal * REVEAL_QUANT_STEPS));
  const qch = quantizeAngle(state.clockHourRad, DEFAULT_CLOCK_ANGLES.hourRad);
  const qcm = quantizeAngle(state.clockMinuteRad, DEFAULT_CLOCK_ANGLES.minuteRad);
  const qcs = quantizeAngle(state.clockSecondRad, DEFAULT_CLOCK_ANGLES.secondRad);
  const qgp = sanitizeZero(Math.round(effectiveGlowPulse * EFFECT_QUANT_STEPS));
  const qtw = sanitizeZero(Math.round(effectiveWarp * EFFECT_QUANT_STEPS));
  const qov = sanitizeZero(Math.round(effectiveOverload * EFFECT_QUANT_STEPS));
  const qsx = sanitizeZero(Math.round(effectiveShakeX * 40));
  const qsy = sanitizeZero(Math.round(effectiveShakeY * 40));
  const qcf = sanitizeZero(Math.round(effectiveFlare * EFFECT_QUANT_STEPS));
  const w = Number.isFinite(pixelWidth) && pixelWidth > 0 ? Math.round(pixelWidth) : 0;
  const h = Number.isFinite(pixelHeight) && pixelHeight > 0 ? Math.round(pixelHeight) : 0;
  const lm = state.lightMode ? 1 : 0;
  const rm = state.reducedMotion ? 1 : 0;
  const mb = state.mobile ? 1 : 0;

  return `${w}x${h}|g:${qx},${qy}|rv:${qr}|clk:${qch},${qcm},${qcs}|fx:${qgp},${qtw},${qov},${qsx},${qsy},${qcf}|lm:${lm}|rm:${rm}|mb:${mb}`;
}
