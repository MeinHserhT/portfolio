/* == Footer 16-bit Pixel Skyline Engine ===================
   Procedural offscreen integer-grid Canvas 2D renderer depicting
   an endless multi-layer parallax cycling journey linking
   Ho Chi Minh City (Ben Thanh Market, Bitexco, Landmark 81) and
   Kuala Lumpur (Petronas Twin Towers, KL Tower, Merdeka 118).

   Renders onto an integer virtual pixel buffer (3px desktop/tablet,
   2px mobile) blitted with imageSmoothingEnabled = false, then
   applies a DOM-measured vertical --bg readability scrim so all
   foreground contact links and colophon text pass WCAG AA (>= 4.5:1)
   across Dark and Light studio themes. */

export interface FooterPixelPalette {
  isDark: boolean;
  bg: string;
  bgRgb: readonly [number, number, number];
  scrimAlpha: number;
  skyStops: readonly [string, string, string, string];
  starDim: string;
  starBright: string;
  celestialMain: string;
  celestialGlow: string;
  celestialShadow: string;
  cloudTop: string;
  cloudMid: string;
  cloudBottom: string;
  farRidge: string;
  farTowerA: string;
  farTowerB: string;
  farWindow: string;
  midTowerDark: string;
  midTowerBase: string;
  midTowerLight: string;
  midTowerEdge: string;
  midRoofWarm: string;
  windowWarm: string;
  windowBright: string;
  windowCool: string;
  accent: string;
  accentBright: string;
  bridgeDeck: string;
  bridgePylon: string;
  bridgeCable: string;
  palmDark: string;
  palmLeaf: string;
  roadTop: string;
  roadSurface: string;
  roadTick: string;
  roadWall: string;
  railing: string;
  lampPost: string;
  lampBulb: string;
  lampHalo: string;
  waterBase: string;
  waterDeep: string;
  waterRipple: string;
  waterGlintWarm: string;
  waterGlintAccent: string;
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
  headlightBeam: string;
  roadShadow: string;
}

export const DARK_FOOTER_PALETTE: FooterPixelPalette = {
  isDark: true,
  bg: '#0B0E11',
  bgRgb: [11, 14, 17],
  scrimAlpha: 0.83,
  skyStops: ['#0B0E11', '#0E141D', '#131C2A', '#192536'],
  starDim: '#5B6A7A',
  starBright: '#B8C4D0',
  celestialMain: '#E6DEC8',
  celestialGlow: '#243245',
  celestialShadow: '#0F1620',
  cloudTop: '#1E2B3D',
  cloudMid: '#182333',
  cloudBottom: '#131C29',
  farRidge: '#131B26',
  farTowerA: '#172130',
  farTowerB: '#1D293B',
  farWindow: '#6E5A38',
  midTowerDark: '#1C2736',
  midTowerBase: '#253447',
  midTowerLight: '#2F4158',
  midTowerEdge: '#3E536E',
  midRoofWarm: '#6F3628',
  windowWarm: '#D9A44E',
  windowBright: '#F0C674',
  windowCool: '#6F8BA8',
  accent: '#E84A27',
  accentBright: '#FF7A59',
  bridgeDeck: '#273445',
  bridgePylon: '#384A61',
  bridgeCable: '#324359',
  palmDark: '#16202C',
  palmLeaf: '#203140',
  roadTop: '#334254',
  roadSurface: '#1E2733',
  roadTick: '#46586D',
  roadWall: '#151D27',
  railing: '#3A4B5E',
  lampPost: '#384759',
  lampBulb: '#F2CA7A',
  lampHalo: '#3B3527',
  waterBase: '#0F1824',
  waterDeep: '#0B121B',
  waterRipple: '#1F3044',
  waterGlintWarm: '#8C6C3A',
  waterGlintAccent: '#8F3523',
  bikeFrame: '#E84A27',
  bikeHighlight: '#FF7A59',
  bikeTire: '#0D1117',
  bikeRim: '#708296',
  bikeSpoke: '#4D5E70',
  riderHelmet: '#DCE3EB',
  riderHelmetRim: '#FFFFFF',
  riderSkin: '#C99B78',
  riderJersey: '#2E3B4B',
  riderJerseyRim: '#8FA2B8',
  riderShorts: '#161D26',
  riderBackLeg: '#8A6950',
  riderShoe: '#DCE3EB',
  headlightBeam: '#D4B77C',
  roadShadow: '#090D12',
};

export const LIGHT_FOOTER_PALETTE: FooterPixelPalette = {
  isDark: false,
  bg: '#F7F8FA',
  bgRgb: [247, 248, 250],
  scrimAlpha: 0.88,
  skyStops: ['#F7F8FA', '#F4EFE8', '#EFE0CD', '#E6CBB0'],
  starDim: '#F7F8FA',
  starBright: '#F7F8FA',
  celestialMain: '#FFF7E8',
  celestialGlow: '#F2D8B8',
  celestialShadow: '#EFE0CD',
  cloudTop: '#FFFFFF',
  cloudMid: '#EEF0F3',
  cloudBottom: '#E4D0BA',
  farRidge: '#CDD5DF',
  farTowerA: '#BAC5D1',
  farTowerB: '#A6B3C2',
  farWindow: '#EDE4D5',
  midTowerDark: '#69798A',
  midTowerBase: '#7D8D9E',
  midTowerLight: '#93A2B2',
  midTowerEdge: '#DCE2E9',
  midRoofWarm: '#B3573E',
  windowWarm: '#F5E4C3',
  windowBright: '#FFF5E1',
  windowCool: '#BAC7D4',
  accent: '#C43414',
  accentBright: '#DE5435',
  bridgeDeck: '#6A7887',
  bridgePylon: '#5A6978',
  bridgeCable: '#8A98A6',
  palmDark: '#5F6F7C',
  palmLeaf: '#738591',
  roadTop: '#8896A4',
  roadSurface: '#63717F',
  roadTick: '#B3BFC9',
  roadWall: '#4F5D6B',
  railing: '#52606E',
  lampPost: '#4A5866',
  lampBulb: '#FFF2D6',
  lampHalo: '#EEDCC4',
  waterBase: '#95A4B3',
  waterDeep: '#8393A3',
  waterRipple: '#B9C4CF',
  waterGlintWarm: '#F5E4CA',
  waterGlintAccent: '#D17C68',
  bikeFrame: '#C43414',
  bikeHighlight: '#E35736',
  bikeTire: '#202831',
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
  headlightBeam: '#F7F8FA',
  roadShadow: '#465360',
};

export interface FooterSceneMetrics {
  width: number;
  height: number;
  contactBottom: number;
  colophonTop: number;
}

export interface FooterSceneLayout {
  pixelSize: number;
  gridW: number;
  gridH: number;
  colophonY: number;
  waterTopY: number;
  roadY: number;
  cyclistX: number;
}

// World loop widths in virtual pixels (repeats seamlessly across any viewport width)
export const WORLD_LOOP_WIDTH = 420;
const FAR_LOOP_WIDTH = 300;
const CLOUD_LOOP_WIDTH = 360;
const ROAD_LOOP_WIDTH = 64;

// Calm lo-fi parallax pacing (CSS px/s for foreground deck)
export const FOREGROUND_SPEED_CSS_PX_PER_SEC = 16;
const MID_SKYLINE_SPEED_FACTOR = 0.34;
const FAR_SKYLINE_SPEED_FACTOR = 0.16;
const CLOUD_SPEED_FACTOR = 0.08;
const CYCLIST_FPS = 10.5;

// Composed static frame used when prefers-reduced-motion: reduce is active:
// centers the Saigon (Bitexco, Landmark 81) -> Bridge -> KL (Petronas, KL Tower) transition.
export const STATIC_SCENE_TIME = 18.4;

const MOBILE_BREAKPOINT = 640;
const DESKTOP_BREAKPOINT = 1024;

export function getFooterPalette(isDark: boolean): FooterPixelPalette {
  return isDark ? DARK_FOOTER_PALETTE : LIGHT_FOOTER_PALETTE;
}

export function computeFooterSceneLayout(metrics: FooterSceneMetrics): FooterSceneLayout {
  const pixelSize = metrics.width < MOBILE_BREAKPOINT ? 2 : 3;
  const gridW = Math.max(1, Math.ceil(metrics.width / pixelSize));
  const gridH = Math.max(1, Math.ceil(metrics.height / pixelSize));

  const fallbackColophon = Math.max(metrics.height - 92, metrics.height * 0.78);
  const rawColophonTop = metrics.colophonTop > 0 ? metrics.colophonTop : fallbackColophon;
  const colophonY = Math.min(gridH - 6, Math.max(24, Math.round(rawColophonTop / pixelSize)));

  // Visible shimmering river band right above the colophon border
  const openRiverRows = pixelSize === 2 ? 7 : 9;
  const waterTopY = Math.max(18, colophonY - openRiverRows);
  const roadY = Math.max(14, waterTopY - 4);

  const cyclistRatio =
    metrics.width < MOBILE_BREAKPOINT
      ? 0.5
      : metrics.width < DESKTOP_BREAKPOINT
        ? 0.34
        : 0.3;
  const cyclistX = Math.round(gridW * cyclistRatio);

  return {
    pixelSize,
    gridW,
    gridH,
    colophonY,
    waterTopY,
    roadY,
    cyclistX,
  };
}

function posMod(value: number, mod: number): number {
  return ((value % mod) + mod) % mod;
}

function hash2(a: number, b: number): number {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

interface ReflectionSpot {
  x: number;
  width: number;
  color: string;
  strength: number;
}

// Helper to draw integer-snapped pixels cleanly on the virtual pixel buffer
function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

// Crisp Bresenham 1px pixel line (used for cable-stayed bridge cables & bike frame tubes)
function pixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const sx = ix0 < ix1 ? 1 : -1;
  const dy = -Math.abs(iy1 - iy0);
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx + dy;

  ctx.fillStyle = color;
  while (true) {
    ctx.fillRect(ix0, iy0, 1, 1);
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
}

// == 1. SKY & CELESTIAL LAYER =============================
function drawSkyAndCelestials(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  time: number
) {
  const { gridW, waterTopY } = layout;
  const [s0, s1, s2, s3] = palette.skyStops;

  // Base vertical sky bands with subtle 2px ordered dither seams for authentic 16-bit feel
  const band1 = Math.round(waterTopY * 0.42);
  const band2 = Math.round(waterTopY * 0.68);
  const band3 = Math.round(waterTopY * 0.85);

  rect(ctx, 0, 0, gridW, band1, s0);
  rect(ctx, 0, band1, gridW, band2 - band1, s1);
  rect(ctx, 0, band2, gridW, band3 - band2, s2);
  rect(ctx, 0, band3, gridW, waterTopY - band3 + 1, s3);

  const ditherSeam = (seamY: number, upper: string, lower: string) => {
    for (let x = 0; x < gridW; x += 2) {
      px(ctx, x, seamY - 1, lower);
      px(ctx, x + 1, seamY, upper);
    }
    for (let x = 1; x < gridW; x += 4) {
      px(ctx, x, seamY - 2, lower);
      px(ctx, x + 2, seamY + 1, upper);
    }
  };
  ditherSeam(band1, s0, s1);
  ditherSeam(band2, s1, s2);
  ditherSeam(band3, s2, s3);

  if (palette.isDark) {
    // Sparse gently twinkling 1px stars across the middle-to-upper sky
    const starMinY = Math.max(6, Math.round(waterTopY * 0.16));
    const starMaxY = Math.max(starMinY + 8, Math.round(waterTopY * 0.72));
    const starCols = Math.max(18, Math.floor(gridW / 10));
    for (let i = 0; i < starCols; i++) {
      const sx = Math.floor(hash2(i, 11) * gridW);
      const sy = starMinY + Math.floor(hash2(i, 23) * (starMaxY - starMinY));
      const phase = hash2(i, 37) * Math.PI * 2;
      const pulse = Math.sin(time * (0.65 + hash2(i, 51) * 0.6) + phase);
      if (pulse > -0.35) {
        px(ctx, sx, sy, pulse > 0.45 ? palette.starBright : palette.starDim);
      }
    }

    // Quiet pixel crescent moon tucked cleanly in the upper-center night sky
    const moonX = Math.round(gridW * 0.44);
    const moonY = Math.max(10, Math.min(waterTopY - 24, layout.roadY - 76));
    if (moonY + 9 < waterTopY) {
      // Soft glow ring
      rect(ctx, moonX + 1, moonY - 1, 6, 10, palette.celestialGlow);
      rect(ctx, moonX - 1, moonY + 1, 10, 6, palette.celestialGlow);
      // Full moon disk
      rect(ctx, moonX + 2, moonY, 4, 8, palette.celestialMain);
      rect(ctx, moonX + 1, moonY + 1, 6, 6, palette.celestialMain);
      rect(ctx, moonX, moonY + 2, 8, 4, palette.celestialMain);
      // Crescent cutout
      rect(ctx, moonX + 3, moonY + 1, 5, 5, palette.celestialShadow);
      rect(ctx, moonX + 4, moonY, 4, 6, palette.celestialShadow);
    }
  } else {
    // Soft warm dawn sun resting near the horizon on the right-center sky
    const sunX = Math.round(gridW * 0.78);
    const sunY = Math.max(12, waterTopY - 34);
    // Warm diffused halo
    rect(ctx, sunX - 3, sunY - 1, 15, 11, palette.celestialGlow);
    rect(ctx, sunX - 1, sunY - 3, 11, 15, palette.celestialGlow);
    // Crisp morning sun disc
    rect(ctx, sunX + 1, sunY - 1, 7, 11, palette.celestialMain);
    rect(ctx, sunX - 1, sunY + 1, 11, 7, palette.celestialMain);
    rect(ctx, sunX, sunY, 9, 9, palette.celestialMain);
  }
}

// == 2. LAYERED PIXEL CLOUDS ==============================
const CLOUD_SPRITES: readonly { x: number; yOffset: number; w: number; h: number }[] = [
  { x: 18, yOffset: 54, w: 34, h: 7 },
  { x: 96, yOffset: 42, w: 26, h: 6 },
  { x: 174, yOffset: 62, w: 40, h: 8 },
  { x: 256, yOffset: 46, w: 28, h: 6 },
  { x: 312, yOffset: 58, w: 32, h: 7 },
];

function drawClouds(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  scrollPx: number
) {
  const { gridW, roadY } = layout;
  const offset = posMod(scrollPx * CLOUD_SPEED_FACTOR, CLOUD_LOOP_WIDTH);
  const startTile = -Math.ceil(offset / CLOUD_LOOP_WIDTH) - 1;
  const endTile = Math.ceil((gridW + offset) / CLOUD_LOOP_WIDTH) + 1;

  for (let tile = startTile; tile <= endTile; tile++) {
    const baseX = tile * CLOUD_LOOP_WIDTH - offset;
    for (const c of CLOUD_SPRITES) {
      const cx = Math.round(baseX + c.x);
      if (cx + c.w < -4 || cx > gridW + 4) continue;
      const cy = roadY - c.yOffset;
      if (cy + c.h < 0) continue;

      // Sculpted 3-tone 16-bit cumulus silhouette
      rect(ctx, cx + 4, cy, c.w - 10, 2, palette.cloudTop);
      rect(ctx, cx + Math.floor(c.w * 0.25), cy - 2, Math.floor(c.w * 0.4), 2, palette.cloudTop);
      rect(ctx, cx + 2, cy + 2, c.w - 4, c.h - 4, palette.cloudMid);
      rect(ctx, cx, cy + c.h - 3, c.w, 2, palette.cloudMid);
      rect(ctx, cx + 1, cy + c.h - 1, c.w - 2, 1, palette.cloudBottom);
    }
  }
}

// == 3. FAR HORIZON & DISTANT TOWERS ======================
const FAR_TOWERS: readonly { x: number; w: number; h: number; shade: 0 | 1; spire?: number }[] = [
  { x: 4, w: 12, h: 24, shade: 0 },
  { x: 19, w: 9, h: 31, shade: 1 },
  { x: 31, w: 14, h: 19, shade: 0 },
  { x: 52, w: 10, h: 36, shade: 1, spire: 4 },
  { x: 66, w: 15, h: 22, shade: 0 },
  { x: 88, w: 11, h: 29, shade: 0 },
  { x: 104, w: 13, h: 38, shade: 1 },
  { x: 124, w: 9, h: 21, shade: 0 },
  { x: 146, w: 14, h: 26, shade: 1 },
  { x: 168, w: 11, h: 18, shade: 0 },
  { x: 186, w: 12, h: 33, shade: 1, spire: 5 },
  { x: 204, w: 16, h: 25, shade: 0 },
  { x: 226, w: 10, h: 40, shade: 1 },
  { x: 242, w: 13, h: 28, shade: 0 },
  { x: 262, w: 12, h: 34, shade: 1 },
  { x: 279, w: 14, h: 20, shade: 0 },
];

function drawFarSkyline(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  scrollPx: number
) {
  const { gridW, roadY } = layout;
  const offset = posMod(scrollPx * FAR_SKYLINE_SPEED_FACTOR, FAR_LOOP_WIDTH);
  const baseY = roadY - 1;
  const startTile = -1;
  const endTile = Math.ceil((gridW + offset) / FAR_LOOP_WIDTH) + 1;

  // Low rolling atmospheric haze / mountain contour
  for (let x = 0; x < gridW; x += 2) {
    const worldX = x + offset * 0.6;
    const hill =
      6 +
      Math.round(
        Math.sin(worldX * 0.025) * 4 + Math.sin(worldX * 0.06 + 1.4) * 2
      );
    rect(ctx, x, baseY - hill, 2, hill + 1, palette.farRidge);
  }

  for (let tile = startTile; tile <= endTile; tile++) {
    const baseX = Math.round(tile * FAR_LOOP_WIDTH - offset);
    for (const b of FAR_TOWERS) {
      const bx = baseX + b.x;
      if (bx + b.w < -2 || bx > gridW + 2) continue;
      const fill = b.shade === 0 ? palette.farTowerA : palette.farTowerB;
      rect(ctx, bx, baseY - b.h, b.w, b.h, fill);
      if (b.spire) {
        rect(ctx, bx + Math.floor(b.w / 2), baseY - b.h - b.spire, 1, b.spire, fill);
      }
      // Sparse quiet distant windows
      for (let wy = baseY - b.h + 4; wy < baseY - 5; wy += 4) {
        for (let wx = bx + 2; wx < bx + b.w - 2; wx += 3) {
          if (hash2(wx * 7 + b.x, wy * 13) > 0.72) {
            px(ctx, wx, wy, palette.farWindow);
          }
        }
      }
    }
  }
}

// == 4. MIDGROUND SAIGON <-> KUALA LUMPUR LANDMARKS =======

function windowColorForCell(
  palette: FooterPixelPalette,
  seedX: number,
  seedY: number,
  time: number,
  density = 0.56
): string | null {
  // Each window toggles softly on a slow 7..13s independent cycle
  const base = hash2(seedX, seedY);
  if (base > density) return null;
  const period = 7 + hash2(seedX + 31, seedY + 17) * 6;
  const bucket = Math.floor(time / period + hash2(seedX + 7, seedY + 53) * 10);
  const toggle = hash2(seedX + bucket * 19, seedY + bucket * 11);
  if (toggle > 0.84) return null;
  if (base < density * 0.25) return palette.windowBright;
  if (base > density * 0.82) return palette.windowCool;
  return palette.windowWarm;
}

function drawFillerBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  seed: number,
  palette: FooterPixelPalette,
  time: number,
  reflections: ReflectionSpot[]
) {
  const topY = baseY - h;
  rect(ctx, x, topY, w, h, palette.midTowerBase);
  rect(ctx, x, topY, 2, h, palette.midTowerDark);
  rect(ctx, x + w - 1, topY, 1, h, palette.midTowerEdge);
  rect(ctx, x, topY, w, 1, palette.midTowerLight);

  // Rooftop accent
  if (seed % 2 === 0) {
    rect(ctx, x + 2, topY - 2, Math.max(3, w - 5), 2, palette.midTowerDark);
  } else {
    rect(ctx, x + Math.floor(w / 2), topY - 3, 1, 3, palette.midTowerEdge);
  }

  let litCount = 0;
  for (let wy = topY + 3; wy < baseY - 3; wy += 3) {
    for (let wx = x + 2; wx < x + w - 2; wx += 3) {
      const col = windowColorForCell(palette, seed * 37 + wx - x, wy, time, 0.58);
      if (col) {
        rect(ctx, wx, wy, 2, 1, col);
        litCount++;
      }
    }
  }
  if (litCount > 2) {
    reflections.push({
      x: x + 2,
      width: Math.max(2, w - 4),
      color: palette.waterGlintWarm,
      strength: 0.45,
    });
  }
}

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  lean: -1 | 1,
  palette: FooterPixelPalette
) {
  // Slender gently curved trunk
  for (let i = 0; i < height; i++) {
    const curve = i > height * 0.5 ? lean : 0;
    px(ctx, x + curve, baseY - 1 - i, palette.palmDark);
  }
  const topX = x + lean;
  const topY = baseY - height;
  // Tropical fronds fanning outward
  pixelLine(ctx, topX, topY, topX - 4, topY + 2, palette.palmLeaf);
  pixelLine(ctx, topX, topY, topX + 4, topY + 2, palette.palmLeaf);
  pixelLine(ctx, topX, topY, topX - 3, topY - 2, palette.palmLeaf);
  pixelLine(ctx, topX, topY, topX + 3, topY - 2, palette.palmLeaf);
  px(ctx, topX, topY - 1, palette.palmLeaf);
}

// Landmark 1 (Saigon): Chợ Bến Thành (South Gate + Clock Tower)
function drawBenThanhMarket(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  reflections: ReflectionSpot[]
) {
  const w = 30;
  // Main market hall body
  rect(ctx, x, baseY - 11, w, 11, palette.midTowerBase);
  rect(ctx, x, baseY - 11, 2, 11, palette.midTowerDark);
  rect(ctx, x + w - 1, baseY - 11, 1, 11, palette.midTowerEdge);

  // Sloped terracotta-tinted wing roofs
  rect(ctx, x - 1, baseY - 13, w + 2, 2, palette.midRoofWarm);
  rect(ctx, x + 2, baseY - 15, w - 4, 2, palette.midRoofWarm);
  rect(ctx, x + 5, baseY - 16, w - 10, 1, palette.midTowerEdge);

  // Arched side colonnade bays
  for (const ax of [x + 3, x + 7, x + 21, x + 25]) {
    rect(ctx, ax, baseY - 7, 2, 7, palette.midTowerDark);
    px(ctx, ax, baseY - 6, palette.windowWarm);
  }

  // Central iconic South Gate Clock Tower (x+11 .. x+19)
  const tx = x + 11;
  rect(ctx, tx, baseY - 23, 8, 23, palette.midTowerLight);
  rect(ctx, tx, baseY - 23, 1, 23, palette.midTowerDark);
  rect(ctx, tx + 7, baseY - 23, 1, 23, palette.midTowerEdge);

  // Pitched tower roof
  rect(ctx, tx - 1, baseY - 24, 10, 1, palette.midRoofWarm);
  rect(ctx, tx + 1, baseY - 26, 6, 2, palette.midRoofWarm);
  rect(ctx, tx + 2, baseY - 27, 4, 1, palette.accent);
  rect(ctx, tx + 3, baseY - 29, 2, 2, palette.midTowerEdge);

  // Illuminated 4x4 clock face
  rect(ctx, tx + 2, baseY - 21, 4, 4, palette.midTowerDark);
  rect(ctx, tx + 2, baseY - 20, 4, 2, palette.windowBright);
  rect(ctx, tx + 3, baseY - 21, 2, 4, palette.windowBright);
  px(ctx, tx + 3, baseY - 19, palette.midTowerDark);

  // Warm illuminated south entrance arch
  rect(ctx, tx + 2, baseY - 9, 4, 9, palette.midTowerDark);
  rect(ctx, tx + 3, baseY - 8, 2, 7, palette.windowWarm);

  reflections.push({
    x: tx + 1,
    width: 6,
    color: palette.waterGlintWarm,
    strength: 0.7,
  });
}

// Landmark 2 (Saigon): Bitexco Financial Tower + Cantilevered Helipad
function drawBitexcoTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  time: number,
  reflections: ReflectionSpot[]
) {
  const height = 68;
  // Tapered curved lotus-petal skyscraper body
  for (let row = 0; row < height; row++) {
    const t = row / height;
    // Slight inward lotus curve, steeper left, gently curving right
    const leftOffset = Math.round(Math.pow(t, 1.4) * 5.2);
    const rightOffset = Math.round(16 - Math.pow(t, 1.15) * 6.8);
    // Angled slanted rooftop cut on the top 6 rows
    const slash = row > height - 7 ? Math.floor((row - (height - 7)) * 0.75) : 0;
    const lx = x + leftOffset + slash;
    const rx = x + Math.max(leftOffset + slash + 2, rightOffset);
    const y = baseY - 1 - row;
    const span = rx - lx;

    rect(ctx, lx, y, span, 1, palette.midTowerBase);
    px(ctx, lx, y, palette.midTowerDark);
    if (span > 3) px(ctx, lx + 1, y, palette.midTowerDark);
    px(ctx, rx - 1, y, palette.midTowerEdge);

    // Horizontal structural glass floor bands & lit offices
    if (row % 5 === 0 && row > 4 && row < height - 5) {
      rect(ctx, lx + 1, y, Math.max(1, span - 2), 1, palette.midTowerLight);
    } else if (row % 2 === 1 && row > 4 && row < height - 6) {
      for (let wx = lx + 2; wx < rx - 2; wx += 2) {
        const wc = windowColorForCell(palette, 200 + wx - x, row, time, 0.62);
        if (wc) px(ctx, wx, y, wc);
      }
    }
  }

  // Iconic cantilevered 52nd-floor Helipad protruding on the upper right!
  const heliY = baseY - 49;
  const heliStartX = x + 12;
  rect(ctx, heliStartX, heliY, 11, 2, palette.midTowerLight);
  rect(ctx, heliStartX + 1, heliY, 9, 1, palette.midTowerEdge);
  // Angled under-deck steel struts
  pixelLine(ctx, heliStartX - 1, heliY + 4, heliStartX + 7, heliY + 2, palette.midTowerEdge);
  pixelLine(ctx, heliStartX, heliY + 2, heliStartX + 4, heliY + 2, palette.midTowerDark);
  // Warm perimeter helipad lights + vermilion edge beacon
  px(ctx, heliStartX + 9, heliY, palette.windowBright);
  px(ctx, heliStartX + 10, heliY, palette.accentBright);

  // Top spire mast + slow aviation beacon
  const tipX = x + 10;
  const tipY = baseY - height - 4;
  rect(ctx, tipX, tipY, 1, 5, palette.midTowerEdge);
  const blink = Math.sin(time * 2.1) > 0.1;
  px(ctx, tipX, tipY, blink ? palette.accentBright : palette.accent);

  reflections.push({
    x: x + 4,
    width: 10,
    color: palette.waterGlintWarm,
    strength: 0.8,
  });
  reflections.push({
    x: heliStartX + 7,
    width: 3,
    color: palette.waterGlintAccent,
    strength: 0.6,
  });
}

// Landmark 3 (Saigon): Landmark 81 (Clustered Bundled-Tube Spire)
function drawLandmark81(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  time: number,
  reflections: ReflectionSpot[]
) {
  // 7 bundled vertical tubes stepping asymmetrically to the peak
  const tubes: readonly { dx: number; w: number; h: number; tone: 'dark' | 'base' | 'light' }[] = [
    { dx: 0, w: 3, h: 34, tone: 'dark' },
    { dx: 3, w: 3, h: 49, tone: 'base' },
    { dx: 6, w: 3, h: 64, tone: 'light' },
    { dx: 9, w: 4, h: 82, tone: 'base' },
    { dx: 13, w: 3, h: 72, tone: 'light' },
    { dx: 16, w: 3, h: 56, tone: 'base' },
    { dx: 19, w: 3, h: 39, tone: 'dark' },
  ];

  for (let i = 0; i < tubes.length; i++) {
    const t = tubes[i];
    const tx = x + t.dx;
    const ty = baseY - t.h;
    const fill =
      t.tone === 'dark'
        ? palette.midTowerDark
        : t.tone === 'light'
          ? palette.midTowerLight
          : palette.midTowerBase;
    rect(ctx, tx, ty, t.w, t.h, fill);
    // Crisp stepped crown highlight on every tube terrace
    rect(ctx, tx, ty, t.w, 1, palette.midTowerEdge);
    px(ctx, tx + t.w - 1, ty + 1, palette.midTowerEdge);

    // Illuminated window lines along each tube
    for (let row = 4; row < t.h - 3; row += 3) {
      const wc = windowColorForCell(palette, 310 + i * 13, row, time, 0.58);
      if (wc) {
        px(ctx, tx + 1, baseY - row, wc);
      }
    }
  }

  // Crown accent light band + soaring spire
  const spireX = x + 10;
  rect(ctx, spireX, baseY - 88, 2, 6, palette.midTowerLight);
  rect(ctx, spireX, baseY - 94, 1, 6, palette.midTowerEdge);
  const pulse = Math.sin(time * 1.8 + 1.2) > 0;
  px(ctx, spireX, baseY - 94, pulse ? palette.accentBright : palette.accent);
  px(ctx, spireX + 1, baseY - 82, palette.windowBright);

  reflections.push({
    x: x + 6,
    width: 10,
    color: palette.waterGlintWarm,
    strength: 0.85,
  });
}

// Transition (Saigon <-> KL): Cable-Stayed Bridge (Ba Son / Saloma vibe)
function drawCableBridge(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  reflections: ReflectionSpot[]
) {
  const spanW = 54;
  const deckY = baseY - 6;

  // Elevated bridge deck truss
  rect(ctx, x, deckY, spanW, 2, palette.bridgeDeck);
  rect(ctx, x, deckY - 1, spanW, 1, palette.midTowerEdge);

  // Support piers dipping to the riverfront
  rect(ctx, x + 6, deckY + 2, 2, 4, palette.bridgePylon);
  rect(ctx, x + 26, deckY + 2, 3, 4, palette.bridgePylon);
  rect(ctx, x + 46, deckY + 2, 2, 4, palette.bridgePylon);

  // Graceful forward-leaning pylon tower
  const pylonBaseX = x + 27;
  const pylonTopX = x + 31;
  const pylonTopY = baseY - 46;
  pixelLine(ctx, pylonBaseX, baseY - 1, pylonTopX, pylonTopY, palette.bridgePylon);
  pixelLine(ctx, pylonBaseX + 1, baseY - 1, pylonTopX + 1, pylonTopY, palette.midTowerEdge);
  px(ctx, pylonTopX + 1, pylonTopY - 1, palette.accentBright);

  // Fanning diagonal stay cables left & right
  const leftAnchors = [x + 4, x + 10, x + 16, x + 21];
  leftAnchors.forEach((ax, idx) => {
    const cy = pylonTopY + 3 + idx * 5;
    const cx = Math.round(pylonTopX - idx * 0.4);
    pixelLine(ctx, cx, cy, ax, deckY - 1, palette.bridgeCable);
  });

  const rightAnchors = [x + 35, x + 41, x + 47, x + 52];
  rightAnchors.forEach((ax, idx) => {
    const cy = pylonTopY + 3 + idx * 5;
    const cx = Math.round(pylonTopX + 1 - idx * 0.4);
    pixelLine(ctx, cx, cy, ax, deckY - 1, palette.bridgeCable);
  });

  // Warm bridge deck lights
  for (let lx = x + 5; lx < x + spanW - 2; lx += 8) {
    px(ctx, lx, deckY - 2, palette.windowBright);
  }

  reflections.push({
    x: x + 10,
    width: 34,
    color: palette.waterGlintWarm,
    strength: 0.55,
  });
}

// Landmark 4 (Kuala Lumpur): Petronas Twin Towers + Skybridge
function drawPetronasTwinTowers(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  time: number,
  reflections: ReflectionSpot[]
) {
  const drawSingleTower = (cx: number, seedOffset: number) => {
    const tiers: readonly { h0: number; h1: number; w: number }[] = [
      { h0: 0, h1: 38, w: 12 },
      { h0: 38, h1: 52, w: 10 },
      { h0: 52, h1: 64, w: 8 },
      { h0: 64, h1: 72, w: 6 },
      { h0: 72, h1: 78, w: 4 },
      { h0: 78, h1: 83, w: 2 },
    ];

    for (const tier of tiers) {
      const tx = cx - Math.floor(tier.w / 2);
      const ty = baseY - tier.h1;
      const th = tier.h1 - tier.h0;
      rect(ctx, tx, ty, tier.w, th, palette.midTowerBase);
      rect(ctx, tx, ty, 1, th, palette.midTowerDark);
      rect(ctx, tx + tier.w - 1, ty, 1, th, palette.midTowerEdge);
      // Iconic horizontal stainless-steel setback ledge
      rect(ctx, tx, ty, tier.w, 1, palette.midTowerEdge);

      // Horizontal ribbed Islamic-modernist facade & lit floor strips
      for (let row = tier.h0 + 2; row < tier.h1 - 1; row += 3) {
        const y = baseY - row;
        if (tier.w >= 6) {
          rect(ctx, tx + 1, y, tier.w - 2, 1, palette.midTowerLight);
        }
        for (let wx = tx + 1; wx < tx + tier.w - 1; wx += 2) {
          const wc = windowColorForCell(palette, seedOffset + wx - tx, row, time, 0.65);
          if (wc) px(ctx, wx, y, wc);
        }
      }
    }

    // Pinnacle spire + crown light
    rect(ctx, cx, baseY - 91, 1, 8, palette.midTowerEdge);
    const beaconOn = Math.sin(time * 2.0 + seedOffset) > -0.15;
    px(ctx, cx, baseY - 91, beaconOn ? palette.accentBright : palette.windowBright);
  };

  const leftCx = x + 8;
  const rightCx = x + 30;
  drawSingleTower(leftCx, 410);
  drawSingleTower(rightCx, 470);

  // Iconic double-deck Skybridge connecting Towers 1 & 2 at h = 39..42
  const bridgeX = leftCx + 6;
  const bridgeW = rightCx - 6 - bridgeX;
  const bridgeY = baseY - 41;
  rect(ctx, bridgeX, bridgeY, bridgeW, 3, palette.midTowerLight);
  rect(ctx, bridgeX, bridgeY, bridgeW, 1, palette.midTowerEdge);
  // Warm glowing Skybridge windows
  for (let bx = bridgeX + 1; bx < bridgeX + bridgeW - 1; bx += 2) {
    px(ctx, bx, bridgeY + 1, palette.windowBright);
  }
  // Signature V-shaped diagonal hinged legs beneath the Skybridge
  const midBridgeX = bridgeX + Math.floor(bridgeW / 2);
  pixelLine(ctx, midBridgeX - 1, bridgeY + 3, leftCx + 5, bridgeY + 10, palette.midTowerEdge);
  pixelLine(ctx, midBridgeX, bridgeY + 3, rightCx - 5, bridgeY + 10, palette.midTowerEdge);

  reflections.push({
    x: leftCx - 4,
    width: 8,
    color: palette.waterGlintWarm,
    strength: 0.9,
  });
  reflections.push({
    x: rightCx - 4,
    width: 8,
    color: palette.waterGlintWarm,
    strength: 0.9,
  });
  reflections.push({
    x: bridgeX + 1,
    width: Math.max(2, bridgeW - 2),
    color: palette.waterGlintWarm,
    strength: 0.55,
  });
}

// Landmark 5 (Kuala Lumpur): KL Tower (Menara KL)
function drawKLTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  time: number,
  reflections: ReflectionSpot[]
) {
  const cx = x + 8;
  // Base podium & Bukit Nanas hill terrace
  rect(ctx, cx - 6, baseY - 7, 12, 7, palette.midTowerDark);
  rect(ctx, cx - 4, baseY - 10, 8, 3, palette.midTowerBase);

  // Slender fluted concrete shaft
  rect(ctx, cx - 2, baseY - 50, 4, 40, palette.midTowerBase);
  rect(ctx, cx - 2, baseY - 50, 1, 40, palette.midTowerDark);
  rect(ctx, cx + 1, baseY - 50, 1, 40, palette.midTowerEdge);

  // Iconic multi-tier bulbous Observation Pod (h = 50..62)
  const podSlices: readonly { dy: number; w: number; lit?: boolean }[] = [
    { dy: 50, w: 6 },
    { dy: 51, w: 8 },
    { dy: 52, w: 10 },
    { dy: 53, w: 12 },
    { dy: 54, w: 14, lit: true },
    { dy: 55, w: 14, lit: true },
    { dy: 56, w: 12 },
    { dy: 57, w: 10, lit: true },
    { dy: 58, w: 8 },
    { dy: 59, w: 6 },
    { dy: 60, w: 4 },
  ];
  for (const s of podSlices) {
    const px0 = cx - Math.floor(s.w / 2);
    const py = baseY - s.dy;
    rect(ctx, px0, py, s.w, 1, palette.midTowerLight);
    px(ctx, px0, py, palette.midTowerDark);
    px(ctx, px0 + s.w - 1, py, palette.midTowerEdge);
    if (s.lit) {
      for (let wx = px0 + 1; wx < px0 + s.w - 1; wx += 2) {
        px(ctx, wx, py, palette.windowBright);
      }
    }
  }

  // Tall broadcasting antenna spire + upper ring + Signal Vermilion beacon
  rect(ctx, cx, baseY - 83, 1, 23, palette.midTowerEdge);
  rect(ctx, cx - 1, baseY - 69, 3, 1, palette.midTowerLight);
  rect(ctx, cx - 1, baseY - 76, 3, 1, palette.midTowerLight);
  const pulse = Math.sin(time * 2.4 + 0.5) > 0;
  px(ctx, cx, baseY - 83, pulse ? palette.accentBright : palette.accent);

  reflections.push({
    x: cx - 3,
    width: 6,
    color: palette.waterGlintWarm,
    strength: 0.75,
  });
}

// Landmark 6 (Kuala Lumpur): Merdeka 118 (Faceted Crystal Spire)
function drawMerdeka118(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  palette: FooterPixelPalette,
  time: number,
  reflections: ReflectionSpot[]
) {
  const bodyH = 70;
  for (let row = 0; row < bodyH; row++) {
    const t = row / bodyH;
    // Asymmetric sharp faceted crystal profile
    const leftEdge = Math.round(t * 6.5);
    const rightEdge = Math.round(18 - Math.pow(t, 0.9) * 8.5);
    const lx = x + leftEdge;
    const rx = x + Math.max(leftEdge + 3, rightEdge);
    const y = baseY - 1 - row;
    const span = rx - lx;

    rect(ctx, lx, y, span, 1, palette.midTowerBase);
    // Crisp diagonal crystal facet split catching light on the right plane
    const facetX = lx + Math.floor(span * 0.52);
    rect(ctx, lx, y, Math.max(1, facetX - lx), 1, palette.midTowerDark);
    rect(ctx, facetX, y, Math.max(1, rx - facetX), 1, palette.midTowerLight);
    px(ctx, facetX, y, palette.midTowerEdge);
    px(ctx, rx - 1, y, palette.midTowerEdge);

    if (row % 3 === 1 && row > 4 && row < bodyH - 4) {
      for (let wx = lx + 2; wx < rx - 2; wx += 3) {
        const wc = windowColorForCell(palette, 610 + wx - x, row, time, 0.55);
        if (wc) px(ctx, wx, y, wc);
      }
    }
  }

  // Signature soaring off-center needle spire reaching h = 95
  const spireX = x + 9;
  rect(ctx, spireX, baseY - 76, 2, 6, palette.midTowerLight);
  rect(ctx, spireX, baseY - 95, 1, 19, palette.midTowerEdge);
  const beacon = Math.sin(time * 1.9 + 2.1) > 0;
  px(ctx, spireX, baseY - 95, beacon ? palette.accentBright : palette.accent);

  reflections.push({
    x: x + 5,
    width: 8,
    color: palette.waterGlintWarm,
    strength: 0.7,
  });
}

function drawMidgroundWorld(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  scrollPx: number,
  time: number
): ReflectionSpot[] {
  const { gridW, roadY } = layout;
  const baseY = roadY - 1;
  const offset = posMod(scrollPx * MID_SKYLINE_SPEED_FACTOR, WORLD_LOOP_WIDTH);
  const startTile = -1;
  const endTile = Math.ceil((gridW + offset) / WORLD_LOOP_WIDTH) + 1;
  const reflections: ReflectionSpot[] = [];

  for (let tile = startTile; tile <= endTile; tile++) {
    const ox = Math.round(tile * WORLD_LOOP_WIDTH - offset);
    if (ox + WORLD_LOOP_WIDTH < -40 || ox > gridW + 40) continue;

    // --- Segment A: Ho Chi Minh City (x = 0..158) ---
    drawFillerBuilding(ctx, ox + 4, baseY, 14, 24, 1, palette, time, reflections);
    drawBenThanhMarket(ctx, ox + 21, baseY, palette, reflections);
    drawFillerBuilding(ctx, ox + 53, baseY, 11, 32, 2, palette, time, reflections);
    drawBitexcoTower(ctx, ox + 66, baseY, palette, time, reflections);
    drawFillerBuilding(ctx, ox + 93, baseY, 12, 27, 3, palette, time, reflections);
    drawLandmark81(ctx, ox + 108, baseY, palette, time, reflections);
    drawFillerBuilding(ctx, ox + 134, baseY, 14, 30, 4, palette, time, reflections);
    drawPalmTree(ctx, ox + 152, baseY, 11, -1, palette);

    // --- Segment B: Saigon <-> KL Cable-Stayed Bridge (x = 158..216) ---
    drawCableBridge(ctx, ox + 159, baseY, palette, reflections);
    drawPalmTree(ctx, ox + 215, baseY, 12, 1, palette);

    // --- Segment C: Kuala Lumpur (x = 218..368) ---
    drawFillerBuilding(ctx, ox + 220, baseY, 12, 34, 5, palette, time, reflections);
    drawPetronasTwinTowers(ctx, ox + 234, baseY, palette, time, reflections);
    drawFillerBuilding(ctx, ox + 276, baseY, 14, 28, 6, palette, time, reflections);
    drawKLTower(ctx, ox + 294, baseY, palette, time, reflections);
    drawFillerBuilding(ctx, ox + 314, baseY, 11, 36, 7, palette, time, reflections);
    drawMerdeka118(ctx, ox + 328, baseY, palette, time, reflections);
    drawFillerBuilding(ctx, ox + 351, baseY, 14, 25, 8, palette, time, reflections);

    // --- Segment D: Riverside Harbor Return (x = 368..420) ---
    drawPalmTree(ctx, ox + 372, baseY, 11, -1, palette);
    // Low riverside waterfront walkway & warm harbor lamp posts
    rect(ctx, ox + 378, baseY - 5, 30, 5, palette.midTowerDark);
    rect(ctx, ox + 378, baseY - 5, 30, 1, palette.midTowerEdge);
    for (const hx of [383, 392, 401]) {
      rect(ctx, ox + hx, baseY - 9, 1, 4, palette.lampPost);
      px(ctx, ox + hx, baseY - 10, palette.windowBright);
    }
    reflections.push({
      x: ox + 382,
      width: 22,
      color: palette.waterGlintWarm,
      strength: 0.4,
    });
    drawPalmTree(ctx, ox + 412, baseY, 10, 1, palette);
  }

  return reflections;
}

// == 5. SHIMMERING RIVER WATER & REFLECTIONS ==============
function drawRiverWater(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  reflections: readonly ReflectionSpot[],
  time: number
) {
  const { gridW, gridH, waterTopY } = layout;
  const waterH = gridH - waterTopY;
  if (waterH <= 0) return;

  // Two-tone calm water gradient
  const split = Math.min(waterH, 10);
  rect(ctx, 0, waterTopY, gridW, split, palette.waterBase);
  if (waterH > split) {
    rect(ctx, 0, waterTopY + split, gridW, waterH - split, palette.waterDeep);
  }

  // Gentle horizontal pixel wave ripples across the water surface
  for (let row = 0; row < waterH; row += 2) {
    const wy = waterTopY + row;
    const shift = Math.round(Math.sin(time * 1.4 + row * 0.7) * 3);
    for (let x = posMod(shift, 14); x < gridW; x += 14) {
      const len = 3 + ((x + row) % 4);
      rect(ctx, x, wy, len, 1, palette.waterRipple);
    }
  }

  // Skyline light reflections rippling vertically below each lit landmark
  for (const spot of reflections) {
    if (spot.x + spot.width < 0 || spot.x > gridW) continue;
    const maxDepth = Math.min(waterH, Math.round(7 + spot.strength * 14));
    for (let dy = 1; dy < maxDepth; dy += 2) {
      const taper = 1 - dy / (maxDepth + 4);
      const segW = Math.max(1, Math.round(spot.width * taper));
      const waveOffset = Math.round(
        Math.sin(time * 2.3 + dy * 0.85 + spot.x * 0.09) * 1.5
      );
      const rx = Math.round(spot.x + (spot.width - segW) * 0.5 + waveOffset);
      rect(ctx, rx, waterTopY + dy, segW, 1, spot.color);
    }
  }
}

// == 6. FOREGROUND PROMENADE DECK & STREETLAMPS ===========
function drawPromenadeDeck(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  scrollPx: number,
  reflections: ReflectionSpot[]
) {
  const { gridW, roadY, waterTopY } = layout;
  const offset = posMod(scrollPx, ROAD_LOOP_WIDTH);

  // Far waterside safety railing behind the cyclist
  rect(ctx, 0, roadY - 3, gridW, 1, palette.railing);
  for (let x = -Math.round(offset % 8); x < gridW; x += 8) {
    rect(ctx, x, roadY - 2, 1, 2, palette.railing);
  }

  // Streetlamps spaced calmly along the promenade
  for (let x = -Math.round(offset); x < gridW + ROAD_LOOP_WIDTH; x += ROAD_LOOP_WIDTH) {
    const lx = x + 18;
    if (lx < -8 || lx > gridW + 8) continue;
    const postTop = roadY - 16;
    rect(ctx, lx, postTop, 1, 16, palette.lampPost);
    rect(ctx, lx, postTop, 3, 1, palette.lampPost);
    // Warm glowing lamp fixture
    rect(ctx, lx + 2, postTop + 1, 2, 1, palette.lampBulb);
    if (palette.isDark) {
      // Subtle pixel lantern halo (no neon smear)
      px(ctx, lx + 1, postTop + 1, palette.lampHalo);
      px(ctx, lx + 4, postTop + 1, palette.lampHalo);
      px(ctx, lx + 2, postTop + 2, palette.lampHalo);
      px(ctx, lx + 3, postTop + 2, palette.lampHalo);
    }
    reflections.push({
      x: lx + 1,
      width: 3,
      color: palette.waterGlintWarm,
      strength: 0.5,
    });
  }

  // Main asphalt promenade deck & embankment wall meeting the water
  rect(ctx, 0, roadY, gridW, 1, palette.roadTop);
  rect(ctx, 0, roadY + 1, gridW, 2, palette.roadSurface);
  rect(ctx, 0, roadY + 3, gridW, Math.max(1, waterTopY - (roadY + 3)), palette.roadWall);

  // Subtle scrolling pavement dashes giving crisp speed reference
  const dashStep = 16;
  const dashOffset = Math.round(posMod(scrollPx, dashStep));
  for (let x = -dashOffset; x < gridW; x += dashStep) {
    rect(ctx, x, roadY + 1, 4, 1, palette.roadTick);
  }
}

// == 7. 6-FRAME 16-BIT ROAD CYCLIST SPRITE ================
interface LegPose {
  frontKnee: readonly [number, number];
  frontFoot: readonly [number, number];
  backKnee: readonly [number, number];
  backFoot: readonly [number, number];
  bodyBob: number;
}

// 6 crank angles around bottom bracket (11, 14) with radius ~2.4px
const CYCLIST_POSES: readonly LegPose[] = [
  { frontKnee: [11, 11], frontFoot: [13, 14], backKnee: [9, 12], backFoot: [9, 14], bodyBob: 0 },
  { frontKnee: [12, 12], frontFoot: [12, 16], backKnee: [10, 10], backFoot: [10, 12], bodyBob: 1 },
  { frontKnee: [11, 13], frontFoot: [10, 16], backKnee: [11, 10], backFoot: [12, 12], bodyBob: 0 },
  { frontKnee: [9, 12], frontFoot: [9, 14], backKnee: [11, 11], backFoot: [13, 14], bodyBob: 0 },
  { frontKnee: [10, 10], frontFoot: [10, 12], backKnee: [12, 12], backFoot: [12, 16], bodyBob: 1 },
  { frontKnee: [11, 10], frontFoot: [12, 12], backKnee: [11, 13], backFoot: [10, 16], bodyBob: 0 },
];

function drawPixelWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spokePhase: number,
  palette: FooterPixelPalette
) {
  // 7x7 crisp pixel road tire ring (radius 3)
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
    px(ctx, cx + dx, cy + dy, palette.bikeTire);
  }

  // Inner metallic rim highlight pixels
  px(ctx, cx, cy - 2, palette.bikeRim);
  px(ctx, cx, cy + 2, palette.bikeRim);
  px(ctx, cx - 2, cy, palette.bikeRim);
  px(ctx, cx + 2, cy, palette.bikeRim);

  // Rotating cross/diagonal spokes (alternates smoothly with crank phase)
  if (spokePhase % 2 === 0) {
    px(ctx, cx, cy - 1, palette.bikeSpoke);
    px(ctx, cx, cy + 1, palette.bikeSpoke);
    px(ctx, cx - 1, cy, palette.bikeSpoke);
    px(ctx, cx + 1, cy, palette.bikeSpoke);
  } else {
    px(ctx, cx - 1, cy - 1, palette.bikeSpoke);
    px(ctx, cx + 1, cy - 1, palette.bikeSpoke);
    px(ctx, cx - 1, cy + 1, palette.bikeSpoke);
    px(ctx, cx + 1, cy + 1, palette.bikeSpoke);
  }
  px(ctx, cx, cy, palette.bikeRim);
}

function drawRoadCyclist(
  ctx: CanvasRenderingContext2D,
  layout: FooterSceneLayout,
  palette: FooterPixelPalette,
  time: number
) {
  // Sprite anchor: origin (ox, oy) places bottom of tires flush on roadY
  const frameIdx = Math.floor(time * CYCLIST_FPS) % CYCLIST_POSES.length;
  const pose = CYCLIST_POSES[frameIdx];
  const ox = layout.cyclistX - 11;
  const oy = layout.roadY - 17;
  const bob = pose.bodyBob;

  // Ground contact shadow on the road deck
  rect(ctx, ox + 2, layout.roadY, 19, 1, palette.roadShadow);

  // Dark-mode compact dithered front headlight beam ahead of the handlebars
  if (palette.isDark) {
    px(ctx, ox + 19, oy + 9, palette.headlightBeam);
    px(ctx, ox + 20, oy + 10, palette.headlightBeam);
    px(ctx, ox + 21, oy + 10, palette.lampHalo);
    px(ctx, ox + 22, oy + 11, palette.headlightBeam);
    px(ctx, ox + 23, oy + 11, palette.lampHalo);
    px(ctx, ox + 24, oy + 12, palette.lampHalo);
  }

  // Wheels (rear centered at +5, +14; front centered at +18, +14)
  drawPixelWheel(ctx, ox + 5, oy + 14, frameIdx, palette);
  drawPixelWheel(ctx, ox + 18, oy + 14, frameIdx + 1, palette);

  // Back leg (drawn behind the Signal Vermilion frame)
  const hipX = ox + 9;
  const hipY = oy + 8 + bob;
  pixelLine(
    ctx,
    hipX,
    hipY,
    ox + pose.backKnee[0],
    oy + pose.backKnee[1],
    palette.riderShorts
  );
  pixelLine(
    ctx,
    ox + pose.backKnee[0],
    oy + pose.backKnee[1],
    ox + pose.backFoot[0],
    oy + pose.backFoot[1],
    palette.riderBackLeg
  );

  // Signal Vermilion road bike diamond frame
  pixelLine(ctx, ox + 5, oy + 14, ox + 11, oy + 14, palette.bikeFrame); // chainstay
  pixelLine(ctx, ox + 5, oy + 14, ox + 9, oy + 9, palette.bikeFrame); // seatstay
  pixelLine(ctx, ox + 11, oy + 14, ox + 9, oy + 9, palette.bikeFrame); // seat tube
  pixelLine(ctx, ox + 11, oy + 14, ox + 16, oy + 9, palette.bikeFrame); // down tube
  pixelLine(ctx, ox + 9, oy + 9, ox + 16, oy + 9, palette.bikeHighlight); // top tube highlight
  pixelLine(ctx, ox + 16, oy + 9, ox + 18, oy + 14, palette.bikeFrame); // front fork

  // Saddle, stem, and curved drop handlebars
  rect(ctx, ox + 7, oy + 8, 3, 1, palette.bikeTire);
  px(ctx, ox + 16, oy + 8, palette.bikeRim);
  rect(ctx, ox + 16, oy + 8, 3, 1, palette.bikeTire);
  px(ctx, ox + 18, oy + 9, palette.bikeTire);
  px(ctx, ox + 17, oy + 10, palette.bikeTire);

  // Night blinking red rear taillight & warm front light
  if (palette.isDark) {
    if (Math.sin(time * 4.5) > -0.2) {
      px(ctx, ox + 7, oy + 9, palette.accentBright);
    }
    px(ctx, ox + 18, oy + 9, palette.windowBright);
  }

  // Rider torso (aerodynamic forward lean)
  rect(ctx, ox + 8, oy + 7 + bob, 4, 2, palette.riderShorts);
  pixelLine(ctx, ox + 9, oy + 6 + bob, ox + 14, oy + 4 + bob, palette.riderJersey);
  pixelLine(ctx, ox + 9, oy + 7 + bob, ox + 14, oy + 5 + bob, palette.riderJersey);
  pixelLine(ctx, ox + 10, oy + 5 + bob, ox + 14, oy + 3 + bob, palette.riderJerseyRim);

  // Arms reaching forward to drop hoods
  pixelLine(ctx, ox + 13, oy + 5 + bob, ox + 16, oy + 8, palette.riderJersey);
  px(ctx, ox + 16, oy + 8, palette.riderSkin);

  // Head & aero helmet
  px(ctx, ox + 15, oy + 4 + bob, palette.riderSkin);
  px(ctx, ox + 16, oy + 4 + bob, palette.riderSkin);
  rect(ctx, ox + 14, oy + 2 + bob, 4, 2, palette.riderHelmet);
  rect(ctx, ox + 15, oy + 1 + bob, 3, 1, palette.riderHelmetRim);

  // Front leg + cycling shoe (drawn in front of frame)
  pixelLine(
    ctx,
    hipX,
    hipY,
    ox + pose.frontKnee[0],
    oy + pose.frontKnee[1],
    palette.riderShorts
  );
  pixelLine(
    ctx,
    ox + pose.frontKnee[0],
    oy + pose.frontKnee[1],
    ox + pose.frontFoot[0],
    oy + pose.frontFoot[1],
    palette.riderSkin
  );
  rect(ctx, ox + pose.frontFoot[0], oy + pose.frontFoot[1], 2, 1, palette.riderShoe);
}

// == 8. DYNAMIC DOM-MEASURED WCAG AA SCRIM ================
function paintReadabilityScrim(
  ctx: CanvasRenderingContext2D,
  metrics: FooterSceneMetrics,
  palette: FooterPixelPalette
) {
  const { width, height, contactBottom, colophonTop } = metrics;
  if (width <= 0 || height <= 0) return;

  const [r, g, b] = palette.bgRgb;
  const rgba = (a: number) => `rgba(${r}, ${g}, ${b}, ${a})`;
  const textVeil = palette.scrimAlpha;

  // Clamp measured stops safely inside [0, 1]
  const safeContactBottom = Math.min(
    height * 0.78,
    Math.max(height * 0.25, contactBottom > 0 ? contactBottom : height * 0.58)
  );
  const safeColophonTop = Math.min(
    height - 24,
    Math.max(safeContactBottom + 24, colophonTop > 0 ? colophonTop : height - 88)
  );

  // 1) Top & Contact Ledger veil: 100% --bg at top -> textVeil behind lower ledger -> 0% open corridor
  const featherBottom = Math.min(safeColophonTop - 8, safeContactBottom + 22);
  const topGrad = ctx.createLinearGradient(0, 0, 0, featherBottom);
  topGrad.addColorStop(0, rgba(1));
  topGrad.addColorStop(Math.min(0.45, (safeContactBottom * 0.45) / featherBottom), rgba(0.95));
  topGrad.addColorStop(Math.min(0.92, safeContactBottom / featherBottom), rgba(textVeil));
  topGrad.addColorStop(1, rgba(0));

  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, Math.ceil(featherBottom));

  // 2) Colophon bar veil: guarantees >= 4.5:1 contrast for copyright + Pause/Play + Back-to-top
  const colophonGrad = ctx.createLinearGradient(0, safeColophonTop - 4, 0, height);
  colophonGrad.addColorStop(0, rgba(0));
  colophonGrad.addColorStop(Math.min(0.14, 6 / Math.max(12, height - safeColophonTop + 4)), rgba(textVeil));
  colophonGrad.addColorStop(1, rgba(Math.min(0.94, textVeil + 0.08)));

  ctx.fillStyle = colophonGrad;
  ctx.fillRect(0, Math.floor(safeColophonTop - 4), width, Math.ceil(height - safeColophonTop + 4));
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

  const layout = computeFooterSceneLayout(metrics);
  const palette = getFooterPalette(isDark);

  if (bufferCanvas.width !== layout.gridW || bufferCanvas.height !== layout.gridH) {
    bufferCanvas.width = layout.gridW;
    bufferCanvas.height = layout.gridH;
  }

  // Virtual-pixel scroll distance driven by calm foreground CSS speed
  const scrollPx = (time * FOREGROUND_SPEED_CSS_PX_PER_SEC) / layout.pixelSize;

  // Draw layered 16-bit scene onto integer virtual pixel canvas
  drawSkyAndCelestials(bufferCtx, layout, palette, time);
  drawClouds(bufferCtx, layout, palette, scrollPx);
  drawFarSkyline(bufferCtx, layout, palette, scrollPx);
  const reflections = drawMidgroundWorld(bufferCtx, layout, palette, scrollPx, time);
  drawPromenadeDeck(bufferCtx, layout, palette, scrollPx, reflections);
  drawRiverWater(bufferCtx, layout, palette, reflections, time);
  drawRoadCyclist(bufferCtx, layout, palette, time);

  // Blit crisp nearest-neighbor pixel art onto full-resolution display canvas
  displayCtx.clearRect(0, 0, width, height);
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.drawImage(
    bufferCanvas,
    0,
    0,
    layout.gridW,
    layout.gridH,
    0,
    0,
    layout.gridW * layout.pixelSize,
    layout.gridH * layout.pixelSize
  );

  // Composite smooth DOM-aligned readability veil over text zones only
  paintReadabilityScrim(displayCtx, metrics, palette);
}
