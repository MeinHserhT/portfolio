/* == Footer Isometric 2.5D Living Street Engine ===========
   Hybrid pixel-art background + Canvas 2D living FX renderer depicting
   an orthographic 2.5D Saigon–KL street corridor in Dark (night) and
   Light (day) themes.

   Renders crisp nearest-neighbor 640x360 WebP pixel-art backdrops
   anchored to DOM-measured footer bounds, layered with:
   1. Breathing pixel-stepped warm streetlamp halos & window pulses (Dark)
   2. Deterministic drifting fireflies (Dark) / sunlit pixel leaves (Light)
   3. An integer-grid Signal Vermilion road cyclist riding along ROAD_PATH
   4. A DOM-measured WCAG AA (>= 4.5:1) vertical readability scrim over
      the contact ledger and colophon bar. */

export interface FooterPixelPalette {
  isDark: boolean;
  bg: string;
  bgRgb: readonly [number, number, number];
  scrimAlpha: number;
  lampGlowRgb: readonly [number, number, number];
  lampCoreRgb: readonly [number, number, number];
  windowGlowRgb: readonly [number, number, number];
  fireflyColors: readonly [string, string, string];
  leafColors: readonly [string, string, string];
  bikeFrame: string;
  bikeHighlight: string;
  bikeTire: string;
  bikeRim: string;
  bikeSpoke: string;
  riderHelmet: string;
  riderHelmetRim: string;
  riderSkin: string;
  riderJersey: string;
  riderJerseyRim: string;
  riderShorts: string;
  riderBackLeg: string;
  riderShoe: string;
  headlightBulb: string;
  headlightConeRgb: readonly [number, number, number];
  taillightBright: string;
  groundShadow: string;
}

export const DARK_FOOTER_PALETTE: FooterPixelPalette = {
  isDark: true,
  bg: '#0B0E11',
  bgRgb: [11, 14, 17],
  scrimAlpha: 0.8,
  lampGlowRgb: [242, 202, 122],
  lampCoreRgb: [255, 236, 184],
  windowGlowRgb: [244, 196, 108],
  fireflyColors: ['#F2CA7A', '#FFE3A3', '#FF8A65'],
  leafColors: ['#5F8A47', '#7DA654', '#C9953B'],
  bikeFrame: '#E84A27',
  bikeHighlight: '#FF7A59',
  bikeTire: '#0D1117',
  bikeRim: '#788B9E',
  bikeSpoke: '#4D5E70',
  riderHelmet: '#DCE3EB',
  riderHelmetRim: '#FFFFFF',
  riderSkin: '#C99B78',
  riderJersey: '#2E3B4B',
  riderJerseyRim: '#8FA2B8',
  riderShorts: '#161D26',
  riderBackLeg: '#8A6950',
  riderShoe: '#DCE3EB',
  headlightBulb: '#FFF4D2',
  headlightConeRgb: [245, 212, 138],
  taillightBright: '#FF7A59',
  groundShadow: 'rgba(7, 10, 14, 0.56)',
};

export const LIGHT_FOOTER_PALETTE: FooterPixelPalette = {
  isDark: false,
  bg: '#F7F8FA',
  bgRgb: [247, 248, 250],
  scrimAlpha: 0.89,
  lampGlowRgb: [242, 202, 122],
  lampCoreRgb: [255, 242, 214],
  windowGlowRgb: [245, 228, 195],
  fireflyColors: ['#F2CA7A', '#FFE3A3', '#FF8A65'],
  leafColors: ['#4E7A3C', '#749B4E', '#C48B32'],
  bikeFrame: '#C43414',
  bikeHighlight: '#E35736',
  bikeTire: '#1D252E',
  bikeRim: '#B5C0CB',
  bikeSpoke: '#6E7C8B',
  riderHelmet: '#25303B',
  riderHelmetRim: '#6A7B8C',
  riderSkin: '#C99672',
  riderJersey: '#384654',
  riderJerseyRim: '#E5EBF0',
  riderShorts: '#1F2832',
  riderBackLeg: '#946B50',
  riderShoe: '#F2F4F7',
  headlightBulb: '#FFF7E0',
  headlightConeRgb: [245, 212, 138],
  taillightBright: '#DE5435',
  groundShadow: 'rgba(22, 32, 44, 0.28)',
};

export interface FooterSceneMetrics {
  width: number;
  height: number;
  contactBottom: number;
  colophonTop: number;
}

export interface LampAnchor {
  readonly u: number;
  readonly v: number;
  readonly radius: number;
}

export interface WindowAnchor {
  readonly u: number;
  readonly v: number;
  readonly w: number;
  readonly h: number;
  readonly phase: number;
}

export interface RoadPath {
  readonly startU: number;
  readonly startV: number;
  readonly endU: number;
  readonly endV: number;
}

export interface FooterImagePlacement {
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  scale: number;
  imgW: number;
  imgH: number;
}

export interface CyclistPose {
  u: number;
  v: number;
  x: number;
  y: number;
  progress: number;
  pathT: number;
  frameIdx: number;
  facing: 1 | -1;
  slope: number;
}

export const FOOTER_SCENE_ASSETS = {
  dark: '/assets/pixel-scenes/footer-street-dark.webp',
  light: '/assets/pixel-scenes/footer-street-light.webp',
} as const;

export const FOOTER_IMAGE_WIDTH = 640;
export const FOOTER_IMAGE_HEIGHT = 360;

// Measured normalized artwork anchors matching footer-street-dark.webp & footer-street-light.webp (640x360)
export const LAMP_ANCHORS: readonly LampAnchor[] = [
  { u: 0.1492, v: 0.6375, radius: 0.048 },
  { u: 0.3829, v: 0.6367, radius: 0.048 },
  { u: 0.6529, v: 0.6367, radius: 0.048 },
  { u: 0.8805, v: 0.6374, radius: 0.048 },
];

export const LAMP_POOL_V = 0.787;

export const WINDOW_ANCHORS: readonly WindowAnchor[] = [
  { u: 0.436, v: 0.676, w: 0.052, h: 0.048, phase: 0.4 },
  { u: 0.502, v: 0.678, w: 0.05, h: 0.044, phase: 2.1 },
  { u: 0.746, v: 0.676, w: 0.04, h: 0.046, phase: 3.7 },
  { u: 0.752, v: 0.556, w: 0.018, h: 0.042, phase: 5.0 },
  { u: 0.818, v: 0.562, w: 0.04, h: 0.032, phase: 1.3 },
];

// Horizontal upper asphalt lane center (curb gutter v=0.817, upper lane v=0.862, dashed centerline v=0.901)
export const ROAD_PATH: RoadPath = {
  startU: 0,
  startV: 0.862,
  endU: 1,
  endV: 0.862,
};

// Calm evening ride loop pacing across the full street span
export const CYCLIST_LOOP_SECONDS = 24;
const CYCLIST_PATH_OVERSCAN = 0.08;
const CYCLIST_FPS = 10.5;

// Composed static frame placing the cyclist cleanly near the center of the street
// so the bike is framed on both desktop and mobile when paused or reduced-motion.
export const STATIC_SCENE_TIME = 11.2;

// == IMAGE ASSET CACHE ====================================
type AssetTheme = 'dark' | 'light';
type AssetStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface CachedSceneAsset {
  status: AssetStatus;
  image: HTMLImageElement | null;
}

const assetCache: Record<AssetTheme, CachedSceneAsset> = {
  dark: { status: 'idle', image: null },
  light: { status: 'idle', image: null },
};

const assetListeners = new Set<() => void>();

function notifyAssetListeners() {
  for (const listener of assetListeners) {
    listener();
  }
}

function loadThemeAsset(theme: AssetTheme) {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  const entry = assetCache[theme];
  if (entry.status === 'loading' || entry.status === 'loaded') return;

  entry.status = 'loading';
  const img = new Image();
  img.decoding = 'async';

  let settled = false;
  const markLoaded = () => {
    if (settled) return;
    settled = true;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      entry.image = img;
      entry.status = 'loaded';
      notifyAssetListeners();
    } else {
      entry.status = 'error';
    }
  };

  img.onload = markLoaded;

  img.onerror = () => {
    if (settled) return;
    settled = true;
    entry.image = null;
    entry.status = 'error';
  };

  img.src = FOOTER_SCENE_ASSETS[theme];

  if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    markLoaded();
  }
}

/**
 * Lazy-loads and caches both Dark and Light 640x360 WebP backdrops.
 * Invokes `onLoad` whenever either image finishes loading, and returns an
 * unsubscribe callback for clean React effect disposal.
 */
export function ensureFooterSceneAssets(onLoad?: () => void): () => void {
  if (onLoad) {
    assetListeners.add(onLoad);
  }

  loadThemeAsset('dark');
  loadThemeAsset('light');

  return () => {
    if (onLoad) {
      assetListeners.delete(onLoad);
    }
  };
}

function getLoadedSceneImage(isDark: boolean): HTMLImageElement | null {
  const entry = assetCache[isDark ? 'dark' : 'light'];
  if (
    entry.status === 'loaded' &&
    entry.image &&
    entry.image.complete &&
    entry.image.naturalWidth > 0 &&
    entry.image.naturalHeight > 0
  ) {
    return entry.image;
  }
  return null;
}

// == PURE MATH & GEOMETRY HELPERS =========================

export function getFooterPalette(isDark: boolean): FooterPixelPalette {
  return isDark ? DARK_FOOTER_PALETTE : LIGHT_FOOTER_PALETTE;
}

function posMod(value: number, mod: number): number {
  return ((value % mod) + mod) % mod;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function hash2(a: number, b: number): number {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function resolveSafeCorridor(metrics: FooterSceneMetrics): {
  safeContactBottom: number;
  safeColophonTop: number;
  corridorH: number;
} {
  const { height, contactBottom, colophonTop } = metrics;
  const safeContactBottom = clamp(
    contactBottom > 0 ? contactBottom : height * 0.58,
    height * 0.25,
    height * 0.78
  );
  const safeColophonTop = clamp(
    colophonTop > 0 ? colophonTop : height - 88,
    Math.min(height - 24, safeContactBottom + 24),
    Math.max(24, height - 24)
  );
  const corridorH = Math.max(24, safeColophonTop - safeContactBottom);
  return { safeContactBottom, safeColophonTop, corridorH };
}

/**
 * Computes a responsive aspect-ratio-preserving cover/anchor placement for the
 * 640x360 pixel-art backdrop so the street, shophouses, crosswalk, and cyclist
 * sit prominently inside the open scenic corridor between `contactBottom` and
 * `colophonTop` across wide desktop and narrow mobile viewports.
 */
export function computeFooterImagePlacement(
  metrics: FooterSceneMetrics,
  imgW: number = FOOTER_IMAGE_WIDTH,
  imgH: number = FOOTER_IMAGE_HEIGHT,
  roadPath: RoadPath = ROAD_PATH
): FooterImagePlacement {
  const safeImgW = imgW > 0 ? imgW : FOOTER_IMAGE_WIDTH;
  const safeImgH = imgH > 0 ? imgH : FOOTER_IMAGE_HEIGHT;
  const { width, height } = metrics;

  if (width <= 0 || height <= 0) {
    return {
      drawX: 0,
      drawY: 0,
      drawW: 0,
      drawH: 0,
      scale: 0,
      imgW: safeImgW,
      imgH: safeImgH,
    };
  }

  const { safeContactBottom, safeColophonTop, corridorH } = resolveSafeCorridor(metrics);
  const coverWidthScale = width / safeImgW;

  // On narrow/mobile screens, zoom comfortably around the center of the street so
  // buildings, crosswalk, and cyclist stay vivid rather than shrinking below native scale.
  let scale = coverWidthScale;
  if (coverWidthScale < 1.15) {
    const scenicScale = (height - safeContactBottom) / (safeImgH * 0.56);
    const mobileZoomScale = clamp(scenicScale, 1.05, 1.35);
    scale = Math.max(coverWidthScale, mobileZoomScale);
  }

  const drawW = safeImgW * scale;
  const drawH = safeImgH * scale;
  const drawX = (width - drawW) / 2;

  // Anchor the road midpoint cleanly into the lower portion of the open scenic corridor
  const roadAnchorV = (roadPath.startV + roadPath.endV) * 0.5;
  const targetRoadY = safeColophonTop - Math.min(22, corridorH * 0.16);
  let drawY = targetRoadY - roadAnchorV * drawH;

  if (drawH >= height) {
    const minDrawY = height - drawH;
    const maxDrawY = 0;
    if (minDrawY + roadAnchorV * drawH <= safeColophonTop - 10) {
      drawY = clamp(drawY, minDrawY, maxDrawY);
    } else {
      drawY = Math.min(maxDrawY, drawY);
    }
  } else {
    const minDrawY = Math.min(0, height - drawH);
    const maxDrawY = Math.max(minDrawY, height - drawH);
    drawY = clamp(drawY, minDrawY, maxDrawY);
  }

  return {
    drawX,
    drawY,
    drawW,
    drawH,
    scale,
    imgW: safeImgW,
    imgH: safeImgH,
  };
}

export function mapSceneUvToScreen(
  u: number,
  v: number,
  placement: FooterImagePlacement
): { x: number; y: number } {
  return {
    x: placement.drawX + u * placement.drawW,
    y: placement.drawY + v * placement.drawH,
  };
}

export function interpolateRoadPath(
  t: number,
  path: RoadPath = ROAD_PATH
): { u: number; v: number } {
  return {
    u: path.startU + (path.endU - path.startU) * t,
    v: path.startV + (path.endV - path.startV) * t,
  };
}

export function computeCyclistPose(
  time: number,
  placement: FooterImagePlacement,
  path: RoadPath = ROAD_PATH
): CyclistPose {
  const progress = posMod(time / CYCLIST_LOOP_SECONDS, 1);
  const pathT = -CYCLIST_PATH_OVERSCAN + progress * (1 + CYCLIST_PATH_OVERSCAN * 2);
  const { u, v } = interpolateRoadPath(pathT, path);
  const { x, y } = mapSceneUvToScreen(u, v, placement);
  const frameIdx = posMod(Math.floor(time * CYCLIST_FPS), CYCLIST_POSES.length);
  const facing: 1 | -1 = path.endU >= path.startU ? 1 : -1;

  const roadDx = (path.endU - path.startU) * placement.drawW;
  const roadDy = (path.endV - path.startV) * placement.drawH;
  const rawSlope = Math.abs(roadDx) > 1e-4 ? roadDy / roadDx : 0;
  const slope = clamp(rawSlope, -0.45, 0.45);

  return {
    u,
    v,
    x,
    y,
    progress,
    pathT,
    frameIdx,
    facing,
    slope,
  };
}

// == PIXEL-STEPPED CANVAS FX HELPERS ======================

function drawPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  step: number,
  fillStyle: string
) {
  if (rx <= 0 || ry <= 0 || step <= 0) return;
  ctx.fillStyle = fillStyle;
  const rows = Math.max(1, Math.round(ry / step));
  for (let row = -rows; row <= rows; row++) {
    const ny = row / (rows + 0.35);
    const span = Math.sqrt(Math.max(0, 1 - ny * ny));
    const halfW = Math.round((rx * span) / step) * step;
    if (halfW <= 0) continue;
    const x = Math.round((cx - halfW) / step) * step;
    const y = Math.round((cy + row * step) / step) * step;
    ctx.fillRect(x, y, halfW * 2, step);
  }
}

// == FX LAYER 1: STREETLAMP GLOW & WINDOW PULSE (DARK) ====

function drawDarkSidewalkAndWindowFx(
  ctx: CanvasRenderingContext2D,
  placement: FooterImagePlacement,
  palette: FooterPixelPalette,
  time: number
) {
  const step = Math.max(2, Math.round(placement.scale * 2));
  const [lr, lg, lb] = palette.lampGlowRgb;
  const [cr, cg, cb] = palette.lampCoreRgb;

  // Warm light pools projected onto the sidewalk base + pre-scrim bulb glints
  for (let i = 0; i < LAMP_ANCHORS.length; i++) {
    const lamp = LAMP_ANCHORS[i];
    const { x: cx, y: cy } = mapSceneUvToScreen(lamp.u, lamp.v, placement);
    const poolY = mapSceneUvToScreen(lamp.u, LAMP_POOL_V, placement).y;
    const baseR = Math.max(step * 4, lamp.radius * placement.drawW);
    const breath = 0.85 + 0.15 * Math.sin(time * (1.1 + (i % 3) * 0.24) + i * 1.9);

    drawPixelEllipse(
      ctx,
      cx,
      poolY,
      baseR * 1.15 * breath,
      baseR * 0.34 * breath,
      step,
      `rgba(${lr}, ${lg}, ${lb}, ${(0.075 * breath).toFixed(3)})`
    );
    drawPixelEllipse(
      ctx,
      cx,
      poolY,
      baseR * 0.62 * breath,
      baseR * 0.19 * breath,
      step,
      `rgba(${cr}, ${cg}, ${cb}, ${(0.085 * breath).toFixed(3)})`
    );

    // Keep the crisp pixel bulb glint pre-scrim so it naturally yields behind contact ledger text
    ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.48 * breath).toFixed(3)})`;
    const gx = Math.round((cx - step) / step) * step;
    const gy = Math.round((cy - step * 0.5) / step) * step;
    ctx.fillRect(gx, gy, step * 2, step);
  }

  // Gentle warm café & shophouse window breathing pulses
  if (WINDOW_ANCHORS.length > 0) {
    const [wr, wg, wb] = palette.windowGlowRgb;
    for (const win of WINDOW_ANCHORS) {
      const topLeft = mapSceneUvToScreen(win.u, win.v, placement);
      const ww = Math.max(step, Math.round(win.w * placement.drawW));
      const wh = Math.max(step, Math.round(win.h * placement.drawH));
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.85 + win.phase);
      const alpha = 0.05 + pulse * 0.12;
      ctx.fillStyle = `rgba(${wr}, ${wg}, ${wb}, ${alpha.toFixed(3)})`;
      ctx.fillRect(Math.round(topLeft.x), Math.round(topLeft.y), ww, wh);
    }
  }
}

export interface LampHaloAttenuation {
  intensity: number;
  radiusScale: number;
  allowPostScrimGlint: boolean;
}

/**
 * Attenuates post-scrim dark streetlamp halos whenever a lamp bulb sits behind
 * the contact ledger text zone (`cy < safeContactBottom`) so warm glow stays
 * visible without placing bright cream pixels behind foreground text.
 */
export function computeLampHaloAttenuation(
  cy: number,
  metrics: FooterSceneMetrics
): LampHaloAttenuation {
  const { safeContactBottom } = resolveSafeCorridor(metrics);
  const openFactor = clamp((cy - (safeContactBottom - 10)) / 24, 0, 1);
  return {
    intensity: 0.26 + 0.74 * openFactor,
    radiusScale: 0.78 + 0.22 * openFactor,
    allowPostScrimGlint: openFactor > 0.5,
  };
}

/**
 * Draws soft stepped warm amber lantern halos at each of the 4 streetlamp bulbs
 * after the dark readability scrim, attenuated inside the contact text zone so
 * all 4 lamps glow softly while preserving >= 4.5:1 WCAG AA text contrast.
 */
function drawDarkLampHalos(
  ctx: CanvasRenderingContext2D,
  placement: FooterImagePlacement,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette,
  time: number
) {
  const step = Math.max(2, Math.round(placement.scale * 2));
  const [lr, lg, lb] = palette.lampGlowRgb;
  const [cr, cg, cb] = palette.lampCoreRgb;

  for (let i = 0; i < LAMP_ANCHORS.length; i++) {
    const lamp = LAMP_ANCHORS[i];
    const { x: cx, y: cy } = mapSceneUvToScreen(lamp.u, lamp.v, placement);
    if (cx < -96 || cx > metrics.width + 96 || cy < -48 || cy > metrics.height + 48) {
      continue;
    }

    const { intensity, radiusScale, allowPostScrimGlint } = computeLampHaloAttenuation(cy, metrics);
    const baseR = Math.max(step * 4, lamp.radius * placement.drawW) * radiusScale;
    const breath = 0.86 + 0.14 * Math.sin(time * (1.1 + (i % 3) * 0.24) + i * 1.9);

    drawPixelEllipse(
      ctx,
      cx,
      cy,
      baseR * 1.18 * breath,
      baseR * 1.1 * breath,
      step,
      `rgba(${lr}, ${lg}, ${lb}, ${(0.065 * intensity * breath).toFixed(3)})`
    );
    drawPixelEllipse(
      ctx,
      cx,
      cy,
      baseR * 0.7 * breath,
      baseR * 0.66 * breath,
      step,
      `rgba(${lr}, ${lg}, ${lb}, ${(0.12 * intensity * breath).toFixed(3)})`
    );
    drawPixelEllipse(
      ctx,
      cx,
      cy,
      baseR * 0.34 * breath,
      baseR * 0.32 * breath,
      step,
      `rgba(${cr}, ${cg}, ${cb}, ${(0.22 * intensity * breath).toFixed(3)})`
    );

    if (allowPostScrimGlint) {
      ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.36 * intensity * breath).toFixed(3)})`;
      const gx = Math.round((cx - step) / step) * step;
      const gy = Math.round((cy - step * 0.5) / step) * step;
      ctx.fillRect(gx, gy, step * 2, step);
    }
  }
}

// == FX LAYER 2: DETERMINISTIC ATMOSPHERIC PARTICLES ======

const DARK_PARTICLE_COUNT = 22;
const LIGHT_PARTICLE_COUNT = 16;

function drawAtmosphericParticles(
  ctx: CanvasRenderingContext2D,
  placement: FooterImagePlacement,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette,
  time: number
) {
  const pxUnit = Math.max(2, Math.round(placement.scale * 1.5));

  if (palette.isDark) {
    // Warm glowing dust motes / evening fireflies drifting lazily around trees & lamps
    for (let i = 0; i < DARK_PARTICLE_COUNT; i++) {
      const seedU = hash2(i, 13);
      const seedV = 0.36 + hash2(i, 29) * 0.5;
      const phase = hash2(i, 47) * Math.PI * 2;
      const driftU = (hash2(i, 61) - 0.5) * 0.008;
      const riseSpeed = 0.004 + hash2(i, 73) * 0.005;
      const freqX = 0.45 + hash2(i, 89) * 0.55;
      const freqY = 0.55 + hash2(i, 101) * 0.5;
      const blinkFreq = 0.9 + hash2(i, 113) * 1.3;

      const u = posMod(seedU + time * driftU + Math.sin(time * freqX + phase) * 0.014, 1);
      const riseOffset = posMod(time * riseSpeed + hash2(i, 127), 0.14);
      const v = clamp(seedV - riseOffset + Math.cos(time * freqY + phase) * 0.01, 0.3, 0.92);

      const { x, y } = mapSceneUvToScreen(u, v, placement);
      if (x < -pxUnit * 2 || x > metrics.width + pxUnit * 2 || y < 0 || y > metrics.height) {
        continue;
      }

      const cycleFade = Math.min(1, riseOffset / 0.025, (0.14 - riseOffset) / 0.025);
      const glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * blinkFreq + phase), 2);
      const alpha = glow * cycleFade;
      if (alpha < 0.08) continue;

      const sx = Math.round(x / pxUnit) * pxUnit;
      const sy = Math.round(y / pxUnit) * pxUnit;
      const color = palette.fireflyColors[i % palette.fireflyColors.length];

      ctx.save();
      if (alpha > 0.55) {
        ctx.globalAlpha = alpha * 0.24;
        ctx.fillStyle = color;
        ctx.fillRect(sx - pxUnit, sy, pxUnit * 3, pxUnit);
        ctx.fillRect(sx, sy - pxUnit, pxUnit, pxUnit * 3);
      }
      ctx.globalAlpha = Math.min(0.9, alpha * 0.85);
      ctx.fillStyle = color;
      ctx.fillRect(sx, sy, pxUnit, pxUnit);
      ctx.restore();
    }
    return;
  }

  // Light mode: sunlit tropical pixel leaves drifting diagonally on a warm breeze
  for (let i = 0; i < LIGHT_PARTICLE_COUNT; i++) {
    const startU = hash2(i, 19);
    const startV = 0.26 + hash2(i, 37) * 0.24;
    const speed = 0.036 + hash2(i, 53) * 0.024;
    const seedPhase = hash2(i, 71);
    const cycle = posMod(time * speed + seedPhase, 1);

    const flutterX = Math.sin(time * (2.1 + hash2(i, 83)) + seedPhase * 12) * 0.013;
    const flutterY = Math.cos(time * (2.7 + hash2(i, 97)) + seedPhase * 9) * 0.005;
    const u = posMod(startU + cycle * 0.22 + flutterX, 1);
    const v = startV + cycle * 0.44 + flutterY;

    const { x, y } = mapSceneUvToScreen(u, v, placement);
    if (x < -pxUnit * 3 || x > metrics.width + pxUnit * 3 || y < 0 || y > metrics.height) {
      continue;
    }

    const fadeIn = Math.min(1, cycle / 0.12);
    const fadeOut = Math.min(1, (1 - cycle) / 0.16);
    const alpha = 0.78 * fadeIn * fadeOut;
    if (alpha < 0.08) continue;

    const sx = Math.round(x / pxUnit) * pxUnit;
    const sy = Math.round(y / pxUnit) * pxUnit;
    const horizontal = Math.sin(time * 3.8 + i * 1.7) >= 0;
    const color = palette.leafColors[i % palette.leafColors.length];

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    if (horizontal) {
      ctx.fillRect(sx, sy, pxUnit * 2, pxUnit);
    } else {
      ctx.fillRect(sx, sy, pxUnit, pxUnit * 2);
    }
    ctx.restore();
  }
}

// == FX LAYER 3: ISOMETRIC 6-FRAME PIXEL-ART CYCLIST ======

interface LegPose {
  frontKnee: readonly [number, number];
  frontFoot: readonly [number, number];
  backKnee: readonly [number, number];
  backFoot: readonly [number, number];
  bodyBob: number;
}

const CYCLIST_POSES: readonly LegPose[] = [
  { frontKnee: [11, 11], frontFoot: [13, 14], backKnee: [9, 12], backFoot: [9, 14], bodyBob: 0 },
  { frontKnee: [12, 12], frontFoot: [12, 16], backKnee: [10, 10], backFoot: [10, 12], bodyBob: 1 },
  { frontKnee: [11, 13], frontFoot: [10, 16], backKnee: [11, 10], backFoot: [12, 12], bodyBob: 0 },
  { frontKnee: [9, 12], frontFoot: [9, 14], backKnee: [11, 11], backFoot: [13, 14], bodyBob: 0 },
  { frontKnee: [10, 10], frontFoot: [10, 12], backKnee: [12, 12], backFoot: [12, 16], bodyBob: 1 },
  { frontKnee: [11, 10], frontFoot: [12, 12], backKnee: [11, 13], backFoot: [10, 16], bodyBob: 0 },
];

const SPRITE_W = 28;
const SPRITE_H = 26;
const SPRITE_ORIGIN_X = 2;
const SPRITE_ORIGIN_Y = 3;
const SPRITE_ANCHOR_X = 13; // Midpoint between rear wheel (+5) and front wheel (+18) -> 2 + 11.5
const SPRITE_ANCHOR_Y = 20; // Tire contact line -> SPRITE_ORIGIN_Y + 17

interface SpritePlotter {
  px: (x: number, y: number, color: string) => void;
  rect: (x: number, y: number, w: number, h: number, color: string) => void;
  line: (x0: number, y0: number, x1: number, y1: number, color: string) => void;
}

/**
 * Creates a crisp integer pixel plotter that optionally flips horizontally for
 * right-to-left lanes and applies orthographic 2.5D vertical shear along `slope`
 * so vertical elements stay upright while both tires lock onto angled lanes.
 */
function createIsometricSpritePlotter(
  ctx: CanvasRenderingContext2D,
  facing: 1 | -1,
  slope: number
): SpritePlotter {
  const plotPixel = (lx: number, ly: number, color: string) => {
    const rawX = SPRITE_ORIGIN_X + Math.round(lx);
    const rawY = SPRITE_ORIGIN_Y + Math.round(ly);
    const fx = facing === 1 ? rawX : Math.round(2 * SPRITE_ANCHOR_X - rawX);
    const shearY = Math.round((fx - SPRITE_ANCHOR_X) * slope);
    const fy = rawY + shearY;
    if (fx < 0 || fx >= SPRITE_W || fy < 0 || fy >= SPRITE_H) return;
    ctx.fillStyle = color;
    ctx.fillRect(fx, fy, 1, 1);
  };

  const plotRect = (lx: number, ly: number, w: number, h: number, color: string) => {
    const rw = Math.round(w);
    const rh = Math.round(h);
    if (rw <= 0 || rh <= 0) return;
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        plotPixel(lx + dx, ly + dy, color);
      }
    }
  };

  const plotLine = (x0: number, y0: number, x1: number, y1: number, color: string) => {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const sx = ix0 < ix1 ? 1 : -1;
    const dy = -Math.abs(iy1 - iy0);
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;

    while (true) {
      plotPixel(ix0, iy0, color);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  };

  return { px: plotPixel, rect: plotRect, line: plotLine };
}

function drawSpriteWheel(
  plot: SpritePlotter,
  cx: number,
  cy: number,
  spokePhase: number,
  palette: FooterPixelPalette
) {
  const ring: readonly (readonly [number, number])[] = [
    [-1, -3], [0, -3], [1, -3],
    [-2, -2], [2, -2],
    [-3, -1], [3, -1],
    [-3, 0], [3, 0],
    [-3, 1], [3, 1],
    [-2, 2], [2, 2],
    [-1, 3], [0, 3], [1, 3],
  ];
  for (const [dx, dy] of ring) {
    plot.px(cx + dx, cy + dy, palette.bikeTire);
  }

  plot.px(cx, cy - 2, palette.bikeRim);
  plot.px(cx, cy + 2, palette.bikeRim);
  plot.px(cx - 2, cy, palette.bikeRim);
  plot.px(cx + 2, cy, palette.bikeRim);

  if (spokePhase % 2 === 0) {
    plot.px(cx, cy - 1, palette.bikeSpoke);
    plot.px(cx, cy + 1, palette.bikeSpoke);
    plot.px(cx - 1, cy, palette.bikeSpoke);
    plot.px(cx + 1, cy, palette.bikeSpoke);
  } else {
    plot.px(cx - 1, cy - 1, palette.bikeSpoke);
    plot.px(cx + 1, cy - 1, palette.bikeSpoke);
    plot.px(cx - 1, cy + 1, palette.bikeSpoke);
    plot.px(cx + 1, cy + 1, palette.bikeSpoke);
  }
  plot.px(cx, cy, palette.bikeRim);
}

function renderCyclistSpriteToBuffer(
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  palette: FooterPixelPalette,
  pose: CyclistPose,
  time: number
) {
  if (bufferCanvas.width !== SPRITE_W || bufferCanvas.height !== SPRITE_H) {
    bufferCanvas.width = SPRITE_W;
    bufferCanvas.height = SPRITE_H;
  }
  bufferCtx.clearRect(0, 0, SPRITE_W, SPRITE_H);

  const leg = CYCLIST_POSES[pose.frameIdx];
  const bob = leg.bodyBob;
  const plot = createIsometricSpritePlotter(bufferCtx, pose.facing, pose.slope);

  // Wheels (rear at +5,+14; front at +18,+14 -> bottom edge at y = 17)
  drawSpriteWheel(plot, 5, 14, pose.frameIdx, palette);
  drawSpriteWheel(plot, 18, 14, pose.frameIdx + 1, palette);

  // Back leg (behind the Signal Vermilion frame)
  const hipX = 9;
  const hipY = 8 + bob;
  plot.line(hipX, hipY, leg.backKnee[0], leg.backKnee[1], palette.riderShorts);
  plot.line(leg.backKnee[0], leg.backKnee[1], leg.backFoot[0], leg.backFoot[1], palette.riderBackLeg);

  // Signal Vermilion road bike diamond frame
  plot.line(5, 14, 11, 14, palette.bikeFrame); // chainstay
  plot.line(5, 14, 9, 9, palette.bikeFrame); // seatstay
  plot.line(11, 14, 9, 9, palette.bikeFrame); // seat tube
  plot.line(11, 14, 16, 9, palette.bikeFrame); // down tube
  plot.line(9, 9, 16, 9, palette.bikeHighlight); // top tube highlight
  plot.line(16, 9, 18, 14, palette.bikeFrame); // front fork

  // Saddle, stem, and drop handlebars
  plot.rect(7, 8, 3, 1, palette.bikeTire);
  plot.px(16, 8, palette.bikeRim);
  plot.rect(16, 8, 3, 1, palette.bikeTire);
  plot.px(18, 9, palette.bikeTire);
  plot.px(17, 10, palette.bikeTire);

  // Dark-mode blinking rear taillight + warm front headlight emitter
  if (palette.isDark) {
    if (Math.sin(time * 4.5) > -0.2) {
      plot.px(7, 9, palette.taillightBright);
    }
    plot.px(18, 9, palette.headlightBulb);
  }

  // Aerodynamic rider torso & arms
  plot.rect(8, 7 + bob, 4, 2, palette.riderShorts);
  plot.line(9, 6 + bob, 14, 4 + bob, palette.riderJersey);
  plot.line(9, 7 + bob, 14, 5 + bob, palette.riderJersey);
  plot.line(10, 5 + bob, 14, 3 + bob, palette.riderJerseyRim);
  plot.line(13, 5 + bob, 16, 8, palette.riderJersey);
  plot.px(16, 8, palette.riderSkin);

  // Head & helmet
  plot.px(15, 4 + bob, palette.riderSkin);
  plot.px(16, 4 + bob, palette.riderSkin);
  plot.rect(14, 2 + bob, 4, 2, palette.riderHelmet);
  plot.rect(15, 1 + bob, 3, 1, palette.riderHelmetRim);

  // Front leg & cycling shoe (in front of frame)
  plot.line(hipX, hipY, leg.frontKnee[0], leg.frontKnee[1], palette.riderShorts);
  plot.line(
    leg.frontKnee[0],
    leg.frontKnee[1],
    leg.frontFoot[0],
    leg.frontFoot[1],
    palette.riderSkin
  );
  plot.rect(leg.frontFoot[0], leg.frontFoot[1], 2, 1, palette.riderShoe);
}

function drawCyclistGroundShadow(
  ctx: CanvasRenderingContext2D,
  pose: CyclistPose,
  pxSize: number,
  palette: FooterPixelPalette
) {
  ctx.fillStyle = palette.groundShadow;
  const span = 10;
  // Soft isometric pixel-stepped ground contact shadow following the asphalt lane slope
  for (let col = -span; col <= span; col++) {
    const sx = Math.round(pose.x + col * pxSize);
    const sy = Math.round(pose.y + col * pose.slope * pxSize);
    const thickness = Math.abs(col) < span - 2 ? pxSize * 2 : pxSize;
    ctx.fillRect(sx, sy - Math.round(pxSize * 0.5), pxSize, thickness);
  }

  // Light mode adds a crisp directional cast shadow trailing slightly behind/below the tires
  if (!palette.isDark) {
    ctx.fillStyle = 'rgba(22, 32, 44, 0.14)';
    for (let col = -span + 1; col <= span - 1; col++) {
      const sx = Math.round(pose.x + (col - pose.facing * 1.5) * pxSize);
      const sy = Math.round(pose.y + col * pose.slope * pxSize + pxSize * 1.5);
      ctx.fillRect(sx, sy, pxSize, pxSize);
    }
  }
}

function drawCyclistHeadlightCone(
  ctx: CanvasRenderingContext2D,
  pose: CyclistPose,
  pxSize: number,
  palette: FooterPixelPalette
) {
  const [hr, hg, hb] = palette.headlightConeRgb;
  // Emitter aligns with front handlebar lamp (+7 horizontal, -8 vertical from sprite anchor)
  const originX = pose.x + pose.facing * 7 * pxSize;
  const originY = pose.y + (pose.facing * 7 * pose.slope - 8) * pxSize;
  const steps = 14;
  const sliceW = Math.ceil(1.6 * pxSize);

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const dx = pose.facing * i * 1.5 * pxSize;
    const centerY = originY + dx * pose.slope + t * 7.2 * pxSize;
    const halfSpread = Math.max(pxSize, Math.round((0.6 + t * 3.8) * pxSize));
    const rectX =
      pose.facing === 1 ? Math.round(originX + dx) : Math.round(originX + dx - sliceW);
    const rectY = Math.round(centerY - halfSpread * 0.55);
    const alpha = (1 - t * 0.85) * 0.22;

    ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${alpha.toFixed(3)})`;
    ctx.fillRect(rectX, rectY, sliceW, halfSpread);
  }
}

function drawIsometricCyclist(
  displayCtx: CanvasRenderingContext2D,
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  placement: FooterImagePlacement,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette,
  time: number
) {
  const pose = computeCyclistPose(time, placement, ROAD_PATH);
  const pxSize = Math.max(2, Math.round(placement.scale * 1.45));
  const destW = SPRITE_W * pxSize;
  const destH = SPRITE_H * pxSize;
  const destX = Math.round(pose.x - SPRITE_ANCHOR_X * pxSize);
  const destY = Math.round(pose.y - SPRITE_ANCHOR_Y * pxSize);

  // Skip drawing if completely off-screen horizontally
  if (destX + destW + pxSize * 24 < 0 || destX - pxSize * 24 > metrics.width) {
    return;
  }

  drawCyclistGroundShadow(displayCtx, pose, pxSize, palette);
  if (palette.isDark) {
    drawCyclistHeadlightCone(displayCtx, pose, pxSize, palette);
  }

  renderCyclistSpriteToBuffer(bufferCanvas, bufferCtx, palette, pose, time);

  displayCtx.imageSmoothingEnabled = false;
  displayCtx.drawImage(bufferCanvas, 0, 0, SPRITE_W, SPRITE_H, destX, destY, destW, destH);
}

// == EDGE FEATHERING & WCAG AA READABILITY SCRIM ==========

function paintImageEdgeFeathers(
  ctx: CanvasRenderingContext2D,
  placement: FooterImagePlacement,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette
) {
  const [r, g, b] = palette.bgRgb;
  const rgba = (a: number) => `rgba(${r}, ${g}, ${b}, ${a})`;

  // Smoothly melt top edge into --bg if the image starts below y = 0 (mobile/tablet)
  if (placement.drawY > 0) {
    const featherH = Math.min(28, placement.drawH * 0.14);
    const y0 = Math.floor(placement.drawY);
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + featherH);
    grad.addColorStop(0, rgba(1));
    grad.addColorStop(1, rgba(0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, metrics.width, Math.ceil(featherH));
  }

  // Smoothly melt bottom edge into --bg if the image ends above metrics.height (under colophon)
  const imageBottom = placement.drawY + placement.drawH;
  if (imageBottom < metrics.height) {
    const featherH = Math.min(32, placement.drawH * 0.14);
    const y1 = Math.ceil(imageBottom);
    const y0 = Math.max(0, y1 - featherH);
    const grad = ctx.createLinearGradient(0, y0, 0, y1);
    grad.addColorStop(0, rgba(0));
    grad.addColorStop(1, rgba(1));
    ctx.fillStyle = grad;
    ctx.fillRect(0, Math.floor(y0), metrics.width, Math.ceil(y1 - y0));
  }
}

export interface ReadabilityScrimBands {
  topFadeStart: number;
  topFadeEnd: number;
  colophonFadeStart: number;
  colophonFadeEnd: number;
}

export function computeReadabilityScrimBands(metrics: FooterSceneMetrics): ReadabilityScrimBands {
  const { height } = metrics;
  const { safeContactBottom, safeColophonTop, corridorH } = resolveSafeCorridor(metrics);

  // Start softening right below the lowest contact row glyphs (above bottom divider),
  // easing smoothly across ~55-72px so no harsh horizontal fog stripe cuts through trees/awnings.
  const topFadeStart = Math.max(0, safeContactBottom - 8);
  const topFadeSpan = Math.min(64, Math.max(24, corridorH * 0.42));
  const topFadeEnd = Math.max(
    topFadeStart + 16,
    Math.min(safeColophonTop - 36, safeContactBottom + topFadeSpan)
  );

  // Start colophon fade just below the cyclist lane and reach full textVeil at colophonTop + 22
  // (where pt-6 top padding ends and colophon text begins), avoiding any hard line across the road.
  const colophonFadeStart = Math.max(topFadeEnd + 12, safeColophonTop - 10);
  const colophonFadeEnd = Math.min(
    height,
    Math.max(colophonFadeStart + 18, safeColophonTop + 22)
  );

  return {
    topFadeStart,
    topFadeEnd,
    colophonFadeStart,
    colophonFadeEnd,
  };
}

export function paintReadabilityScrim(
  ctx: CanvasRenderingContext2D,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette
) {
  const { width, height } = metrics;
  if (width <= 0 || height <= 0) return;

  const [r, g, b] = palette.bgRgb;
  const rgba = (a: number) => `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  const textVeil = palette.scrimAlpha;
  const { topFadeStart, topFadeEnd, colophonFadeStart, colophonFadeEnd } =
    computeReadabilityScrimBands(metrics);

  // 1) Top & Contact Ledger veil: smooth C1 cosine-eased transition into open scenic corridor
  const topGrad = ctx.createLinearGradient(0, 0, 0, topFadeEnd);
  topGrad.addColorStop(0, rgba(1));
  const ledgerMidY = Math.min(topFadeStart * 0.45, topFadeEnd * 0.42);
  if (ledgerMidY > 1 && ledgerMidY < topFadeStart - 1) {
    topGrad.addColorStop(clamp(ledgerMidY / topFadeEnd, 0, 1), rgba(0.96));
  }
  topGrad.addColorStop(clamp(topFadeStart / topFadeEnd, 0, 1), rgba(textVeil));

  const topFeatherSteps = 5;
  for (let k = 1; k <= topFeatherSteps; k++) {
    const t = k / topFeatherSteps;
    const ease = 0.5 * (1 + Math.cos(Math.PI * t));
    const y = topFadeStart + (topFadeEnd - topFadeStart) * t;
    topGrad.addColorStop(clamp(y / topFadeEnd, 0, 1), rgba(textVeil * ease));
  }

  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, Math.ceil(topFadeEnd));

  // 2) Colophon bar veil: smooth cosine ease over ~32px reaching WCAG AA veil where text begins
  const colophonSpan = Math.max(1, height - colophonFadeStart);
  const colophonGrad = ctx.createLinearGradient(0, colophonFadeStart, 0, height);
  const colophonSteps = 5;
  for (let k = 0; k <= colophonSteps; k++) {
    const t = k / colophonSteps;
    const ease = 0.5 * (1 - Math.cos(Math.PI * t));
    const y = colophonFadeStart + (colophonFadeEnd - colophonFadeStart) * t;
    colophonGrad.addColorStop(clamp((y - colophonFadeStart) / colophonSpan, 0, 1), rgba(textVeil * ease));
  }
  if (colophonFadeEnd < height - 1) {
    colophonGrad.addColorStop(1, rgba(Math.min(0.97, textVeil + 0.08)));
  }

  ctx.fillStyle = colophonGrad;
  ctx.fillRect(0, Math.floor(colophonFadeStart), width, Math.ceil(height - colophonFadeStart));
}

// == PUBLIC RENDER ENTRYPOINT =============================

export function renderFooterPixelScene(
  displayCtx: CanvasRenderingContext2D,
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  metrics: FooterSceneMetrics,
  isDark: boolean,
  time: number
) {
  const { width, height } = metrics;
  if (width <= 0 || height <= 0) return;

  const palette = getFooterPalette(isDark);

  // Graceful --bg base fill (prevents broken frames while WebP loads or if load fails)
  displayCtx.fillStyle = palette.bg;
  displayCtx.fillRect(0, 0, width, height);

  const sceneImage = getLoadedSceneImage(isDark);
  let placement: FooterImagePlacement | null = null;
  if (sceneImage) {
    placement = computeFooterImagePlacement(
      metrics,
      sceneImage.naturalWidth,
      sceneImage.naturalHeight
    );

    displayCtx.imageSmoothingEnabled = false;
    displayCtx.drawImage(
      sceneImage,
      Math.round(placement.drawX),
      Math.round(placement.drawY),
      Math.round(placement.drawW),
      Math.round(placement.drawH)
    );

    paintImageEdgeFeathers(displayCtx, placement, metrics, palette);

    if (palette.isDark) {
      drawDarkSidewalkAndWindowFx(displayCtx, placement, palette, time);
    }

    drawAtmosphericParticles(displayCtx, placement, metrics, palette, time);
    drawIsometricCyclist(displayCtx, bufferCanvas, bufferCtx, placement, metrics, palette, time);
  }

  // Composite DOM-aligned readability scrim over contact ledger and colophon only
  paintReadabilityScrim(displayCtx, metrics, palette);

  // Composite warm lantern bulb halos after the dark veil so all 4 streetlamps visibly glow
  if (sceneImage && placement && palette.isDark) {
    drawDarkLampHalos(displayCtx, placement, metrics, palette, time);
  }
}
