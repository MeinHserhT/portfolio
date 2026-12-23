export type HeroFieldId = 'badminton' | 'coding' | 'cycling' | 'coffee';

export interface HeroFieldSample {
  /** 0 = outside figure, (0..1] = inside silhouette coverage */
  alpha: number;
  /** Normalized tonal luminance in [0, 1] */
  lum: number;
  /** True for Signal Vermilion (--accent) focal cells */
  isAccent: boolean;
}

export interface MutableHeroFieldSample {
  /** 0 = outside figure, (0..1] = inside silhouette coverage */
  alpha: number;
  /** Normalized tonal luminance in [0, 1] */
  lum: number;
  /** True for Signal Vermilion (--accent) focal cells */
  isAccent: boolean;
}

export const HERO_FIELD_W = 320;
export const HERO_FIELD_H = 324;
export const HERO_FIELD_ASPECT = HERO_FIELD_W / HERO_FIELD_H;

const FIELD_LENGTH = HERO_FIELD_W * HERO_FIELD_H;
const INV_LEVEL_MAX = 1 / 31;
const LUM_MASK = 0x1f;
const ACCENT_BIT = 0x20;
const EMPTY_SAMPLE: Readonly<HeroFieldSample> = Object.freeze({
  alpha: 0,
  lum: 0,
  isAccent: false,
});

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// Compact byte-RLE decoder (128..255 = zero run, 64..127 = repeat run, 1..63 = 5-bit lum | accent bit)
export function decodeEncodedField(encodedB64: string): Uint8Array {
  const raw = atob(encodedB64);
  const grid = new Uint8Array(FIELD_LENGTH);
  let pos = 0;
  let i = 0;

  while (i < raw.length && pos < FIELD_LENGTH) {
    const b = raw.charCodeAt(i++);
    if (b >= 128) {
      pos += b - 127;
    } else if (b >= 64) {
      const run = b - 61;
      const val = raw.charCodeAt(i++);
      const end = Math.min(FIELD_LENGTH, pos + run);
      grid.fill(val, pos, end);
      pos = end;
    } else {
      grid[pos++] = b;
    }
  }

  return grid;
}

export function createDecodedFieldCache(encodedB64: string): () => Uint8Array {
  let cachedField: Uint8Array | null = null;
  return () => {
    if (cachedField === null) {
      cachedField = decodeEncodedField(encodedB64);
    }
    return cachedField;
  };
}

/**
 * Bilinear sample of a decoded hero field grid directly into caller-owned `out`.
 * Performs zero heap allocations. Returns `false` if out-of-bounds or empty.
 */
export function sampleDecodedFieldInto(
  grid: Uint8Array,
  u: number,
  v: number,
  out: MutableHeroFieldSample
): boolean {
  if (
    !Number.isFinite(u) ||
    !Number.isFinite(v) ||
    u < 0 ||
    u > 1 ||
    v < 0 ||
    v > 1
  ) {
    out.alpha = 0;
    out.lum = 0;
    out.isAccent = false;
    return false;
  }

  const gx = u * (HERO_FIELD_W - 1);
  const gy = v * (HERO_FIELD_H - 1);
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const x1 = x0 + 1 < HERO_FIELD_W ? x0 + 1 : x0;
  const y1 = y0 + 1 < HERO_FIELD_H ? y0 + 1 : y0;
  const fx = gx - x0;
  const fy = gy - y0;

  const row0 = y0 * HERO_FIELD_W;
  const row1 = y1 * HERO_FIELD_W;
  const c00 = grid[row0 + x0];
  const c10 = grid[row0 + x1];
  const c01 = grid[row1 + x0];
  const c11 = grid[row1 + x1];

  if ((c00 | c10 | c01 | c11) === 0) {
    out.alpha = 0;
    out.lum = 0;
    out.isAccent = false;
    return false;
  }

  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;

  let alpha = 0;
  let lumWeighted = 0;
  let accentWeighted = 0;

  if (c00 !== 0) {
    alpha += w00;
    lumWeighted += w00 * (c00 & LUM_MASK);
    if ((c00 & ACCENT_BIT) !== 0) accentWeighted += w00;
  }
  if (c10 !== 0) {
    alpha += w10;
    lumWeighted += w10 * (c10 & LUM_MASK);
    if ((c10 & ACCENT_BIT) !== 0) accentWeighted += w10;
  }
  if (c01 !== 0) {
    alpha += w01;
    lumWeighted += w01 * (c01 & LUM_MASK);
    if ((c01 & ACCENT_BIT) !== 0) accentWeighted += w01;
  }
  if (c11 !== 0) {
    alpha += w11;
    lumWeighted += w11 * (c11 & LUM_MASK);
    if ((c11 & ACCENT_BIT) !== 0) accentWeighted += w11;
  }

  if (alpha <= 0) {
    out.alpha = 0;
    out.lum = 0;
    out.isAccent = false;
    return false;
  }

  out.alpha = alpha;
  out.lum = (lumWeighted * INV_LEVEL_MAX) / alpha;
  out.isAccent = accentWeighted >= alpha * 0.5;
  return true;
}

export function createEncodedFieldSampler(
  encodedB64: string
): (u: number, v: number) => HeroFieldSample {
  const getGrid = createDecodedFieldCache(encodedB64);
  const scratch: MutableHeroFieldSample = {
    alpha: 0,
    lum: 0,
    isAccent: false,
  };

  return (u: number, v: number): HeroFieldSample => {
    if (!sampleDecodedFieldInto(getGrid(), u, v, scratch)) {
      return EMPTY_SAMPLE;
    }
    return {
      alpha: scratch.alpha,
      lum: scratch.lum,
      isAccent: scratch.isAccent,
    };
  };
}

/**
 * Maps studio-lit luminance [0, 1] into dot-ink density respecting polarity:
 * dark mode makes lit planes dense; light mode prints like a halftone with
 * crisp dark ink preserved along high-luminance rims (lum >= 0.91).
 */
export function toneDensity(
  lum: number,
  dark: boolean,
  isAccent: boolean
): number {
  const l = clamp01(lum);
  if (isAccent) {
    const t = Math.pow(l, 1.25);
    return dark ? 0.14 + 0.86 * t : 0.18 + 0.82 * t;
  }
  if (l <= 0.06) {
    return dark ? 0.11 : 0.13;
  }
  if (dark) {
    return 0.15 + 0.85 * Math.pow(l, 1.06);
  }
  let density = 0.2 + 0.8 * clamp01(1.02 - l);
  if (l >= 0.91) {
    const rimT = clamp01((l - 0.91) / 0.04);
    density += (0.88 - density) * rimT;
  }
  return density;
}
