/* == Footer 3-Layer Seamless Parallax & Saigon Traffic Engine ==
   Hybrid pixel-art parallax + Canvas 2D living traffic renderer depicting
   a brisk Saigon–Kuala Lumpur evening/morning ride in Dark and Light themes.

   Layers (back to front):
   1. Sky gradient, pixel stars/moon (Dark) or drifting clouds (0.055x, Light),
      and seamless horizontally tiled distant HCMC–KL skyline (0.125x:
      Bitexco, Landmark 81, Petronas Twin Towers).
   2. Seamless horizontally tiled Saigon colonial street, trees, lamps, and
      patterned grey sidewalk locked to road speed (1.0x), with lockstep
      pulsing streetlamp pools & café window twinkles (Dark).
   3. Crisp integer-pixel 2-lane asphalt road (1.0x) with curb shadow,
      scrolling dashed yellow centerline, and periodic angled zebra crosswalks.
   4. Y-sorted vehicles: Signal Vermilion Hero Sport/Naked Motorbike with
      smart 2-lane AI weaving, turn signals, lean shift, headlight beam cone,
      and wind streaks overtaking random Saigon scooters, taxis/sedans, and
      iconic 51B green city buses.
   5. Ambient fireflies (Dark) / sunlit leaves (Light) drifting with the breeze.
   6. DOM-measured WCAG AA (>= 4.5:1) cosine readability scrim over contact
      ledger and colophon bar + attenuated post-scrim streetlamp halos (Dark). */

export interface FooterPixelPalette {
  isDark: boolean;
  bg: string;
  bgRgb: readonly [number, number, number];
  scrimAlpha: number;
  skylineScrimAlpha: number;
  skyStops: readonly [string, string, string, string];
  starDim: string;
  starBright: string;
  celestialMain: string;
  celestialGlow: string;
  celestialShadow: string;
  cloudTop: string;
  cloudMid: string;
  cloudBottom: string;
  fallbackSkyline: string;
  fallbackStreet: string;
  lampGlowRgb: readonly [number, number, number];
  lampCoreRgb: readonly [number, number, number];
  windowGlowRgb: readonly [number, number, number];
  curbTop: string;
  curbShadow: string;
  roadBase: string;
  roadTrack: string;
  roadGrain: string;
  roadEdge: string;
  centerLine: string;
  crosswalk: string;
  fireflyColors: readonly [string, string, string];
  leafColors: readonly [string, string, string];
  windStreakRgb: readonly [number, number, number];
  motoPrimary: string;
  motoHighlight: string;
  motoShade: string;
  motoMetal: string;
  motoMetalLight: string;
  tire: string;
  rim: string;
  spoke: string;
  riderHelmet: string;
  riderHelmetRim: string;
  riderVisor: string;
  riderVisorGlint: string;
  riderJacket: string;
  riderJacketRim: string;
  riderPants: string;
  riderSkin: string;
  headlightBulb: string;
  headlightConeRgb: readonly [number, number, number];
  taillightBright: string;
  taillightGlowRgb: readonly [number, number, number];
  turnSignal: string;
  groundShadow: string;
  busGreen: string;
  busGreenDark: string;
  busCream: string;
  busRoof: string;
  busWindowLit: string;
  busWindowWarm: string;
  busWindowGlass: string;
  busWindowGlint: string;
  busRouteLed: string;
  taxiGreen: string;
  taxiGreenDark: string;
  taxiRoofSign: string;
  glassDark: string;
  glassGlint: string;
}

export const DARK_FOOTER_PALETTE: FooterPixelPalette = {
  isDark: true,
  bg: '#0B0E11',
  bgRgb: [11, 14, 17],
  scrimAlpha: 0.8,
  skylineScrimAlpha: 0.5,
  skyStops: ['#0B0E11', '#0F151F', '#152030', '#1C293B'],
  starDim: '#5A6A7C',
  starBright: '#C7D3E0',
  celestialMain: '#EAE2CC',
  celestialGlow: '#243448',
  celestialShadow: '#111824',
  cloudTop: '#213044',
  cloudMid: '#1A2637',
  cloudBottom: '#141E2C',
  fallbackSkyline: '#1A2634',
  fallbackStreet: '#1E2836',
  lampGlowRgb: [242, 202, 122],
  lampCoreRgb: [255, 236, 184],
  windowGlowRgb: [244, 196, 108],
  curbTop: '#3E4A59',
  curbShadow: '#11161E',
  roadBase: '#1B212A',
  roadTrack: '#212934',
  roadGrain: '#252D38',
  roadEdge: '#2E3846',
  centerLine: '#CFA044',
  crosswalk: '#98A4B3',
  fireflyColors: ['#F2CA7A', '#FFE3A3', '#FF8A65'],
  leafColors: ['#5F8A47', '#7DA654', '#C9953B'],
  windStreakRgb: [198, 214, 232],
  motoPrimary: '#E84A27',
  motoHighlight: '#FF7A59',
  motoShade: '#A93218',
  motoMetal: '#394554',
  motoMetalLight: '#8596AA',
  tire: '#0C1016',
  rim: '#7C8EA3',
  spoke: '#4A5B6E',
  riderHelmet: '#E2E8F0',
  riderHelmetRim: '#FFFFFF',
  riderVisor: '#141C26',
  riderVisorGlint: '#7DB2D9',
  riderJacket: '#2A3646',
  riderJacketRim: '#788DA6',
  riderPants: '#171E28',
  riderSkin: '#C99B78',
  headlightBulb: '#FFF6DB',
  headlightConeRgb: [248, 224, 166],
  taillightBright: '#FF4A3D',
  taillightGlowRgb: [255, 74, 61],
  turnSignal: '#FFB833',
  groundShadow: 'rgba(6, 9, 13, 0.58)',
  busGreen: '#2D7B57',
  busGreenDark: '#1E573D',
  busCream: '#CFD8CD',
  busRoof: '#A8B5A8',
  busWindowLit: '#F3C873',
  busWindowWarm: '#D99E46',
  busWindowGlass: '#26384A',
  busWindowGlint: '#5C7B96',
  busRouteLed: '#FFB84D',
  taxiGreen: '#287D56',
  taxiGreenDark: '#1B593D',
  taxiRoofSign: '#FFD166',
  glassDark: '#1D2B3A',
  glassGlint: '#5B7894',
};

export const LIGHT_FOOTER_PALETTE: FooterPixelPalette = {
  isDark: false,
  bg: '#F7F8FA',
  bgRgb: [247, 248, 250],
  scrimAlpha: 0.89,
  skylineScrimAlpha: 0.56,
  skyStops: ['#F7F8FA', '#F4EFE8', '#EFE2D1', '#E8D2B8'],
  starDim: '#F7F8FA',
  starBright: '#F7F8FA',
  celestialMain: '#FFF8EB',
  celestialGlow: '#F3DCBE',
  celestialShadow: '#EFE2D1',
  cloudTop: '#FFFFFF',
  cloudMid: '#EEF1F4',
  cloudBottom: '#E2D2BF',
  fallbackSkyline: '#BAC7D5',
  fallbackStreet: '#8895A3',
  lampGlowRgb: [242, 202, 122],
  lampCoreRgb: [255, 242, 214],
  windowGlowRgb: [245, 228, 195],
  curbTop: '#A8B2BC',
  curbShadow: '#46505C',
  roadBase: '#586370',
  roadTrack: '#606C7A',
  roadGrain: '#6A7684',
  roadEdge: '#7A8796',
  centerLine: '#E8B84B',
  crosswalk: '#E5E9EE',
  fireflyColors: ['#F2CA7A', '#FFE3A3', '#FF8A65'],
  leafColors: ['#4E7A3C', '#749B4E', '#C48B32'],
  windStreakRgb: [248, 251, 255],
  motoPrimary: '#C43414',
  motoHighlight: '#FF7A59',
  motoShade: '#8E230C',
  motoMetal: '#485666',
  motoMetalLight: '#AAB6C2',
  tire: '#1C242D',
  rim: '#B7C2CD',
  spoke: '#6E7C8B',
  riderHelmet: '#242F3B',
  riderHelmetRim: '#6C7D8E',
  riderVisor: '#121922',
  riderVisorGlint: '#9AC4E0',
  riderJacket: '#364554',
  riderJacketRim: '#DCE4EC',
  riderPants: '#1E2731',
  riderSkin: '#C99672',
  headlightBulb: '#FFF9E6',
  headlightConeRgb: [255, 240, 196],
  taillightBright: '#DF3C2B',
  taillightGlowRgb: [223, 60, 43],
  turnSignal: '#F29D1D',
  groundShadow: 'rgba(20, 29, 40, 0.3)',
  busGreen: '#2A855A',
  busGreenDark: '#1E6142',
  busCream: '#EEF2EA',
  busRoof: '#D7DFD4',
  busWindowLit: '#4B6378',
  busWindowWarm: '#3C5164',
  busWindowGlass: '#3B5166',
  busWindowGlint: '#8BB0CE',
  busRouteLed: '#F0A22E',
  taxiGreen: '#248256',
  taxiGreenDark: '#185E3D',
  taxiRoofSign: '#F2B830',
  glassDark: '#334659',
  glassGlint: '#8CB0CE',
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

export interface FooterParallaxLayout {
  pixelSize: number;
  width: number;
  height: number;
  safeContactBottom: number;
  safeColophonTop: number;
  corridorH: number;
  streetScale: number;
  streetTileW: number;
  streetTileH: number;
  streetDrawY: number;
  skylineScale: number;
  skylineTileW: number;
  skylineTileH: number;
  skylineDrawY: number;
  roadTopY: number;
  roadActiveH: number;
  centerlineY: number;
  laneYs: readonly [number, number];
  heroBaseX: number;
}

export const FOOTER_SCENE_ASSETS = {
  skylineDark: '/assets/pixel-scenes/footer-skyline-dark.webp',
  skylineLight: '/assets/pixel-scenes/footer-skyline-light.webp',
  midstreetDark: '/assets/pixel-scenes/footer-midstreet-dark.webp',
  midstreetLight: '/assets/pixel-scenes/footer-midstreet-light.webp',
} as const;

export const FOOTER_TILE_WIDTH = 640;
export const FOOTER_TILE_HEIGHT = 180;

// Energetic Saigon cruising pace (CSS px/s for street & 2-lane asphalt road on desktop)
export const ROAD_SPEED_CSS_PX_PER_SEC = 164;
export const MOBILE_ROAD_SPEED_SCALE = 0.8;
export const CLOUD_PARALLAX_FACTOR = 0.055;
export const SKYLINE_PARALLAX_FACTOR = 0.125;
export const MIDSTREET_PARALLAX_FACTOR = 1.0;
export const ROAD_PARALLAX_FACTOR = 1.0;
export const REDUCED_MOTION_TIME_SCALE = 0.3;

// Composed static timestamp for first-frame / paused display
export const STATIC_SCENE_TIME = 18.4;

// Exact measured normalized coordinates on 640x180 seamless tiles:
// footer-skyline-*.webp (art-skyline) & footer-midstreet-*.webp (art-midstreet)
export const SKYLINE_TOP_V = 0.0333;
export const SKYLINE_HORIZON_V = 0.8111;
export const SKYLINE_BASELINE_V = 0.9111;

export const CURB_V = 0.9944;
export const LAMP_POOL_V = 0.9333;
export const CROSSWALK_TILE_U = 0.435;

export const LAMP_ANCHORS: readonly LampAnchor[] = [
  { u: 0.1492, v: 0.6528, radius: 0.048 },
  { u: 0.382, v: 0.6528, radius: 0.048 },
  { u: 0.6529, v: 0.6511, radius: 0.048 },
  { u: 0.8805, v: 0.6528, radius: 0.048 },
];

export const WINDOW_ANCHORS: readonly WindowAnchor[] = [
  { u: 0.4313, v: 0.7222, w: 0.05, h: 0.1056, phase: 0.4 },
  { u: 0.5, v: 0.7222, w: 0.05, h: 0.1056, phase: 1.9 },
  { u: 0.7438, v: 0.7222, w: 0.0406, h: 0.1056, phase: 3.3 },
  { u: 0.75, v: 0.4889, w: 0.0156, h: 0.0833, phase: 4.6 },
  { u: 0.9406, v: 0.7222, w: 0.0438, h: 0.1056, phase: 5.8 },
];

const MOBILE_BREAKPOINT = 640;
const CLOUD_LOOP_VPX = 360;

// == IMAGE ASSET CACHE ====================================
type AssetKey = keyof typeof FOOTER_SCENE_ASSETS;
type AssetStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface CachedSceneAsset {
  status: AssetStatus;
  image: HTMLImageElement | null;
}

const assetCache: Record<AssetKey, CachedSceneAsset> = {
  skylineDark: { status: 'idle', image: null },
  skylineLight: { status: 'idle', image: null },
  midstreetDark: { status: 'idle', image: null },
  midstreetLight: { status: 'idle', image: null },
};

const assetListeners = new Set<() => void>();

function notifyAssetListeners() {
  for (const listener of assetListeners) {
    listener();
  }
}

function loadSceneAsset(key: AssetKey) {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  const entry = assetCache[key];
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

  img.src = FOOTER_SCENE_ASSETS[key];

  if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    markLoaded();
  }
}

/**
 * Lazy-loads and caches all 4 seamless 640x180 WebP parallax layers
 * (skyline dark/light + midstreet dark/light). SSR-safe and returns an
 * unsubscribe callback for clean React effect disposal.
 */
export function ensureFooterSceneAssets(onLoad?: () => void): () => void {
  if (onLoad) {
    assetListeners.add(onLoad);
  }

  loadSceneAsset('skylineDark');
  loadSceneAsset('skylineLight');
  loadSceneAsset('midstreetDark');
  loadSceneAsset('midstreetLight');

  return () => {
    if (onLoad) {
      assetListeners.delete(onLoad);
    }
  };
}

function getLoadedAsset(key: AssetKey): HTMLImageElement | null {
  const entry = assetCache[key];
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

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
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
 * Computes seamless horizontal wrap offset in [0, tileSpanPx) for a given
 * world scroll distance and layer parallax factor.
 */
export function computeParallaxOffset(
  worldScrollPx: number,
  parallaxFactor: number,
  tileSpanPx: number
): number {
  if (tileSpanPx <= 0 || !Number.isFinite(worldScrollPx)) return 0;
  return posMod(worldScrollPx * parallaxFactor, tileSpanPx);
}

/**
 * Returns the responsive speed multiplier (0.8x on narrow mobile viewports so
 * perceived bike-lengths/sec stay balanced across desktop and mobile screens).
 */
export function getRoadSpeedScale(viewportWidth: number): number {
  return viewportWidth > 0 && viewportWidth < MOBILE_BREAKPOINT ? MOBILE_ROAD_SPEED_SCALE : 1;
}

/**
 * Returns the effective forward road speed in CSS px/s for the current viewport.
 */
export function getRoadSpeedPxPerSec(viewportWidth: number): number {
  return ROAD_SPEED_CSS_PX_PER_SEC * getRoadSpeedScale(viewportWidth);
}

/**
 * Computes responsive integer-aligned vertical bands for the 3 parallax layers
 * (distant skyline, Saigon midstreet + sidewalk, and 2-lane asphalt road) so
 * the road, vehicles, lamps, and iconic skyline sit cleanly inside the footer
 * across ultrawide desktop, tablet, and narrow mobile screens.
 */
export function computeFooterParallaxLayout(
  metrics: FooterSceneMetrics
): FooterParallaxLayout {
  const { width, height } = metrics;
  if (width <= 0 || height <= 0) {
    return {
      pixelSize: 2,
      width: 0,
      height: 0,
      safeContactBottom: 0,
      safeColophonTop: 0,
      corridorH: 0,
      streetScale: 1,
      streetTileW: FOOTER_TILE_WIDTH,
      streetTileH: FOOTER_TILE_HEIGHT,
      streetDrawY: 0,
      skylineScale: 1,
      skylineTileW: FOOTER_TILE_WIDTH,
      skylineTileH: FOOTER_TILE_HEIGHT,
      skylineDrawY: 0,
      roadTopY: 0,
      roadActiveH: 0,
      centerlineY: 0,
      laneYs: [0, 0],
      heroBaseX: 0,
    };
  }

  const isMobile = width < MOBILE_BREAKPOINT;
  const pixelSize = isMobile ? 2 : 3;
  const { safeContactBottom, safeColophonTop, corridorH } = resolveSafeCorridor(metrics);

  // Generous 2-lane asphalt band right above the colophon border
  const desiredRoadH = 22 * pixelSize; // 66px desktop, 44px mobile
  const maxRoadH = Math.max(18 * pixelSize, Math.floor((corridorH * 0.52) / pixelSize) * pixelSize);
  const roadActiveH = Math.min(desiredRoadH, maxRoadH);
  const roadBottomVisibleY = safeColophonTop - pixelSize * 2;
  const roadTopY = Math.round((roadBottomVisibleY - roadActiveH) / pixelSize) * pixelSize;

  const lane0Y = Math.round((roadTopY + roadActiveH * 0.35) / pixelSize) * pixelSize;
  const centerlineY = Math.round((roadTopY + roadActiveH * 0.56) / pixelSize) * pixelSize;
  const lane1Y = Math.round((roadTopY + roadActiveH * 0.83) / pixelSize) * pixelSize;

  // Seamless Saigon colonial street tile (native 640x180 = 2x virtual pixels) anchored cleanly at roadTopY via CURB_V
  const streetScale = 1.0;
  const streetTileW = Math.round(FOOTER_TILE_WIDTH * streetScale);
  const streetTileH = Math.round(FOOTER_TILE_HEIGHT * streetScale);
  const streetDrawY = Math.round(roadTopY - streetTileH * CURB_V);

  // Seamless HCMC–KL distant skyline (native 640x180) anchored right behind the colonial shophouse rooftops
  const skylineScale = 1.0;
  const skylineTileW = Math.round(FOOTER_TILE_WIDTH * skylineScale);
  const skylineTileH = Math.round(FOOTER_TILE_HEIGHT * skylineScale);
  const skylineBaseY = streetDrawY + Math.round(streetTileH * 0.56);
  const skylineDrawY = Math.round(skylineBaseY - skylineTileH);

  const heroRatio = isMobile ? 0.28 : 0.3;
  const heroBaseX = Math.round(width * heroRatio);

  return {
    pixelSize,
    width,
    height,
    safeContactBottom,
    safeColophonTop,
    corridorH,
    streetScale,
    streetTileW,
    streetTileH,
    streetDrawY,
    skylineScale,
    skylineTileW,
    skylineTileH,
    skylineDrawY,
    roadTopY,
    roadActiveH,
    centerlineY,
    laneYs: [lane0Y, lane1Y],
    heroBaseX,
  };
}

// == PURE SAIGON 2-LANE TRAFFIC & WEAVING AI ENGINE =======

export type LaneIndex = 0 | 1;
export type TrafficVehicleKind = 'scooter' | 'sedan' | 'bus';

export interface VehicleSpriteSpec {
  readonly widthVpx: number;
  readonly heightVpx: number;
  readonly anchorYOffsetVpx: number;
  readonly minRelSpeed: number;
  readonly maxRelSpeed: number;
}

export const HERO_MOTO_SPEC = {
  widthVpx: 28,
  heightVpx: 17,
  anchorYOffsetVpx: 16,
} as const;

export const VEHICLE_SPECS: Readonly<Record<TrafficVehicleKind, VehicleSpriteSpec>> = {
  scooter: {
    widthVpx: 20,
    heightVpx: 14,
    anchorYOffsetVpx: 13,
    minRelSpeed: 56,
    maxRelSpeed: 66,
  },
  sedan: {
    widthVpx: 34,
    heightVpx: 15,
    anchorYOffsetVpx: 14,
    minRelSpeed: 64,
    maxRelSpeed: 74,
  },
  bus: {
    widthVpx: 54,
    heightVpx: 21,
    anchorYOffsetVpx: 20,
    minRelSpeed: 74,
    maxRelSpeed: 84,
  },
};

export interface TrafficVehicle {
  id: number;
  kind: TrafficVehicleKind;
  variant: number;
  lane: LaneIndex;
  /** Center X in CSS pixels */
  x: number;
  /** Width in CSS pixels (widthVpx * pixelSize) */
  widthPx: number;
  /** Base desktop-canonical leftward approach speed relative to hero moto (CSS px/s) */
  baseRelSpeed: number;
  /** Effective leftward approach speed after viewport scale & flow-spacing governor (CSS px/s) */
  relSpeed: number;
  /** Spinning wheel animation phase */
  wheelPhase: number;
}

export interface HeroMotoState {
  baseX: number;
  x: number;
  surgeX: number;
  widthPx: number;
  /** Smooth vertical lane coordinate in [0, 1] (0 = upper lane, 1 = lower lane) */
  laneY: number;
  targetLane: LaneIndex;
  laneFrom: number;
  laneChangeProgress: number;
  laneChangeDuration: number;
  /** Remaining pre-signal anticipation delay before lateral lane glide starts (seconds) */
  laneChangeDelayRemaining: number;
  turnSignal: -1 | 0 | 1;
  lean: number;
  wheelPhase: number;
  surging: boolean;
  laneChangeCount: number;
}

export interface FooterTrafficSimulation {
  viewportWidth: number;
  pixelSize: number;
  worldScrollPx: number;
  simTime: number;
  rngState: number;
  nextVehicleId: number;
  spawnCooldown: number;
  lastSpawnLane: LaneIndex;
  hero: HeroMotoState;
  vehicles: TrafficVehicle[];
}

export interface DepthSortableEntity {
  readonly isHero: boolean;
  readonly laneY: number;
  readonly x: number;
  readonly vehicle?: TrafficVehicle;
}

const DEFAULT_SIM_SEED = 0x51a1904b;
export const LANE_CHANGE_DURATION_SEC = 0.54;
export const URGENT_LANE_CHANGE_DURATION_SEC = 0.38;
export const LANE_CHANGE_PRE_SIGNAL_SEC = 0.15;

function nextRand(sim: FooterTrafficSimulation): number {
  // Mulberry32 deterministic PRNG
  sim.rngState = (sim.rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(sim.rngState ^ (sim.rngState >>> 15), 1 | sim.rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function getHeroWidthPx(pixelSize: number): number {
  return HERO_MOTO_SPEC.widthVpx * pixelSize;
}

function getVehicleWidthPx(kind: TrafficVehicleKind, pixelSize: number): number {
  return VEHICLE_SPECS[kind].widthVpx * pixelSize;
}

/**
 * Minimum longitudinal clearance (edge-to-edge CSS px) enforced between any
 * two vehicles on opposite lanes so a side-by-side double-lane blockade is
 * mathematically impossible and the hero moto always has an open weaving path.
 */
export function getMinOppositeLaneStaggerPx(pixelSize: number): number {
  return Math.max(Math.round(getHeroWidthPx(pixelSize) * 2.15), pixelSize === 2 ? 124 : 180);
}

function getMinSameLaneGapPx(pixelSize: number): number {
  return Math.max(Math.round(getHeroWidthPx(pixelSize) * 1.45), pixelSize === 2 ? 84 : 124);
}

/**
 * Computes longitudinal edge-to-edge gap between two vehicles.
 * Negative values indicate longitudinal overlap (side-by-side).
 */
export function computeLongitudinalGap(
  ax: number,
  aWidth: number,
  bx: number,
  bWidth: number
): number {
  const aLeft = ax - aWidth * 0.5;
  const aRight = ax + aWidth * 0.5;
  const bLeft = bx - bWidth * 0.5;
  const bRight = bx + bWidth * 0.5;
  if (aRight <= bLeft) return bLeft - aRight;
  if (bRight <= aLeft) return aLeft - bRight;
  return -Math.min(aRight - bLeft, bRight - aLeft);
}

/**
 * Checks whether any pair of vehicles on opposite lanes currently creates a
 * side-by-side blockade (longitudinal gap smaller than hero weave width).
 */
export function hasSideBySideBlockade(
  vehicles: readonly TrafficVehicle[],
  heroWidthPx: number
): boolean {
  const minPassableGap = heroWidthPx * 1.15;
  for (let i = 0; i < vehicles.length; i++) {
    const a = vehicles[i];
    for (let j = i + 1; j < vehicles.length; j++) {
      const b = vehicles[j];
      if (a.lane === b.lane) continue;
      const gap = computeLongitudinalGap(a.x, a.widthPx, b.x, b.widthPx);
      if (gap < minPassableGap) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Checks whether the hero moto's bounding box currently collides with any
 * traffic vehicle occupying an overlapping lane band.
 */
export function hasHeroCollision(sim: FooterTrafficSimulation): boolean {
  const hero = sim.hero;
  const heroLeft = hero.x - hero.widthPx * 0.44;
  const heroRight = hero.x + hero.widthPx * 0.44;

  for (const v of sim.vehicles) {
    if (Math.abs(hero.laneY - v.lane) >= 0.44) continue;
    const vLeft = v.x - v.widthPx * 0.46;
    const vRight = v.x + v.widthPx * 0.46;
    if (heroRight > vLeft && heroLeft < vRight) {
      return true;
    }
  }
  return false;
}

function getHeroUrgentThresholdPx(heroWidthPx: number, pixelSize: number): number {
  return Math.max(heroWidthPx * 0.82, pixelSize === 2 ? 46 : 68);
}

/**
 * Pure lane-selection decision for the Hero Sport Motorbike AI.
 * Scans vehicles ahead in the current lane; when a slower vehicle enters the
 * lookahead trigger zone, verifies adjacent-lane clearance and returns the
 * open target lane.
 */
export function chooseHeroTargetLane(
  hero: HeroMotoState,
  vehicles: readonly TrafficVehicle[],
  pixelSize: number
): { targetLane: LaneIndex; urgent: boolean; shouldSurge: boolean } {
  const currentLane = hero.targetLane;
  const otherLane: LaneIndex = currentLane === 0 ? 1 : 0;
  const heroLeft = hero.x - hero.widthPx * 0.5;
  const heroRight = hero.x + hero.widthPx * 0.5;

  const triggerLookahead = Math.max(hero.widthPx * 2.16, pixelSize === 2 ? 122 : 182);
  const urgentThreshold = getHeroUrgentThresholdPx(hero.widthPx, pixelSize);
  const rearClearMargin = pixelSize === 2 ? 14 : 18;
  const preferredFrontMargin = Math.max(hero.widthPx * 1.18, pixelSize === 2 ? 68 : 100);
  const strictFrontMargin = Math.max(hero.widthPx * 0.52, pixelSize === 2 ? 30 : 44);

  // Find closest approaching vehicle ahead in current lane
  let nearestAheadDist = Number.POSITIVE_INFINITY;
  let currentlyPassingAdjacent = false;

  for (const v of vehicles) {
    const vLeft = v.x - v.widthPx * 0.5;
    const vRight = v.x + v.widthPx * 0.5;
    if (v.lane === currentLane) {
      if (vRight > heroLeft - 6) {
        const dist = vLeft - heroRight;
        if (dist < nearestAheadDist) {
          nearestAheadDist = dist;
        }
      }
    } else if (vLeft < heroRight + 24 && vRight > heroLeft - 24) {
      currentlyPassingAdjacent = true;
    }
  }

  // If current lane is clear within trigger distance, hold course (surge while passing)
  if (nearestAheadDist > triggerLookahead) {
    return {
      targetLane: currentLane,
      urgent: false,
      shouldSurge: currentlyPassingAdjacent,
    };
  }

  // Evaluate adjacent lane clearance
  let otherPreferredClear = true;
  let otherStrictClear = true;
  let otherNearestAheadDist = Number.POSITIVE_INFINITY;

  for (const v of vehicles) {
    if (v.lane !== otherLane) continue;
    const vLeft = v.x - v.widthPx * 0.5;
    const vRight = v.x + v.widthPx * 0.5;

    if (vRight > heroLeft - rearClearMargin && vLeft < heroRight + preferredFrontMargin) {
      otherPreferredClear = false;
    }
    if (vRight > heroLeft - 10 && vLeft < heroRight + strictFrontMargin) {
      otherStrictClear = false;
    }
    if (vRight > heroLeft - 6) {
      const dist = vLeft - heroRight;
      if (dist < otherNearestAheadDist) {
        otherNearestAheadDist = dist;
      }
    }
  }

  if (otherPreferredClear) {
    return {
      targetLane: otherLane,
      urgent: nearestAheadDist < urgentThreshold,
      shouldSurge: true,
    };
  }

  if (
    nearestAheadDist < urgentThreshold &&
    otherStrictClear &&
    otherNearestAheadDist > nearestAheadDist + 24
  ) {
    return {
      targetLane: otherLane,
      urgent: true,
      shouldSurge: true,
    };
  }

  return {
    targetLane: currentLane,
    urgent: nearestAheadDist < urgentThreshold,
    shouldSurge: false,
  };
}

/**
 * Creates a deterministic, pre-populated Saigon traffic simulation so even the
 * very first frame (or paused frame) displays a richly framed, stagger-safe
 * street composition across desktop and mobile viewports.
 */
export function createTrafficSimulation(
  metrics: FooterSceneMetrics,
  seed: number = DEFAULT_SIM_SEED
): FooterTrafficSimulation {
  const layout = computeFooterParallaxLayout(metrics);
  const width = Math.max(320, layout.width || 1440);
  const px = layout.pixelSize;
  const heroWidthPx = getHeroWidthPx(px);
  const heroBaseX = layout.heroBaseX > 0 ? layout.heroBaseX : Math.round(width * 0.3);
  const speedScale = getRoadSpeedScale(width);

  const sim: FooterTrafficSimulation = {
    viewportWidth: width,
    pixelSize: px,
    worldScrollPx: STATIC_SCENE_TIME * getRoadSpeedPxPerSec(width),
    simTime: STATIC_SCENE_TIME,
    rngState: seed | 0,
    nextVehicleId: 1,
    spawnCooldown: 1.2,
    lastSpawnLane: 0,
    hero: {
      baseX: heroBaseX,
      x: heroBaseX,
      surgeX: 0,
      widthPx: heroWidthPx,
      laneY: 1,
      targetLane: 1,
      laneFrom: 1,
      laneChangeProgress: 1,
      laneChangeDuration: LANE_CHANGE_DURATION_SEC,
      laneChangeDelayRemaining: 0,
      turnSignal: 0,
      lean: 0,
      wheelPhase: 0,
      surging: false,
      laneChangeCount: 0,
    },
    vehicles: [],
  };

  const makeInitialVehicle = (
    kind: TrafficVehicleKind,
    variant: number,
    lane: LaneIndex,
    x: number,
    baseRelSpeed: number
  ): TrafficVehicle => ({
    id: sim.nextVehicleId++,
    kind,
    variant,
    lane,
    x,
    widthPx: getVehicleWidthPx(kind, px),
    baseRelSpeed,
    relSpeed: baseRelSpeed * speedScale,
    wheelPhase: sim.nextVehicleId * 1.3,
  });

  // Curated, guaranteed-staggered Saigon traffic snapshot cleanly framed on frame 1
  if (width >= MOBILE_BREAKPOINT) {
    const stagger = getMinOppositeLaneStaggerPx(px);
    const scooterLeftX = Math.max(72, Math.round(heroBaseX - stagger * 1.18));
    const taxiAheadX = Math.round(heroBaseX + Math.max(295, stagger * 1.6));
    const busFarRightX = Math.round(
      taxiAheadX +
        getVehicleWidthPx('sedan', px) * 0.5 +
        getVehicleWidthPx('bus', px) * 0.5 +
        stagger * 1.18
    );

    sim.vehicles.push(
      makeInitialVehicle('scooter', 0, 0, scooterLeftX, 60),
      makeInitialVehicle('sedan', 2, 1, taxiAheadX, 69),
      makeInitialVehicle('bus', 0, 0, busFarRightX, 79)
    );
    sim.lastSpawnLane = 0;
  } else {
    const stagger = getMinOppositeLaneStaggerPx(px);
    const scooterAheadX = Math.round(heroBaseX + Math.max(148, stagger * 1.1));
    const taxiRightX = Math.round(
      scooterAheadX +
        getVehicleWidthPx('scooter', px) * 0.5 +
        getVehicleWidthPx('sedan', px) * 0.5 +
        stagger * 1.15
    );

    sim.vehicles.push(
      makeInitialVehicle('scooter', 1, 0, scooterAheadX, 60),
      makeInitialVehicle('sedan', 2, 1, taxiRightX, 69)
    );
    sim.lastSpawnLane = 1;
  }

  return sim;
}

/**
 * Keeps an active simulation synchronized with viewport resizes without
 * resetting live traffic positions.
 */
export function syncTrafficSimulationViewport(
  sim: FooterTrafficSimulation,
  metrics: FooterSceneMetrics
): void {
  const layout = computeFooterParallaxLayout(metrics);
  if (layout.width <= 0) return;

  const prevBaseX = sim.hero.baseX;
  sim.viewportWidth = layout.width;
  sim.pixelSize = layout.pixelSize;
  sim.hero.baseX = layout.heroBaseX;
  sim.hero.widthPx = getHeroWidthPx(layout.pixelSize);
  sim.hero.x = sim.hero.baseX + sim.hero.surgeX;

  // Preserve relative distances if viewport breakpoint shifted hero anchor
  const baseDelta = sim.hero.baseX - prevBaseX;
  for (const v of sim.vehicles) {
    v.widthPx = getVehicleWidthPx(v.kind, layout.pixelSize);
    if (Math.abs(baseDelta) > 1) {
      v.x += baseDelta;
    }
  }
}

function pickRandomVehicleKind(sim: FooterTrafficSimulation): {
  kind: TrafficVehicleKind;
  variant: number;
} {
  const roll = nextRand(sim);
  // ~13% iconic Green Saigon 51B City Bus, ~39% Urban Sedan/Taxi, ~48% Saigon Scooter
  if (roll < 0.135) {
    return { kind: 'bus', variant: 0 };
  }
  if (roll < 0.525) {
    const variant = Math.floor(nextRand(sim) * 3); // 0=white, 1=silver, 2=Saigon emerald taxi
    return { kind: 'sedan', variant };
  }
  const variant = Math.floor(nextRand(sim) * 5); // 5 scooter colorways
  return { kind: 'scooter', variant };
}

function canSpawnInLaneAt(
  sim: FooterTrafficSimulation,
  lane: LaneIndex,
  spawnX: number,
  widthPx: number
): boolean {
  const minOpposite = getMinOppositeLaneStaggerPx(sim.pixelSize) * 1.08;
  const minSame = getMinSameLaneGapPx(sim.pixelSize);

  for (const v of sim.vehicles) {
    const currentGap = computeLongitudinalGap(spawnX, widthPx, v.x, v.widthPx);
    if (v.lane === lane) {
      if (currentGap < minSame) return false;
    } else if (currentGap < minOpposite) {
      return false;
    }
  }
  return true;
}

function trySpawnTrafficVehicle(sim: FooterTrafficSimulation): boolean {
  const maxVehicles = sim.viewportWidth < MOBILE_BREAKPOINT ? 4 : 6;
  if (sim.vehicles.length >= maxVehicles) return false;

  const { kind, variant } = pickRandomVehicleKind(sim);
  const spec = VEHICLE_SPECS[kind];
  const widthPx = getVehicleWidthPx(kind, sim.pixelSize);
  const baseRelSpeed = spec.minRelSpeed + nextRand(sim) * (spec.maxRelSpeed - spec.minRelSpeed);
  const speedScale = getRoadSpeedScale(sim.viewportWidth);

  // Strongly alternate lanes (with occasional double-same-lane variation) so traffic
  // forms an authentic staggered Saigon corridor requiring rhythmic 2-lane weaving.
  const oppositeLane: LaneIndex = sim.lastSpawnLane === 0 ? 1 : 0;
  const wantAlternate = nextRand(sim) < 0.78;
  const targetLane: LaneIndex = wantAlternate ? oppositeLane : sim.lastSpawnLane;
  const baseSpawnX = sim.viewportWidth + widthPx * 0.5 + 36;

  if (canSpawnInLaneAt(sim, targetLane, baseSpawnX, widthPx)) {
    sim.vehicles.push({
      id: sim.nextVehicleId++,
      kind,
      variant,
      lane: targetLane,
      x: baseSpawnX,
      widthPx,
      baseRelSpeed,
      relSpeed: baseRelSpeed * speedScale,
      wheelPhase: nextRand(sim) * Math.PI * 2,
    });
    sim.lastSpawnLane = targetLane;
    return true;
  }

  return false;
}

/**
 * Enforces both same-lane car-following spacing and opposite-lane staggered
 * corridor separation so slower buses/taxis never close down into a side-by-side
 * double-lane blockade while crossing the viewport.
 */
function enforceTrafficSpacing(sim: FooterTrafficSimulation): void {
  const minSame = getMinSameLaneGapPx(sim.pixelSize);
  const minOpposite = getMinOppositeLaneStaggerPx(sim.pixelSize);
  const speedScale = getRoadSpeedScale(sim.viewportWidth);

  // Sort vehicles left-to-right (smallest x first = further downstream / trailing in world)
  // Wait: vehicles move leftward (x decreases), so smaller x is further LEFT (exiting first).
  sim.vehicles.sort((a, b) => a.x - b.x);

  // Reset to natural viewport-scaled speeds before applying smooth spacing governor
  for (const v of sim.vehicles) {
    v.relSpeed = v.baseRelSpeed * speedScale;
  }

  // Forward pass (left to right): a trailing-on-screen vehicle (larger x) that
  // approaches faster (larger relSpeed) must not compress the gap to vehicles
  // further left (smaller x) in either the same lane or opposite lane!
  for (let i = 1; i < sim.vehicles.length; i++) {
    const rightVeh = sim.vehicles[i];
    for (let j = i - 1; j >= 0; j--) {
      const leftVeh = sim.vehicles[j];
      const gap = computeLongitudinalGap(rightVeh.x, rightVeh.widthPx, leftVeh.x, leftVeh.widthPx);
      const requiredGap = rightVeh.lane === leftVeh.lane ? minSame : minOpposite;
      const cushion = requiredGap + 42;

      if (gap < cushion && rightVeh.relSpeed > leftVeh.relSpeed) {
        if (gap <= requiredGap) {
          // Match leftward speed (or slightly ease back) to strictly preserve stagger
          rightVeh.relSpeed = Math.min(
            rightVeh.relSpeed,
            Math.max(24 * speedScale, leftVeh.relSpeed - 2 * speedScale)
          );
        } else {
          const blend = (gap - requiredGap) / 42;
          const capped = leftVeh.relSpeed + (rightVeh.relSpeed - leftVeh.relSpeed) * blend;
          rightVeh.relSpeed = Math.min(rightVeh.relSpeed, capped);
        }
      }
    }
  }
}

/**
 * Advances the Saigon parallax world, random traffic flow, and smart 2-lane
 * hero motorbike weaving controller by `dt` seconds.
 */
export function stepTrafficSimulation(sim: FooterTrafficSimulation, rawDt: number): void {
  if (!Number.isFinite(rawDt) || rawDt <= 0) return;

  // Sub-step large dt values for deterministic collision-free stability
  const maxSubStep = 0.05;
  let remaining = rawDt;
  while (remaining > 1e-6) {
    const dt = Math.min(maxSubStep, remaining);
    remaining -= dt;

    const speedScale = getRoadSpeedScale(sim.viewportWidth);
    const roadSpeed = ROAD_SPEED_CSS_PX_PER_SEC * speedScale;

    sim.simTime += dt;
    sim.worldScrollPx += roadSpeed * dt;

    // 1. Apply spacing governor & advance all Saigon traffic vehicles leftward
    enforceTrafficSpacing(sim);
    for (const v of sim.vehicles) {
      v.x -= v.relSpeed * dt;
      // Wheel spin reflects real world speed (roadSpeed - relSpeed) without 60fps strobing
      const worldSpeed = Math.max(24 * speedScale, roadSpeed - v.relSpeed);
      v.wheelPhase += worldSpeed * dt * 0.2;
    }

    // Remove vehicles once cleanly past left edge
    sim.vehicles = sim.vehicles.filter((v) => v.x + v.widthPx * 0.5 > -80);

    // 2. Spawn new staggered traffic periodically
    sim.spawnCooldown -= dt;
    if (sim.spawnCooldown <= 0) {
      const spawned = trySpawnTrafficVehicle(sim);
      if (spawned) {
        const isMobile = sim.viewportWidth < MOBILE_BREAKPOINT;
        const baseInterval = isMobile ? 1.3 : 1.05;
        const jitter = isMobile ? 0.9 : 0.85;
        sim.spawnCooldown = baseInterval + nextRand(sim) * jitter;
      } else {
        sim.spawnCooldown = 0.28;
      }
    }

    // 3. Smart Hero Motorbike 2-Lane Weaving Controller
    const hero = sim.hero;
    hero.wheelPhase += roadSpeed * dt * 0.2;

    const isChangingLane = hero.laneChangeProgress < 1;
    const wasPreSignaling = isChangingLane && hero.laneChangeDelayRemaining > 0;
    const decision = chooseHeroTargetLane(hero, sim.vehicles, sim.pixelSize);

    if (
      !wasPreSignaling &&
      decision.targetLane !== hero.targetLane &&
      (!isChangingLane || decision.urgent)
    ) {
      hero.laneFrom = hero.laneY;
      hero.targetLane = decision.targetLane;
      hero.laneChangeProgress = 0;
      hero.laneChangeDuration = decision.urgent
        ? URGENT_LANE_CHANGE_DURATION_SEC
        : LANE_CHANGE_DURATION_SEC;
      hero.laneChangeDelayRemaining = decision.urgent ? 0 : LANE_CHANGE_PRE_SIGNAL_SEC;
      hero.turnSignal = decision.targetLane > hero.laneFrom ? 1 : -1;
      hero.laneChangeCount += 1;
    }

    if (hero.laneChangeProgress < 1) {
      let moveDt = dt;

      if (hero.laneChangeDelayRemaining > 0) {
        // Skip remaining pre-signal immediately if an ahead obstacle in the origin lane gets close
        const originLane = Math.round(hero.laneFrom);
        const heroLeft = hero.x - hero.widthPx * 0.5;
        const heroRight = hero.x + hero.widthPx * 0.5;
        const urgentThreshold = getHeroUrgentThresholdPx(hero.widthPx, sim.pixelSize);
        let originUrgent = false;

        for (const v of sim.vehicles) {
          if (v.lane !== originLane) continue;
          const vLeft = v.x - v.widthPx * 0.5;
          const vRight = v.x + v.widthPx * 0.5;
          if (vRight > heroLeft - 6 && vLeft - heroRight < urgentThreshold) {
            originUrgent = true;
            break;
          }
        }

        if (originUrgent) {
          hero.laneChangeDelayRemaining = 0;
          hero.laneChangeDuration = Math.min(
            hero.laneChangeDuration,
            URGENT_LANE_CHANGE_DURATION_SEC
          );
        } else {
          const consumed = Math.min(hero.laneChangeDelayRemaining, moveDt);
          hero.laneChangeDelayRemaining -= consumed;
          moveDt -= consumed;
        }
      }

      if (moveDt > 0) {
        const prevLaneY = hero.laneY;
        hero.laneChangeProgress = Math.min(
          1,
          hero.laneChangeProgress + moveDt / hero.laneChangeDuration
        );
        const eased = easeInOutCubic(hero.laneChangeProgress);
        hero.laneY = hero.laneFrom + (hero.targetLane - hero.laneFrom) * eased;
        const laneVel = (hero.laneY - prevLaneY) / Math.max(moveDt, 1e-4);
        hero.lean = clamp(laneVel * 0.4, -1, 1);

        if (hero.laneChangeProgress >= 1) {
          hero.laneY = hero.targetLane;
          hero.laneChangeDelayRemaining = 0;
          hero.turnSignal = 0;
          hero.lean = 0;
        }
      } else {
        hero.laneY = hero.laneFrom;
        hero.lean *= Math.max(0, 1 - dt * 12);
      }
    } else {
      hero.laneY = hero.targetLane;
      hero.laneChangeDelayRemaining = 0;
      hero.turnSignal = 0;
      hero.lean *= Math.max(0, 1 - dt * 12);
    }

    // Subtle throttle surge when gliding across lanes / overtaking past slower vehicles
    const isPreSignaling = hero.laneChangeProgress < 1 && hero.laneChangeDelayRemaining > 0;
    hero.surging = !isPreSignaling && (decision.shouldSurge || hero.laneChangeProgress < 1);
    let targetSurge = hero.surging ? 10 : Math.sin(sim.simTime * 1.35) * 3.5;

    // Immediate safety fallback: never allow hero nose to clip an ahead vehicle
    const heroRightBase = hero.baseX + hero.widthPx * 0.5;
    for (const v of sim.vehicles) {
      if (Math.abs(hero.laneY - v.lane) >= 0.44) continue;
      const vLeft = v.x - v.widthPx * 0.5;
      const clearance = vLeft - (heroRightBase + targetSurge);
      if (clearance < 14 && v.x > hero.baseX - hero.widthPx * 0.4) {
        targetSurge = Math.min(targetSurge, Math.max(-10, vLeft - heroRightBase - 14));
      }
    }

    const surgeLerp = 1 - Math.exp(-dt * 5.5);
    hero.surgeX += (targetSurge - hero.surgeX) * surgeLerp;
    hero.x = hero.baseX + hero.surgeX;
  }
}

/**
 * Sorts all traffic vehicles and the hero motorbike strictly by real-time
 * `laneY` ascending so upper-lane vehicles always render behind lower-lane
 * vehicles as the motorbike weaves smoothly between lanes.
 */
export function sortVehiclesByDepth(sim: FooterTrafficSimulation): DepthSortableEntity[] {
  const entities: DepthSortableEntity[] = sim.vehicles.map((vehicle) => ({
    isHero: false,
    laneY: vehicle.lane,
    x: vehicle.x,
    vehicle,
  }));
  entities.push({
    isHero: true,
    laneY: sim.hero.laneY,
    x: sim.hero.x,
  });

  entities.sort((a, b) => {
    if (Math.abs(a.laneY - b.laneY) > 1e-6) {
      return a.laneY - b.laneY;
    }
    return a.x - b.x;
  });

  return entities;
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

function drawVRect(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  vw: number,
  vh: number,
  pxSize: number,
  color: string
) {
  if (vw <= 0 || vh <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(vx) * pxSize,
    Math.round(vy) * pxSize,
    Math.round(vw) * pxSize,
    Math.round(vh) * pxSize
  );
}

// == LAYER 1: SKY, CELESTIALS & SLOW FAR SKYLINE ==========

const CLOUD_SPRITES: readonly { x: number; yOffset: number; w: number; h: number }[] = [
  { x: 16, yOffset: 44, w: 34, h: 7 },
  { x: 96, yOffset: 34, w: 26, h: 6 },
  { x: 174, yOffset: 50, w: 40, h: 8 },
  { x: 256, yOffset: 38, w: 28, h: 6 },
  { x: 312, yOffset: 46, w: 30, h: 7 },
];

function drawSkyAndCelestials(
  ctx: CanvasRenderingContext2D,
  layout: FooterParallaxLayout,
  palette: FooterPixelPalette,
  worldScrollPx: number,
  time: number
) {
  const { width, roadTopY, pixelSize } = layout;
  const skyH = Math.max(1, roadTopY + pixelSize * 2);

  // Smooth vertical sky gradient melting seamlessly into --bg at y = 0
  const grad = ctx.createLinearGradient(0, 0, 0, skyH);
  grad.addColorStop(0, palette.skyStops[0]);
  grad.addColorStop(0.42, palette.skyStops[1]);
  grad.addColorStop(0.76, palette.skyStops[2]);
  grad.addColorStop(1, palette.skyStops[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, skyH);

  const gridW = Math.ceil(width / pixelSize);
  const horizonV = Math.ceil(roadTopY / pixelSize);

  if (palette.isDark) {
    // Crisp sparse pixel stars twinkling across the night sky
    const starMinY = Math.max(4, Math.round(horizonV * 0.14));
    const starMaxY = Math.max(starMinY + 6, Math.round(horizonV * 0.68));
    const starCount = Math.max(18, Math.floor(gridW / 12));
    for (let i = 0; i < starCount; i++) {
      const sx = Math.floor(hash2(i, 11) * gridW);
      const sy = starMinY + Math.floor(hash2(i, 23) * (starMaxY - starMinY));
      const phase = hash2(i, 37) * Math.PI * 2;
      const pulse = Math.sin(time * (0.65 + hash2(i, 51) * 0.6) + phase);
      if (pulse > -0.35) {
        drawVRect(ctx, sx, sy, 1, 1, pixelSize, pulse > 0.45 ? palette.starBright : palette.starDim);
      }
    }

    // Quiet pixel crescent moon tucked cleanly in upper sky above rooftops
    const moonX = Math.round(gridW * 0.68);
    const roofTopV = Math.round(layout.streetDrawY / pixelSize) + 6;
    const moonY = Math.max(8, roofTopV - 22);
    if (moonY + 9 < horizonV) {
      drawVRect(ctx, moonX + 1, moonY - 1, 6, 10, pixelSize, palette.celestialGlow);
      drawVRect(ctx, moonX - 1, moonY + 1, 10, 6, pixelSize, palette.celestialGlow);
      drawVRect(ctx, moonX + 2, moonY, 4, 8, pixelSize, palette.celestialMain);
      drawVRect(ctx, moonX + 1, moonY + 1, 6, 6, pixelSize, palette.celestialMain);
      drawVRect(ctx, moonX, moonY + 2, 8, 4, pixelSize, palette.celestialMain);
      drawVRect(ctx, moonX + 3, moonY + 1, 5, 5, pixelSize, palette.celestialShadow);
      drawVRect(ctx, moonX + 4, moonY, 4, 6, pixelSize, palette.celestialShadow);
    }
    return;
  }

  // Light mode: warm soft dawn sun + slow drifting sculpted pixel clouds (0.055x)
  const sunX = Math.round(gridW * 0.8);
  const roofTopV = Math.round(layout.streetDrawY / pixelSize) + 6;
  const sunY = Math.max(10, roofTopV - 18);
  if (sunY + 10 < horizonV) {
    drawVRect(ctx, sunX - 2, sunY - 1, 13, 10, pixelSize, palette.celestialGlow);
    drawVRect(ctx, sunX - 1, sunY - 2, 11, 12, pixelSize, palette.celestialGlow);
    drawVRect(ctx, sunX + 1, sunY - 1, 7, 10, pixelSize, palette.celestialMain);
    drawVRect(ctx, sunX - 1, sunY + 1, 11, 6, pixelSize, palette.celestialMain);
    drawVRect(ctx, sunX, sunY, 9, 8, pixelSize, palette.celestialMain);
  }

  const cloudOffsetVpx = computeParallaxOffset(
    worldScrollPx / pixelSize,
    CLOUD_PARALLAX_FACTOR,
    CLOUD_LOOP_VPX
  );
  const baseHorizonV = roofTopV + 22;
  const startTile = -1;
  const endTile = Math.ceil((gridW + cloudOffsetVpx) / CLOUD_LOOP_VPX) + 1;

  for (let tile = startTile; tile <= endTile; tile++) {
    const baseX = Math.round(tile * CLOUD_LOOP_VPX - cloudOffsetVpx);
    for (const c of CLOUD_SPRITES) {
      const cx = baseX + c.x;
      if (cx + c.w < -4 || cx > gridW + 4) continue;
      const cy = Math.max(4, baseHorizonV - c.yOffset);
      if (cy + c.h >= horizonV) continue;

      drawVRect(ctx, cx + 4, cy, c.w - 10, 2, pixelSize, palette.cloudTop);
      drawVRect(
        ctx,
        cx + Math.floor(c.w * 0.25),
        cy - 2,
        Math.floor(c.w * 0.4),
        2,
        pixelSize,
        palette.cloudTop
      );
      drawVRect(ctx, cx + 2, cy + 2, c.w - 4, c.h - 4, pixelSize, palette.cloudMid);
      drawVRect(ctx, cx, cy + c.h - 3, c.w, 2, pixelSize, palette.cloudMid);
      drawVRect(ctx, cx + 1, cy + c.h - 1, c.w - 2, 1, pixelSize, palette.cloudBottom);
    }
  }
}

function drawTiledParallaxLayer(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  tileW: number,
  tileH: number,
  drawY: number,
  viewportWidth: number,
  worldScrollPx: number,
  parallaxFactor: number
) {
  if (tileW <= 0 || tileH <= 0 || viewportWidth <= 0) return;
  const offset = computeParallaxOffset(worldScrollPx, parallaxFactor, tileW);
  const startX = -Math.floor(offset);

  ctx.imageSmoothingEnabled = false;
  for (let x = startX; x < viewportWidth; x += tileW) {
    ctx.drawImage(image, x, drawY, tileW, tileH);
  }
}

// == LAYER 2: SYNCED STREETLAMP POOLS & WINDOW PULSES =====

function drawDarkSidewalkAndWindowFx(
  ctx: CanvasRenderingContext2D,
  layout: FooterParallaxLayout,
  palette: FooterPixelPalette,
  worldScrollPx: number,
  time: number
) {
  const { width, streetTileW, streetTileH, streetDrawY, streetScale } = layout;
  const step = Math.max(2, Math.round(streetScale * 2));
  const [lr, lg, lb] = palette.lampGlowRgb;
  const [cr, cg, cb] = palette.lampCoreRgb;
  const [wr, wg, wb] = palette.windowGlowRgb;

  const offset = computeParallaxOffset(worldScrollPx, MIDSTREET_PARALLAX_FACTOR, streetTileW);
  const startX = -Math.floor(offset);

  for (let tileX = startX - streetTileW; tileX < width + streetTileW; tileX += streetTileW) {
    if (tileX + streetTileW < -96 || tileX > width + 96) continue;

    // Gentle café & colonial shophouse window warm breathing pulses
    for (const win of WINDOW_ANCHORS) {
      const wx = Math.round(tileX + win.u * streetTileW);
      const wy = Math.round(streetDrawY + win.v * streetTileH);
      const ww = Math.max(step, Math.round(win.w * streetTileW));
      const wh = Math.max(step, Math.round(win.h * streetTileH));
      if (wx + ww < 0 || wx > width) continue;

      const pulse = 0.5 + 0.5 * Math.sin(time * 0.9 + win.phase);
      const alpha = 0.05 + pulse * 0.11;
      ctx.fillStyle = `rgba(${wr}, ${wg}, ${wb}, ${alpha.toFixed(3)})`;
      ctx.fillRect(wx, wy, ww, wh);
    }

    // Warm light pools projected onto the patterned sidewalk + pre-scrim bulb glints
    for (let i = 0; i < LAMP_ANCHORS.length; i++) {
      const lamp = LAMP_ANCHORS[i];
      const cx = tileX + lamp.u * streetTileW;
      if (cx < -96 || cx > width + 96) continue;
      const cy = streetDrawY + lamp.v * streetTileH;
      const poolY = streetDrawY + LAMP_POOL_V * streetTileH;
      const baseR = Math.max(step * 4, lamp.radius * streetTileW);
      const breath = 0.86 + 0.14 * Math.sin(time * (1.1 + (i % 3) * 0.24) + i * 1.9);

      drawPixelEllipse(
        ctx,
        cx,
        poolY,
        baseR * 1.12 * breath,
        baseR * 0.3 * breath,
        step,
        `rgba(${lr}, ${lg}, ${lb}, ${(0.08 * breath).toFixed(3)})`
      );
      drawPixelEllipse(
        ctx,
        cx,
        poolY,
        baseR * 0.58 * breath,
        baseR * 0.17 * breath,
        step,
        `rgba(${cr}, ${cg}, ${cb}, ${(0.09 * breath).toFixed(3)})`
      );

      // Pre-scrim bulb glint yields naturally behind contact ledger text
      ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.45 * breath).toFixed(3)})`;
      const gx = Math.round((cx - step) / step) * step;
      const gy = Math.round((cy - step * 0.5) / step) * step;
      ctx.fillRect(gx, gy, step * 2, step);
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

function drawDarkLampHalos(
  ctx: CanvasRenderingContext2D,
  layout: FooterParallaxLayout,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette,
  worldScrollPx: number,
  time: number
) {
  const { width, height, streetTileW, streetTileH, streetDrawY, streetScale } = layout;
  const step = Math.max(2, Math.round(streetScale * 2));
  const [lr, lg, lb] = palette.lampGlowRgb;
  const [cr, cg, cb] = palette.lampCoreRgb;

  const offset = computeParallaxOffset(worldScrollPx, MIDSTREET_PARALLAX_FACTOR, streetTileW);
  const startX = -Math.floor(offset);

  for (let tileX = startX - streetTileW; tileX < width + streetTileW; tileX += streetTileW) {
    for (let i = 0; i < LAMP_ANCHORS.length; i++) {
      const lamp = LAMP_ANCHORS[i];
      const cx = tileX + lamp.u * streetTileW;
      const cy = streetDrawY + lamp.v * streetTileH;
      if (cx < -96 || cx > width + 96 || cy < -48 || cy > height + 48) {
        continue;
      }

      const { intensity, radiusScale, allowPostScrimGlint } = computeLampHaloAttenuation(
        cy,
        metrics
      );
      const baseR = Math.max(step * 4, lamp.radius * streetTileW) * radiusScale;
      const breath = 0.86 + 0.14 * Math.sin(time * (1.1 + (i % 3) * 0.24) + i * 1.9);

      drawPixelEllipse(
        ctx,
        cx,
        cy,
        baseR * 1.15 * breath,
        baseR * 1.06 * breath,
        step,
        `rgba(${lr}, ${lg}, ${lb}, ${(0.065 * intensity * breath).toFixed(3)})`
      );
      drawPixelEllipse(
        ctx,
        cx,
        cy,
        baseR * 0.68 * breath,
        baseR * 0.64 * breath,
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
}

// == LAYER 3: CRISP INTEGER-PIXEL 2-LANE ASPHALT ROAD =====

function drawAsphaltRoad(
  ctx: CanvasRenderingContext2D,
  layout: FooterParallaxLayout,
  palette: FooterPixelPalette,
  worldScrollPx: number,
  hasMidstreetArt: boolean
) {
  const { width, height, roadTopY, roadActiveH, centerlineY, pixelSize, streetTileW } = layout;
  const totalRoadH = Math.max(0, height - roadTopY);
  if (totalRoadH <= 0) return;

  // Base asphalt extending smoothly down beneath the colophon scrim
  ctx.fillStyle = palette.roadBase;
  ctx.fillRect(0, roadTopY, width, totalRoadH);

  // Subtle worn wheel-track ribbons along upper & lower lanes
  ctx.fillStyle = palette.roadTrack;
  const lane0BandY = layout.laneYs[0] - pixelSize * 2;
  const lane1BandY = layout.laneYs[1] - pixelSize * 2;
  ctx.fillRect(0, lane0BandY, width, pixelSize * 3);
  ctx.fillRect(0, lane1BandY, width, pixelSize * 3);

  // Midstreet WebP already renders the stone curb bevel (y=176..179), so draw only a crisp
  // 1-vpx gutter shadow beneath it; draw fallback curb bevel only while art is loading.
  if (hasMidstreetArt) {
    ctx.fillStyle = palette.curbShadow;
    ctx.fillRect(0, roadTopY, width, pixelSize);
  } else {
    ctx.fillStyle = palette.curbTop;
    ctx.fillRect(0, roadTopY, width, pixelSize);
    ctx.fillStyle = palette.curbShadow;
    ctx.fillRect(0, roadTopY + pixelSize, width, pixelSize);
  }

  // Subtle scrolling asphalt pixel grain (1.0x locked to road)
  const grainTilePx = 48 * pixelSize;
  const grainOffset = Math.floor(
    computeParallaxOffset(worldScrollPx, ROAD_PARALLAX_FACTOR, grainTilePx)
  );
  ctx.fillStyle = palette.roadGrain;
  const grainRows = Math.min(26, Math.floor((totalRoadH - pixelSize * 3) / pixelSize));
  for (let gx = -grainOffset; gx < width; gx += grainTilePx) {
    for (let i = 0; i < 14; i++) {
      const rx = gx + Math.floor(hash2(i, 17) * 46) * pixelSize;
      const ry = roadTopY + (3 + Math.floor(hash2(i, 31) * Math.max(1, grainRows))) * pixelSize;
      const rw = (1 + Math.floor(hash2(i, 43) * 2)) * pixelSize;
      if (rx + rw < 0 || rx > width) continue;
      ctx.fillRect(rx, ry, rw, pixelSize);
    }
  }

  // Periodic angled white zebra crosswalks synced to streetTileW cycle
  const tileOffset = Math.floor(
    computeParallaxOffset(worldScrollPx, ROAD_PARALLAX_FACTOR, streetTileW)
  );
  const crosswalkW = 14 * pixelSize;
  const crosswalkSpan: { start: number; end: number }[] = [];
  const zebraStartY = roadTopY + pixelSize * 3;
  const zebraEndY = roadTopY + roadActiveH - pixelSize * 2;
  const stripeH = pixelSize * 2;
  const stripeGap = pixelSize * 2;

  ctx.fillStyle = palette.crosswalk;
  for (let tileX = -tileOffset - streetTileW; tileX < width + streetTileW; tileX += streetTileW) {
    const cx = Math.round(tileX + streetTileW * CROSSWALK_TILE_U);
    if (cx + crosswalkW + pixelSize * 8 < 0 || cx - pixelSize * 8 > width) continue;
    crosswalkSpan.push({ start: cx - pixelSize * 6, end: cx + crosswalkW + pixelSize * 6 });

    let stripeIdx = 0;
    for (let y = zebraStartY; y + stripeH <= zebraEndY; y += stripeH + stripeGap) {
      // Gentle isometric/angled slant leftward as stripes descend toward viewer
      const slantX = cx - stripeIdx * pixelSize;
      ctx.fillRect(slantX, y, crosswalkW, stripeH);
      stripeIdx += 1;
    }
  }

  // Scrolling dashed yellow centerline (cleanly broken across zebra crosswalks)
  const dashLen = 10 * pixelSize;
  const dashCycle = 20 * pixelSize;
  const dashOffset = Math.floor(
    computeParallaxOffset(worldScrollPx, ROAD_PARALLAX_FACTOR, dashCycle)
  );
  ctx.fillStyle = palette.centerLine;
  for (let x = -dashOffset; x < width + dashCycle; x += dashCycle) {
    const dashEnd = x + dashLen;
    if (dashEnd < 0 || x > width) continue;

    let insideCrosswalk = false;
    for (const cw of crosswalkSpan) {
      if (dashEnd > cw.start && x < cw.end) {
        insideCrosswalk = true;
        break;
      }
    }
    if (!insideCrosswalk) {
      ctx.fillRect(x, centerlineY, dashLen, pixelSize);
    }
  }

  // Subtle lower road shoulder stripe just above colophon
  const lowerEdgeY = roadTopY + roadActiveH - pixelSize;
  if (lowerEdgeY < height) {
    ctx.fillStyle = palette.roadEdge;
    ctx.fillRect(0, lowerEdgeY, width, pixelSize);
  }
}

// == LAYER 4: PIXEL-ART VEHICLES (HERO MOTO + SAIGON TRAFFIC) ==

const MAX_SPRITE_BUFFER_W = 64;
const MAX_SPRITE_BUFFER_H = 32;

interface Plotter {
  px: (x: number, y: number, color: string) => void;
  rect: (x: number, y: number, w: number, h: number, color: string) => void;
  line: (x0: number, y0: number, x1: number, y1: number, color: string) => void;
}

function createBufferPlotter(ctx: CanvasRenderingContext2D): Plotter {
  const px = (x: number, y: number, color: string) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= MAX_SPRITE_BUFFER_W || iy < 0 || iy >= MAX_SPRITE_BUFFER_H) return;
    ctx.fillStyle = color;
    ctx.fillRect(ix, iy, 1, 1);
  };

  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    const rw = Math.round(w);
    const rh = Math.round(h);
    if (rw <= 0 || rh <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), rw, rh);
  };

  const line = (x0: number, y0: number, x1: number, y1: number, color: string) => {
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
      px(ix0, iy0, color);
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

  return { px, rect, line };
}

function ensureSpriteBufferSize(bufferCanvas: HTMLCanvasElement) {
  if (
    bufferCanvas.width !== MAX_SPRITE_BUFFER_W ||
    bufferCanvas.height !== MAX_SPRITE_BUFFER_H
  ) {
    bufferCanvas.width = MAX_SPRITE_BUFFER_W;
    bufferCanvas.height = MAX_SPRITE_BUFFER_H;
  }
}

function drawWheelR3(
  plot: Plotter,
  cx: number,
  cy: number,
  phase: number,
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
    plot.px(cx + dx, cy + dy, palette.tire);
  }
  plot.rect(cx - 1, cy - 2, 3, 5, palette.rim);
  plot.rect(cx - 2, cy - 1, 5, 3, palette.rim);
  plot.rect(cx - 1, cy - 1, 3, 3, palette.tire);

  const frame = posMod(Math.floor(phase), 2);
  if (frame === 0) {
    plot.px(cx, cy - 1, palette.spoke);
    plot.px(cx, cy + 1, palette.spoke);
    plot.px(cx - 1, cy, palette.spoke);
    plot.px(cx + 1, cy, palette.spoke);
  } else {
    plot.px(cx - 1, cy - 1, palette.spoke);
    plot.px(cx + 1, cy - 1, palette.spoke);
    plot.px(cx - 1, cy + 1, palette.spoke);
    plot.px(cx + 1, cy + 1, palette.spoke);
  }
  plot.px(cx, cy, palette.rim);
}

function drawWheelR2(
  plot: Plotter,
  cx: number,
  cy: number,
  phase: number,
  palette: FooterPixelPalette
) {
  plot.rect(cx - 1, cy - 2, 3, 5, palette.tire);
  plot.rect(cx - 2, cy - 1, 5, 3, palette.tire);
  plot.rect(cx - 1, cy - 1, 3, 3, palette.rim);
  const frame = posMod(Math.floor(phase), 2);
  if (frame === 0) {
    plot.px(cx, cy - 1, palette.spoke);
    plot.px(cx, cy + 1, palette.spoke);
  } else {
    plot.px(cx - 1, cy, palette.spoke);
    plot.px(cx + 1, cy, palette.spoke);
  }
  plot.px(cx, cy, palette.tire);
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  tireY: number,
  halfWidthVpx: number,
  pxSize: number,
  palette: FooterPixelPalette
) {
  ctx.fillStyle = palette.groundShadow;
  const x = Math.round(centerX - halfWidthVpx * pxSize);
  const y = Math.round(tireY - pxSize * 0.5);
  const w = Math.round(halfWidthVpx * 2 * pxSize);
  ctx.fillRect(x, y, w, pxSize * 2);
  ctx.fillRect(x + pxSize, y + pxSize * 2, Math.max(0, w - pxSize * 2), pxSize);
}

function drawHeadlightBeam(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  lengthVpx: number,
  spreadVpx: number,
  peakAlpha: number,
  pxSize: number,
  palette: FooterPixelPalette
) {
  const [hr, hg, hb] = palette.headlightConeRgb;
  const steps = Math.max(8, Math.round(lengthVpx / 2.2));
  const sliceW = Math.ceil((lengthVpx / steps) * pxSize) + 1;

  for (let i = 0; i < steps; i++) {
    const t = (i + 1) / steps;
    const dx = Math.round(i * (lengthVpx / steps) * pxSize);
    const halfH = Math.max(pxSize, Math.round((0.55 + t * spreadVpx) * pxSize));
    const dropY = Math.round(t * 2.2 * pxSize);
    const alpha = Math.pow(1 - t, 1.35) * peakAlpha;
    if (alpha < 0.01) continue;
    ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${alpha.toFixed(3)})`;
    ctx.fillRect(Math.round(originX + dx), Math.round(originY + dropY - halfH * 0.48), sliceW, halfH);
  }
}

function drawTaillightGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pxSize: number,
  palette: FooterPixelPalette
) {
  const [tr, tg, tb] = palette.taillightGlowRgb;
  ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, 0.24)`;
  ctx.fillRect(Math.round(x - pxSize * 2), Math.round(y - pxSize), pxSize * 4, pxSize * 3);
  ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, 0.42)`;
  ctx.fillRect(Math.round(x - pxSize), Math.round(y), pxSize * 2, pxSize);
}

// 1) HERO SPORT / NAKED MOTORBIKE (28x17 vpx, Signal Vermilion)
function drawHeroMotorbike(
  displayCtx: CanvasRenderingContext2D,
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  hero: HeroMotoState,
  tireY: number,
  pxSize: number,
  palette: FooterPixelPalette,
  time: number
) {
  const { widthVpx, heightVpx, anchorYOffsetVpx } = HERO_MOTO_SPEC;
  const destW = widthVpx * pxSize;
  const destH = heightVpx * pxSize;
  const destX = Math.round(hero.x - destW * 0.5);
  const destY = Math.round(tireY - anchorYOffsetVpx * pxSize);

  // Subtle lean shift (-1, 0, +1 vpx) during 2-lane swerve
  const leanShift = hero.lean > 0.28 ? 1 : hero.lean < -0.28 ? -1 : 0;

  drawGroundShadow(displayCtx, hero.x, tireY, 11.5, pxSize, palette);

  if (palette.isDark) {
    // Long crisp warm-white LED headlight cone illuminating the lane ahead
    drawHeadlightBeam(
      displayCtx,
      destX + 24 * pxSize,
      destY + (8 + leanShift) * pxSize,
      44,
      4.4,
      0.24,
      pxSize,
      palette
    );
    drawTaillightGlow(
      displayCtx,
      destX + 2 * pxSize,
      destY + (8 + leanShift) * pxSize,
      pxSize,
      palette
    );
  }

  ensureSpriteBufferSize(bufferCanvas);
  bufferCtx.clearRect(0, 0, widthVpx, heightVpx);
  const plot = createBufferPlotter(bufferCtx);

  // Rapid spinning spoked sport tires (rear cx=6, front cx=21, bottom y=16)
  drawWheelR3(plot, 6, 13, hero.wheelPhase, palette);
  drawWheelR3(plot, 21, 13, hero.wheelPhase + 0.8, palette);

  // Rear swingarm & angled dark metallic exhaust pipe
  plot.line(6, 13, 12, 12, palette.motoMetal);
  plot.line(4, 12, 11, 13, palette.motoMetal);
  plot.px(4, 11, palette.motoMetalLight);
  plot.px(5, 11, palette.motoMetal);

  // Exposed engine block & dark trellis frame under tank
  plot.rect(11, 10, 6, 4, palette.tire);
  plot.rect(12, 11, 4, 2, palette.motoMetal);
  plot.px(14, 11, palette.motoMetalLight);
  plot.line(10, 10, 17, 8, palette.motoMetal);

  // Inverted dark twin front forks & front fender
  plot.line(18, 7 + leanShift, 21, 13, palette.motoMetal);
  plot.line(19, 7 + leanShift, 22, 12, palette.motoMetalLight);
  plot.rect(19, 10, 4, 1, palette.motoPrimary);

  // Sculpted Signal Vermilion upswept tail cowl, fuel tank, and front fairing
  plot.line(3, 8 + leanShift, 9, 9 + leanShift, palette.motoPrimary);
  plot.line(4, 8 + leanShift, 8, 8 + leanShift, palette.motoHighlight);
  plot.rect(5, 9 + leanShift, 4, 1, palette.motoShade);

  // Sculpted Signal Vermilion fuel tank & sporty front cowl
  plot.rect(12, 7 + leanShift, 7, 3, palette.motoPrimary);
  plot.rect(13, 6 + leanShift, 5, 1, palette.motoHighlight);
  plot.rect(13, 9 + leanShift, 5, 1, palette.motoShade);
  plot.rect(18, 7 + leanShift, 5, 3, palette.motoPrimary);
  plot.rect(19, 7 + leanShift, 3, 1, palette.motoHighlight);
  plot.rect(17, 10, 2, 2, palette.motoShade); // lower belly pan

  // Clip-on handlebars & windscreen visor
  plot.rect(17, 6 + leanShift, 2, 1, palette.tire);
  plot.line(19, 6 + leanShift, 21, 5 + leanShift, palette.riderVisor);

  // Crisp LED headlight & glowing ruby taillight
  plot.rect(22, 7 + leanShift, 2, 2, palette.headlightBulb);
  plot.px(2, 8 + leanShift, palette.taillightBright);
  plot.px(3, 8 + leanShift, palette.taillightBright);

  // Blinking amber turn signal during lane change (~7 Hz)
  if (hero.turnSignal !== 0 && Math.sin(time * 44) > -0.15) {
    const blinkY = hero.turnSignal < 0 ? 6 + leanShift : 9 + leanShift;
    plot.px(22, blinkY, palette.turnSignal);
    plot.px(3, blinkY, palette.turnSignal);
  }

  // Aerodynamic rider tucked forward in urban riding jacket & full-face helmet
  const rY = leanShift;
  // Rider pants & boot on rearset footpeg
  plot.rect(9, 8 + rY, 4, 2, palette.riderPants);
  plot.line(11, 10 + rY, 13, 12, palette.riderPants);
  plot.rect(11, 12, 2, 1, palette.tire);
  // Tucked riding jacket torso + shoulder rim highlight
  plot.line(9, 7 + rY, 15, 4 + rY, palette.riderJacket);
  plot.line(9, 8 + rY, 16, 5 + rY, palette.riderJacket);
  plot.line(10, 6 + rY, 15, 3 + rY, palette.riderJacketRim);
  // Forward arm reaching clip-on handlebars
  plot.line(14, 5 + rY, 17, 7 + rY, palette.riderJacket);
  plot.px(17, 7 + rY, palette.tire); // riding glove
  // Full-face aerodynamic helmet + tinted visor + visor specular
  plot.rect(15, 2 + rY, 4, 3, palette.riderHelmet);
  plot.rect(16, 1 + rY, 3, 1, palette.riderHelmetRim);
  plot.rect(18, 3 + rY, 2, 1, palette.riderVisor);
  plot.px(19, 2 + rY, palette.riderVisorGlint);

  displayCtx.imageSmoothingEnabled = false;
  displayCtx.drawImage(bufferCanvas, 0, 0, widthVpx, heightVpx, destX, destY, destW, destH);
}

// 2) SAIGON STREET SCOOTER / COMMUTER BIKE (20x14 vpx)
const SCOOTER_BODY_PALETTES_DARK: readonly (readonly [string, string])[] = [
  ['#2B7A78', '#4EA5A2'], // teal
  ['#C8BC9E', '#E4DAC2'], // warm cream
  ['#334E6E', '#58789E'], // navy
  ['#8A3B4C', '#B5586B'], // muted burgundy
  ['#567354', '#7B9B78'], // Saigon sage
];

const SCOOTER_BODY_PALETTES_LIGHT: readonly (readonly [string, string])[] = [
  ['#246E6C', '#459996'],
  ['#D6C7AA', '#EFE5D0'],
  ['#2C4461', '#4E6D91'],
  ['#853546', '#B05266'],
  ['#4E6B4C', '#71916E'],
];

function drawSaigonScooter(
  displayCtx: CanvasRenderingContext2D,
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  vehicle: TrafficVehicle,
  tireY: number,
  pxSize: number,
  palette: FooterPixelPalette
) {
  const { widthVpx, heightVpx, anchorYOffsetVpx } = VEHICLE_SPECS.scooter;
  const destW = widthVpx * pxSize;
  const destH = heightVpx * pxSize;
  const destX = Math.round(vehicle.x - destW * 0.5);
  const destY = Math.round(tireY - anchorYOffsetVpx * pxSize);

  const schemes = palette.isDark ? SCOOTER_BODY_PALETTES_DARK : SCOOTER_BODY_PALETTES_LIGHT;
  const [bodyColor, bodyHi] = schemes[vehicle.variant % schemes.length];

  drawGroundShadow(displayCtx, vehicle.x, tireY, 8.5, pxSize, palette);
  if (palette.isDark) {
    drawHeadlightBeam(
      displayCtx,
      destX + 17 * pxSize,
      destY + 6 * pxSize,
      20,
      2.6,
      0.14,
      pxSize,
      palette
    );
    drawTaillightGlow(displayCtx, destX + 2 * pxSize, destY + 7 * pxSize, pxSize, palette);
  }

  ensureSpriteBufferSize(bufferCanvas);
  bufferCtx.clearRect(0, 0, widthVpx, heightVpx);
  const plot = createBufferPlotter(bufferCtx);

  // Compact wheels (bottom y = 13)
  drawWheelR2(plot, 4, 11, vehicle.wheelPhase, palette);
  drawWheelR2(plot, 15, 11, vehicle.wheelPhase + 0.7, palette);

  // Step-through chassis, rear cowl & front leg shield
  plot.rect(6, 10, 7, 2, palette.motoMetal);
  plot.rect(2, 7, 7, 3, bodyColor);
  plot.rect(3, 7, 5, 1, bodyHi);
  plot.rect(13, 6, 3, 5, bodyColor);
  plot.rect(14, 6, 2, 1, bodyHi);
  plot.rect(14, 9, 3, 1, bodyColor); // front fender

  // Seat, handlebars, headlight & taillight
  plot.rect(4, 6, 5, 1, palette.tire);
  plot.rect(13, 5, 2, 1, palette.motoMetalLight);
  plot.px(16, 6, palette.headlightBulb);
  plot.px(2, 7, palette.taillightBright);

  // Upright casual Saigon scooter rider
  plot.rect(6, 6, 3, 3, palette.riderPants);
  plot.rect(9, 8, 2, 2, palette.riderPants);
  plot.rect(7, 3, 3, 4, palette.riderJacket);
  plot.px(8, 3, palette.riderJacketRim);
  plot.line(10, 4, 13, 5, palette.riderJacket);
  plot.px(9, 2, palette.riderSkin);
  plot.rect(8, 0, 3, 2, vehicle.variant % 2 === 0 ? palette.riderHelmet : bodyHi);

  displayCtx.imageSmoothingEnabled = false;
  displayCtx.drawImage(bufferCanvas, 0, 0, widthVpx, heightVpx, destX, destY, destW, destH);
}

// 3) COMPACT URBAN SEDAN / SAIGON EMERALD TAXI (34x15 vpx)
function drawSaigonSedan(
  displayCtx: CanvasRenderingContext2D,
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  vehicle: TrafficVehicle,
  tireY: number,
  pxSize: number,
  palette: FooterPixelPalette
) {
  const { widthVpx, heightVpx, anchorYOffsetVpx } = VEHICLE_SPECS.sedan;
  const destW = widthVpx * pxSize;
  const destH = heightVpx * pxSize;
  const destX = Math.round(vehicle.x - destW * 0.5);
  const destY = Math.round(tireY - anchorYOffsetVpx * pxSize);

  const isTaxi = vehicle.variant % 3 === 2;
  const isWhite = vehicle.variant % 3 === 0;

  let lowerColor: string;
  let upperColor: string;
  let shadeColor: string;

  if (isTaxi) {
    lowerColor = palette.taxiGreen;
    upperColor = palette.isDark ? '#D4DCE3' : '#EEF2F6';
    shadeColor = palette.taxiGreenDark;
  } else if (isWhite) {
    lowerColor = palette.isDark ? '#BCC6D1' : '#E2E7ED';
    upperColor = palette.isDark ? '#D2DCE6' : '#F3F6F9';
    shadeColor = palette.isDark ? '#7B8896' : '#A6B1BD';
  } else {
    lowerColor = palette.isDark ? '#687787' : '#8593A3';
    upperColor = palette.isDark ? '#8191A3' : '#A2B0BF';
    shadeColor = palette.isDark ? '#455261' : '#627080';
  }

  drawGroundShadow(displayCtx, vehicle.x, tireY, 15.5, pxSize, palette);
  if (palette.isDark) {
    drawHeadlightBeam(
      displayCtx,
      destX + 33 * pxSize,
      destY + 9 * pxSize,
      26,
      3.2,
      0.16,
      pxSize,
      palette
    );
    drawTaillightGlow(displayCtx, destX + 1 * pxSize, destY + 8 * pxSize, pxSize, palette);
  }

  ensureSpriteBufferSize(bufferCanvas);
  bufferCtx.clearRect(0, 0, widthVpx, heightVpx);
  const plot = createBufferPlotter(bufferCtx);

  // Main car lower body & hood/trunk profile
  plot.rect(1, 7, 32, 5, lowerColor);
  plot.rect(2, 6, 29, 1, upperColor);
  plot.rect(1, 11, 32, 1, shadeColor);
  // Subtle bumpers
  plot.rect(0, 9, 2, 2, palette.motoMetal);
  plot.rect(32, 9, 2, 2, palette.motoMetal);

  // Cabin roof & pillars
  plot.rect(8, 2, 14, 1, upperColor);
  plot.rect(7, 3, 17, 4, upperColor);
  plot.line(6, 6, 8, 3, upperColor);
  plot.line(22, 3, 25, 6, upperColor);

  // Tinted cabin windows + diagonal glint pixels
  plot.rect(9, 3, 6, 3, palette.glassDark);
  plot.rect(16, 3, 6, 3, palette.glassDark);
  plot.px(10, 3, palette.glassGlint);
  plot.px(17, 3, palette.glassGlint);
  plot.px(18, 4, palette.glassGlint);

  // Saigon Taxi glowing roof sign + white/green door accent
  if (isTaxi) {
    plot.rect(13, 0, 5, 2, palette.taxiRoofSign);
    plot.px(14, 0, palette.headlightBulb);
    plot.rect(3, 8, 27, 1, upperColor);
  } else {
    plot.rect(14, 8, 2, 1, shadeColor); // door handle
  }

  // Headlights & red taillights
  plot.rect(31, 8, 2, 2, palette.headlightBulb);
  plot.rect(1, 8, 2, 2, palette.taillightBright);

  // Dark wheel arches + spinning wheels (bottom y = 14)
  plot.rect(5, 10, 6, 3, palette.tire);
  plot.rect(23, 10, 6, 3, palette.tire);
  drawWheelR2(plot, 8, 12, vehicle.wheelPhase, palette);
  drawWheelR2(plot, 26, 12, vehicle.wheelPhase + 0.5, palette);

  displayCtx.imageSmoothingEnabled = false;
  displayCtx.drawImage(bufferCanvas, 0, 0, widthVpx, heightVpx, destX, destY, destW, destH);
}

// 4) ICONIC GREEN SAIGON CITY BUS 51B (54x21 vpx)
function drawSaigonCityBus(
  displayCtx: CanvasRenderingContext2D,
  bufferCanvas: HTMLCanvasElement,
  bufferCtx: CanvasRenderingContext2D,
  vehicle: TrafficVehicle,
  tireY: number,
  pxSize: number,
  palette: FooterPixelPalette
) {
  const { widthVpx, heightVpx, anchorYOffsetVpx } = VEHICLE_SPECS.bus;
  const destW = widthVpx * pxSize;
  const destH = heightVpx * pxSize;
  const destX = Math.round(vehicle.x - destW * 0.5);
  const destY = Math.round(tireY - anchorYOffsetVpx * pxSize);

  drawGroundShadow(displayCtx, vehicle.x, tireY, 25.5, pxSize, palette);
  if (palette.isDark) {
    drawHeadlightBeam(
      displayCtx,
      destX + 53 * pxSize,
      destY + 15 * pxSize,
      30,
      3.8,
      0.17,
      pxSize,
      palette
    );
    drawTaillightGlow(displayCtx, destX + 1 * pxSize, destY + 14 * pxSize, pxSize, palette);
  }

  ensureSpriteBufferSize(bufferCanvas);
  bufferCtx.clearRect(0, 0, widthVpx, heightVpx);
  const plot = createBufferPlotter(bufferCtx);

  // Bus roof AC units + main tall transit silhouette
  plot.rect(10, 0, 12, 2, palette.busRoof);
  plot.rect(28, 0, 10, 2, palette.busRoof);
  plot.rect(2, 2, 49, 1, palette.busRoof);

  // Upper cream band + iconic Saigon transit green lower hull
  plot.rect(1, 3, 51, 8, palette.busCream);
  plot.rect(1, 11, 52, 6, palette.busGreen);
  plot.rect(1, 15, 52, 2, palette.busGreenDark);
  // Crisp Saigon cream mid-stripe along green side
  plot.rect(2, 12, 49, 1, palette.busCream);

  // Front windshield + amber LED route board ("51B")
  plot.rect(47, 4, 5, 7, palette.busWindowGlass);
  plot.px(48, 5, palette.busWindowGlint);
  plot.px(49, 6, palette.busWindowGlint);
  plot.rect(47, 3, 4, 1, palette.busRouteLed);

  // 5 Passenger windows (warm glowing cabin in Dark mode, reflective glass in Light mode)
  const winStarts = [4, 12, 20, 28, 36];
  for (let i = 0; i < winStarts.length; i++) {
    const wx = winStarts[i];
    if (palette.isDark) {
      plot.rect(wx, 4, 6, 6, palette.busWindowWarm);
      plot.rect(wx + 1, 5, 4, 4, palette.busWindowLit);
      // Subtle passenger silhouettes in alternating windows
      if (i % 2 === 0) {
        plot.rect(wx + 2, 7, 2, 3, palette.tire);
      }
    } else {
      plot.rect(wx, 4, 6, 6, palette.busWindowGlass);
      plot.px(wx + 1, 5, palette.busWindowGlint);
      plot.px(wx + 2, 6, palette.busWindowGlint);
    }
  }

  // Front folding transit door seam
  plot.rect(43, 5, 3, 11, palette.busGreenDark);
  plot.rect(44, 5, 1, 5, palette.isDark ? palette.busWindowWarm : palette.busWindowGlass);

  // Amber roof marker lights, dual headlights & red rear brake lights
  plot.px(51, 2, palette.busRouteLed);
  plot.px(2, 2, palette.taillightBright);
  plot.rect(51, 14, 2, 2, palette.headlightBulb);
  plot.rect(1, 13, 2, 2, palette.taillightBright);

  // Bumpers
  plot.rect(0, 16, 2, 2, palette.motoMetal);
  plot.rect(52, 16, 2, 2, palette.motoMetal);

  // Heavy bus wheels (radius 3, bottom y = 20)
  plot.rect(8, 15, 8, 4, palette.tire);
  plot.rect(37, 15, 8, 4, palette.tire);
  drawWheelR3(plot, 12, 17, vehicle.wheelPhase, palette);
  drawWheelR3(plot, 41, 17, vehicle.wheelPhase + 0.6, palette);

  displayCtx.imageSmoothingEnabled = false;
  displayCtx.drawImage(bufferCanvas, 0, 0, widthVpx, heightVpx, destX, destY, destW, destH);
}

function drawWindStreaks(
  ctx: CanvasRenderingContext2D,
  layout: FooterParallaxLayout,
  sim: FooterTrafficSimulation,
  palette: FooterPixelPalette
) {
  const { width, roadTopY, roadActiveH, pixelSize } = layout;
  const [wr, wg, wb] = palette.windStreakRgb;
  const streakCount = width < MOBILE_BREAKPOINT ? 6 : 11;
  const speedScale = getRoadSpeedScale(width);
  const speedBoost = sim.hero.surging ? 1.35 : 1.0;

  for (let i = 0; i < streakCount; i++) {
    const laneBandY = roadTopY + pixelSize * 2 + hash2(i, 71) * (roadActiveH - pixelSize * 5);
    const speed = (265 + hash2(i, 83) * 150) * speedScale * speedBoost;
    const len = (6 + Math.floor(hash2(i, 97) * 9)) * pixelSize;
    const span = width + len + 80;
    const rawX = width + 40 - posMod(sim.simTime * speed + hash2(i, 109) * span, span);
    const sx = Math.round(rawX / pixelSize) * pixelSize;
    const sy = Math.round(laneBandY / pixelSize) * pixelSize;

    // Emphasize speed lines near the overtaking hero motorbike
    const nearHero = Math.abs(sx - sim.hero.x) < 160 ? 1.45 : 0.8;
    const baseAlpha = (palette.isDark ? 0.14 : 0.24) * nearHero;
    ctx.fillStyle = `rgba(${wr}, ${wg}, ${wb}, ${Math.min(0.42, baseAlpha).toFixed(3)})`;
    ctx.fillRect(sx, sy, len, Math.max(1, Math.round(pixelSize * 0.5)));
  }
}

// == LAYER 5: AMBIENT BREEZE PARTICLES ====================

const DARK_PARTICLE_COUNT = 20;
const LIGHT_PARTICLE_COUNT = 14;

function drawAtmosphericParticles(
  ctx: CanvasRenderingContext2D,
  layout: FooterParallaxLayout,
  palette: FooterPixelPalette,
  worldScrollPx: number,
  time: number
) {
  const { width, height, safeContactBottom, roadTopY, pixelSize } = layout;
  const pxUnit = pixelSize;
  const bandTop = Math.max(0, safeContactBottom - 24);
  const bandBottom = Math.min(height - 16, roadTopY + layout.roadActiveH * 0.65);
  const bandH = Math.max(40, bandBottom - bandTop);

  if (palette.isDark) {
    // Evening fireflies / golden motes drifting leftward on the night riding breeze
    for (let i = 0; i < DARK_PARTICLE_COUNT; i++) {
      const seedX = hash2(i, 13) * (width + 64);
      const speedFactor = 0.28 + hash2(i, 29) * 0.34;
      const x = width + 32 - posMod(seedX + worldScrollPx * speedFactor, width + 64);
      const baseY = bandTop + hash2(i, 41) * bandH;
      const phase = hash2(i, 47) * Math.PI * 2;
      const y = baseY + Math.sin(time * (1.2 + hash2(i, 59) * 0.8) + phase) * 8;
      if (y < 0 || y > height) continue;

      const blink = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * (1.1 + hash2(i, 73)) + phase), 2);
      if (blink < 0.12) continue;

      const sx = Math.round(x / pxUnit) * pxUnit;
      const sy = Math.round(y / pxUnit) * pxUnit;
      const color = palette.fireflyColors[i % palette.fireflyColors.length];

      ctx.save();
      if (blink > 0.55) {
        ctx.globalAlpha = blink * 0.22;
        ctx.fillStyle = color;
        ctx.fillRect(sx - pxUnit, sy, pxUnit * 3, pxUnit);
        ctx.fillRect(sx, sy - pxUnit, pxUnit, pxUnit * 3);
      }
      ctx.globalAlpha = Math.min(0.88, blink * 0.82);
      ctx.fillStyle = color;
      ctx.fillRect(sx, sy, pxUnit, pxUnit);
      ctx.restore();
    }
    return;
  }

  // Light mode: sunlit tropical pixel leaves drifting briskly leftward on the street breeze
  for (let i = 0; i < LIGHT_PARTICLE_COUNT; i++) {
    const seedX = hash2(i, 19) * (width + 80);
    const speedFactor = 0.48 + hash2(i, 37) * 0.42;
    const x = width + 40 - posMod(seedX + worldScrollPx * speedFactor, width + 80);
    const cycle = posMod(time * (0.14 + hash2(i, 53) * 0.08) + hash2(i, 71), 1);
    const flutter = Math.sin(time * (3.2 + hash2(i, 83)) + i * 2.1) * 6;
    const y = bandTop + cycle * bandH + flutter;
    if (y < 0 || y > height) continue;

    const fade = Math.min(1, cycle / 0.14, (1 - cycle) / 0.18);
    const alpha = 0.78 * fade;
    if (alpha < 0.08) continue;

    const sx = Math.round(x / pxUnit) * pxUnit;
    const sy = Math.round(y / pxUnit) * pxUnit;
    const horizontal = Math.sin(time * 4.5 + i * 1.7) >= 0;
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

// == LAYER 6: WCAG AA COSINE READABILITY SCRIM ============

export interface ReadabilityScrimBands {
  skylineFadeStart: number;
  roofGuardStart: number;
  roofGuardEnd: number;
  topFadeStart: number;
  topFadeEnd: number;
  colophonFadeStart: number;
  colophonFadeEnd: number;
}

export function computeReadabilityScrimBands(metrics: FooterSceneMetrics): ReadabilityScrimBands {
  const { height } = metrics;
  const layout = computeFooterParallaxLayout(metrics);
  const { safeContactBottom, safeColophonTop, corridorH } = layout;

  const topFadeStart = Math.max(0, safeContactBottom - 8);
  const topFadeSpan = Math.min(64, Math.max(24, corridorH * 0.42));
  const topFadeEnd = Math.max(
    topFadeStart + 16,
    Math.min(safeColophonTop - 36, safeContactBottom + topFadeSpan)
  );

  // Open skyline window above midstreet treetops/rooftops so Bitexco, Landmark 81, and
  // Petronas Twin Towers remain unmistakably visible while keeping >= 4.5:1 WCAG AA contrast,
  // then smoothly ramping back to full textVeil over the higher-contrast colonial rooftops.
  const skylineFadeStart = clamp(
    layout.skylineDrawY - 16,
    16,
    Math.max(16, topFadeStart - 40)
  );
  const roofGuardStart = clamp(
    layout.streetDrawY + Math.round(layout.streetTileH * 0.11),
    skylineFadeStart + 12,
    Math.max(skylineFadeStart + 12, topFadeStart - 16)
  );
  const roofGuardEnd = clamp(
    layout.streetDrawY + Math.round(layout.streetTileH * 0.26),
    roofGuardStart + 14,
    topFadeStart
  );

  const colophonFadeStart = Math.max(topFadeEnd + 12, safeColophonTop - 10);
  const colophonFadeEnd = Math.min(
    height,
    Math.max(colophonFadeStart + 18, safeColophonTop + 22)
  );

  return {
    skylineFadeStart,
    roofGuardStart,
    roofGuardEnd,
    topFadeStart,
    topFadeEnd,
    colophonFadeStart,
    colophonFadeEnd,
  };
}

/**
 * Evaluates the smooth vertical readability scrim opacity in [0, 1] at CSS `y`
 * across the top border, open distant-skyline band, colonial roof guard, and
 * open corridor cosine feather.
 */
export function sampleTopScrimAlpha(
  y: number,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette
): number {
  const bands = computeReadabilityScrimBands(metrics);
  const skyVeil = palette.skylineScrimAlpha;
  const textVeil = palette.scrimAlpha;

  if (y <= 0) return 1;
  if (y < bands.skylineFadeStart) {
    const t = y / Math.max(1, bands.skylineFadeStart);
    const ease = 0.5 * (1 + Math.cos(Math.PI * t));
    return skyVeil + (1 - skyVeil) * ease;
  }
  if (y <= bands.roofGuardStart) {
    return skyVeil;
  }
  if (y < bands.roofGuardEnd) {
    const t = (y - bands.roofGuardStart) / Math.max(1, bands.roofGuardEnd - bands.roofGuardStart);
    const ease = 0.5 * (1 - Math.cos(Math.PI * t));
    return skyVeil + (textVeil - skyVeil) * ease;
  }
  if (y <= bands.topFadeStart) {
    return textVeil;
  }
  if (y < bands.topFadeEnd) {
    const t = (y - bands.topFadeStart) / Math.max(1, bands.topFadeEnd - bands.topFadeStart);
    const ease = 0.5 * (1 + Math.cos(Math.PI * t));
    return textVeil * ease;
  }
  return 0;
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
  const skyVeil = palette.skylineScrimAlpha;
  const {
    skylineFadeStart,
    roofGuardStart,
    roofGuardEnd,
    topFadeStart,
    topFadeEnd,
    colophonFadeStart,
    colophonFadeEnd,
  } = computeReadabilityScrimBands(metrics);

  // 1) Top & Contact Ledger veil:
  //    - Smooth C1 cosine melt from solid --bg (y=0) into gentle skyline veil (0.50 Dark / 0.56 Light)
  //    - Calm open window over distant HCMC–KL towers (Bitexco, Landmark 81, Petronas)
  //    - Smooth cosine ramp back to full textVeil across treetops/colonial roofs behind Phone row
  //    - Smooth 5-stop C1 cosine feather down to 0% into open scenic street corridor
  const safeTopEnd = Math.max(1, topFadeEnd);
  const topGrad = ctx.createLinearGradient(0, 0, 0, safeTopEnd);
  let lastStop = -1;
  const addTopStop = (y: number, alpha: number) => {
    const pos = clamp(y / safeTopEnd, 0, 1);
    if (pos <= lastStop + 1e-4 && lastStop >= 0) return;
    lastStop = pos;
    topGrad.addColorStop(pos, rgba(alpha));
  };

  const entrySteps = 4;
  for (let k = 0; k <= entrySteps; k++) {
    const t = k / entrySteps;
    const ease = 0.5 * (1 + Math.cos(Math.PI * t));
    addTopStop(skylineFadeStart * t, skyVeil + (1 - skyVeil) * ease);
  }

  addTopStop(roofGuardStart, skyVeil);

  const guardSteps = 4;
  for (let k = 1; k <= guardSteps; k++) {
    const t = k / guardSteps;
    const ease = 0.5 * (1 - Math.cos(Math.PI * t));
    const y = roofGuardStart + (roofGuardEnd - roofGuardStart) * t;
    addTopStop(y, skyVeil + (textVeil - skyVeil) * ease);
  }

  addTopStop(topFadeStart, textVeil);

  const topFeatherSteps = 5;
  for (let k = 1; k <= topFeatherSteps; k++) {
    const t = k / topFeatherSteps;
    const ease = 0.5 * (1 + Math.cos(Math.PI * t));
    const y = topFadeStart + (topFadeEnd - topFadeStart) * t;
    addTopStop(y, textVeil * ease);
  }

  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, Math.ceil(topFadeEnd));

  // 2) Colophon bar veil: smooth cosine ease reaching WCAG AA veil where text begins
  const colophonSpan = Math.max(1, height - colophonFadeStart);
  const colophonGrad = ctx.createLinearGradient(0, colophonFadeStart, 0, height);
  const colophonSteps = 5;
  for (let k = 0; k <= colophonSteps; k++) {
    const t = k / colophonSteps;
    const ease = 0.5 * (1 - Math.cos(Math.PI * t));
    const y = colophonFadeStart + (colophonFadeEnd - colophonFadeStart) * t;
    colophonGrad.addColorStop(
      clamp((y - colophonFadeStart) / colophonSpan, 0, 1),
      rgba(textVeil * ease)
    );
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
  time: number,
  simulation?: FooterTrafficSimulation | null,
  dt: number = 0
) {
  const { width, height } = metrics;
  if (width <= 0 || height <= 0) return;

  const palette = getFooterPalette(isDark);
  const layout = computeFooterParallaxLayout(metrics);

  const sim = simulation ?? createTrafficSimulation(metrics);
  syncTrafficSimulationViewport(sim, metrics);
  if (dt > 0) {
    stepTrafficSimulation(sim, dt);
  }
  const worldScrollPx = sim.worldScrollPx;

  // 1A) Base sky gradient + twinkling pixel stars/moon (Dark) or clouds (0.055x, Light)
  drawSkyAndCelestials(displayCtx, layout, palette, worldScrollPx, time);

  // 1B) Seamless horizontally tiled distant HCMC–KL skyline (0.125x)
  const skylineImg = getLoadedAsset(isDark ? 'skylineDark' : 'skylineLight');
  if (skylineImg) {
    drawTiledParallaxLayer(
      displayCtx,
      skylineImg,
      layout.skylineTileW,
      layout.skylineTileH,
      layout.skylineDrawY,
      width,
      worldScrollPx,
      SKYLINE_PARALLAX_FACTOR
    );
    const skylineBottom = layout.skylineDrawY + layout.skylineTileH;
    if (skylineBottom < layout.roadTopY) {
      displayCtx.fillStyle = palette.fallbackSkyline;
      displayCtx.fillRect(0, skylineBottom, width, layout.roadTopY - skylineBottom);
    }
  }

  // 2) Seamless horizontally tiled Saigon colonial street, trees, lamps & sidewalk (1.0x)
  const midstreetImg = getLoadedAsset(isDark ? 'midstreetDark' : 'midstreetLight');
  if (midstreetImg) {
    drawTiledParallaxLayer(
      displayCtx,
      midstreetImg,
      layout.streetTileW,
      layout.streetTileH,
      layout.streetDrawY,
      width,
      worldScrollPx,
      MIDSTREET_PARALLAX_FACTOR
    );

    if (palette.isDark) {
      drawDarkSidewalkAndWindowFx(displayCtx, layout, palette, worldScrollPx, time);
    }
  } else {
    // Graceful horizon band while WebP layers stream in
    displayCtx.fillStyle = palette.fallbackStreet;
    displayCtx.fillRect(0, Math.max(0, layout.roadTopY - 36), width, 36);
  }

  // 3) Crisp integer-pixel 2-lane asphalt road (1.0x)
  drawAsphaltRoad(displayCtx, layout, palette, worldScrollPx, Boolean(midstreetImg));

  // 4) Speed wind streaks + strictly Y-sorted Saigon traffic & Hero Sport Motorbike
  drawWindStreaks(displayCtx, layout, sim, palette);

  const [lane0Y, lane1Y] = layout.laneYs;
  const sorted = sortVehiclesByDepth(sim);
  for (const entity of sorted) {
    const tireY = Math.round(lane0Y + (lane1Y - lane0Y) * entity.laneY);
    if (entity.isHero) {
      drawHeroMotorbike(
        displayCtx,
        bufferCanvas,
        bufferCtx,
        sim.hero,
        tireY,
        layout.pixelSize,
        palette,
        time
      );
    } else if (entity.vehicle) {
      if (entity.vehicle.kind === 'bus') {
        drawSaigonCityBus(
          displayCtx,
          bufferCanvas,
          bufferCtx,
          entity.vehicle,
          tireY,
          layout.pixelSize,
          palette
        );
      } else if (entity.vehicle.kind === 'sedan') {
        drawSaigonSedan(
          displayCtx,
          bufferCanvas,
          bufferCtx,
          entity.vehicle,
          tireY,
          layout.pixelSize,
          palette
        );
      } else {
        drawSaigonScooter(
          displayCtx,
          bufferCanvas,
          bufferCtx,
          entity.vehicle,
          tireY,
          layout.pixelSize,
          palette
        );
      }
    }
  }

  // 5) Ambient fireflies (Dark) / sunlit leaves (Light) drifting with the riding breeze
  drawAtmosphericParticles(displayCtx, layout, palette, worldScrollPx, time);

  // 6) DOM-aligned WCAG AA cosine readability scrim over contact ledger and colophon
  paintReadabilityScrim(displayCtx, metrics, palette);

  // 7) Attenuated post-scrim warm streetlamp halos locked to midstreet lamp posts (Dark)
  if (midstreetImg && palette.isDark) {
    drawDarkLampHalos(displayCtx, layout, metrics, palette, worldScrollPx, time);
  }
}
