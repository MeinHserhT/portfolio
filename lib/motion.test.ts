import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANCHOR_SCROLL_MAX_DELAY_MS,
  SMOOTH_SCROLL_MAX_MS,
  SMOOTH_SCROLL_MIN_MS,
  clampScrollDestination,
  computeScrollDuration,
  easeInOutCubic,
  parseAnchorScrollDelay,
} from './motion.ts';

test('easeInOutCubic stays bounded, symmetric, and starts/ends gently', () => {
  assert.equal(easeInOutCubic(-0.5), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);

  assert.ok(easeInOutCubic(0.1) < 0.05, 'initial progression should accelerate gently');
  assert.ok(easeInOutCubic(0.9) > 0.95, 'final progression should decelerate gently');
  assert.ok(
    Math.abs(easeInOutCubic(0.25) + easeInOutCubic(0.75) - 1) < 1e-12,
    'curve should be symmetric around t = 0.5'
  );
});

test('computeScrollDuration scales smoothly with distance and skips negligible jumps', () => {
  assert.equal(computeScrollDuration(0), 0);
  assert.equal(computeScrollDuration(1.5), 0);

  const shortJump = computeScrollDuration(500);
  const longJump = computeScrollDuration(2800);
  const hugeJump = computeScrollDuration(20000);

  assert.ok(shortJump >= SMOOTH_SCROLL_MIN_MS);
  assert.ok(longJump > shortJump);
  assert.equal(hugeJump, SMOOTH_SCROLL_MAX_MS);
  assert.equal(computeScrollDuration(-900), computeScrollDuration(900));
});

test('clampScrollDestination keeps anchor targets within [0, maxScroll]', () => {
  assert.equal(clampScrollDestination(-80, 4000, 900), 0);
  assert.equal(clampScrollDestination(1200, 4000, 900), 1200);
  assert.equal(clampScrollDestination(3600, 4000, 900), 3100);
  assert.equal(clampScrollDestination(500, 700, 900), 0);
});

test('parseAnchorScrollDelay safely bounds valid delays and rejects invalid inputs', () => {
  assert.equal(parseAnchorScrollDelay(undefined), 0);
  assert.equal(parseAnchorScrollDelay(''), 0);
  assert.equal(parseAnchorScrollDelay('abc'), 0);
  assert.equal(parseAnchorScrollDelay('-50'), 0);
  assert.equal(parseAnchorScrollDelay('0'), 0);
  assert.equal(parseAnchorScrollDelay('180'), 180);
  assert.equal(parseAnchorScrollDelay('179.6'), 180);
  assert.equal(parseAnchorScrollDelay('2500'), ANCHOR_SCROLL_MAX_DELAY_MS);
});
