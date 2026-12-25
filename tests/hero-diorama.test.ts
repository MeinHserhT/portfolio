import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HERO_DIORAMAS,
  HERO_DIORAMA_ASPECT,
  WAKE_DISSOLVE_MAX_ALPHA,
  WAKE_DISSOLVE_THRESHOLD,
  adaptAsciiColor,
  computeWakeDissolveAlpha,
  createDioramaGridBuffers,
  getDioramaImage,
  isDioramaLoaded,
  isEmissiveColor,
  loadDioramaAsset,
  pickAsciiGlyphIndex,
  sampleDioramaGrid,
  sampleRgbaIntoDioramaGrid,
  type GridGeometry,
} from '../lib/hero-diorama-assets.ts';
import {
  HERO_FIELDS,
  HERO_FIELD_ASPECT,
  pickNextHeroField,
} from '../lib/hero-fields.ts';

function rec709Lum(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

test('HERO_FIELDS exposes the 4 Saigon diorama definitions with 1:1 aspect and WebP paths', () => {
  assert.equal(HERO_FIELD_ASPECT, 1);
  assert.equal(HERO_DIORAMA_ASPECT, 1);
  assert.equal(HERO_FIELDS.length, 4);
  assert.equal(HERO_DIORAMAS.length, 4);

  const ids = HERO_FIELDS.map((field) => field.id);
  assert.deepEqual(ids, ['badminton', 'coding', 'cycling', 'coffee']);

  for (const field of HERO_FIELDS) {
    assert.equal(field.src, `/assets/pixel-scenes/hero-${field.id}.webp`);
  }
});

test('pickNextHeroField never repeats consecutive scenes and visits all 4 within 3 switches', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let current = 0;
  let bag: number[] = [];
  const firstFour = new Set<number>([current]);

  for (let step = 0; step < 3; step++) {
    const bagSnapshot = bag.slice();
    const { nextIndex, nextBag } = pickNextHeroField(
      current,
      bag,
      HERO_FIELDS.length,
      rng
    );
    assert.deepEqual(bag, bagSnapshot, 'pickNextHeroField must not mutate caller bag');
    assert.notEqual(nextIndex, current, 'consecutive clicks must never repeat');
    firstFour.add(nextIndex);
    current = nextIndex;
    bag = nextBag;
  }

  assert.equal(firstFour.size, 4, 'all 4 scenes should appear within the first 3 switches');

  for (let step = 0; step < 50; step++) {
    const { nextIndex, nextBag } = pickNextHeroField(
      current,
      bag,
      HERO_FIELDS.length,
      rng
    );
    assert.notEqual(nextIndex, current);
    assert.ok(nextIndex >= 0 && nextIndex < HERO_FIELDS.length);
    current = nextIndex;
    bag = nextBag;
  }

  assert.deepEqual(pickNextHeroField(0, [], 1, rng), { nextIndex: 0, nextBag: [] });
});

test('adaptAsciiColor lifts dark shadows in Dark mode and deepens pale highlights in Light mode', () => {
  // Dark mode (#0B0E11): dark shadow pixels must lift meaningfully above background
  const darkShadow = adaptAsciiColor(16, 18, 22, rec709Lum(16, 18, 22), true);
  assert.ok(darkShadow.r > 48 && darkShadow.g > 48 && darkShadow.b > 48);
  assert.ok(rec709Lum(darkShadow.r, darkShadow.g, darkShadow.b) >= 0.25);

  const espresso = adaptAsciiColor(44, 24, 14, rec709Lum(44, 24, 14), true);
  assert.ok(espresso.r > 44 && espresso.r > espresso.g && espresso.g > espresso.b);

  // Dark mode: Signal Vermilion stays vivid red-dominant rather than washing out
  const darkVermilion = adaptAsciiColor(
    232,
    74,
    39,
    rec709Lum(232, 74, 39),
    true
  );
  assert.ok(darkVermilion.r >= 230);
  assert.ok(darkVermilion.r - darkVermilion.g >= 130);
  assert.ok(darkVermilion.r - darkVermilion.b >= 170);

  // Light mode (#F7F8FA): white, cream plaster, and bright ochre walls must deepen
  // meaningfully so glyphs hold crisp ink-on-paper contrast
  const lightWhite = adaptAsciiColor(255, 255, 255, 1, false);
  assert.ok(lightWhite.r <= 130 && lightWhite.g <= 130 && lightWhite.b <= 130);
  assert.ok(rec709Lum(lightWhite.r, lightWhite.g, lightWhite.b) <= 0.52);

  const lightCream = adaptAsciiColor(
    245,
    238,
    224,
    rec709Lum(245, 238, 224),
    false
  );
  assert.ok(lightCream.r < 140 && lightCream.g < 135 && lightCream.b < 125);

  const lightOchre = adaptAsciiColor(
    245,
    205,
    105,
    rec709Lum(245, 205, 105),
    false
  );
  assert.ok(rec709Lum(lightOchre.r, lightOchre.g, lightOchre.b) <= 0.5);
  assert.ok(lightOchre.r - lightOchre.b >= 80, 'Light ochre should stay vividly warm');

  // Out-of-range inputs clamp cleanly to integer [0, 255] and support reusable `out`
  const scratch = { r: 0, g: 0, b: 0 };
  const ret = adaptAsciiColor(320, -20, 128, 1.5, true, scratch);
  assert.equal(ret, scratch);
  for (const ch of [ret.r, ret.g, ret.b]) {
    assert.ok(Number.isInteger(ch) && ch >= 0 && ch <= 255);
  }
});

test('pickAsciiGlyphIndex respects ramp bounds, theme polarity, and wake heat', () => {
  const rampTop = 9;

  // Bounds & clamping across extreme inputs
  for (const dark of [true, false]) {
    for (const lum of [-0.5, 0, 0.25, 0.5, 0.75, 1, 1.5]) {
      for (const heat of [-0.2, 0, 0.3, 0.7, 1, 2]) {
        const idx = pickAsciiGlyphIndex(lum, heat, dark, rampTop);
        assert.ok(
          Number.isInteger(idx) && idx >= 1 && idx <= rampTop,
          `Expected integer in [1, ${rampTop}], got ${idx}`
        );
      }
    }
  }
  assert.equal(pickAsciiGlyphIndex(0.5, 0.5, true, 0), 0);

  // Dark mode at rest: brighter highlights map denser than dark shadows
  const darkLow = pickAsciiGlyphIndex(0.08, 0, true, rampTop);
  const darkHigh = pickAsciiGlyphIndex(0.92, 0, true, rampTop);
  assert.ok(darkHigh > darkLow, `darkHigh (${darkHigh}) should exceed darkLow (${darkLow})`);

  // Light mode at rest: darker/richer tones map denser than pale highlights,
  // while pale sunlit areas maintain a crisp minimum ink floor (>= '-', idx 3)
  const lightDarkTone = pickAsciiGlyphIndex(0.08, 0, false, rampTop);
  const lightPaleTone = pickAsciiGlyphIndex(0.92, 0, false, rampTop);
  assert.ok(
    lightPaleTone >= 3,
    `lightPaleTone (${lightPaleTone}) should stay above faint dots/colons`
  );
  assert.ok(
    lightDarkTone > lightPaleTone,
    `lightDarkTone (${lightDarkTone}) should exceed lightPaleTone (${lightPaleTone})`
  );

  // Wake heat always drives toward dense '# % @' (>= 7) regardless of theme or resting lum
  assert.ok(pickAsciiGlyphIndex(0.05, 0.9, true, rampTop) >= 7);
  assert.ok(pickAsciiGlyphIndex(0.95, 0.9, false, rampTop) >= 7);
  assert.equal(pickAsciiGlyphIndex(0.0, 1.0, true, rampTop), rampTop);
  assert.equal(pickAsciiGlyphIndex(1.0, 1.0, false, rampTop), rampTop);
});

test('sampleRgbaIntoDioramaGrid preserves un-haloed edge RGB and flags emissive highlights', () => {
  // 2x2 RGBA sprite:
  // top-left: Signal Vermilion opaque, top-right: transparent
  // bottom-left: neutral gray opaque, bottom-right: warm amber lamp opaque
  const rgba = new Uint8ClampedArray([
    232, 74, 39, 255,   0, 0, 0, 0,
    140, 142, 146, 255, 255, 200, 82, 255,
  ]);
  const geom: GridGeometry = {
    cols: 2,
    rows: 1,
    ox: 0,
    oy: 0,
    cw: 10,
    ch: 20,
    stageX: 0,
    stageY: 0,
    stageW: 20,
    stageH: 20,
  };
  const out = createDioramaGridBuffers(2);

  // Left cell covers top-left (vermilion) + bottom-left (gray); right cell covers
  // top-right (transparent) + bottom-right (warm amber lamp)
  const ok = sampleRgbaIntoDioramaGrid(rgba, 2, 2, geom, out);
  assert.equal(ok, true);

  // Right cell is 50% transparent + 50% warm amber lamp -> alpha ~0.5, pure amber RGB (no dark halo)
  assert.ok(Math.abs(out.alpha[1] - 0.5) < 0.01);
  assert.equal(out.r[1], 255);
  assert.equal(out.g[1], 200);
  assert.equal(out.b[1], 82);
  assert.equal(out.emissive[1], 1);

  // Flat white and concrete gray must not trigger emissive shimmer
  assert.equal(isEmissiveColor(245, 245, 242, rec709Lum(245, 245, 242)), false);
  assert.equal(isEmissiveColor(150, 154, 160, rec709Lum(150, 154, 160)), false);
  // Warm lantern, Signal Vermilion, and cyan monitor glow trigger emissive shimmer
  assert.equal(isEmissiveColor(255, 200, 82, rec709Lum(255, 200, 82)), true);
  assert.equal(isEmissiveColor(232, 74, 39, rec709Lum(232, 74, 39)), true);
  assert.equal(isEmissiveColor(90, 220, 250, rec709Lum(90, 220, 250)), true);

  // Calling sampleDioramaGrid before image loads fails gracefully without throwing
  assert.equal(sampleDioramaGrid('badminton', geom, out), false);
  assert.equal(out.alpha[0], 0);
  assert.equal(out.alpha[1], 0);
});

test('getDioramaImage is safe in Node/SSR and returns null before browser load', () => {
  for (const diorama of HERO_DIORAMAS) {
    assert.equal(isDioramaLoaded(diorama.id), false);
    assert.equal(getDioramaImage(diorama.id), null);
    // Calling loadDioramaAsset in Node/SSR must be a safe no-op
    assert.doesNotThrow(() => loadDioramaAsset(diorama.id));
    assert.equal(getDioramaImage(diorama.id), null);
  }
});

test('computeWakeDissolveAlpha stays 0 at rest and ramps smoothly with wake heat and wave crest', () => {
  // Strictly 0 at or below the cold threshold so resting pixel art stays 100% crisp
  assert.equal(computeWakeDissolveAlpha(0), 0);
  assert.equal(computeWakeDissolveAlpha(0, 0), 0);
  assert.equal(computeWakeDissolveAlpha(WAKE_DISSOLVE_THRESHOLD, 0), 0);
  assert.equal(
    computeWakeDissolveAlpha(WAKE_DISSOLVE_THRESHOLD, WAKE_DISSOLVE_THRESHOLD),
    0
  );

  // Invalid / out-of-range inputs clamp cleanly into [0, WAKE_DISSOLVE_MAX_ALPHA]
  assert.equal(computeWakeDissolveAlpha(-0.5, -1), 0);
  assert.equal(computeWakeDissolveAlpha(Number.NaN, Number.NaN), 0);
  assert.equal(computeWakeDissolveAlpha(2.5, 0), WAKE_DISSOLVE_MAX_ALPHA);
  assert.equal(computeWakeDissolveAlpha(0, 2.5), WAKE_DISSOLVE_MAX_ALPHA);

  // Strictly monotonic ramp as hover heat increases from threshold to peak core
  const heatSamples = [0.04, 0.08, 0.2, 0.4, 0.6, 0.85, 1.0];
  let prev = -1;
  for (const h of heatSamples) {
    const a = computeWakeDissolveAlpha(h, 0);
    assert.ok(a >= 0 && a <= WAKE_DISSOLVE_MAX_ALPHA);
    assert.ok(a >= prev, `Expected monotonic heat dissolve at h=${h}: ${a} < ${prev}`);
    prev = a;
  }
  assert.ok(
    computeWakeDissolveAlpha(0.06, 0) > 0 &&
      computeWakeDissolveAlpha(0.06, 0) < 0.1,
    'Dissolve should emerge smoothly just above threshold with no abrupt pop'
  );
  assert.equal(computeWakeDissolveAlpha(0.95, 0), WAKE_DISSOLVE_MAX_ALPHA);

  // Passing morph / off-diorama ring crest dissolves pixels even when heat === 0
  const crestMid = computeWakeDissolveAlpha(0, 0.45);
  const crestPeak = computeWakeDissolveAlpha(0, 0.95);
  assert.ok(crestMid > 0.4 && crestMid < WAKE_DISSOLVE_MAX_ALPHA);
  assert.equal(crestPeak, WAKE_DISSOLVE_MAX_ALPHA);

  // Combined heat + crest exceeds either individual contribution until capped
  const heatOnly = computeWakeDissolveAlpha(0.3, 0);
  const crestOnly = computeWakeDissolveAlpha(0, 0.3);
  const both = computeWakeDissolveAlpha(0.3, 0.3);
  assert.ok(both > heatOnly && both > crestOnly);
  assert.ok(both <= WAKE_DISSOLVE_MAX_ALPHA);
});

