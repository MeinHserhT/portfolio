import {
  DEFAULT_CLOCK_ANGLES,
  clampGaze,
  computeEyeQuantizedKey,
  computeEyeRegionBounds,
  normalizeAngleRad,
  type EyeRegionBounds,
  type EyeRenderState,
  type HeroEyeRenderer,
} from './hero-eye-contract.ts';

interface ClockRenderParams {
  hourRad: number;
  minuteRad: number;
  secondRad: number;
  glowPulse: number;
  timeWarp: number;
  overload: number;
  shakeX: number;
  shakeY: number;
  clickFlare: number;
  tiltRad: number;
  mobile: boolean;
}

interface LashSpec {
  /** Base point along lid curve (local iris-radius units). */
  bx: number;
  by: number;
  /** Half-width of lash root along lid tangent. */
  rootWidth: number;
  /** Tangent angle of lid at base (radians). */
  baseAngle: number;
  /** Tip position (local iris-radius units). */
  tx: number;
  ty: number;
  /** Control-point bend perpendicular to base->tip vector. */
  bend: number;
  /** Subtle bounce highlight along lit side of lash. */
  rimLight?: boolean;
}

interface RadialSpokeSpec {
  angleDeg: number;
  r0: number;
  r1: number;
  outerWidthDeg: number;
  innerWidthDeg: number;
}

interface ArcRibSpec {
  radius: number;
  startDeg: number;
  endDeg: number;
  thickness: number;
  bevelHighlight?: boolean;
}

interface FacetPaneSpec {
  r0: number;
  r1: number;
  startDeg: number;
  endDeg: number;
  color: string;
}

interface HairLockSpec {
  /** Main sweeping curve [x0, y0, c1x, c1y, c2x, c2y, x1, y1]. */
  points: [number, number, number, number, number, number, number, number];
  /** Return curve control points [rc1x, rc1y, rc2x, rc2y] forming sharp tapered lock. */
  returnCtrl: [number, number, number, number];
  rimColor: string;
  rimAlpha: number;
}

interface EmberSpec {
  x: number;
  y: number;
  size: number;
  angle: number;
  elongation: number;
  vermilion: boolean;
  intensity: number;
}

const DESKTOP_MAX_WIDTH = 640;
const DESKTOP_MAX_HEIGHT = 896;
const MOBILE_MAX_WIDTH = 560;
const MOBILE_MAX_HEIGHT = 320;

const DEG_TO_RAD = Math.PI / 180;
/** Aligned with the user-circled `/` diagonal light slash (~52-58°). */
const DESKTOP_TILT_RAD = -52.5 * DEG_TO_RAD;
const MOBILE_TILT_RAD = -19 * DEG_TO_RAD;

/**
 * Staggered translucent ruby/vermilion stained-glass panes creating optical facet depth.
 */
const IRIS_FACET_PANES: readonly FacetPaneSpec[] = [
  { r0: 0.44, r1: 0.74, startDeg: 98, endDeg: 134, color: 'rgba(255, 148, 96, 0.36)' },
  { r0: 0.58, r1: 0.89, startDeg: 134, endDeg: 166, color: 'rgba(255, 108, 66, 0.34)' },
  { r0: 0.45, r1: 0.68, startDeg: 166, endDeg: 194, color: 'rgba(255, 74, 88, 0.30)' },
  { r0: 0.54, r1: 0.86, startDeg: 66, endDeg: 98, color: 'rgba(255, 124, 76, 0.34)' },
  { r0: 0.44, r1: 0.76, startDeg: 30, endDeg: 62, color: 'rgba(232, 41, 58, 0.28)' },
  { r0: 0.66, r1: 0.91, startDeg: 10, endDeg: 38, color: 'rgba(58, 4, 14, 0.44)' },
  { r0: 0.46, r1: 0.82, startDeg: 202, endDeg: 234, color: 'rgba(72, 6, 18, 0.40)' },
  { r0: 0.56, r1: 0.88, startDeg: 242, endDeg: 278, color: 'rgba(46, 3, 12, 0.46)' },
  { r0: 0.45, r1: 0.75, startDeg: 284, endDeg: 318, color: 'rgba(232, 74, 39, 0.22)' },
  { r0: 0.62, r1: 0.90, startDeg: 322, endDeg: 352, color: 'rgba(54, 4, 14, 0.40)' },
  { r0: 0.74, r1: 0.92, startDeg: 86, endDeg: 128, color: 'rgba(255, 174, 118, 0.32)' },
  { r0: 0.70, r1: 0.91, startDeg: 170, endDeg: 202, color: 'rgba(232, 41, 58, 0.26)' },
  { r0: 0.42, r1: 0.58, startDeg: 112, endDeg: 158, color: 'rgba(255, 188, 142, 0.24)' },
];

/**
 * Hand-tuned asymmetric radial ink spokes forming sharp architectural/cybernetic iris shards.
 */
const IRIS_RADIAL_SPOKES: readonly RadialSpokeSpec[] = [
  { angleDeg: 4, r0: 0.43, r1: 0.95, outerWidthDeg: 1.9, innerWidthDeg: 0.45 },
  { angleDeg: 16, r0: 0.59, r1: 0.96, outerWidthDeg: 1.2, innerWidthDeg: 0.25 },
  { angleDeg: 31, r0: 0.41, r1: 0.96, outerWidthDeg: 2.3, innerWidthDeg: 0.60 },
  { angleDeg: 45, r0: 0.63, r1: 0.95, outerWidthDeg: 1.1, innerWidthDeg: 0.25 },
  { angleDeg: 58, r0: 0.43, r1: 0.95, outerWidthDeg: 2.0, innerWidthDeg: 0.50 },
  { angleDeg: 71, r0: 0.52, r1: 0.84, outerWidthDeg: 1.1, innerWidthDeg: 0.30 },
  { angleDeg: 86, r0: 0.41, r1: 0.96, outerWidthDeg: 2.2, innerWidthDeg: 0.55 },
  { angleDeg: 101, r0: 0.46, r1: 0.95, outerWidthDeg: 1.7, innerWidthDeg: 0.40 },
  { angleDeg: 114, r0: 0.60, r1: 0.96, outerWidthDeg: 1.2, innerWidthDeg: 0.30 },
  { angleDeg: 129, r0: 0.40, r1: 0.96, outerWidthDeg: 2.4, innerWidthDeg: 0.65 },
  { angleDeg: 143, r0: 0.55, r1: 0.87, outerWidthDeg: 1.1, innerWidthDeg: 0.25 },
  { angleDeg: 159, r0: 0.42, r1: 0.96, outerWidthDeg: 2.1, innerWidthDeg: 0.55 },
  { angleDeg: 173, r0: 0.58, r1: 0.95, outerWidthDeg: 1.3, innerWidthDeg: 0.30 },
  { angleDeg: 189, r0: 0.41, r1: 0.96, outerWidthDeg: 2.3, innerWidthDeg: 0.58 },
  { angleDeg: 202, r0: 0.51, r1: 0.85, outerWidthDeg: 1.2, innerWidthDeg: 0.32 },
  { angleDeg: 217, r0: 0.42, r1: 0.96, outerWidthDeg: 2.1, innerWidthDeg: 0.52 },
  { angleDeg: 231, r0: 0.60, r1: 0.95, outerWidthDeg: 1.3, innerWidthDeg: 0.30 },
  { angleDeg: 247, r0: 0.41, r1: 0.96, outerWidthDeg: 2.5, innerWidthDeg: 0.65 },
  { angleDeg: 262, r0: 0.56, r1: 0.95, outerWidthDeg: 1.2, innerWidthDeg: 0.25 },
  { angleDeg: 277, r0: 0.43, r1: 0.96, outerWidthDeg: 2.2, innerWidthDeg: 0.55 },
  { angleDeg: 292, r0: 0.54, r1: 0.88, outerWidthDeg: 1.3, innerWidthDeg: 0.35 },
  { angleDeg: 308, r0: 0.41, r1: 0.96, outerWidthDeg: 2.3, innerWidthDeg: 0.62 },
  { angleDeg: 323, r0: 0.62, r1: 0.95, outerWidthDeg: 1.2, innerWidthDeg: 0.28 },
  { angleDeg: 338, r0: 0.42, r1: 0.96, outerWidthDeg: 2.0, innerWidthDeg: 0.52 },
  { angleDeg: 351, r0: 0.58, r1: 0.95, outerWidthDeg: 1.2, innerWidthDeg: 0.30 },
];

/**
 * Staggered concentric black-ink arc ribs intersecting radial spokes into sharp shards.
 */
const IRIS_ARC_RIBS: readonly ArcRibSpec[] = [
  { radius: 0.49, startDeg: 14, endDeg: 60, thickness: 0.019 },
  { radius: 0.52, startDeg: 84, endDeg: 145, thickness: 0.022, bevelHighlight: true },
  { radius: 0.48, startDeg: 158, endDeg: 219, thickness: 0.020, bevelHighlight: true },
  { radius: 0.53, startDeg: 245, endDeg: 310, thickness: 0.019 },
  { radius: 0.63, startDeg: 30, endDeg: 88, thickness: 0.024, bevelHighlight: true },
  { radius: 0.66, startDeg: 100, endDeg: 161, thickness: 0.026, bevelHighlight: true },
  { radius: 0.62, startDeg: 187, endDeg: 249, thickness: 0.023 },
  { radius: 0.65, startDeg: 276, endDeg: 340, thickness: 0.023 },
  { radius: 0.76, startDeg: 4, endDeg: 47, thickness: 0.028 },
  { radius: 0.78, startDeg: 57, endDeg: 131, thickness: 0.030, bevelHighlight: true },
  { radius: 0.75, startDeg: 141, endDeg: 204, thickness: 0.028, bevelHighlight: true },
  { radius: 0.79, startDeg: 215, endDeg: 294, thickness: 0.026 },
  { radius: 0.77, startDeg: 306, endDeg: 354, thickness: 0.024 },
  { radius: 0.87, startDeg: 84, endDeg: 175, thickness: 0.022, bevelHighlight: true },
  { radius: 0.86, startDeg: 228, endDeg: 325, thickness: 0.022 },
];

/**
 * Hand-sculpted, organically clustered spiky anime upper eyelashes (filled tapered Bezier polygons).
 * Grouped into sweeping winged clusters with fine forked G-pen accent flicks.
 */
const UPPER_LASHES: readonly LashSpec[] = [
  // Delicate inner-corner clustered flicks
  { bx: -1.90, by: -0.02, rootWidth: 0.042, baseAngle: -0.52, tx: -2.14, ty: -0.34, bend: -0.05 },
  { bx: -1.66, by: -0.25, rootWidth: 0.062, baseAngle: -0.44, tx: -1.94, ty: -0.74, bend: -0.08 },
  { bx: -1.52, by: -0.35, rootWidth: 0.048, baseAngle: -0.40, tx: -1.66, ty: -0.76, bend: -0.06 },
  // Mid-inner bold twin cluster sweeping upward-outward
  { bx: -1.12, by: -0.60, rootWidth: 0.105, baseAngle: -0.28, tx: -1.24, ty: -1.36, bend: -0.15 },
  { bx: -0.96, by: -0.68, rootWidth: 0.070, baseAngle: -0.24, tx: -0.94, ty: -1.26, bend: -0.11 },
  // Central brow-arch fierce sweeping plume
  { bx: -0.52, by: -0.82, rootWidth: 0.128, baseAngle: -0.12, tx: -0.44, ty: -1.68, bend: -0.20 },
  { bx: -0.36, by: -0.85, rootWidth: 0.075, baseAngle: -0.08, tx: -0.18, ty: -1.46, bend: -0.12 },
  { bx: -0.02, by: -0.88, rootWidth: 0.145, baseAngle: 0.02, tx: 0.24, ty: -1.84, bend: -0.24, rimLight: true },
  { bx: 0.16, by: -0.87, rootWidth: 0.082, baseAngle: 0.06, tx: 0.48, ty: -1.62, bend: -0.16 },
  // Dominant outer-arch anime plume fanning steeply up-right
  { bx: 0.56, by: -0.81, rootWidth: 0.158, baseAngle: 0.16, tx: 1.08, ty: -1.90, bend: -0.28, rimLight: true },
  { bx: 0.74, by: -0.76, rootWidth: 0.092, baseAngle: 0.20, tx: 1.32, ty: -1.68, bend: -0.22 },
  { bx: 1.06, by: -0.66, rootWidth: 0.165, baseAngle: 0.28, tx: 1.84, ty: -1.76, bend: -0.32, rimLight: true },
  { bx: 1.24, by: -0.58, rootWidth: 0.105, baseAngle: 0.32, tx: 2.04, ty: -1.50, bend: -0.24 },
  // Fierce sweeping outer-wing dagger lashes extending freely into the dark obsidian space
  { bx: 1.54, by: -0.46, rootWidth: 0.170, baseAngle: 0.38, tx: 2.52, ty: -1.46, bend: -0.34, rimLight: true },
  { bx: 1.76, by: -0.36, rootWidth: 0.130, baseAngle: 0.42, tx: 2.70, ty: -1.16, bend: -0.28 },
  { bx: 1.98, by: -0.28, rootWidth: 0.115, baseAngle: 0.42, tx: 2.86, ty: -0.84, bend: -0.22, rimLight: true },
  { bx: 2.22, by: -0.24, rootWidth: 0.085, baseAngle: 0.36, tx: 2.90, ty: -0.54, bend: -0.14 },
  // Fine G-pen forked micro-flicks tucked into primary outer clusters
  { bx: 0.42, by: -0.84, rootWidth: 0.048, baseAngle: 0.12, tx: 0.78, ty: -1.56, bend: -0.12 },
  { bx: 1.40, by: -0.52, rootWidth: 0.056, baseAngle: 0.35, tx: 2.24, ty: -1.24, bend: -0.14 },
  { bx: 1.86, by: -0.32, rootWidth: 0.044, baseAngle: 0.40, tx: 2.68, ty: -0.98, bend: -0.12 },
  { bx: -0.66, by: -0.78, rootWidth: 0.044, baseAngle: -0.16, tx: -0.76, ty: -1.44, bend: -0.10 },
];

/**
 * Sparse, razor-fine clustered lower lid spikes sweeping outward along the sunlit lower edge.
 */
const LOWER_LASHES: readonly LashSpec[] = [
  { bx: -1.18, by: 0.76, rootWidth: 0.036, baseAngle: 0.30, tx: -1.26, ty: 1.06, bend: 0.06 },
  { bx: -0.62, by: 0.94, rootWidth: 0.056, baseAngle: 0.10, tx: -0.56, ty: 1.46, bend: 0.12 },
  { bx: -0.46, by: 0.96, rootWidth: 0.038, baseAngle: 0.06, tx: -0.36, ty: 1.32, bend: 0.08 },
  { bx: 0.08, by: 0.98, rootWidth: 0.064, baseAngle: -0.08, tx: 0.28, ty: 1.54, bend: 0.15, rimLight: true },
  { bx: 0.24, by: 0.95, rootWidth: 0.040, baseAngle: -0.14, tx: 0.48, ty: 1.38, bend: 0.10 },
  { bx: 0.68, by: 0.84, rootWidth: 0.070, baseAngle: -0.28, tx: 1.10, ty: 1.44, bend: 0.18, rimLight: true },
  { bx: 0.86, by: 0.76, rootWidth: 0.046, baseAngle: -0.34, tx: 1.28, ty: 1.26, bend: 0.12 },
  { bx: 1.30, by: 0.54, rootWidth: 0.062, baseAngle: -0.48, tx: 1.84, ty: 1.04, bend: 0.16, rimLight: true },
  { bx: 1.62, by: 0.30, rootWidth: 0.048, baseAngle: -0.58, tx: 2.12, ty: 0.62, bend: 0.12 },
];

/**
 * Coherent, gracefully flowing dark obsidian foreground hair locks sweeping harmoniously
 * in ONE unified direction along the upper-left temple flank, leaving the outer lash wing
 * unobstructed and free to flare dramatically into the dark space.
 */
const FOREGROUND_HAIR_LOCKS: readonly HairLockSpec[] = [
  // Primary sweeping dark temple lock arcing smoothly along the upper-left brow flank
  {
    points: [-3.28, 0.52, -2.42, -0.72, -1.04, -1.78, 1.08, -2.28],
    returnCtrl: [-0.88, -2.18, -2.62, -1.16],
    rimColor: '#354872',
    rimAlpha: 0.54,
  },
  // Secondary sleek temple companion lock hugging outer-left curve
  {
    points: [-2.98, -0.24, -1.96, -1.36, -0.46, -2.06, 1.64, -2.32],
    returnCtrl: [-0.36, -2.30, -2.08, -1.66],
    rimColor: '#28385A',
    rimAlpha: 0.44,
  },
  // Delicate inner foreground strand sweeping cleanly beside inner corner (never touching sclera)
  {
    points: [-3.16, 1.06, -2.58, 0.30, -1.98, -0.64, -1.08, -1.58],
    returnCtrl: [-1.90, -0.48, -2.46, 0.42],
    rimColor: '#6A2A36',
    rimAlpha: 0.42,
  },
];

/**
 * Sparse floating Vermilion-Crimson embers drifting organically around the outer lash plume & lower rim.
 */
const FLOATING_EMBERS: readonly EmberSpec[] = [
  { x: 2.52, y: -1.16, size: 0.052, angle: -0.38, elongation: 2.7, vermilion: true, intensity: 1.0 },
  { x: 2.18, y: -1.68, size: 0.036, angle: -0.32, elongation: 2.2, vermilion: false, intensity: 0.86 },
  { x: 1.54, y: -1.92, size: 0.042, angle: -0.52, elongation: 1.9, vermilion: true, intensity: 0.88 },
  { x: 2.74, y: -0.52, size: 0.030, angle: -0.18, elongation: 2.5, vermilion: false, intensity: 0.78 },
  { x: 2.08, y: 0.42, size: 0.046, angle: -0.58, elongation: 2.3, vermilion: true, intensity: 0.92 },
  { x: 1.58, y: 1.24, size: 0.036, angle: -0.44, elongation: 2.0, vermilion: false, intensity: 0.84 },
  { x: 0.88, y: 1.56, size: 0.048, angle: -0.30, elongation: 2.5, vermilion: true, intensity: 0.94 },
  { x: 0.14, y: 1.64, size: 0.026, angle: -0.14, elongation: 1.7, vermilion: false, intensity: 0.72 },
  { x: -0.78, y: 1.46, size: 0.038, angle: 0.24, elongation: 2.1, vermilion: true, intensity: 0.82 },
  { x: -1.70, y: 0.94, size: 0.032, angle: 0.42, elongation: 1.9, vermilion: false, intensity: 0.76 },
  { x: -2.06, y: -0.22, size: 0.028, angle: -0.36, elongation: 1.8, vermilion: true, intensity: 0.72 },
  { x: -1.32, y: -1.40, size: 0.032, angle: -0.58, elongation: 2.1, vermilion: true, intensity: 0.78 },
  { x: 0.76, y: -1.94, size: 0.036, angle: -0.42, elongation: 2.0, vermilion: false, intensity: 0.82 },
  { x: 2.46, y: 0.02, size: 0.026, angle: -0.46, elongation: 1.9, vermilion: true, intensity: 0.74 },
];

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

function computeClampedPixelSize(
  heroCssWidth: number,
  heroCssHeight: number,
  dpr: number,
  mobile: boolean
): { width: number; height: number } {
  const bounds = computeEyeRegionBounds(mobile);
  const safeCssW =
    Number.isFinite(heroCssWidth) && heroCssWidth > 0 ? heroCssWidth : mobile ? 390 : 1440;
  const safeCssH =
    Number.isFinite(heroCssHeight) && heroCssHeight > 0 ? heroCssHeight : mobile ? 844 : 900;
  const safeDpr = Math.min(2, Math.max(1, Number.isFinite(dpr) ? dpr : 1));
  const maxCss = Math.max(safeCssW, safeCssH);
  const normFactor = maxCss > 1e6 ? 1e6 / maxCss : 1;

  const rawW = safeCssW * normFactor * bounds.width * safeDpr;
  const rawH = safeCssH * normFactor * bounds.height * safeDpr;
  const maxW = mobile ? MOBILE_MAX_WIDTH : DESKTOP_MAX_WIDTH;
  const maxH = mobile ? MOBILE_MAX_HEIGHT : DESKTOP_MAX_HEIGHT;

  const scale = Math.min(1, maxW / Math.max(1, rawW), maxH / Math.max(1, rawH));
  const width = Math.round(rawW * scale);
  const height = Math.round(rawH * scale);

  return {
    width: Number.isFinite(width) ? Math.min(maxW, Math.max(2, width)) : maxW,
    height: Number.isFinite(height) ? Math.min(maxH, Math.max(2, height)) : maxH,
  };
}

/**
 * Traces a fierce, elongated predator-almond anime eye aperture.
 * Upper lid slices boldly across the top ~15% of the iris for intense brooding focus,
 * while the lower lid leaves crisp illuminated sclera beneath the lower iris rim.
 */
function traceAlmondAperturePath(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.moveTo(-2.34 * r, 0.30 * r);
  ctx.bezierCurveTo(-1.74 * r, -0.34 * r, -0.94 * r, -0.84 * r, 0.14 * r, -0.83 * r);
  ctx.bezierCurveTo(0.96 * r, -0.82 * r, 1.66 * r, -0.52 * r, 2.18 * r, -0.18 * r);
  ctx.bezierCurveTo(1.76 * r, 0.44 * r, 0.98 * r, 0.98 * r, -0.06 * r, 0.96 * r);
  ctx.bezierCurveTo(-1.08 * r, 0.95 * r, -1.78 * r, 0.66 * r, -2.34 * r, 0.30 * r);
  ctx.closePath();
}

/**
 * Draws a filled razor-tapered curved ink lash polygon (zero flat stroked lines).
 */
function drawTaperedInkSpike(
  ctx: CanvasRenderingContext2D,
  spec: LashSpec,
  r: number,
  fillStyle: string,
  rimStroke?: string
): void {
  const bx = spec.bx * r;
  const by = spec.by * r;
  const tx = spec.tx * r;
  const ty = spec.ty * r;
  const hw = spec.rootWidth * r;

  const cosA = Math.cos(spec.baseAngle);
  const sinA = Math.sin(spec.baseAngle);
  const b1x = bx - cosA * hw;
  const b1y = by - sinA * hw;
  const b2x = bx + cosA * hw;
  const b2y = by + sinA * hw;

  const dx = tx - bx;
  const dy = ty - by;
  const len = Math.max(1e-4, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  const bendPx = spec.bend * r;
  const c1x = b1x + dx * 0.42 + nx * (bendPx + hw * 0.22);
  const c1y = b1y + dy * 0.42 + ny * (bendPx + hw * 0.22);
  const c2x = b2x + dx * 0.48 + nx * (bendPx - hw * 0.24);
  const c2y = b2y + dy * 0.48 + ny * (bendPx - hw * 0.24);

  ctx.beginPath();
  ctx.moveTo(b1x, b1y);
  ctx.quadraticCurveTo(c1x, c1y, tx, ty);
  ctx.quadraticCurveTo(c2x, c2y, b2x, b2y);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();

  if (rimStroke && spec.rimLight) {
    ctx.beginPath();
    ctx.moveTo(b2x, b2y);
    ctx.quadraticCurveTo(c2x, c2y, tx, ty);
    ctx.strokeStyle = rimStroke;
    ctx.lineWidth = Math.max(0.7, 0.013 * r);
    ctx.stroke();
  }
}

function drawLayer1CavityAndSclera(
  ctx: CanvasRenderingContext2D,
  r: number,
  irisOffX: number,
  irisOffY: number,
  reveal: number,
  lightMode: boolean,
  clock: ClockRenderParams
): void {
  const boost = lightMode ? 1.14 : 1.0;
  const clockSurge = clock.glowPulse * 0.14 + clock.timeWarp * 0.36 + clock.clickFlare * 0.42;

  // 1.1 Sculpted atmospheric midnight-slate & crimson backlight behind lashes so razor-black
  // ink silhouettes pop dramatically against the obsidian void
  const coolBacklight = ctx.createRadialGradient(
    0.25 * r,
    -0.95 * r,
    0.22 * r,
    0.15 * r,
    -0.55 * r,
    2.95 * r
  );
  coolBacklight.addColorStop(0, `rgba(42, 58, 98, ${0.52 * boost})`);
  coolBacklight.addColorStop(0.42, `rgba(26, 36, 66, ${0.34 * boost})`);
  coolBacklight.addColorStop(0.76, 'rgba(12, 17, 32, 0.14)');
  coolBacklight.addColorStop(1, 'rgba(3, 7, 16, 0)');
  ctx.fillStyle = coolBacklight;
  ctx.beginPath();
  ctx.ellipse(0.15 * r, -0.55 * r, 3.1 * r, 2.35 * r, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Warm crimson-vermilion lower atmospheric scatter behind lower lashes & outer wing
  const warmBacklight = ctx.createRadialGradient(
    irisOffX * 0.25 + 0.18 * r,
    irisOffY * 0.25 + 0.34 * r,
    0.35 * r,
    0.12 * r,
    0.24 * r,
    2.75 * r
  );
  warmBacklight.addColorStop(
    0,
    `rgba(224, 52, 42, ${Math.min(0.72, (0.36 + reveal * 0.15 + clockSurge * 0.24) * boost)})`
  );
  warmBacklight.addColorStop(
    0.45,
    `rgba(232, 74, 39, ${Math.min(0.52, (0.20 + reveal * 0.10 + clockSurge * 0.16) * boost)})`
  );
  warmBacklight.addColorStop(0.78, 'rgba(72, 18, 28, 0.10)');
  warmBacklight.addColorStop(1, 'rgba(3, 7, 16, 0)');
  ctx.fillStyle = warmBacklight;
  ctx.beginPath();
  ctx.ellipse(0.15 * r, 0.25 * r, 2.85 * r, 2.15 * r, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle painted anime upper brow-bone plane catching cool steel-blue rim light
  const browPlane = ctx.createRadialGradient(0.55 * r, -1.42 * r, 0.08 * r, 0.45 * r, -1.32 * r, 1.85 * r);
  browPlane.addColorStop(0, 'rgba(66, 86, 132, 0.32)');
  browPlane.addColorStop(0.55, 'rgba(28, 38, 68, 0.14)');
  browPlane.addColorStop(1, 'rgba(3, 7, 16, 0)');
  ctx.fillStyle = browPlane;
  ctx.beginPath();
  ctx.ellipse(0.45 * r, -1.32 * r, 1.95 * r, 0.72 * r, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Anatomical upper double-eyelid crease & soft under-eye fold drawn BEHIND the black ink lashes
  // so eyelashes cleanly overlap in front with authentic 3D depth
  const upperCreaseGrad = ctx.createLinearGradient(-1.85 * r, -0.52 * r, 1.72 * r, -0.96 * r);
  upperCreaseGrad.addColorStop(0, 'rgba(54, 74, 118, 0)');
  upperCreaseGrad.addColorStop(0.22, 'rgba(64, 86, 134, 0.56)');
  upperCreaseGrad.addColorStop(0.76, 'rgba(56, 78, 124, 0.46)');
  upperCreaseGrad.addColorStop(1, 'rgba(42, 56, 94, 0)');
  ctx.beginPath();
  ctx.moveTo(-1.82 * r, -0.52 * r);
  ctx.bezierCurveTo(-1.02 * r, -1.28 * r, 0.34 * r, -1.38 * r, 1.66 * r, -0.96 * r);
  ctx.strokeStyle = upperCreaseGrad;
  ctx.lineWidth = Math.max(1.0, 0.028 * r);
  ctx.lineCap = 'round';
  ctx.stroke();

  const lowerFoldGrad = ctx.createLinearGradient(-1.12 * r, 1.22 * r, 1.48 * r, 0.88 * r);
  lowerFoldGrad.addColorStop(0, 'rgba(116, 48, 60, 0)');
  lowerFoldGrad.addColorStop(0.28, 'rgba(128, 52, 62, 0.44)');
  lowerFoldGrad.addColorStop(0.75, 'rgba(116, 48, 60, 0.36)');
  lowerFoldGrad.addColorStop(1, 'rgba(116, 48, 60, 0)');
  ctx.beginPath();
  ctx.moveTo(-1.08 * r, 1.20 * r);
  ctx.bezierCurveTo(-0.24 * r, 1.40 * r, 0.74 * r, 1.32 * r, 1.46 * r, 0.88 * r);
  ctx.strokeStyle = lowerFoldGrad;
  ctx.lineWidth = Math.max(0.85, 0.022 * r);
  ctx.lineCap = 'round';
  ctx.stroke();

  // 1.2 Clipped sculpted cool steel-indigo sclera with warm backlit peach rim
  ctx.save();
  traceAlmondAperturePath(ctx, r);
  ctx.clip();

  // Rich cool steel-indigo spherical sclera gradient
  const scleraBase = ctx.createLinearGradient(0.65 * r, -0.95 * r, -1.05 * r, 1.05 * r);
  scleraBase.addColorStop(0, '#131B36');
  scleraBase.addColorStop(0.28, '#25345E');
  scleraBase.addColorStop(0.60, '#3C507F');
  scleraBase.addColorStop(0.84, '#6076A3');
  scleraBase.addColorStop(1, '#8598BC');
  ctx.fillStyle = scleraBase;
  ctx.fillRect(-2.6 * r, -1.2 * r, 5.2 * r, 2.4 * r);

  // Corner spherical eyeball occlusion
  const outerShade = ctx.createRadialGradient(2.26 * r, -0.14 * r, 0.08 * r, 2.02 * r, -0.08 * r, 1.32 * r);
  outerShade.addColorStop(0, 'rgba(7, 10, 24, 0.94)');
  outerShade.addColorStop(0.52, 'rgba(18, 26, 52, 0.54)');
  outerShade.addColorStop(1, 'rgba(18, 26, 52, 0)');
  ctx.fillStyle = outerShade;
  ctx.fillRect(-2.6 * r, -1.2 * r, 5.2 * r, 2.4 * r);

  const innerShade = ctx.createRadialGradient(-2.26 * r, 0.28 * r, 0.08 * r, -2.0 * r, 0.28 * r, 0.95 * r);
  innerShade.addColorStop(0, 'rgba(24, 10, 20, 0.88)');
  innerShade.addColorStop(0.50, 'rgba(84, 22, 36, 0.48)');
  innerShade.addColorStop(1, 'rgba(42, 34, 62, 0)');
  ctx.fillStyle = innerShade;
  ctx.fillRect(-2.6 * r, -1.2 * r, 5.2 * r, 2.4 * r);

  // Inner tear-duct caruncle anatomical accent
  ctx.beginPath();
  ctx.moveTo(-2.36 * r, 0.30 * r);
  ctx.quadraticCurveTo(-1.94 * r, 0.05 * r, -1.78 * r, 0.32 * r);
  ctx.quadraticCurveTo(-1.94 * r, 0.54 * r, -2.36 * r, 0.30 * r);
  ctx.closePath();
  const caruncleGrad = ctx.createLinearGradient(-2.32 * r, 0.26 * r, -1.76 * r, 0.36 * r);
  caruncleGrad.addColorStop(0, '#290913');
  caruncleGrad.addColorStop(0.55, '#782032');
  caruncleGrad.addColorStop(1, '#BF525C');
  ctx.fillStyle = caruncleGrad;
  ctx.fill();

  // Warm backlit peach-vermilion rim light hugging lower-left & lower sclera curve
  const peachRimLeft = ctx.createRadialGradient(-1.16 * r, 0.68 * r, 0.05 * r, -0.98 * r, 0.72 * r, 1.38 * r);
  peachRimLeft.addColorStop(0, 'rgba(252, 185, 168, 0.94)');
  peachRimLeft.addColorStop(0.32, 'rgba(250, 148, 120, 0.56)');
  peachRimLeft.addColorStop(0.66, 'rgba(222, 88, 78, 0.20)');
  peachRimLeft.addColorStop(1, 'rgba(222, 88, 78, 0)');
  ctx.fillStyle = peachRimLeft;
  ctx.fillRect(-2.6 * r, -1.2 * r, 5.2 * r, 2.4 * r);

  const peachRimLower = ctx.createRadialGradient(0.46 * r, 0.94 * r, 0.04 * r, 0.36 * r, 0.88 * r, 1.30 * r);
  peachRimLower.addColorStop(0, 'rgba(255, 200, 180, 0.78)');
  peachRimLower.addColorStop(0.42, 'rgba(242, 130, 98, 0.36)');
  peachRimLower.addColorStop(1, 'rgba(232, 74, 39, 0)');
  ctx.fillStyle = peachRimLower;
  ctx.fillRect(-2.6 * r, -1.2 * r, 5.2 * r, 2.4 * r);

  // Luminous golden-amber & crimson-vermilion iris scatter onto adjacent wet sclera
  const irisSpill = ctx.createRadialGradient(irisOffX, irisOffY, 0.80 * r, irisOffX, irisOffY, 1.72 * r);
  irisSpill.addColorStop(0, `rgba(255, 186, 86, ${Math.min(0.84, 0.34 + reveal * 0.22 + clockSurge * 0.28)})`);
  irisSpill.addColorStop(0.28, `rgba(232, 74, 39, ${Math.min(0.76, 0.42 + reveal * 0.18 + clockSurge * 0.20)})`);
  irisSpill.addColorStop(0.62, `rgba(232, 41, 58, ${Math.min(0.48, 0.18 + reveal * 0.10 + clockSurge * 0.12)})`);
  irisSpill.addColorStop(1, 'rgba(232, 41, 58, 0)');
  ctx.fillStyle = irisSpill;
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 1.76 * r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp luminous wet waterline highlight fading naturally out before the shadowed outer corner
  const waterlineGrad = ctx.createLinearGradient(-1.82 * r, 0.58 * r, 1.88 * r, 0.04 * r);
  waterlineGrad.addColorStop(0, 'rgba(255, 204, 190, 0.20)');
  waterlineGrad.addColorStop(0.28, 'rgba(255, 224, 212, 0.78)');
  waterlineGrad.addColorStop(0.68, 'rgba(255, 212, 198, 0.52)');
  waterlineGrad.addColorStop(0.88, 'rgba(180, 198, 232, 0.18)');
  waterlineGrad.addColorStop(1, 'rgba(140, 162, 210, 0)');
  ctx.beginPath();
  ctx.moveTo(-1.82 * r, 0.58 * r);
  ctx.bezierCurveTo(-1.08 * r, 0.90 * r, -0.06 * r, 0.93 * r, 0.94 * r, 0.82 * r);
  ctx.bezierCurveTo(1.38 * r, 0.66 * r, 1.70 * r, 0.34 * r, 1.88 * r, 0.04 * r);
  ctx.strokeStyle = waterlineGrad;
  ctx.lineWidth = Math.max(1.2, 0.052 * r);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

const CLOCK_ROMAN_NUMERALS: readonly string[] = [
  'XII',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
];

function romanGlyphWidthFactor(ch: string): number {
  if (ch === 'I') return 0.22;
  return 0.58;
}

/**
 * Traces a crisp vector Roman numeral centered at (0, 0) using geometric serif strokes
 * so numerals stay deterministic and sharp across every DPR, OS, and mobile scale.
 */
function traceRomanNumeralPath(ctx: CanvasRenderingContext2D, numeral: string, height: number): void {
  const gap = (numeral.length >= 3 ? 0.11 : 0.14) * height;
  let totalWidth = 0;
  for (let i = 0; i < numeral.length; i += 1) {
    totalWidth += romanGlyphWidthFactor(numeral[i]) * height;
    if (i > 0) totalWidth += gap;
  }

  const hh = height * 0.5;
  const serifI = height * 0.125;
  const serifDiag = height * 0.105;
  let cursorX = -totalWidth * 0.5;

  for (let i = 0; i < numeral.length; i += 1) {
    const ch = numeral[i];
    const gw = romanGlyphWidthFactor(ch) * height;
    const cx = cursorX + gw * 0.5;

    if (ch === 'I') {
      ctx.moveTo(cx, -hh);
      ctx.lineTo(cx, hh);
      ctx.moveTo(cx - serifI, -hh);
      ctx.lineTo(cx + serifI, -hh);
      ctx.moveTo(cx - serifI, hh);
      ctx.lineTo(cx + serifI, hh);
    } else if (ch === 'V') {
      const lx = cx - gw * 0.44;
      const rx = cx + gw * 0.44;
      ctx.moveTo(lx, -hh);
      ctx.lineTo(cx, hh);
      ctx.lineTo(rx, -hh);
      ctx.moveTo(lx - serifDiag, -hh);
      ctx.lineTo(lx + serifDiag, -hh);
      ctx.moveTo(rx - serifDiag, -hh);
      ctx.lineTo(rx + serifDiag, -hh);
    } else if (ch === 'X') {
      const lx = cx - gw * 0.42;
      const rx = cx + gw * 0.42;
      ctx.moveTo(lx, -hh);
      ctx.lineTo(rx, hh);
      ctx.moveTo(rx, -hh);
      ctx.lineTo(lx, hh);
      ctx.moveTo(lx - serifDiag, -hh);
      ctx.lineTo(lx + serifDiag, -hh);
      ctx.moveTo(rx - serifDiag, -hh);
      ctx.lineTo(rx + serifDiag, -hh);
      ctx.moveTo(lx - serifDiag, hh);
      ctx.lineTo(lx + serifDiag, hh);
      ctx.moveTo(rx - serifDiag, hh);
      ctx.lineTo(rx + serifDiag, hh);
    }

    cursorX += gw + gap;
  }
}

/** Traces all 12 radially oriented Roman numerals around the upright clock dial. */
function traceClockNumeralsPath(ctx: CanvasRenderingContext2D, ir: number, mobile: boolean): void {
  const numR = 0.708 * ir;
  const mobileScale = mobile || ir < 52 ? 1.13 : 1.0;

  ctx.beginPath();
  for (let i = 0; i < CLOCK_ROMAN_NUMERALS.length; i += 1) {
    const numeral = CLOCK_ROMAN_NUMERALS[i];
    const isCardinal = i % 3 === 0;
    const glyphH = (isCardinal ? 0.144 : 0.118) * ir * mobileScale;
    const angle = (i / 12) * Math.PI * 2;

    ctx.save();
    ctx.rotate(angle);
    ctx.translate(0, -numR);
    traceRomanNumeralPath(ctx, numeral, glyphH);
    ctx.restore();
  }
}

/** Traces outer & inner chapter ticks plus 4 cardinal diamond pointers around the upright dial. */
function traceClockTicksPath(ctx: CanvasRenderingContext2D, ir: number, mobile: boolean): void {
  const outerR = 0.848 * ir;
  const minorInR = 0.812 * ir;
  const hourInR = 0.794 * ir;
  const denseTicks = !mobile && ir >= 50;
  const stepCount = denseTicks ? 60 : 24;

  ctx.beginPath();
  for (let i = 0; i < stepCount; i += 1) {
    const angle = (i / stepCount) * Math.PI * 2 - Math.PI * 0.5;
    const isHour = denseTicks ? i % 5 === 0 : i % 2 === 0;
    const isCardinal = denseTicks ? i % 15 === 0 : i % 6 === 0;
    if (isCardinal) continue;

    const r0 = isHour ? hourInR : minorInR;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    ctx.moveTo(cosA * r0, sinA * r0);
    ctx.lineTo(cosA * outerR, sinA * outerR);
  }
}

/** Traces 4 sharp cardinal hour diamonds at XII, III, VI, IX along the chapter bezel. */
function traceCardinalDiamondsPath(ctx: CanvasRenderingContext2D, ir: number): void {
  const tipOuter = 0.864 * ir;
  const tipInner = 0.788 * ir;
  const midR = 0.826 * ir;
  const halfW = 0.024 * ir;

  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const angle = i * Math.PI * 0.5;
    ctx.save();
    ctx.rotate(angle);
    ctx.moveTo(0, -tipOuter);
    ctx.lineTo(halfW, -midR);
    ctx.lineTo(0, -tipInner);
    ctx.lineTo(-halfW, -midR);
    ctx.closePath();
    ctx.restore();
  }
}

/**
 * Ornate cathedral spade-lance hour hand with hollow diamond heart cutout (evenodd rule).
 * Pointing straight up (-Y) at angle 0 (XII).
 */
function traceHourHandPath(ctx: CanvasRenderingContext2D, ir: number): void {
  ctx.beginPath();
  ctx.moveTo(0, -0.478 * ir);
  ctx.lineTo(0.022 * ir, -0.352 * ir);
  ctx.lineTo(0.056 * ir, -0.258 * ir);
  ctx.lineTo(0.024 * ir, -0.172 * ir);
  ctx.lineTo(0.032 * ir, 0);
  ctx.lineTo(0.016 * ir, 0.088 * ir);
  ctx.lineTo(0, 0.128 * ir);
  ctx.lineTo(-0.016 * ir, 0.088 * ir);
  ctx.lineTo(-0.032 * ir, 0);
  ctx.lineTo(-0.024 * ir, -0.172 * ir);
  ctx.lineTo(-0.056 * ir, -0.258 * ir);
  ctx.lineTo(-0.022 * ir, -0.352 * ir);
  ctx.closePath();

  // Carved hollow diamond cutout letting the crimson-gold iris gleam through
  ctx.moveTo(0, -0.312 * ir);
  ctx.lineTo(-0.024 * ir, -0.258 * ir);
  ctx.lineTo(0, -0.204 * ir);
  ctx.lineTo(0.024 * ir, -0.258 * ir);
  ctx.closePath();
}

/**
 * Piercing slender horological lance minute hand with elongated diamond eye cutout (evenodd rule).
 * Pointing straight up (-Y) at angle 0 (XII).
 */
function traceMinuteHandPath(ctx: CanvasRenderingContext2D, ir: number): void {
  ctx.beginPath();
  ctx.moveTo(0, -0.688 * ir);
  ctx.lineTo(0.014 * ir, -0.506 * ir);
  ctx.lineTo(0.036 * ir, -0.386 * ir);
  ctx.lineTo(0.018 * ir, -0.260 * ir);
  ctx.lineTo(0.025 * ir, 0);
  ctx.lineTo(0.013 * ir, 0.106 * ir);
  ctx.lineTo(0, 0.150 * ir);
  ctx.lineTo(-0.013 * ir, 0.106 * ir);
  ctx.lineTo(-0.025 * ir, 0);
  ctx.lineTo(-0.018 * ir, -0.260 * ir);
  ctx.lineTo(-0.036 * ir, -0.386 * ir);
  ctx.lineTo(-0.014 * ir, -0.506 * ir);
  ctx.closePath();

  // Elongated lancet eye cutout
  ctx.moveTo(0, -0.444 * ir);
  ctx.lineTo(-0.014 * ir, -0.386 * ir);
  ctx.lineTo(0, -0.326 * ir);
  ctx.lineTo(0.014 * ir, -0.386 * ir);
  ctx.closePath();
}

/**
 * Draws the recessed metallic-gold clock dial & carved hands inside the iris BEFORE Layer 3's
 * upper-lid shadow so the horological geometry has crisp etched contrast against bright crimson facets.
 */
function drawClockDialInlay(
  ctx: CanvasRenderingContext2D,
  ir: number,
  irisOffX: number,
  irisOffY: number,
  px: number,
  py: number,
  reveal: number,
  clock: ClockRenderParams
): void {
  const dialShakeX = clock.shakeX * 0.032 * ir;
  const dialShakeY = clock.shakeY * 0.032 * ir;
  const rotFlutter = (clock.shakeX - clock.shakeY) * 0.018;

  // Subtle dark translucent numeral track halo so golden Roman numerals separate crisply from crimson facets
  ctx.save();
  ctx.translate(irisOffX, irisOffY);
  ctx.rotate(-clock.tiltRad + rotFlutter);
  ctx.translate(dialShakeX, dialShakeY);

  const trackShade = ctx.createRadialGradient(0, 0, 0.56 * ir, 0, 0, 0.88 * ir);
  trackShade.addColorStop(0, 'rgba(10, 2, 7, 0)');
  trackShade.addColorStop(0.24, 'rgba(12, 2, 8, 0.34)');
  trackShade.addColorStop(0.78, 'rgba(12, 2, 8, 0.30)');
  trackShade.addColorStop(1, 'rgba(10, 2, 7, 0)');
  ctx.fillStyle = trackShade;
  ctx.beginPath();
  ctx.arc(0, 0, 0.88 * ir, 0, Math.PI * 2);
  ctx.fill();

  const fineLw = Math.max(0.85, 0.0135 * ir);
  const numLw = Math.max(1.05, (clock.mobile || ir < 52 ? 0.022 : 0.018) * ir);

  // Outer & inner chapter rings + pupil filigree collar (dark etched backing + antique gold inlay)
  const chapterRings = [0.848 * ir, 0.586 * ir, 0.422 * ir];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < chapterRings.length; i += 1) {
    const rad = chapterRings[i];
    const widthScale = i === 0 ? 1.15 : i === 1 ? 0.95 : 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(6, 2, 7, 0.72)';
    ctx.lineWidth = fineLw * widthScale * 2.1;
    ctx.stroke();

    ctx.strokeStyle = i === 2 ? 'rgba(236, 162, 68, 0.74)' : 'rgba(255, 204, 102, 0.82)';
    ctx.lineWidth = fineLw * widthScale;
    ctx.stroke();
  }

  // Chapter ticks
  traceClockTicksPath(ctx, ir, clock.mobile);
  ctx.strokeStyle = 'rgba(6, 2, 7, 0.68)';
  ctx.lineWidth = fineLw * 1.9;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 198, 96, 0.78)';
  ctx.lineWidth = fineLw * 0.92;
  ctx.stroke();

  // Cardinal diamonds
  traceCardinalDiamondsPath(ctx, ir);
  ctx.fillStyle = '#FFD372';
  ctx.strokeStyle = 'rgba(6, 2, 7, 0.82)';
  ctx.lineWidth = Math.max(0.7, 0.011 * ir);
  ctx.fill();
  ctx.stroke();

  // 12 Roman numerals (obsidian recess stroke -> burnished gold stroke)
  traceClockNumeralsPath(ctx, ir, clock.mobile);
  ctx.strokeStyle = 'rgba(6, 2, 8, 0.86)';
  ctx.lineWidth = numLw * 2.05;
  ctx.stroke();
  ctx.strokeStyle = '#FFD474';
  ctx.lineWidth = numLw;
  ctx.stroke();
  ctx.restore();

  // Carved clock hands anchored at pupil center (px, py) in screen-upright orientation
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-clock.tiltRad);
  ctx.translate(dialShakeX * 1.15, dialShakeY * 1.15);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Hour hand inlay
  ctx.save();
  ctx.rotate(clock.hourRad);
  traceHourHandPath(ctx, ir);
  ctx.fillStyle = '#F6B84C';
  ctx.strokeStyle = 'rgba(5, 2, 7, 0.92)';
  ctx.lineWidth = Math.max(0.95, 0.017 * ir);
  ctx.fill('evenodd');
  ctx.stroke();
  ctx.restore();

  // Minute hand inlay
  ctx.save();
  ctx.rotate(clock.minuteRad);
  traceMinuteHandPath(ctx, ir);
  ctx.fillStyle = '#FFE08E';
  ctx.strokeStyle = 'rgba(5, 2, 7, 0.92)';
  ctx.lineWidth = Math.max(0.9, 0.015 * ir);
  ctx.fill('evenodd');
  ctx.stroke();
  ctx.restore();

  // Razor-thin second hand inlay
  const secAlpha = 0.56 + reveal * 0.36 + clock.timeWarp * 0.08;
  ctx.save();
  ctx.rotate(clock.secondRad);
  ctx.beginPath();
  ctx.moveTo(0, 0.165 * ir);
  ctx.lineTo(0, -0.805 * ir);
  ctx.strokeStyle = `rgba(6, 2, 8, ${0.72 * secAlpha})`;
  ctx.lineWidth = Math.max(1.2, 0.018 * ir);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 232, 168, ${Math.min(0.98, secAlpha)})`;
  ctx.lineWidth = Math.max(0.75, 0.010 * ir);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0.194 * ir, 0.028 * ir, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255, 212, 118, ${Math.min(0.96, secAlpha)})`;
  ctx.lineWidth = Math.max(0.75, 0.010 * ir);
  ctx.stroke();
  ctx.restore();

  // Central gilded pinion hub
  ctx.beginPath();
  ctx.arc(0, 0, 0.062 * ir, 0, Math.PI * 2);
  ctx.fillStyle = '#14050A';
  ctx.fill();
  ctx.strokeStyle = '#FFD372';
  ctx.lineWidth = Math.max(0.9, 0.016 * ir);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 0.028 * ir, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF8E2';
  ctx.fill();

  ctx.restore();
}

/**
 * Self-luminous additive emissive clock pass rendered AFTER Layer 3.1 upper-lid cast shadow so
 * the golden-amber Roman numerals, carved hands, counter-rotating time-warp trails, and click
 * starburst glow eerily through the eyelid shadow with a Signal Vermilion outer halo.
 */
function drawClockEmissiveGlowPass(
  ctx: CanvasRenderingContext2D,
  r: number,
  irisOffX: number,
  irisOffY: number,
  reveal: number,
  lightMode: boolean,
  clock: ClockRenderParams
): void {
  const ir = 0.98 * r;
  const px = irisOffX * 1.13;
  const py = irisOffY * 1.13;
  const dialShakeX = clock.shakeX * 0.032 * ir;
  const dialShakeY = clock.shakeY * 0.032 * ir;
  const rotFlutter = (clock.shakeX - clock.shakeY) * 0.018;
  const themeBoost = lightMode ? 1.08 : 1.0;
  const surge =
    clock.glowPulse * 0.24 +
    clock.timeWarp * 0.68 +
    clock.overload * 0.38 +
    clock.clickFlare * 0.78;
  const energy = Math.min(2.35, themeBoost * (0.56 + reveal * 0.44 + surge));

  // 1. Clipped inside iris circle: incandescent golden-amber core + self-luminous dial & hands
  ctx.save();
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, ir, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';

  // 1a. Warm golden-amber -> Signal Vermilion iris ring aura (preserves deep obsidian pupil contrast)
  const irisGlow = ctx.createRadialGradient(irisOffX, irisOffY, 0.34 * ir, irisOffX, irisOffY, 1.02 * ir);
  irisGlow.addColorStop(0, 'rgba(232, 74, 39, 0)');
  irisGlow.addColorStop(0.24, `rgba(255, 194, 82, ${Math.min(0.46, 0.16 * energy)})`);
  irisGlow.addColorStop(0.62, `rgba(232, 74, 39, ${Math.min(0.48, 0.20 * energy)})`);
  irisGlow.addColorStop(1, 'rgba(232, 74, 39, 0)');
  ctx.fillStyle = irisGlow;
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 1.04 * ir, 0, Math.PI * 2);
  ctx.fill();

  // 1b. Luminous chapter ring & numeral band aura
  const ringBandGlow = ctx.createRadialGradient(
    irisOffX,
    irisOffY,
    0.54 * ir,
    irisOffX,
    irisOffY,
    0.89 * ir
  );
  ringBandGlow.addColorStop(0, 'rgba(232, 74, 39, 0)');
  ringBandGlow.addColorStop(0.45, `rgba(255, 168, 62, ${Math.min(0.44, 0.16 * energy)})`);
  ringBandGlow.addColorStop(0.76, `rgba(232, 74, 39, ${Math.min(0.38, 0.14 * energy)})`);
  ringBandGlow.addColorStop(1, 'rgba(232, 74, 39, 0)');
  ctx.fillStyle = ringBandGlow;
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 0.90 * ir, 0, Math.PI * 2);
  ctx.fill();

  // 1c. Self-luminous dial rings, ticks, cardinal diamonds & Roman numerals (upright + overload tremor)
  ctx.save();
  ctx.translate(irisOffX, irisOffY);
  ctx.rotate(-clock.tiltRad + rotFlutter);
  ctx.translate(dialShakeX, dialShakeY);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const fineLw = Math.max(0.85, 0.0135 * ir);
  const numLw = Math.max(1.05, (clock.mobile || ir < 52 ? 0.022 : 0.018) * ir);

  // Outer & inner luminous chapter rings (wide vermilion halo -> crisp white-gold core)
  const glowRings = [
    { rad: 0.848 * ir, weight: 1.0 },
    { rad: 0.586 * ir, weight: 0.82 },
    { rad: 0.422 * ir, weight: 0.72 },
  ];
  for (const ring of glowRings) {
    ctx.beginPath();
    ctx.arc(0, 0, ring.rad, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(232, 74, 39, ${Math.min(0.72, 0.34 * energy * ring.weight)})`;
    ctx.lineWidth = fineLw * 3.8;
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 206, 98, ${Math.min(0.86, 0.44 * energy * ring.weight)})`;
    ctx.lineWidth = fineLw * 1.7;
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 248, 224, ${Math.min(0.92, 0.52 * energy * ring.weight)})`;
    ctx.lineWidth = fineLw * 0.65;
    ctx.stroke();
  }

  // Shimmering extra chrono-arc shimmer ring during time-warp or click burst
  const ringSurge = Math.max(clock.timeWarp, clock.clickFlare);
  if (ringSurge > 0.01) {
    ctx.save();
    ctx.rotate(clock.minuteRad * 0.5 - clock.hourRad * 0.5);
    for (let i = 0; i < 6; i += 1) {
      const a0 = (i / 6) * Math.PI * 2 + 0.08;
      const a1 = a0 + 0.64;
      ctx.beginPath();
      ctx.arc(0, 0, 0.506 * ir, a0, a1);
      ctx.strokeStyle = `rgba(255, 174, 66, ${Math.min(0.84, 0.54 * ringSurge)})`;
      ctx.lineWidth = fineLw * 2.2;
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 248, 224, ${Math.min(0.95, 0.66 * ringSurge)})`;
      ctx.lineWidth = fineLw * 0.75;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Deterministic crackling golden-white temporal overload arcs when held too long
  if (clock.overload > 0.05) {
    const ov = clock.overload;
    const sparkCount = 6;
    for (let i = 0; i < sparkCount; i += 1) {
      const baseAngle =
        (i / sparkCount) * Math.PI * 2 + clock.secondRad * 0.35 + clock.shakeX * 0.4;
      const rStart = (i % 2 === 0 ? 0.43 : 0.61) * ir;
      const rMid = (rStart / ir + 0.14) * ir;
      const rEnd = Math.min(0.92 * ir, rStart + (0.24 + 0.08 * ov) * ir);
      const zig = ((i % 2 === 0 ? 1 : -1) * 0.085 + clock.shakeY * 0.06) * ov;

      ctx.beginPath();
      ctx.moveTo(Math.cos(baseAngle) * rStart, Math.sin(baseAngle) * rStart);
      ctx.lineTo(Math.cos(baseAngle + zig) * rMid, Math.sin(baseAngle + zig) * rMid);
      ctx.lineTo(Math.cos(baseAngle - zig * 0.6) * rEnd, Math.sin(baseAngle - zig * 0.6) * rEnd);
      ctx.strokeStyle = `rgba(232, 74, 39, ${0.54 * ov})`;
      ctx.lineWidth = fineLw * 2.4;
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 250, 232, ${0.86 * ov})`;
      ctx.lineWidth = fineLw * 0.78;
      ctx.stroke();
    }
  }

  // Glowing cardinal diamonds
  traceCardinalDiamondsPath(ctx, ir);
  ctx.fillStyle = `rgba(255, 232, 166, ${Math.min(0.94, 0.58 * energy)})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(232, 74, 39, ${Math.min(0.82, 0.46 * energy)})`;
  ctx.lineWidth = fineLw * 2.2;
  ctx.stroke();

  // Glowing Roman numerals (3-pass additive halo: Signal Vermilion -> Amber Gold -> White-Gold core)
  traceClockNumeralsPath(ctx, ir, clock.mobile);
  ctx.strokeStyle = `rgba(232, 74, 39, ${Math.min(0.76, 0.36 * energy)})`;
  ctx.lineWidth = numLw * 3.4;
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 198, 86, ${Math.min(0.88, 0.48 * energy)})`;
  ctx.lineWidth = numLw * 1.65;
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 248, 224, ${Math.min(0.96, 0.64 * energy)})`;
  ctx.lineWidth = numLw * 0.72;
  ctx.stroke();
  ctx.restore();

  // 1d. Self-luminous hands, time-warp counter-rotation trails, click starburst & central jewel
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-clock.tiltRad);
  ctx.translate(dialShakeX * 1.15, dialShakeY * 1.15);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Counter-rotating motion-trail arcs during time-warp burst
  if (clock.timeWarp > 0.015) {
    const tw = clock.timeWarp;
    const hourPolar = clock.hourRad - Math.PI * 0.5;
    const minPolar = clock.minuteRad - Math.PI * 0.5;
    const secPolar = clock.secondRad - Math.PI * 0.5;

    // Hour hand spins CCW -> trail stretches CW behind it
    const drawTrailArc = (
      rad: number,
      startA: number,
      endA: number,
      widthPx: number,
      warmAlpha: number,
      coreAlpha: number
    ) => {
      const steps = 4;
      for (let s = 0; s < steps; s += 1) {
        const f0 = s / steps;
        const f1 = (s + 1) / steps;
        const tA = startA + (endA - startA) * f0;
        const tB = startA + (endA - startA) * f1;
        const fade = Math.pow(1 - f0, 1.5);
        const arcStart = Math.min(tA, tB);
        const arcEnd = Math.max(tA, tB);
        ctx.beginPath();
        ctx.arc(0, 0, rad, arcStart, arcEnd);
        ctx.strokeStyle = `rgba(232, 74, 39, ${warmAlpha * fade})`;
        ctx.lineWidth = widthPx * 2.2;
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 226, 148, ${coreAlpha * fade})`;
        ctx.lineWidth = widthPx * 0.85;
        ctx.stroke();
      }
    };

    drawTrailArc(0.37 * ir, hourPolar, hourPolar + 0.72 * tw, Math.max(1.2, 0.022 * ir), 0.42 * tw, 0.54 * tw);
    drawTrailArc(0.56 * ir, minPolar, minPolar - 1.18 * tw, Math.max(1.1, 0.018 * ir), 0.46 * tw, 0.62 * tw);
    drawTrailArc(0.76 * ir, secPolar, secPolar + 1.95 * tw, Math.max(0.95, 0.014 * ir), 0.52 * tw, 0.74 * tw);
  }

  // Hour hand luminous bloom
  ctx.save();
  ctx.rotate(clock.hourRad);
  traceHourHandPath(ctx, ir);
  ctx.strokeStyle = `rgba(232, 74, 39, ${Math.min(0.84, 0.42 * energy)})`;
  ctx.lineWidth = Math.max(2.2, 0.044 * ir);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 200, 88, ${Math.min(0.92, 0.54 * energy)})`;
  ctx.lineWidth = Math.max(1.2, 0.022 * ir);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 246, 214, ${Math.min(0.92, 0.56 * energy)})`;
  ctx.fill('evenodd');
  ctx.restore();

  // Minute hand luminous bloom
  ctx.save();
  ctx.rotate(clock.minuteRad);
  traceMinuteHandPath(ctx, ir);
  ctx.strokeStyle = `rgba(232, 74, 39, ${Math.min(0.86, 0.44 * energy)})`;
  ctx.lineWidth = Math.max(2.0, 0.038 * ir);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 208, 102, ${Math.min(0.94, 0.58 * energy)})`;
  ctx.lineWidth = Math.max(1.1, 0.020 * ir);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 250, 226, ${Math.min(0.95, 0.62 * energy)})`;
  ctx.fill('evenodd');
  ctx.restore();

  // Razor-thin sweeping second hand blazing white-gold filament
  const secEnergy = Math.min(1.6, (0.42 + reveal * 0.58 + clock.timeWarp * 0.55 + clock.clickFlare * 0.6) * themeBoost);
  ctx.save();
  ctx.rotate(clock.secondRad);
  ctx.beginPath();
  ctx.moveTo(0, 0.165 * ir);
  ctx.lineTo(0, -0.805 * ir);
  ctx.strokeStyle = `rgba(232, 74, 39, ${Math.min(0.82, 0.44 * secEnergy)})`;
  ctx.lineWidth = Math.max(2.2, 0.034 * ir);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 204, 92, ${Math.min(0.92, 0.56 * secEnergy)})`;
  ctx.lineWidth = Math.max(1.2, 0.018 * ir);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 252, 238, ${Math.min(0.98, 0.76 * secEnergy)})`;
  ctx.lineWidth = Math.max(0.7, 0.009 * ir);
  ctx.stroke();
  ctx.restore();

  // Central blazing jewel hub bloom (tight & jewel-like to preserve dark obsidian pupil depth)
  const hubRadius = (0.14 + reveal * 0.045 + clock.timeWarp * 0.13 + clock.clickFlare * 0.18) * ir;
  const hubGlow = ctx.createRadialGradient(0, 0, 0.01 * ir, 0, 0, hubRadius);
  hubGlow.addColorStop(0, `rgba(255, 252, 238, ${Math.min(0.98, 0.72 * energy)})`);
  hubGlow.addColorStop(0.32, `rgba(255, 206, 94, ${Math.min(0.76, 0.36 * energy)})`);
  hubGlow.addColorStop(0.68, `rgba(232, 74, 39, ${Math.min(0.46, 0.18 * energy)})`);
  hubGlow.addColorStop(1, 'rgba(232, 74, 39, 0)');
  ctx.fillStyle = hubGlow;
  ctx.beginPath();
  ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
  ctx.fill();

  // Click/tap + peak time-warp upright 4-point diamond starburst flare from pupil center
  const starburst = Math.min(1, clock.clickFlare + clock.timeWarp * 0.45);
  if (starburst > 0.02) {
    const rayLong = (0.48 + starburst * 0.44) * ir;
    const rayShort = (0.22 + starburst * 0.20) * ir;
    const rayHalfW = (0.022 + starburst * 0.016) * ir;

    const drawStarRay = (len: number, halfW: number, rotRad: number, alpha: number) => {
      ctx.save();
      ctx.rotate(rotRad);
      const grad = ctx.createLinearGradient(0, -len, 0, len);
      grad.addColorStop(0, 'rgba(232, 74, 39, 0)');
      grad.addColorStop(0.24, `rgba(255, 178, 72, ${0.52 * alpha})`);
      grad.addColorStop(0.5, `rgba(255, 252, 238, ${0.96 * alpha})`);
      grad.addColorStop(0.76, `rgba(255, 178, 72, ${0.52 * alpha})`);
      grad.addColorStop(1, 'rgba(232, 74, 39, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.quadraticCurveTo(halfW, 0, 0, len);
      ctx.quadraticCurveTo(-halfW, 0, 0, -len);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    drawStarRay(rayLong, rayHalfW, 0, starburst);
    drawStarRay(rayLong, rayHalfW, Math.PI * 0.5, starburst);
    drawStarRay(rayShort, rayHalfW * 0.7, Math.PI * 0.25, starburst * 0.55);
    drawStarRay(rayShort, rayHalfW * 0.7, -Math.PI * 0.25, starburst * 0.55);
  }

  ctx.restore();
  ctx.restore();

  // 2. Soft golden-vermilion outer iris halo spilling onto adjacent wet sclera (clipped to almond)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rimSpill = ctx.createRadialGradient(
    irisOffX,
    irisOffY,
    0.72 * ir,
    irisOffX,
    irisOffY,
    1.44 * ir
  );
  rimSpill.addColorStop(0, `rgba(255, 198, 92, ${Math.min(0.32, 0.10 * energy)})`);
  rimSpill.addColorStop(0.38, `rgba(232, 74, 39, ${Math.min(0.34, 0.14 * energy)})`);
  rimSpill.addColorStop(1, 'rgba(232, 74, 39, 0)');
  ctx.fillStyle = rimSpill;
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 1.46 * ir, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLayer2GeometricIrisAndPupil(
  ctx: CanvasRenderingContext2D,
  r: number,
  irisOffX: number,
  irisOffY: number,
  reveal: number,
  lightMode: boolean,
  clock: ClockRenderParams
): void {
  const ir = 0.98 * r;
  const px = irisOffX * 1.13;
  const py = irisOffY * 1.13;
  const pupilR = (0.30 + reveal * 0.045) * r;
  const lumBoost = (lightMode ? 1.10 : 1.0) * (1 + reveal * 0.22);

  ctx.save();
  traceAlmondAperturePath(ctx, r);
  ctx.clip();

  ctx.save();
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, ir, 0, Math.PI * 2);
  ctx.clip();

  // 2.1 Base Vermilion-Crimson Hybrid optical body
  const baseGrad = ctx.createRadialGradient(
    irisOffX - 0.16 * ir,
    irisOffY + 0.26 * ir,
    0.14 * ir,
    irisOffX,
    irisOffY,
    ir
  );
  baseGrad.addColorStop(0, '#6B0716');
  baseGrad.addColorStop(0.30, '#C4162C');
  baseGrad.addColorStop(0.56, '#EC293C');
  baseGrad.addColorStop(0.79, '#EB4C27');
  baseGrad.addColorStop(0.92, '#740E1A');
  baseGrad.addColorStop(1, '#100308');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(irisOffX - ir, irisOffY - ir, ir * 2, ir * 2);

  // 2.2 Incandescent lower-left Signal Vermilion optical crescent bloom
  const vermBloom = ctx.createRadialGradient(
    irisOffX - 0.22 * ir,
    irisOffY + 0.46 * ir,
    0.04 * ir,
    irisOffX - 0.14 * ir,
    irisOffY + 0.36 * ir,
    0.84 * ir
  );
  vermBloom.addColorStop(0, `rgba(255, 184, 122, ${Math.min(0.98, 0.80 * lumBoost)})`);
  vermBloom.addColorStop(0.34, `rgba(255, 108, 62, ${Math.min(0.92, 0.64 * lumBoost)})`);
  vermBloom.addColorStop(0.70, `rgba(232, 41, 58, ${Math.min(0.72, 0.36 * lumBoost)})`);
  vermBloom.addColorStop(1, 'rgba(232, 41, 58, 0)');
  ctx.fillStyle = vermBloom;
  ctx.fillRect(irisOffX - ir, irisOffY - ir, ir * 2, ir * 2);

  // Opposing lower-right fiery scarlet rim bounce
  const rightRimGlow = ctx.createRadialGradient(
    irisOffX + 0.46 * ir,
    irisOffY + 0.34 * ir,
    0.04 * ir,
    irisOffX + 0.42 * ir,
    irisOffY + 0.28 * ir,
    0.58 * ir
  );
  rightRimGlow.addColorStop(0, `rgba(255, 122, 82, ${Math.min(0.84, 0.50 * lumBoost)})`);
  rightRimGlow.addColorStop(0.58, 'rgba(220, 28, 48, 0.22)');
  rightRimGlow.addColorStop(1, 'rgba(220, 28, 48, 0)');
  ctx.fillStyle = rightRimGlow;
  ctx.fillRect(irisOffX - ir, irisOffY - ir, ir * 2, ir * 2);

  // 2.3 Stained-glass / cyber-optic faceted color panes
  for (const pane of IRIS_FACET_PANES) {
    const a0 = pane.startDeg * DEG_TO_RAD;
    const a1 = pane.endDeg * DEG_TO_RAD;
    const r0 = pane.r0 * ir;
    const r1 = pane.r1 * ir;
    ctx.beginPath();
    ctx.arc(irisOffX, irisOffY, r1, a0, a1);
    ctx.arc(irisOffX, irisOffY, r0, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = pane.color;
    ctx.fill();
  }

  // 2.4 Crisp black-ink architectural radial tapered spokes
  ctx.fillStyle = '#050308';
  for (const spoke of IRIS_RADIAL_SPOKES) {
    const a = spoke.angleDeg * DEG_TO_RAD;
    const dOut = spoke.outerWidthDeg * DEG_TO_RAD;
    const dIn = spoke.innerWidthDeg * DEG_TO_RAD;
    const r0 = spoke.r0 * ir;
    const r1 = spoke.r1 * ir;

    ctx.beginPath();
    ctx.moveTo(irisOffX + Math.cos(a - dIn) * r0, irisOffY + Math.sin(a - dIn) * r0);
    ctx.lineTo(irisOffX + Math.cos(a - dOut) * r1, irisOffY + Math.sin(a - dOut) * r1);
    ctx.lineTo(irisOffX + Math.cos(a + dOut) * r1, irisOffY + Math.sin(a + dOut) * r1);
    ctx.lineTo(irisOffX + Math.cos(a + dIn) * r0, irisOffY + Math.sin(a + dIn) * r0);
    ctx.closePath();
    ctx.fill();
  }

  // 2.5 Staggered concentric black-ink arc ribs + luminous vermilion bevel hairlines
  for (const rib of IRIS_ARC_RIBS) {
    const a0 = rib.startDeg * DEG_TO_RAD;
    const a1 = rib.endDeg * DEG_TO_RAD;
    const rad = rib.radius * ir;
    const lw = Math.max(1.0, rib.thickness * ir);
    const bevelR = rad - lw * 0.65;

    if (rib.bevelHighlight && bevelR > 0.25) {
      ctx.beginPath();
      ctx.arc(irisOffX, irisOffY, bevelR, a0 + 0.02, a1 - 0.02);
      ctx.strokeStyle = `rgba(255, 168, 120, ${Math.min(0.9, 0.58 * lumBoost)})`;
      ctx.lineWidth = Math.max(0.75, lw * 0.36);
      ctx.stroke();
    }

    if (rad > 0.1) {
      ctx.beginPath();
      ctx.arc(irisOffX, irisOffY, rad, a0, a1);
      ctx.strokeStyle = '#040308';
      ctx.lineWidth = lw;
      ctx.lineCap = 'butt';
      ctx.stroke();
    }
  }

  // 2.6 Diagonal micro-chord crossbars inside architectural shard cells
  const microChords: ReadonlyArray<[number, number, number, number]> = [
    [0.52, 101, 0.78, 129],
    [0.66, 129, 0.87, 159],
    [0.50, 159, 0.75, 189],
    [0.53, 58, 0.78, 86],
    [0.63, 16, 0.79, 45],
    [0.54, 217, 0.79, 247],
    [0.56, 277, 0.79, 308],
    [0.64, 308, 0.86, 338],
  ];
  ctx.strokeStyle = '#050308';
  ctx.lineWidth = Math.max(0.9, 0.014 * ir);
  for (const [ra, da, rb, db] of microChords) {
    const angA = da * DEG_TO_RAD;
    const angB = db * DEG_TO_RAD;
    ctx.beginPath();
    ctx.moveTo(irisOffX + Math.cos(angA) * ra * ir, irisOffY + Math.sin(angA) * ra * ir);
    ctx.lineTo(irisOffX + Math.cos(angB) * rb * ir, irisOffY + Math.sin(angB) * rb * ir);
    ctx.stroke();
  }

  // 2.7 Organic dark-crimson architectural collarette ring
  const collGrad = ctx.createRadialGradient(px, py, pupilR * 0.88, px, py, 0.50 * ir);
  collGrad.addColorStop(0, '#050207');
  collGrad.addColorStop(0.54, '#2E040C');
  collGrad.addColorStop(0.82, '#6A0B1B');
  collGrad.addColorStop(1, 'rgba(18, 3, 10, 0)');
  ctx.fillStyle = collGrad;
  ctx.beginPath();
  ctx.arc(px, py, 0.50 * ir, 0, Math.PI * 2);
  ctx.fill();

  const collaretteArcs: ReadonlyArray<[number, number, number]> = [
    [0.42, 0.12, 1.38],
    [0.44, 1.56, 2.74],
    [0.41, 2.94, 4.35],
    [0.43, 4.55, 6.08],
  ];
  ctx.strokeStyle = '#050208';
  ctx.lineWidth = Math.max(1.4, 0.026 * ir);
  for (const [radFrac, a0, a1] of collaretteArcs) {
    ctx.beginPath();
    ctx.arc(px, py, radFrac * ir, a0, a1);
    ctx.stroke();
  }

  const crescentGlints = [
    { start: 0.75, end: 1.72, rad: 0.395, color: 'rgba(255, 148, 98, 0.90)' },
    { start: 1.98, end: 2.58, rad: 0.388, color: 'rgba(255, 84, 98, 0.84)' },
    { start: 0.14, end: 0.56, rad: 0.402, color: 'rgba(255, 114, 78, 0.72)' },
    { start: 3.24, end: 3.72, rad: 0.392, color: 'rgba(232, 41, 58, 0.58)' },
  ];
  for (const c of crescentGlints) {
    ctx.beginPath();
    ctx.arc(px, py, c.rad * ir, c.start, c.end);
    ctx.strokeStyle = c.color;
    ctx.lineWidth = Math.max(1.1, 0.024 * ir);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // 2.8 Solid obsidian pupil with subtle micro-dilation & deep crimson optical edge
  ctx.beginPath();
  ctx.ellipse(px, py, pupilR * 0.96, pupilR * 1.03, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#030205';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(px, py, pupilR * 0.85, pupilR * 0.91, 0, 0.42, 2.68);
  ctx.strokeStyle = `rgba(238, 68, 56, ${0.28 + reveal * 0.26})`;
  ctx.lineWidth = Math.max(0.8, 0.016 * ir);
  ctx.stroke();

  // 2.9 Thick expressive obsidian outer limbal ring with inward dark serrations
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, ir * 0.965, 0, Math.PI * 2);
  ctx.strokeStyle = '#040308';
  ctx.lineWidth = Math.max(3.2, 0.115 * ir);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, ir * 0.955, -2.6, 0.3);
  ctx.strokeStyle = '#030206';
  ctx.lineWidth = Math.max(4.0, 0.145 * ir);
  ctx.stroke();

  ctx.fillStyle = '#040308';
  for (let i = 0; i < 18; i += 1) {
    const a = (i * 20 + (i % 3) * 4.5) * DEG_TO_RAD;
    const baseR = ir * 0.92;
    const tipR = ir * (0.84 + (i % 2) * 0.032);
    const spread = 0.048;
    ctx.beginPath();
    ctx.moveTo(irisOffX + Math.cos(a - spread) * baseR, irisOffY + Math.sin(a - spread) * baseR);
    ctx.lineTo(irisOffX + Math.cos(a) * tipR, irisOffY + Math.sin(a) * tipR);
    ctx.lineTo(irisOffX + Math.cos(a + spread) * baseR, irisOffY + Math.sin(a + spread) * baseR);
    ctx.closePath();
    ctx.fill();
  }

  // 2.10 Upright metallic-gold Roman clock dial & carved spear hands inlaid inside the iris
  drawClockDialInlay(ctx, ir, irisOffX, irisOffY, px, py, reveal, clock);

  ctx.restore();
  ctx.restore();
}

function drawLayer3CastShadowFlareAndCatchlights(
  ctx: CanvasRenderingContext2D,
  r: number,
  irisOffX: number,
  irisOffY: number,
  reveal: number,
  lightMode: boolean,
  clock: ClockRenderParams
): void {
  const flareBoost = (lightMode ? 1.10 : 1.0) * (0.88 + reveal * 0.26);

  ctx.save();
  traceAlmondAperturePath(ctx, r);
  ctx.clip();

  // 3.1 Two-tier cel-shaded curved upper-lid cast shadow across top third of sclera & iris
  ctx.beginPath();
  ctx.moveTo(-2.45 * r, -1.20 * r);
  ctx.lineTo(2.45 * r, -1.20 * r);
  ctx.lineTo(2.35 * r, -0.06 * r);
  ctx.bezierCurveTo(1.52 * r, -0.34 * r, 0.44 * r, -0.40 * r, -0.58 * r, -0.26 * r);
  ctx.bezierCurveTo(-1.32 * r, -0.16 * r, -1.92 * r, 0.08 * r, -2.40 * r, 0.34 * r);
  ctx.closePath();

  const shadowGrad = ctx.createLinearGradient(0.1 * r, -0.96 * r, -0.12 * r, -0.14 * r);
  shadowGrad.addColorStop(0, 'rgba(3, 3, 10, 0.92)');
  shadowGrad.addColorStop(0.52, 'rgba(8, 5, 16, 0.72)');
  shadowGrad.addColorStop(0.88, 'rgba(18, 6, 18, 0.42)');
  shadowGrad.addColorStop(1, 'rgba(18, 6, 18, 0.08)');
  ctx.fillStyle = shadowGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-2.40 * r, -1.10 * r);
  ctx.lineTo(2.40 * r, -1.10 * r);
  ctx.lineTo(2.26 * r, -0.18 * r);
  ctx.bezierCurveTo(1.48 * r, -0.52 * r, 0.36 * r, -0.60 * r, -0.68 * r, -0.46 * r);
  ctx.bezierCurveTo(-1.42 * r, -0.34 * r, -1.94 * r, -0.06 * r, -2.36 * r, 0.24 * r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(4, 3, 11, 0.56)';
  ctx.fill();

  // 3.1b Self-luminous golden-amber -> Signal Vermilion clock glow piercing gently through lid shadow
  drawClockEmissiveGlowPass(ctx, r, irisOffX, irisOffY, reveal, lightMode, clock);

  // 3.2 Subtle lower-left limbal corneal specular flare (positioned along outer bezel so VI stays crisp)
  const fx = irisOffX - 0.78 * r;
  const fy = irisOffY + 0.56 * r;

  const flareBloom = ctx.createRadialGradient(fx, fy, 0.02 * r, fx, fy, 0.62 * r);
  flareBloom.addColorStop(0, `rgba(255, 248, 236, ${Math.min(0.62, 0.44 * flareBoost)})`);
  flareBloom.addColorStop(0.30, `rgba(255, 174, 108, ${Math.min(0.50, 0.30 * flareBoost)})`);
  flareBloom.addColorStop(0.62, `rgba(232, 74, 39, ${Math.min(0.32, 0.16 * flareBoost)})`);
  flareBloom.addColorStop(1, 'rgba(232, 41, 58, 0)');
  ctx.fillStyle = flareBloom;
  ctx.beginPath();
  ctx.arc(fx, fy, 0.64 * r, 0, Math.PI * 2);
  ctx.fill();

  // Sleek curved corneal glass reflection hugging the outer iris rim (clear of Roman numeral track)
  ctx.save();
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 0.92 * r, 2.08, 2.66);
  ctx.arc(irisOffX, irisOffY, 0.85 * r, 2.64, 2.10, true);
  ctx.closePath();
  const arcShardGrad = ctx.createLinearGradient(
    irisOffX - 0.88 * r,
    irisOffY + 0.24 * r,
    irisOffX - 0.34 * r,
    irisOffY + 0.82 * r
  );
  arcShardGrad.addColorStop(0, 'rgba(255, 234, 214, 0.54)');
  arcShardGrad.addColorStop(0.48, 'rgba(255, 252, 244, 0.78)');
  arcShardGrad.addColorStop(1, 'rgba(255, 206, 168, 0.48)');
  ctx.fillStyle = arcShardGrad;
  ctx.fill();

  // Crisp secondary companion corneal glint beside main curved reflection
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 0.92 * r, 1.88, 2.00);
  ctx.arc(irisOffX, irisOffY, 0.86 * r, 1.99, 1.89, true);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 246, 234, 0.72)';
  ctx.fill();
  ctx.restore();

  // Delicate curved upper-right rim catchlight peeking along the shadow border
  ctx.beginPath();
  ctx.arc(irisOffX, irisOffY, 0.74 * r, -0.78, -0.34);
  ctx.strokeStyle = `rgba(255, 226, 216, ${Math.min(0.88, 0.70 * flareBoost)})`;
  ctx.lineWidth = Math.max(1.4, 0.044 * r);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Tiny crisp diamond glint on upper-right iris bevel
  ctx.beginPath();
  ctx.arc(irisOffX + 0.66 * r, irisOffY - 0.14 * r, 0.032 * r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF6F2';
  ctx.fill();

  // 3.3 Crisp wet-eye glistening catchlight dots along sclera & waterline
  const wetDots: ReadonlyArray<{ x: number; y: number; rad: number; color: string }> = [
    { x: -1.42, y: 0.56, rad: 0.052, color: '#FFF7F4' },
    { x: -1.20, y: 0.68, rad: 0.032, color: '#FFE0D4' },
    { x: -1.60, y: 0.44, rad: 0.022, color: '#FFE9E0' },
    { x: -1.94, y: 0.28, rad: 0.038, color: '#FFE6DE' },
    { x: 0.84, y: 0.74, rad: 0.042, color: '#FFF4EE' },
    { x: 1.08, y: 0.60, rad: 0.026, color: '#E4ECFF' },
    { x: 1.32, y: -0.22, rad: 0.036, color: '#DCE8FF' },
    { x: 1.52, y: -0.12, rad: 0.022, color: '#BDD0F5' },
  ];
  for (const dot of wetDots) {
    ctx.beginPath();
    ctx.arc(dot.x * r, dot.y * r, dot.rad * r, 0, Math.PI * 2);
    ctx.fillStyle = dot.color;
    ctx.fill();
  }

  ctx.restore();

  // 3.4 Piercing tangential lens-flare needle slicing across lower-left limbus rim (clear of pupil)
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(0.68);
  const needleLen = (0.98 + reveal * 0.22) * r;
  const needleGrad = ctx.createLinearGradient(-needleLen, 0, needleLen, 0);
  needleGrad.addColorStop(0, 'rgba(222, 71, 112, 0)');
  needleGrad.addColorStop(0.24, `rgba(255, 134, 102, ${0.48 * flareBoost})`);
  needleGrad.addColorStop(0.5, `rgba(255, 255, 255, ${Math.min(1, 0.96 * flareBoost)})`);
  needleGrad.addColorStop(0.76, `rgba(255, 140, 112, ${0.48 * flareBoost})`);
  needleGrad.addColorStop(1, 'rgba(222, 71, 112, 0)');
  ctx.fillStyle = needleGrad;
  ctx.beginPath();
  ctx.moveTo(-needleLen, 0);
  ctx.quadraticCurveTo(0, -0.034 * r, needleLen, 0);
  ctx.quadraticCurveTo(0, 0.034 * r, -needleLen, 0);
  ctx.closePath();
  ctx.fill();

  const crossLen = 0.28 * r;
  ctx.beginPath();
  ctx.moveTo(0, -crossLen);
  ctx.quadraticCurveTo(0.022 * r, 0, 0, crossLen);
  ctx.quadraticCurveTo(-0.022 * r, 0, 0, -crossLen);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 252, 250, 0.92)';
  ctx.fill();
  ctx.restore();
}

function drawLayer4LashesHairAndEmbers(
  ctx: CanvasRenderingContext2D,
  r: number,
  reveal: number,
  lightMode: boolean,
  clock: ClockRenderParams
): void {
  const inkBlack = '#020308';
  const clockSurge = clock.glowPulse * 0.14 + clock.timeWarp * 0.34 + clock.clickFlare * 0.40;
  const lashRim = `rgba(255, 166, 98, ${Math.min(0.76, 0.28 + reveal * 0.18 + clockSurge * 0.22)})`;

  // 4.1 Sweeping foreground hair locks along upper-left temple flank (behind outer lash crest)
  for (const lock of FOREGROUND_HAIR_LOCKS) {
    const [x0, y0, c1x, c1y, c2x, c2y, x1, y1] = lock.points;
    const [rc1x, rc1y, rc2x, rc2y] = lock.returnCtrl;

    ctx.beginPath();
    ctx.moveTo(x0 * r, y0 * r);
    ctx.bezierCurveTo(c1x * r, c1y * r, c2x * r, c2y * r, x1 * r, y1 * r);
    ctx.bezierCurveTo(rc1x * r, rc1y * r, rc2x * r, rc2y * r, x0 * r, y0 * r);
    ctx.closePath();
    ctx.fillStyle = '#03050B';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x0 * r, y0 * r);
    ctx.bezierCurveTo(c1x * r, c1y * r, c2x * r, c2y * r, x1 * r, y1 * r);
    ctx.strokeStyle = lock.rimColor;
    ctx.globalAlpha = lock.rimAlpha;
    ctx.lineWidth = Math.max(0.9, 0.022 * r);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 4.2 Heavy sculpted black-ink upper eyelid band with sharp winged cat-eye tail
  ctx.beginPath();
  ctx.moveTo(-2.38 * r, 0.30 * r);
  ctx.bezierCurveTo(-1.74 * r, -0.32 * r, -0.94 * r, -0.82 * r, 0.14 * r, -0.81 * r);
  ctx.bezierCurveTo(0.96 * r, -0.80 * r, 1.66 * r, -0.50 * r, 2.20 * r, -0.18 * r);
  ctx.quadraticCurveTo(2.54 * r, -0.30 * r, 2.84 * r, -0.56 * r);
  ctx.bezierCurveTo(2.18 * r, -0.58 * r, 1.32 * r, -1.06 * r, 0.12 * r, -1.08 * r);
  ctx.bezierCurveTo(-1.02 * r, -1.09 * r, -1.86 * r, -0.50 * r, -2.38 * r, 0.30 * r);
  ctx.closePath();
  ctx.fillStyle = inkBlack;
  ctx.fill();

  // Subtle cool steel-indigo specular ridge along upper lid rim (fading softly at both corners)
  const lidBevelGrad = ctx.createLinearGradient(-1.90 * r, -0.16 * r, 2.54 * r, -0.52 * r);
  lidBevelGrad.addColorStop(0, 'rgba(64, 88, 138, 0)');
  lidBevelGrad.addColorStop(0.25, 'rgba(72, 96, 146, 0.48)');
  lidBevelGrad.addColorStop(0.75, 'rgba(78, 102, 152, 0.44)');
  lidBevelGrad.addColorStop(1, 'rgba(72, 96, 146, 0)');
  ctx.beginPath();
  ctx.moveTo(-1.92 * r, -0.14 * r);
  ctx.bezierCurveTo(-1.12 * r, -0.96 * r, 0.12 * r, -1.08 * r, 1.28 * r, -0.88 * r);
  ctx.quadraticCurveTo(1.98 * r, -0.70 * r, 2.54 * r, -0.52 * r);
  ctx.strokeStyle = lidBevelGrad;
  ctx.lineWidth = Math.max(1.0, 0.022 * r);
  ctx.lineCap = 'round';
  ctx.stroke();

  // 4.3 Hand-crafted organically clustered spiky upper eyelashes (cleanly overlapping crease)
  for (const lash of UPPER_LASHES) {
    drawTaperedInkSpike(ctx, lash, r, inkBlack, lashRim);
  }

  // 4.4 Crisp lower eyelid ink contour + delicate clustered spiky lower lashes
  ctx.beginPath();
  ctx.moveTo(2.24 * r, -0.18 * r);
  ctx.bezierCurveTo(1.82 * r, 0.50 * r, 1.00 * r, 1.04 * r, -0.06 * r, 1.02 * r);
  ctx.bezierCurveTo(-1.10 * r, 1.01 * r, -1.82 * r, 0.70 * r, -2.36 * r, 0.31 * r);
  ctx.bezierCurveTo(-1.78 * r, 0.62 * r, -1.04 * r, 0.92 * r, -0.06 * r, 0.94 * r);
  ctx.bezierCurveTo(0.96 * r, 0.96 * r, 1.74 * r, 0.42 * r, 2.16 * r, -0.18 * r);
  ctx.closePath();
  ctx.fillStyle = inkBlack;
  ctx.fill();

  for (const lash of LOWER_LASHES) {
    drawTaperedInkSpike(ctx, lash, r, inkBlack, lashRim);
  }

  // 4.5 Sparse glowing Vermilion-Crimson embers drifting freely near outer lashes & lower flank
  const emberBoost = (lightMode ? 1.14 : 1.0) * (0.78 + reveal * 0.34 + clockSurge * 0.28);
  for (const ember of FLOATING_EMBERS) {
    const ex = ember.x * r;
    const ey = ember.y * r;
    const rad = ember.size * r;
    const haloR = rad * 3.4;
    if (haloR <= 0.1) {
      continue;
    }
    const haloInnerR = rad * 0.01;
    const alpha = Math.min(1, ember.intensity * emberBoost);

    const halo = ctx.createRadialGradient(ex, ey, haloInnerR, ex, ey, haloR);
    if (ember.vermilion) {
      halo.addColorStop(0, `rgba(255, 184, 96, ${0.86 * alpha})`);
      halo.addColorStop(0.42, `rgba(232, 74, 39, ${0.46 * alpha})`);
      halo.addColorStop(1, 'rgba(232, 74, 39, 0)');
    } else {
      halo.addColorStop(0, `rgba(255, 112, 108, ${0.82 * alpha})`);
      halo.addColorStop(0.42, `rgba(232, 41, 58, ${0.42 * alpha})`);
      halo.addColorStop(1, 'rgba(232, 41, 58, 0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ember.angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, rad * ember.elongation * 0.55, rad * 0.40, 0, 0, Math.PI * 2);
    ctx.fillStyle = ember.vermilion ? '#FFF0D4' : '#FFD8DC';
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Softly feathers the outer ROI borders into pure obsidian so the WebGL Liquid Glass
 * shader never encounters a rectangular edge seam near uEyeBounds borders.
 */
function drawPeripheralObsidianVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  anchorX: number,
  anchorY: number,
  voidHex: string
): void {
  ctx.save();
  const maxRx = Math.max(anchorX, width - anchorX);
  const maxRy = Math.max(anchorY, height - anchorY);
  const minEdge = Math.min(anchorX, width - anchorX, anchorY, height - anchorY);

  const innerR = Math.max(1, minEdge * 0.80);
  const outerR = Math.max(innerR + 2, Math.hypot(maxRx, maxRy) * 0.96);

  const vignette = ctx.createRadialGradient(anchorX, anchorY, innerR, anchorX, anchorY, outerR);
  vignette.addColorStop(0, 'rgba(3, 7, 16, 0)');
  vignette.addColorStop(0.70, 'rgba(3, 7, 16, 0.16)');
  vignette.addColorStop(0.91, 'rgba(3, 7, 16, 0.84)');
  vignette.addColorStop(1, voidHex);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  const edgeX = Math.max(8, Math.round(width * 0.08));
  const edgeY = Math.max(8, Math.round(height * 0.07));

  const leftGrad = ctx.createLinearGradient(0, 0, edgeX, 0);
  leftGrad.addColorStop(0, voidHex);
  leftGrad.addColorStop(1, 'rgba(3, 7, 16, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, edgeX, height);

  const rightGrad = ctx.createLinearGradient(width - edgeX, 0, width, 0);
  rightGrad.addColorStop(0, 'rgba(3, 7, 16, 0)');
  rightGrad.addColorStop(1, voidHex);
  ctx.fillStyle = rightGrad;
  ctx.fillRect(width - edgeX, 0, edgeX, height);

  const topGrad = ctx.createLinearGradient(0, 0, 0, edgeY);
  topGrad.addColorStop(0, voidHex);
  topGrad.addColorStop(1, 'rgba(3, 7, 16, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, edgeY);

  const bottomGrad = ctx.createLinearGradient(0, height - edgeY, 0, height);
  bottomGrad.addColorStop(0, 'rgba(3, 7, 16, 0)');
  bottomGrad.addColorStop(1, voidHex);
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, height - edgeY, width, edgeY);

  ctx.restore();
}

export function createHeroEyeRenderer(options?: { canvas?: HTMLCanvasElement }): HeroEyeRenderer {
  const canvas: HTMLCanvasElement =
    options?.canvas ??
    (() => {
      if (typeof document === 'undefined') {
        throw new Error('createHeroEyeRenderer requires a DOM document or an injected canvas.');
      }
      return document.createElement('canvas');
    })();

  let currentMobile = false;
  let currentBounds: EyeRegionBounds = computeEyeRegionBounds(false);
  let lastHeroCssWidth: number | null = null;
  let lastHeroCssHeight: number | null = null;
  let lastDpr: number | null = null;
  let lastRenderedKey: string | null = null;
  let disposed = false;

  const applyResize = (
    heroCssWidth: number,
    heroCssHeight: number,
    dpr: number,
    mobile: boolean,
    recordMetrics: boolean
  ): void => {
    if (disposed) {
      return;
    }

    if (recordMetrics) {
      if (Number.isFinite(heroCssWidth) && heroCssWidth > 0) {
        lastHeroCssWidth = heroCssWidth;
      }
      if (Number.isFinite(heroCssHeight) && heroCssHeight > 0) {
        lastHeroCssHeight = heroCssHeight;
      }
      if (Number.isFinite(dpr) && dpr > 0) {
        lastDpr = dpr;
      }
    }

    const nextBounds = computeEyeRegionBounds(mobile);
    const { width, height } = computeClampedPixelSize(heroCssWidth, heroCssHeight, dpr, mobile);

    const changed =
      canvas.width !== width || canvas.height !== height || currentMobile !== mobile;

    currentMobile = mobile;
    currentBounds = nextBounds;

    if (changed) {
      canvas.width = width;
      canvas.height = height;
      lastRenderedKey = null;
    }
  };

  const resize = (
    heroCssWidth: number,
    heroCssHeight: number,
    dpr: number,
    mobile: boolean
  ): void => {
    applyResize(heroCssWidth, heroCssHeight, dpr, mobile, true);
  };

  const render = (state: EyeRenderState): boolean => {
    if (disposed) {
      return false;
    }

    const needsResize =
      !Number.isFinite(canvas.width) ||
      !Number.isFinite(canvas.height) ||
      canvas.width <= 0 ||
      canvas.height <= 0 ||
      currentMobile !== state.mobile;

    if (needsResize) {
      const targetCssW = lastHeroCssWidth ?? (state.mobile ? 390 : 1440);
      const targetCssH = lastHeroCssHeight ?? (state.mobile ? 844 : 900);
      const targetDpr = lastDpr ?? 1;
      applyResize(targetCssW, targetCssH, targetDpr, state.mobile, false);
    }

    const width = canvas.width;
    const height = canvas.height;
    const quantizedKey = computeEyeQuantizedKey(state, width, height);

    if (quantizedKey === lastRenderedKey) {
      return false;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return false;
    }

    const bounds = currentBounds;
    const localIrisX = (bounds.irisCenterX - bounds.x) / bounds.width;
    const localIrisY = (bounds.irisCenterY - bounds.y) / bounds.height;
    const anchorX = width * localIrisX;
    const anchorY = height * localIrisY;

    const tilt = state.mobile ? MOBILE_TILT_RAD : DESKTOP_TILT_RAD;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    let r: number;
    if (state.mobile) {
      const marginLeft = anchorX;
      const marginRight = width - anchorX;
      const marginTop = anchorY;
      const marginBottom = height - anchorY;
      r = Math.min(
        height * 0.22,
        marginRight * 0.34,
        marginLeft * 0.28,
        marginTop * 0.48,
        marginBottom * 0.48
      );
    } else {
      const minSpan = Math.min(width, height);
      const marginLeft = anchorX;
      const marginRight = width - anchorX;
      const marginTop = anchorY;
      const marginBottom = height - anchorY;
      const alongTopRight = Math.min(
        marginRight / Math.max(0.2, Math.abs(cosT)),
        marginTop / Math.max(0.2, Math.abs(sinT))
      );
      const alongBotLeft = Math.min(
        marginLeft / Math.max(0.2, Math.abs(cosT)),
        marginBottom / Math.max(0.2, Math.abs(sinT))
      );
      r = Math.min(minSpan * 0.16, alongTopRight / 2.86, alongBotLeft / 2.55);
    }

    const clampSigned = (v: number): number =>
      Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;

    const { gazeX, gazeY } = clampGaze(state.gazeX, state.gazeY, state.reducedMotion);
    const effectiveReveal = state.reducedMotion ? 0 : clampUnit(state.reveal);
    const clockParams: ClockRenderParams = {
      hourRad: normalizeAngleRad(
        state.clockHourRad ?? DEFAULT_CLOCK_ANGLES.hourRad,
        DEFAULT_CLOCK_ANGLES.hourRad
      ),
      minuteRad: normalizeAngleRad(
        state.clockMinuteRad ?? DEFAULT_CLOCK_ANGLES.minuteRad,
        DEFAULT_CLOCK_ANGLES.minuteRad
      ),
      secondRad: normalizeAngleRad(
        state.clockSecondRad ?? DEFAULT_CLOCK_ANGLES.secondRad,
        DEFAULT_CLOCK_ANGLES.secondRad
      ),
      glowPulse: state.reducedMotion ? 0 : clampUnit(state.clockGlowPulse ?? 0),
      timeWarp: clampUnit(state.timeWarpIntensity ?? 0),
      overload: clampUnit(state.overloadIntensity ?? 0),
      shakeX: clampSigned(state.clockShakeX ?? 0),
      shakeY: clampSigned(state.clockShakeY ?? 0),
      clickFlare: state.reducedMotion ? 0 : clampUnit(state.clickFlare ?? 0),
      tiltRad: tilt,
      mobile: state.mobile,
    };

    const localGazeX = gazeX * cosT + gazeY * sinT;
    const localGazeY = -gazeX * sinT + gazeY * cosT;
    const irisOffX = localGazeX * 0.34 * r;
    const irisOffY = localGazeY * 0.18 * r;
    const eyeShakeX = clockParams.shakeX * 0.026 * r;
    const eyeShakeY = clockParams.shakeY * 0.026 * r;

    const voidHex = state.lightMode ? '#050810' : '#030710';

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = voidHex;
    ctx.fillRect(0, 0, width, height);

    ctx.translate(anchorX + eyeShakeX, anchorY + eyeShakeY);
    ctx.rotate(tilt);

    if (Number.isFinite(r) && r > 0) {
      drawLayer1CavityAndSclera(
        ctx,
        r,
        irisOffX,
        irisOffY,
        effectiveReveal,
        state.lightMode,
        clockParams
      );
      drawLayer2GeometricIrisAndPupil(
        ctx,
        r,
        irisOffX,
        irisOffY,
        effectiveReveal,
        state.lightMode,
        clockParams
      );
      drawLayer3CastShadowFlareAndCatchlights(
        ctx,
        r,
        irisOffX,
        irisOffY,
        effectiveReveal,
        state.lightMode,
        clockParams
      );
      drawLayer4LashesHairAndEmbers(ctx, r, effectiveReveal, state.lightMode, clockParams);
    }

    ctx.restore();

    drawPeripheralObsidianVignette(ctx, width, height, anchorX, anchorY, voidHex);

    lastRenderedKey = quantizedKey;
    return true;
  };

  const getBounds = (): EyeRegionBounds => ({
    x: currentBounds.x,
    y: currentBounds.y,
    width: currentBounds.width,
    height: currentBounds.height,
    irisCenterX: currentBounds.irisCenterX,
    irisCenterY: currentBounds.irisCenterY,
  });

  const dispose = (): void => {
    disposed = true;
    lastRenderedKey = null;
    canvas.width = 0;
    canvas.height = 0;
  };

  return {
    get canvas() {
      return canvas;
    },
    getBounds,
    resize,
    render,
    dispose,
  };
}
