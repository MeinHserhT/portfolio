import test from 'node:test';
import assert from 'node:assert/strict';
import * as sakuga from './sakuga-vfx.ts';
import {
  SAKUGA_HERO_SCROLL_DELAY_MS,
  SAKUGA_IMPACT_MS,
  SAKUGA_PALETTE,
  Spring,
  createSakugaRuntimeForTest,
  formatSquashTransform,
  isSpringSettled,
  resolveSecondaryTickAnchor,
} from './sakuga-vfx.ts';

test('SAKUGA_PALETTE matches original Sakuga VFX cel-shaded colors and exports no SFX lettering', () => {
  assert.deepEqual(SAKUGA_PALETTE, {
    fill: '#ffffff',
    shade: '#b8b3ff',
    line: '#5a4fd8',
    accent: '#ff5fa8',
    ink: '#1d1a4a',
  });
  assert.equal(SAKUGA_IMPACT_MS, 190);
  assert.equal(SAKUGA_HERO_SCROLL_DELAY_MS, 180);

  // Confirm Japanese manga lettering paths and helpers are omitted.
  assert.equal('WORDS' in sakuga, false);
  assert.equal('sfx' in sakuga, false);
  assert.equal('words' in sakuga, false);
});

test('Spring overshoots on squash release and converges smoothly to rest', () => {
  const spring = new Spring(1, 520, 15);
  spring.to = 0.5;
  for (let i = 0; i < 60; i++) spring.step(1 / 60);
  assert.ok(Math.abs(spring.x - 0.5) < 0.02, 'spring should reach pressed target');

  spring.to = 1;
  let peak = 0;
  for (let i = 0; i < 180; i++) {
    peak = Math.max(peak, spring.step(1 / 60));
  }
  assert.ok(peak > 1.05, 'underdamped spring should overshoot past 1 on release');
  assert.equal(isSpringSettled(spring), true, 'spring should settle cleanly at rest');
});

test('formatSquashTransform clears inline transform at rest and builds squash/tilt transform when active', () => {
  assert.equal(formatSquashTransform(1, 1, 0, 0.24, true), '');

  const pressed = formatSquashTransform(0.5, 1, 0, 0.24, false);
  assert.equal(pressed, 'rotate(0.000deg) scale(1.1200, 0.5000)');

  const impact = formatSquashTransform(0.6, 1.24, -5, 0.24, false);
  assert.equal(impact, 'rotate(-5.000deg) scale(1.3590, 0.7440)');
});

test('resolveSecondaryTickAnchor adapts corner and direction near viewport edges', () => {
  // Middle of viewport: default Sakuga top-right corner aiming up-right
  const center = resolveSecondaryTickAnchor(
    { top: 400, right: 300, bottom: 444, left: 160 },
    1440,
    900
  );
  assert.equal(center.fx, 1);
  assert.equal(center.fy, 0);
  assert.ok(center.dir < 0 && center.dir > -Math.PI / 2);

  // Sticky TopNav button near top-right edge: aims down-left inside viewport
  const topRight = resolveSecondaryTickAnchor(
    { top: 10, right: 1424, bottom: 54, left: 1380 },
    1440,
    900
  );
  assert.equal(topRight.fx, 0);
  assert.equal(topRight.fy, 1);
  assert.ok(topRight.dir > Math.PI / 2 && topRight.dir < Math.PI);

  // Sticky TopNav button near top with right margin: aims down-right inside viewport
  const topMid = resolveSecondaryTickAnchor(
    { top: 10, right: 1200, bottom: 54, left: 1120 },
    1440,
    900
  );
  assert.equal(topMid.fx, 1);
  assert.equal(topMid.fy, 1);
  assert.ok(topMid.dir > 0 && topMid.dir < Math.PI / 2);

  // Floating Back-to-Top button near bottom-right edge: aims up-left inside viewport
  const bottomRight = resolveSecondaryTickAnchor(
    { top: 832, right: 1416, bottom: 876, left: 1372 },
    1440,
    900
  );
  assert.equal(bottomRight.fx, 0);
  assert.equal(bottomRight.fy, 0);
  assert.ok(bottomRight.dir < -Math.PI / 2 && bottomRight.dir > -Math.PI);
});

test('SakugaRuntime runs scheduled timers, expires particles, and clears steppers to idle', () => {
  const rt = createSakugaRuntimeForTest();
  const fired: string[] = [];

  rt.later(200, () => fired.push('second'));
  rt.later(90, () => fired.push('first'));
  assert.equal(rt.pendingTimerCount, 2);

  let ticks = 0;
  rt.wakeStepper(() => {
    ticks += 1;
    return ticks < 3;
  });
  assert.equal(rt.activeStepperCount, 1);

  rt.addParticle(0.3, () => {});
  assert.equal(rt.activeParticleCount, 1);

  // Advance in 50ms steps across 350ms
  for (let i = 0; i < 7; i++) {
    rt.advance(0.05);
  }

  assert.deepEqual(fired, ['first', 'second']);
  assert.equal(ticks, 3);
  assert.equal(rt.pendingTimerCount, 0);
  assert.equal(rt.activeStepperCount, 0);
  assert.equal(rt.activeParticleCount, 0);
  assert.equal(rt.isRunning, false);
});
