import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SMOOTH_SCROLL_MAX_MS,
  SMOOTH_SCROLL_MIN_MS,
  clampScrollDestination,
  computeScrollDuration,
  easeInOutCubic,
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

test('computeScrollDuration scales smoothly with distance and honors reduced motion', () => {
  assert.equal(computeScrollDuration(1200, true), 0);
  assert.equal(computeScrollDuration(0, false), 0);
  assert.equal(computeScrollDuration(1.5, false), 0);

  const shortJump = computeScrollDuration(500, false);
  const longJump = computeScrollDuration(2800, false);
  const hugeJump = computeScrollDuration(20000, false);

  assert.ok(shortJump >= SMOOTH_SCROLL_MIN_MS);
  assert.ok(longJump > shortJump);
  assert.equal(hugeJump, SMOOTH_SCROLL_MAX_MS);
  assert.equal(computeScrollDuration(-900, false), computeScrollDuration(900, false));
});

test('clampScrollDestination keeps anchor targets within [0, maxScroll]', () => {
  assert.equal(clampScrollDestination(-80, 4000, 900), 0);
  assert.equal(clampScrollDestination(1200, 4000, 900), 1200);
  assert.equal(clampScrollDestination(3600, 4000, 900), 3100);
  assert.equal(clampScrollDestination(500, 700, 900), 0);
});
