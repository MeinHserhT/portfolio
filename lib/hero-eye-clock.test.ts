import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEyeQuantizedKey,
  computeEyeRegionBounds,
  computeRealClockAngles,
  normalizeAngleRad,
  type EyeRenderState,
} from './hero-eye-contract.ts';
import {
  TIME_WARP_DWELL_S,
  TIME_WARP_OVERLOAD_DELAY_S,
  TIME_WARP_OVERLOAD_RAMP_S,
  createClockWarpState,
  isClockWarpActive,
  isLiquidGlassSettled,
  isPointerOverPupilZone,
  stepClockWarpState,
  wrapSignedPi,
  type LiquidGlassSettleState,
} from './hero-liquid-glass.ts';

const TWO_PI = Math.PI * 2;

test('computeRealClockAngles maps local clock times to clockwise radians from XII', () => {
  const noon = computeRealClockAngles(new Date(2026, 5, 1, 12, 0, 0, 0));
  assert.ok(Math.abs(noon.hourRad) < 1e-6);
  assert.ok(Math.abs(noon.minuteRad) < 1e-6);
  assert.ok(Math.abs(noon.secondRad) < 1e-6);

  const three = computeRealClockAngles(new Date(2026, 5, 1, 15, 0, 0, 0));
  assert.ok(Math.abs(three.hourRad - Math.PI / 2) < 1e-6);
  assert.ok(Math.abs(three.minuteRad) < 1e-6);

  const sixThirty = computeRealClockAngles(new Date(2026, 5, 1, 6, 30, 30, 0));
  assert.ok(Math.abs(sixThirty.secondRad - Math.PI) < 1e-6);
  assert.ok(Math.abs(sixThirty.minuteRad - (30.5 / 60) * TWO_PI) < 1e-6);
  assert.ok(Math.abs(sixThirty.hourRad - ((6 + 30.5 / 60) / 12) * TWO_PI) < 1e-6);

  assert.equal(normalizeAngleRad(TWO_PI), 0);
  assert.ok(Math.abs(normalizeAngleRad(-Math.PI / 2) - Math.PI * 1.5) < 1e-6);
});

test('computeEyeQuantizedKey detects clock motion, overload tremor, and reducedMotion rules', () => {
  const base: EyeRenderState = {
    gazeX: 0,
    gazeY: 0,
    reveal: 0.8,
    lightMode: false,
    reducedMotion: false,
    mobile: false,
    clockHourRad: 1.0,
    clockMinuteRad: 2.0,
    clockSecondRad: 0.5,
    clockGlowPulse: 0.2,
    timeWarpIntensity: 0,
    overloadIntensity: 0,
    clockShakeX: 0,
    clockShakeY: 0,
    clickFlare: 0,
  };

  const k0 = computeEyeQuantizedKey(base, 640, 800);
  const kSameWrapped = computeEyeQuantizedKey(
    { ...base, clockSecondRad: 0.5 + TWO_PI },
    640,
    800
  );
  assert.equal(k0, kSameWrapped);

  const kMovedSec = computeEyeQuantizedKey({ ...base, clockSecondRad: 0.55 }, 640, 800);
  assert.notEqual(k0, kMovedSec);

  const kShake = computeEyeQuantizedKey(
    { ...base, overloadIntensity: 0.7, clockShakeX: 0.4, clockShakeY: -0.3 },
    640,
    800
  );
  assert.notEqual(k0, kShake);

  const kReducedA = computeEyeQuantizedKey(
    { ...base, reducedMotion: true, clockGlowPulse: 0.1, timeWarpIntensity: 0, clickFlare: 0.2 },
    640,
    800
  );
  const kReducedB = computeEyeQuantizedKey(
    { ...base, reducedMotion: true, clockGlowPulse: 0.9, timeWarpIntensity: 0, clickFlare: 0.9 },
    640,
    800
  );
  assert.equal(kReducedA, kReducedB);

  const kReducedWarp = computeEyeQuantizedKey(
    { ...base, reducedMotion: true, timeWarpIntensity: 0.6, overloadIntensity: 0.4, clockShakeX: 0.2 },
    640,
    800
  );
  assert.notEqual(kReducedA, kReducedWarp);
});

test('pupil hover dwells briefly, spins continuously in opposite directions, and trembles on overload', () => {
  let warp = createClockWarpState();
  assert.equal(warp.mode, 'armed');
  assert.equal(isClockWarpActive(warp), false);

  // Dwell just shy of TIME_WARP_DWELL_S -> charging in dwelling mode
  const preTriggerSteps = Math.floor((TIME_WARP_DWELL_S - 0.05) / 0.1);
  for (let i = 0; i < preTriggerSteps; i += 1) {
    warp = stepClockWarpState(warp, {
      dt: 0.1,
      inPupilZone: true,
      inBurstKeepZone: true,
      reducedMotion: false,
    });
  }
  assert.equal(warp.mode, 'dwelling');
  assert.ok(warp.intensity > 0.1 && warp.intensity <= 0.36);
  assert.equal(warp.overloadIntensity, 0);
  assert.equal(warp.shakeX, 0);
  assert.equal(warp.shakeY, 0);

  // Cross dwell threshold -> enters continuous spinning
  warp = stepClockWarpState(warp, {
    dt: 0.15,
    inPupilZone: true,
    inBurstKeepZone: true,
    reducedMotion: false,
  });
  assert.equal(warp.mode, 'spinning');

  // Step 0.2s into spinning -> hands immediately spin in opposite directions without trembling yet
  for (let i = 0; i < 4; i += 1) {
    warp = stepClockWarpState(warp, {
      dt: 0.05,
      inPupilZone: true,
      inBurstKeepZone: true,
      reducedMotion: false,
    });
  }
  assert.equal(warp.mode, 'spinning');
  assert.ok(warp.hourOffsetRad < 0, 'hour hand must spin counter-clockwise');
  assert.ok(warp.minuteOffsetRad > 0, 'minute hand must spin clockwise opposite to hour hand');
  assert.ok(warp.secondOffsetRad < 0, 'second hand must spin counter-clockwise');
  assert.equal(warp.overloadIntensity, 0);
  assert.equal(warp.shakeX, 0);
  assert.equal(warp.shakeY, 0);

  // Keep holding continuously past TIME_WARP_OVERLOAD_DELAY_S + ramp -> enters overloading & trembles
  const stepsToFullOverload = Math.ceil(
    (TIME_WARP_OVERLOAD_DELAY_S + TIME_WARP_OVERLOAD_RAMP_S) / 0.05
  );
  let maxShakeMag = 0;
  let sawPositiveShakeX = false;
  let sawNegativeShakeX = false;
  for (let i = 0; i < stepsToFullOverload; i += 1) {
    warp = stepClockWarpState(warp, {
      dt: 0.05,
      inPupilZone: true,
      inBurstKeepZone: true,
      reducedMotion: false,
    });
    maxShakeMag = Math.max(maxShakeMag, Math.hypot(warp.shakeX, warp.shakeY));
    if (warp.shakeX > 0.2) sawPositiveShakeX = true;
    if (warp.shakeX < -0.2) sawNegativeShakeX = true;
    assert.ok(Math.abs(warp.shakeX) <= 1 && Math.abs(warp.shakeY) <= 1);
  }
  assert.equal(warp.mode, 'overloading');
  assert.ok(warp.overloadIntensity > 0.95);
  assert.ok(warp.intensity > 0.95);
  assert.ok(maxShakeMag > 0.5, 'overload must produce noticeable tremor vibration');
  assert.ok(sawPositiveShakeX && sawNegativeShakeX, 'tremor must oscillate across zero');

  // Verify reducedMotion caps tremor gently while still allowing continuous spin
  let rmWarp = createClockWarpState();
  const rmSteps = Math.ceil((TIME_WARP_DWELL_S + TIME_WARP_OVERLOAD_DELAY_S + 2.5) / 0.05);
  let maxRmShake = 0;
  for (let i = 0; i < rmSteps; i += 1) {
    rmWarp = stepClockWarpState(rmWarp, {
      dt: 0.05,
      inPupilZone: true,
      inBurstKeepZone: true,
      reducedMotion: true,
    });
    maxRmShake = Math.max(maxRmShake, Math.abs(rmWarp.shakeX), Math.abs(rmWarp.shakeY));
  }
  assert.equal(rmWarp.mode, 'overloading');
  assert.ok(maxRmShake > 0.1 && maxRmShake <= 0.4, 'reducedMotion tremor must stay gentle');
});

test('leaving pupil zone during overload smoothly damps tremor and returns hands to real time', () => {
  let warp = createClockWarpState();
  const stepsToOverload = Math.ceil(
    (TIME_WARP_DWELL_S + TIME_WARP_OVERLOAD_DELAY_S + 1.0) / 0.05
  );
  for (let i = 0; i < stepsToOverload; i += 1) {
    warp = stepClockWarpState(warp, {
      dt: 0.05,
      inPupilZone: true,
      inBurstKeepZone: true,
      reducedMotion: false,
    });
  }
  assert.equal(warp.mode, 'overloading');

  // Leave pupil zone -> enters aborting with shortest-arc wrapped offsets in (-PI, PI]
  warp = stepClockWarpState(warp, {
    dt: 0.016,
    inPupilZone: false,
    inBurstKeepZone: false,
    reducedMotion: false,
  });
  assert.equal(warp.mode, 'aborting');
  assert.ok(Math.abs(warp.hourOffsetRad) <= Math.PI);
  assert.ok(Math.abs(warp.minuteOffsetRad) <= Math.PI);
  assert.ok(Math.abs(warp.secondOffsetRad) <= Math.PI);

  // Smoothly damps back to armed & zero
  for (let i = 0; i < 45; i += 1) {
    warp = stepClockWarpState(warp, {
      dt: 0.05,
      inPupilZone: false,
      inBurstKeepZone: false,
      reducedMotion: false,
    });
  }
  assert.equal(warp.mode, 'armed');
  assert.equal(isClockWarpActive(warp), false);
  assert.equal(warp.intensity, 0);
  assert.equal(warp.overloadIntensity, 0);
  assert.equal(warp.shakeX, 0);
  assert.equal(warp.shakeY, 0);
  assert.ok(Math.abs(wrapSignedPi(TWO_PI + 0.3) - 0.3) < 1e-6);
});

test('pupil zone detection and idle GPU settle predicate preserve 0% idle GPU & reducedMotion invariants', () => {
  const desktopBounds = computeEyeRegionBounds(false);
  assert.equal(
    isPointerOverPupilZone(
      desktopBounds.irisCenterX,
      desktopBounds.irisCenterY,
      desktopBounds,
      1.6,
      false,
      0.9,
      false,
      false
    ),
    true
  );
  // Over left typography -> false
  assert.equal(
    isPointerOverPupilZone(0.2, 0.44, desktopBounds, 1.6, false, 0.9, false, false),
    false
  );
  // Hovering interactive CTA -> false
  assert.equal(
    isPointerOverPupilZone(
      desktopBounds.irisCenterX,
      desktopBounds.irisCenterY,
      desktopBounds,
      1.6,
      false,
      0.9,
      true,
      false
    ),
    false
  );

  const settledBase: LiquidGlassSettleState = {
    reducedMotion: false,
    sweepElapsed: 2.5,
    sweepDuration: 2.5,
    focalX: 0.76,
    focalY: 0.46,
    targetFocalX: 0.76,
    targetFocalY: 0.46,
    focalVelX: 0,
    focalVelY: 0,
    tilt: 0,
    targetTilt: 0,
    scroll: 0,
    targetScroll: 0,
    lensX: 0.76,
    lensY: 0.44,
    targetLensX: 0.76,
    targetLensY: 0.44,
    lensVelX: 0,
    lensVelY: 0,
    lensStrength: 0,
    targetLensStrength: 0,
    lensStrengthVel: 0,
    gazeX: 0,
    gazeY: 0,
    targetGazeX: 0,
    targetGazeY: 0,
    eyeReveal: 0,
    targetEyeReveal: 0,
    wobbleEnergy: 0,
    pulseActive: false,
    clockLivingActive: false,
    warpActive: false,
  };

  assert.equal(isLiquidGlassSettled(settledBase), true);
  assert.equal(isLiquidGlassSettled({ ...settledBase, clockLivingActive: true }), false);
  assert.equal(isLiquidGlassSettled({ ...settledBase, warpActive: true }), false);
  assert.equal(
    isLiquidGlassSettled({
      ...settledBase,
      reducedMotion: true,
      clockLivingActive: true,
      warpActive: false,
    }),
    true
  );
  assert.equal(
    isLiquidGlassSettled({
      ...settledBase,
      reducedMotion: true,
      clockLivingActive: false,
      warpActive: true,
    }),
    false
  );
});
