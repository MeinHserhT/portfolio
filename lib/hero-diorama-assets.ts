/**
 * Hero diorama asset loader, exact box-filtered RGBA grid sampler,
 * cached crisp image accessor (`getDioramaImage`), and theme-aware Colored ASCII
 * wake/tone/glyph helpers.
 *
 * Pure helpers (`adaptAsciiColor`, `pickAsciiGlyphIndex`, `isEmissiveColor`,
 * `computeWakeDissolveAlpha`, `sampleRgbaIntoDioramaGrid`) have zero DOM
 * dependencies so they can be unit tested directly in Node.
 */

export type HeroFieldId = 'badminton' | 'coding' | 'cycling' | 'coffee';

export const HERO_DIORAMA_ASPECT = 1;

export interface HeroDioramaDefinition {
  readonly id: HeroFieldId;
  readonly src: string;
}

export const HERO_DIORAMAS: readonly HeroDioramaDefinition[] = [
  { id: 'badminton', src: '/assets/pixel-scenes/hero-badminton.webp' },
  { id: 'coding', src: '/assets/pixel-scenes/hero-coding.webp' },
  { id: 'cycling', src: '/assets/pixel-scenes/hero-cycling.webp' },
  { id: 'coffee', src: '/assets/pixel-scenes/hero-coffee.webp' },
] as const;

function shuffleInPlace(arr: number[], rng: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

/**
 * Pure shuffle-bag selector guaranteeing consecutive clicks never repeat
 * and that on initial mount (currentIndex = 0, bag = []) all 4 poses appear
 * within the first 3 switches. Never mutates the caller's bag array.
 */
export function pickNextHeroField(
  currentIndex: number,
  bag: readonly number[],
  count: number,
  rng: () => number = Math.random
): { nextIndex: number; nextBag: number[] } {
  if (count <= 1) {
    return { nextIndex: 0, nextBag: [] };
  }

  let nextBag = bag.slice();
  if (nextBag.length === 0) {
    for (let i = 0; i < count; i++) {
      if (i !== currentIndex) nextBag.push(i);
    }
    shuffleInPlace(nextBag, rng);
  }

  let nextIndex = nextBag.pop()!;
  if (nextIndex === currentIndex) {
    const altPos = nextBag.findIndex((idx) => idx !== currentIndex);
    if (altPos >= 0) {
      const alt = nextBag[altPos];
      nextBag[altPos] = nextIndex;
      nextIndex = alt;
    } else {
      nextBag = [];
      for (let i = 0; i < count; i++) {
        if (i !== currentIndex) nextBag.push(i);
      }
      shuffleInPlace(nextBag, rng);
      nextIndex = nextBag.pop()!;
    }
  }

  return { nextIndex, nextBag };
}

export interface GridGeometry {
  cols: number;
  rows: number;
  ox: number;
  oy: number;
  cw: number;
  ch: number;
  stageX: number;
  stageY: number;
  stageW: number;
  stageH: number;
}

export interface DioramaGridBuffers {
  alpha: Float32Array;
  r: Uint8ClampedArray;
  g: Uint8ClampedArray;
  b: Uint8ClampedArray;
  lum: Float32Array;
  emissive: Uint8Array;
}

export interface DecodedDiorama {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

type AssetStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface DioramaCacheEntry {
  status: AssetStatus;
  image: HTMLImageElement | null;
  decoded: DecodedDiorama | null;
  onLoadQueue: Array<(id: HeroFieldId) => void>;
  onErrorQueue: Array<(id: HeroFieldId) => void>;
}

const DIORAMA_SRC_BY_ID: Readonly<Record<HeroFieldId, string>> = {
  badminton: '/assets/pixel-scenes/hero-badminton.webp',
  coding: '/assets/pixel-scenes/hero-coding.webp',
  cycling: '/assets/pixel-scenes/hero-cycling.webp',
  coffee: '/assets/pixel-scenes/hero-coffee.webp',
};

const _cache: Record<HeroFieldId, DioramaCacheEntry> = {
  badminton: { status: 'idle', image: null, decoded: null, onLoadQueue: [], onErrorQueue: [] },
  coding: { status: 'idle', image: null, decoded: null, onLoadQueue: [], onErrorQueue: [] },
  cycling: { status: 'idle', image: null, decoded: null, onLoadQueue: [], onErrorQueue: [] },
  coffee: { status: 'idle', image: null, decoded: null, onLoadQueue: [], onErrorQueue: [] },
};

const _loadListeners = new Set<(id: HeroFieldId) => void>();

function clamp01(v: number): number {
  return !(v > 0) ? 0 : v >= 1 ? 1 : v;
}

function clamp255(v: number): number {
  const n = Math.round(v);
  return n <= 0 ? 0 : n >= 255 ? 255 : n;
}

export function createDioramaGridBuffers(size: number): DioramaGridBuffers {
  const len = Math.max(0, size | 0);
  return {
    alpha: new Float32Array(len),
    r: new Uint8ClampedArray(len),
    g: new Uint8ClampedArray(len),
    b: new Uint8ClampedArray(len),
    lum: new Float32Array(len),
    emissive: new Uint8Array(len),
  };
}

export function copyDioramaGridBuffers(
  src: DioramaGridBuffers,
  dst: DioramaGridBuffers,
  count: number
): void {
  const n = Math.min(count, src.alpha.length, dst.alpha.length);
  if (n <= 0) return;
  dst.alpha.set(src.alpha.subarray(0, n));
  dst.r.set(src.r.subarray(0, n));
  dst.g.set(src.g.subarray(0, n));
  dst.b.set(src.b.subarray(0, n));
  dst.lum.set(src.lum.subarray(0, n));
  dst.emissive.set(src.emissive.subarray(0, n));
}

function clearDioramaGridBuffers(out: DioramaGridBuffers, total: number): void {
  const n = Math.min(total, out.alpha.length);
  if (n <= 0) return;
  out.alpha.fill(0, 0, n);
  out.r.fill(0, 0, n);
  out.g.fill(0, 0, n);
  out.b.fill(0, 0, n);
  out.lum.fill(0, 0, n);
  out.emissive.fill(0, 0, n);
}

/**
 * Identifies glowing lamps, warm sun glints, bright code monitors, and vivid
 * Signal Vermilion highlights so resting emissive shimmer stays selective and
 * avoids shimmering flat neutral concrete or white surfaces.
 */
export function isEmissiveColor(
  r: number,
  g: number,
  b: number,
  lum: number
): boolean {
  // Warm amber/gold lamps and sunlit specular glints
  if (r >= 205 && g >= 135 && r - b >= 45 && lum >= 0.56) return true;
  // Vivid Signal Vermilion / warm coral-orange accents
  if (r >= 175 && r - g >= 48 && r - b >= 65 && lum >= 0.24) return true;
  // Bright glowing cyan/blue monitor screens
  if (b >= 190 && g >= 160 && b - r >= 45 && lum >= 0.52) return true;
  // Bright glowing emerald terminal highlights
  if (g >= 195 && g - r >= 55 && lum >= 0.55) return true;
  return false;
}

/**
 * Adapts raw diorama pixel RGB for crisp Colored ASCII legibility against
 * Dark Studio (`#0B0E11`) and Light Paper (`#F7F8FA`) backgrounds while
 * preserving hue fidelity. Pass an optional `out` object in hot render loops
 * to avoid per-cell allocations.
 */
export function adaptAsciiColor(
  r: number,
  g: number,
  b: number,
  lum: number,
  dark: boolean,
  out?: RgbColor
): RgbColor {
  const rc = clamp255(r);
  const gc = clamp255(g);
  const bc = clamp255(b);
  const l = clamp01(lum);

  let nr: number;
  let ng: number;
  let nb: number;

  if (dark) {
    // Dark background (#0B0E11): lift genuinely dark shadows while preserving
    // saturated hues (e.g., Signal Vermilion) without washing them into pastels.
    const maxC = Math.max(rc, gc, bc) / 255;
    const perceived = Math.max(l, maxC * 0.78);
    const target = 0.28 + 0.72 * Math.pow(perceived, 0.72);
    const scale = perceived > 0.04 ? Math.min(2.2, target / perceived) : 1;
    const floorAdd = Math.max(0, 0.30 - maxC) * 255 * 0.95;

    nr = clamp255(rc * scale + floorAdd);
    ng = clamp255(gc * scale + floorAdd);
    nb = clamp255(bc * scale + floorAdd);

    // Subtle vibrance boost so thin monospace strokes stay luminous
    const nLum = 0.2126 * nr + 0.7152 * ng + 0.0722 * nb;
    const sat = 1.12;
    nr = clamp255(nLum + (nr - nLum) * sat);
    ng = clamp255(nLum + (ng - nLum) * sat);
    nb = clamp255(nLum + (nb - nLum) * sat);
  } else {
    // Light background (#F7F8FA): deepen midtones and pale highlights via a
    // strictly monotonic curve so ochre walls, cream plaster, and white details
    // hold crisp ink-on-paper contrast.
    const scale = 0.82 - 0.36 * l;
    nr = clamp255(rc * scale);
    ng = clamp255(gc * scale);
    nb = clamp255(bc * scale);

    // Boost chromatic saturation so editorial hues stay vivid on bright paper
    const nLum = 0.2126 * nr + 0.7152 * ng + 0.0722 * nb;
    const sat = 1.32;
    nr = clamp255(nLum + (nr - nLum) * sat);
    ng = clamp255(nLum + (ng - nLum) * sat);
    nb = clamp255(nLum + (nb - nLum) * sat);
  }

  if (out) {
    out.r = nr;
    out.g = ng;
    out.b = nb;
    return out;
  }
  return { r: nr, g: ng, b: nb };
}

/**
 * Maps resting pixel luminance and interactive wake heat onto glyph ramp
 * indices `1..rampTop` (for `RAMP = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@']`).
 * Bright highlights map denser in Dark mode; deeper tones map denser in Light mode
 * (with an elevated minimum ink floor so sunlit surfaces never thin to faint dots);
 * wake heat always pushes glyphs toward dense `# % @`.
 */
export function pickAsciiGlyphIndex(
  lum: number,
  heat: number,
  dark: boolean,
  rampTop: number
): number {
  const top = Math.floor(rampTop);
  if (top <= 0) return 0;

  const l = clamp01(lum);
  const h = clamp01(heat);
  const restWeight = dark
    ? l * 0.88
    : (0.34 + 0.66 * (1 - l)) * 0.9;
  const combined = restWeight + (1 - restWeight) * Math.pow(h, 0.72);
  const idx = 1 + Math.round(combined * (top - 1));
  return idx < 1 ? 1 : idx > top ? top : idx;
}

export const WAKE_DISSOLVE_THRESHOLD = 0.04;
export const WAKE_DISSOLVE_MAX_ALPHA = 0.92;

/**
 * Computes the `--bg` dissolve patch opacity (`0..WAKE_DISSOLVE_MAX_ALPHA`)
 * that smoothly converts crisp pixel art into Colored ASCII space under
 * pointer wake heat or a passing wave crest. Returns strictly `0` when both
 * `heat` and `crest` are at or below `WAKE_DISSOLVE_THRESHOLD` so the resting
 * diorama stays 100% razor-sharp pixel art.
 */
export function computeWakeDissolveAlpha(heat: number, crest = 0): number {
  const h = clamp01(heat);
  const c = clamp01(crest);
  const span = 1 - WAKE_DISSOLVE_THRESHOLD;
  const hActive =
    h > WAKE_DISSOLVE_THRESHOLD
      ? clamp01((h - WAKE_DISSOLVE_THRESHOLD) / span)
      : 0;
  const cActive =
    c > WAKE_DISSOLVE_THRESHOLD
      ? clamp01((c - WAKE_DISSOLVE_THRESHOLD) / span)
      : 0;
  const active = 1 - (1 - hActive) * (1 - cActive);
  if (active <= 0) return 0;
  return Math.min(WAKE_DISSOLVE_MAX_ALPHA, active * 1.4);
}

/**
 * Exact premultiplied-alpha box filter from an RGBA pixel buffer into
 * caller-owned `DioramaGridBuffers` (zero heap allocations).
 */
export function sampleRgbaIntoDioramaGrid(
  rgba: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  geom: GridGeometry,
  out: DioramaGridBuffers
): boolean {
  const total = geom.cols * geom.rows;
  if (
    total <= 0 ||
    imgW <= 0 ||
    imgH <= 0 ||
    geom.stageW <= 0 ||
    geom.stageH <= 0 ||
    out.alpha.length < total ||
    rgba.length < imgW * imgH * 4
  ) {
    clearDioramaGridBuffers(out, Math.max(0, total));
    return false;
  }

  const scaleX = imgW / geom.stageW;
  const scaleY = imgH / geom.stageH;
  const cellPxW = geom.cw * scaleX;
  const cellPxH = geom.ch * scaleY;
  const cellArea = cellPxW * cellPxH;
  const inv255 = 1 / 255;

  for (let j = 0; j < geom.rows; j++) {
    const py0 = (geom.oy + j * geom.ch - geom.stageY) * scaleY;
    const py1 = py0 + cellPxH;
    const cy0 = py0 < 0 ? 0 : py0;
    const cy1 = py1 > imgH ? imgH : py1;
    const validY = cy1 > cy0;
    const iy0 = validY ? Math.floor(cy0) : 0;
    const iy1 = validY ? Math.min(imgH - 1, Math.ceil(cy1) - 1) : -1;
    const rowOffset = j * geom.cols;

    for (let i = 0; i < geom.cols; i++) {
      const k = rowOffset + i;
      if (!validY) {
        out.alpha[k] = 0;
        out.r[k] = 0;
        out.g[k] = 0;
        out.b[k] = 0;
        out.lum[k] = 0;
        out.emissive[k] = 0;
        continue;
      }

      const px0 = (geom.ox + i * geom.cw - geom.stageX) * scaleX;
      const px1 = px0 + cellPxW;
      const cx0 = px0 < 0 ? 0 : px0;
      const cx1 = px1 > imgW ? imgW : px1;
      if (cx1 <= cx0) {
        out.alpha[k] = 0;
        out.r[k] = 0;
        out.g[k] = 0;
        out.b[k] = 0;
        out.lum[k] = 0;
        out.emissive[k] = 0;
        continue;
      }

      const ix0 = Math.floor(cx0);
      const ix1 = Math.min(imgW - 1, Math.ceil(cx1) - 1);

      let sumA = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;

      for (let iy = iy0; iy <= iy1; iy++) {
        const wy = (cy1 < iy + 1 ? cy1 : iy + 1) - (cy0 > iy ? cy0 : iy);
        const rowPx = iy * imgW;
        for (let ix = ix0; ix <= ix1; ix++) {
          const pIdx = (rowPx + ix) << 2;
          const pa = rgba[pIdx + 3] * inv255;
          if (pa <= 0) continue;
          const wx = (cx1 < ix + 1 ? cx1 : ix + 1) - (cx0 > ix ? cx0 : ix);
          const aw = wx * wy * pa;
          sumA += aw;
          sumR += rgba[pIdx] * aw;
          sumG += rgba[pIdx + 1] * aw;
          sumB += rgba[pIdx + 2] * aw;
        }
      }

      const alpha = cellArea > 0 ? clamp01(sumA / cellArea) : 0;
      if (alpha <= 0.002 || sumA <= 1e-6) {
        out.alpha[k] = 0;
        out.r[k] = 0;
        out.g[k] = 0;
        out.b[k] = 0;
        out.lum[k] = 0;
        out.emissive[k] = 0;
        continue;
      }

      const invA = 1 / sumA;
      const r = clamp255(sumR * invA);
      const g = clamp255(sumG * invA);
      const b = clamp255(sumB * invA);
      const lum = clamp01((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);

      out.alpha[k] = alpha;
      out.r[k] = r;
      out.g[k] = g;
      out.b[k] = b;
      out.lum[k] = lum;
      out.emissive[k] = alpha >= 0.25 && isEmissiveColor(r, g, b, lum) ? 1 : 0;
    }
  }

  return true;
}

/**
 * Samples cached decoded RGBA pixels for `id` into caller-owned
 * `DioramaGridBuffers`. Returns `false` (clearing `out`) if the asset has not
 * finished loading yet.
 */
export function sampleDioramaGrid(
  id: HeroFieldId,
  geom: GridGeometry,
  out: DioramaGridBuffers
): boolean {
  const decoded = _cache[id].decoded;
  if (!decoded) {
    clearDioramaGridBuffers(out, Math.max(0, geom.cols * geom.rows));
    return false;
  }
  return sampleRgbaIntoDioramaGrid(
    decoded.data,
    decoded.width,
    decoded.height,
    geom,
    out
  );
}

export function isDioramaLoaded(id: HeroFieldId): boolean {
  const entry = _cache[id];
  return (
    entry.status === 'loaded' &&
    entry.decoded !== null &&
    entry.image !== null
  );
}

/**
 * Returns the cached `HTMLImageElement` for crisp nearest-neighbor pixel-art
 * drawing, or `null` safely in Node/SSR or before the asset finishes loading.
 */
export function getDioramaImage(id: HeroFieldId): HTMLImageElement | null {
  const entry = _cache[id];
  return entry && entry.status === 'loaded' ? entry.image : null;
}

/**
 * Subscribes to decoded diorama load completions. Returns an unsubscribe callback.
 */
export function subscribeDioramaLoad(
  listener: (id: HeroFieldId) => void
): () => void {
  _loadListeners.add(listener);
  return () => {
    _loadListeners.delete(listener);
  };
}

function flushQueues(entry: DioramaCacheEntry, id: HeroFieldId, ok: boolean): void {
  const loadCbs = entry.onLoadQueue.splice(0, entry.onLoadQueue.length);
  const errCbs = entry.onErrorQueue.splice(0, entry.onErrorQueue.length);
  if (ok) {
    for (let i = 0; i < loadCbs.length; i++) {
      try {
        loadCbs[i](id);
      } catch {
        // Isolate listener failures
      }
    }
    _loadListeners.forEach((listener) => {
      try {
        listener(id);
      } catch {
        // Isolate listener failures
      }
    });
  } else {
    for (let i = 0; i < errCbs.length; i++) {
      try {
        errCbs[i](id);
      } catch {
        // Isolate listener failures
      }
    }
  }
}

/**
 * Browser-safe lazy image loader & offscreen-canvas RGBA decoder with
 * per-diorama caching. Fails gracefully without throwing in SSR or on network
 * errors.
 */
export function loadDioramaAsset(
  id: HeroFieldId,
  onLoad?: (id: HeroFieldId) => void,
  onError?: (id: HeroFieldId) => void
): void {
  const entry = _cache[id];

  if (entry.status === 'loaded' && entry.decoded && entry.image) {
    onLoad?.(id);
    return;
  }
  if (entry.status === 'error') {
    onError?.(id);
    return;
  }
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof Image === 'undefined'
  ) {
    return;
  }

  if (onLoad) entry.onLoadQueue.push(onLoad);
  if (onError) entry.onErrorQueue.push(onError);
  if (entry.status === 'loading') return;

  entry.status = 'loading';
  const img = new Image();
  img.decoding = 'async';

  img.onload = () => {
    try {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (w <= 0 || h <= 0) {
        entry.image = null;
        entry.decoded = null;
        entry.status = 'error';
        flushQueues(entry, id, false);
        return;
      }
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        entry.image = null;
        entry.decoded = null;
        entry.status = 'error';
        flushQueues(entry, id, false);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      entry.image = img;
      entry.decoded = {
        width: w,
        height: h,
        data: imageData.data,
      };
      entry.status = 'loaded';
      flushQueues(entry, id, true);
    } catch {
      entry.image = null;
      entry.decoded = null;
      entry.status = 'error';
      flushQueues(entry, id, false);
    }
  };

  img.onerror = () => {
    entry.image = null;
    entry.decoded = null;
    entry.status = 'error';
    flushQueues(entry, id, false);
  };

  img.src = DIORAMA_SRC_BY_ID[id];
}

/**
 * Preloads all hero diorama WebPs into the decoded RGBA cache so clicking to
 * morph between scenes is instant.
 */
export function preloadAllDioramas(exceptId?: HeroFieldId): void {
  for (let i = 0; i < HERO_DIORAMAS.length; i++) {
    const id = HERO_DIORAMAS[i].id;
    if (id === exceptId) continue;
    loadDioramaAsset(id);
  }
}
