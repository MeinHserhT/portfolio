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

const GAZE_QUANT_STEPS = 120;
const REVEAL_QUANT_STEPS = 60;

function sanitizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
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

export function computeEyeQuantizedKey(
  state: EyeRenderState,
  pixelWidth: number,
  pixelHeight: number
): string {
  const { gazeX, gazeY } = clampGaze(state.gazeX, state.gazeY, state.reducedMotion);
  const effectiveReveal = state.reducedMotion ? 0 : clampUnit(state.reveal);

  const qx = sanitizeZero(Math.round(gazeX * GAZE_QUANT_STEPS));
  const qy = sanitizeZero(Math.round(gazeY * GAZE_QUANT_STEPS));
  const qr = sanitizeZero(Math.round(effectiveReveal * REVEAL_QUANT_STEPS));
  const w = Number.isFinite(pixelWidth) && pixelWidth > 0 ? Math.round(pixelWidth) : 0;
  const h = Number.isFinite(pixelHeight) && pixelHeight > 0 ? Math.round(pixelHeight) : 0;
  const lm = state.lightMode ? 1 : 0;
  const rm = state.reducedMotion ? 1 : 0;
  const mb = state.mobile ? 1 : 0;

  return `${w}x${h}|g:${qx},${qy}|rv:${qr}|lm:${lm}|rm:${rm}|mb:${mb}`;
}
